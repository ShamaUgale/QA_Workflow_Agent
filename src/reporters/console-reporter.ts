import type { TestPlan, GeneratedTest, TestSuiteResult, TestAnalysis } from '../testing/types.js';

/**
 * ConsoleReporter — Pretty-prints workflow results to the console.
 */
export class ConsoleReporter {
    reportTestPlan(plan: TestPlan): void {
        console.log(`\n${'─'.repeat(50)}`);
        console.log(`📋 TEST PLAN: ${plan.issueKey} — ${plan.issueSummary}`);
        console.log(`${'─'.repeat(50)}`);
        console.log(`Total Scenarios: ${plan.totalScenarios}`);
        console.log('');

        for (const scenario of plan.scenarios) {
            const icon =
                scenario.priority === 'critical'
                    ? '🔴'
                    : scenario.priority === 'high'
                        ? '🟠'
                        : scenario.priority === 'medium'
                            ? '🟡'
                            : '🟢';
            console.log(`  ${icon} ${scenario.id}: ${scenario.name} [${scenario.type}]`);
            console.log(`     ${scenario.description}`);
            if (scenario.steps.length > 0) {
                console.log(`     Steps: ${scenario.steps.length}`);
            }
        }

        if (plan.riskAreas.length > 0) {
            console.log(`\n  ⚠️ Risk Areas:`);
            for (const risk of plan.riskAreas) {
                console.log(`     - ${risk}`);
            }
        }

        if (plan.notes) {
            console.log(`\n  📝 Notes: ${plan.notes}`);
        }
        console.log('');
    }

    reportGeneratedTests(tests: GeneratedTest[]): void {
        console.log(`\n${'─'.repeat(50)}`);
        console.log(`⚙️  GENERATED TESTS: ${tests.length} files`);
        console.log(`${'─'.repeat(50)}`);
        for (const test of tests) {
            const typeIcon = test.testType === 'api' ? '🔌' : test.testType === 'e2e' ? '🌐' : '🖥️';
            console.log(`  ${typeIcon} ${test.filename}`);
            console.log(`     Scenario: ${test.scenarioName}`);
            console.log(`     Lines: ${test.code.split('\n').length}`);
        }
        console.log('');
    }

    reportTestResults(results: TestSuiteResult): void {
        console.log(`\n${'─'.repeat(50)}`);
        console.log(`▶️  TEST RESULTS: ${results.issueKey}`);
        console.log(`${'─'.repeat(50)}`);
        console.log(
            `  Total: ${results.totalTests} | ✅ ${results.passed} | ❌ ${results.failed} | ⏭️ ${results.skipped} | 💥 ${results.errors}`
        );
        console.log(`  Duration: ${results.duration}ms`);
        console.log('');

        for (const result of results.results) {
            const icon = result.status === 'passed' ? '✅' : result.status === 'failed' ? '❌' : '⚠️';
            console.log(`  ${icon} ${result.scenarioName} (${result.duration}ms)`);
            if (result.errorMessage) {
                console.log(`     Error: ${result.errorMessage.substring(0, 120)}`);
            }
        }
        console.log('');
    }

    reportAnalysis(analysis: TestAnalysis): void {
        console.log(`\n${'─'.repeat(50)}`);
        console.log(`🔍 ANALYSIS: ${analysis.issueKey}`);
        console.log(`${'─'.repeat(50)}`);
        console.log(`  Status: ${analysis.overallStatus}`);
        console.log(`  Summary: ${analysis.summary}`);

        if (analysis.failureAnalysis.length > 0) {
            console.log('\n  Failure Analysis:');
            for (const fa of analysis.failureAnalysis) {
                console.log(`    ❌ ${fa.testName} [${fa.severity}]`);
                console.log(`       Root Cause: ${fa.rootCause}`);
                console.log(`       Fix: ${fa.suggestedFix}`);
            }
        }

        if (analysis.recommendations.length > 0) {
            console.log('\n  Recommendations:');
            for (const rec of analysis.recommendations) {
                console.log(`    💡 ${rec}`);
            }
        }
        console.log('');
    }
}
