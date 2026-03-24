import OpenAI from 'openai';
import type { ILLMProvider } from './llm-provider.interface.js';
import type { LLMMessage, LLMResponse, LLMChatOptions } from './types.js';
import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';

export class OpenAIProvider implements ILLMProvider {
    readonly name = 'OpenAI';
    private client: OpenAI;
    private model: string;

    constructor() {
        this.client = new OpenAI({ apiKey: config.llm.openai.apiKey });
        this.model = config.llm.openai.model;
        logger.info(`🧠 OpenAI provider initialized (model: ${this.model})`);
    }

    async chat(messages: LLMMessage[], options?: LLMChatOptions): Promise<LLMResponse> {
        const response = await this.client.chat.completions.create({
            model: this.model,
            messages: messages.map((m) => ({ role: m.role, content: m.content })),
            temperature: options?.temperature ?? 0.7,
            max_tokens: options?.maxTokens ?? 4096,
            top_p: options?.topP,
            response_format: options?.responseFormat === 'json' ? { type: 'json_object' } : undefined,
        });

        const choice = response.choices[0];
        return {
            content: choice.message.content ?? '',
            model: response.model,
            usage: response.usage
                ? {
                    promptTokens: response.usage.prompt_tokens,
                    completionTokens: response.usage.completion_tokens,
                    totalTokens: response.usage.total_tokens,
                }
                : undefined,
            finishReason: choice.finish_reason ?? undefined,
        };
    }

    async generateJSON<T>(prompt: string, options?: LLMChatOptions): Promise<T> {
        const response = await this.chat(
            [
                { role: 'system', content: 'You are a JSON generator. Always respond with valid JSON only, no markdown formatting.' },
                { role: 'user', content: prompt },
            ],
            { ...options, responseFormat: 'json' }
        );
        return JSON.parse(response.content) as T;
    }

    async testConnection(): Promise<boolean> {
        try {
            await this.client.models.list();
            return true;
        } catch {
            return false;
        }
    }
}
