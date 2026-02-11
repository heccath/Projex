import { AiService } from '@/modules/ai/ai.service';
import { ApiKeysService } from '@/modules/api-keys/api-keys.service';
import { PrismaService } from '@/prisma/prisma.service';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { API_KEY, PROMPT_GENERATION, USER_ROLE } from '@repo/constants';
import { OpenRouterError, OpenRouterService } from '../generation/openrouter.service';
import {
  buildPromptGenerationSystemPrompt,
  buildPromptGenerationUserPrompt,
  buildSinglePromptRegeneratePrompt,
} from './prompt-templates';

@Injectable()
export class PromptsService {
  private readonly logger = new Logger(PromptsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly apiKeysService: ApiKeysService,
    private readonly aiService: AiService,
    private readonly openRouterService: OpenRouterService
  ) {}

  async generatePrompts(
    projectId: string,
    tenantId: string,
    userId: string,
    role: string,
    onChunk: (chunk: string) => void
  ): Promise<void> {
    // 1. Validate project exists with sections
    const project = await this.prisma.client.project.findFirst({
      where: { id: projectId, tenantId, deletedAt: null },
      include: {
        sections: {
          where: { deletedAt: null },
          orderBy: { order: 'asc' },
          select: { title: true, content: true },
        },
      },
    });

    if (!project) {
      throw new NotFoundException('Projet non trouvé');
    }

    // 2. Check permission
    if (role !== USER_ROLE.ADMIN && project.createdById !== userId) {
      throw new ForbiddenException(
        "Vous n'avez pas la permission de générer les prompts pour ce projet"
      );
    }

    // 3. Check sections exist
    if (!project.sections || project.sections.length === 0) {
      throw new BadRequestException(
        'Le projet doit avoir une documentation générée avant de créer des prompts.'
      );
    }

    // 4. Resolve API key + check quota
    const keyStatus = await this.apiKeysService.getStatus(userId, tenantId);
    const isPersonalKey = keyStatus.source === API_KEY.SOURCE_PERSONAL;

    let apiKey: string;
    try {
      apiKey = await this.apiKeysService.resolveKey(userId, tenantId);
    } catch {
      throw new BadRequestException(
        'Aucune clé API disponible. Configurez votre clé dans les paramètres.'
      );
    }

    const quota = await this.aiService.checkQuota(userId, tenantId, isPersonalKey);
    if (!quota.allowed) {
      throw new BadRequestException(
        'Quota mensuel atteint. Configurez votre propre clé API pour un usage illimité.'
      );
    }

    // 5. Get user's preferred model
    const { preferredModel } = await this.aiService.getUserPreference(userId, tenantId);

    // 6. Stream from OpenRouter
    const messages = [
      { role: 'system' as const, content: buildPromptGenerationSystemPrompt() },
      {
        role: 'user' as const,
        content: buildPromptGenerationUserPrompt(project.name, project.sections),
      },
    ];

    let fullContent = '';

    try {
      for await (const chunk of this.openRouterService.streamChat(
        apiKey,
        messages,
        preferredModel ?? undefined
      )) {
        fullContent += chunk;
        onChunk(chunk);
      }
    } catch (err) {
      if (err instanceof OpenRouterError && err.code === 'INVALID_KEY') {
        throw new BadRequestException('Clé API invalide. Vérifiez votre clé dans les paramètres.');
      }
      this.logger.error(
        `Prompt generation failed for project ${projectId}: ${(err as Error).message}`
      );
      throw new InternalServerErrorException(
        'Erreur lors de la génération des prompts. Veuillez réessayer.'
      );
    }

    // 7. Record token usage
    const estimatedTokens = Math.ceil(fullContent.length / 4);
    await this.aiService.recordTokenUsage(userId, tenantId, estimatedTokens).catch(err => {
      this.logger.warn(`Failed to record token usage: ${(err as Error).message}`);
    });

    // 8. Parse prompts from markdown
    const prompts = this.parsePrompts(fullContent);

    // 9. Save prompts in transaction
    await this.prisma.client.$transaction(async tx => {
      await tx.prompt.deleteMany({ where: { projectId } });

      await tx.prompt.createMany({
        data: prompts.map(p => ({
          projectId,
          tenantId,
          title: p.title,
          content: p.content,
          type: p.type,
          order: p.order,
        })),
      });
    });

    this.logger.log(`Prompts generated for project ${projectId}: ${prompts.length} prompts`);
  }

