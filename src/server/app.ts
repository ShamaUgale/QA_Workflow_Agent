import express from 'express';
import cors from 'cors';
import { createJiraClient } from '../jira/jira-client-factory.js';
import { createLLMProvider } from '../llm/llm-factory.js';
import { Orchestrator } from '../agent/orchestrator.js';
import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export function createApp() {
    const app = express();
    app.use(cors());
    app.use(express.json());

    // Serve static dashboard
    app.use(express.static(join(__dirname, '../../public')));

    // Initialize services
    const jira = createJiraClient();
    let llm: ReturnType<typeof createLLMProvider> | null = null;
    let orchestrator: Orchestrator | null = null;

    try {
        llm = createLLMProvider();
        orchestrator = new Orchestrator(jira, llm);
    } catch (err) {
        logger.warn(`LLM provider not configured: ${err}. Workflow endpoints will be limited.`);
    }

    // ── Status Endpoint ───────────────────────────────────────
    app.get('/api/status', async (_req, res) => {
        const jiraOk = await jira.testConnection();
        let llmOk = false;
        try {
            if (llm) llmOk = await llm.testConnection();
        } catch { /* ignore */ }

        res.json({
            status: 'running',
            timestamp: new Date().toISOString(),
            config: {
                jiraMode: config.jira.mode,
                jiraProject: config.jira.projectKey,
                llmProvider: config.llm.provider,
            },
            health: {
                jira: jiraOk ? 'connected' : 'disconnected',
                llm: llmOk ? 'connected' : 'disconnected',
            },
        });
    });

    // ── Jira Endpoints ────────────────────────────────────────
    app.get('/api/jira/issues', async (req, res) => {
        try {
            const jql = (req.query.jql as string) || `project = ${config.jira.projectKey} ORDER BY updated DESC`;
            const maxResults = parseInt(req.query.maxResults as string) || 20;
            const result = await jira.searchIssues(jql, maxResults);
            res.json(result);
        } catch (err: any) {
            res.status(500).json({ error: err.message });
        }
    });

    app.get('/api/jira/issues/:key', async (req, res) => {
        try {
            const issue = await jira.getIssue(req.params.key);
            const ac = await jira.getAcceptanceCriteria(req.params.key);
            const comments = await jira.getIssueComments(req.params.key);
            res.json({ ...issue, acceptanceCriteria: ac, comments });
        } catch (err: any) {
            res.status(err.message.includes('not found') ? 404 : 500).json({ error: err.message });
        }
    });

    app.get('/api/jira/issues/:key/comments', async (req, res) => {
        try {
            const comments = await jira.getIssueComments(req.params.key);
            res.json({ comments });
        } catch (err: any) {
            res.status(500).json({ error: err.message });
        }
    });

    // ── Workflow Endpoints ────────────────────────────────────
    app.post('/api/workflow/run', async (req, res) => {
        if (!orchestrator) {
            return res.status(503).json({ error: 'LLM provider not configured. Set LLM_PROVIDER and API keys.' });
        }

        const { issueKey, options } = req.body;
        if (!issueKey) {
            return res.status(400).json({ error: 'issueKey is required' });
        }

        try {
            logger.info(`API: Running workflow for ${issueKey}`);
            const result = await orchestrator.runWorkflow(issueKey, options);
            res.json(result);
        } catch (err: any) {
            logger.error(`API: Workflow failed: ${err.message}`);
            res.status(500).json({ error: err.message });
        }
    });

    app.post('/api/workflow/plan', async (req, res) => {
        if (!orchestrator) {
            return res.status(503).json({ error: 'LLM provider not configured.' });
        }

        const { issueKey } = req.body;
        if (!issueKey) {
            return res.status(400).json({ error: 'issueKey is required' });
        }

        try {
            const plan = await orchestrator.planOnly(issueKey);
            res.json(plan);
        } catch (err: any) {
            res.status(500).json({ error: err.message });
        }
    });

    app.post('/api/workflow/generate', async (req, res) => {
        if (!orchestrator) {
            return res.status(503).json({ error: 'LLM provider not configured.' });
        }

        const { issueKey } = req.body;
        if (!issueKey) {
            return res.status(400).json({ error: 'issueKey is required' });
        }

        try {
            const result = await orchestrator.generateOnly(issueKey);
            res.json(result);
        } catch (err: any) {
            res.status(500).json({ error: err.message });
        }
    });

    return app;
}
