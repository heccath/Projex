import { AiService } from '@/modules/ai/ai.service';
import { ApiKeysService } from '@/modules/api-keys/api-keys.service';
import { PrismaService } from '@/prisma/prisma.service';
import {
  BadRequestException,
  ForbiddenException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GenerationService } from './generation.service';
import { OpenRouterError, OpenRouterService } from './openrouter.service';

function createMockPrismaClient() {
  return {
    project: {
      findFirst: vi.fn(),
      update: vi.fn(),
    },
    documentSection: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
      deleteMany: vi.fn(),
      createMany: vi.fn(),
    },
    $transaction: vi.fn((fn: (tx: unknown) => Promise<unknown>) =>
      fn({
        project: {
          update: vi.fn(),
        },
        documentSection: {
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
  description: 'A test project with enough description content for generation.',
  status: 'DRAFT',
  tenantId: 'tenant-1',
  createdById: 'user-1',
  deletedAt: null,
};

describe('GenerationService', () => {
  let service: GenerationService;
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

    service = new GenerationService(
      mockPrismaService,
      mockApiKeysService as unknown as ApiKeysService,
      mockAiService as unknown as AiService,
      mockOpenRouterService as unknown as OpenRouterService
    );
  });

  describe('generate', () => {
    const onChunk = vi.fn();

    it('should throw NotFoundException when project not found', async () => {
      mockClient.project.findFirst.mockResolvedValue(null);

      await expect(
        service.generate('project-1', 'tenant-1', 'user-1', 'PM', onChunk)
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when PM is not creator', async () => {
      mockClient.project.findFirst.mockResolvedValue(mockProject);

      await expect(
        service.generate('project-1', 'tenant-1', 'other-user', 'PM', onChunk)
      ).rejects.toThrow(ForbiddenException);
    });

    it('should allow ADMIN to generate for any project', async () => {
      mockClient.project.findFirst.mockResolvedValue(mockProject);

      async function* fakeStream() {
        yield '## Vision Produit\nContent';
      }
      mockOpenRouterService.streamChat.mockReturnValue(fakeStream());

      await service.generate('project-1', 'tenant-1', 'other-user', 'ADMIN', onChunk);

      expect(mockApiKeysService.resolveKey).toHaveBeenCalledWith('other-user', 'tenant-1');
    });

    it('should call resolveKey with correct userId/tenantId', async () => {
      mockClient.project.findFirst.mockResolvedValue(mockProject);

      async function* fakeStream() {
        yield '## Vision Produit\nContent';
      }
      mockOpenRouterService.streamChat.mockReturnValue(fakeStream());

      await service.generate('project-1', 'tenant-1', 'user-1', 'PM', onChunk);

      expect(mockApiKeysService.resolveKey).toHaveBeenCalledWith('user-1', 'tenant-1');
    });

    it('should throw BadRequestException for invalid API key', async () => {
      mockClient.project.findFirst.mockResolvedValue(mockProject);

      async function* fakeStream() {
        throw new OpenRouterError('Clé API invalide', 'INVALID_KEY', 401);
        yield '';
      }
      mockOpenRouterService.streamChat.mockReturnValue(fakeStream());

      await expect(
        service.generate('project-1', 'tenant-1', 'user-1', 'PM', onChunk)
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when no API key available', async () => {
      mockClient.project.findFirst.mockResolvedValue(mockProject);
      mockApiKeysService.resolveKey.mockRejectedValue(new Error('No key'));

      await expect(
        service.generate('project-1', 'tenant-1', 'user-1', 'PM', onChunk)
      ).rejects.toThrow(BadRequestException);
    });

    it('should call onChunk for each streamed chunk', async () => {
      mockClient.project.findFirst.mockResolvedValue(mockProject);

      async function* fakeStream() {
        yield '## Vision Produit\n';
        yield 'Content here';
      }
      mockOpenRouterService.streamChat.mockReturnValue(fakeStream());

      const chunks: string[] = [];
      await service.generate('project-1', 'tenant-1', 'user-1', 'PM', chunk => chunks.push(chunk));

      expect(chunks).toEqual(['## Vision Produit\n', 'Content here']);
    });

    it('should save sections and update project status via transaction', async () => {
      mockClient.project.findFirst.mockResolvedValue(mockProject);

      const fullContent = `## Vision Produit
La vision du produit.

## Exigences Fonctionnelles
Les exigences.

## Spécifications Techniques
Les specs.

## Stack Recommandée
La stack.`;

      async function* fakeStream() {
        yield fullContent;
      }
      mockOpenRouterService.streamChat.mockReturnValue(fakeStream());

      await service.generate('project-1', 'tenant-1', 'user-1', 'PM', onChunk);

      expect(mockClient.$transaction).toHaveBeenCalledTimes(1);

      // Verify the transaction callback was called with proper operations
      const txFn = mockClient.$transaction.mock.calls[0][0];
      const mockTx = {
        documentSection: {
          deleteMany: vi.fn(),
          createMany: vi.fn(),
        },
        project: {
          update: vi.fn(),
        },
      };

      await txFn(mockTx);

      expect(mockTx.documentSection.deleteMany).toHaveBeenCalledWith({
        where: { projectId: 'project-1' },
      });
      expect(mockTx.documentSection.createMany).toHaveBeenCalledWith({
        data: expect.arrayContaining([
          expect.objectContaining({
            type: 'PRODUCT_VISION',
            title: 'Vision Produit',
            order: 0,
          }),
        ]),
      });
      expect(mockTx.project.update).toHaveBeenCalledWith({
        where: { id: 'project-1' },
        data: { status: 'IN_PROGRESS' },
      });
    });

    it('should handle OpenRouter timeout errors', async () => {
      mockClient.project.findFirst.mockResolvedValue(mockProject);

      async function* fakeStream() {
        throw new OpenRouterError('Timeout', 'TIMEOUT', 408);
        yield '';
      }
      mockOpenRouterService.streamChat.mockReturnValue(fakeStream());

      await expect(
        service.generate('project-1', 'tenant-1', 'user-1', 'PM', onChunk)
      ).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('updateSection', () => {
    const mockSection = {
      id: 'section-1',
      projectId: 'project-1',
      tenantId: 'tenant-1',
      type: 'PRODUCT_VISION',
      title: 'Vision Produit',
      content: 'Old content',
      order: 0,
      project: { createdById: 'user-1', deletedAt: null },
    };

    it('should update section content successfully', async () => {
      mockClient.documentSection.findFirst.mockResolvedValue(mockSection);
      mockClient.documentSection.update.mockResolvedValue({
        id: 'section-1',
        type: 'PRODUCT_VISION',
        title: 'Vision Produit',
        content: 'New content',
        order: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await service.updateSection(
        'section-1',
        'project-1',
        'tenant-1',
        'user-1',
        'PM',
        'New content'
      );

      expect(result.content).toBe('New content');
    });

    it('should throw NotFoundException when section not found', async () => {
      mockClient.documentSection.findFirst.mockResolvedValue(null);

      await expect(
        service.updateSection('x', 'project-1', 'tenant-1', 'user-1', 'PM', 'c')
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when PM is not creator', async () => {
      mockClient.documentSection.findFirst.mockResolvedValue(mockSection);

      await expect(
        service.updateSection('section-1', 'project-1', 'tenant-1', 'other-user', 'PM', 'c')
      ).rejects.toThrow(ForbiddenException);
    });

    it('should allow ADMIN to update any section', async () => {
      mockClient.documentSection.findFirst.mockResolvedValue(mockSection);
      mockClient.documentSection.update.mockResolvedValue({
        ...mockSection,
        content: 'Admin edit',
        project: undefined,
      });

      const result = await service.updateSection(
        'section-1',
        'project-1',
        'tenant-1',
        'admin-user',
        'ADMIN',
        'Admin edit'
      );

      expect(result.content).toBe('Admin edit');
    });
  });

  describe('regenerateSection', () => {
    const onChunk = vi.fn();

    const mockSectionWithProject = {
      id: 'section-1',
      projectId: 'project-1',
      tenantId: 'tenant-1',
      type: 'PRODUCT_VISION',
      title: 'Vision Produit',
      content: 'Old content',
      order: 0,
      project: {
        name: 'Test Project',
        description: 'A test project.',
        createdById: 'user-1',
        deletedAt: null,
      },
    };

    it('should throw NotFoundException when section not found', async () => {
      mockClient.documentSection.findFirst.mockResolvedValue(null);

      await expect(
        service.regenerateSection('section-1', 'project-1', 'tenant-1', 'user-1', 'PM', onChunk)
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when PM is not creator', async () => {
      mockClient.documentSection.findFirst.mockResolvedValue(mockSectionWithProject);

      await expect(
        service.regenerateSection('section-1', 'project-1', 'tenant-1', 'other-user', 'PM', onChunk)
      ).rejects.toThrow(ForbiddenException);
    });

    it('should allow ADMIN to regenerate any section', async () => {
      mockClient.documentSection.findFirst.mockResolvedValue(mockSectionWithProject);
      mockClient.documentSection.findMany.mockResolvedValue([]);

      async function* fakeStream() {
        yield 'New regenerated content';
      }
      mockOpenRouterService.streamChat.mockReturnValue(fakeStream());
      mockClient.documentSection.update.mockResolvedValue({});

      await service.regenerateSection(
        'section-1',
        'project-1',
        'tenant-1',
        'admin-user',
        'ADMIN',
        onChunk
      );

      expect(mockClient.documentSection.update).toHaveBeenCalledWith({
        where: { id: 'section-1' },
        data: { content: 'New regenerated content' },
      });
    });

    it('should stream chunks and save new content', async () => {
      mockClient.documentSection.findFirst.mockResolvedValue(mockSectionWithProject);
      mockClient.documentSection.findMany.mockResolvedValue([
        { title: 'Exigences Fonctionnelles', content: 'Some requirements' },
      ]);

      async function* fakeStream() {
        yield 'Part 1 ';
        yield 'Part 2';
      }
      mockOpenRouterService.streamChat.mockReturnValue(fakeStream());
      mockClient.documentSection.update.mockResolvedValue({});

      const chunks: string[] = [];
      await service.regenerateSection('section-1', 'project-1', 'tenant-1', 'user-1', 'PM', chunk =>
        chunks.push(chunk)
      );

      expect(chunks).toEqual(['Part 1 ', 'Part 2']);
      expect(mockClient.documentSection.update).toHaveBeenCalledWith({
        where: { id: 'section-1' },
        data: { content: 'Part 1 Part 2' },
      });
    });

    it('should throw BadRequestException for invalid API key', async () => {
      mockClient.documentSection.findFirst.mockResolvedValue(mockSectionWithProject);
      mockClient.documentSection.findMany.mockResolvedValue([]);

      async function* fakeStream() {
        throw new OpenRouterError('Invalid key', 'INVALID_KEY', 401);
        yield '';
      }
      mockOpenRouterService.streamChat.mockReturnValue(fakeStream());

      await expect(
        service.regenerateSection('section-1', 'project-1', 'tenant-1', 'user-1', 'PM', onChunk)
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw InternalServerErrorException on timeout', async () => {
      mockClient.documentSection.findFirst.mockResolvedValue(mockSectionWithProject);
      mockClient.documentSection.findMany.mockResolvedValue([]);

      async function* fakeStream() {
        throw new OpenRouterError('Timeout', 'TIMEOUT', 408);
        yield '';
      }
      mockOpenRouterService.streamChat.mockReturnValue(fakeStream());

      await expect(
        service.regenerateSection('section-1', 'project-1', 'tenant-1', 'user-1', 'PM', onChunk)
      ).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('parseSections', () => {
    it('should parse markdown with 4 sections correctly', () => {
      const content = `## Vision Produit
La vision du produit est de créer une plateforme.

## Exigences Fonctionnelles
- Authentification
- Dashboard

## Spécifications Techniques
Architecture microservices avec API REST.

## Stack Recommandée
React, Node.js, PostgreSQL.`;

      const sections = service.parseSections(content);

      expect(sections).toHaveLength(4);
      expect(sections[0].type).toBe('PRODUCT_VISION');
      expect(sections[0].title).toBe('Vision Produit');
      expect(sections[0].order).toBe(0);
      expect(sections[1].type).toBe('FUNCTIONAL_REQUIREMENTS');
      expect(sections[2].type).toBe('TECHNICAL_SPECS');
      expect(sections[3].type).toBe('RECOMMENDED_STACK');
    });

    it('should handle content with partial sections', () => {
      const content = `## Vision Produit
Only this section present.`;

      const sections = service.parseSections(content);

      expect(sections).toHaveLength(1);
      expect(sections[0].type).toBe('PRODUCT_VISION');
    });

    it('should return empty array for content without matching headings', () => {
      const content = 'Some random content without proper headings';

      const sections = service.parseSections(content);

      expect(sections).toHaveLength(0);
    });
  });
});
