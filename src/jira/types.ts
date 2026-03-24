// ============================================
// Jira Domain Types
// ============================================

export interface JiraUser {
    accountId: string;
    displayName: string;
    emailAddress: string;
    avatarUrl?: string;
}

export interface JiraIssueType {
    id: string;
    name: string; // "Story" | "Bug" | "Task" | "Sub-task" | "Epic"
    description?: string;
}

export interface JiraPriority {
    id: string;
    name: string; // "Highest" | "High" | "Medium" | "Low" | "Lowest"
}

export interface JiraStatus {
    id: string;
    name: string; // "To Do" | "In Progress" | "In Review" | "Done"
    category: 'new' | 'indeterminate' | 'done';
}

export interface JiraSprint {
    id: number;
    name: string;
    state: 'active' | 'closed' | 'future';
}

export interface JiraIssue {
    key: string;
    id: string;
    self: string;
    fields: {
        summary: string;
        description: string | null;
        issuetype: JiraIssueType;
        status: JiraStatus;
        priority: JiraPriority;
        assignee: JiraUser | null;
        reporter: JiraUser | null;
        labels: string[];
        created: string;
        updated: string;
        // Acceptance criteria (stored in description or custom field)
        acceptanceCriteria?: string;
        // Story points
        storyPoints?: number;
        // Sprint info
        sprint?: JiraSprint;
        // Parent for sub-tasks
        parent?: { key: string; fields: { summary: string } };
        // Subtasks
        subtasks?: Array<{ key: string; fields: { summary: string; status: JiraStatus } }>;
        // Linked issues
        issuelinks?: JiraIssueLink[];
        // Attachments
        attachment?: JiraAttachment[];
        // Comments
        comment?: {
            total: number;
            comments: JiraComment[];
        };
    };
}

export interface JiraComment {
    id: string;
    author: JiraUser;
    body: string;
    created: string;
    updated: string;
}

export interface JiraIssueLink {
    id: string;
    type: {
        name: string;
        inward: string;
        outward: string;
    };
    inwardIssue?: { key: string; fields: { summary: string; status: JiraStatus } };
    outwardIssue?: { key: string; fields: { summary: string; status: JiraStatus } };
}

export interface JiraAttachment {
    id: string;
    filename: string;
    mimeType: string;
    size: number;
    content: string; // URL
}

export interface JiraTransition {
    id: string;
    name: string;
    to: JiraStatus;
}

export interface JiraSearchResult {
    startAt: number;
    maxResults: number;
    total: number;
    issues: JiraIssue[];
}

export interface CreateJiraIssueInput {
    projectKey: string;
    summary: string;
    description: string;
    issueType: string;
    priority?: string;
    assigneeId?: string;
    labels?: string[];
    parentKey?: string;
    acceptanceCriteria?: string;
}

export interface UpdateJiraIssueInput {
    summary?: string;
    description?: string;
    priority?: string;
    assigneeId?: string;
    labels?: string[];
    status?: string;
    acceptanceCriteria?: string;
}

export interface TestResultForJira {
    issueKey: string;
    testName: string;
    status: 'passed' | 'failed' | 'skipped' | 'error';
    duration: number;
    errorMessage?: string;
    stackTrace?: string;
    screenshots?: string[];
}
