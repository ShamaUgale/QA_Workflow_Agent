import axios, { type AxiosInstance } from 'axios';
import type { ILLMProvider } from './llm-provider.interface.js';
import type { LLMMessage, LLMResponse, LLMChatOptions } from './types.js';
import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';

export class OllamaProvider implements ILLMProvider {
    readonly name = 'Ollama';
    private client: AxiosInstance;
    private model: string;

    constructor() {
        this.model = config.llm.ollama.model;
        this.client = axios.create({
            baseURL: config.llm.ollama.baseUrl,
            timeout: 120000, // Ollama can be slow for large models
        });
        logger.info(`🧠 Ollama provider initialized (model: ${this.model}, url: ${config.llm.ollama.baseUrl})`);
    }

    async chat(messages: LLMMessage[], options?: LLMChatOptions): Promise<LLMResponse> {
        const { data } = await this.client.post('/api/chat', {
            model: this.model,
            messages: messages.map((m) => ({ role: m.role, content: m.content })),
            stream: false,
            options: {
                temperature: options?.temperature ?? 0.7,
                num_predict: options?.maxTokens ?? 4096,
                top_p: options?.topP,
            },
            format: options?.responseFormat === 'json' ? 'json' : undefined,
        });

        return {
            content: data.message?.content ?? '',
            model: data.model ?? this.model,
            usage: data.eval_count
                ? {
                    promptTokens: data.prompt_eval_count ?? 0,
                    completionTokens: data.eval_count ?? 0,
                    totalTokens: (data.prompt_eval_count ?? 0) + (data.eval_count ?? 0),
                }
                : undefined,
            finishReason: data.done ? 'stop' : undefined,
        };
    }

    async generateJSON<T>(prompt: string, options?: LLMChatOptions): Promise<T> {
        const response = await this.chat(
            [
                { role: 'system', content: 'You are a JSON generator. Always respond with valid JSON only.' },
                { role: 'user', content: prompt },
            ],
            { ...options, responseFormat: 'json' }
        );

        let content = response.content.trim();
        if (content.startsWith('```')) {
            content = content.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
        }
        return JSON.parse(content) as T;
    }

    async testConnection(): Promise<boolean> {
        try {
            await this.client.get('/api/tags');
            return true;
        } catch {
            return false;
        }
    }
}
