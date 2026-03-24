import type { ILLMProvider } from '../llm/llm-provider.interface.js';
import type { IJiraClient } from '../jira/jira-client.interface.js';
import type { JiraIssue } from '../jira/types.js';
import type { TestPlan, TestScenario } from '../testing/types.js';
import { PROMPTS } from './prompts.js';
import { logger } from '../utils/logger.js';

/**
 * TestPlanner — Takes Jira issues and generates structured test plans via LLM.
 */
export class TestPlanner {
    constructor(
        private llm: ILLMProvider,
        private jira: IJiraClient
    ) { }

    /**
     * Generate a test plan for a Jira issue.
     */
    async planTests(issueKey: string): Promise<TestPlan> {
        logger.info(`📋 Planning tests for ${issueKey}...`);

        // 1. Fetch the issue and its details
        const issue = await this.jira.getIssue(issueKey);
        const comments = await this.jira.getIssueComments(issueKey);
        const acceptanceCriteria = await this.jira.getAcceptanceCriteria(issueKey);

        // 2. Build context for the LLM
        const issueContext = this.buildIssueContext(issue, comments, acceptanceCriteria);

        // 3. Generate test plan via LLM
        const prompt = PROMPTS.TEST_PLANNER_USER(issueContext);
        const result = await this.llm.generateJSON<{
            scenarios: TestScenario[];
            riskAreas: string[];
            notes: string;
        }>(prompt);

        const testPlan: TestPlan = {
            issueKey,
            issueSummary: issue.fields.summary,
            generatedAt: new Date().toISOString(),
            totalScenarios: result.scenarios.length,
            scenarios: result.scenarios.map((s, i) => ({
                ...s,
                id: s.id || `TS-${String(i + 1).padStart(3, '0')}`,
            })),
            riskAreas: result.riskAreas || [],
            notes: result.notes || '',
        };

        logger.info(`📋 Test plan generated: ${testPlan.totalScenarios} scenarios for ${issueKey}`);
        return testPlan;
    }

    private buildIssueContext(
        issue: JiraIssue,
        comments: Array<{ body: string; author: { displayName: string } }>,
        acceptanceCriteria: string | null
    ): string {
        const sections = [
            `## Issue: ${issue.key}`,
            `**Summary:** ${issue.fields.summary}`,
            `**Type:** ${issue.fields.issuetype.name}`,
            `**Priority:** ${issue.fields.priority.name}`,
            `**Status:** ${issue.fields.status.name}`,
            '',
            `### Description`,
            issue.fields.description || '_No description_',
        ];

        if (acceptanceCriteria) {
            sections.push('', '### Acceptance Criteria', acceptanceCriteria);
        }

        if (issue.fields.labels.length > 0) {
            sections.push('', `### Labels`, issue.fields.labels.join(', '));
        }

        if (comments.length > 0) {
            sections.push('', '### Developer Comments');
            for (const c of comments) {
                sections.push(`- **${c.author.displayName}:** ${c.body}`);
            }
        }

        if (issue.fields.subtasks && issue.fields.subtasks.length > 0) {
            sections.push('', '### Sub-tasks');
            for (const s of issue.fields.subtasks) {
                sections.push(`- ${s.key}: ${s.fields.summary} [${s.fields.status.name}]`);
            }
        }

        return sections.join('\n');
    }
}
