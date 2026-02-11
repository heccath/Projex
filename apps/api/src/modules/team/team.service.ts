import { PrismaService } from '@/prisma/prisma.service';
import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { INVITATION_STATUS, USER_ROLE } from '@repo/constants';

@Injectable()
export class TeamService {
  private readonly logger = new Logger(TeamService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getMembers(tenantId: string) {
    return this.prisma.client.userTenant.findMany({
      where: { tenantId },
      include: {
        user: {
          select: { id: true, name: true, email: true, image: true },
        },
      },
      orderBy: { joinedAt: 'asc' },
    });
  }

  async getInvitations(tenantId: string) {
    return this.prisma.client.invitation.findMany({
      where: { tenantId, status: INVITATION_STATUS.PENDING },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        expiresAt: true,
      },
    });
  }

  async createInvitation(
    tenantId: string,
    invitedById: string,
    email: string,
    role: 'PM' | 'REVIEWER',
    projectId?: string
  ) {
    // Check if user is already a member
    const existingUser = await this.prisma.client.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      const existingMember = await this.prisma.client.userTenant.findUnique({
        where: {
          userId_tenantId: {
            userId: existingUser.id,
            tenantId,
          },
        },
      });

      if (existingMember && !projectId) {
        throw new BadRequestException('Cet utilisateur est déjà membre de votre équipe');
      }

      // For project-specific invitations, check if user already has access
      if (existingMember && projectId) {
        const existingAccess = await this.prisma.client.projectAccess.findUnique({
          where: {
            projectId_userId: {
              projectId,
              userId: existingUser.id,
            },
          },
        });
        if (existingAccess) {
          throw new BadRequestException('Cet utilisateur a déjà accès à ce projet');
        }
      }
    }

    // Check for existing pending invitation
    const existingInvitation = await this.prisma.client.invitation.findFirst({
      where: {
        tenantId,
        email,
        status: INVITATION_STATUS.PENDING,
        expiresAt: { gt: new Date() },
      },
    });

    if (existingInvitation) {
      throw new BadRequestException('Une invitation est déjà en attente pour cet email');
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const invitation = await this.prisma.client.invitation.create({
      data: {
        tenantId,
        email,
        role,
        invitedById,
        projectId: projectId ?? null,
        expiresAt,
      },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        token: true,
        createdAt: true,
        expiresAt: true,
      },
    });

    this.logger.log(`Invitation created for ${email} as ${role} in tenant ${tenantId}`);

