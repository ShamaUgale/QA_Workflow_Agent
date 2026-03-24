import axios, { type AxiosInstance, type AxiosError } from 'axios';
import type { IJiraClient } from './jira-client.interface.js';
import type {
    JiraIssue,
    JiraComment,
    JiraTransition,
    JiraSearchResult,
    CreateJiraIssueInput,
    UpdateJiraIssueInput,
} from './types.js';
import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';

/**
 * RealJiraClient — Connects to Jira Cloud via REST API v3.
 * Auth: Basic (email + API token).
 */
export class RealJiraClient implements IJiraClient {
    private client: AxiosInstance;
    private projectKey: string;

    constructor() {
        const { baseUrl, email, apiToken, projectKey } = config.jira;

        if (!baseUrl || !email || !apiToken) {
            throw new Error(
                'Real Jira client requires JIRA_BASE_URL, JIRA_EMAIL, and JIRA_API_TOKEN environment variables'
            );
        }

        this.projectKey = projectKey;
        this.client = axios.create({
            baseURL: `${baseUrl}/rest/api/3`,
            auth: { username: email, password: apiToken },
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
            },
            timeout: 30000,
        });

        // Response interceptor for error handling
        this.client.interceptors.response.use(
            (response) => response,
            (error: AxiosError) => {
                const status = error.response?.status;
                const data = error.response?.data;
                logger.error(`Jira API error [${status}]: ${JSON.stringify(data)}`);

                if (status === 401) {
                    throw new Error('Jira authentication failed. Check JIRA_EMAIL and JIRA_API_TOKEN.');
                }
                if (status === 403) {
                    throw new Error('Jira permission denied. Check your API token permissions.');
                }
                if (status === 404) {
                    throw new Error(`Jira resource not found: ${error.config?.url}`);
                }
                if (status === 429) {
                    throw new Error('Jira rate limit exceeded. Please wait and retry.');
                }

                throw error;
            }
        );

