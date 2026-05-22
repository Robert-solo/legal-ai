from __future__ import annotations

from agents.base_agent import BaseAgent
from prompts.agent_prompts import AGENT_PROMPTS
from schemas.debate_schemas import AgentResponse, CaseInput


class PlaintiffAgent(BaseAgent):
    @property
    def role(self) -> str:
        return "PLAINTIFF"

    @property
    def position(self) -> str:
        return "Prosecution / Claimant — seeking relief and establishing liability"

    def _build_prompt(
        self,
        case_input: CaseInput,
        round_type: str,
        context: list[AgentResponse],
    ) -> str:
        prior_summary = ""
        if context:
            last = context[-1]
            prior_summary = (
                f"\n\nMost recent opposing argument (from {last.role}):\n{last.argument[:300]}..."
            )

        return (
            f"{AGENT_PROMPTS['PLAINTIFF']}\n\n"
            f"CASE: {case_input.case_title}\n"
            f"TYPE: {case_input.case_type.value}\n"
            f"JURISDICTION: {case_input.jurisdiction}\n"
            f"PLAINTIFF: {case_input.plaintiff_name}\n"
            f"DEFENDANT: {case_input.defendant_name}\n"
            f"DESCRIPTION: {case_input.case_description}\n"
            f"CURRENT ROUND: {round_type}"
            f"{prior_summary}\n\n"
            f"Present your {round_type.lower().replace('_', ' ')} argument now."
        )
