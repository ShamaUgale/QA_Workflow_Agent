// ============================================
// Testing Domain Types
// ============================================

export interface TestScenario {
    id: string;
    name: string;
    description: string;
    type: 'ui' | 'api' | 'e2e' | 'unit';
    priority: 'critical' | 'high' | 'medium' | 'low';
    steps: TestStep[];
    expectedResult: string;
    acceptanceCriteriaRef?: string;
}

export interface TestStep {
    order: number;
    action: string;
    data?: string;
    expected?: string;
}

export interface TestPlan {
    issueKey: string;
    issueSummary: string;
    generatedAt: string;
    totalScenarios: number;
    scenarios: TestScenario[];
    riskAreas: string[];
    notes: string;
}

export interface GeneratedTest {
    scenarioId: string;
    scenarioName: string;
    testType: 'ui' | 'api' | 'e2e';
    code: string;
    filename: string;
}

export interface TestRunResult {
    testId: string;
    scenarioName: string;
    status: 'passed' | 'failed' | 'skipped' | 'error';
    duration: number; // ms
    errorMessage?: string;
    stackTrace?: string;
    screenshots?: string[];
}

export interface TestSuiteResult {
    issueKey: string;
    runId: string;
    runAt: string;
    totalTests: number;
    passed: number;
    failed: number;
    skipped: number;
    errors: number;
    duration: number;
    results: TestRunResult[];
}

export interface TestAnalysis {
    issueKey: string;
    summary: string;
    overallStatus: 'all_passed' | 'some_failed' | 'all_failed' | 'error';
    failureAnalysis: FailureAnalysis[];
    riskAssessment: string;
    recommendations: string[];
}

export interface FailureAnalysis {
    testName: string;
    errorMessage: string;
    rootCause: string;
    suggestedFix: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
}

export interface WorkflowResult {
    issueKey: string;
    status: 'success' | 'partial' | 'failed';
    testPlan: TestPlan;
    generatedTests: GeneratedTest[];
    testResults?: TestSuiteResult;
    analysis?: TestAnalysis;
    jiraComment?: string;
    duration: number;
}