        logger.info(`🟢 RealJiraClient initialized → ${baseUrl}`);
    }

    async getIssue(key: string): Promise<JiraIssue> {
        logger.debug(`[Jira] GET issue ${key}`);
        const { data } = await this.client.get(`/issue/${key}`, {
            params: {
                fields: 'summary,description,issuetype,status,priority,assignee,reporter,labels,created,updated,comment,subtasks,issuelinks,attachment',
            },
        });
        return this.normalizeIssue(data);
    }

    async searchIssues(jql: string, maxResults = 50, startAt = 0): Promise<JiraSearchResult> {
        logger.debug(`[Jira] Search: ${jql}`);
        const { data } = await this.client.post('/search', {
            jql,
            maxResults,
            startAt,
            fields: [
                'summary', 'description', 'issuetype', 'status', 'priority',
                'assignee', 'reporter', 'labels', 'created', 'updated', 'comment',
            ],
        });

        return {
            startAt: data.startAt,
            maxResults: data.maxResults,
            total: data.total,
            issues: data.issues.map((i: any) => this.normalizeIssue(i)),
        };
    }

    async getIssueComments(key: string): Promise<JiraComment[]> {
        logger.debug(`[Jira] GET comments for ${key}`);
        const { data } = await this.client.get(`/issue/${key}/comment`);
        return data.comments.map((c: any) => this.normalizeComment(c));
    }

    async getTransitions(key: string): Promise<JiraTransition[]> {
        logger.debug(`[Jira] GET transitions for ${key}`);
        const { data } = await this.client.get(`/issue/${key}/transitions`);
        return data.transitions.map((t: any) => ({
            id: t.id,
            name: t.name,
            to: {
                id: t.to.id,
                name: t.to.name,
                category: t.to.statusCategory?.key ?? 'indeterminate',
            },
        }));
    }

    async getAcceptanceCriteria(key: string): Promise<string | null> {
        logger.debug(`[Jira] GET acceptance criteria for ${key}`);
        const issue = await this.getIssue(key);

        // Try custom field first, then fall back to parsing description
        if (issue.fields.acceptanceCriteria) {
            return issue.fields.acceptanceCriteria;
        }

        // Try to extract from description
        const desc = issue.fields.description;
        if (!desc) return null;

        // Look for common AC patterns in description
        const acPatterns = [
            /(?:acceptance criteria|ac)[:\s]*\n([\s\S]*?)(?=\n##|\n\*\*[A-Z]|\Z)/i,
            /\*\*Given\*\*[\s\S]*?\*\*Then\*\*[^\n]*/gi,
        ];

        for (const pattern of acPatterns) {
            const match = desc.match(pattern);
            if (match) {
                return match[0];
            }
        }

        return null;
    }

    async createIssue(input: CreateJiraIssueInput): Promise<JiraIssue> {
        logger.info(`[Jira] Creating issue: "${input.summary}"`);
        const body: any = {
            fields: {
                project: { key: input.projectKey },
                summary: input.summary,
                description: {
                    type: 'doc',
                    version: 1,
                    content: [
                        {
                            type: 'paragraph',
                            content: [{ type: 'text', text: input.description }],
                        },
                    ],
                },
                issuetype: { name: input.issueType },
            },
        };

        if (input.priority) body.fields.priority = { name: input.priority };
        if (input.assigneeId) body.fields.assignee = { accountId: input.assigneeId };
        if (input.labels) body.fields.labels = input.labels;
        if (input.parentKey) body.fields.parent = { key: input.parentKey };

        const { data } = await this.client.post('/issue', body);
        return this.getIssue(data.key);
    }

    async updateIssue(key: string, input: UpdateJiraIssueInput): Promise<JiraIssue> {
        logger.info(`[Jira] Updating issue ${key}`);
        const fields: any = {};

        if (input.summary) fields.summary = input.summary;
        if (input.description) {
            fields.description = {
                type: 'doc',
                version: 1,
                content: [
                    {
                        type: 'paragraph',
                        content: [{ type: 'text', text: input.description }],
                    },
                ],
            };
        }
        if (input.priority) fields.priority = { name: input.priority };
        if (input.assigneeId) fields.assignee = { accountId: input.assigneeId };
        if (input.labels) fields.labels = input.labels;

        await this.client.put(`/issue/${key}`, { fields });
        return this.getIssue(key);
    }

    async addComment(key: string, body: string): Promise<JiraComment> {
        logger.info(`[Jira] Adding comment to ${key}`);
        const { data } = await this.client.post(`/issue/${key}/comment`, {
            body: {
                type: 'doc',
                version: 1,
                content: [
                    {
                        type: 'paragraph',
                        content: [{ type: 'text', text: body }],
                    },
                ],
            },
        });
        return this.normalizeComment(data);
    }

    async transitionIssue(key: string, transitionId: string): Promise<void> {
        logger.info(`[Jira] Transitioning ${key} with transition ${transitionId}`);
        await this.client.post(`/issue/${key}/transitions`, {
            transition: { id: transitionId },
        });
    }

    async linkIssues(inwardKey: string, outwardKey: string, linkType: string): Promise<void> {
        logger.info(`[Jira] Linking ${inwardKey} → ${outwardKey} (${linkType})`);
        await this.client.post('/issueLink', {
            type: { name: linkType },
            inwardIssue: { key: inwardKey },
            outwardIssue: { key: outwardKey },
        });
    }

    async testConnection(): Promise<boolean> {
        try {
            await this.client.get('/myself');
            logger.info('[Jira] Connection test: OK');
            return true;
        } catch {
            logger.error('[Jira] Connection test: FAILED');
            return false;
        }
    }

    // ── Normalization helpers ───────────────────────────────────
    private normalizeIssue(raw: any): JiraIssue {
        const fields = raw.fields;
        return {
            key: raw.key,
            id: raw.id,
            self: raw.self,
            fields: {
                summary: fields.summary ?? '',
                description: this.extractTextFromADF(fields.description),
                issuetype: {
                    id: fields.issuetype?.id ?? '',
                    name: fields.issuetype?.name ?? '',
                    description: fields.issuetype?.description,
                },
                status: {
                    id: fields.status?.id ?? '',
                    name: fields.status?.name ?? '',
                    category: fields.status?.statusCategory?.key ?? 'indeterminate',
                },
                priority: {
                    id: fields.priority?.id ?? '',
                    name: fields.priority?.name ?? '',
                },
                assignee: fields.assignee
                    ? {
                        accountId: fields.assignee.accountId,
                        displayName: fields.assignee.displayName,
                        emailAddress: fields.assignee.emailAddress ?? '',
                    }
                    : null,
                reporter: fields.reporter
                    ? {
                        accountId: fields.reporter.accountId,
                        displayName: fields.reporter.displayName,
                        emailAddress: fields.reporter.emailAddress ?? '',
                    }
                    : null,
                labels: fields.labels ?? [],
                created: fields.created ?? '',
                updated: fields.updated ?? '',
                acceptanceCriteria: fields.customfield_10000 ?? undefined,
                comment: fields.comment
                    ? {
                        total: fields.comment.total,
                        comments: fields.comment.comments?.map((c: any) => this.normalizeComment(c)) ?? [],
                    }
                    : undefined,
                subtasks: fields.subtasks?.map((s: any) => ({
                    key: s.key,
                    fields: {
                        summary: s.fields?.summary ?? '',
                        status: {
                            id: s.fields?.status?.id ?? '',
                            name: s.fields?.status?.name ?? '',
                            category: s.fields?.status?.statusCategory?.key ?? 'indeterminate',
                        },
                    },
                })),
                issuelinks: fields.issuelinks,
                attachment: fields.attachment,
            },
        };
    }

    private normalizeComment(raw: any): JiraComment {
        return {
            id: raw.id,
            author: {
                accountId: raw.author?.accountId ?? '',
                displayName: raw.author?.displayName ?? '',
                emailAddress: raw.author?.emailAddress ?? '',
            },
            body: this.extractTextFromADF(raw.body),
            created: raw.created ?? '',
            updated: raw.updated ?? '',
        };
    }

    /**
     * Extract plain text from Atlassian Document Format (ADF).
     */
    private extractTextFromADF(adf: any): string {
        if (!adf) return '';
        if (typeof adf === 'string') return adf;

        const extractText = (node: any): string => {
            if (node.type === 'text') return node.text ?? '';
            if (node.content && Array.isArray(node.content)) {
                return node.content.map(extractText).join('');
            }
            return '';
        };

        if (adf.content && Array.isArray(adf.content)) {
            return adf.content.map(extractText).join('\n');
        }
        return '';
    }
}
