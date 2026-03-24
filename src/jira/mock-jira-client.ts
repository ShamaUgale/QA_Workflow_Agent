import type { IJiraClient } from './jira-client.interface.js';
import type {
    JiraIssue,
    JiraComment,
    JiraTransition,
    JiraSearchResult,
    CreateJiraIssueInput,
    UpdateJiraIssueInput,
    JiraUser,
} from './types.js';
import { MOCK_ISSUES, MOCK_TRANSITIONS, MOCK_USERS, MOCK_STATUSES } from './mock-data.js';
import { logger } from '../utils/logger.js';

/**
 * MockJiraClient — In-memory Jira simulation for testing & development.
 * Fully implements IJiraClient with pre-seeded data.
 */
export class MockJiraClient implements IJiraClient {
    private issues: Map<string, JiraIssue>;
    private nextId: number = 20000;
    private nextCommentId: number = 100;

    constructor() {
        this.issues = new Map();
        for (const issue of MOCK_ISSUES) {
            this.issues.set(issue.key, structuredClone(issue));
        }
        logger.info('🔶 MockJiraClient initialized with %d seed issues', this.issues.size);
    }

    async getIssue(key: string): Promise<JiraIssue> {
        logger.debug(`[MockJira] getIssue(${key})`);
        const issue = this.issues.get(key);
        if (!issue) {
            throw new Error(`Issue ${key} not found (mock)`);
        }
        return structuredClone(issue);
    }

    async searchIssues(jql: string, maxResults = 50, startAt = 0): Promise<JiraSearchResult> {
        logger.debug(`[MockJira] searchIssues(jql="${jql}", max=${maxResults}, start=${startAt})`);

        let filtered = Array.from(this.issues.values());

        // Basic JQL simulation
        const jqlLower = jql.toLowerCase();

        // Filter by project
        const projectMatch = jqlLower.match(/project\s*=\s*"?(\w+)"?/);
        if (projectMatch) {
            const proj = projectMatch[1].toUpperCase();
            filtered = filtered.filter((i) => i.key.startsWith(proj));
        }

        // Filter by issue type
        const typeMatch = jqlLower.match(/issuetype\s*=\s*"?([\w\s-]+)"?/);
        if (typeMatch) {
            const type = typeMatch[1].trim().toLowerCase();
            filtered = filtered.filter((i) => i.fields.issuetype.name.toLowerCase() === type);
        }

        // Filter by status
        const statusMatch = jqlLower.match(/status\s*=\s*"?([\w\s]+)"?/);
        if (statusMatch) {
            const status = statusMatch[1].trim().toLowerCase();
            filtered = filtered.filter((i) => i.fields.status.name.toLowerCase() === status);
        }

        // Filter by label
        const labelMatch = jqlLower.match(/labels\s*=\s*"?(\w+)"?/);
        if (labelMatch) {
            const label = labelMatch[1].toLowerCase();
            filtered = filtered.filter((i) => i.fields.labels.some((l) => l.toLowerCase() === label));
        }

        // Filter by text (summary/description)
        const textMatch = jqlLower.match(/text\s*~\s*"([^"]+)"/);
        if (textMatch) {
            const searchText = textMatch[1].toLowerCase();
            filtered = filtered.filter(
                (i) =>
                    i.fields.summary.toLowerCase().includes(searchText) ||
                    (i.fields.description && i.fields.description.toLowerCase().includes(searchText))
            );
        }

        // Pagination
        const total = filtered.length;
        const paged = filtered.slice(startAt, startAt + maxResults);

