import { PrismaService } from '@/prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { QUOTA } from '@repo/constants';
import { AiService } from './ai.service';

function createMockPrismaClient() {
  return {
    user: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    quotaUsage: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      upsert: vi.fn(),
    },
    userTenant: {
      findMany: vi.fn(),
    },
  };
}

describe('AiService', () => {
  let service: AiService;
  let mockClient: ReturnType<typeof createMockPrismaClient>;
  let mockConfigService: { get: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    mockClient = createMockPrismaClient();

    const mockPrismaService = {
      client: mockClient,
    } as unknown as PrismaService;

    mockConfigService = {
      get: vi.fn().mockReturnValue('sk-platform-key'),
    };

    service = new AiService(mockPrismaService, mockConfigService as unknown as ConfigService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('getModels', () => {
    it('should fetch models from OpenRouter and return filtered list', async () => {
      const mockResponse = {
        data: [
          {
            id: 'anthropic/claude-sonnet-4-20250514',
            name: 'Claude Sonnet 4',
            architecture: { modality: 'text->text' },
            pricing: { prompt: '0.003', completion: '0.015' },
          },
          {
            id: 'openai/gpt-4o',
            name: 'GPT-4o',
            architecture: { modality: 'text->text' },
            pricing: { prompt: '0.005', completion: '0.015' },
          },
          {
            id: 'stability/sdxl',
            name: 'Stable Diffusion XL',
            architecture: { modality: 'text->image' },
            pricing: { prompt: '0.001', completion: '0' },
          },
        ],
      };

      const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const models = await service.getModels();

      expect(fetchSpy).toHaveBeenCalledTimes(1);
      expect(models).toHaveLength(2);
      expect(models[0].id).toBe('anthropic/claude-sonnet-4-20250514');
      expect(models[0].provider).toBe('anthropic');
      expect(models[1].id).toBe('openai/gpt-4o');
    });

    it('should return cached models within TTL', async () => {
      const mockResponse = {
        data: [
          {
            id: 'anthropic/claude-sonnet-4-20250514',
            name: 'Claude Sonnet 4',
            architecture: { modality: 'text->text' },
            pricing: { prompt: '0.003', completion: '0.015' },
          },
        ],
      };

      const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      // First call - fetches from API
      await service.getModels();
      expect(fetchSpy).toHaveBeenCalledTimes(1);

      // Second call - should use cache
      const models = await service.getModels();
      expect(fetchSpy).toHaveBeenCalledTimes(1);
      expect(models).toHaveLength(1);
    });

    it('should return empty array if PLATFORM_API_KEY is not set', async () => {
      mockConfigService.get.mockReturnValue(undefined);

      const models = await service.getModels();

      expect(models).toEqual([]);
    });

    it('should return cached data on fetch failure', async () => {
      const mockResponse = {
        data: [
          {
            id: 'anthropic/claude-sonnet-4-20250514',
            name: 'Claude Sonnet 4',
            architecture: { modality: 'text->text' },
            pricing: { prompt: '0.003', completion: '0.015' },
          },
        ],
      };

      const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      // First call populates cache
      await service.getModels();

      // Expire cache manually
      (service as unknown as Record<string, number>).modelsCacheExpiry = 0;

      // Second call fails
      fetchSpy.mockResolvedValueOnce({
        ok: false,
        status: 500,
      } as Response);

      const models = await service.getModels();
      expect(models).toHaveLength(1);
    });

    it('should return empty array on fetch error with no cache', async () => {
      vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network error'));

      const models = await service.getModels();
      expect(models).toEqual([]);
    });

    it('should include models with input_modalities in architecture', async () => {
      const mockResponse = {
        data: [
          {
            id: 'google/gemini-pro',
            name: 'Gemini Pro',
            architecture: { input_modalities: ['text'] },
            pricing: { prompt: '0.001', completion: '0.002' },
          },
        ],
      };

      vi.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const models = await service.getModels();
      expect(models).toHaveLength(1);
      expect(models[0].id).toBe('google/gemini-pro');
    });
  });

  describe('getUserPreference', () => {
    it('should return user preferredModel', async () => {
      mockClient.user.findUnique.mockResolvedValue({
        preferredModel: 'openai/gpt-4o',
      });

      const result = await service.getUserPreference('user-1', 'tenant-1');

      expect(result).toEqual({ preferredModel: 'openai/gpt-4o' });
      expect(mockClient.user.findUnique).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        select: { preferredModel: true },
      });
    });

    it('should return null if user has no preference', async () => {
      mockClient.user.findUnique.mockResolvedValue({
        preferredModel: null,
      });

      const result = await service.getUserPreference('user-1', 'tenant-1');

      expect(result).toEqual({ preferredModel: null });
    });

    it('should return null if user not found', async () => {
      mockClient.user.findUnique.mockResolvedValue(null);

      const result = await service.getUserPreference('user-1', 'tenant-1');

      expect(result).toEqual({ preferredModel: null });
    });
  });

  describe('updateUserPreference', () => {
    it('should update and return the new model preference', async () => {
      mockClient.user.update.mockResolvedValue({
        preferredModel: 'openai/gpt-4o',
      });

      const result = await service.updateUserPreference('user-1', 'openai/gpt-4o');

      expect(result).toEqual({ preferredModel: 'openai/gpt-4o' });
      expect(mockClient.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { preferredModel: 'openai/gpt-4o' },
        select: { preferredModel: true },
      });
    });
  });

  describe('getQuotaUsage', () => {
    it('should return existing quota usage', async () => {
      const now = new Date();
      const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

      mockClient.quotaUsage.findUnique.mockResolvedValue({
        tokensUsed: 25000,
        periodStart,
        periodEnd,
      });

      const result = await service.getQuotaUsage('user-1', 'tenant-1');

      expect(result.tokensUsed).toBe(25000);
      expect(result.limit).toBe(QUOTA.MONTHLY_TOKEN_LIMIT);
    });

    it('should create new record if none exists for current period', async () => {
      mockClient.quotaUsage.findUnique.mockResolvedValue(null);

      const now = new Date();
      const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

      mockClient.quotaUsage.create.mockResolvedValue({
        tokensUsed: 0,
        periodStart,
        periodEnd,
      });

      const result = await service.getQuotaUsage('user-1', 'tenant-1');

      expect(result.tokensUsed).toBe(0);
      expect(result.limit).toBe(QUOTA.MONTHLY_TOKEN_LIMIT);
      expect(mockClient.quotaUsage.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          userId: 'user-1',
          tenantId: 'tenant-1',
          tokensUsed: 0,
        }),
      });
    });
  });

  describe('recordTokenUsage', () => {
    it('should upsert quota with token increment', async () => {
      mockClient.quotaUsage.upsert.mockResolvedValue({});

      await service.recordTokenUsage('user-1', 'tenant-1', 1000);

      expect(mockClient.quotaUsage.upsert).toHaveBeenCalledWith({
        where: {
          userId_tenantId_periodStart: expect.objectContaining({
            userId: 'user-1',
            tenantId: 'tenant-1',
          }),
        },
        create: expect.objectContaining({
          userId: 'user-1',
          tenantId: 'tenant-1',
          tokensUsed: 1000,
        }),
        update: {
          tokensUsed: { increment: 1000 },
        },
      });
    });

    it('should create new record if none exists', async () => {
      mockClient.quotaUsage.upsert.mockResolvedValue({
        tokensUsed: 500,
      });

      await service.recordTokenUsage('user-1', 'tenant-1', 500);

      expect(mockClient.quotaUsage.upsert).toHaveBeenCalledTimes(1);
      const call = mockClient.quotaUsage.upsert.mock.calls[0][0];
      expect(call.create.tokensUsed).toBe(500);
      expect(call.update.tokensUsed).toEqual({ increment: 500 });
    });
  });

  describe('checkQuota', () => {
    it('should return allowed:true when under limit', async () => {
      const now = new Date();
      const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

      mockClient.quotaUsage.findUnique.mockResolvedValue({
        tokensUsed: 10000,
        periodStart,
        periodEnd,
      });

      const result = await service.checkQuota('user-1', 'tenant-1', false);

      expect(result.allowed).toBe(true);
      expect(result.used).toBe(10000);
      expect(result.limit).toBe(QUOTA.MONTHLY_TOKEN_LIMIT);
      expect(result.percentage).toBe(10000 / QUOTA.MONTHLY_TOKEN_LIMIT);
    });

    it('should return allowed:false when over limit', async () => {
      const now = new Date();
      const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

      mockClient.quotaUsage.findUnique.mockResolvedValue({
        tokensUsed: 60000,
        periodStart,
        periodEnd,
      });

      const result = await service.checkQuota('user-1', 'tenant-1', false);

      expect(result.allowed).toBe(false);
      expect(result.used).toBe(60000);
      expect(result.percentage).toBeGreaterThan(1);
    });

    it('should always allow BYOK users', async () => {
      const result = await service.checkQuota('user-1', 'tenant-1', true);

      expect(result.allowed).toBe(true);
      expect(result.used).toBe(0);
      expect(result.percentage).toBe(0);
      // Should not query database
      expect(mockClient.quotaUsage.findUnique).not.toHaveBeenCalled();
    });

    it('should return allowed:false when exactly at limit', async () => {
      const now = new Date();
      const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

      mockClient.quotaUsage.findUnique.mockResolvedValue({
        tokensUsed: QUOTA.MONTHLY_TOKEN_LIMIT,
        periodStart,
        periodEnd,
      });

      const result = await service.checkQuota('user-1', 'tenant-1', false);

      expect(result.allowed).toBe(false);
      expect(result.percentage).toBe(1);
    });
  });

  describe('getTeamUsage', () => {
    it('should return team members usage data', async () => {
      const now = new Date();
      const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

      mockClient.quotaUsage.findMany.mockResolvedValue([
        {
          userId: 'user-1',
          tokensUsed: 30000,
          periodStart,
          periodEnd,
          user: { id: 'user-1', name: 'Alice', email: 'alice@test.com' },
        },
        {
          userId: 'user-2',
          tokensUsed: 15000,
          periodStart,
          periodEnd,
          user: { id: 'user-2', name: 'Bob', email: 'bob@test.com' },
        },
      ]);

      const result = await service.getTeamUsage('tenant-1', periodStart, periodEnd);

      expect(result).toHaveLength(2);
      expect(result[0].userId).toBe('user-1');
      expect(result[0].userName).toBe('Alice');
      expect(result[0].tokensUsed).toBe(30000);
      expect(result[1].userId).toBe('user-2');
      expect(result[1].tokensUsed).toBe(15000);
    });

    it('should return empty array when no usage data', async () => {
      mockClient.quotaUsage.findMany.mockResolvedValue([]);

      const result = await service.getTeamUsage('tenant-1');

      expect(result).toEqual([]);
    });

    it('should use current period when no dates provided', async () => {
      mockClient.quotaUsage.findMany.mockResolvedValue([]);

      await service.getTeamUsage('tenant-1');

      expect(mockClient.quotaUsage.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            tenantId: 'tenant-1',
          }),
        })
      );
    });

    it('should use provided dates when given', async () => {
      const periodStart = new Date('2025-01-01');
      const periodEnd = new Date('2025-01-31');

      mockClient.quotaUsage.findMany.mockResolvedValue([]);

      await service.getTeamUsage('tenant-1', periodStart, periodEnd);

      expect(mockClient.quotaUsage.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            tenantId: 'tenant-1',
            periodStart: { gte: periodStart },
            periodEnd: { lte: periodEnd },
          }),
        })
      );
    });
  });
});
