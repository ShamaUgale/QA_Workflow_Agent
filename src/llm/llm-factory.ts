import type { ILLMProvider } from './llm-provider.interface.js';
import { OpenAIProvider } from './openai-provider.js';
import { AnthropicProvider } from './anthropic-provider.js';
import { OllamaProvider } from './ollama-provider.js';
import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';

/**
 * Creates the appropriate LLM provider based on LLM_PROVIDER config.
 */
export function createLLMProvider(): ILLMProvider {
    const provider = config.llm.provider;

    switch (provider) {
        case 'openai':
            logger.info('🧠 LLM provider: OpenAI');
            return new OpenAIProvider();

        case 'anthropic':
            logger.info('🧠 LLM provider: Anthropic');
            return new AnthropicProvider();

        case 'ollama':
            logger.info('🧠 LLM provider: Ollama (local)');
            return new OllamaProvider();

        default:
            throw new Error(`Unknown LLM provider: ${provider}`);
    }
}
