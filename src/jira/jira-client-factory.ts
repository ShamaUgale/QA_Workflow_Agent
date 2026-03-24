import type { IJiraClient } from './jira-client.interface.js';
import { MockJiraClient } from './mock-jira-client.js';
import { RealJiraClient } from './real-jira-client.js';
import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';

/**
 * Creates the appropriate Jira client based on JIRA_MODE config.
 *
 * - "mock"  → MockJiraClient (in-memory, no external calls)
 * - "real"  → RealJiraClient (connects to Jira Cloud REST API)
 */
export function createJiraClient(): IJiraClient {
    const mode = config.jira.mode;

    if (mode === 'real') {
        logger.info('🟢 Jira mode: REAL — connecting to Jira Cloud');
        return new RealJiraClient();
    }

    logger.info('🔶 Jira mode: MOCK — using in-memory mock data');
    return new MockJiraClient();
}
