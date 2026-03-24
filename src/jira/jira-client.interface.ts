import type {
    JiraIssue,
    JiraComment,
    JiraTransition,
    JiraSearchResult,
    CreateJiraIssueInput,
    UpdateJiraIssueInput,
} from './types.js';

/**
 * IJiraClient — Contract for all Jira client implementations.
 *
 * Both `RealJiraClient` and `MockJiraClient` implement this interface,
 * allowing the system to swap between real and mock seamlessly.
 */
export interface IJiraClient {
    // ── Read Operations ──────────────────────────────────────────
    /** Fetch a single issue by key (e.g., "QA-42") */
    getIssue(key: string): Promise<JiraIssue>;

    /** Search issues with JQL */
    searchIssues(jql: string, maxResults?: number, startAt?: number): Promise<JiraSearchResult>;

    /** Get all comments on an issue */
    getIssueComments(key: string): Promise<JiraComment[]>;

    /** Get available transitions for an issue */
    getTransitions(key: string): Promise<JiraTransition[]>;

    /** Extract acceptance criteria from an issue */
    getAcceptanceCriteria(key: string): Promise<string | null>;

    // ── Write Operations ─────────────────────────────────────────
    /** Create a new issue */
    createIssue(input: CreateJiraIssueInput): Promise<JiraIssue>;

    /** Update an existing issue */
    updateIssue(key: string, input: UpdateJiraIssueInput): Promise<JiraIssue>;

    /** Add a comment to an issue */
    addComment(key: string, body: string): Promise<JiraComment>;

    /** Transition an issue to a new status */
    transitionIssue(key: string, transitionId: string): Promise<void>;

    /** Link two issues together */
    linkIssues(inwardKey: string, outwardKey: string, linkType: string): Promise<void>;

    // ── Utility ──────────────────────────────────────────────────
    /** Test the connection to Jira */
    testConnection(): Promise<boolean>;
}
