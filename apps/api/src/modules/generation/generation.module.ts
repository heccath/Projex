import { AiModule } from '@/modules/ai/ai.module';
import { ApiKeysModule } from '@/modules/api-keys/api-keys.module';
import { Module } from '@nestjs/common';
import { GenerationController } from './generation.controller';
import { GenerationService } from './generation.service';
import { OpenRouterService } from './openrouter.service';

@Module({
  imports: [ApiKeysModule, AiModule],
  controllers: [GenerationController],
  providers: [GenerationService, OpenRouterService],
  exports: [OpenRouterService],
})
export class GenerationModule {}
