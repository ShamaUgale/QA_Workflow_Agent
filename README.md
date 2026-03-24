<![CDATA[# 🤖 AI QA Workflow Agents

> **A Modern Approach to Smarter Testing** — An AI-powered QA Agent that reads your Jira stories, uses LLMs to plan & generate Playwright tests, runs them, analyzes failures, and reports results back to Jira. Fully configurable with a **mock/real Jira toggle** so you can demo, develop, and test without any external dependencies.

---

## 🎯 What This Repo Does

This project is an **end-to-end AI QA Agent** that automates the entire quality assurance workflow. Instead of manually reading Jira tickets, writing test cases, coding tests, and reporting results — this agent does it all using AI.

### The Pipeline

```
┌─────────────────┐     ┌─────────────┐     ┌──────────────────┐     ┌───────────────┐     ┌─────────────┐
│   📋 Jira       │ ──▸ │  🧠 LLM     │ ──▸ │  🤖 AI QA Agent  │ ──▸ │  🎭 Playwright │ ──▸ │  📊 Results  │
│   (Mock / Real) │     │  (GPT/Claude │     │  Plans & designs │     │  Executes     │     │  Back to    │
│   User Stories   │     │   /Ollama)   │     │  test scenarios  │     │  tests        │     │  Jira       │
│   Bug Reports   │     │  Understands │     │  Generates code  │     │  API + UI     │     │  Dashboard  │
│   Acceptance     │     │  requirements│     │  Analyzes fails  │     │  E2E tests    │     │  Console    │
│   Criteria      │     │              │     │                  │     │               │     │             │
└─────────────────┘     └─────────────┘     └──────────────────┘     └───────────────┘     └─────────────┘
```

### What Happens When You Run It

1. **Reads** a Jira issue (user story, bug report, or task)
2. **Extracts** acceptance criteria, description, comments, and metadata
3. **Plans** test scenarios using an LLM — covering positive, negative, edge cases, and security
4. **Generates** runnable Playwright test code (TypeScript) for each scenario
5. **Executes** the tests via Playwright
6. **Analyzes** failures — identifies root causes and suggests fixes
7. **Reports** results back to Jira as a formatted comment with pass/fail summary

---

## 💡 Value It Adds

### For QA Engineers
| Without This Agent | With This Agent |
|---|---|
| Manually read Jira tickets | Agent reads & understands tickets automatically |
| Spend hours writing test cases | Test plans generated in seconds |
| Hand-code Playwright tests | AI generates runnable test code |
| Manually analyze failures | AI identifies root causes & suggests fixes |
| Copy-paste results to Jira | Results auto-posted to Jira |
| Repeat for every sprint | Pipeline runs on any issue, any time |

### For Engineering Teams
- **⏱️ 10x Faster Test Planning** — AI generates comprehensive test plans from Jira stories in seconds
- **🎯 Better Coverage** — AI catches edge cases and security scenarios humans often miss
- **🔄 Consistent Quality** — Every story gets the same rigorous test treatment
- **📊 Full Traceability** — Test plans, code, and results linked back to Jira issues
- **🧪 Instant Prototyping** — Generate test code scaffolds to jumpstart manual test writing
- **💰 Cost Reduction** — Automate repetitive QA work, free engineers for exploratory testing

### For Demos & Workshops
- **Zero External Dependencies** — Mock mode runs entirely locally with realistic data
- **Live Architecture Demo** — Show the full AI QA pipeline without needing Jira or LLM API keys
- **Teaching Tool** — Understand how AI agents, tool interfaces, and factory patterns work

---

## 📦 What's Included

```
QA_Workflow_Agents/
│
├── src/
│   ├── config/              # Zod-validated configuration from .env
│   │
│   ├── jira/                # 🔌 Jira Integration Layer
│   │   ├── types.ts              # Jira domain types (issues, comments, transitions)
│   │   ├── jira-client.interface.ts  # IJiraClient contract
│   │   ├── mock-jira-client.ts   # In-memory mock (7 realistic issues)
│   │   ├── real-jira-client.ts   # Jira Cloud REST API v3 client
│   │   ├── jira-client-factory.ts # Factory: switch mock/real via env var
│   │   └── mock-data.ts         # Rich seed data (stories, bugs, AC, comments)
│   │
│   ├── llm/                 # 🧠 LLM Provider Layer
│   │   ├── llm-provider.interface.ts # ILLMProvider contract
│   │   ├── openai-provider.ts    # OpenAI GPT-4o implementation
│   │   ├── anthropic-provider.ts # Anthropic Claude implementation
│   │   ├── ollama-provider.ts    # Local Ollama implementation
│   │   └── llm-factory.ts       # Factory: switch provider via env var
│   │
│   ├── agent/               # 🤖 AI QA Agent Core
│   │   ├── orchestrator.ts      # Main workflow coordinator
│   │   ├── test-planner.ts      # Jira → LLM → structured test plan
│   │   ├── test-generator.ts    # Test plan → LLM → Playwright code
│   │   ├── test-analyzer.ts     # Results → LLM → failure analysis
│   │   └── prompts.ts          # All LLM prompt templates
│   │
│   ├── testing/             # 🎭 Test Execution
│   │   ├── playwright-runner.ts  # Writes & runs generated tests
│   │   └── types.ts             # TestPlan, TestSuite, TestResult types
│   │
│   ├── reporters/           # 📊 Output & Reporting
│   │   ├── jira-reporter.ts     # Posts results back to Jira
│   │   ├── console-reporter.ts  # Pretty terminal output
│   │   └── notification-stub.ts # Slack/Email placeholder
│   │
│   ├── server/              # 🌐 Express API Server
│   │   └── app.ts              # REST API (6 endpoints)
│   │
│   ├── utils/               # 🛠️ Utilities
│   │   └── logger.ts           # Winston logger
│   │
│   ├── index.ts             # Server entry point
│   └── cli.ts               # CLI entry point
│
├── public/
│   └── index.html           # 🖥️ Web Dashboard (dark theme, responsive)
│
├── tests/
│   └── jira/                # ✅ 22 unit tests
│       ├── mock-jira-client.test.ts
│       └── jira-client-factory.test.ts
│
├── .env.example             # Config template
├── .env                     # Your local config (defaults to mock mode)
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

---

## 🚀 Use Cases

### 1. Sprint QA Automation
```
Product Owner creates Jira story → Agent reads it → Plans tests →
Generates code → Runs tests → Posts results back to Jira
```
Your QA team reviews AI-generated test plans instead of writing from scratch.

### 2. Bug Verification
```
Developer fixes bug QA-4 → Agent reads the bug report →
Generates regression tests → Verifies the fix → Updates Jira
```
Auto-verify bug fixes with targeted test generation.

### 3. Test Gap Analysis
```
Agent reads all "Ready for QA" stories → Plans tests for each →
Identifies uncovered acceptance criteria → Reports gaps
```
Find blind spots in your test coverage before releases.

### 4. Workshop & Demo
```
Set JIRA_MODE=mock → Start server → Open dashboard →
Show full AI pipeline with realistic data → No accounts needed
```
Perfect for Agentic AI / QA automation workshops and client demos.

### 5. Test Code Scaffolding
```
Agent generates Playwright tests from Jira stories →
QA engineers review & refine generated code → Push to repo
```
Use AI as a starting point, humans as the quality gate.

---

## 🔧 Setup & Installation

### Prerequisites
- **Node.js** 18+ (recommended: 20+)
- **npm** 9+
- For real Jira: A Jira Cloud account with API token
- For LLM features: An API key (OpenAI, Anthropic) or local Ollama

### Step 1: Clone & Install

```bash
cd /Users/shama.ugale/Documents/Code/AI_playground/QA_Workflow_Agents
npm install
```

### Step 2: Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your settings:

```env
# ─── Jira Configuration ───────────────────────
JIRA_MODE=mock                         # "mock" or "real"
# For real Jira, fill these in:
JIRA_BASE_URL=https://your-domain.atlassian.net
JIRA_EMAIL=your-email@company.com
JIRA_API_TOKEN=your-api-token          # Generate at: https://id.atlassian.com/manage-profile/security/api-tokens
JIRA_PROJECT_KEY=QA

# ─── LLM Configuration ────────────────────────
LLM_PROVIDER=openai                    # "openai" | "anthropic" | "ollama"
OPENAI_API_KEY=sk-xxx                  # For OpenAI
ANTHROPIC_API_KEY=sk-ant-xxx           # For Anthropic
OLLAMA_BASE_URL=http://localhost:11434  # For local Ollama
OLLAMA_MODEL=llama3

# ─── Server ───────────────────────────────────
PORT=3000
LOG_LEVEL=info
```

### Step 3: Verify Setup

```bash
npx tsx src/cli.ts status
```

Expected output:
```
🤖 AI QA Agent — System Status

Jira Mode:    mock
Jira Project: QA
LLM Provider: openai
Server Port:  3000

Jira Connection: ✅ OK
LLM Connection:  ✅ OK (or ❌ if no API key)
```

---

## 🏃 How to Run

### Option A: Web Dashboard (Recommended for Demos)

```bash
npm run dev
```

Open **http://localhost:3000** — you'll see:
- **Sidebar** with all Jira issues (mock or real)
- **Detail view** with description, acceptance criteria, comments
- **Action buttons**: Plan Tests, Generate Tests, Run Full Workflow

### Option B: CLI (For Scripting & CI/CD)

```bash
# List all issues from the configured project
npx tsx src/cli.ts issues

# Show full detail for a specific issue
npx tsx src/cli.ts show QA-1

# Generate a test plan (requires LLM)
npx tsx src/cli.ts plan QA-1

# Generate Playwright test code (requires LLM)
npx tsx src/cli.ts generate QA-1

# Run the full workflow: Plan → Generate → Run → Analyze → Report
npx tsx src/cli.ts run QA-1

# Run workflow but skip test execution
npx tsx src/cli.ts run QA-1 --skip-run
```

### Option C: REST API (For Integration)

```bash
# Start the server
npm run dev

# System status
curl http://localhost:3000/api/status

# List Jira issues
curl http://localhost:3000/api/jira/issues

# Get issue detail
curl http://localhost:3000/api/jira/issues/QA-1

# Run full workflow
curl -X POST http://localhost:3000/api/workflow/run \
  -H "Content-Type: application/json" \
  -d '{"issueKey": "QA-1"}'

# Plan only
curl -X POST http://localhost:3000/api/workflow/plan \
  -H "Content-Type: application/json" \
  -d '{"issueKey": "QA-1"}'

# Generate tests only
curl -X POST http://localhost:3000/api/workflow/generate \
  -H "Content-Type: application/json" \
  -d '{"issueKey": "QA-1"}'
```

---

## 🔀 Mock vs Real Jira — How the Toggle Works

The entire Jira layer is built on an **interface contract** (`IJiraClient`). A **factory function** reads the `JIRA_MODE` env var and returns the appropriate implementation:

```
JIRA_MODE=mock  →  MockJiraClient  (in-memory, 7 pre-seeded issues, no network calls)
JIRA_MODE=real  →  RealJiraClient  (Jira Cloud REST API v3, real data)
```

### Mock Mode (Default)
- **Zero configuration needed** — works out of the box
- 7 realistic issues: login flow, shopping cart, profile editing, security bugs, API endpoints, dashboard analytics
- Full CRUD: create issues, add comments, transition statuses
- JQL search simulation (filter by project, type, status, label, text)
- Perfect for demos, development, and testing

### Real Mode
Just change one line in `.env`:
```env
JIRA_MODE=real
```
And provide your Jira credentials. The entire application seamlessly switches to your real Jira Cloud instance. Same API, same dashboard, same CLI — real data.

---

## 🧪 Running Tests

```bash
# Run all unit tests (22 tests)
npm test

# Watch mode
npm run test:watch
```

Test coverage includes:
- MockJiraClient: CRUD operations, JQL search, comments, transitions
- JiraClientFactory: correct client creation based on config
- End-to-end mock flow: connection → search → detail → modify → verify

---

## 🗺️ Architecture Overview

```
┌──────────────────────────────────────────────────────────────────┐
│                        Access Layer                              │
│    ┌──────────┐    ┌───────────────┐    ┌────────────────────┐  │
│    │ Web      │    │ CLI           │    │ REST API           │  │
│    │ Dashboard│    │ (commander)   │    │ (express)          │  │
│    └────┬─────┘    └───────┬───────┘    └─────────┬──────────┘  │
│         └──────────────────┼──────────────────────┘              │
│                            ▼                                     │
│    ┌───────────────────────────────────────────────────────┐     │
│    │              Orchestrator                             │     │
│    │    Coordinates: Plan → Generate → Run → Analyze       │     │
│    └───┬───────────┬────────────────┬──────────────┬───────┘     │
│        ▼           ▼                ▼              ▼             │
│  ┌──────────┐ ┌──────────┐  ┌────────────┐ ┌────────────┐      │
│  │  Test    │ │  Test    │  │ Playwright │ │  Test      │      │
│  │  Planner │ │ Generator│  │  Runner    │ │  Analyzer  │      │
│  └────┬─────┘ └────┬─────┘  └────────────┘ └─────┬──────┘      │
│       │             │                              │             │
│       ▼             ▼                              ▼             │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │              LLM Provider Layer                         │     │
│  │     OpenAI  │  Anthropic  │  Ollama (local)             │     │
│  └─────────────────────────────────────────────────────────┘     │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │              Jira Layer (Mock / Real)                    │     │
│  │     IJiraClient interface                               │     │
│  │     ├── MockJiraClient (in-memory)                      │     │
│  │     └── RealJiraClient (Jira Cloud REST API v3)         │     │
│  └─────────────────────────────────────────────────────────┘     │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │              Reporters                                  │     │
│  │     Jira  │  Console  │  Slack/Email (stub)             │     │
│  └─────────────────────────────────────────────────────────┘     │
└──────────────────────────────────────────────────────────────────┘
```

---

## 🗓️ Roadmap (Future Enhancements)

| Feature | Status |
|---------|--------|
| Jira Integration (mock + real) | ✅ Complete |
| LLM Layer (OpenAI/Claude/Ollama) | ✅ Complete |
| AI Test Planner & Generator | ✅ Complete |
| Playwright Test Runner | ✅ Complete |
| Failure Analyzer | ✅ Complete |
| Web Dashboard | ✅ Complete |
| CLI | ✅ Complete |
| REST API | ✅ Complete |
| Slack/Email Notifications | 🔲 Stubbed |
| TestRail Integration | 🔲 Planned |
| CI/CD (GitHub Actions) | 🔲 Planned |
| MCP Server Integration | 🔲 Planned |
| Vector DB (RAG for context) | 🔲 Planned |
| LangChain Agent Chains | 🔲 Planned |

---

## 📝 License

MIT

---

<p align="center">
  Built with ❤️ for smarter QA
</p>
]]>
