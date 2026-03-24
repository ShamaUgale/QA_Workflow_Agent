import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the config module before importing the factory
vi.mock('../../src/config/index.js', () => ({
    config: {
        jira: {
            mode: 'mock',
            baseUrl: 'https://test.atlassian.net',
            email: 'test@test.com',
            apiToken: 'fake-token',
            projectKey: 'QA',
        },
        server: { logLevel: 'error' },
    },
}));

// Mock the logger to suppress output
vi.mock('../../src/utils/logger.js', () => ({
    logger: {
        info: vi.fn(),
        debug: vi.fn(),
        warn: vi.fn(),
        error: vi.fn(),
    },
}));

import { createJiraClient } from '../../src/jira/jira-client-factory.js';
import { MockJiraClient } from '../../src/jira/mock-jira-client.js';

describe('createJiraClient', () => {
    it('should return MockJiraClient when mode is "mock"', () => {
        const client = createJiraClient();
        expect(client).toBeInstanceOf(MockJiraClient);
    });

    it('should return a client that implements IJiraClient interface', async () => {
        const client = createJiraClient();

        // Verify all interface methods exist
        expect(typeof client.getIssue).toBe('function');
        expect(typeof client.searchIssues).toBe('function');
        expect(typeof client.getIssueComments).toBe('function');
        expect(typeof client.getTransitions).toBe('function');
        expect(typeof client.getAcceptanceCriteria).toBe('function');
        expect(typeof client.createIssue).toBe('function');
        expect(typeof client.updateIssue).toBe('function');
        expect(typeof client.addComment).toBe('function');
        expect(typeof client.transitionIssue).toBe('function');
        expect(typeof client.linkIssues).toBe('function');
        expect(typeof client.testConnection).toBe('function');
    });

    it('should work end-to-end with mock client', async () => {
        const client = createJiraClient();

        // Test connection
        const connected = await client.testConnection();
        expect(connected).toBe(true);

        // Search issues
        const result = await client.searchIssues('project = QA');
        expect(result.total).toBeGreaterThan(0);

        // Get single issue
        const issue = await client.getIssue('QA-1');
        expect(issue.key).toBe('QA-1');
        expect(issue.fields.summary).toBeDefined();

        // Get acceptance criteria
        const ac = await client.getAcceptanceCriteria('QA-1');
        expect(ac).not.toBeNull();

        // Add comment
        const comment = await client.addComment('QA-1', 'Test from factory');
        expect(comment.body).toBe('Test from factory');
    });
});
