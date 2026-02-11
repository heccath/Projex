import { AiModule } from '@/modules/ai/ai.module';
import { ApiKeysModule } from '@/modules/api-keys/api-keys.module';
import { GenerationModule } from '@/modules/generation/generation.module';
import { Module } from '@nestjs/common';
import { PromptsController } from './prompts.controller';
import { PromptsService } from './prompts.service';

@Module({
  imports: [ApiKeysModule, AiModule, GenerationModule],
  controllers: [PromptsController],
  providers: [PromptsService],
})
export class PromptsModule {}
