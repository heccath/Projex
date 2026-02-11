import { PrismaService } from '@/prisma/prisma.service';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OPENROUTER, QUOTA } from '@repo/constants';

export interface AiModel {
  id: string;
  name: string;
  provider: string;
  pricing: {
    prompt: string;
    completion: string;
  };
}

export interface QuotaStatus {
  allowed: boolean;
  used: number;
  limit: number;
  percentage: number;
}

export interface TeamUsageEntry {
  userId: string;
  userName: string | null;
  userEmail: string;
  tokensUsed: number;
  periodStart: Date;
  periodEnd: Date;
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private modelsCache: AiModel[] | null = null;
  private modelsCacheExpiry = 0;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService
  ) {}

  async getModels(): Promise<AiModel[]> {
    const now = Date.now();
    if (this.modelsCache && now < this.modelsCacheExpiry) {
      return this.modelsCache;
    }

    const apiKey = this.configService.get<string>('PLATFORM_API_KEY');
    if (!apiKey) {
      this.logger.warn('PLATFORM_API_KEY not configured, returning empty models list');
      return [];
    }

    try {
      const res = await fetch(`${OPENROUTER.BASE_URL}/models`, {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      if (!res.ok) {
        this.logger.error(`Failed to fetch models: ${res.status}`);
        return this.modelsCache ?? [];
      }

      const body = (await res.json()) as { data?: Record<string, unknown>[] };
      const models: AiModel[] = (body.data ?? [])
        .filter((m: Record<string, unknown>) => {
          const arch = m.architecture as Record<string, unknown> | undefined;
          return arch?.modality === 'text->text' || arch?.input_modalities;
        })
        .map((m: Record<string, unknown>) => ({
          id: m.id as string,
          name: m.name as string,
          provider: (m.id as string).split('/')[0] ?? 'unknown',
          pricing: {
            prompt: String((m.pricing as Record<string, unknown>)?.prompt ?? '0'),
            completion: String((m.pricing as Record<string, unknown>)?.completion ?? '0'),
          },
        }));

      this.modelsCache = models;
      this.modelsCacheExpiry = now + QUOTA.MODELS_CACHE_TTL_MS;
      return models;
    } catch (err) {
      this.logger.error(`Error fetching models: ${(err as Error).message}`);
      return this.modelsCache ?? [];
    }
  }

  async getUserPreference(
    userId: string,
    _tenantId: string
  ): Promise<{ preferredModel: string | null }> {
    const user = await this.prisma.client.user.findUnique({
      where: { id: userId },
      select: { preferredModel: true },
    });

    return { preferredModel: user?.preferredModel ?? null };
  }

  async updateUserPreference(userId: string, model: string): Promise<{ preferredModel: string }> {
    const user = await this.prisma.client.user.update({
      where: { id: userId },
      data: { preferredModel: model },
      select: { preferredModel: true },
    });

    return { preferredModel: user.preferredModel! };
  }

  async getQuotaUsage(
    userId: string,
    tenantId: string
  ): Promise<{ tokensUsed: number; limit: number; periodStart: Date; periodEnd: Date }> {
    const { periodStart, periodEnd } = this.getCurrentPeriod();

    let quota = await this.prisma.client.quotaUsage.findUnique({
      where: {
        userId_tenantId_periodStart: {
          userId,
          tenantId,
          periodStart,
        },
      },
    });

    if (!quota) {
      quota = await this.prisma.client.quotaUsage.create({
        data: {
          userId,
          tenantId,
          tokensUsed: 0,
          periodStart,
          periodEnd,
        },
      });
    }

    return {
      tokensUsed: quota.tokensUsed,
      limit: QUOTA.MONTHLY_TOKEN_LIMIT,
      periodStart: quota.periodStart,
      periodEnd: quota.periodEnd,
    };
  }

  async getTeamUsage(
    tenantId: string,
    periodStart?: Date,
    periodEnd?: Date
  ): Promise<TeamUsageEntry[]> {
    const period = periodStart && periodEnd ? { periodStart, periodEnd } : this.getCurrentPeriod();

    const quotas = await this.prisma.client.quotaUsage.findMany({
      where: {
        tenantId,
        periodStart: { gte: period.periodStart },
        periodEnd: { lte: period.periodEnd },
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { tokensUsed: 'desc' },
    });

    return quotas.map(q => ({
      userId: q.userId,
      userName: q.user.name,
      userEmail: q.user.email,
      tokensUsed: q.tokensUsed,
      periodStart: q.periodStart,
      periodEnd: q.periodEnd,
    }));
  }

  async recordTokenUsage(userId: string, tenantId: string, tokens: number): Promise<void> {
    const { periodStart, periodEnd } = this.getCurrentPeriod();

    await this.prisma.client.quotaUsage.upsert({
      where: {
        userId_tenantId_periodStart: {
          userId,
          tenantId,
          periodStart,
        },
      },
      create: {
        userId,
        tenantId,
        tokensUsed: tokens,
        periodStart,
        periodEnd,
      },
      update: {
        tokensUsed: { increment: tokens },
      },
    });
  }

  async checkQuota(userId: string, tenantId: string, isPersonalKey: boolean): Promise<QuotaStatus> {
    if (isPersonalKey) {
      return {
        allowed: true,
        used: 0,
        limit: QUOTA.MONTHLY_TOKEN_LIMIT,
        percentage: 0,
      };
    }

    const usage = await this.getQuotaUsage(userId, tenantId);
    const percentage = usage.tokensUsed / QUOTA.MONTHLY_TOKEN_LIMIT;

    return {
      allowed: usage.tokensUsed < QUOTA.MONTHLY_TOKEN_LIMIT,
      used: usage.tokensUsed,
      limit: QUOTA.MONTHLY_TOKEN_LIMIT,
      percentage,
    };
  }

  private getCurrentPeriod(): { periodStart: Date; periodEnd: Date } {
    const now = new Date();
    const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    return { periodStart, periodEnd };
  }
}
