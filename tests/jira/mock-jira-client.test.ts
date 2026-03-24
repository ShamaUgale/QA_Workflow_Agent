import { describe, it, expect, beforeEach } from 'vitest';
import { MockJiraClient } from '../../src/jira/mock-jira-client.js';

describe('MockJiraClient', () => {
    let client: MockJiraClient;

    beforeEach(() => {
        client = new MockJiraClient();
    });

    describe('getIssue', () => {
        it('should return a seeded issue by key', async () => {
            const issue = await client.getIssue('QA-1');
            expect(issue.key).toBe('QA-1');
            expect(issue.fields.summary).toBe('User Login Authentication Flow');
            expect(issue.fields.issuetype.name).toBe('Story');
            expect(issue.fields.priority.name).toBe('High');
        });

        it('should throw for non-existent issue', async () => {
            await expect(client.getIssue('NOPE-999')).rejects.toThrow('not found');
        });

        it('should return deep clones (mutations don\'t affect stored data)', async () => {
            const issue1 = await client.getIssue('QA-1');
            issue1.fields.summary = 'MUTATED';
            const issue2 = await client.getIssue('QA-1');
            expect(issue2.fields.summary).toBe('User Login Authentication Flow');
        });
    });

    describe('searchIssues', () => {
        it('should return all issues with no filter', async () => {
            const result = await client.searchIssues('project = QA');
            expect(result.total).toBeGreaterThanOrEqual(7);
            expect(result.issues.length).toBeGreaterThanOrEqual(7);
        });

        it('should filter by issue type (Bug)', async () => {
            const result = await client.searchIssues('project = QA AND issuetype = "Bug"');
            expect(result.total).toBe(2); // QA-4 and QA-5
            for (const issue of result.issues) {
                expect(issue.fields.issuetype.name).toBe('Bug');
            }
        });

        it('should filter by status', async () => {
            const result = await client.searchIssues('project = QA AND status = "Ready for QA"');
            expect(result.total).toBeGreaterThanOrEqual(1);
            for (const issue of result.issues) {
                expect(issue.fields.status.name).toBe('Ready for QA');
            }
        });

        it('should filter by label', async () => {
            const result = await client.searchIssues('project = QA AND labels = "security"');
            expect(result.total).toBe(1);
            expect(result.issues[0].key).toBe('QA-4');
        });

        it('should support text search', async () => {
            const result = await client.searchIssues('text ~ "shopping cart"');
            expect(result.total).toBeGreaterThanOrEqual(1);
            expect(result.issues[0].key).toBe('QA-2');
        });

        it('should support pagination', async () => {
            const page1 = await client.searchIssues('project = QA', 3, 0);
            const page2 = await client.searchIssues('project = QA', 3, 3);
            expect(page1.issues.length).toBe(3);
            expect(page2.issues.length).toBeGreaterThanOrEqual(1);
            expect(page1.issues[0].key).not.toBe(page2.issues[0].key);
        });
    });

    describe('getIssueComments', () => {
        it('should return comments for an issue', async () => {
            const comments = await client.getIssueComments('QA-1');
            expect(comments.length).toBe(2);
            expect(comments[0].author.displayName).toBe('Alex Rivera');
        });

        it('should return empty array for issue with no comments', async () => {
            const comments = await client.getIssueComments('QA-3');
            expect(comments.length).toBe(0);
        });
    });

    describe('getAcceptanceCriteria', () => {
        it('should return acceptance criteria for an issue', async () => {
            const ac = await client.getAcceptanceCriteria('QA-1');
            expect(ac).not.toBeNull();
            expect(ac).toContain('Given');
            expect(ac).toContain('Then');
        });
    });

    describe('createIssue', () => {
        it('should create a new issue with auto-generated key', async () => {
            const newIssue = await client.createIssue({
                projectKey: 'QA',
                summary: 'New test issue',
                description: 'Created by test',
                issueType: 'Task',
                labels: ['test'],
            });

            expect(newIssue.key).toMatch(/^QA-\d+$/);
            expect(newIssue.fields.summary).toBe('New test issue');
            expect(newIssue.fields.status.name).toBe('To Do');

            // Verify it can be fetched
            const fetched = await client.getIssue(newIssue.key);
            expect(fetched.fields.summary).toBe('New test issue');
        });
    });

    describe('updateIssue', () => {
        it('should update issue fields', async () => {
            const updated = await client.updateIssue('QA-1', {
                summary: 'Updated Summary',
                priority: 'Medium',
                labels: ['updated'],
            });

            expect(updated.fields.summary).toBe('Updated Summary');
            expect(updated.fields.priority.name).toBe('Medium');
            expect(updated.fields.labels).toEqual(['updated']);
        });
    });

    describe('addComment', () => {
        it('should add a comment and return it', async () => {
            const comment = await client.addComment('QA-1', 'Automated test comment');
            expect(comment.body).toBe('Automated test comment');
            expect(comment.id).toBeDefined();

            // Verify comment was added
            const comments = await client.getIssueComments('QA-1');
            expect(comments.length).toBe(3); // 2 original + 1 new
        });
    });

    describe('transitionIssue', () => {
        it('should transition an issue status', async () => {
            await client.transitionIssue('QA-1', '41'); // Mark Done
            const issue = await client.getIssue('QA-1');
            expect(issue.fields.status.name).toBe('Done');
        });

        it('should throw for invalid transition', async () => {
            await expect(client.transitionIssue('QA-1', '999')).rejects.toThrow('not found');
        });
    });

    describe('testConnection', () => {
        it('should return true in mock mode', async () => {
            const result = await client.testConnection();
            expect(result).toBe(true);
        });
    });

    describe('getTransitions', () => {
        it('should return available transitions', async () => {
            const transitions = await client.getTransitions('QA-1');
            expect(transitions.length).toBeGreaterThan(0);
            expect(transitions[0].name).toBeDefined();
            expect(transitions[0].to.name).toBeDefined();
        });
    });
});
