import { PrismaService } from '@/prisma/prisma.service';
import { BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiKeysService } from './api-keys.service';

const TEST_ENCRYPTION_KEY = 'a'.repeat(64);

function createMockPrismaClient() {
  return {
    apiKey: {
      findFirst: vi.fn(),
      create: vi.fn(),
      deleteMany: vi.fn(),
    },
  };
}

describe('ApiKeysService', () => {
  let service: ApiKeysService;
  let mockClient: ReturnType<typeof createMockPrismaClient>;
  let mockConfigGet: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockClient = createMockPrismaClient();

    const mockPrismaService = {
      client: mockClient,
    } as unknown as PrismaService;

    mockConfigGet = vi.fn().mockImplementation((key: string) => {
      const config: Record<string, string> = {
        ENCRYPTION_KEY: TEST_ENCRYPTION_KEY,
        PLATFORM_API_KEY: 'sk-or-v1-platform-key',
      };
      return config[key];
    });

    const mockConfigService = { get: mockConfigGet } as unknown as ConfigService;

    service = new ApiKeysService(mockPrismaService, mockConfigService);
  });

  describe('getStatus', () => {
    it('should return platform source when no BYOK exists', async () => {
      mockClient.apiKey.findFirst.mockResolvedValue(null);

      const result = await service.getStatus('user-1', 'tenant-1');

      expect(result.source).toBe('platform');
      expect(result.keyHint).toBeNull();
    });

    it('should return personal source with hint when BYOK exists', async () => {
      mockClient.apiKey.findFirst.mockResolvedValue({
        id: 'key-1',
        keyHint: 'sk-...3xyz',
        provider: 'openrouter',
        createdAt: new Date('2026-01-01'),
      });

      const result = await service.getStatus('user-1', 'tenant-1');

      expect(result.source).toBe('personal');
      expect(result.keyHint).toBe('sk-...3xyz');
      expect(result.provider).toBe('openrouter');
    });
  });

  describe('saveKey', () => {
    it('should delete existing and create new encrypted key', async () => {
      mockClient.apiKey.deleteMany.mockResolvedValue({ count: 0 });
      mockClient.apiKey.create.mockResolvedValue({
        id: 'key-1',
        keyHint: 'sk-...3xyz',
        provider: 'openrouter',
        createdAt: new Date('2026-01-01'),
      });

      const result = await service.saveKey('user-1', 'tenant-1', 'sk-or-v1-abc123xyz');

      expect(mockClient.apiKey.deleteMany).toHaveBeenCalledWith({
        where: { userId: 'user-1', tenantId: 'tenant-1' },
      });
      expect(mockClient.apiKey.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          userId: 'user-1',
          tenantId: 'tenant-1',
          keyHint: 'sk-...3xyz',
          provider: 'openrouter',
        }),
      });
      expect(result.source).toBe('personal');
      expect(result.keyHint).toBe('sk-...3xyz');
    });

    it('should throw BadRequestException for empty key', async () => {
      await expect(service.saveKey('user-1', 'tenant-1', '')).rejects.toThrow(BadRequestException);
    });

    it('should throw InternalServerErrorException when ENCRYPTION_KEY is missing', async () => {
      mockConfigGet.mockImplementation(() => undefined);

      await expect(service.saveKey('user-1', 'tenant-1', 'sk-or-v1-abc')).rejects.toThrow(
        InternalServerErrorException
      );
    });
  });

  describe('deleteKey', () => {
    it('should delete BYOK and return platform status', async () => {
      mockClient.apiKey.deleteMany.mockResolvedValue({ count: 1 });

      const result = await service.deleteKey('user-1', 'tenant-1');

      expect(mockClient.apiKey.deleteMany).toHaveBeenCalledWith({
        where: { userId: 'user-1', tenantId: 'tenant-1' },
      });
      expect(result.source).toBe('platform');
      expect(result.keyHint).toBeNull();
    });
  });

  describe('resolveKey', () => {
    it('should return decrypted BYOK when it exists', async () => {
      // First encrypt a real key
      const { encryptApiKey } = await import('./crypto.util');
      const encrypted = encryptApiKey('sk-or-v1-my-secret', TEST_ENCRYPTION_KEY);

      mockClient.apiKey.findFirst.mockResolvedValue({
        encryptedKey: encrypted,
      });

      const result = await service.resolveKey('user-1', 'tenant-1');

      expect(result).toBe('sk-or-v1-my-secret');
    });

    it('should return platform key when no BYOK', async () => {
      mockClient.apiKey.findFirst.mockResolvedValue(null);

      const result = await service.resolveKey('user-1', 'tenant-1');

      expect(result).toBe('sk-or-v1-platform-key');
    });

    it('should throw when no BYOK and no platform key', async () => {
      mockClient.apiKey.findFirst.mockResolvedValue(null);
      mockConfigGet.mockImplementation((key: string) => {
        if (key === 'ENCRYPTION_KEY') return TEST_ENCRYPTION_KEY;
        return undefined;
      });

      await expect(service.resolveKey('user-1', 'tenant-1')).rejects.toThrow(
        InternalServerErrorException
      );
    });
  });
});
