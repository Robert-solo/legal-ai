from __future__ import annotations

from typing import AsyncIterator



# ── mock response bank (unchanged) ───────────────────────────────────────────

_CIVIL_PLAINTIFF_OPENING = (
    "Based on the principle of unjust enrichment established in Restatement (Third) of Restitution § 1, the "
    "defendant has retained benefits to which they are not entitled. The financial records demonstrate a clear "
    "pattern of unauthorized transactions totaling $47,000 over the eighteen-month period preceding this action. "
    "In Dobbs v. Nationstar Mortgage LLC, 772 F.3d 1073 (7th Cir. 2014), the court affirmed that where a "
    "defendant knowingly benefits from the plaintiff's loss, the law imposes a constructive trust over those "
    "proceeds. The elements of our breach of contract claim are unambiguous: a valid written agreement dated "
    "March 15, 2022; the defendant's material breach through non-performance of deliverables; and quantifiable "
    "damages directly traceable to that breach. We will demonstrate through contemporaneous business records "
    "and witness testimony that the defendant's representations were knowingly false at the time of contracting, "
    "giving rise to an independent fraud claim under applicable state law."
)

_CIVIL_DEFENDANT_OPENING = (
    "The plaintiff's claim fails to establish the essential element of intent. Under the objective reasonable "
    "person standard articulated in Lucy v. Zehmer, 196 Va. 493 (1954), contract formation requires mutual "
    "assent, and the evidence will show that no meeting of the minds occurred on the alleged material terms. "
    "Further, the plaintiff's own conduct constitutes a prior material breach under U.C.C. § 2-601, releasing "
    "the defendant from any performance obligation. The financial records the plaintiff relies upon have not "
    "been properly authenticated under FRE 901 and are riddled with computational errors acknowledged in "
    "opposing counsel's own expert report. The statute of limitations under 28 U.S.C. § 1658 bars all claims "
    "arising before the four-year lookback period. We will affirmatively demonstrate that the defendant's "
    "actions were consistent with standard industry practice and that any loss suffered by the plaintiff "
    "resulted from intervening market forces entirely outside the defendant's control."
)

_CRIMINAL_PLAINTIFF_OPENING = (
    "The People will prove beyond a reasonable doubt each element of the charged offense. The defendant's "
    "conduct on the night in question was captured on three independent surveillance systems, providing "
    "irrefutable visual evidence. DNA analysis conducted at the state forensic laboratory — following strict "
    "SWGDAM protocols — places the defendant at the scene with a probability of occurrence of 1 in "
    "47.3 billion. The eyewitness testimony of two independent witnesses, both of whom had ample opportunity "
    "to observe the defendant under well-lit conditions, corroborates the physical evidence. Under Jackson v. "
    "Virginia, 443 U.S. 307 (1979), the standard is whether any rational trier of fact could find the "
    "essential elements proven beyond a reasonable doubt. The weight and convergence of the evidence here "
    "satisfies that standard by a wide margin."
)

_CRIMINAL_DEFENDANT_OPENING = (
    "The prosecution's case rests on a foundation of unreliable identifications and contaminated forensic "
    "evidence. The eyewitness identifications were obtained through a suggestive lineup procedure condemned "
    "by the National Academy of Sciences report on eyewitness identification (2014), violating the due "
    "process standards of Neil v. Biggers, 409 U.S. 188 (1972). The DNA sample chain of custody was broken "
    "on two documented occasions, rendering the laboratory results inadmissible under the standards of "
    "Daubert v. Merrell Dow Pharmaceuticals, 509 U.S. 579 (1993). My client has a verified alibi supported "
    "by cell tower data, credit card records, and corroborating witness testimony placing him over forty "
    "miles from the alleged scene at the relevant time. The prosecution cannot meet its burden, and the "
    "defendant is entitled to the presumption of innocence codified in the Fifth and Fourteenth Amendments."
)

