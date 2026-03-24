import type { ILLMProvider } from '../llm/llm-provider.interface.js';
import type { TestPlan, TestScenario, GeneratedTest } from '../testing/types.js';
import { PROMPTS } from './prompts.js';
import { logger } from '../utils/logger.js';

/**
 * TestGenerator — Takes a test plan and generates Playwright test code via LLM.
 */
export class TestGenerator {
    constructor(private llm: ILLMProvider) { }

    /**
     * Generate Playwright test code for all scenarios in a test plan.
     */
    async generateTests(testPlan: TestPlan): Promise<GeneratedTest[]> {
        logger.info(`⚙️ Generating tests for ${testPlan.issueKey} (${testPlan.totalScenarios} scenarios)...`);

        const generatedTests: GeneratedTest[] = [];

        for (const scenario of testPlan.scenarios) {
            try {
                const test = await this.generateSingleTest(scenario, testPlan);
                generatedTests.push(test);
                logger.info(`  ✅ Generated: ${test.filename}`);
            } catch (err) {
                logger.error(`  ❌ Failed to generate test for ${scenario.id}: ${err}`);
            }
        }

        logger.info(`⚙️ Generated ${generatedTests.length}/${testPlan.totalScenarios} tests`);
        return generatedTests;
    }

    private async generateSingleTest(
        scenario: TestScenario,
        testPlan: TestPlan
    ): Promise<GeneratedTest> {
        const scenarioStr = JSON.stringify(scenario, null, 2);
        const context = `Issue: ${testPlan.issueKey} — ${testPlan.issueSummary}`;

        let code: string;

        if (scenario.type === 'api') {
            const response = await this.llm.chat(
                [
                    { role: 'system', content: PROMPTS.TEST_GENERATOR_SYSTEM },
                    { role: 'user', content: PROMPTS.API_TEST_GENERATOR_USER(scenarioStr, context) },
                ],
                { temperature: 0.3 }
            );
            code = this.cleanGeneratedCode(response.content);
        } else {
            const response = await this.llm.chat(
                [
                    { role: 'system', content: PROMPTS.TEST_GENERATOR_SYSTEM },
                    { role: 'user', content: PROMPTS.TEST_GENERATOR_USER(scenarioStr, context) },
                ],
                { temperature: 0.3 }
            );
            code = this.cleanGeneratedCode(response.content);
        }

        const filename = this.generateFilename(testPlan.issueKey, scenario);

        return {
            scenarioId: scenario.id,
            scenarioName: scenario.name,
            testType: scenario.type === 'unit' ? 'e2e' : scenario.type,
            code,
            filename,
        };
    }

    private cleanGeneratedCode(raw: string): string {
        let code = raw.trim();

        // Remove markdown code blocks if present
        if (code.startsWith('```')) {
            code = code.replace(/^```(?:typescript|ts|javascript|js)?\n?/, '');
            code = code.replace(/\n?```$/, '');
        }

        return code.trim();
    }

    private generateFilename(issueKey: string, scenario: TestScenario): string {
        const safeName = scenario.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')
            .substring(0, 60);

        const prefix = issueKey.toLowerCase().replace('-', '_');
        return `${prefix}_${scenario.id.toLowerCase()}_${safeName}.spec.ts`;
    }
}
