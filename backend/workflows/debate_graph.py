from __future__ import annotations

import uuid
from datetime import datetime

from agents.defendant_agent import DefendantAgent
from agents.evidence_analyst_agent import EvidenceAnalystAgent
from agents.judge_agent import JudgeAgent
from agents.legal_research_agent import LegalResearchAgent
from agents.mediator_agent import MediatorAgent
from agents.plaintiff_agent import PlaintiffAgent
from schemas.debate_schemas import (
    AgentResponse,
    CaseInput,
    DebateResult,
    DebateRound,
    RoundType,
)
from services.llm_service import LLMService


_ROUND_SUMMARIES: dict[str, str] = {
    "OPENING": (
        "Both parties have delivered opening statements establishing their core theories of the case. "
        "The plaintiff has articulated claims grounded in contract law and unjust enrichment, while "
        "the defense has raised threshold challenges to liability, intent, and damages. Legal research "
        "has identified the controlling statutory and case-law framework. The stage is set for "
        "evidentiary examination."
    ),
    "EVIDENCE": (
        "The evidentiary phase has concluded with both parties submitting their documentary exhibits. "
        "The Evidence Analyst has assessed authenticity, chain of custody, and admissibility. Key "
        "strengths and weaknesses in both parties' evidentiary records have been identified. Several "
        "exhibits are subject to admissibility challenges that will need resolution before final arguments."
    ),
    "CROSS_EXAMINATION": (
        "Cross-examination has produced significant credibility challenges for witnesses on both sides. "
        "The Court has raised substantive questions requiring supplemental briefing. The damages "
        "calculation has been contested, with the defense identifying methodological weaknesses in "
        "the plaintiff's expert report. The Judge has directed both parties to address specific "
        "evidentiary and legal issues in final arguments."
    ),
    "ARGUMENTS": (
        "Closing arguments have been submitted. The plaintiff has marshaled the evidentiary record "
        "in support of full damages, while the defense relies on contractual limitation-of-liability "
        "provisions and contributory conduct. Legal research has submitted supplemental authority that "
        "directly bears on the enforceability of the damages cap — a potentially dispositive issue."
    ),
    "NEGOTIATION": (
        "The mediator has proposed a structured settlement framework valued at approximately $500,000 "
        "in combined cash and service credits. The plaintiff has signaled flexibility above $1 million, "
        "and the defendant has offered $310,000. A settlement gap remains, but both parties have "
        "acknowledged the litigation risks and commercial value of resolution. Further caucus sessions "
        "may narrow the gap before judgment."
    ),
    "JUDGMENT": (
        "The Court has issued its final judgment following full consideration of the record. Liability "
        "has been established on the plaintiff's primary claims. Damages have been calculated based on "
        "proven losses, subject to a mitigation reduction. The Evidence Analyst has confirmed the "
        "evidentiary basis for the ruling. The matter is now concluded at the trial court level, "
        "subject to any appellate rights the parties may exercise."
    ),
}


