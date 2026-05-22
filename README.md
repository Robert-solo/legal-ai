# Legal AI Debate System

A multi-agent legal reasoning and negotiation platform powered by large language models. Six specialized AI agents simulate a full adversarial legal proceeding — from opening arguments through judgment — with real-time streaming output and a switchable LLM backend.

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Quick Start](#quick-start)
- [Project Structure](#project-structure)
- [Configuration](#configuration)
- [LLM Providers](#llm-providers)
- [API Reference](#api-reference)
- [Frontend Pages](#frontend-pages)
- [Debate Workflow](#debate-workflow)
- [Development Guide](#development-guide)
- [Deployment](#deployment)

---

## Overview

| | |
|---|---|
| **Frontend** | Next.js 14 · TypeScript · Tailwind CSS · shadcn/ui · React Flow · Framer Motion |
| **Backend** | FastAPI · Python 3.12 · Pydantic v2 |
| **LLM Layer** | Mock (built-in) · OpenAI · Anthropic Claude · Qwen/DashScope · OpenAI-compatible custom endpoints |
| **Streaming** | Server-Sent Events (SSE) via `POST /api/debate/stream` |

The system is designed as a **research and product demo platform**. The first MVP ships with high-quality mock legal arguments. Switching to a real LLM requires only a UI toggle — no code changes.

---

## Architecture

```
Browser (Next.js :3001)
    │
    │  REST + SSE
    ▼
FastAPI (:8001)
    │
    ├── Config Manager  ← runtime provider switching
    │
    ├── Debate Orchestrator
    │     ├── Round 1 OPENING      [Plaintiff · Defendant · Legal Research]
    │     ├── Round 2 EVIDENCE     [Evidence Analyst · Plaintiff · Defendant]
    │     ├── Round 3 CROSS_EXAM   [Plaintiff · Defendant · Judge]
    │     ├── Round 4 ARGUMENTS    [Plaintiff · Defendant · Legal Research]
    │     ├── Round 5 NEGOTIATION  [Mediator · Plaintiff · Defendant]
    │     └── Round 6 JUDGMENT     [Judge · Evidence Analyst]
    │
    └── LLM Service
          ├── Mock     (no key needed)
          ├── OpenAI   (gpt-4o / gpt-4o-mini / …)
          ├── Anthropic (claude-sonnet-4-6 / claude-opus-4-7 / …)
          ├── Qwen     (qwen-max / qwen-plus / …)
          └── Custom   (OpenAI-compatible /v1 endpoints)
```

---

## Quick Start

### Prerequisites

- Python 3.11+
- Node.js 18+

### 1. Backend

```bash
cd legal-ai/backend

# Install dependencies
pip install -r requirements.txt

# Copy and edit env (optional — mock mode needs no changes)
cp ../.env.example .env

# Start
uvicorn main:app --host 127.0.0.1 --port 8001 --reload
```

API docs available at `http://localhost:8001/docs`

### 2. Frontend

```bash
cd legal-ai/frontend

npm install

# The .env.local already points to localhost:8001
# Edit if your backend is on a different host/port
npm run dev
# → starts on :3000 (falls back to :3001 if occupied)
```

Open `http://localhost:3001` (or :3000).

---

## Project Structure

```
legal-ai/
├── backend/
│   ├── main.py                        # FastAPI app · CORS · all routes
│   ├── .env                           # Local secrets (git-ignored)
│   ├── requirements.txt
│   ├── agents/
│   │   ├── base_agent.py              # Abstract base · citation extraction
│   │   ├── plaintiff_agent.py
│   │   ├── defendant_agent.py
│   │   ├── judge_agent.py
│   │   ├── mediator_agent.py
│   │   ├── evidence_analyst_agent.py
│   │   └── legal_research_agent.py
│   ├── workflows/
│   │   └── debate_graph.py            # DebateOrchestrator · round plan · finalize
│   ├── schemas/
│   │   └── debate_schemas.py          # Pydantic models for all API contracts
│   ├── services/
│   │   ├── config_manager.py          # Global provider config singleton
│   │   └── llm_service.py             # Multi-provider LLM calls (sync + async)
│   └── prompts/
│       └── agent_prompts.py           # System prompts for each agent role
│
├── frontend/
│   ├── app/
│   │   ├── layout.tsx                 # Root layout · Navbar · Footer
│   │   ├── page.tsx                   # Home
│   │   ├── demo/page.tsx              # Demo (3-column + React Flow)
│   │   ├── architecture/page.tsx      # System architecture diagram
│   │   ├── research/page.tsx          # Research capabilities
│   │   └── use-cases/page.tsx         # Application use cases
│   ├── components/
│   │   ├── demo/
│   │   │   └── ProviderSettings.tsx   # Runtime LLM provider/model/key UI
│   │   ├── layout/
│   │   │   ├── Navbar.tsx
│   │   │   └── Footer.tsx
│   │   └── ui/                        # shadcn/ui primitives
│   ├── lib/
│   │   ├── api.ts                     # Typed API client · streamDebate generator
│   │   └── utils.ts                   # cn() helper
│   └── .env.local                     # NEXT_PUBLIC_API_URL
│
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Configuration

### `backend/.env`

The backend reads this file on startup via `python-dotenv`. Changes to provider/model/key made through the UI (`POST /api/config`) take effect immediately in memory without restarting.

```dotenv
# Provider: mock | openai | anthropic | qwen | codexzh | local | custom  (default: mock)
LLM_PROVIDER=mock

# OpenAI
OPENAI_API_KEY=sk-proj-...
# OPENAI_MODEL=gpt-4o        # optional override
# OPENAI_BASE_URL=           # optional OpenAI-compatible override

# Anthropic
ANTHROPIC_API_KEY=sk-ant-...
# ANTHROPIC_MODEL=claude-sonnet-4-6

# Qwen / DashScope
DASHSCOPE_API_KEY=sk-...
# QWEN_MODEL=qwen-max

# CodexZH / OpenAI-compatible
CODEXZH_API_KEY=sk-...
CODEXZH_BASE_URL=https://api.codexzh.com/v1
# CODEXZH_MODEL=gpt-4o

# Local OpenAI-compatible model server
LOCAL_OPENAI_API_KEY=
LOCAL_OPENAI_BASE_URL=http://192.168.31.176:19527/v1
# LOCAL_MODEL=gpt-oss-120b

# Fully custom OpenAI-compatible endpoint
CUSTOM_OPENAI_API_KEY=
CUSTOM_OPENAI_BASE_URL=
# CUSTOM_MODEL=
```

### `frontend/.env.local`

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8001
```

Change this when deploying the frontend to a different host than the backend.

---

## LLM Providers

### Switching at Runtime (UI)

Open the Demo page. In the left column, find the **Model Configuration** card:

1. Select a **Provider** from the dropdown.
2. Enter or select a **Model**.
3. Enter your **API Key**.
4. For OpenAI-compatible providers, set **API Base URL**. Use the API root such as `https://api.codexzh.com/v1` or `http://192.168.31.176:19527/v1`; if you paste `/v1/models`, the backend normalizes it to `/v1`.
5. Click **Apply Configuration**.

The change takes effect immediately for the next debate run — no server restart needed.

### Switching via `.env` (Persistent)

Edit `backend/.env`, set `LLM_PROVIDER` and the matching key, then restart `uvicorn`.

### Provider + Model Reference

| Provider | Models | Key Variable |
|---|---|---|
| `mock` | *(none — built-in)* | *(not required)* |
| `openai` | `gpt-4o`, `gpt-4o-mini`, `gpt-4-turbo`, `gpt-3.5-turbo` | `OPENAI_API_KEY` |
| `anthropic` | `claude-opus-4-7`, `claude-sonnet-4-6`, `claude-haiku-4-5-20251001` | `ANTHROPIC_API_KEY` |
| `qwen` | `qwen-max`, `qwen-plus`, `qwen-turbo`, `qwen-long` | `DASHSCOPE_API_KEY` |
| `codexzh` | configurable, defaults to `gpt-4o` | `CODEXZH_API_KEY`, `CODEXZH_BASE_URL` |
| `local` | configurable, defaults to `gpt-oss-120b` | `LOCAL_OPENAI_API_KEY`, `LOCAL_OPENAI_BASE_URL` |
| `custom` | free-form model name | `CUSTOM_OPENAI_API_KEY`, `CUSTOM_OPENAI_BASE_URL` |

### Installing Provider SDKs

SDKs are **not** in `requirements.txt` by default (to keep the mock-only install lean). Install only what you need:

```bash
pip install openai          # OpenAI
pip install anthropic       # Anthropic Claude
pip install dashscope       # Qwen / Alibaba DashScope
```

---

## API Reference

Base URL: `http://localhost:8001`

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/config` | Get current LLM provider config |
| `POST` | `/api/config` | Update provider / model / API key at runtime |
| `GET` | `/api/sample-cases` | Return 3 pre-built sample cases |
| `POST` | `/api/debate/run` | Run full 6-round debate (blocking, returns complete result) |
| `POST` | `/api/debate/stream` | Stream debate via SSE (one event per agent response) |
| `GET` | `/api/debate/{case_id}` | Retrieve a previously run debate result |

Interactive docs: `http://localhost:8001/docs`

### `POST /api/debate/run` — Request Body

```json
{
  "case_title": "TechCorp v. Nexus Solutions",
  "case_description": "SaaS contract breach causing $1.2M in losses…",
  "case_type": "COMMERCIAL",
  "jurisdiction": "Southern District of New York",
  "plaintiff_name": "TechCorp Inc.",
  "defendant_name": "Nexus Solutions LLC"
}
```

`case_type` enum: `CIVIL | CRIMINAL | COMMERCIAL | FAMILY`

### SSE Stream Events (`POST /api/debate/stream`)

Three event types are emitted on the `text/event-stream` response:

```jsonc
// One per agent response, arrives immediately when that agent finishes
{ "type": "agent_response", "round": 1, "round_type": "OPENING",
  "role": "PLAINTIFF", "position": "…", "argument": "…",
  "legal_basis": ["…"], "evidence_used": ["…"],
  "confidence": 0.78, "timestamp": "…" }

// One per round, after all agents in that round have responded
{ "type": "round_complete", "round": 1, "summary": "…" }

// Once, after the final judgment round
{ "type": "debate_complete", "case_id": "…", "winner": "…",
  "confidence": 0.72, "judgment": "…", "settlement": "…" }
```

### `GET /api/config` — Response

```json
{
  "provider": "openai",
  "model": "gpt-4o",
  "base_url": "",
  "api_key_masked": "sk-p••••••••4321",
  "available_models": ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo", "gpt-3.5-turbo"]
}
```

### `POST /api/config` — Request Body

```json
{
  "provider": "local",
  "api_key": "",
  "model": "gpt-oss-120b",
  "base_url": "http://192.168.31.176:19527/v1"
}
```

Send `api_key: ""` to keep the existing key unchanged.

### Agent Response Schema

```json
{
  "role": "PLAINTIFF",
  "position": "Prosecution / Claimant — seeking relief",
  "argument": "Full legal argument text…",
  "legal_basis": ["Hadley v. Baxendale, 156 Eng. Rep. 145", "FRE 801(d)(2)"],
  "evidence_used": ["Exhibit A", "Exhibit B"],
  "counter_argument": "In response to DEFENDANT's position…",
  "confidence": 0.82,
  "round_number": 1,
  "timestamp": "2026-05-21T10:00:00Z"
}
```

---

## Frontend Pages

| Route | Description |
|---|---|
| `/` | Home — hero section, feature grid, agent roster, CTA |
| `/demo` | Live demo — case input, streaming debate feed, analysis panel, React Flow graph, **Model Configuration** panel |
| `/architecture` | System architecture React Flow diagram + tech stack |
| `/research` | Research capabilities, metrics, methodology |
| `/use-cases` | Six application use-case cards |

---

## Debate Workflow

```
Round 1  OPENING          Plaintiff · Defendant · Legal Research
Round 2  EVIDENCE         Evidence Analyst · Plaintiff · Defendant
Round 3  CROSS_EXAM       Plaintiff · Defendant · Judge
Round 4  ARGUMENTS        Plaintiff · Defendant · Legal Research
Round 5  NEGOTIATION      Mediator · Plaintiff · Defendant
Round 6  JUDGMENT         Judge · Evidence Analyst
```

Each agent produces a structured `AgentResponse` with legal citations extracted by regex, evidence references, a counter-argument synthesized from the previous response, and a confidence score. The final judgment comes from the Judge's Round 6 argument; winner prediction is determined by comparing mean confidence scores across Plaintiff and Defendant responses.

---

## Development Guide

### Adding a New Agent

1. Create `backend/agents/my_agent.py` extending `BaseAgent`:

```python
from agents.base_agent import BaseAgent

class MyAgent(BaseAgent):
    @property
    def role(self) -> str:
        return "MY_AGENT"

    @property
    def position(self) -> str:
        return "My agent's stance"

    def _build_prompt(self, case_input, round_type, context):
        return f"Case: {case_input.case_title}\nRound: {round_type}\n..."
```

2. Add a system prompt in `backend/prompts/agent_prompts.py`:

```python
AGENT_PROMPTS["MY_AGENT"] = "You are a … Your goals: …"
```

3. Wire the agent into a round in `backend/workflows/debate_graph.py` → `round_plan()`.

### Adding a New LLM Provider

1. Add the provider name and models to `PROVIDER_MODELS` in `backend/services/config_manager.py`.
2. Add sync (`_mysvc_sync`) and async stream (`_mysvc_stream`) methods to `LLMService` in `llm_service.py`.
3. Dispatch from `generate_response` and `stream_response` on `cfg.provider == "mysvc"`.
4. The frontend UI auto-populates the model list from `PROVIDER_MODELS`.

### Running Tests

```bash
# Backend smoke test
cd backend
python -c "
from workflows.debate_graph import DebateOrchestrator
from schemas.debate_schemas import CaseInput, CaseType
o = DebateOrchestrator()
r = o.run_debate(CaseInput(
    case_title='Test', case_description='A contract dispute test case.',
    case_type=CaseType.CIVIL, jurisdiction='NY',
    plaintiff_name='Alice', defendant_name='Bob'
))
print('rounds:', len(r.rounds), '| winner:', r.winner_prediction)
"
```

---

## Deployment

### Docker Compose (recommended for production)

```bash
cp .env.example .env
# Edit .env with your LLM_PROVIDER and API key

docker compose up --build
# frontend → :3000 · backend → :8001
```

### Manual (no Docker)

```bash
# Terminal 1 — backend
cd legal-ai/backend
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8001

# Terminal 2 — frontend
cd legal-ai/frontend
npm install && npm run build && npm start
```

### Environment Notes

- Port `8000` may be occupied on this machine by an SSH tunnel. The backend defaults to `:8001`.
- The frontend `.env.local` must point to the correct backend URL before building for production.
- Debate results are stored in memory. Restarting the backend clears all stored debates.
- For persistent storage, replace `_debate_store: dict` in `main.py` with Redis or PostgreSQL.
