import type { LLMMessage, LLMResponse, LLMChatOptions } from './types.js';

/**
 * ILLMProvider — Contract for all LLM provider implementations.
 */
export interface ILLMProvider {
    /** Display name of this provider */
    readonly name: string;

    /** Send a chat completion request */
    chat(messages: LLMMessage[], options?: LLMChatOptions): Promise<LLMResponse>;

    /** Convenience: generate structured JSON from a prompt */
    generateJSON<T>(prompt: string, options?: LLMChatOptions): Promise<T>;

    /** Test the connection to the LLM provider */
    testConnection(): Promise<boolean>;
}
