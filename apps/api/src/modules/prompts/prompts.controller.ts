import { CurrentUser, JwtPayload } from '@/common/decorators/current-user.decorator';
import { Roles } from '@/common/decorators/roles.decorator';
import { Body, Controller, Get, HttpStatus, Param, Patch, Post, Res } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Response } from 'express';
import { PromptsService } from './prompts.service';

@Controller('projects')
export class PromptsController {
  constructor(private readonly promptsService: PromptsService) {}

  @Get(':id/prompts')
  async getPrompts(@CurrentUser() user: JwtPayload, @Param('id') projectId: string) {
    return this.promptsService.getPrompts(projectId, user.tenantId);
  }

  @Patch(':id/prompts/:promptId')
  @Roles('ADMIN', 'PM')
  async updatePrompt(
    @CurrentUser() user: JwtPayload,
    @Param('id') projectId: string,
    @Param('promptId') promptId: string,
    @Body() body: { title?: string; content?: string }
  ) {
    return this.promptsService.updatePrompt(
      promptId,
      projectId,
      user.tenantId,
      user.sub,
      user.role,
      body
    );
  }

  @Post(':id/prompts/generate')
  @Roles('ADMIN', 'PM')
  @Throttle({ default: { ttl: 3600000, limit: 5 } })
  async generatePrompts(
    @CurrentUser() user: JwtPayload,
    @Param('id') projectId: string,
    @Res() res: Response
  ) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    try {
      await this.promptsService.generatePrompts(
        projectId,
        user.tenantId,
        user.sub,
        user.role,
        (chunk: string) => {
          res.write(`data: ${JSON.stringify({ type: 'chunk', content: chunk })}\n\n`);
        }
      );

      res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
    } catch (err) {
      const status = (err as { status?: number }).status ?? HttpStatus.INTERNAL_SERVER_ERROR;
      const message = (err as { message?: string }).message ?? 'Erreur interne du serveur';

      res.write(`data: ${JSON.stringify({ type: 'error', message, status })}\n\n`);
    } finally {
      res.end();
    }
  }

  @Post(':id/prompts/:promptId/regenerate')
  @Roles('ADMIN', 'PM')
  @Throttle({ default: { ttl: 3600000, limit: 10 } })
  async regeneratePrompt(
    @CurrentUser() user: JwtPayload,
    @Param('id') projectId: string,
    @Param('promptId') promptId: string,
    @Res() res: Response
  ) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    try {
      await this.promptsService.regeneratePrompt(
        promptId,
        projectId,
        user.tenantId,
        user.sub,
        user.role,
        (chunk: string) => {
          res.write(`data: ${JSON.stringify({ type: 'chunk', content: chunk })}\n\n`);
        }
      );

      res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
    } catch (err) {
      const status = (err as { status?: number }).status ?? HttpStatus.INTERNAL_SERVER_ERROR;
      const message = (err as { message?: string }).message ?? 'Erreur interne du serveur';

      res.write(`data: ${JSON.stringify({ type: 'error', message, status })}\n\n`);
    } finally {
      res.end();
    }
  }
}
