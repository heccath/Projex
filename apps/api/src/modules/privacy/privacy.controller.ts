import { CurrentUser, JwtPayload } from '@/common/decorators/current-user.decorator';
import { Public } from '@/common/decorators/public.decorator';
import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';
import { PrivacyService } from './privacy.service';

@Controller()
export class PrivacyController {
  constructor(private readonly privacyService: PrivacyService) {}

  @Post('users/me/export')
  @HttpCode(HttpStatus.OK)
  async exportData(@CurrentUser() user: JwtPayload) {
    return this.privacyService.exportUserData(user.sub, user.tenantId);
  }

  @Delete('users/me')
  @HttpCode(HttpStatus.OK)
  async requestDeletion(
    @CurrentUser() user: JwtPayload,
    @Body() _body: { password?: string; confirmed?: boolean }
  ) {
    return this.privacyService.requestDeletion(user.sub, user.tenantId);
  }

  @Get('users/me/privacy')
  async getPrivacyStatus(@CurrentUser() user: JwtPayload) {
    return this.privacyService.getPrivacyStatus(user.sub);
  }

  @Public()
  @Post('cancel-deletion/:token')
  @HttpCode(HttpStatus.OK)
  async cancelDeletion(@Param('token') token: string) {
    return this.privacyService.cancelDeletion(token);
  }
}
