import type { ILLMProvider } from '../llm/llm-provider.interface.js';
import type { IJiraClient } from '../jira/jira-client.interface.js';
import type { TestSuiteResult, TestAnalysis, FailureAnalysis } from '../testing/types.js';
import { PROMPTS } from './prompts.js';
import { logger } from '../utils/logger.js';

/**
 * TestAnalyzer — Analyzes test results, identifies root causes, and provides recommendations.
 */
export class TestAnalyzer {
    constructor(
        private llm: ILLMProvider,
        private jira: IJiraClient
    ) { }

    /**
     * Analyze test results and provide insights.
     */
    async analyzeResults(
        issueKey: string,
        testResults: TestSuiteResult
    ): Promise<TestAnalysis> {
        logger.info(`🔍 Analyzing test results for ${issueKey}...`);

        // If all tests passed, return a simple analysis
        if (testResults.failed === 0 && testResults.errors === 0) {
            return {
                issueKey,
                summary: `All ${testResults.totalTests} tests passed successfully.`,
                overallStatus: 'all_passed',
                failureAnalysis: [],
                riskAssessment: 'Low risk — all test scenarios passed.',
                recommendations: [
                    'Consider adding more edge case tests for additional coverage.',
                    'Review test scenarios for completeness against acceptance criteria.',
                ],
            };
        }

        // Get issue context for better analysis
        const issue = await this.jira.getIssue(issueKey);
        const issueData = `${issue.key}: ${issue.fields.summary}\n${issue.fields.description ?? ''}`;
        const resultsStr = JSON.stringify(testResults, null, 2);

        // Ask LLM to analyze the failures
        const prompt = PROMPTS.ANALYZER_USER(issueData, resultsStr);
        const analysis = await this.llm.generateJSON<{
            summary: string;
            overallStatus: string;
            failureAnalysis: FailureAnalysis[];
            riskAssessment: string;
            recommendations: string[];
        }>(prompt);

        const result: TestAnalysis = {
            issueKey,
            summary: analysis.summary,
            overallStatus: this.mapStatus(analysis.overallStatus, testResults),
            failureAnalysis: analysis.failureAnalysis || [],
            riskAssessment: analysis.riskAssessment || '',
            recommendations: analysis.recommendations || [],
        };

        logger.info(`🔍 Analysis complete: ${result.overallStatus}`);
        return result;
    }

    private mapStatus(
        rawStatus: string,
        results: TestSuiteResult
    ): TestAnalysis['overallStatus'] {
        if (results.passed === results.totalTests) return 'all_passed';
        if (results.failed === results.totalTests) return 'all_failed';
        if (results.errors > 0) return 'error';
        return 'some_failed';
    }
}
