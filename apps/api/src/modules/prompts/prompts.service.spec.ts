import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { ApiKeysService } from '../api-keys/api-keys.service';
import { OpenRouterError, OpenRouterService } from '../generation/openrouter.service';
import { PromptsService } from './prompts.service';

function createMockPrismaClient() {
  return {
    project: {
      findFirst: vi.fn(),
    },
    prompt: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
      deleteMany: vi.fn(),
      createMany: vi.fn(),
    },
    $transaction: vi.fn((fn: (tx: unknown) => Promise<unknown>) =>
      fn({
        prompt: {
          deleteMany: vi.fn(),
          createMany: vi.fn(),
        },
      })
    ),
  };
}

const mockProject = {
  id: 'project-1',
  name: 'Test Project',
  description: 'A test project.',
  status: 'IN_PROGRESS',
  tenantId: 'tenant-1',
  createdById: 'user-1',
  deletedAt: null,
  sections: [
    { title: 'Vision Produit', content: 'La vision.' },
    { title: 'Exigences Fonctionnelles', content: 'Les exigences.' },
  ],
};

describe('PromptsService', () => {
  let service: PromptsService;
  let mockClient: ReturnType<typeof createMockPrismaClient>;
  let mockApiKeysService: {
    resolveKey: ReturnType<typeof vi.fn>;
    getStatus: ReturnType<typeof vi.fn>;
  };
  let mockAiService: {
    checkQuota: ReturnType<typeof vi.fn>;
    getUserPreference: ReturnType<typeof vi.fn>;
    recordTokenUsage: ReturnType<typeof vi.fn>;
  };
  let mockOpenRouterService: { streamChat: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    mockClient = createMockPrismaClient();

    const mockPrismaService = {
      client: mockClient,
    } as unknown as PrismaService;

    mockApiKeysService = {
      resolveKey: vi.fn().mockResolvedValue('sk-test-key'),
      getStatus: vi.fn().mockResolvedValue({
        source: 'platform',
        keyHint: null,
        provider: 'openrouter',
        createdAt: null,
      }),
    };

    mockAiService = {
      checkQuota: vi
        .fn()
        .mockResolvedValue({ allowed: true, used: 0, limit: 50000, percentage: 0 }),
      getUserPreference: vi.fn().mockResolvedValue({ preferredModel: null }),
      recordTokenUsage: vi.fn().mockResolvedValue(undefined),
    };

    mockOpenRouterService = {
      streamChat: vi.fn(),
    };

    service = new PromptsService(
      mockPrismaService,
      mockApiKeysService as unknown as ApiKeysService,
      mockAiService as unknown as AiService,
      mockOpenRouterService as unknown as OpenRouterService
    );
  });

  describe('generatePrompts', () => {
    const onChunk = vi.fn();

    it('should throw NotFoundException when project not found', async () => {
      mockClient.project.findFirst.mockResolvedValue(null);

      await expect(
        service.generatePrompts('project-1', 'tenant-1', 'user-1', 'PM', onChunk)
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when PM is not creator', async () => {
      mockClient.project.findFirst.mockResolvedValue(mockProject);

      await expect(
        service.generatePrompts('project-1', 'tenant-1', 'other-user', 'PM', onChunk)
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw BadRequestException when no sections exist', async () => {
      mockClient.project.findFirst.mockResolvedValue({
        ...mockProject,
        sections: [],
      });

      await expect(
        service.generatePrompts('project-1', 'tenant-1', 'user-1', 'PM', onChunk)
      ).rejects.toThrow(BadRequestException);
    });

    it('should allow ADMIN to generate for any project', async () => {
      mockClient.project.findFirst.mockResolvedValue(mockProject);

      async function* fakeStream() {
        yield '## Prompt Architecture\nDesign the architecture';
      }
      mockOpenRouterService.streamChat.mockReturnValue(fakeStream());

      await service.generatePrompts('project-1', 'tenant-1', 'admin-user', 'ADMIN', onChunk);

      expect(mockApiKeysService.resolveKey).toHaveBeenCalledWith('admin-user', 'tenant-1');
    });

    it('should stream chunks and save prompts', async () => {
      mockClient.project.findFirst.mockResolvedValue(mockProject);

      const fullContent = `## Prompt Architecture
Conçois l'architecture du projet.

## Prompt Fonctionnalités
Implémente les fonctionnalités.

## Prompt Technique
Résous les problèmes techniques.

## Prompt Stack & Setup
Configure la stack.

## Prompt Tests
Génère les tests.

## Prompt Déploiement
Prépare le déploiement.`;

      async function* fakeStream() {
        yield fullContent;
      }
      mockOpenRouterService.streamChat.mockReturnValue(fakeStream());

      const chunks: string[] = [];
      await service.generatePrompts('project-1', 'tenant-1', 'user-1', 'PM', chunk =>
        chunks.push(chunk)
      );

      expect(chunks.join('')).toContain('Prompt Architecture');
      expect(mockClient.$transaction).toHaveBeenCalledTimes(1);
    });

    it('should throw BadRequestException for invalid API key', async () => {
      mockClient.project.findFirst.mockResolvedValue(mockProject);

      async function* fakeStream() {
        throw new OpenRouterError('Invalid', 'INVALID_KEY', 401);
        yield '';
      }
      mockOpenRouterService.streamChat.mockReturnValue(fakeStream());

      await expect(
        service.generatePrompts('project-1', 'tenant-1', 'user-1', 'PM', onChunk)
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when no API key available', async () => {
      mockClient.project.findFirst.mockResolvedValue(mockProject);
      mockApiKeysService.resolveKey.mockRejectedValue(new Error('No key'));

      await expect(
        service.generatePrompts('project-1', 'tenant-1', 'user-1', 'PM', onChunk)
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('getPrompts', () => {
    it('should throw NotFoundException when project not found', async () => {
      mockClient.project.findFirst.mockResolvedValue(null);

      await expect(service.getPrompts('project-1', 'tenant-1')).rejects.toThrow(NotFoundException);
    });

    it('should return prompts ordered by order', async () => {
      mockClient.project.findFirst.mockResolvedValue(mockProject);
      const mockPrompts = [
        { id: 'p1', title: 'Prompt Architecture', content: 'c1', type: 'ARCHITECTURE', order: 0 },
        { id: 'p2', title: 'Prompt Fonctionnalités', content: 'c2', type: 'FEATURES', order: 1 },
      ];
      mockClient.prompt.findMany.mockResolvedValue(mockPrompts);

      const result = await service.getPrompts('project-1', 'tenant-1');

      expect(result).toEqual(mockPrompts);
      expect(mockClient.prompt.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { projectId: 'project-1', tenantId: 'tenant-1', deletedAt: null },
          orderBy: { order: 'asc' },
        })
      );
    });
  });

  describe('updatePrompt', () => {
    const mockPrompt = {
      id: 'prompt-1',
      projectId: 'project-1',
      tenantId: 'tenant-1',
      title: 'Old title',
      content: 'Old content',
      type: 'ARCHITECTURE',
      order: 0,
      project: { createdById: 'user-1', deletedAt: null },
    };

    it('should update prompt successfully', async () => {
      mockClient.prompt.findFirst.mockResolvedValue(mockPrompt);
      mockClient.prompt.update.mockResolvedValue({
        ...mockPrompt,
        title: 'New title',
        content: 'New content',
        project: undefined,
      });

      const result = await service.updatePrompt(
        'prompt-1',
        'project-1',
        'tenant-1',
        'user-1',
        'PM',
        { title: 'New title', content: 'New content' }
      );

      expect(result.title).toBe('New title');
    });

    it('should throw NotFoundException when prompt not found', async () => {
      mockClient.prompt.findFirst.mockResolvedValue(null);

      await expect(
        service.updatePrompt('x', 'project-1', 'tenant-1', 'user-1', 'PM', { content: 'c' })
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when PM is not creator', async () => {
      mockClient.prompt.findFirst.mockResolvedValue(mockPrompt);

      await expect(
        service.updatePrompt('prompt-1', 'project-1', 'tenant-1', 'other-user', 'PM', {
          content: 'c',
        })
      ).rejects.toThrow(ForbiddenException);
    });

    it('should allow ADMIN to update any prompt', async () => {
      mockClient.prompt.findFirst.mockResolvedValue(mockPrompt);
      mockClient.prompt.update.mockResolvedValue({
        ...mockPrompt,
        content: 'Admin edit',
        project: undefined,
      });

      const result = await service.updatePrompt(
        'prompt-1',
        'project-1',
        'tenant-1',
        'admin-user',
        'ADMIN',
        { content: 'Admin edit' }
      );

      expect(result.content).toBe('Admin edit');
    });
  });

  describe('regeneratePrompt', () => {
    const onChunk = vi.fn();

    const mockPromptWithProject = {
      id: 'prompt-1',
      projectId: 'project-1',
      tenantId: 'tenant-1',
      title: 'Prompt Architecture',
      content: 'Old content',
      type: 'ARCHITECTURE',
      order: 0,
      project: {
        name: 'Test Project',
        createdById: 'user-1',
        deletedAt: null,
        sections: [{ title: 'Vision Produit', content: 'La vision.' }],
      },
    };

    it('should throw NotFoundException when prompt not found', async () => {
      mockClient.prompt.findFirst.mockResolvedValue(null);

      await expect(
        service.regeneratePrompt('prompt-1', 'project-1', 'tenant-1', 'user-1', 'PM', onChunk)
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when PM is not creator', async () => {
      mockClient.prompt.findFirst.mockResolvedValue(mockPromptWithProject);

      await expect(
        service.regeneratePrompt('prompt-1', 'project-1', 'tenant-1', 'other-user', 'PM', onChunk)
      ).rejects.toThrow(ForbiddenException);
    });

    it('should stream chunks and save new content', async () => {
      mockClient.prompt.findFirst.mockResolvedValue(mockPromptWithProject);
      mockClient.prompt.findMany.mockResolvedValue([]);
      mockClient.prompt.update.mockResolvedValue({});

      async function* fakeStream() {
        yield 'New ';
        yield 'prompt content';
      }
      mockOpenRouterService.streamChat.mockReturnValue(fakeStream());

      const chunks: string[] = [];
      await service.regeneratePrompt('prompt-1', 'project-1', 'tenant-1', 'user-1', 'PM', chunk =>
        chunks.push(chunk)
      );

      expect(chunks).toEqual(['New ', 'prompt content']);
      expect(mockClient.prompt.update).toHaveBeenCalledWith({
        where: { id: 'prompt-1' },
        data: { content: 'New prompt content' },
      });
    });

    it('should throw BadRequestException for invalid API key', async () => {
      mockClient.prompt.findFirst.mockResolvedValue(mockPromptWithProject);
      mockClient.prompt.findMany.mockResolvedValue([]);

      async function* fakeStream() {
        throw new OpenRouterError('Invalid', 'INVALID_KEY', 401);
        yield '';
      }
      mockOpenRouterService.streamChat.mockReturnValue(fakeStream());

      await expect(
        service.regeneratePrompt('prompt-1', 'project-1', 'tenant-1', 'user-1', 'PM', onChunk)
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('parsePrompts', () => {
    it('should parse markdown with 6 prompts correctly', () => {
      const content = `## Prompt Architecture
L'architecture du projet.

## Prompt Fonctionnalités
Les fonctionnalités.

## Prompt Technique
Les aspects techniques.

## Prompt Stack & Setup
La stack technique.

## Prompt Tests
Les tests.

## Prompt Déploiement
Le déploiement.`;

      const prompts = service.parsePrompts(content);

      expect(prompts).toHaveLength(6);
      expect(prompts[0].type).toBe('ARCHITECTURE');
      expect(prompts[0].title).toBe('Prompt Architecture');
      expect(prompts[0].order).toBe(0);
      expect(prompts[5].type).toBe('DEPLOYMENT');
    });

    it('should handle partial prompts', () => {
      const content = `## Prompt Architecture
Only this prompt.`;

      const prompts = service.parsePrompts(content);

      expect(prompts).toHaveLength(1);
      expect(prompts[0].type).toBe('ARCHITECTURE');
    });

    it('should return empty array for unmatched content', () => {
      const prompts = service.parsePrompts('Random text without proper headings');

      expect(prompts).toHaveLength(0);
    });
  });
});
