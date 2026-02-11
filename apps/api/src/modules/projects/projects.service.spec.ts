import { PrismaService } from '@/prisma/prisma.service';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProjectsService } from './projects.service';

function createMockPrismaClient() {
  return {
    project: {
      create: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      update: vi.fn(),
    },
  };
}

describe('ProjectsService', () => {
  let service: ProjectsService;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let mockClient: ReturnType<typeof createMockPrismaClient> & { projectAccess: any };

  beforeEach(() => {
    const base = createMockPrismaClient();
    mockClient = Object.assign(base, {
      projectAccess: {
        findMany: vi.fn(),
        findUnique: vi.fn(),
      },
    });

    const mockPrismaService = {
      client: mockClient,
    } as unknown as PrismaService;

    service = new ProjectsService(mockPrismaService);
  });

  describe('create', () => {
    const validDescription = 'A'.repeat(50);

    it('should create a project with DRAFT status', async () => {
      const now = new Date();
      mockClient.project.create.mockResolvedValue({
        id: 'project-1',
        name: 'Mon projet',
        description: validDescription,
        status: 'DRAFT',
        tenantId: 'tenant-1',
        createdById: 'user-1',
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      });

      const result = await service.create('Mon projet', validDescription, 'tenant-1', 'user-1');

      expect(result.id).toBe('project-1');
      expect(result.status).toBe('DRAFT');
      expect(mockClient.project.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          name: 'Mon projet',
          description: validDescription,
          status: 'DRAFT',
          tenantId: 'tenant-1',
          createdById: 'user-1',
        }),
      });
    });

    it('should throw BadRequestException when name is empty', async () => {
      await expect(service.create('', validDescription, 'tenant-1', 'user-1')).rejects.toThrow(
        BadRequestException
      );
    });

    it('should throw BadRequestException when name is only whitespace', async () => {
      await expect(service.create('   ', validDescription, 'tenant-1', 'user-1')).rejects.toThrow(
        BadRequestException
      );
    });

    it('should throw BadRequestException when name exceeds max length', async () => {
      await expect(
        service.create('A'.repeat(101), validDescription, 'tenant-1', 'user-1')
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when description is too short', async () => {
      await expect(
        service.create('Mon projet', 'Trop court', 'tenant-1', 'user-1')
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when description is empty', async () => {
      await expect(service.create('Mon projet', '', 'tenant-1', 'user-1')).rejects.toThrow(
        BadRequestException
      );
    });

    it('should trim name and description', async () => {
      mockClient.project.create.mockResolvedValue({
        id: 'project-1',
        name: 'Mon projet',
        description: validDescription,
        status: 'DRAFT',
        tenantId: 'tenant-1',
        createdById: 'user-1',
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
      });

      await service.create('  Mon projet  ', '  ' + validDescription + '  ', 'tenant-1', 'user-1');

      expect(mockClient.project.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          name: 'Mon projet',
          description: validDescription,
        }),
      });
    });
  });

  describe('findById', () => {
    it('should return project with sections when found', async () => {
      const project = {
        id: 'project-1',
        name: 'Mon projet',
        tenantId: 'tenant-1',
        deletedAt: null,
        createdBy: { id: 'user-1', name: 'Test', email: 'test@test.com' },
        sections: [],
      };
      mockClient.project.findFirst.mockResolvedValue(project);

      const result = await service.findById('project-1', 'tenant-1');

      expect(result).toEqual(project);
      expect(mockClient.project.findFirst).toHaveBeenCalledWith({
        where: { id: 'project-1', tenantId: 'tenant-1', deletedAt: null },
        include: {
          createdBy: { select: { id: true, name: true, email: true } },
          sections: {
            where: { deletedAt: null },
            orderBy: { order: 'asc' },
            select: {
              id: true,
              type: true,
              title: true,
              content: true,
              order: true,
              createdAt: true,
              updatedAt: true,
            },
          },
        },
      });
    });

    it('should return project with sections ordered by order', async () => {
      const now = new Date();
      const project = {
        id: 'project-1',
        name: 'Mon projet',
        tenantId: 'tenant-1',
        deletedAt: null,
        createdBy: { id: 'user-1', name: 'Test', email: 'test@test.com' },
        sections: [
          {
            id: 's1',
            type: 'PRODUCT_VISION',
            title: 'Vision Produit',
            content: 'La vision.',
            order: 0,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 's2',
            type: 'FUNCTIONAL_REQUIREMENTS',
            title: 'Exigences Fonctionnelles',
            content: 'Les exigences.',
            order: 1,
            createdAt: now,
            updatedAt: now,
          },
        ],
      };
      mockClient.project.findFirst.mockResolvedValue(project);

      const result = await service.findById('project-1', 'tenant-1');

      expect(result.sections).toHaveLength(2);
      expect(result.sections[0].type).toBe('PRODUCT_VISION');
      expect(result.sections[1].type).toBe('FUNCTIONAL_REQUIREMENTS');
    });

    it('should throw NotFoundException when project not found', async () => {
      mockClient.project.findFirst.mockResolvedValue(null);

      await expect(service.findById('nonexistent', 'tenant-1')).rejects.toThrow(NotFoundException);
    });

    it('should allow REVIEWER to view any tenant project', async () => {
      const project = {
        id: 'project-1',
        name: 'Mon projet',
        tenantId: 'tenant-1',
        deletedAt: null,
        createdBy: { id: 'user-1', name: 'Test', email: 'test@test.com' },
        sections: [],
      };
      mockClient.project.findFirst.mockResolvedValue(project);

      const result = await service.findById('project-1', 'tenant-1', 'reviewer-1', 'REVIEWER');

      expect(result).toEqual(project);
    });
  });

  describe('list', () => {
    const defaultParams = {
      page: 1,
      limit: 20,
      sortBy: 'updatedAt',
      sortOrder: 'desc' as const,
    };

    const mockProject = {
      id: 'project-1',
      name: 'Mon projet',
      status: 'DRAFT',
      tenantId: 'tenant-1',
      createdById: 'user-1',
      createdBy: { id: 'user-1', name: 'Test User', email: 'test@test.com' },
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
    };

    it('should return all tenant projects for ADMIN', async () => {
      mockClient.project.findMany.mockResolvedValue([mockProject]);
      mockClient.project.count.mockResolvedValue(1);

      const result = await service.list('tenant-1', 'user-1', 'ADMIN', defaultParams);

      expect(result.items).toHaveLength(1);
      expect(result.meta.total).toBe(1);
      expect(mockClient.project.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { tenantId: 'tenant-1', deletedAt: null },
        })
      );
    });

    it('should filter by createdById for PM', async () => {
      mockClient.project.findMany.mockResolvedValue([mockProject]);
      mockClient.project.count.mockResolvedValue(1);

      await service.list('tenant-1', 'user-1', 'PM', defaultParams);

      expect(mockClient.project.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { tenantId: 'tenant-1', deletedAt: null, createdById: 'user-1' },
        })
      );
    });

    it('should return all tenant projects for REVIEWER', async () => {
      mockClient.project.findMany.mockResolvedValue([mockProject]);
      mockClient.project.count.mockResolvedValue(1);

      const result = await service.list('tenant-1', 'user-1', 'REVIEWER', defaultParams);

      expect(mockClient.project.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { tenantId: 'tenant-1', deletedAt: null },
        })
      );
      expect(result.items).toHaveLength(1);
    });

    it('should compute pagination meta correctly', async () => {
      mockClient.project.findMany.mockResolvedValue([mockProject]);
      mockClient.project.count.mockResolvedValue(45);

      const result = await service.list('tenant-1', 'user-1', 'ADMIN', defaultParams);

      expect(result.meta).toEqual({
        page: 1,
        limit: 20,
        total: 45,
        totalPages: 3,
      });
    });

    it('should return totalPages 0 when no projects', async () => {
      mockClient.project.findMany.mockResolvedValue([]);
      mockClient.project.count.mockResolvedValue(0);

      const result = await service.list('tenant-1', 'user-1', 'ADMIN', defaultParams);

      expect(result.meta.total).toBe(0);
      expect(result.meta.totalPages).toBe(0);
    });

    it('should include createdBy relation', async () => {
      mockClient.project.findMany.mockResolvedValue([mockProject]);
      mockClient.project.count.mockResolvedValue(1);

      await service.list('tenant-1', 'user-1', 'ADMIN', defaultParams);

      expect(mockClient.project.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          include: {
            createdBy: { select: { id: true, name: true, email: true } },
          },
        })
      );
    });

    it('should apply sorting and pagination', async () => {
      mockClient.project.findMany.mockResolvedValue([]);
      mockClient.project.count.mockResolvedValue(0);

      await service.list('tenant-1', 'user-1', 'ADMIN', {
        page: 2,
        limit: 10,
        sortBy: 'name',
        sortOrder: 'asc',
      });

      expect(mockClient.project.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { name: 'asc' },
          skip: 10,
          take: 10,
        })
      );
    });
  });

  describe('update', () => {
    const validDescription = 'A'.repeat(50);
    const existingProject = {
      id: 'project-1',
      name: 'Old name',
      description: validDescription,
      status: 'DRAFT',
      tenantId: 'tenant-1',
      createdById: 'user-1',
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
    };

    it('should update name successfully', async () => {
      mockClient.project.findFirst.mockResolvedValue(existingProject);
      const updated = { ...existingProject, name: 'New name' };
      mockClient.project.update.mockResolvedValue(updated);

      const result = await service.update('project-1', 'tenant-1', 'user-1', 'PM', {
        name: 'New name',
      });

      expect(result.name).toBe('New name');
      expect(mockClient.project.update).toHaveBeenCalledWith({
        where: { id: 'project-1' },
        data: { name: 'New name' },
        include: {
          createdBy: { select: { id: true, name: true, email: true } },
        },
      });
    });

    it('should update description successfully', async () => {
      const newDesc = 'B'.repeat(60);
      mockClient.project.findFirst.mockResolvedValue(existingProject);
      mockClient.project.update.mockResolvedValue({
        ...existingProject,
        description: newDesc,
      });

      const result = await service.update('project-1', 'tenant-1', 'user-1', 'PM', {
        description: newDesc,
      });

      expect(result.description).toBe(newDesc);
    });

    it('should update both name and description', async () => {
      const newDesc = 'B'.repeat(60);
      mockClient.project.findFirst.mockResolvedValue(existingProject);
      mockClient.project.update.mockResolvedValue({
        ...existingProject,
        name: 'New name',
        description: newDesc,
      });

      const result = await service.update('project-1', 'tenant-1', 'user-1', 'PM', {
        name: 'New name',
        description: newDesc,
      });

      expect(result.name).toBe('New name');
      expect(result.description).toBe(newDesc);
    });

    it('should throw NotFoundException when project not found', async () => {
      mockClient.project.findFirst.mockResolvedValue(null);

      await expect(
        service.update('nonexistent', 'tenant-1', 'user-1', 'PM', {
          name: 'New',
        })
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when PM is not the creator', async () => {
      mockClient.project.findFirst.mockResolvedValue(existingProject);

      await expect(
        service.update('project-1', 'tenant-1', 'other-user', 'PM', {
          name: 'New',
        })
      ).rejects.toThrow(ForbiddenException);
    });

    it('should allow ADMIN to update any project', async () => {
      mockClient.project.findFirst.mockResolvedValue(existingProject);
      mockClient.project.update.mockResolvedValue({
        ...existingProject,
        name: 'Admin edit',
      });

      const result = await service.update('project-1', 'tenant-1', 'admin-user', 'ADMIN', {
        name: 'Admin edit',
      });

      expect(result.name).toBe('Admin edit');
    });

    it('should throw BadRequestException when no fields provided', async () => {
      mockClient.project.findFirst.mockResolvedValue(existingProject);

      await expect(service.update('project-1', 'tenant-1', 'user-1', 'PM', {})).rejects.toThrow(
        BadRequestException
      );
    });

    it('should throw BadRequestException when name is empty after trim', async () => {
      mockClient.project.findFirst.mockResolvedValue(existingProject);

      await expect(
        service.update('project-1', 'tenant-1', 'user-1', 'PM', {
          name: '   ',
        })
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when description too short', async () => {
      mockClient.project.findFirst.mockResolvedValue(existingProject);

      await expect(
        service.update('project-1', 'tenant-1', 'user-1', 'PM', {
          description: 'Short',
        })
      ).rejects.toThrow(BadRequestException);
    });

    it('should trim name and description', async () => {
      const newDesc = '  ' + 'B'.repeat(60) + '  ';
      mockClient.project.findFirst.mockResolvedValue(existingProject);
      mockClient.project.update.mockResolvedValue({
        ...existingProject,
        name: 'Trimmed',
        description: 'B'.repeat(60),
      });

      await service.update('project-1', 'tenant-1', 'user-1', 'PM', {
        name: '  Trimmed  ',
        description: newDesc,
      });

      expect(mockClient.project.update).toHaveBeenCalledWith({
        where: { id: 'project-1' },
        data: { name: 'Trimmed', description: 'B'.repeat(60) },
        include: {
          createdBy: { select: { id: true, name: true, email: true } },
        },
      });
    });
  });

  describe('softDelete', () => {
    const existingProject = {
      id: 'project-1',
      name: 'My project',
      tenantId: 'tenant-1',
      createdById: 'user-1',
      deletedAt: null,
    };

    it('should soft-delete project successfully', async () => {
      mockClient.project.findFirst.mockResolvedValue(existingProject);
      mockClient.project.update.mockResolvedValue({
        ...existingProject,
        deletedAt: new Date(),
      });

      await service.softDelete('project-1', 'tenant-1', 'user-1', 'PM');

      expect(mockClient.project.update).toHaveBeenCalledWith({
        where: { id: 'project-1' },
        data: { deletedAt: expect.any(Date) },
      });
    });

    it('should throw NotFoundException when project not found', async () => {
      mockClient.project.findFirst.mockResolvedValue(null);

      await expect(service.softDelete('nonexistent', 'tenant-1', 'user-1', 'PM')).rejects.toThrow(
        NotFoundException
      );
    });

    it('should throw ForbiddenException when PM is not the creator', async () => {
      mockClient.project.findFirst.mockResolvedValue(existingProject);

      await expect(service.softDelete('project-1', 'tenant-1', 'other-user', 'PM')).rejects.toThrow(
        ForbiddenException
      );
    });

    it('should allow ADMIN to delete any project', async () => {
      mockClient.project.findFirst.mockResolvedValue(existingProject);
      mockClient.project.update.mockResolvedValue({
        ...existingProject,
        deletedAt: new Date(),
      });

      await service.softDelete('project-1', 'tenant-1', 'admin-user', 'ADMIN');

      expect(mockClient.project.update).toHaveBeenCalled();
    });
  });

  describe('restore', () => {
    const deletedProject = {
      id: 'project-1',
      name: 'My project',
      tenantId: 'tenant-1',
      createdById: 'user-1',
      deletedAt: new Date(),
    };

    it('should restore a soft-deleted project', async () => {
      mockClient.project.findFirst.mockResolvedValue(deletedProject);
      const restored = { ...deletedProject, deletedAt: null };
      mockClient.project.update.mockResolvedValue(restored);

      const result = await service.restore('project-1', 'tenant-1', 'user-1', 'PM');

      expect(result.deletedAt).toBeNull();
      expect(mockClient.project.update).toHaveBeenCalledWith({
        where: { id: 'project-1' },
        data: { deletedAt: null },
        include: {
          createdBy: { select: { id: true, name: true, email: true } },
        },
      });
    });

    it('should throw NotFoundException when deleted project not found', async () => {
      mockClient.project.findFirst.mockResolvedValue(null);

      await expect(service.restore('nonexistent', 'tenant-1', 'user-1', 'PM')).rejects.toThrow(
        NotFoundException
      );
    });

    it('should throw ForbiddenException when PM is not the creator', async () => {
      mockClient.project.findFirst.mockResolvedValue(deletedProject);

      await expect(service.restore('project-1', 'tenant-1', 'other-user', 'PM')).rejects.toThrow(
        ForbiddenException
      );
    });

    it('should allow ADMIN to restore any project', async () => {
      mockClient.project.findFirst.mockResolvedValue(deletedProject);
      mockClient.project.update.mockResolvedValue({
        ...deletedProject,
        deletedAt: null,
      });

      const result = await service.restore('project-1', 'tenant-1', 'admin-user', 'ADMIN');

      expect(result.deletedAt).toBeNull();
    });
  });
});
