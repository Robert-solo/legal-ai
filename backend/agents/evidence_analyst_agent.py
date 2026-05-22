from __future__ import annotations

from agents.base_agent import BaseAgent
from prompts.agent_prompts import AGENT_PROMPTS
from schemas.debate_schemas import AgentResponse, CaseInput


class EvidenceAnalystAgent(BaseAgent):
    @property
    def role(self) -> str:
        return "EVIDENCE_ANALYST"

    @property
    def position(self) -> str:
        return "Forensic examiner — objective assessment of evidentiary weight and admissibility"

    def _build_prompt(
        self,
        case_input: CaseInput,
        round_type: str,
        context: list[AgentResponse],
    ) -> str:
        evidence_mentions: list[str] = []
        for r in context:
            evidence_mentions.extend(r.evidence_used)
        evidence_list = (
            "\n".join(f"  - {e}" for e in dict.fromkeys(evidence_mentions))
            if evidence_mentions
            else "  No exhibits identified yet."
        )

        return (
            f"{AGENT_PROMPTS['EVIDENCE_ANALYST']}\n\n"
            f"CASE: {case_input.case_title}\n"
            f"TYPE: {case_input.case_type.value}\n"
            f"JURISDICTION: {case_input.jurisdiction}\n"
            f"CURRENT ROUND: {round_type}\n\n"
            f"Exhibits referenced in proceedings:\n{evidence_list}\n\n"
            "Provide your forensic analysis of the evidentiary record."
        )