_COMMERCIAL_PLAINTIFF_OPENING = (
    "This dispute arises from the defendant's systematic breach of a Master Services Agreement and associated "
    "Service Level Agreements valued at $2.3 million annually. The defendant's failure to meet the 99.9% "
    "uptime commitment contractually guaranteed resulted in 847 hours of unplanned downtime, causing "
    "quantifiable lost revenue of $1.2 million and reputational harm to our client's business relationships. "
    "Under Hadley v. Baxendale, 156 Eng. Rep. 145 (1854), as adopted throughout U.S. jurisdictions, "
    "consequential damages are recoverable where they were within the reasonable contemplation of the "
    "parties at the time of contracting — and the SLA's own liquidated damages clause demonstrates the "
    "parties anticipated precisely this type of loss. The defendant's attempt to invoke the limitation of "
    "liability clause fails because courts consistently refuse to enforce such clauses in cases of gross "
    "negligence, as established in Gross v. Sweet, 49 N.Y.2d 102 (1979)."
)

_FAMILY_PLAINTIFF_OPENING = (
    "The totality of the evidence establishes that the best interests of the minor children — the paramount "
    "consideration under the Uniform Marriage and Divorce Act § 402 — are best served by awarding primary "
    "physical custody to the petitioner. The Guardian ad Litem's independent investigation, spanning "
    "fourteen weeks of home visits and interviews, concluded unambiguously in favor of the petitioner's "
    "home environment. School records demonstrate that during periods of the petitioner's primary care, "
    "the children's academic performance and attendance were measurably superior. The respondent's "
    "documented history of substance abuse, evidenced by three DUI convictions within the marriage, "
    "raises substantial concerns about parental fitness under the relevant statutory factors. The "
    "petitioner also seeks equitable distribution of marital assets under the principles of In re "
    "Marriage of Smith, with particular attention to the contributions made during the eighteen-year marriage."
)

_OPENING_RESPONSES: dict[str, dict[str, str]] = {
    "CIVIL": {"PLAINTIFF": _CIVIL_PLAINTIFF_OPENING, "DEFENDANT": _CIVIL_DEFENDANT_OPENING},
    "CRIMINAL": {"PLAINTIFF": _CRIMINAL_PLAINTIFF_OPENING, "DEFENDANT": _CRIMINAL_DEFENDANT_OPENING},
    "COMMERCIAL": {"PLAINTIFF": _COMMERCIAL_PLAINTIFF_OPENING, "DEFENDANT": _CIVIL_DEFENDANT_OPENING},
    "FAMILY": {"PLAINTIFF": _FAMILY_PLAINTIFF_OPENING, "DEFENDANT": _CIVIL_DEFENDANT_OPENING},
}

_LEGAL_RESEARCH_OPENING = (
    "The controlling legal framework for this matter requires analysis of three intersecting bodies of law. "
    "First, the substantive law of the forum state governs liability under Erie Railroad Co. v. Tompkins, "
    "304 U.S. 64 (1938). Second, federal procedural rules apply pursuant to Hanna v. Plumer, 380 U.S. 460 "
    "(1965). Third, any statutory claims must be evaluated against the legislative history and agency "
    "guidance published in the Federal Register. Recent circuit court decisions have refined the burden-"
    "shifting framework applicable to this type of dispute, particularly In re National Century Financial "
    "Enterprises, 846 F.3d 786 (6th Cir. 2017), which established that plaintiffs must produce specific "
    "evidence of scienter at the summary judgment stage. The applicable statute of repose — distinct from "
    "the statute of limitations — may independently bar certain claims. I have identified four cases from "
    "this jurisdiction within the past five years that are directly on point and will brief the court accordingly."
)

_EVIDENCE_ANALYSIS = (
    "Upon examination of the documentary evidence submitted by both parties, I offer the following assessment. "
    "Exhibit A (financial statements spanning Q1 2021 through Q4 2023) demonstrates sufficient authenticity "
    "markers: consistent formatting, internal cross-references, and matching bates numbers. The chain of "
    "custody for Exhibit A has been properly maintained with signed receipts at each transfer. "
    "Exhibit B (email correspondence) is admissible as party admissions under FRE 801(d)(2) and business "
    "records under FRE 803(6), subject to authentication of the email headers — I recommend the court "
    "require a certificate of authenticity from the email service provider. "
    "However, Exhibit C (handwritten notes) lacks proper notarization and the author has not been identified "
    "for cross-examination purposes; its admissibility should be challenged. "
    "Exhibit D (expert report) was prepared by a qualified forensic accountant with nineteen years of "
    "relevant experience, and the methodology employed — discounted cash flow analysis with sensitivity "
    "testing — satisfies the Daubert reliability standard. The cumulative weight of admissible evidence "
    "currently favors the plaintiff on the core damages calculation, though the defendant's forensic "
    "accountant raises legitimate questions regarding the plaintiff's discount rate assumptions."
)

