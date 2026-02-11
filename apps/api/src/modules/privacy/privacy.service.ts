import { randomUUID } from 'crypto';
import { PrismaService } from '@/prisma/prisma.service';
import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { GDPR } from '@repo/constants';

@Injectable()
export class PrivacyService {
  private readonly logger = new Logger(PrivacyService.name);

  constructor(private readonly prisma: PrismaService) {}

  async exportUserData(userId: string, tenantId: string) {
    const user = await this.prisma.client.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur introuvable');
    }

    const profile = {
      name: user.name,
      email: user.email,
      createdAt: user.createdAt.toISOString(),
      provider: user.provider,
    };

    const projects = await this.prisma.client.project.findMany({
      where: { createdById: userId, tenantId, deletedAt: null },
      select: {
        id: true,
        name: true,
        description: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    const projectIds = projects.map(p => p.id);

    const documentation = await this.prisma.client.documentSection.findMany({
      where: { projectId: { in: projectIds }, tenantId, deletedAt: null },
      select: {
        id: true,
        projectId: true,
        type: true,
        title: true,
        content: true,
        order: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    const prompts = await this.prisma.client.prompt.findMany({
      where: { projectId: { in: projectIds }, tenantId, deletedAt: null },
      select: {
        id: true,
        projectId: true,
        type: true,
        title: true,
        content: true,
        order: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    this.logger.log(`Data exported for user: ${userId}`);

    return { profile, projects, documentation, prompts };
  }

  async requestDeletion(userId: string, tenantId: string) {
    const user = await this.prisma.client.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur introuvable');
    }

    // Check user is not last admin in tenant
    const adminCount = await this.prisma.client.userTenant.count({
      where: { tenantId, role: 'ADMIN' },
    });

    if (adminCount <= 1) {
      // Verify the current user is actually the admin
      const userTenant = await this.prisma.client.userTenant.findFirst({
        where: { userId, tenantId, role: 'ADMIN' },
      });

      if (userTenant) {
        throw new BadRequestException(
          'Impossible de supprimer le dernier administrateur du tenant'
        );
      }
    }

    const token = randomUUID();
    const expiresAt = new Date(Date.now() + GDPR.CANCELLATION_WINDOW_DAYS * 24 * 60 * 60 * 1000);

    await this.prisma.client.user.update({
      where: { id: userId },
      data: {
        deletionRequestedAt: new Date(),
        deletionToken: token,
        deletionTokenExpiresAt: expiresAt,
      },
    });

    this.logger.log(`Deletion requested for user: ${userId}`);

    return { token, expiresAt };
  }

  async cancelDeletion(token: string) {
    const user = await this.prisma.client.user.findUnique({
      where: { deletionToken: token },
    });

    if (!user) {
      throw new NotFoundException('Token de suppression invalide');
    }

    if (!user.deletionTokenExpiresAt || user.deletionTokenExpiresAt < new Date()) {
      throw new BadRequestException('Token de suppression expiré');
    }

    await this.prisma.client.user.update({
      where: { id: user.id },
      data: {
        deletionRequestedAt: null,
        deletionToken: null,
        deletionTokenExpiresAt: null,
      },
    });

    this.logger.log(`Deletion cancelled for user: ${user.id}`);

    return { success: true };
  }

  async getPrivacyStatus(userId: string) {
    const user = await this.prisma.client.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur introuvable');
    }

    return {
      deletionRequested: !!user.deletionRequestedAt,
      deletionRequestedAt: user.deletionRequestedAt ?? null,
      deletionTokenExpiresAt: user.deletionTokenExpiresAt ?? null,
    };
  }
}
