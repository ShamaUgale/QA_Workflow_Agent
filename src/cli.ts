import { Command } from 'commander';
import { createJiraClient } from './jira/jira-client-factory.js';
import { createLLMProvider } from './llm/llm-factory.js';
import { Orchestrator } from './agent/orchestrator.js';
import { ConsoleReporter } from './reporters/console-reporter.js';
import { config } from './config/index.js';
import { logger } from './utils/logger.js';

const program = new Command();

program
    .name('qa-agent')
    .description('🤖 AI QA Workflow Agent — Generate & run tests from Jira stories')
    .version('1.0.0');

// ── Run Full Workflow ─────────────────────────────────────
program
    .command('run <issueKey>')
    .description('Run the full QA workflow for a Jira issue (plan → generate → run → analyze → report)')
    .option('--skip-run', 'Skip test execution')
    .option('--skip-analysis', 'Skip failure analysis')
    .option('--skip-report', 'Skip Jira reporting')
    .action(async (issueKey: string, opts) => {
        console.log(`\n🤖 AI QA Agent — Full Workflow\n`);
        console.log(`Issue: ${issueKey}`);
        console.log(`Jira Mode: ${config.jira.mode}`);
        console.log(`LLM Provider: ${config.llm.provider}\n`);

        const jira = createJiraClient();
        const llm = createLLMProvider();
        const orchestrator = new Orchestrator(jira, llm);

        const result = await orchestrator.runWorkflow(issueKey, {
            skipRun: opts.skipRun,
            skipAnalysis: opts.skipAnalysis,
            skipReport: opts.skipReport,
        });

        console.log(`\nWorkflow Status: ${result.status}`);
        console.log(`Duration: ${result.duration}ms\n`);
    });

// ── Plan Only ─────────────────────────────────────────────
program
    .command('plan <issueKey>')
    .description('Generate a test plan for a Jira issue (no code generation)')
    .action(async (issueKey: string) => {
        console.log(`\n📋 AI QA Agent — Test Planning\n`);

        const jira = createJiraClient();
        const llm = createLLMProvider();
        const orchestrator = new Orchestrator(jira, llm);
        const reporter = new ConsoleReporter();

        const plan = await orchestrator.planOnly(issueKey);
        reporter.reportTestPlan(plan);
    });

// ── Generate Tests ────────────────────────────────────────
program
    .command('generate <issueKey>')
    .description('Generate Playwright test code for a Jira issue')
    .action(async (issueKey: string) => {
        console.log(`\n⚙️  AI QA Agent — Test Generation\n`);

        const jira = createJiraClient();
        const llm = createLLMProvider();
        const orchestrator = new Orchestrator(jira, llm);
        const reporter = new ConsoleReporter();

        const { testPlan, generatedTests } = await orchestrator.generateOnly(issueKey);
        reporter.reportTestPlan(testPlan);
        reporter.reportGeneratedTests(generatedTests);

        console.log(`\n💾 Tests written to: generated-tests/${issueKey.toLowerCase()}/\n`);
    });

// ── List Issues ───────────────────────────────────────────
program
    .command('issues')
    .description('List Jira issues from the configured project')
    .option('-s, --status <status>', 'Filter by status')
    .option('-t, --type <type>', 'Filter by issue type (Story, Bug, Task)')
    .option('-n, --max <number>', 'Max results', '10')
    .action(async (opts) => {
        console.log(`\n📋 Jira Issues (mode: ${config.jira.mode})\n`);

        const jira = createJiraClient();
        let jql = `project = ${config.jira.projectKey}`;
        if (opts.status) jql += ` AND status = "${opts.status}"`;
        if (opts.type) jql += ` AND issuetype = "${opts.type}"`;
        jql += ' ORDER BY updated DESC';

        const result = await jira.searchIssues(jql, parseInt(opts.max));

        for (const issue of result.issues) {
            const statusIcon = issue.fields.status.category === 'done' ? '✅' : '🔵';
            const typeIcon = issue.fields.issuetype.name === 'Bug' ? '🐛' : '📖';
            console.log(
                `  ${typeIcon} ${issue.key.padEnd(8)} ${statusIcon} ${issue.fields.status.name.padEnd(14)} ${issue.fields.priority.name.padEnd(8)} ${issue.fields.summary}`
            );
        }
        console.log(`\nTotal: ${result.total} issues\n`);
    });

// ── Show Issue Detail ─────────────────────────────────────
program
    .command('show <issueKey>')
    .description('Show detailed info for a Jira issue')
    .action(async (issueKey: string) => {
        const jira = createJiraClient();
        const issue = await jira.getIssue(issueKey);
        const ac = await jira.getAcceptanceCriteria(issueKey);
        const comments = await jira.getIssueComments(issueKey);

        console.log(`\n${'═'.repeat(60)}`);
        console.log(`${issue.fields.issuetype.name === 'Bug' ? '🐛' : '📖'} ${issue.key}: ${issue.fields.summary}`);
        console.log(`${'═'.repeat(60)}`);
        console.log(`Type:     ${issue.fields.issuetype.name}`);
        console.log(`Status:   ${issue.fields.status.name}`);
        console.log(`Priority: ${issue.fields.priority.name}`);
        console.log(`Assignee: ${issue.fields.assignee?.displayName || 'Unassigned'}`);
        console.log(`Labels:   ${issue.fields.labels.join(', ') || 'None'}`);

        if (issue.fields.description) {
            console.log(`\n📝 Description:\n${issue.fields.description}`);
        }

        if (ac) {
            console.log(`\n✅ Acceptance Criteria:\n${ac}`);
        }

        if (comments.length > 0) {
            console.log(`\n💬 Comments (${comments.length}):`);
            for (const c of comments) {
                console.log(`  [${c.author.displayName}]: ${c.body.substring(0, 200)}`);
            }
        }
        console.log('');
    });

// ── Status ────────────────────────────────────────────────
program
    .command('status')
    .description('Show system status and configuration')
    .action(async () => {
        console.log(`\n🤖 AI QA Agent — System Status\n`);
        console.log(`Jira Mode:    ${config.jira.mode}`);
        console.log(`Jira Project: ${config.jira.projectKey}`);
        console.log(`LLM Provider: ${config.llm.provider}`);
        console.log(`Server Port:  ${config.server.port}`);
        console.log(`Log Level:    ${config.server.logLevel}`);

        const jira = createJiraClient();
        const jiraOk = await jira.testConnection();
        console.log(`\nJira Connection: ${jiraOk ? '✅ OK' : '❌ FAILED'}`);

        try {
            const llm = createLLMProvider();
            const llmOk = await llm.testConnection();
            console.log(`LLM Connection:  ${llmOk ? '✅ OK' : '❌ FAILED'}`);
        } catch (err: any) {
            console.log(`LLM Connection:  ❌ Not configured (${err.message})`);
        }
        console.log('');
    });

program.parse();
