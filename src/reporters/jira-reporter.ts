import type { IJiraClient } from '../jira/jira-client.interface.js';
import type { TestSuiteResult } from '../testing/types.js';
import { PROMPTS } from '../agent/prompts.js';
import { logger } from '../utils/logger.js';

/**
 * JiraReporter — Posts test results back to Jira as formatted comments.
 */
export class JiraReporter {
    constructor(private jira: IJiraClient) { }

    /**
     * Report test results to the Jira issue as a comment.
     */
    async reportResults(issueKey: string, results: TestSuiteResult): Promise<string> {
        logger.info(`📝 Reporting results to Jira issue ${issueKey}...`);

        // Build failure details
        const failedTests = results.results.filter((r) => r.status === 'failed' || r.status === 'error');
        let failureDetails = '';
        if (failedTests.length > 0) {
            failureDetails = failedTests
                .map(
                    (t) =>
                        `*${t.scenarioName}*\n- Status: ❌ ${t.status}\n- Error: ${t.errorMessage || 'Unknown'}\n- Duration: ${t.duration}ms`
                )
                .join('\n\n');
        }

        // Build recommendations
        const recommendations = this.buildRecommendations(results);

        // Generate the comment
        const comment = PROMPTS.JIRA_COMMENT_TEMPLATE({
            issueKey,
            summary: `${results.passed}/${results.totalTests} tests passed`,
            totalTests: results.totalTests,
            passed: results.passed,
            failed: results.failed,
            skipped: results.skipped,
            duration: results.duration,
            failureDetails,
            recommendations,
        });

        // Post to Jira
        await this.jira.addComment(issueKey, comment);
        logger.info(`📝 Results posted to ${issueKey}`);

        return comment;
    }

    private buildRecommendations(results: TestSuiteResult): string {
        const recs: string[] = [];

        if (results.failed === 0 && results.errors === 0) {
            recs.push('✅ All tests passed. Ready to move to Done.');
            recs.push('Consider adding regression tests for edge cases.');
        } else {
            if (results.failed > results.passed) {
                recs.push('⚠️ Majority of tests failed. Consider sending back to development.');
            }
            recs.push('Review failed tests and their error messages above.');
            recs.push('Fix the identified issues and re-run the QA workflow.');

            const errorTests = results.results.filter((r) => r.status === 'error');
            if (errorTests.length > 0) {
                recs.push('Some tests encountered runtime errors — check test environment setup.');
            }
        }

        return recs.map((r) => `- ${r}`).join('\n');
    }
}
