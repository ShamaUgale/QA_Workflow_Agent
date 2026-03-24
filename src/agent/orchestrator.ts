import type { IJiraClient } from '../jira/jira-client.interface.js';
import type { ILLMProvider } from '../llm/llm-provider.interface.js';
import { TestPlanner } from './test-planner.js';
import { TestGenerator } from './test-generator.js';
import { TestAnalyzer } from './test-analyzer.js';
import { PlaywrightRunner } from '../testing/playwright-runner.js';
import { JiraReporter } from '../reporters/jira-reporter.js';
import { ConsoleReporter } from '../reporters/console-reporter.js';
import type { WorkflowResult, TestPlan, GeneratedTest, TestSuiteResult } from '../testing/types.js';
import { logger } from '../utils/logger.js';

export type WorkflowStep = 'plan' | 'generate' | 'run' | 'analyze' | 'report';

export interface OrchestratorOptions {
    steps?: WorkflowStep[];
    skipRun?: boolean;
    skipAnalysis?: boolean;
    skipReport?: boolean;
}

/**
 * Orchestrator — Coordinates the full QA workflow:
 * Jira → Plan → Generate → Run → Analyze → Report
 */
export class Orchestrator {
    private planner: TestPlanner;
    private generator: TestGenerator;
    private analyzer: TestAnalyzer;
    private runner: PlaywrightRunner;
    private jiraReporter: JiraReporter;
    private consoleReporter: ConsoleReporter;

    constructor(
        private jira: IJiraClient,
        private llm: ILLMProvider
    ) {
        this.planner = new TestPlanner(llm, jira);
        this.generator = new TestGenerator(llm);
        this.analyzer = new TestAnalyzer(llm, jira);
        this.runner = new PlaywrightRunner();
        this.jiraReporter = new JiraReporter(jira);
        this.consoleReporter = new ConsoleReporter();
    }

    /**
     * Run the full QA workflow for a Jira issue.
     */
    async runWorkflow(issueKey: string, options?: OrchestratorOptions): Promise<WorkflowResult> {
        const startTime = Date.now();
        logger.info(`\n${'═'.repeat(60)}`);
        logger.info(`🚀 Starting QA Workflow for ${issueKey}`);
        logger.info(`${'═'.repeat(60)}\n`);

        let testPlan: TestPlan;
        let generatedTests: GeneratedTest[] = [];
        let testResults: TestSuiteResult | undefined;
        let jiraComment: string | undefined;

        try {
            // ── Step 1: Plan Tests ──────────────────────────────────
            logger.info('📋 Step 1/5: Planning Tests...');
            testPlan = await this.planner.planTests(issueKey);
            this.consoleReporter.reportTestPlan(testPlan);

            // ── Step 2: Generate Tests ──────────────────────────────
            logger.info('\n⚙️  Step 2/5: Generating Test Code...');
            generatedTests = await this.generator.generateTests(testPlan);
            this.consoleReporter.reportGeneratedTests(generatedTests);

            // ── Step 3: Run Tests ───────────────────────────────────
            if (!options?.skipRun) {
                logger.info('\n▶️  Step 3/5: Running Tests...');
                testResults = await this.runner.runTests(issueKey, generatedTests);
                this.consoleReporter.reportTestResults(testResults);
            } else {
                logger.info('\n⏭️  Step 3/5: Skipped (--skip-run)');
            }

            // ── Step 4: Analyze Results ─────────────────────────────
            if (testResults && !options?.skipAnalysis) {
                logger.info('\n🔍 Step 4/5: Analyzing Results...');
                const analysis = await this.analyzer.analyzeResults(issueKey, testResults);
                this.consoleReporter.reportAnalysis(analysis);
            } else {
                logger.info('\n⏭️  Step 4/5: Skipped');
            }

            // ── Step 5: Report to Jira ──────────────────────────────
            if (testResults && !options?.skipReport) {
                logger.info('\n📝 Step 5/5: Reporting to Jira...');
                jiraComment = await this.jiraReporter.reportResults(issueKey, testResults);
            } else {
                logger.info('\n⏭️  Step 5/5: Skipped');
            }

            const duration = Date.now() - startTime;
            logger.info(`\n${'═'.repeat(60)}`);
            logger.info(`✅ Workflow completed in ${duration}ms`);
            logger.info(`${'═'.repeat(60)}\n`);

            return {
                issueKey,
                status: 'success',
                testPlan,
                generatedTests,
                testResults,
                jiraComment,
                duration,
            };
        } catch (error) {
            const duration = Date.now() - startTime;
            logger.error(`\n❌ Workflow failed for ${issueKey}: ${error}`);

            return {
                issueKey,
                status: 'failed',
                testPlan: testPlan!,
                generatedTests,
                testResults,
                jiraComment,
                duration,
            };
        }
    }

    /**
     * Plan tests only (no generation/run).
     */
    async planOnly(issueKey: string): Promise<TestPlan> {
        return this.planner.planTests(issueKey);
    }

    /**
     * Generate tests for a given issue (plan + generate, no run).
     */
    async generateOnly(issueKey: string): Promise<{ testPlan: TestPlan; generatedTests: GeneratedTest[] }> {
        const testPlan = await this.planner.planTests(issueKey);
        const generatedTests = await this.generator.generateTests(testPlan);
        return { testPlan, generatedTests };
    }
}
