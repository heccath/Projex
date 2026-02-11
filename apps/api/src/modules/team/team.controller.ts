import { CurrentUser, JwtPayload } from '@/common/decorators/current-user.decorator';
import { Public } from '@/common/decorators/public.decorator';
import { Roles } from '@/common/decorators/roles.decorator';
import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { TeamService } from './team.service';

@Controller()
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Get('team/members')
  @Roles('ADMIN', 'PM')
  async getMembers(@CurrentUser() user: JwtPayload) {
    return this.teamService.getMembers(user.tenantId);
  }

  @Get('team/invitations')
  @Roles('ADMIN')
  async getInvitations(@CurrentUser() user: JwtPayload) {
    return this.teamService.getInvitations(user.tenantId);
  }

  @Post('team/invitations')
  @Roles('ADMIN')
  async createInvitation(
    @CurrentUser() user: JwtPayload,
    @Body() body: { email: string; role: 'PM' | 'REVIEWER' }
  ) {
    return this.teamService.createInvitation(user.tenantId, user.sub, body.email, body.role);
  }

  @Delete('team/invitations/:id')
  @Roles('ADMIN')
  async cancelInvitation(@CurrentUser() user: JwtPayload, @Param('id') invitationId: string) {
    await this.teamService.cancelInvitation(invitationId, user.tenantId);
    return { success: true };
  }

  @Patch('team/members/:userId/role')
  @Roles('ADMIN')
  async updateRole(
    @CurrentUser() user: JwtPayload,
    @Param('userId') targetUserId: string,
    @Body() body: { role: string }
  ) {
    return this.teamService.updateRole(user.tenantId, targetUserId, user.sub, body.role);
  }

  @Delete('team/members/:userId')
  @Roles('ADMIN')
  async removeMember(@CurrentUser() user: JwtPayload, @Param('userId') targetUserId: string) {
    await this.teamService.removeMember(user.tenantId, targetUserId, user.sub);
    return { success: true };
  }

  // Project-specific reviewer endpoints
  @Post('projects/:id/invitations')
  @Roles('ADMIN', 'PM')
  async createProjectInvitation(
    @CurrentUser() user: JwtPayload,
    @Param('id') projectId: string,
    @Body() body: { email: string }
  ) {
    return this.teamService.createInvitation(
      user.tenantId,
      user.sub,
      body.email,
      'REVIEWER',
      projectId
    );
  }

  @Get('projects/:id/reviewers')
  @Roles('ADMIN', 'PM')
  async getProjectReviewers(@CurrentUser() user: JwtPayload, @Param('id') projectId: string) {
    return this.teamService.getProjectReviewers(projectId, user.tenantId);
  }

  @Delete('projects/:id/reviewers/:userId')
  @Roles('ADMIN', 'PM')
  async revokeProjectAccess(
    @CurrentUser() user: JwtPayload,
    @Param('id') projectId: string,
    @Param('userId') userId: string
  ) {
    await this.teamService.revokeProjectAccess(projectId, userId, user.tenantId);
    return { success: true };
  }

  @Get('invitations/:token')
  @Public()
  async getInvitationByToken(@Param('token') token: string) {
    return this.teamService.getInvitationByToken(token);
  }

  @Post('invitations/:token/accept')
  async acceptInvitation(@CurrentUser() user: JwtPayload, @Param('token') token: string) {
    return this.teamService.acceptInvitation(token, user.sub);
  }
}
