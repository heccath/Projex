import { EmailService } from '@/modules/email/email.service';
import { PrismaService } from '@/prisma/prisma.service';
import { BadRequestException, ConflictException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthService } from './auth.service';

// Mock bcrypt — share same fn refs so mocking default.compare also affects compare
vi.mock('bcrypt', () => {
  const compareFn = vi.fn().mockResolvedValue(true);
  const hashFn = vi.fn().mockResolvedValue('hashed-password');
  return {
    default: { hash: hashFn, compare: compareFn },
    hash: hashFn,
    compare: compareFn,
  };
});

// Mock crypto
vi.mock('crypto', () => ({
  randomUUID: vi.fn().mockReturnValue('mock-uuid-token'),
}));

// Mock google-auth-library
vi.mock('google-auth-library', () => ({
  OAuth2Client: vi.fn().mockImplementation(() => ({
    getToken: vi.fn(),
    verifyIdToken: vi.fn(),
  })),
}));

function createMockPrismaClient() {
  return {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    tenant: {
      create: vi.fn(),
    },
    userTenant: {
      create: vi.fn(),
      findFirst: vi.fn(),
    },
    verificationToken: {
      create: vi.fn(),
      findUnique: vi.fn(),
      delete: vi.fn(),
      deleteMany: vi.fn(),
    },
    refreshToken: {
      create: vi.fn(),
      findUnique: vi.fn(),
      delete: vi.fn(),
    },
  };
}