        return {
            startAt,
            maxResults,
            total,
            issues: paged.map((i) => structuredClone(i)),
        };
    }

    async getIssueComments(key: string): Promise<JiraComment[]> {
        logger.debug(`[MockJira] getIssueComments(${key})`);
        const issue = await this.getIssue(key);
        return issue.fields.comment?.comments ?? [];
    }

    async getTransitions(key: string): Promise<JiraTransition[]> {
        logger.debug(`[MockJira] getTransitions(${key})`);
        await this.getIssue(key); // verify exists
        return structuredClone(MOCK_TRANSITIONS);
    }

    async getAcceptanceCriteria(key: string): Promise<string | null> {
        logger.debug(`[MockJira] getAcceptanceCriteria(${key})`);
        const issue = await this.getIssue(key);
        return issue.fields.acceptanceCriteria ?? null;
    }

    async createIssue(input: CreateJiraIssueInput): Promise<JiraIssue> {
        const id = String(this.nextId++);
        const existingKeys = Array.from(this.issues.keys())
            .filter((k) => k.startsWith(input.projectKey))
            .map((k) => parseInt(k.split('-')[1], 10));
        const nextNum = existingKeys.length > 0 ? Math.max(...existingKeys) + 1 : 1;
        const key = `${input.projectKey}-${nextNum}`;

        const newIssue: JiraIssue = {
            key,
            id,
            self: `https://mock-jira.atlassian.net/rest/api/3/issue/${id}`,
            fields: {
                summary: input.summary,
                description: input.description,
                issuetype: { id: '10001', name: input.issueType },
                status: MOCK_STATUSES.todo,
                priority: { id: '3', name: input.priority || 'Medium' },
                assignee: input.assigneeId ? (MOCK_USERS[input.assigneeId] ?? null) : null,
                reporter: MOCK_USERS['user-001'],
                labels: input.labels ?? [],
                created: new Date().toISOString(),
                updated: new Date().toISOString(),
                acceptanceCriteria: input.acceptanceCriteria,
                comment: { total: 0, comments: [] },
            },
        };

        this.issues.set(key, newIssue);
        logger.info(`[MockJira] Created issue ${key}: "${input.summary}"`);
        return structuredClone(newIssue);
    }

    async updateIssue(key: string, input: UpdateJiraIssueInput): Promise<JiraIssue> {
        const issue = this.issues.get(key);
        if (!issue) {
            throw new Error(`Issue ${key} not found (mock)`);
        }

        if (input.summary !== undefined) issue.fields.summary = input.summary;
        if (input.description !== undefined) issue.fields.description = input.description;
        if (input.priority !== undefined) issue.fields.priority = { id: '0', name: input.priority };
        if (input.labels !== undefined) issue.fields.labels = input.labels;
        if (input.acceptanceCriteria !== undefined) issue.fields.acceptanceCriteria = input.acceptanceCriteria;
        if (input.assigneeId !== undefined) {
            issue.fields.assignee = MOCK_USERS[input.assigneeId] ?? null;
        }

        issue.fields.updated = new Date().toISOString();
        logger.info(`[MockJira] Updated issue ${key}`);
        return structuredClone(issue);
    }

    async addComment(key: string, body: string): Promise<JiraComment> {
        const issue = this.issues.get(key);
        if (!issue) {
            throw new Error(`Issue ${key} not found (mock)`);
        }

        const comment: JiraComment = {
            id: `c-${this.nextCommentId++}`,
            author: MOCK_USERS['user-001'],
            body,
            created: new Date().toISOString(),
            updated: new Date().toISOString(),
        };

        if (!issue.fields.comment) {
            issue.fields.comment = { total: 0, comments: [] };
        }
        issue.fields.comment.comments.push(comment);
        issue.fields.comment.total++;
        issue.fields.updated = new Date().toISOString();

        logger.info(`[MockJira] Added comment to ${key}: "${body.substring(0, 60)}..."`);
        return structuredClone(comment);
    }

    async transitionIssue(key: string, transitionId: string): Promise<void> {
        const issue = this.issues.get(key);
        if (!issue) {
            throw new Error(`Issue ${key} not found (mock)`);
        }

        const transition = MOCK_TRANSITIONS.find((t) => t.id === transitionId);
        if (!transition) {
            throw new Error(`Transition ${transitionId} not found (mock)`);
        }

        issue.fields.status = { ...transition.to };
        issue.fields.updated = new Date().toISOString();
        logger.info(`[MockJira] Transitioned ${key} → ${transition.to.name}`);
    }

    async linkIssues(inwardKey: string, outwardKey: string, linkType: string): Promise<void> {
        logger.info(`[MockJira] Linked ${inwardKey} ←[${linkType}]→ ${outwardKey}`);
        // In mock, we just log the link
    }

    async testConnection(): Promise<boolean> {
        logger.info('[MockJira] Connection test: OK (mock mode)');
        return true;
    }
}
