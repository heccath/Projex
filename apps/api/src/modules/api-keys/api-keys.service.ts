import { PrismaService } from '@/prisma/prisma.service';
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { API_KEY } from '@repo/constants';
import { computeKeyHint, decryptApiKey, encryptApiKey } from './crypto.util';

export interface ApiKeyStatusResponse {
  source: 'platform' | 'personal';
  keyHint: string | null;
  provider: string;
  createdAt: string | null;
}

@Injectable()
export class ApiKeysService {
  private readonly logger = new Logger(ApiKeysService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService
  ) {}

  async getStatus(userId: string, tenantId: string): Promise<ApiKeyStatusResponse> {
    const existing = await this.prisma.client.apiKey.findFirst({
      where: { userId, tenantId },
    });

    if (existing) {
      return {
        source: API_KEY.SOURCE_PERSONAL,
        keyHint: existing.keyHint,
        provider: existing.provider,
        createdAt: existing.createdAt.toISOString(),
      };
    }

    return {
      source: API_KEY.SOURCE_PLATFORM,
      keyHint: null,
      provider: API_KEY.PROVIDER_OPENROUTER,
      createdAt: null,
    };
  }

  async saveKey(
    userId: string,
    tenantId: string,
    plainKey: string,
    provider?: string
  ): Promise<ApiKeyStatusResponse> {
    if (!plainKey || plainKey.trim().length === 0) {
      throw new BadRequestException('Clé API requise');
    }

    const encryptionKey = this.getEncryptionKey();
    const encrypted = encryptApiKey(plainKey, encryptionKey);
    const keyHint = computeKeyHint(plainKey);

    // Upsert: delete existing then create
    await this.prisma.client.apiKey.deleteMany({
      where: { userId, tenantId },
    });

    const apiKey = await this.prisma.client.apiKey.create({
      data: {
        userId,
        tenantId,
        encryptedKey: encrypted,
        keyHint,
        provider: provider ?? API_KEY.PROVIDER_OPENROUTER,
      },
    });

    this.logger.log(`API key saved for user ${userId}`);

    return {
      source: API_KEY.SOURCE_PERSONAL,
      keyHint: apiKey.keyHint,
      provider: apiKey.provider,
      createdAt: apiKey.createdAt.toISOString(),
    };
  }

  async deleteKey(userId: string, tenantId: string): Promise<ApiKeyStatusResponse> {
    await this.prisma.client.apiKey.deleteMany({
      where: { userId, tenantId },
    });

    this.logger.log(`API key deleted for user ${userId}`);

    return {
      source: API_KEY.SOURCE_PLATFORM,
      keyHint: null,
      provider: API_KEY.PROVIDER_OPENROUTER,
      createdAt: null,
    };
  }

  /**
   * Resolve the API key to use for AI calls.
   * Returns the user's BYOK (decrypted) or the platform key.
   */
  async resolveKey(userId: string, tenantId: string): Promise<string> {
    const existing = await this.prisma.client.apiKey.findFirst({
      where: { userId, tenantId },
    });

    if (existing) {
      const encryptionKey = this.getEncryptionKey();
      return decryptApiKey(existing.encryptedKey, encryptionKey);
    }

    const platformKey = this.configService.get<string>('PLATFORM_API_KEY');
    if (!platformKey) {
      throw new InternalServerErrorException(
        "Aucune clé API configurée. Contactez l'administrateur."
      );
    }

    return platformKey;
  }

  private getEncryptionKey(): string {
    const key = this.configService.get<string>('ENCRYPTION_KEY');
    if (!key) {
      throw new InternalServerErrorException('ENCRYPTION_KEY non configurée');
    }
    return key;
  }
}
