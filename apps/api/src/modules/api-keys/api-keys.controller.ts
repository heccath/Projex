import { CurrentUser, JwtPayload } from '@/common/decorators/current-user.decorator';
import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { ApiKeysService } from './api-keys.service';
import { SaveApiKeyDto } from './dto/save-api-key.dto';

@Controller('api-keys')
export class ApiKeysController {
  constructor(private readonly apiKeysService: ApiKeysService) {}

  @Get()
  async getStatus(@CurrentUser() user: JwtPayload) {
    return this.apiKeysService.getStatus(user.sub, user.tenantId);
  }

  @Post()
  @HttpCode(HttpStatus.OK)
  async saveKey(@CurrentUser() user: JwtPayload, @Body() dto: SaveApiKeyDto) {
    if (!dto.apiKey) {
      throw new BadRequestException('Clé API requise');
    }
    return this.apiKeysService.saveKey(user.sub, user.tenantId, dto.apiKey, dto.provider);
  }

  @Delete()
  @HttpCode(HttpStatus.OK)
  async deleteKey(@CurrentUser() user: JwtPayload) {
    return this.apiKeysService.deleteKey(user.sub, user.tenantId);
  }
}