_CROSS_EXAMINATION_PLAINTIFF = (
    "Counsel for the defense has raised three primary challenges during cross-examination that require "
    "immediate response. First, on the question of the contract's material terms, the deposition testimony "
    "of the defendant's own CFO, taken on August 14, 2023, directly contradicts the defense's current "
    "position. At line 23, page 147 of that deposition, the CFO stated: 'We understood our obligation to "
    "deliver the completed system by the contractual deadline.' This admission is binding on the defendant "
    "under FRE 801(d)(2). Second, the alleged 'industry practice' defense is unsupported by any expert "
    "testimony and constitutes inadmissible lay opinion under FRE 701. Third, the statute of limitations "
    "argument fails because the discovery rule, adopted in this jurisdiction in Urie v. Thompson, 337 U.S. "
    "163 (1949), tolls the limitations period until the plaintiff knew or reasonably should have known of "
    "the injury — which did not occur until the independent audit was completed in January 2023."
)

_CROSS_EXAMINATION_DEFENDANT = (
    "The plaintiff's witnesses have demonstrated significant credibility problems under cross-examination. "
    "The plaintiff's damages expert admitted on cross that her lost profits calculation assumed a 100% "
    "market capture rate with zero competition — an assumption she conceded was 'optimistic' when "
    "confronted with the industry market share data. This unrealistic assumption inflates the claimed "
    "damages by at least 60%, as our rebuttal expert will testify. Furthermore, the plaintiff's own "
    "internal communications, produced in discovery, reveal that plaintiff's management attributed "
    "the revenue shortfall to their own product quality issues, not to any action by the defendant. "
    "These are plaintiff's own words in plaintiff's own documents — they cannot now be retracted. "
    "The plaintiff's CEO testified that she did not read the contract before signing it; under the "
    "objective theory of contracts, that failure is legally irrelevant to enforceability but highly "
    "relevant to her credibility regarding the alleged oral modifications she claims were made post-execution."
)

_ARGUMENTS_PLAINTIFF = (
    "The evidentiary record, taken as a whole, establishes each element of our claims by the applicable "
    "burden of proof. On the breach of contract claim, the written agreement is clear and unambiguous; "
    "under the parol evidence rule, the defendant cannot now introduce extrinsic evidence to contradict "
    "its express terms. The defendant's performance fell objectively short of the contractual benchmarks "
    "as measured by the independently audited performance metrics. On damages, the lost profits calculation "
    "follows the methodology approved by this court in Tractebel Energy Marketing v. AEP Power Marketing, "
    "487 F.3d 89 (2d Cir. 2007): the projections are grounded in the plaintiff's actual historical "
    "performance data, are not speculative, and satisfy the certainty requirement. The defendant's "
    "contributory negligence defense must fail because the plaintiff's conduct, even if imperfect, "
    "was not the proximate cause of the loss — the defendant's breach was. We request judgment in "
    "the full amount of $1,847,000 plus pre-judgment interest at the statutory rate."
)

_ARGUMENTS_DEFENDANT = (
    "Even accepting the plaintiff's version of events, the claimed damages are not legally recoverable. "
    "The limitation of liability clause in Section 14.3 of the MSA caps recovery at the fees paid in "
    "the preceding twelve months — a total of $187,500. This clause was negotiated by sophisticated "
    "commercial parties represented by counsel, and courts enforce such provisions unless the party "
    "seeking avoidance demonstrates unconscionability, which the plaintiff cannot do here. See M/A-COM "
    "Technology Solutions v. Litrinium, 2019 WL 4282906 (C.D. Cal. 2019). The plaintiff's claimed "
    "lost profits are impermissibly speculative — their own CFO testified that revenue projections "
    "were revised downward five times during the relevant period due to factors unrelated to the "
    "defendant's services. Finally, the plaintiff's failure to mitigate damages is independently "
    "dispositive: the plaintiff waited eleven months after the first service disruption before "
    "seeking alternative providers, in plain violation of the duty to mitigate codified in "
    "Restatement (Second) of Contracts § 350."
)

