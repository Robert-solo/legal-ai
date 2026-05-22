from __future__ import annotations

from agents.base_agent import BaseAgent
from prompts.agent_prompts import AGENT_PROMPTS
from schemas.debate_schemas import AgentResponse, CaseInput


class JudgeAgent(BaseAgent):
    @property
    def role(self) -> str:
        return "JUDGE"

    @property
    def position(self) -> str:
        return "Impartial arbiter — applying law to facts without favor"

    def _build_prompt(
        self,
        case_input: CaseInput,
        round_type: str,
        context: list[AgentResponse],
    ) -> str:
        arguments_summary = ""
        if context:
            parties = [r for r in context if r.role in ("PLAINTIFF", "DEFENDANT")]
            if parties:
                snippets = "\n".join(
                    f"  [{r.role}]: {r.argument[:200]}..." for r in parties[-4:]
                )
                arguments_summary = f"\n\nArguments heard so far:\n{snippets}"

        return (
            f"{AGENT_PROMPTS['JUDGE']}\n\n"
            f"CASE: {case_input.case_title}\n"
            f"TYPE: {case_input.case_type.value}\n"
            f"JURISDICTION: {case_input.jurisdiction}\n"
            f"CURRENT ROUND: {round_type}"
            f"{arguments_summary}\n\n"
            f"Issue your judicial assessment for this {round_type.lower().replace('_', ' ')} phase."
        )

    @staticmethod
    def _compute_confidence(round_type: str, context: list[AgentResponse]) -> float:
        return 0.91 if round_type == "JUDGMENT" else 0.82
