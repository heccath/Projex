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
import { API_KEY, GENERATION, PROJECT_STATUS, USER_ROLE } from '@repo/constants';
import { OpenRouterError, OpenRouterService } from './openrouter.service';
import { buildSectionRegeneratePrompt, buildSystemPrompt, buildUserPrompt } from './prompts';

@Injectable()
export class GenerationService {
  private readonly logger = new Logger(GenerationService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly apiKeysService: ApiKeysService,
    private readonly aiService: AiService,
    private readonly openRouterService: OpenRouterService
  ) {}

  async generate(
    projectId: string,
    tenantId: string,
    userId: string,
    role: string,
    onChunk: (chunk: string) => void,
    context?: string
  ): Promise<void> {
    // 1. Validate project exists
    const project = await this.prisma.client.project.findFirst({
      where: { id: projectId, tenantId, deletedAt: null },
    });

    if (!project) {
      throw new NotFoundException('Projet non trouvé');
    }

    // 2. Check permission
    if (role !== USER_ROLE.ADMIN && project.createdById !== userId) {
      throw new ForbiddenException(
        "Vous n'avez pas la permission de générer la documentation pour ce projet"
      );
    }

    // 3. Resolve API key + check if personal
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

    // 4. Check quota
    const quota = await this.aiService.checkQuota(userId, tenantId, isPersonalKey);
    if (!quota.allowed) {
      throw new BadRequestException(
        'Quota mensuel atteint. Configurez votre propre clé API pour un usage illimité.'
      );
    }

    // 5. Get user's preferred model
    const { preferredModel } = await this.aiService.getUserPreference(userId, tenantId);

    // 6. Stream from OpenRouter
    const description = context ?? project.description;
    const messages = [
      { role: 'system' as const, content: buildSystemPrompt() },
      {
        role: 'user' as const,
        content: buildUserPrompt(project.name, description),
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
      this.logger.error(`Generation failed for project ${projectId}: ${(err as Error).message}`);
      throw new InternalServerErrorException('Erreur lors de la génération. Veuillez réessayer.');
    }

    // 7. Estimate and record token usage (rough: ~4 chars per token)
    const estimatedTokens = Math.ceil(fullContent.length / 4);
    await this.aiService.recordTokenUsage(userId, tenantId, estimatedTokens).catch(err => {
      this.logger.warn(`Failed to record token usage: ${(err as Error).message}`);
    });

    // 8. Parse sections from markdown
    const sections = this.parseSections(fullContent);

    // 9. Save sections + update project status in a transaction
    await this.prisma.client.$transaction(async tx => {
      // Delete existing sections
      await tx.documentSection.deleteMany({
        where: { projectId },
      });

      // Create new sections
      await tx.documentSection.createMany({
        data: sections.map(s => ({
          projectId,
          tenantId,
          type: s.type,
          title: s.title,
          content: s.content,
          order: s.order,
        })),
      });

      // Update project status to IN_PROGRESS
      await tx.project.update({
        where: { id: projectId },
        data: { status: PROJECT_STATUS.IN_PROGRESS },
      });
    });

    this.logger.log(
      `Documentation generated for project ${projectId}: ${sections.length} sections`
    );
  }

  async updateSection(
    sectionId: string,
    projectId: string,
    tenantId: string,
    userId: string,
    role: string,
    content: string
  ) {
    const section = await this.prisma.client.documentSection.findFirst({
      where: { id: sectionId, projectId, tenantId, deletedAt: null },
      include: { project: { select: { createdById: true, deletedAt: true } } },
    });

    if (!section) {
      throw new NotFoundException('Section non trouvée');
    }

    if (section.project.deletedAt) {
      throw new NotFoundException('Projet non trouvé');
    }

    if (role !== USER_ROLE.ADMIN && section.project.createdById !== userId) {
      throw new ForbiddenException("Vous n'avez pas la permission de modifier cette section");
    }

    const updated = await this.prisma.client.documentSection.update({
      where: { id: sectionId },
      data: { content },
      select: {
        id: true,
        type: true,
        title: true,
        content: true,
        order: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    this.logger.log(`Section ${sectionId} updated for project ${projectId} by user ${userId}`);

    return updated;
  }

  async regenerateSection(
    sectionId: string,
    projectId: string,
    tenantId: string,
    userId: string,
    role: string,
    onChunk: (chunk: string) => void
  ): Promise<void> {
    // 1. Load section + project + sibling sections
    const section = await this.prisma.client.documentSection.findFirst({
      where: { id: sectionId, projectId, tenantId, deletedAt: null },
      include: {
        project: {
          select: {
            name: true,
            description: true,
            createdById: true,
            deletedAt: true,
          },
        },
      },
    });

    if (!section) {
      throw new NotFoundException('Section non trouvée');
    }

    if (section.project.deletedAt) {
      throw new NotFoundException('Projet non trouvé');
    }

    // 2. Check permission
    if (role !== USER_ROLE.ADMIN && section.project.createdById !== userId) {
      throw new ForbiddenException("Vous n'avez pas la permission de regénérer cette section");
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

    // 5. Load sibling sections for context
    const siblingsSections = await this.prisma.client.documentSection.findMany({
      where: {
        projectId,
        tenantId,
        deletedAt: null,
        id: { not: sectionId },
      },
      orderBy: { order: 'asc' },
      select: { title: true, content: true },
    });

    // 6. Build prompt and stream
    const prompt = buildSectionRegeneratePrompt(
      section.project.name,
      section.project.description,
      section.title,
      siblingsSections
    );

    const messages = [{ role: 'user' as const, content: prompt }];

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
      this.logger.error(`Section regeneration failed for ${sectionId}: ${(err as Error).message}`);
      throw new InternalServerErrorException('Erreur lors de la regénération. Veuillez réessayer.');
    }

    // 7. Record token usage
    const estimatedTokens = Math.ceil(fullContent.length / 4);
    await this.aiService.recordTokenUsage(userId, tenantId, estimatedTokens).catch(err => {
      this.logger.warn(`Failed to record token usage: ${(err as Error).message}`);
    });

    // 8. Save new content
    await this.prisma.client.documentSection.update({
      where: { id: sectionId },
      data: { content: fullContent.trim() },
    });

    this.logger.log(`Section ${sectionId} regenerated for project ${projectId} by user ${userId}`);
  }

  parseSections(
    content: string
  ): Array<{ type: string; title: string; content: string; order: number }> {
    const sectionDefs = GENERATION.SECTIONS;
    const result: Array<{
      type: string;
      title: string;
      content: string;
      order: number;
    }> = [];

    // Split by ## headings
    const parts = content.split(/^##\s+/m);

    for (const part of parts) {
      if (!part.trim()) continue;

      const firstNewline = part.indexOf('\n');
      const heading = firstNewline === -1 ? part.trim() : part.slice(0, firstNewline).trim();
      const body = firstNewline === -1 ? '' : part.slice(firstNewline + 1).trim();

      // Match heading to known sections
      const matched = sectionDefs.find(def =>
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

    // Sort by order
    result.sort((a, b) => a.order - b.order);

    return result;
  }
}
