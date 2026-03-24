import 'dotenv/config';
import { z } from 'zod';

const configSchema = z.object({
    jira: z.object({
        mode: z.enum(['mock', 'real']).default('mock'),
        baseUrl: z.string().default('https://your-domain.atlassian.net'),
        email: z.string().default(''),
        apiToken: z.string().default(''),
        projectKey: z.string().default('QA'),
    }),
    llm: z.object({
        provider: z.enum(['openai', 'anthropic', 'ollama']).default('openai'),
        openai: z.object({
            apiKey: z.string().default(''),
            model: z.string().default('gpt-4o'),
        }),
        anthropic: z.object({
            apiKey: z.string().default(''),
            model: z.string().default('claude-sonnet-4-20250514'),
        }),
        ollama: z.object({
            baseUrl: z.string().default('http://localhost:11434'),
            model: z.string().default('llama3'),
        }),
    }),
    server: z.object({
        port: z.number().default(3000),
        logLevel: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
    }),
});

export type AppConfig = z.infer<typeof configSchema>;

function loadConfig(): AppConfig {
    const raw = {
        jira: {
            mode: process.env.JIRA_MODE || 'mock',
            baseUrl: process.env.JIRA_BASE_URL || '',
            email: process.env.JIRA_EMAIL || '',
            apiToken: process.env.JIRA_API_TOKEN || '',
            projectKey: process.env.JIRA_PROJECT_KEY || 'QA',
        },
        llm: {
            provider: process.env.LLM_PROVIDER || 'openai',
            openai: {
                apiKey: process.env.OPENAI_API_KEY || '',
                model: process.env.OPENAI_MODEL || 'gpt-4o',
            },
            anthropic: {
                apiKey: process.env.ANTHROPIC_API_KEY || '',
                model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-20250514',
            },
            ollama: {
                baseUrl: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
                model: process.env.OLLAMA_MODEL || 'llama3',
            },
        },
        server: {
            port: parseInt(process.env.PORT || '3000', 10),
            logLevel: process.env.LOG_LEVEL || 'info',
        },
    };

    return configSchema.parse(raw);
}

export const config = loadConfig();
