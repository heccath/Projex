import { BadRequestException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../../prisma/prisma.service';
import { TeamService } from './team.service';

function createMockPrismaClient() {
  return {
    userTenant: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
    },
    invitation: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
    },
    projectAccess: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
    },
    $transaction: vi.fn((fn: (tx: unknown) => Promise<unknown>) =>
      fn({
        userTenant: {
          create: vi.fn(),
        },
        invitation: {
          update: vi.fn(),
        },
        projectAccess: {
          create: vi.fn(),
        },
      })
    ),
  };
}

describe('TeamService', () => {
  let service: TeamService;
  let mockClient: ReturnType<typeof createMockPrismaClient>;

  beforeEach(() => {
    mockClient = createMockPrismaClient();

    const mockPrismaService = {
      client: mockClient,
    } as unknown as PrismaService;

    service = new TeamService(mockPrismaService);
  });

  describe('getMembers', () => {
    it('should return members list', async () => {
      mockClient.userTenant.findMany.mockResolvedValue([
        {
          id: 'ut-1',
          userId: 'u-1',
          role: 'ADMIN',
          user: { id: 'u-1', name: 'Admin', email: 'admin@test.com' },
        },
      ]);

      const result = await service.getMembers('tenant-1');
      expect(result).toHaveLength(1);
      expect(result[0].user.email).toBe('admin@test.com');
    });
  });

  describe('createInvitation', () => {
    it('should create invitation', async () => {
      mockClient.user.findUnique.mockResolvedValue(null);
      mockClient.invitation.findFirst.mockResolvedValue(null);
      mockClient.invitation.create.mockResolvedValue({
        id: 'inv-1',
        email: 'new@test.com',
        role: 'PM',
        status: 'PENDING',
        token: 'token-1',
      });

      const result = await service.createInvitation('tenant-1', 'user-1', 'new@test.com', 'PM');

      expect(result.email).toBe('new@test.com');
    });

    it('should throw when user already member', async () => {
      mockClient.user.findUnique.mockResolvedValue({ id: 'u-2' });
      mockClient.userTenant.findUnique.mockResolvedValue({ id: 'ut-2' });

      await expect(
        service.createInvitation('tenant-1', 'user-1', 'existing@test.com', 'PM')
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw when pending invitation exists', async () => {
      mockClient.user.findUnique.mockResolvedValue(null);
      mockClient.invitation.findFirst.mockResolvedValue({ id: 'inv-1' });

      await expect(
        service.createInvitation('tenant-1', 'user-1', 'pending@test.com', 'PM')
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('acceptInvitation', () => {
    it('should throw NotFoundException when invitation not found', async () => {
      mockClient.invitation.findUnique.mockResolvedValue(null);

      await expect(service.acceptInvitation('token-x', 'user-1')).rejects.toThrow(
        NotFoundException
      );
    });

    it('should throw when invitation already used', async () => {
      mockClient.invitation.findUnique.mockResolvedValue({
        status: 'ACCEPTED',
      });

      await expect(service.acceptInvitation('token-1', 'user-1')).rejects.toThrow(
        BadRequestException
      );
    });

    it('should throw when invitation expired', async () => {
      mockClient.invitation.findUnique.mockResolvedValue({
        id: 'inv-1',
        status: 'PENDING',
        expiresAt: new Date(Date.now() - 86400000),
      });
      mockClient.invitation.update.mockResolvedValue({});

      await expect(service.acceptInvitation('token-1', 'user-1')).rejects.toThrow(
        BadRequestException
      );
    });

    it('should accept invitation and create membership', async () => {
      mockClient.invitation.findUnique.mockResolvedValue({
        id: 'inv-1',
        status: 'PENDING',
        tenantId: 'tenant-1',
        role: 'PM',
        expiresAt: new Date(Date.now() + 86400000),
      });
      mockClient.userTenant.findUnique.mockResolvedValue(null);

      const result = await service.acceptInvitation('token-1', 'user-1');

      expect(result.tenantId).toBe('tenant-1');
      expect(result.alreadyMember).toBe(false);
      expect(mockClient.$transaction).toHaveBeenCalled();
    });

    it('should handle already-member case', async () => {
      mockClient.invitation.findUnique.mockResolvedValue({
        id: 'inv-1',
        status: 'PENDING',
        tenantId: 'tenant-1',
        role: 'PM',
        expiresAt: new Date(Date.now() + 86400000),
      });
      mockClient.userTenant.findUnique.mockResolvedValue({ id: 'ut-1' });
      mockClient.invitation.update.mockResolvedValue({});

      const result = await service.acceptInvitation('token-1', 'user-1');

      expect(result.alreadyMember).toBe(true);
      expect(mockClient.$transaction).not.toHaveBeenCalled();
    });
  });

  describe('updateRole', () => {
    it('should update role', async () => {
      mockClient.userTenant.findUnique.mockResolvedValue({
        userId: 'u-2',
        tenantId: 'tenant-1',
        role: 'PM',
      });
      mockClient.userTenant.update.mockResolvedValue({
        userId: 'u-2',
        role: 'REVIEWER',
        user: { id: 'u-2', name: 'User', email: 'u@test.com' },
      });

      const result = await service.updateRole('tenant-1', 'u-2', 'admin-1', 'REVIEWER');

      expect(result.role).toBe('REVIEWER');
    });

    it('should throw when member not found', async () => {
      mockClient.userTenant.findUnique.mockResolvedValue(null);

      await expect(service.updateRole('tenant-1', 'u-x', 'admin-1', 'PM')).rejects.toThrow(
        NotFoundException
      );
    });

    it('should throw when demoting last admin', async () => {
      mockClient.userTenant.findUnique.mockResolvedValue({
        userId: 'admin-1',
        tenantId: 'tenant-1',
        role: 'ADMIN',
      });
      mockClient.userTenant.count.mockResolvedValue(1);

      await expect(service.updateRole('tenant-1', 'admin-1', 'admin-1', 'PM')).rejects.toThrow(
        BadRequestException
      );
    });
  });

  describe('getInvitations', () => {
    it('should return pending invitations', async () => {
      mockClient.invitation.findMany.mockResolvedValue([
        { id: 'inv-1', email: 'a@test.com', role: 'PM', status: 'PENDING' },
      ]);

      const result = await service.getInvitations('tenant-1');
      expect(result).toHaveLength(1);
      expect(mockClient.invitation.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { tenantId: 'tenant-1', status: 'PENDING' },
        })
      );
    });
  });

  describe('cancelInvitation', () => {
    it('should cancel a pending invitation', async () => {
      mockClient.invitation.findFirst.mockResolvedValue({ id: 'inv-1' });
      mockClient.invitation.delete.mockResolvedValue({});

      await service.cancelInvitation('inv-1', 'tenant-1');

      expect(mockClient.invitation.delete).toHaveBeenCalledWith({
        where: { id: 'inv-1' },
      });
    });

    it('should throw when invitation not found', async () => {
      mockClient.invitation.findFirst.mockResolvedValue(null);

      await expect(service.cancelInvitation('inv-x', 'tenant-1')).rejects.toThrow(
        NotFoundException
      );
    });
  });

  describe('getInvitationByToken', () => {
    it('should return valid invitation with tenant info', async () => {
      mockClient.invitation.findUnique.mockResolvedValue({
        id: 'inv-1',
        status: 'PENDING',
        expiresAt: new Date(Date.now() + 86400000),
        tenant: { id: 'tenant-1', name: 'My Org' },
      });

      const result = await service.getInvitationByToken('token-1');
      expect(result.tenant.name).toBe('My Org');
    });

    it('should throw when token not found', async () => {
      mockClient.invitation.findUnique.mockResolvedValue(null);

      await expect(service.getInvitationByToken('bad-token')).rejects.toThrow(NotFoundException);
    });

    it('should throw when invitation already used', async () => {
      mockClient.invitation.findUnique.mockResolvedValue({
        id: 'inv-1',
        status: 'ACCEPTED',
      });

      await expect(service.getInvitationByToken('token-1')).rejects.toThrow(BadRequestException);
    });

    it('should throw when invitation expired', async () => {
      mockClient.invitation.findUnique.mockResolvedValue({
        id: 'inv-1',
        status: 'PENDING',
        expiresAt: new Date(Date.now() - 86400000),
      });

      await expect(service.getInvitationByToken('token-1')).rejects.toThrow(BadRequestException);
    });
  });

  describe('removeMember', () => {
    it('should throw when trying to remove self', async () => {
      await expect(service.removeMember('tenant-1', 'user-1', 'user-1')).rejects.toThrow(
        BadRequestException
      );
    });

    it('should throw when member not found', async () => {
      mockClient.userTenant.findUnique.mockResolvedValue(null);

      await expect(service.removeMember('tenant-1', 'u-x', 'admin-1')).rejects.toThrow(
        NotFoundException
      );
    });

    it('should throw when removing last admin', async () => {
      mockClient.userTenant.findUnique.mockResolvedValue({
        userId: 'admin-2',
        role: 'ADMIN',
      });
      mockClient.userTenant.count.mockResolvedValue(1);

      await expect(service.removeMember('tenant-1', 'admin-2', 'admin-1')).rejects.toThrow(
        BadRequestException
      );
    });

    it('should remove member successfully', async () => {
      mockClient.userTenant.findUnique.mockResolvedValue({
        userId: 'u-2',
        role: 'PM',
      });
      mockClient.userTenant.delete.mockResolvedValue({});

      await service.removeMember('tenant-1', 'u-2', 'admin-1');

      expect(mockClient.userTenant.delete).toHaveBeenCalled();
    });
  });

  describe('createInvitation with projectId', () => {
    it('should create project-specific invitation for existing member', async () => {
      mockClient.user.findUnique.mockResolvedValue({ id: 'u-2' });
      mockClient.userTenant.findUnique.mockResolvedValue({ id: 'ut-2' });
      mockClient.projectAccess.findUnique.mockResolvedValue(null);
      mockClient.invitation.findFirst.mockResolvedValue(null);
      mockClient.invitation.create.mockResolvedValue({
        id: 'inv-1',
        email: 'reviewer@test.com',
        role: 'REVIEWER',
        status: 'PENDING',
        token: 'token-1',
      });

      const result = await service.createInvitation(
        'tenant-1',
        'user-1',
        'reviewer@test.com',
        'REVIEWER',
        'project-1'
      );

      expect(result.role).toBe('REVIEWER');
    });

    it('should throw when member already has project access', async () => {
      mockClient.user.findUnique.mockResolvedValue({ id: 'u-2' });
      mockClient.userTenant.findUnique.mockResolvedValue({ id: 'ut-2' });
      mockClient.projectAccess.findUnique.mockResolvedValue({ id: 'pa-1' });

      await expect(
        service.createInvitation('tenant-1', 'user-1', 'reviewer@test.com', 'REVIEWER', 'project-1')
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('getProjectReviewers', () => {
    it('should return project reviewers', async () => {
      mockClient.projectAccess.findMany.mockResolvedValue([
        {
          id: 'pa-1',
          userId: 'u-2',
          user: { id: 'u-2', name: 'Reviewer', email: 'r@test.com', image: null },
        },
      ]);

      const result = await service.getProjectReviewers('project-1', 'tenant-1');
      expect(result).toHaveLength(1);
      expect(result[0].user.email).toBe('r@test.com');
    });
  });

  describe('revokeProjectAccess', () => {
    it('should revoke access', async () => {
      mockClient.projectAccess.findFirst.mockResolvedValue({ id: 'pa-1' });
      mockClient.projectAccess.delete.mockResolvedValue({});

      await service.revokeProjectAccess('project-1', 'u-2', 'tenant-1');

      expect(mockClient.projectAccess.delete).toHaveBeenCalledWith({
        where: { id: 'pa-1' },
      });
    });

    it('should throw when access not found', async () => {
      mockClient.projectAccess.findFirst.mockResolvedValue(null);

      await expect(service.revokeProjectAccess('project-1', 'u-x', 'tenant-1')).rejects.toThrow(
        NotFoundException
      );
    });
  });
});
