import { PrismaService } from '@/prisma/prisma.service';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PROJECT_STATUS, PROJECT_VALIDATION, USER_ROLE } from '@repo/constants';

@Injectable()
export class ProjectsService {
  private readonly logger = new Logger(ProjectsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(name: string, description: string, tenantId: string, createdById: string) {
    if (!name || name.trim().length === 0) {
      throw new BadRequestException('Le nom du projet est requis');
    }

    if (name.trim().length > PROJECT_VALIDATION.NAME_MAX_LENGTH) {
      throw new BadRequestException(
        `Le nom du projet ne doit pas dépasser ${PROJECT_VALIDATION.NAME_MAX_LENGTH} caractères`
      );
    }

    if (!description || description.trim().length < PROJECT_VALIDATION.DESCRIPTION_MIN_LENGTH) {
      throw new BadRequestException(
        `La description doit contenir au moins ${PROJECT_VALIDATION.DESCRIPTION_MIN_LENGTH} caractères`
      );
    }

    const project = await this.prisma.client.project.create({
      data: {
        name: name.trim(),
        description: description.trim(),
        status: PROJECT_STATUS.DRAFT,
        tenantId,
        createdById,
      },
    });

    this.logger.log(`Project created: ${project.id} by user ${createdById} in tenant ${tenantId}`);

    return project;
  }

  async list(
    tenantId: string,
    userId: string,
    role: string,
    params: {
      page: number;
      limit: number;
      sortBy: string;
      sortOrder: 'asc' | 'desc';
    }
  ) {
    const { page, limit, sortBy, sortOrder } = params;

    // ADMIN and REVIEWER see all tenant projects
    // PM sees only their own projects
    const where: {
      tenantId: string;
      deletedAt: null;
      createdById?: string;
    } = {
      tenantId,
      deletedAt: null,
    };

    if (role === USER_ROLE.PM) {
      where.createdById = userId;
    }

    const [items, total] = await Promise.all([
      this.prisma.client.project.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          createdBy: {
            select: { id: true, name: true, email: true },
          },
        },
      }),
      this.prisma.client.project.count({ where }),
    ]);

    return {
      items,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string, tenantId: string, _userId?: string, _role?: string) {
    const project = await this.prisma.client.project.findFirst({
      where: { id, tenantId, deletedAt: null },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true },
        },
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

    if (!project) {
      throw new NotFoundException('Projet non trouvé');
    }

    return project;
  }

  async update(
    id: string,
    tenantId: string,
    userId: string,
    role: string,
    dto: { name?: string; description?: string }
  ) {
    const project = await this.prisma.client.project.findFirst({
      where: { id, tenantId, deletedAt: null },
    });

    if (!project) {
      throw new NotFoundException('Projet non trouvé');
    }

    if (role !== USER_ROLE.ADMIN && project.createdById !== userId) {
      throw new ForbiddenException("Vous n'avez pas la permission de modifier ce projet");
    }

    const data: { name?: string; description?: string } = {};

    if (dto.name !== undefined) {
      if (!dto.name || dto.name.trim().length === 0) {
        throw new BadRequestException('Le nom du projet est requis');
      }
      if (dto.name.trim().length > PROJECT_VALIDATION.NAME_MAX_LENGTH) {
        throw new BadRequestException(
          `Le nom du projet ne doit pas dépasser ${PROJECT_VALIDATION.NAME_MAX_LENGTH} caractères`
        );
      }
      data.name = dto.name.trim();
    }

    if (dto.description !== undefined) {
      if (
        !dto.description ||
        dto.description.trim().length < PROJECT_VALIDATION.DESCRIPTION_MIN_LENGTH
      ) {
        throw new BadRequestException(
          `La description doit contenir au moins ${PROJECT_VALIDATION.DESCRIPTION_MIN_LENGTH} caractères`
        );
      }
      data.description = dto.description.trim();
    }

    if (Object.keys(data).length === 0) {
      throw new BadRequestException('Au moins un champ (name ou description) doit être fourni');
    }

    const updated = await this.prisma.client.project.update({
      where: { id },
      data,
      include: {
        createdBy: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    this.logger.log(`Project updated: ${id} by user ${userId}`);

    return updated;
  }

  async softDelete(id: string, tenantId: string, userId: string, role: string) {
    const project = await this.prisma.client.project.findFirst({
      where: { id, tenantId, deletedAt: null },
    });

    if (!project) {
      throw new NotFoundException('Projet non trouvé');
    }

    if (role !== USER_ROLE.ADMIN && project.createdById !== userId) {
      throw new ForbiddenException("Vous n'avez pas la permission de supprimer ce projet");
    }

    await this.prisma.client.project.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    this.logger.log(`Project soft-deleted: ${id} by user ${userId}`);
  }

  async restore(id: string, tenantId: string, userId: string, role: string) {
    const project = await this.prisma.client.project.findFirst({
      where: { id, tenantId, deletedAt: { not: null } },
    });

    if (!project) {
      throw new NotFoundException('Projet non trouvé');
    }

    if (role !== USER_ROLE.ADMIN && project.createdById !== userId) {
      throw new ForbiddenException("Vous n'avez pas la permission de restaurer ce projet");
    }

    const restored = await this.prisma.client.project.update({
      where: { id },
      data: { deletedAt: null },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    this.logger.log(`Project restored: ${id} by user ${userId}`);

    return restored;
  }
}
