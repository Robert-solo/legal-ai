from __future__ import annotations

from abc import ABC, abstractmethod
from datetime import datetime

from schemas.debate_schemas import AgentResponse, CaseInput
from services.llm_service import LLMService


class BaseAgent(ABC):
    """Abstract base for all debate agents."""

    def __init__(self, llm_service: LLMService) -> None:
        self._llm_service = llm_service

    @property
    @abstractmethod
    def role(self) -> str: ...

    @property
    @abstractmethod
    def position(self) -> str: ...

    @abstractmethod
    def _build_prompt(
        self,
        case_input: CaseInput,
        round_type: str,
        context: list[AgentResponse],
    ) -> str: ...

    def generate_argument(
        self,
        case_input: CaseInput,
        round_type: str,
        round_number: int,
        context: list[AgentResponse],
    ) -> AgentResponse:
        prompt = self._build_prompt(case_input, round_type, context)
        llm_context = {
            "case_type": case_input.case_type.value,
            "round_type": round_type,
            "case_title": case_input.case_title,
            "plaintiff": case_input.plaintiff_name,
            "defendant": case_input.defendant_name,
            "jurisdiction": case_input.jurisdiction,
        }
        argument = self._llm_service.generate_response(self.role, prompt, llm_context)

        legal_basis = self._extract_legal_basis(argument)
        evidence_used = self._extract_evidence_refs(argument)
        counter = self._extract_counter_argument(context)
        confidence = self._compute_confidence(round_type, context)

        return AgentResponse(
            role=self.role,
            position=self.position,
            argument=argument,
            legal_basis=legal_basis,
            evidence_used=evidence_used,
            counter_argument=counter,
            confidence=confidence,
            round_number=round_number,
            timestamp=datetime.utcnow(),
        )

    # ------------------------------------------------------------------ #
    # Helpers                                                              #
    # ------------------------------------------------------------------ #

    @staticmethod
    def _extract_legal_basis(argument: str) -> list[str]:
        """Pull plausible legal citation strings out of the argument text."""
        import re

        citations: list[str] = []
        # Common citation patterns: "Word v. Word, NNN X.Nd NNN", "§ NNN", "FRE NNN"
        patterns = [
            r"[A-Z][a-zA-Z\s\.]+ v\. [A-Z][a-zA-Z\s\.]+, \d+ [A-Z\.\d]+ \d+",
            r"[A-Z\.\s]+ § \d+[\(\)\w\-\.]*",
            r"FRE \d+[\(\)\w]*",
            r"FRCP \d+[\(\)\w]*",
            r"U\.C\.C\. § \d+[\-\d]*",
            r"Restatement \([^\)]+\) of [A-Za-z\s]+ § \d+",
        ]
        for pattern in patterns:
            citations.extend(re.findall(pattern, argument))
        return list(dict.fromkeys(citations))[:5]  # deduplicate, cap at 5

    @staticmethod
    def _extract_evidence_refs(argument: str) -> list[str]:
        """Extract exhibit references mentioned in the argument."""
        import re

        refs = re.findall(r"Exhibit[s]?\s+[A-Z0-9][\w\-,\s]*", argument)
        return list(dict.fromkeys(refs))[:4]

    @staticmethod
    def _extract_counter_argument(context: list[AgentResponse]) -> str | None:
        if not context:
            return None
        last = context[-1]
        return (
            f"In response to {last.role}'s position: {last.argument[:120].rstrip()}… "
            "this characterization does not accurately reflect the weight of evidence presented."
        )

    @staticmethod
    def _compute_confidence(round_type: str, context: list[AgentResponse]) -> float:
        base_map = {
            "OPENING": 0.78,
            "EVIDENCE": 0.72,
            "CROSS_EXAMINATION": 0.68,
            "ARGUMENTS": 0.74,
            "NEGOTIATION": 0.65,
            "JUDGMENT": 0.85,
        }
        base = base_map.get(round_type, 0.70)
        # Adjust slightly based on how many prior responses exist
        adjustment = min(len(context) * 0.01, 0.05)
        return round(min(base + adjustment, 0.97), 2)