_NEGOTIATION_MEDIATOR = (
    "Having heard both parties' positions throughout these proceedings, I observe significant common "
    "ground that has been obscured by the adversarial framing of this dispute. Both parties have "
    "expressed a desire for certainty and an end to the legal costs — which are approaching $200,000 "
    "on each side — and a continued business relationship is commercially advantageous to both. "
    "I propose the following settlement framework for the parties' consideration: "
    "(1) A structured payment by the defendant of $425,000, representing a negotiated compromise "
    "between the plaintiff's demand and the defendant's limitation-of-liability position, paid in "
    "three installments over six months; "
    "(2) A mutual release of all claims arising from the Master Services Agreement through the "
    "settlement date; "
    "(3) An optional twelve-month service credit arrangement, valued at $75,000, permitting the "
    "plaintiff to continue using the defendant's platform at a preferential rate; "
    "(4) A mutual non-disparagement covenant; "
    "(5) Confidentiality of settlement terms. "
    "This proposal resolves the matter at approximately 23% of plaintiff's claimed damages — "
    "a realistic outcome given the litigation risks identified by both parties' counsel in their "
    "confidential risk assessments shared with me in separate caucus."
)

_JUDGMENT = (
    "Having presided over the full evidentiary record, heard oral arguments, and carefully reviewed "
    "the submitted briefs and exhibits, the Court renders the following findings of fact and "
    "conclusions of law. "
    "FINDINGS OF FACT: The Court finds that a valid and enforceable contract existed between the "
    "parties, supported by sufficient consideration and executed by authorized representatives. "
    "The defendant materially breached the agreement by failing to deliver performance metrics "
    "contractually guaranteed. The plaintiff has established actual damages with reasonable "
    "certainty, as required by Tractebel Energy Marketing, 487 F.3d at 110. "
    "CONCLUSIONS OF LAW: The defendant's affirmative defenses are rejected. The limitation of "
    "liability clause is unenforceable as applied to the defendant's gross negligence in this matter, "
    "consistent with Gross v. Sweet, 49 N.Y.2d at 106. The plaintiff's failure-to-mitigate "
    "argument partially succeeds: damages are reduced by 15% for the plaintiff's delay in seeking "
    "alternative service providers after the initial breach. "
    "JUDGMENT: Judgment is entered in favor of the Plaintiff in the amount of $1,069,525, "
    "representing $1,258,265 in proven damages, reduced by 15% for failure to mitigate, "
    "plus pre-judgment interest at the statutory rate of 9% per annum from the date of first breach. "
    "Each party shall bear its own attorneys' fees absent a showing of bad faith."
)

