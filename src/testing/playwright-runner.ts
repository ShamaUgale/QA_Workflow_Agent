import { writeFile, mkdir, rm } from 'fs/promises';
import { join } from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import type { GeneratedTest, TestSuiteResult, TestRunResult } from './types.js';
import { logger } from '../utils/logger.js';

const execFileAsync = promisify(execFile);

/**
 * PlaywrightRunner — Writes generated tests to disk and runs them via Playwright CLI.
 */
export class PlaywrightRunner {
    private outputDir: string;

    constructor(outputDir?: string) {
        this.outputDir = outputDir || join(process.cwd(), 'generated-tests');
    }

    /**
     * Run generated tests for an issue.
     */
    async runTests(issueKey: string, tests: GeneratedTest[]): Promise<TestSuiteResult> {
        const runId = `run-${Date.now()}`;
        const testDir = join(this.outputDir, issueKey.toLowerCase());
        const startTime = Date.now();

        logger.info(`▶️ Running ${tests.length} tests for ${issueKey} (runId: ${runId})`);

        // 1. Write test files to disk
        await mkdir(testDir, { recursive: true });
        for (const test of tests) {
            const filePath = join(testDir, test.filename);
            await writeFile(filePath, test.code, 'utf-8');
            logger.debug(`  📄 Written: ${test.filename}`);
        }

        // 2. Try to run tests via Playwright CLI
        const results: TestRunResult[] = [];

        for (const test of tests) {
            const testStartTime = Date.now();
            try {
                const filePath = join(testDir, test.filename);
                await execFileAsync('npx', ['playwright', 'test', filePath, '--reporter=json'], {
                    cwd: process.cwd(),
                    timeout: 60000,
                });

                results.push({
                    testId: test.scenarioId,
                    scenarioName: test.scenarioName,
                    status: 'passed',
                    duration: Date.now() - testStartTime,
                });
            } catch (error: any) {
                // Parse error output for details
                results.push({
                    testId: test.scenarioId,
                    scenarioName: test.scenarioName,
                    status: 'failed',
                    duration: Date.now() - testStartTime,
                    errorMessage: error.stderr?.substring(0, 500) || error.message,
                    stackTrace: error.stdout?.substring(0, 1000),
                });
            }
        }

        const duration = Date.now() - startTime;
        const suiteResult: TestSuiteResult = {
            issueKey,
            runId,
            runAt: new Date().toISOString(),
            totalTests: results.length,
            passed: results.filter((r) => r.status === 'passed').length,
            failed: results.filter((r) => r.status === 'failed').length,
            skipped: results.filter((r) => r.status === 'skipped').length,
            errors: results.filter((r) => r.status === 'error').length,
            duration,
            results,
        };

        logger.info(
            `▶️ Tests complete: ${suiteResult.passed} passed, ${suiteResult.failed} failed (${duration}ms)`
        );
        return suiteResult;
    }

    /**
     * Clean up generated test files.
     */
    async cleanup(issueKey: string): Promise<void> {
        const testDir = join(this.outputDir, issueKey.toLowerCase());
        await rm(testDir, { recursive: true, force: true });
        logger.debug(`🧹 Cleaned up test files for ${issueKey}`);
    }
}