describe('AuthService', () => {
  let authService: AuthService;
  let mockClient: ReturnType<typeof createMockPrismaClient>;
  let mockEmailService: { sendVerificationEmail: ReturnType<typeof vi.fn> };
  let mockJwtService: { sign: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    mockClient = createMockPrismaClient();

    const mockPrismaService = {
      client: mockClient,
    } as unknown as PrismaService;

    mockJwtService = {
      sign: vi.fn().mockReturnValue('mock-access-token'),
    };

    mockEmailService = {
      sendVerificationEmail: vi.fn().mockResolvedValue(undefined),
    };

    const mockConfigService = {
      get: vi.fn().mockImplementation((key: string, fallback?: string) => {
        const config: Record<string, string> = {
          JWT_SECRET: 'test-secret',
          GOOGLE_CLIENT_ID: 'google-client-id',
          GOOGLE_CLIENT_SECRET: 'google-client-secret',
          APP_URL: 'http://localhost:3000',
        };
        return config[key] ?? fallback;
      }),
    };

    authService = new AuthService(
      mockPrismaService,
      mockJwtService as unknown as JwtService,
      mockConfigService as unknown as ConfigService,
      mockEmailService as unknown as EmailService
    );
  });

  describe('register', () => {
    it('should create User, Tenant, and UserTenant with ADMIN role', async () => {
      const dto = { email: 'test@test.com', password: 'password123', name: 'Test' };

      mockClient.user.findUnique.mockResolvedValue(null);
      mockClient.user.create.mockResolvedValue({
        id: 'user-1',
        email: dto.email,
        name: dto.name,
        image: null,
        provider: 'email',
        emailVerified: null,
      });
      mockClient.tenant.create.mockResolvedValue({
        id: 'tenant-1',
        name: 'Test',
      });
      mockClient.userTenant.create.mockResolvedValue({
        id: 'ut-1',
        userId: 'user-1',
        tenantId: 'tenant-1',
        role: 'ADMIN',
      });
      mockClient.verificationToken.create.mockResolvedValue({});
      mockClient.refreshToken.create.mockResolvedValue({});

      const result = await authService.register(dto);

      expect(mockClient.user.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          email: dto.email,
          name: dto.name,
          passwordHash: 'hashed-password',
          provider: 'email',
        }),
      });

      expect(mockClient.tenant.create).toHaveBeenCalledWith({
        data: { name: 'Test' },
      });

      expect(mockClient.userTenant.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          userId: 'user-1',
          tenantId: 'tenant-1',
          role: 'ADMIN',
        }),
      });

      expect(result.user.email).toBe(dto.email);
      expect(result.accessToken).toBe('mock-access-token');
      expect(result.refreshToken).toBeDefined();
    });

    it('should throw ConflictException for duplicate email', async () => {
      const dto = { email: 'existing@test.com', password: 'password123' };

      mockClient.user.findUnique.mockResolvedValue({ id: 'existing' });

      await expect(authService.register(dto)).rejects.toThrow(ConflictException);
      expect(mockClient.user.create).not.toHaveBeenCalled();
    });

    it('should hash password and never store in plain text', async () => {
      const dto = { email: 'test@test.com', password: 'my-plain-password' };

      mockClient.user.findUnique.mockResolvedValue(null);
      mockClient.user.create.mockResolvedValue({
        id: 'user-1',
        email: dto.email,
        name: null,
        image: null,
        provider: 'email',
        emailVerified: null,
      });
      mockClient.tenant.create.mockResolvedValue({ id: 'tenant-1', name: dto.email });
      mockClient.userTenant.create.mockResolvedValue({
        id: 'ut-1',
        userId: 'user-1',
        tenantId: 'tenant-1',
        role: 'ADMIN',
      });
      mockClient.verificationToken.create.mockResolvedValue({});
      mockClient.refreshToken.create.mockResolvedValue({});

      await authService.register(dto);

      const createCall = mockClient.user.create.mock.calls[0][0];
      expect(createCall.data.passwordHash).toBe('hashed-password');
      expect(createCall.data.passwordHash).not.toBe('my-plain-password');
    });

    it('should send verification email', async () => {
      const dto = { email: 'test@test.com', password: 'password123', name: 'Test' };

      mockClient.user.findUnique.mockResolvedValue(null);
      mockClient.user.create.mockResolvedValue({
        id: 'user-1',
        email: dto.email,
        name: dto.name,
        image: null,
        provider: 'email',
        emailVerified: null,
      });
      mockClient.tenant.create.mockResolvedValue({ id: 'tenant-1', name: dto.name });
      mockClient.userTenant.create.mockResolvedValue({
        id: 'ut-1',
        userId: 'user-1',
        tenantId: 'tenant-1',
        role: 'ADMIN',
      });
      mockClient.verificationToken.create.mockResolvedValue({});
      mockClient.refreshToken.create.mockResolvedValue({});

      await authService.register(dto);

      expect(mockEmailService.sendVerificationEmail).toHaveBeenCalledWith(
        dto.email,
        'mock-uuid-token',
        dto.name
      );
    });
  });

  describe('signIn', () => {
    const mockUser = {
      id: 'user-1',
      email: 'test@test.com',
      name: 'Test',
      image: null,
      provider: 'email',
      passwordHash: 'hashed-password',
      emailVerified: new Date(),
    };

    it('should return AuthResponse with valid credentials', async () => {
      mockClient.user.findUnique.mockResolvedValue(mockUser);
      mockClient.userTenant.findFirst.mockResolvedValue({
        tenantId: 'tenant-1',
        role: 'ADMIN',
      });
      mockClient.refreshToken.create.mockResolvedValue({});

      const bcrypt = await import('bcrypt');
      vi.mocked(bcrypt.default.compare).mockResolvedValue(true as never);

      const result = await authService.signIn('test@test.com', 'password123');

      expect(result.user.email).toBe('test@test.com');
      expect(result.accessToken).toBe('mock-access-token');
      expect(result.refreshToken).toBeDefined();
      expect(result.user.metadata.tenantId).toBe('tenant-1');
      expect(result.user.metadata.role).toBe('ADMIN');
    });

    it('should throw UnauthorizedException for wrong password', async () => {
      mockClient.user.findUnique.mockResolvedValue(mockUser);

      const bcrypt = await import('bcrypt');
      vi.mocked(bcrypt.default.compare).mockResolvedValue(false as never);

      await expect(authService.signIn('test@test.com', 'wrong-password')).rejects.toThrow(
        UnauthorizedException
      );
    });

    it('should throw UnauthorizedException for non-existent email', async () => {
      mockClient.user.findUnique.mockResolvedValue(null);

      await expect(authService.signIn('noone@test.com', 'password123')).rejects.toThrow(
        UnauthorizedException
      );
    });

    it('should throw UnauthorizedException for OAuth-only user (no passwordHash)', async () => {
      mockClient.user.findUnique.mockResolvedValue({
        ...mockUser,
        passwordHash: null,
        provider: 'google',
      });

      await expect(authService.signIn('test@test.com', 'password123')).rejects.toThrow(
        UnauthorizedException
      );
    });
  });

  describe('verifyEmail', () => {
    it('should set emailVerified when token is valid', async () => {
      const futureDate = new Date(Date.now() + 86400000);
      mockClient.verificationToken.findUnique.mockResolvedValue({
        id: 'vt-1',
        token: 'valid-token',
        email: 'test@test.com',
        expiresAt: futureDate,
      });
      mockClient.user.update.mockResolvedValue({});
      mockClient.verificationToken.delete.mockResolvedValue({});

      await authService.verifyEmail('valid-token');

      expect(mockClient.user.update).toHaveBeenCalledWith({
        where: { email: 'test@test.com' },
        data: { emailVerified: expect.any(Date) },
      });
      expect(mockClient.verificationToken.delete).toHaveBeenCalledWith({
        where: { id: 'vt-1' },
      });
    });

    it('should throw for expired token', async () => {
      const pastDate = new Date(Date.now() - 1000);
      mockClient.verificationToken.findUnique.mockResolvedValue({
        id: 'vt-1',
        token: 'expired-token',
        email: 'test@test.com',
        expiresAt: pastDate,
      });
      mockClient.verificationToken.delete.mockResolvedValue({});

      await expect(authService.verifyEmail('expired-token')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw for invalid token', async () => {
      mockClient.verificationToken.findUnique.mockResolvedValue(null);

      await expect(authService.verifyEmail('bad-token')).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('refreshTokens', () => {
    it('should rotate tokens and return new pair', async () => {
      const futureDate = new Date(Date.now() + 86400000);
      mockClient.refreshToken.findUnique.mockResolvedValue({
        id: 'rt-1',
        token: 'valid-refresh',
        userId: 'user-1',
        expiresAt: futureDate,
      });
      mockClient.refreshToken.delete.mockResolvedValue({});
      mockClient.user.findUnique.mockResolvedValue({
        id: 'user-1',
        email: 'test@test.com',
        name: 'Test',
        image: null,
        provider: 'email',
        emailVerified: new Date(),
      });
      mockClient.userTenant.findFirst.mockResolvedValue({
        tenantId: 'tenant-1',
        role: 'ADMIN',
      });
      mockClient.refreshToken.create.mockResolvedValue({});

      const result = await authService.refreshTokens('valid-refresh');

      expect(mockClient.refreshToken.delete).toHaveBeenCalledWith({
        where: { id: 'rt-1' },
      });
      expect(result.accessToken).toBe('mock-access-token');
      expect(result.refreshToken).toBeDefined();
    });

    it('should throw for expired refresh token', async () => {
      const pastDate = new Date(Date.now() - 1000);
      mockClient.refreshToken.findUnique.mockResolvedValue({
        id: 'rt-1',
        token: 'expired-refresh',
        userId: 'user-1',
        expiresAt: pastDate,
      });
      mockClient.refreshToken.delete.mockResolvedValue({});

      await expect(authService.refreshTokens('expired-refresh')).rejects.toThrow(
        UnauthorizedException
      );
    });
  });

  describe('signOut', () => {
    it('should delete the refresh token', async () => {
      mockClient.refreshToken.delete.mockResolvedValue({});

      await authService.signOut('some-token');

      expect(mockClient.refreshToken.delete).toHaveBeenCalledWith({
        where: { token: 'some-token' },
      });
    });

    it('should not throw if refresh token does not exist', async () => {
      mockClient.refreshToken.delete.mockRejectedValue(new Error('Not found'));

      await expect(authService.signOut('bad-token')).resolves.not.toThrow();
    });
  });

  describe('updateProfile', () => {
    it('should update user name and return user profile', async () => {
      mockClient.user.findUnique
        .mockResolvedValueOnce({ id: 'user-1', email: 'test@test.com', name: 'Old' })
        .mockResolvedValueOnce({
          id: 'user-1',
          email: 'test@test.com',
          name: 'New Name',
          image: null,
          provider: 'email',
          emailVerified: new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
          tenants: [{ tenantId: 'tenant-1', role: 'ADMIN', tenant: { name: 'Tenant' } }],
        });
      mockClient.user.update.mockResolvedValue({});

      const result = await authService.updateProfile('user-1', { name: 'New Name' });

      expect(mockClient.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { name: 'New Name' },
      });
      expect(result.name).toBe('New Name');
      expect(result.email).toBe('test@test.com');
    });

    it('should throw UnauthorizedException if user not found', async () => {
      mockClient.user.findUnique.mockResolvedValue(null);

      await expect(authService.updateProfile('nonexistent', { name: 'Test' })).rejects.toThrow(
        UnauthorizedException
      );
    });
  });

  describe('updatePassword', () => {
    const mockUser = {
      id: 'user-1',
      email: 'test@test.com',
      name: 'Test',
      passwordHash: 'hashed-password',
      provider: 'email',
    };

    it('should change password with correct current password', async () => {
      mockClient.user.findUnique.mockResolvedValue(mockUser);
      mockClient.user.update.mockResolvedValue({});

      const bcrypt = await import('bcrypt');
      vi.mocked(bcrypt.default.compare).mockResolvedValue(true as never);

      const result = await authService.updatePassword('user-1', {
        currentPassword: 'old-pass',
        newPassword: 'new-password-123',
      });

      expect(mockClient.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { passwordHash: 'hashed-password' },
      });
      expect(result.message).toBe('Mot de passe mis à jour');
    });

    it('should throw BadRequestException with wrong current password', async () => {
      mockClient.user.findUnique.mockResolvedValue(mockUser);

      const bcrypt = await import('bcrypt');
      vi.mocked(bcrypt.default.compare).mockResolvedValue(false as never);

      await expect(
        authService.updatePassword('user-1', {
          currentPassword: 'wrong',
          newPassword: 'new-password-123',
        })
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException for OAuth user without passwordHash', async () => {
      mockClient.user.findUnique.mockResolvedValue({
        ...mockUser,
        passwordHash: null,
        provider: 'google',
      });

      await expect(
        authService.updatePassword('user-1', {
          currentPassword: 'test',
          newPassword: 'new-password-123',
        })
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException if new password is too short', async () => {
      mockClient.user.findUnique.mockResolvedValue(mockUser);

      const bcrypt = await import('bcrypt');
      vi.mocked(bcrypt.default.compare).mockResolvedValue(true as never);

      await expect(
        authService.updatePassword('user-1', {
          currentPassword: 'old-pass',
          newPassword: 'short',
        })
      ).rejects.toThrow(BadRequestException);
    });
  });
});