_RESPONSE_BANK: dict[str, dict[str, str]] = {
    "OPENING": {
        "PLAINTIFF": _CIVIL_PLAINTIFF_OPENING,
        "DEFENDANT": _CIVIL_DEFENDANT_OPENING,
        "LEGAL_RESEARCH": _LEGAL_RESEARCH_OPENING,
    },
    "EVIDENCE": {
        "EVIDENCE_ANALYST": _EVIDENCE_ANALYSIS,
        "PLAINTIFF": (
            "The documentary evidence submitted by the plaintiff establishes a clear and unbroken chain "
            "from contractual obligation to breach to measurable harm. Exhibit A, the signed Master "
            "Services Agreement, is self-authenticating under FRE 902(9) as a commercial instrument. "
            "Exhibits B through F — the defendant's own service incident reports — are admissible as "
            "party-opponent admissions and conclusively establish the duration and severity of the "
            "service disruptions. The plaintiff's damages are not speculative: Exhibit G, prepared "
            "by a CPA with specialized expertise in technology business valuations, applies the "
            "established 'before and after' methodology and quantifies lost revenue with precision."
        ),
        "DEFENDANT": (
            "The plaintiff's evidence package suffers from three fundamental deficiencies. First, "
            "Exhibits H through K were produced four days after the court-ordered discovery deadline "
            "and should be excluded under FRCP 37(c)(1). Second, the plaintiff's damages expert "
            "relied on revenue projections prepared by the plaintiff's own management — a classic "
            "circular methodology that courts have repeatedly rejected. See Schonfeld v. Hilliard, "
            "218 F.3d 164 (2d Cir. 2000). Third, the defendant's service logs — produced in full "
            "in discovery — demonstrate that 73% of the downtime events were attributable to the "
            "plaintiff's own misconfigured API calls, not to any failure in the defendant's infrastructure."
        ),
    },
    "CROSS_EXAMINATION": {
        "PLAINTIFF": _CROSS_EXAMINATION_PLAINTIFF,
        "DEFENDANT": _CROSS_EXAMINATION_DEFENDANT,
        "JUDGE": (
            "The Court has several questions for both counsel. For the plaintiff: your damages model "
            "assumes zero mitigation efforts for the eleven months following the first breach. Please "
            "direct the Court to the record evidence that explains this delay. For the defense: you "
            "have asserted that the service disruptions fell within the contractually permitted "
            "maintenance windows, yet Exhibit 17 — your own customer-facing status page — shows "
            "disruptions beginning at 2:14 PM on a Tuesday, outside any scheduled window. Reconcile "
            "these facts. The Court is also concerned about the admissibility of the third-party audit "
            "report. Both parties should brief the business records exception under FRE 803(6) as it "
            "applies to reports prepared in anticipation of litigation. Briefing due in seven days."
        ),
    },
    "ARGUMENTS": {
        "PLAINTIFF": _ARGUMENTS_PLAINTIFF,
        "DEFENDANT": _ARGUMENTS_DEFENDANT,
        "LEGAL_RESEARCH": (
            "Supplemental authority submitted for the Court's consideration: The Seventh Circuit's "
            "recent decision in Innovate Corp. v. Cascade Systems, 91 F.4th 1122 (7th Cir. 2024) "
            "directly addresses the enforceability of limitation-of-liability clauses in commercial "
            "SaaS agreements. The court held that where the breaching party had actual knowledge of "
            "the potential magnitude of harm — as evidenced here by the defendant's own risk register "
            "produced in discovery — the clause is unenforceable as contrary to public policy. "
            "Additionally, the FTC's updated Unfair Methods of Competition Policy Statement (November "
            "2022) is relevant to the defendant's pricing conduct during the contract period. "
            "Finally, on the damages question, the Second and Seventh Circuits are aligned that lost "
            "profits projections based on pre-breach performance are sufficiently certain to support "
            "an award, resolving any circuit split concerns."
        ),
    },
    "NEGOTIATION": {
        "MEDIATOR": _NEGOTIATION_MEDIATOR,
        "PLAINTIFF": (
            "The plaintiff is prepared to engage in good-faith settlement discussions, recognizing "
            "the costs and uncertainty of continued litigation. However, any settlement must "
            "adequately compensate for the actual harm suffered — not merely the costs avoided. "
            "The plaintiff's minimum acceptable resolution includes: full compensation for the "
            "documented lost revenue of $1.05 million; reimbursement of $127,000 in direct "
            "remediation costs; and a meaningful structural remedy ensuring no recurrence. "
            "The plaintiff is open to the payment structure proposed by the mediator but requires "
            "the total consideration to reflect these core losses. We are also prepared to offer "
            "a covenant not to sue for any claims arising from the settlement period, and to "
            "consider a mutual release, provided the terms are equitable."
        ),
        "DEFENDANT": (
            "The defendant acknowledges the mediator's constructive framing and recognizes that "
            "a negotiated resolution may serve both parties better than continued litigation. "
            "The defendant is prepared to offer $310,000 as a lump-sum settlement, representing "
            "a significant premium above the contractual limitation-of-liability cap. This offer "
            "reflects the defendant's recognition of the relationship's commercial value and its "
            "desire to resolve this matter without further disruption. The defendant requests, "
            "in exchange, a full and final release of all claims, a mutual non-disparagement "
            "provision, and a joint press statement characterizing the resolution as mutually "
            "agreed. The defendant is not prepared to agree to any ongoing monitoring or "
            "structural remedies as a condition of settlement."
        ),
    },
    "JUDGMENT": {
        "JUDGE": _JUDGMENT,
        "EVIDENCE_ANALYST": (
            "For the Court's final evidentiary assessment: the plaintiff has met the burden of "
            "production on all admitted exhibits, and the cumulative weight of the documentary "
            "evidence — particularly the defendant's own incident reports, internal communications, "
            "and the authenticated financial data — establishes the core factual predicate for "
            "liability by a preponderance of the evidence. The damages calculation, while subject "
            "to the mitigation reduction identified in the Court's judgment, is methodologically "
            "sound and supported by admissible expert testimony that satisfied the Daubert "
            "reliability threshold. The defendant's documentary evidence on the maintenance "
            "window issue was internally inconsistent and is accorded minimal weight. "
            "I note for the record that the excluded late-produced exhibits, had they been "
            "timely produced, would likely have been admissible and potentially beneficial "
            "to the defense on the question of the plaintiff's own operational failures."
        ),
    },
}


