import { CurrentUser, JwtPayload } from '@/common/decorators/current-user.decorator';
import { Roles } from '@/common/decorators/roles.decorator';
import { BadRequestException, Body, Controller, Get, Patch, Query } from '@nestjs/common';
import { AiService } from './ai.service';
import { TeamUsageQueryDto } from './dto/team-usage-query.dto';
import { UpdatePreferenceDto } from './dto/update-preference.dto';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Get('models')
  async getModels() {
    return this.aiService.getModels();
  }

  @Get('preference')
  async getPreference(@CurrentUser() user: JwtPayload) {
    return this.aiService.getUserPreference(user.sub, user.tenantId);
  }

  @Patch('preference')
  async updatePreference(@CurrentUser() user: JwtPayload, @Body() dto: UpdatePreferenceDto) {
    if (!dto.model || typeof dto.model !== 'string' || dto.model.trim().length === 0) {
      throw new BadRequestException('Le modèle est requis');
    }
    return this.aiService.updateUserPreference(user.sub, dto.model.trim());
  }

  @Get('quota')
  async getQuota(@CurrentUser() user: JwtPayload) {
    return this.aiService.getQuotaUsage(user.sub, user.tenantId);
  }

  @Get('team-usage')
  @Roles('ADMIN')
  async getTeamUsage(@CurrentUser() user: JwtPayload, @Query() query: TeamUsageQueryDto) {
    const now = new Date();
    let periodStart: Date | undefined;
    let periodEnd: Date | undefined;

    switch (query.period) {
      case 'previous': {
        const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        periodStart = prevMonth;
        periodEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
        break;
      }
      case 'last3': {
        periodStart = new Date(now.getFullYear(), now.getMonth() - 2, 1);
        periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
        break;
      }
      case 'current':
      default: {
        periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
        periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
        break;
      }
    }

    return this.aiService.getTeamUsage(user.tenantId, periodStart, periodEnd);
  }
}
