import { PrismaService } from '@/prisma/prisma.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrivacyService } from './privacy.service';

function createMockPrismaClient() {
  return {
    user: { findUnique: vi.fn(), update: vi.fn() },
    project: { findMany: vi.fn() },
    documentSection: { findMany: vi.fn() },
    prompt: { findMany: vi.fn() },
    userTenant: { count: vi.fn(), findFirst: vi.fn() },
  };
}

const mockUser = {
  id: 'user-1',
  email: 'test@example.com',
  name: 'Test User',
  passwordHash: 'hashed',
  image: null,
  provider: 'email',
  emailVerified: new Date(),
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-02'),
  deletedAt: null,
  deletionRequestedAt: null,
  deletionToken: null,
  deletionTokenExpiresAt: null,
};

describe('PrivacyService', () => {
  let service: PrivacyService;
  let mockClient: ReturnType<typeof createMockPrismaClient>;

  beforeEach(() => {
    mockClient = createMockPrismaClient();

    const mockPrismaService = {
      client: mockClient,
    } as unknown as PrismaService;

    service = new PrivacyService(mockPrismaService);
  });

  describe('exportUserData', () => {
    it('should return correct data structure with profile, projects, documentation, prompts', async () => {
      mockClient.user.findUnique.mockResolvedValue(mockUser);

      const mockProjects = [
        {
          id: 'project-1',
          name: 'Project 1',
          description: 'Description 1',
          status: 'DRAFT',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];
      mockClient.project.findMany.mockResolvedValue(mockProjects);

      const mockDocs = [
        {
          id: 'doc-1',
          projectId: 'project-1',
          type: 'PRODUCT_VISION',
          title: 'Vision',
          content: 'Vision content',
          order: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];
      mockClient.documentSection.findMany.mockResolvedValue(mockDocs);

      const mockPrompts = [
        {
          id: 'prompt-1',
          projectId: 'project-1',
          type: 'ARCHITECTURE',
          title: 'Arch prompt',
          content: 'Prompt content',
          order: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];
      mockClient.prompt.findMany.mockResolvedValue(mockPrompts);

      const result = await service.exportUserData('user-1', 'tenant-1');

      expect(result).toHaveProperty('profile');
      expect(result).toHaveProperty('projects');
      expect(result).toHaveProperty('documentation');
      expect(result).toHaveProperty('prompts');

      expect(result.profile).toEqual({
        name: 'Test User',
        email: 'test@example.com',
        createdAt: mockUser.createdAt.toISOString(),
        provider: 'email',
      });

      expect(result.projects).toHaveLength(1);
      expect(result.documentation).toHaveLength(1);
      expect(result.prompts).toHaveLength(1);
    });

    it('should exclude sensitive fields (passwordHash, tokens, API keys)', async () => {
      mockClient.user.findUnique.mockResolvedValue(mockUser);
      mockClient.project.findMany.mockResolvedValue([]);
      mockClient.documentSection.findMany.mockResolvedValue([]);
      mockClient.prompt.findMany.mockResolvedValue([]);

      const result = await service.exportUserData('user-1', 'tenant-1');

      const profileStr = JSON.stringify(result.profile);
      expect(profileStr).not.toContain('passwordHash');
      expect(profileStr).not.toContain('deletionToken');
      expect(profileStr).not.toContain('encryptedKey');

      // Verify only safe fields are present
      expect(Object.keys(result.profile)).toEqual(['name', 'email', 'createdAt', 'provider']);
    });

    it('should throw NotFoundException when user not found', async () => {
      mockClient.user.findUnique.mockResolvedValue(null);

      await expect(service.exportUserData('nonexistent', 'tenant-1')).rejects.toThrow(
        NotFoundException
      );
    });

    it('should query projects for the correct user and tenant', async () => {
      mockClient.user.findUnique.mockResolvedValue(mockUser);
      mockClient.project.findMany.mockResolvedValue([]);
      mockClient.documentSection.findMany.mockResolvedValue([]);
      mockClient.prompt.findMany.mockResolvedValue([]);

      await service.exportUserData('user-1', 'tenant-1');

      expect(mockClient.project.findMany).toHaveBeenCalledWith({
        where: { createdById: 'user-1', tenantId: 'tenant-1', deletedAt: null },
        select: {
          id: true,
          name: true,
          description: true,
          status: true,
          createdAt: true,
          updatedAt: true,
        },
      });
    });

    it('should return empty arrays when user has no data', async () => {
      mockClient.user.findUnique.mockResolvedValue(mockUser);
      mockClient.project.findMany.mockResolvedValue([]);
      mockClient.documentSection.findMany.mockResolvedValue([]);
      mockClient.prompt.findMany.mockResolvedValue([]);

      const result = await service.exportUserData('user-1', 'tenant-1');

      expect(result.projects).toEqual([]);
      expect(result.documentation).toEqual([]);
      expect(result.prompts).toEqual([]);
    });
  });

  describe('requestDeletion', () => {
    it('should set deletionToken and return token with expiry', async () => {
      mockClient.user.findUnique.mockResolvedValue(mockUser);
      mockClient.userTenant.count.mockResolvedValue(2);
      mockClient.user.update.mockResolvedValue({});

      const result = await service.requestDeletion('user-1', 'tenant-1');

      expect(result).toHaveProperty('token');
      expect(result).toHaveProperty('expiresAt');
      expect(typeof result.token).toBe('string');
      expect(result.expiresAt).toBeInstanceOf(Date);

      expect(mockClient.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: {
          deletionRequestedAt: expect.any(Date),
          deletionToken: expect.any(String),
          deletionTokenExpiresAt: expect.any(Date),
        },
      });
    });

    it('should throw BadRequestException when user is the last admin', async () => {
      mockClient.user.findUnique.mockResolvedValue(mockUser);
      mockClient.userTenant.count.mockResolvedValue(1);
      mockClient.userTenant.findFirst.mockResolvedValue({
        id: 'ut-1',
        userId: 'user-1',
        tenantId: 'tenant-1',
        role: 'ADMIN',
      });

      await expect(service.requestDeletion('user-1', 'tenant-1')).rejects.toThrow(
        BadRequestException
      );
    });

    it('should allow deletion when there are multiple admins', async () => {
      mockClient.user.findUnique.mockResolvedValue(mockUser);
      mockClient.userTenant.count.mockResolvedValue(2);
      mockClient.user.update.mockResolvedValue({});

      const result = await service.requestDeletion('user-1', 'tenant-1');

      expect(result).toHaveProperty('token');
    });

    it('should allow deletion when user is not an admin (even if only 1 admin)', async () => {
      mockClient.user.findUnique.mockResolvedValue(mockUser);
      mockClient.userTenant.count.mockResolvedValue(1);
      // User is not an admin
      mockClient.userTenant.findFirst.mockResolvedValue(null);
      mockClient.user.update.mockResolvedValue({});

      const result = await service.requestDeletion('user-1', 'tenant-1');

      expect(result).toHaveProperty('token');
    });

    it('should throw NotFoundException when user not found', async () => {
      mockClient.user.findUnique.mockResolvedValue(null);

      await expect(service.requestDeletion('nonexistent', 'tenant-1')).rejects.toThrow(
        NotFoundException
      );
    });
  });

  describe('cancelDeletion', () => {
    it('should clear deletion fields and return success', async () => {
      const userWithDeletion = {
        ...mockUser,
        deletionRequestedAt: new Date(),
        deletionToken: 'valid-token',
        deletionTokenExpiresAt: new Date(Date.now() + 86400000), // +1 day
      };
      mockClient.user.findUnique.mockResolvedValue(userWithDeletion);
      mockClient.user.update.mockResolvedValue({});

      const result = await service.cancelDeletion('valid-token');

      expect(result).toEqual({ success: true });
      expect(mockClient.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: {
          deletionRequestedAt: null,
          deletionToken: null,
          deletionTokenExpiresAt: null,
        },
      });
    });

    it('should throw NotFoundException when token is invalid', async () => {
      mockClient.user.findUnique.mockResolvedValue(null);

      await expect(service.cancelDeletion('invalid-token')).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when token is expired', async () => {
      const userWithExpiredDeletion = {
        ...mockUser,
        deletionRequestedAt: new Date(),
        deletionToken: 'expired-token',
        deletionTokenExpiresAt: new Date(Date.now() - 86400000), // -1 day
      };
      mockClient.user.findUnique.mockResolvedValue(userWithExpiredDeletion);

      await expect(service.cancelDeletion('expired-token')).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when expiresAt is null', async () => {
      const userNoExpiry = {
        ...mockUser,
        deletionRequestedAt: new Date(),
        deletionToken: 'some-token',
        deletionTokenExpiresAt: null,
      };
      mockClient.user.findUnique.mockResolvedValue(userNoExpiry);

      await expect(service.cancelDeletion('some-token')).rejects.toThrow(BadRequestException);
    });
  });

  describe('getPrivacyStatus', () => {
    it('should return deletion status when no deletion requested', async () => {
      mockClient.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.getPrivacyStatus('user-1');

      expect(result).toEqual({
        deletionRequested: false,
        deletionRequestedAt: null,
        deletionTokenExpiresAt: null,
      });
    });

    it('should return deletion status when deletion is requested', async () => {
      const requestedAt = new Date();
      const expiresAt = new Date(Date.now() + 86400000);
      const userWithDeletion = {
        ...mockUser,
        deletionRequestedAt: requestedAt,
        deletionToken: 'token',
        deletionTokenExpiresAt: expiresAt,
      };
      mockClient.user.findUnique.mockResolvedValue(userWithDeletion);

      const result = await service.getPrivacyStatus('user-1');

      expect(result).toEqual({
        deletionRequested: true,
        deletionRequestedAt: requestedAt,
        deletionTokenExpiresAt: expiresAt,
      });
    });

    it('should throw NotFoundException when user not found', async () => {
      mockClient.user.findUnique.mockResolvedValue(null);

      await expect(service.getPrivacyStatus('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });
});