  async getPrompts(projectId: string, tenantId: string) {
    const project = await this.prisma.client.project.findFirst({
      where: { id: projectId, tenantId, deletedAt: null },
    });

    if (!project) {
      throw new NotFoundException('Projet non trouvé');
    }

    return this.prisma.client.prompt.findMany({
      where: { projectId, tenantId, deletedAt: null },
      orderBy: { order: 'asc' },
      select: {
        id: true,
        title: true,
        content: true,
        type: true,
        order: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async updatePrompt(
    promptId: string,
    projectId: string,
    tenantId: string,
    userId: string,
    role: string,
    data: { title?: string; content?: string }
  ) {
    const prompt = await this.prisma.client.prompt.findFirst({
      where: { id: promptId, projectId, tenantId, deletedAt: null },
      include: { project: { select: { createdById: true, deletedAt: true } } },
    });

    if (!prompt) {
      throw new NotFoundException('Prompt non trouvé');
    }

    if (prompt.project.deletedAt) {
      throw new NotFoundException('Projet non trouvé');
    }

    if (role !== USER_ROLE.ADMIN && prompt.project.createdById !== userId) {
      throw new ForbiddenException("Vous n'avez pas la permission de modifier ce prompt");
    }

    const updated = await this.prisma.client.prompt.update({
      where: { id: promptId },
      data,
      select: {
        id: true,
        title: true,
        content: true,
        type: true,
        order: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    this.logger.log(`Prompt ${promptId} updated for project ${projectId} by user ${userId}`);

    return updated;
  }

  async regeneratePrompt(
    promptId: string,
    projectId: string,
    tenantId: string,
    userId: string,
    role: string,
    onChunk: (chunk: string) => void
  ): Promise<void> {
    // 1. Load prompt with project + sections
    const prompt = await this.prisma.client.prompt.findFirst({
      where: { id: promptId, projectId, tenantId, deletedAt: null },
      include: {
        project: {
          select: {
            name: true,
            createdById: true,
            deletedAt: true,
            sections: {
              where: { deletedAt: null },
              orderBy: { order: 'asc' },
              select: { title: true, content: true },
            },
          },
        },
      },
    });

    if (!prompt) {
      throw new NotFoundException('Prompt non trouvé');
    }

    if (prompt.project.deletedAt) {
      throw new NotFoundException('Projet non trouvé');
    }

    // 2. Check permission
    if (role !== USER_ROLE.ADMIN && prompt.project.createdById !== userId) {
      throw new ForbiddenException("Vous n'avez pas la permission de regénérer ce prompt");
    }

    // 3. Resolve API key + check quota
    const keyStatus = await this.apiKeysService.getStatus(userId, tenantId);
    const isPersonalKey = keyStatus.source === API_KEY.SOURCE_PERSONAL;

    let apiKey: string;
    try {
      apiKey = await this.apiKeysService.resolveKey(userId, tenantId);
    } catch {
      throw new BadRequestException(
        'Aucune clé API disponible. Configurez votre clé dans les paramètres.'
      );
    }

    const quota = await this.aiService.checkQuota(userId, tenantId, isPersonalKey);
    if (!quota.allowed) {
      throw new BadRequestException(
        'Quota mensuel atteint. Configurez votre propre clé API pour un usage illimité.'
      );
    }

    // 4. Get user's preferred model
    const { preferredModel } = await this.aiService.getUserPreference(userId, tenantId);

    // 5. Load sibling prompts
    const siblingPrompts = await this.prisma.client.prompt.findMany({
      where: {
        projectId,
        tenantId,
        deletedAt: null,
        id: { not: promptId },
      },
      orderBy: { order: 'asc' },
      select: { title: true, content: true },
    });

    // 6. Build prompt and stream
    const promptContent = buildSinglePromptRegeneratePrompt(
      prompt.project.name,
      prompt.title,
      prompt.project.sections,
      siblingPrompts
    );

    const messages = [{ role: 'user' as const, content: promptContent }];

    let fullContent = '';

    try {
      for await (const chunk of this.openRouterService.streamChat(
        apiKey,
        messages,
        preferredModel ?? undefined
      )) {
        fullContent += chunk;
        onChunk(chunk);
      }
    } catch (err) {
      if (err instanceof OpenRouterError && err.code === 'INVALID_KEY') {
        throw new BadRequestException('Clé API invalide. Vérifiez votre clé dans les paramètres.');
      }
      this.logger.error(`Prompt regeneration failed for ${promptId}: ${(err as Error).message}`);
      throw new InternalServerErrorException('Erreur lors de la regénération. Veuillez réessayer.');
    }

    // 7. Record token usage
    const estimatedTokens = Math.ceil(fullContent.length / 4);
    await this.aiService.recordTokenUsage(userId, tenantId, estimatedTokens).catch(err => {
      this.logger.warn(`Failed to record token usage: ${(err as Error).message}`);
    });

    // 8. Save new content
    await this.prisma.client.prompt.update({
      where: { id: promptId },
      data: { content: fullContent.trim() },
    });

    this.logger.log(`Prompt ${promptId} regenerated for project ${projectId} by user ${userId}`);
  }

  parsePrompts(
    content: string
  ): Array<{ type: string; title: string; content: string; order: number }> {
    const promptDefs = PROMPT_GENERATION.PROMPTS;
    const result: Array<{
      type: string;
      title: string;
      content: string;
      order: number;
    }> = [];

    const parts = content.split(/^##\s+/m);

    for (const part of parts) {
      if (!part.trim()) continue;

      const firstNewline = part.indexOf('\n');
      const heading = firstNewline === -1 ? part.trim() : part.slice(0, firstNewline).trim();
      const body = firstNewline === -1 ? '' : part.slice(firstNewline + 1).trim();

      const matched = promptDefs.find(def =>
        heading.toLowerCase().includes(def.title.toLowerCase())
      );

      if (matched) {
        result.push({
          type: matched.type,
          title: matched.title,
          content: body,
          order: matched.order,
        });
      }
    }

    result.sort((a, b) => a.order - b.order);

    return result;
  }
}