    return invitation;
  }

  async acceptInvitation(token: string, userId: string) {
    const invitation = await this.prisma.client.invitation.findUnique({
      where: { token },
    });

    if (!invitation) {
      throw new NotFoundException('Invitation non trouvée');
    }

    if (invitation.status !== INVITATION_STATUS.PENDING) {
      throw new BadRequestException('Cette invitation a déjà été utilisée');
    }

    if (invitation.expiresAt < new Date()) {
      await this.prisma.client.invitation.update({
        where: { id: invitation.id },
        data: { status: INVITATION_STATUS.EXPIRED },
      });
      throw new BadRequestException('Cette invitation a expiré');
    }

    // Check if user is already a member
    const existingMember = await this.prisma.client.userTenant.findUnique({
      where: {
        userId_tenantId: {
          userId,
          tenantId: invitation.tenantId,
        },
      },
    });

    if (existingMember) {
      // Already a member — grant project access if needed, mark as accepted
      if (invitation.projectId) {
        const existingAccess = await this.prisma.client.projectAccess.findUnique({
          where: {
            projectId_userId: {
              projectId: invitation.projectId,
              userId,
            },
          },
        });
        if (!existingAccess) {
          await this.prisma.client.projectAccess.create({
            data: {
              projectId: invitation.projectId,
              userId,
              tenantId: invitation.tenantId,
            },
          });
        }
      }
      await this.prisma.client.invitation.update({
        where: { id: invitation.id },
        data: { status: INVITATION_STATUS.ACCEPTED },
      });
      return { tenantId: invitation.tenantId, alreadyMember: true };
    }

    // Create membership + accept invitation (+ project access if project-specific) in transaction
    await this.prisma.client.$transaction(async tx => {
      await tx.userTenant.create({
        data: {
          userId,
          tenantId: invitation.tenantId,
          role: invitation.role,
        },
      });

      // If project-specific invitation, grant access
      if (invitation.projectId) {
        await tx.projectAccess.create({
          data: {
            projectId: invitation.projectId,
            userId,
            tenantId: invitation.tenantId,
          },
        });
      }

      await tx.invitation.update({
        where: { id: invitation.id },
        data: { status: INVITATION_STATUS.ACCEPTED },
      });
    });

    this.logger.log(
      `Invitation accepted: user ${userId} joined tenant ${invitation.tenantId} as ${invitation.role}`
    );

    return { tenantId: invitation.tenantId, alreadyMember: false };
  }

  async updateRole(tenantId: string, targetUserId: string, currentUserId: string, newRole: string) {
    // Find the target member
    const targetMember = await this.prisma.client.userTenant.findUnique({
      where: {
        userId_tenantId: {
          userId: targetUserId,
          tenantId,
        },
      },
    });

    if (!targetMember) {
      throw new NotFoundException('Membre non trouvé');
    }

    // If demoting from ADMIN, check there's at least one other admin
    if (targetMember.role === USER_ROLE.ADMIN && newRole !== USER_ROLE.ADMIN) {
      const adminCount = await this.prisma.client.userTenant.count({
        where: { tenantId, role: USER_ROLE.ADMIN },
      });

      if (adminCount <= 1) {
        throw new BadRequestException("Impossible : au moins un Admin doit exister dans l'équipe");
      }
    }

    const updated = await this.prisma.client.userTenant.update({
      where: {
        userId_tenantId: {
          userId: targetUserId,
          tenantId,
        },
      },
      data: { role: newRole as 'ADMIN' | 'PM' | 'REVIEWER' },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    this.logger.log(
      `Role updated: user ${targetUserId} is now ${newRole} in tenant ${tenantId} (by ${currentUserId})`
    );

    return updated;
  }

  async removeMember(tenantId: string, targetUserId: string, currentUserId: string) {
    if (targetUserId === currentUserId) {
      throw new BadRequestException('Vous ne pouvez pas vous retirer vous-même');
    }

    const targetMember = await this.prisma.client.userTenant.findUnique({
      where: {
        userId_tenantId: {
          userId: targetUserId,
          tenantId,
        },
      },
    });

    if (!targetMember) {
      throw new NotFoundException('Membre non trouvé');
    }

    // Check if removing the last admin
    if (targetMember.role === USER_ROLE.ADMIN) {
      const adminCount = await this.prisma.client.userTenant.count({
        where: { tenantId, role: USER_ROLE.ADMIN },
      });

      if (adminCount <= 1) {
        throw new BadRequestException('Impossible de retirer le dernier Admin');
      }
    }

    await this.prisma.client.userTenant.delete({
      where: {
        userId_tenantId: {
          userId: targetUserId,
          tenantId,
        },
      },
    });

    this.logger.log(`Member ${targetUserId} removed from tenant ${tenantId} by ${currentUserId}`);
  }

  async cancelInvitation(invitationId: string, tenantId: string) {
    const invitation = await this.prisma.client.invitation.findFirst({
      where: { id: invitationId, tenantId, status: INVITATION_STATUS.PENDING },
    });

    if (!invitation) {
      throw new NotFoundException('Invitation non trouvée');
    }

    await this.prisma.client.invitation.delete({
      where: { id: invitationId },
    });

    this.logger.log(`Invitation ${invitationId} cancelled in tenant ${tenantId}`);
  }

  async getProjectReviewers(projectId: string, tenantId: string) {
    return this.prisma.client.projectAccess.findMany({
      where: { projectId, tenantId },
      include: {
        user: {
          select: { id: true, name: true, email: true, image: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async revokeProjectAccess(projectId: string, userId: string, tenantId: string) {
    const access = await this.prisma.client.projectAccess.findFirst({
      where: { projectId, userId, tenantId },
    });

    if (!access) {
      throw new NotFoundException('Accès non trouvé');
    }

    await this.prisma.client.projectAccess.delete({
      where: { id: access.id },
    });

    this.logger.log(`Project access revoked: user ${userId} from project ${projectId}`);
  }

  async getInvitationByToken(token: string) {
    const invitation = await this.prisma.client.invitation.findUnique({
      where: { token },
      include: {
        tenant: { select: { id: true, name: true } },
      },
    });

    if (!invitation) {
      throw new NotFoundException('Invitation non trouvée');
    }

    if (invitation.status !== INVITATION_STATUS.PENDING) {
      throw new BadRequestException('Cette invitation a déjà été utilisée');
    }

    if (invitation.expiresAt < new Date()) {
      throw new BadRequestException('Cette invitation a expiré');
    }

    return invitation;
  }
}