# ── helpers ───────────────────────────────────────────────────────────────────

def _get_system(agent_type: str) -> str:
    from prompts.agent_prompts import AGENT_PROMPTS
    return AGENT_PROMPTS.get(agent_type, f"You are a {agent_type} in a legal proceeding.")

def _build_messages(agent_type: str, user_prompt: str) -> list[dict]:
    return [
        {"role": "system", "content": _get_system(agent_type)},
        {"role": "user",   "content": user_prompt},
    ]


# ── LLMService ────────────────────────────────────────────────────────────────

class LLMService:
    """Reads provider/model/key from the global config_manager singleton on
    every call, so changes made via POST /api/config take effect immediately
    without restarting the server.
    """

    # ── public sync (batch debate) ────────────────────────────────────────────

    def generate_response(self, agent_type: str, prompt: str, context: dict) -> str:
        from services.config_manager import OPENAI_COMPATIBLE_PROVIDERS, get_config
        cfg = get_config()
        if cfg.provider in OPENAI_COMPATIBLE_PROVIDERS or cfg.base_url:
            return self._openai_sync(cfg.api_key, cfg.model, agent_type, prompt, cfg.base_url, cfg.api_type)
        if cfg.provider == "anthropic":
            return self._anthropic_sync(cfg.api_key, cfg.model, agent_type, prompt)
        if cfg.provider == "qwen":
            return self._qwen_sync(cfg.api_key, cfg.model, agent_type, prompt)
        return self._mock(agent_type, context)

    # ── public async generator (SSE stream) ──────────────────────────────────

    async def stream_response(self, agent_type: str, prompt: str, context: dict) -> AsyncIterator[str]:
        from services.config_manager import OPENAI_COMPATIBLE_PROVIDERS, get_config
        cfg = get_config()
        if cfg.provider in OPENAI_COMPATIBLE_PROVIDERS or cfg.base_url:
            async for chunk in self._openai_stream(cfg.api_key, cfg.model, agent_type, prompt, cfg.base_url, cfg.api_type):
                yield chunk
            return
        if cfg.provider == "anthropic":
            async for chunk in self._anthropic_stream(cfg.api_key, cfg.model, agent_type, prompt):
                yield chunk
            return
        if cfg.provider == "qwen":
            async for chunk in self._qwen_stream(cfg.api_key, cfg.model, agent_type, prompt):
                yield chunk
            return
        async for chunk in self._mock_stream(agent_type, context):
            yield chunk

    # ── OpenAI ────────────────────────────────────────────────────────────────

    def _openai_sync(self, api_key: str, model: str, agent_type: str, prompt: str, base_url: str = "", api_type: str = "openai-chat") -> str:
        import openai
        client = openai.OpenAI(api_key=api_key or "local", base_url=base_url or None)
        if api_type == "openai-responses":
            resp = client.responses.create(
                model=model,
                input=[
                    {"role": "system", "content": _get_system(agent_type)},
                    {"role": "user", "content": prompt},
                ],
                max_output_tokens=1024,
            )
            output_text = getattr(resp, "output_text", None)
            if output_text:
                return output_text
            output = getattr(resp, "output", None) or []
            parts: list[str] = []
            fallback_parts: list[str] = []
            for item in output:
                for content in getattr(item, "content", []) or []:
                    text = getattr(content, "text", None)
                    content_type = getattr(content, "type", "")
                    if text and content_type == "output_text":
                        parts.append(text)
                    elif text:
                        fallback_parts.append(text)
            return "".join(parts or fallback_parts)
        resp = client.chat.completions.create(
            model=model, messages=_build_messages(agent_type, prompt),  # type: ignore[arg-type]
            temperature=0.7, max_tokens=1024,
        )
        return resp.choices[0].message.content or ""

    async def _openai_stream(self, api_key: str, model: str, agent_type: str, prompt: str, base_url: str = "", api_type: str = "openai-chat") -> AsyncIterator[str]:
        import openai
        client = openai.OpenAI(api_key=api_key or "local", base_url=base_url or None)
        if api_type == "openai-responses":
            stream = client.responses.create(
                model=model,
                input=[
                    {"role": "system", "content": _get_system(agent_type)},
                    {"role": "user", "content": prompt},
                ],
                max_output_tokens=1024,
                stream=True,
            )
            for event in stream:
                if getattr(event, "type", "") == "response.output_text.delta":
                    delta = getattr(event, "delta", "")
                    if delta:
                        yield delta
            return
        with client.chat.completions.create(
            model=model, messages=_build_messages(agent_type, prompt),  # type: ignore[arg-type]
            temperature=0.7, max_tokens=1024, stream=True,
        ) as stream:
            for chunk in stream:
                delta = chunk.choices[0].delta.content
                if delta:
                    yield delta

    # ── Anthropic ─────────────────────────────────────────────────────────────

    def _anthropic_sync(self, api_key: str, model: str, agent_type: str, prompt: str) -> str:
        import anthropic
        client = anthropic.Anthropic(api_key=api_key)
        msg = client.messages.create(
            model=model, max_tokens=1024, system=_get_system(agent_type),
            messages=[{"role": "user", "content": prompt}],
        )
        return msg.content[0].text  # type: ignore[union-attr]

    async def _anthropic_stream(self, api_key: str, model: str, agent_type: str, prompt: str) -> AsyncIterator[str]:
        import anthropic
        client = anthropic.Anthropic(api_key=api_key)
        with client.messages.stream(
            model=model, max_tokens=1024, system=_get_system(agent_type),
            messages=[{"role": "user", "content": prompt}],
        ) as stream:
            for text in stream.text_stream:
                yield text

    # ── Qwen / DashScope ──────────────────────────────────────────────────────

    def _qwen_sync(self, api_key: str, model: str, agent_type: str, prompt: str) -> str:
        import dashscope
        from dashscope import Generation
        dashscope.api_key = api_key
        resp = Generation.call(
            model=model,
            messages=[{"role": "system", "content": _get_system(agent_type)},
                      {"role": "user",   "content": prompt}],
        )
        return resp.output.text

    async def _qwen_stream(self, api_key: str, model: str, agent_type: str, prompt: str) -> AsyncIterator[str]:
        import dashscope
        from dashscope import Generation
        dashscope.api_key = api_key
        responses = Generation.call(
            model=model,
            messages=[{"role": "system", "content": _get_system(agent_type)},
                      {"role": "user",   "content": prompt}],
            stream=True, incremental_output=True,
        )
        prev_len = 0
        for resp in responses:
            text: str = resp.output.text or ""
            if len(text) > prev_len:
                yield text[prev_len:]
                prev_len = len(text)

    # ── Mock ──────────────────────────────────────────────────────────────────

    def _mock(self, agent_type: str, context: dict) -> str:
        case_type: str = context.get("case_type", "CIVIL")
        round_type: str = context.get("round_type", "OPENING")
        if round_type == "OPENING":
            case_bank = _OPENING_RESPONSES.get(case_type, _OPENING_RESPONSES["CIVIL"])
            if agent_type in case_bank:
                return case_bank[agent_type]
        round_bank = _RESPONSE_BANK.get(round_type, {})
        if agent_type in round_bank:
            return round_bank[agent_type]
        return (
            f"As {agent_type} in this {case_type} matter, I submit the following analysis "
            f"for round {round_type}. The facts as established support the position advanced "
            f"herein under applicable law."
        )

    async def _mock_stream(self, agent_type: str, context: dict) -> AsyncIterator[str]:
        import asyncio
        words = self._mock(agent_type, context).split(" ")
        for i, word in enumerate(words):
            yield word + (" " if i < len(words) - 1 else "")
            await asyncio.sleep(0.025)
