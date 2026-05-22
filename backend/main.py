from __future__ import annotations

import json
import asyncio
import uuid
from typing import AsyncIterator

from dotenv import load_dotenv
load_dotenv()  # loads backend/.env before any os.getenv() calls

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from schemas.debate_schemas import (
    AgentResponse,
    CaseInput,
    CaseType,
    DebateResult,
    DebateRound,
    LLMConfigRequest,
    LLMConfigResponse,
    LLMModelsResponse,
    RoundType,
    SampleCase,
    StartDebateRequest,
    StartDebateResponse,
)
from services.config_manager import (
    DEFAULT_BASE_URLS,
    PROVIDER_MODELS,
    default_api_key,
    get_config,
    refresh_provider_models,
    update_config,
    update_config_from_json,
)
from workflows.debate_graph import DebateOrchestrator
from database import init_db, get_all_records, upsert_record, remove_record, clear_records

from typing import Any

app = FastAPI(
    title="Legal AI Debate System",
    description="Multi-agent legal debate orchestration API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

_debate_store: dict[str, DebateResult] = {}
_orchestrator = DebateOrchestrator()

init_db()

_SAMPLE_CASES: list[SampleCase] = [
    SampleCase(
        title="TechCorp Inc. v. Nexus Solutions LLC — SaaS Contract Dispute",
        description=(
            "TechCorp Inc. engaged Nexus Solutions LLC under a Master Services Agreement to provide "
            "cloud infrastructure services with a guaranteed 99.9% uptime SLA. Over an eighteen-month "
            "period, Nexus Solutions experienced repeated service disruptions totaling 847 hours of "
            "unplanned downtime, causing TechCorp to lose $1.2 million in revenue and $127,000 in "
            "direct remediation costs. TechCorp claims breach of contract, breach of warranty, and "
            "negligence. Nexus Solutions argues that disruptions fell within force majeure provisions "
            "and that the MSA's limitation-of-liability clause caps recovery at $187,500."
        ),
        case_type=CaseType.COMMERCIAL,
        jurisdiction="Southern District of New York",
        plaintiff_name="TechCorp Inc.",
        defendant_name="Nexus Solutions LLC",
    ),
    SampleCase(
        title="State v. Marcus Webb — Aggravated Robbery",
        description=(
            "The defendant Marcus Webb is charged with aggravated robbery under Penal Code § 211 "
            "following an incident at a convenience store on September 8, 2023. The prosecution "
            "alleges that Webb entered the store armed with a firearm, demanded cash from the "
            "register, and fled with $2,340. Two eyewitnesses identified Webb from a six-person "
            "lineup. Surveillance footage from the store shows a partial image of the suspect. "
            "Webb maintains he was at a friend's apartment across town and has three alibi witnesses. "
            "His defense attorney challenges the lineup procedure and the reliability of eyewitness "
            "identification evidence."
        ),
        case_type=CaseType.CRIMINAL,
        jurisdiction="Los Angeles Superior Court, California",
        plaintiff_name="The People of the State of California",
        defendant_name="Marcus Webb",
    ),
    SampleCase(
        title="Chen v. Chen — Dissolution of Marriage and Child Custody",
        description=(
            "After nineteen years of marriage, Sarah Chen has filed for dissolution of marriage from "
            "David Chen. The primary disputes involve custody of their two minor children (ages 11 "
            "and 14), division of the marital estate valued at approximately $3.4 million including "
            "a family business, and spousal support. Sarah seeks primary physical custody, citing "
            "David's three DUI convictions during the marriage and extended business travel. David "
            "contests the custody determination, arguing his recent completion of a rehabilitation "
            "program and active involvement in the children's schooling demonstrate his fitness as "
            "a primary caregiver. Both parties have retained financial experts to value the family business."
        ),
        case_type=CaseType.FAMILY,
        jurisdiction="Superior Court of California, Santa Clara County",
        plaintiff_name="Sarah Chen",
        defendant_name="David Chen",
    ),
]


@app.get("/api/health")
async def health_check() -> dict[str, str]:
    return {"status": "healthy", "service": "Legal AI Debate System", "version": "1.0.0"}


# ── Debate history ────────────────────────────────────────────────────────────

@app.get("/api/history")
async def get_history() -> list[dict[str, Any]]:
    return get_all_records()


@app.post("/api/history")
async def save_history(record: dict[str, Any]) -> dict[str, bool]:
    upsert_record(record)
    return {"ok": True}


@app.delete("/api/history/{record_id}")
async def delete_history(record_id: str) -> dict[str, bool]:
    remove_record(record_id)
    return {"ok": True}


@app.delete("/api/history")
async def clear_history() -> dict[str, bool]:
    clear_records()
    return {"ok": True}


@app.get("/api/config", response_model=LLMConfigResponse)
async def get_llm_config() -> LLMConfigResponse:
    cfg = get_config()
    return LLMConfigResponse(
        provider=cfg.provider,
        model=cfg.model,
        base_url=cfg.base_url,
        api_type=cfg.api_type,
        api_key_masked=cfg.masked_key,
        available_models=PROVIDER_MODELS.get(cfg.provider, []),
    )


@app.post("/api/config", response_model=LLMConfigResponse)
async def set_llm_config(req: LLMConfigRequest) -> LLMConfigResponse:
    try:
        cfg = (
            update_config_from_json(req.config_json)
            if req.config_json is not None
            else update_config(
                provider=req.provider,
                api_key=req.api_key,
                model=req.model,
                base_url=req.base_url,
                api_type=req.api_type,
            )
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    if cfg.base_url:
        try:
            models = refresh_provider_models(cfg.provider, cfg.base_url, cfg.api_key)
            if models and (not cfg.model or cfg.model not in models):
                cfg.model = models[0]
        except Exception:
            pass
    return LLMConfigResponse(
        provider=cfg.provider,
        model=cfg.model,
        base_url=cfg.base_url,
        api_type=cfg.api_type,
        api_key_masked=cfg.masked_key,
        available_models=PROVIDER_MODELS.get(cfg.provider, []),
    )


@app.post("/api/config/models", response_model=LLMModelsResponse)
async def get_provider_models(req: LLMConfigRequest) -> LLMModelsResponse:
    provider = req.provider.lower()
    current = get_config()
    base_url = req.base_url or DEFAULT_BASE_URLS.get(provider, "")
    api_key = req.api_key or (current.api_key if current.provider == provider else default_api_key(provider))
    try:
        models = refresh_provider_models(provider, base_url, api_key)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Failed to fetch provider models: {exc}") from exc
    return LLMModelsResponse(models=models)


@app.get("/api/sample-cases", response_model=list[SampleCase])
async def get_sample_cases() -> list[SampleCase]:
    return _SAMPLE_CASES


@app.post("/api/debate/start", response_model=StartDebateResponse)
async def start_debate(request: StartDebateRequest) -> StartDebateResponse:
    case_id = str(uuid.uuid4())
    return StartDebateResponse(
        case_id=case_id,
        status="ready",
        message=(
            f"Case '{request.case_title}' registered with ID {case_id}. "
            "Call POST /api/debate/run with the same payload to execute the full debate."
        ),
    )


@app.post("/api/debate/run", response_model=DebateResult)
async def run_debate(request: StartDebateRequest) -> DebateResult:
    case_input = request.to_case_input()
    try:
        result = _orchestrator.run_debate(case_input)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"LLM provider request failed: {exc}") from exc
    _debate_store[result.case_id] = result
    return result


@app.get("/api/debate/{case_id}", response_model=DebateResult)
async def get_debate(case_id: str) -> DebateResult:
    result = _debate_store.get(case_id)
    if result is None:
        raise HTTPException(
            status_code=404,
            detail=f"Debate with case_id '{case_id}' not found. "
            "Debate results are stored in memory and will not persist across server restarts.",
        )
    return result


# ── SSE streaming endpoint ────────────────────────────────────────────────────
# Streams each AgentResponse as it is generated, one JSON object per event.
# Event format:
#   data: {"type": "agent_response", "round": N, "round_type": "...", ...AgentResponse fields}
#   data: {"type": "round_complete", "round": N, "summary": "..."}
#   data: {"type": "debate_complete", "case_id": "...", "winner": "...", "judgment": "..."}

@app.post("/api/debate/stream")
async def stream_debate(request: StartDebateRequest) -> StreamingResponse:
    case_input = request.to_case_input()

    async def event_generator() -> AsyncIterator[str]:
        case_id = str(uuid.uuid4())
        rounds: list[DebateRound] = []
        yield f"data: {json.dumps({'type': 'stream_start', 'case_id': case_id})}\n\n"
        await asyncio.sleep(0.05)

        for rnd_num, (rnd_type, agents) in enumerate(
            _orchestrator.round_plan(), start=1
        ):
            responses: list[AgentResponse] = []
            all_context: list[AgentResponse] = [r for rd in rounds for r in rd.responses]

            for agent in agents:
                yield f"data: {json.dumps({'type': 'agent_start', 'round': rnd_num, 'round_type': rnd_type, 'role': agent.role})}\n\n"
                await asyncio.sleep(0.05)
                try:
                    resp = agent.generate_argument(
                        case_input, rnd_type, rnd_num, all_context + responses
                    )
                except Exception as exc:
                    yield f"data: {json.dumps({'type': 'error', 'message': f'LLM provider request failed: {exc}'})}\n\n"
                    return
                responses.append(resp)
                payload = {
                    "type": "agent_response",
                    "round": rnd_num,
                    "round_type": rnd_type,
                    "role": resp.role,
                    "position": resp.position,
                    "argument": resp.argument,
                    "legal_basis": resp.legal_basis,
                    "evidence_used": resp.evidence_used,
                    "counter_argument": resp.counter_argument,
                    "confidence": resp.confidence,
                    "timestamp": resp.timestamp.isoformat(),
                }
                yield f"data: {json.dumps(payload)}\n\n"

            summary = _orchestrator.summarize_round(rnd_type, responses)
            debate_round = DebateRound(
                round_number=rnd_num,
                round_type=RoundType(rnd_type),
                responses=responses,
                summary=summary,
            )
            rounds.append(debate_round)
            yield f"data: {json.dumps({'type': 'round_complete', 'round': rnd_num, 'summary': summary})}\n\n"

        result = _orchestrator.finalize(case_id, case_input, rounds)
        _debate_store[case_id] = result
        yield f"data: {json.dumps({'type': 'debate_complete', 'case_id': case_id, 'winner': result.winner_prediction, 'confidence': result.confidence_score, 'judgment': result.final_judgment, 'settlement': result.settlement_proposed})}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
