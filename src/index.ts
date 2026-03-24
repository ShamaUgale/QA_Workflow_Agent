import { createApp } from './server/app.js';
import { config } from './config/index.js';
import { logger } from './utils/logger.js';

const app = createApp();
const port = config.server.port;

app.listen(port, () => {
    logger.info(`\n${'═'.repeat(60)}`);
    logger.info(`🤖 AI QA Workflow Agent — Server Started`);
    logger.info(`${'═'.repeat(60)}`);
    logger.info(`   URL:          http://localhost:${port}`);
    logger.info(`   Dashboard:    http://localhost:${port}`);
    logger.info(`   API Docs:     http://localhost:${port}/api/status`);
    logger.info(`   Jira Mode:    ${config.jira.mode.toUpperCase()}`);
    logger.info(`   LLM Provider: ${config.llm.provider}`);
    logger.info(`${'═'.repeat(60)}\n`);
});
