from __future__ import annotations

import uuid
from datetime import datetime
from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field


class CaseType(str, Enum):
    CIVIL = "CIVIL"
    CRIMINAL = "CRIMINAL"
    COMMERCIAL = "COMMERCIAL"
    FAMILY = "FAMILY"


class RoundType(str, Enum):
    OPENING = "OPENING"
    EVIDENCE = "EVIDENCE"
    CROSS_EXAMINATION = "CROSS_EXAMINATION"
    ARGUMENTS = "ARGUMENTS"
    NEGOTIATION = "NEGOTIATION"
    JUDGMENT = "JUDGMENT"


class CaseInput(BaseModel):
    case_title: str = Field(..., min_length=3, max_length=200)
    case_description: str = Field(..., min_length=20)
    case_type: CaseType
    jurisdiction: str = Field(..., min_length=2, max_length=100)
    plaintiff_name: str = Field(..., min_length=2, max_length=100)
    defendant_name: str = Field(..., min_length=2, max_length=100)


class AgentResponse(BaseModel):
    role: str
    position: str
    argument: str
    legal_basis: list[str]
    evidence_used: list[str]
    counter_argument: Optional[str] = None
    confidence: float = Field(..., ge=0.0, le=1.0)
    round_number: int
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class DebateRound(BaseModel):
    round_number: int
    round_type: RoundType
    responses: list[AgentResponse]
    summary: str


class DebateResult(BaseModel):
    case_id: str
    case_input: CaseInput
    rounds: list[DebateRound]
    final_judgment: str
    settlement_proposed: Optional[str] = None
    winner_prediction: str
    confidence_score: float = Field(..., ge=0.0, le=1.0)
    created_at: datetime = Field(default_factory=datetime.utcnow)


class StartDebateRequest(BaseModel):
    case_title: str = Field(..., min_length=3, max_length=200)
    case_description: str = Field(..., min_length=20)
    case_type: CaseType
    jurisdiction: str = Field(..., min_length=2, max_length=100)
    plaintiff_name: str = Field(..., min_length=2, max_length=100)
    defendant_name: str = Field(..., min_length=2, max_length=100)

    def to_case_input(self) -> CaseInput:
        return CaseInput(
            case_title=self.case_title,
            case_description=self.case_description,
            case_type=self.case_type,
            jurisdiction=self.jurisdiction,
            plaintiff_name=self.plaintiff_name,
            defendant_name=self.defendant_name,
        )


class StartDebateResponse(BaseModel):
    case_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    status: str
    message: str


class SampleCase(BaseModel):
    title: str
    description: str
    case_type: CaseType
    jurisdiction: str
    plaintiff_name: str
    defendant_name: str


class LLMConfigRequest(BaseModel):
    provider: str = "mock"
    api_key: str = ""
    model: str = ""
    base_url: str = ""
    api_type: str = "openai-chat"
    config_json: dict | None = None


class LLMConfigResponse(BaseModel):
    provider: str
    model: str
    base_url: str
    api_type: str
    api_key_masked: str
    available_models: list[str]


class LLMModelsResponse(BaseModel):
    models: list[str]
