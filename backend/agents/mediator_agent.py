from __future__ import annotations

from agents.base_agent import BaseAgent
from prompts.agent_prompts import AGENT_PROMPTS
from schemas.debate_schemas import AgentResponse, CaseInput


class MediatorAgent(BaseAgent):
    @property
    def role(self) -> str:
        return "MEDIATOR"

    @property
    def position(self) -> str:
        return "Neutral facilitator — pursuing mutually acceptable resolution"

    def _build_prompt(
        self,
        case_input: CaseInput,
        round_type: str,
        context: list[AgentResponse],
    ) -> str:
        positions_summary = ""
        if context:
            plaintiff_args = [r for r in context if r.role == "PLAINTIFF"]
            defendant_args = [r for r in context if r.role == "DEFENDANT"]
            if plaintiff_args and defendant_args:
                positions_summary = (
                    f"\n\nPlaintiff's most recent position:\n{plaintiff_args[-1].argument[:250]}...\n\n"
                    f"Defendant's most recent position:\n{defendant_args[-1].argument[:250]}..."
                )

        return (
            f"{AGENT_PROMPTS['MEDIATOR']}\n\n"
            f"CASE: {case_input.case_title}\n"
            f"TYPE: {case_input.case_type.value}\n"
            f"JURISDICTION: {case_input.jurisdiction}\n"
            f"PARTIES: {case_input.plaintiff_name} (plaintiff) vs. {case_input.defendant_name} (defendant)\n"
            f"CURRENT ROUND: {round_type}"
            f"{positions_summary}\n\n"
            "Propose a settlement framework that addresses the core interests of both parties."
        )

    @staticmethod
    def _compute_confidence(round_type: str, context: list[AgentResponse]) -> float:
        return 0.70
