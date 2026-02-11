import { CurrentUser, JwtPayload } from '@/common/decorators/current-user.decorator';
import { Roles } from '@/common/decorators/roles.decorator';
import { Body, Controller, HttpStatus, Param, Patch, Post, Res } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Response } from 'express';
import { GenerationService } from './generation.service';

@Controller('projects')
export class GenerationController {
  constructor(private readonly generationService: GenerationService) {}

  @Patch(':id/sections/:sectionId')
  @Roles('ADMIN', 'PM')
  async updateSection(
    @CurrentUser() user: JwtPayload,
    @Param('id') projectId: string,
    @Param('sectionId') sectionId: string,
    @Body() body: { content: string }
  ) {
    return this.generationService.updateSection(
      sectionId,
      projectId,
      user.tenantId,
      user.sub,
      user.role,
      body.content
    );
  }

  @Post(':id/sections/:sectionId/regenerate')
  @Roles('ADMIN', 'PM')
  @Throttle({ default: { ttl: 3600000, limit: 10 } })
  async regenerateSection(
    @CurrentUser() user: JwtPayload,
    @Param('id') projectId: string,
    @Param('sectionId') sectionId: string,
    @Res() res: Response
  ) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    try {
      await this.generationService.regenerateSection(
        sectionId,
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

  @Post(':id/generate')
  @Roles('ADMIN', 'PM')
  @Throttle({ default: { ttl: 3600000, limit: 5 } })
  async generate(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() body: { context?: string },
    @Res() res: Response
  ) {
    // Set SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    try {
      await this.generationService.generate(
        id,
        user.tenantId,
        user.sub,
        user.role,
        (chunk: string) => {
          res.write(`data: ${JSON.stringify({ type: 'chunk', content: chunk })}\n\n`);
        },
        body?.context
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
