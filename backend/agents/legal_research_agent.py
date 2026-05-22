from __future__ import annotations

from agents.base_agent import BaseAgent
from prompts.agent_prompts import AGENT_PROMPTS
from schemas.debate_schemas import AgentResponse, CaseInput


class LegalResearchAgent(BaseAgent):
    @property
    def role(self) -> str:
        return "LEGAL_RESEARCH"

    @property
    def position(self) -> str:
        return "Precedent and statutory authority — neutral research synthesis"

    def _build_prompt(
        self,
        case_input: CaseInput,
        round_type: str,
        context: list[AgentResponse],
    ) -> str:
        cited_authority: list[str] = []
        for r in context:
            cited_authority.extend(r.legal_basis)
        existing_citations = (
            "\n".join(f"  - {c}" for c in dict.fromkeys(cited_authority))
            if cited_authority
            else "  None cited yet."
        )

        return (
            f"{AGENT_PROMPTS['LEGAL_RESEARCH']}\n\n"
            f"CASE: {case_input.case_title}\n"
            f"TYPE: {case_input.case_type.value}\n"
            f"JURISDICTION: {case_input.jurisdiction}\n"
            f"DESCRIPTION: {case_input.case_description}\n"
            f"CURRENT ROUND: {round_type}\n\n"
            f"Authority already cited by parties:\n{existing_citations}\n\n"
            "Identify additional controlling precedent and statutory authority. "
            "Note any circuit splits or unsettled areas of law."
        )
