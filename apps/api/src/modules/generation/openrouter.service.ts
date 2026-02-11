import { Injectable, Logger } from '@nestjs/common';
import { OPENROUTER } from '@repo/constants';

export interface OpenRouterMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export class OpenRouterError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode?: number
  ) {
    super(message);
    this.name = 'OpenRouterError';
  }
}

@Injectable()
export class OpenRouterService {
  private readonly logger = new Logger(OpenRouterService.name);

  async *streamChat(
    apiKey: string,
    messages: OpenRouterMessage[],
    model?: string
  ): AsyncGenerator<string> {
    const targetModel = model ?? OPENROUTER.DEFAULT_MODEL;
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < OPENROUTER.MAX_RETRIES; attempt++) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), OPENROUTER.TIMEOUT_MS);

      try {
        const res = await fetch(`${OPENROUTER.BASE_URL}/chat/completions`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://projex.app',
            'X-Title': 'Projex',
          },
          body: JSON.stringify({
            model: targetModel,
            messages,
            stream: true,
          }),
          signal: controller.signal,
        });

        if (res.status === 401) {
          clearTimeout(timeout);
          throw new OpenRouterError('Clé API invalide', 'INVALID_KEY', 401);
        }

        if (!res.ok) {
          clearTimeout(timeout);
          const body = await res.text().catch(() => '');
          throw new OpenRouterError(
            `OpenRouter error ${res.status}: ${body}`,
            'API_ERROR',
            res.status
          );
        }

        const reader = res.body?.getReader();
        if (!reader) {
          clearTimeout(timeout);
          throw new OpenRouterError('No response body', 'NO_BODY');
        }

        const decoder = new TextDecoder();
        let buffer = '';

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() ?? '';

            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed || !trimmed.startsWith('data: ')) continue;

              const data = trimmed.slice(6);
              if (data === '[DONE]') {
                clearTimeout(timeout);
                return;
              }

              try {
                const parsed = JSON.parse(data);
                const content = parsed.choices?.[0]?.delta?.content;
                if (content) {
                  yield content;
                }
              } catch {
                // Skip malformed JSON chunks
              }
            }
          }
        } finally {
          reader.releaseLock();
        }

        clearTimeout(timeout);
        return;
      } catch (err) {
        clearTimeout(timeout);

        if (err instanceof OpenRouterError && err.code === 'INVALID_KEY') {
          throw err;
        }

        lastError = err as Error;
        this.logger.warn(
          `OpenRouter attempt ${attempt + 1}/${OPENROUTER.MAX_RETRIES} failed: ${(err as Error).message}`
        );

        if (attempt < OPENROUTER.MAX_RETRIES - 1) {
          const delay = OPENROUTER.INITIAL_RETRY_DELAY_MS * Math.pow(2, attempt);
          await new Promise(r => setTimeout(r, delay));
        }
      }
    }

    throw lastError ?? new OpenRouterError('Échec après plusieurs tentatives', 'MAX_RETRIES');
  }
}
