import Anthropic from '@anthropic-ai/sdk';
import type { ILLMProvider } from './llm-provider.interface.js';
import type { LLMMessage, LLMResponse, LLMChatOptions } from './types.js';
import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';

export class AnthropicProvider implements ILLMProvider {
    readonly name = 'Anthropic';
    private client: Anthropic;
    private model: string;

    constructor() {
        this.client = new Anthropic({ apiKey: config.llm.anthropic.apiKey });
        this.model = config.llm.anthropic.model;
        logger.info(`🧠 Anthropic provider initialized (model: ${this.model})`);
    }

    async chat(messages: LLMMessage[], options?: LLMChatOptions): Promise<LLMResponse> {
        // Separate system messages from others
        const systemMessages = messages.filter((m) => m.role === 'system');
        const otherMessages = messages.filter((m) => m.role !== 'system');

        const response = await this.client.messages.create({
            model: this.model,
            max_tokens: options?.maxTokens ?? 4096,
            temperature: options?.temperature ?? 0.7,
            system: systemMessages.map((m) => m.content).join('\n\n') || undefined,
            messages: otherMessages.map((m) => ({
                role: m.role as 'user' | 'assistant',
                content: m.content,
            })),
        });

        const textBlock = response.content.find((b) => b.type === 'text');
        return {
            content: textBlock ? textBlock.text : '',
            model: response.model,
            usage: {
                promptTokens: response.usage.input_tokens,
                completionTokens: response.usage.output_tokens,
                totalTokens: response.usage.input_tokens + response.usage.output_tokens,
            },
            finishReason: response.stop_reason ?? undefined,
        };
    }

    async generateJSON<T>(prompt: string, options?: LLMChatOptions): Promise<T> {
        const response = await this.chat(
            [
                { role: 'system', content: 'You are a JSON generator. Always respond with valid JSON only, no markdown formatting, no code blocks.' },
                { role: 'user', content: prompt },
            ],
            options
        );

        // Strip any markdown code block wrappers if present
        let content = response.content.trim();
        if (content.startsWith('```')) {
            content = content.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
        }
        return JSON.parse(content) as T;
    }

    async testConnection(): Promise<boolean> {
        try {
            await this.chat([{ role: 'user', content: 'Hello' }], { maxTokens: 10 });
            return true;
        } catch {
            return false;
        }
    }
}