class DebateOrchestrator:
    """Orchestrates a multi-round legal debate between AI agents."""

    def __init__(self) -> None:
        llm = LLMService()
        self._plaintiff = PlaintiffAgent(llm)
        self._defendant = DefendantAgent(llm)
        self._judge = JudgeAgent(llm)
        self._mediator = MediatorAgent(llm)
        self._evidence_analyst = EvidenceAnalystAgent(llm)
        self._legal_research = LegalResearchAgent(llm)

    # ── helpers used by the SSE streaming endpoint ────────────────────────────

    def round_plan(self) -> list[tuple[str, list]]:
        """Return (round_type_str, agents) pairs in debate order."""
        return [
            (RoundType.OPENING.value, [self._plaintiff, self._defendant, self._legal_research]),
            (RoundType.EVIDENCE.value, [self._evidence_analyst, self._plaintiff, self._defendant]),
            (RoundType.CROSS_EXAMINATION.value, [self._plaintiff, self._defendant, self._judge]),
            (RoundType.ARGUMENTS.value, [self._plaintiff, self._defendant, self._legal_research]),
            (RoundType.NEGOTIATION.value, [self._mediator, self._plaintiff, self._defendant]),
            (RoundType.JUDGMENT.value, [self._judge, self._evidence_analyst]),
        ]

    def summarize_round(self, round_type: str, _responses: list[AgentResponse]) -> str:
        return _ROUND_SUMMARIES.get(round_type, "Round complete.")

    def finalize(
        self, case_id: str, case_input: CaseInput, rounds: list[DebateRound]
    ) -> DebateResult:
        final_judgment, settlement, winner, confidence = self._synthesize_outcome(
            case_input, rounds
        )
        return DebateResult(
            case_id=case_id,
            case_input=case_input,
            rounds=rounds,
            final_judgment=final_judgment,
            settlement_proposed=settlement,
            winner_prediction=winner,
            confidence_score=confidence,
            created_at=datetime.utcnow(),
        )

    def run_debate(self, case_input: CaseInput) -> DebateResult:
        case_id = str(uuid.uuid4())
        all_responses: list[AgentResponse] = []
        rounds: list[DebateRound] = []

        round_configs: list[tuple[int, RoundType, list]] = [
            (1, RoundType.OPENING, [self._plaintiff, self._defendant, self._legal_research]),
            (2, RoundType.EVIDENCE, [self._evidence_analyst, self._plaintiff, self._defendant]),
            (3, RoundType.CROSS_EXAMINATION, [self._plaintiff, self._defendant, self._judge]),
            (4, RoundType.ARGUMENTS, [self._plaintiff, self._defendant, self._legal_research]),
            (5, RoundType.NEGOTIATION, [self._mediator, self._plaintiff, self._defendant]),
            (6, RoundType.JUDGMENT, [self._judge, self._evidence_analyst]),
        ]

        for round_number, round_type, agents in round_configs:
            round_responses: list[AgentResponse] = []
            for agent in agents:
                response = agent.generate_argument(
                    case_input=case_input,
                    round_type=round_type.value,
                    round_number=round_number,
                    context=all_responses.copy(),
                )
                round_responses.append(response)
                all_responses.append(response)

            debate_round = DebateRound(
                round_number=round_number,
                round_type=round_type,
                responses=round_responses,
                summary=_ROUND_SUMMARIES[round_type.value],
            )
            rounds.append(debate_round)

        final_judgment, settlement, winner, confidence = self._synthesize_outcome(
            case_input, rounds
        )

        return DebateResult(
            case_id=case_id,
            case_input=case_input,
            rounds=rounds,
            final_judgment=final_judgment,
            settlement_proposed=settlement,
            winner_prediction=winner,
            confidence_score=confidence,
            created_at=datetime.utcnow(),
        )

    # ------------------------------------------------------------------ #
    # Outcome synthesis                                                    #
    # ------------------------------------------------------------------ #

    def _synthesize_outcome(
        self,
        case_input: CaseInput,
        rounds: list[DebateRound],
    ) -> tuple[str, str | None, str, float]:
        judgment_round = next(
            (r for r in rounds if r.round_type == RoundType.JUDGMENT), None
        )
        negotiation_round = next(
            (r for r in rounds if r.round_type == RoundType.NEGOTIATION), None
        )

        judge_response = None
        if judgment_round:
            judge_response = next(
                (r for r in judgment_round.responses if r.role == "JUDGE"), None
            )

        final_judgment = (
            judge_response.argument
            if judge_response
            else self._default_judgment(case_input)
        )

        settlement: str | None = None
        if negotiation_round:
            mediator_resp = next(
                (r for r in negotiation_round.responses if r.role == "MEDIATOR"), None
            )
            if mediator_resp:
                settlement = self._extract_settlement_terms(mediator_resp.argument)

        winner, confidence = self._determine_winner(case_input, rounds)

        return final_judgment, settlement, winner, confidence

    @staticmethod
    def _extract_settlement_terms(mediator_argument: str) -> str:
        lines = mediator_argument.split("\n")
        proposal_lines = [
            line.strip()
            for line in lines
            if any(
                kw in line.lower()
                for kw in ("propose", "settlement", "payment", "release", "confidential", "non-disparagement")
            )
        ]
        if proposal_lines:
            return " ".join(proposal_lines[:4])
        return mediator_argument[:400]

    @staticmethod
    def _determine_winner(
        case_input: CaseInput, rounds: list[DebateRound]
    ) -> tuple[str, float]:
        plaintiff_confidence_sum = 0.0
        defendant_confidence_sum = 0.0
        count = 0

        for round_ in rounds:
            for response in round_.responses:
                if response.role == "PLAINTIFF":
                    plaintiff_confidence_sum += response.confidence
                    count += 1
                elif response.role == "DEFENDANT":
                    defendant_confidence_sum += response.confidence

        if count == 0:
            return case_input.plaintiff_name, 0.60

        plaintiff_avg = plaintiff_confidence_sum / max(count, 1)
        defendant_avg = defendant_confidence_sum / max(count, 1)

        if plaintiff_avg >= defendant_avg:
            return case_input.plaintiff_name, round(min(0.55 + (plaintiff_avg - defendant_avg) * 2, 0.88), 2)
        else:
            return case_input.defendant_name, round(min(0.55 + (defendant_avg - plaintiff_avg) * 2, 0.88), 2)

    @staticmethod
    def _default_judgment(case_input: CaseInput) -> str:
        return (
            f"Having considered the pleadings, evidence, and arguments in {case_input.case_title}, "
            f"the Court finds that the matter has been fully litigated. Judgment is entered in "
            f"accordance with the applicable law of {case_input.jurisdiction}. Both parties are "
            "directed to comply with the terms of this order within thirty days."
        )
