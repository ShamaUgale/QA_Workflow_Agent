// ============================================
// LLM Domain Types
// ============================================

export type LLMRole = 'system' | 'user' | 'assistant';

export interface LLMMessage {
    role: LLMRole;
    content: string;
}

export interface LLMChatOptions {
    temperature?: number;
    maxTokens?: number;
    topP?: number;
    responseFormat?: 'text' | 'json';
}

export interface LLMResponse {
    content: string;
    model: string;
    usage?: {
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
    };
    finishReason?: string;
}
