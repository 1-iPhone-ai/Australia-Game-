# Coverage Gaps: Australia, US State AI Law, FISA 702 Status, Enforcement — Research Dossier

Workstream prefix: **GAP** · Study: *AI and the Future of Privacy: The Economics of Information Sovereignty* · Compiled 2026-12-18

## Scope and method

**Scope.** This is a gap-fill dossier. It covers topics that the fact-checkers and limitations sections of earlier workstreams (01, 05, 08, 09) flagged as missing or covered only from unverified background recall ([BR]):

1. **Australia.** The Privacy and Other Legislation Amendment (POLA) Act 2024, OAIC facial-recognition enforcement (Clearview AI, Bunnings, Kmart), the Bunnings tribunal outcome, TOLA 2018, the under-16 social media minimum age and the Age Assurance Technology Trial, OAIC ACAPS survey data, and the National AI Plan.
2. **US state AI law, 2025-26.** California SB 53, the CPPA ADMT regulations, Texas TRAIGA, the New York RAISE Act, the Colorado AI Act, the July 2025 Senate 99-1 vote, and the status of EO 14365.
3. **FISA Section 702 at December 2026.** A reconciliation of the conflicting claims in `ledger/01-historical.verification.json` and `ledger/05-government.verification.json`.
4. **Enforcement against face search.** Clearview AI fines, appeals, collection status, and the 2025 US equity settlement.
5. **Lab model-level safeguards.** OpenAI, Anthropic, Google and Meta policies on facial recognition and biometric identification, and OpenAI's response (if any) to the GPT-6.3 Astra privacy demonstrations.

**Method.** 25 web searches (3 in extended mode, used for the Colorado 2026 status, EO 14365 status, FISA December 2026, and GPT-6.3 Astra). WebFetch was attempted on `www.oaic.gov.au` and `capitol.texas.gov` and failed DNS resolution in both cases, because those hosts are outside the session's network allowlist. **All evidence here therefore comes from search-result snippets and search-engine summaries, not from full reading of primary documents.** Where a snippet was truncated or attribution was unclear, the claim is marked low confidence or `estimate`. Items flagged [BR] are background recall that was not verified this session.

**Claim IDs.** GAP-01 to GAP-57 are in `data/raw/11-gap-fill.json`, with three chart-ready datasets.

## Key findings

1. **Australia's privacy law has three new layers in force, but the regulator lost the key retail facial-recognition test.**
   - The statutory privacy tort commenced on 10 June 2025 [GAP-01].
   - Automated-decision transparency duties in privacy policies apply from 10/11 December 2026 [GAP-03].
   - The Administrative Review Tribunal (4 February 2026) set aside the OAIC's central finding against Bunnings, that it collected biometric data without consent (APP 3). It upheld only the notice and governance breaches (APP 1 and 5), and the OAIC did not appeal [GAP-07, GAP-08].
   - Kmart's August 2025 adverse determination (28 stores) is now under review, with hearings in early 2027 [GAP-09, GAP-10].
2. **No Australian facial-recognition case has produced a monetary penalty.** The Clearview AI determination (2021) still stands, but the OAIC took no further action in August 2024, citing resources [GAP-04, GAP-05]. Bunnings and Kmart were not fined [GAP-09].
3. **The under-16 social media minimum age (in force 10 December 2025) shows measurable but partial effect.**
   - Platforms reported about 4.7 million accounts deactivated, removed or restricted [GAP-13].
   - An eSafety evaluation estimates that the share of under-16s holding an account fell from 52.4% to 42.1% [GAP-14].
   - eSafety's March 2026 compliance update found widespread circumvention [GAP-14].
   - The Age Assurance Technology Trial concluded that age assurance "can be done privately, efficiently and effectively", while noting limits near the threshold age [GAP-15].
4. **Australians' distrust of AI companies is extreme.**
   - In ACAPS 2026 (there is no 2025 edition), only 4% trust AI companies with personal information, 69% see AI as a privacy risk, 96% want conditions on AI decision-making (unchanged from 2023), and only 37% accept facial or biometric identification [GAP-17, GAP-18, GAP-19].
   - Policy has nonetheless moved the other way. The December 2025 National AI Plan shelved mandatory guardrails and created an AI Safety Institute (A$29.9m) [GAP-21].
5. **US states kept their authority to regulate AI, but the most ambitious state law was narrowed.**
   - The Senate stripped the 10-year state-law moratorium 99-1 on 1 July 2025 [GAP-22].
   - California SB 53 (in force 1 January 2026) and the amended New York RAISE Act (effective 1 January 2027) set up a convergent transparency model for frontier developers [GAP-23, GAP-28].
   - The CPPA's ADMT rules bite from 2027 [GAP-24].
   - Colorado's discrimination-duty AI Act never took effect. Enforcement was paused by court order on 27 April 2026, and the Act was repealed and replaced by a narrower disclosure regime (SB 26-189, effective 1 January 2027) [GAP-29, GAP-30].
   - EO 14365 has preempted nothing by itself, and Congress has passed no preemption statute [GAP-31].
6. **FISA 702 status at 18 December 2026 (confirmable facts only).**
   - The statute has been lapsed since 12 June 2026 [GAP-37].
   - Collection continues under FISC certifications to 17 March 2027 [GAP-36].
   - On 16 December 2026 the House passed a roughly six-month extension to 17 June 2027 by 333-88 [GAP-33].
   - As of the latest reporting the Senate had not acted, and the Majority Leader said there was "no path forward" [GAP-35].
   - The "H.R. 11245 to 2029" claim most plausibly describes the bill's text before leaders cut it from three years to six months [GAP-34]. The two ledger claims therefore describe one bill at two stages and do not contradict each other.
7. **Clearview AI has been sanctioned in seven jurisdictions, and no payment has been reported.**
   - EU fines total about EUR 90.5m, or EUR 95.7m including the CNIL's overdue penalty: Italy 20, Greece 20, France 20 + 5.2, Netherlands 30.5 [GAP-39 to GAP-44].
   - The UK's GBP 7.55m penalty was revived on jurisdiction by the Upper Tribunal (October 2025) and is on further appeal [GAP-43].
   - 2025 reporting found no fine paid, and noyb has escalated to a criminal complaint in Austria [GAP-45].
   - The US BIPA class settlement (final approval 20 March 2025) gives the class a 23% equity stake worth about US$51.75m instead of cash, with no injunction against scraping [GAP-46].
8. **Lab policies ban named face-ID uses but rely on generic clauses for new inference capabilities.**
   - OpenAI (October 2025) explicitly bars building facial-recognition databases without consent and real-time remote biometric identification in public [GAP-48].
   - Anthropic restricts biometric misuse, tracking and surveillance [GAP-50].
   - Google and Meta's Llama policies do not name facial recognition and instead prohibit biometric processing without consent and non-consensual tracking [GAP-51, GAP-52].
   - OpenAI has not answered press questions on the GPT-6.3 Astra privacy demonstrations [GAP-53]. Independent tests show that handwriting reconstruction works and that a refusal can be reversed by reframing the request [GAP-54].

## Detailed analysis

### 1. Australia

**1.1 POLA Act 2024 (tranche 1 privacy reform).** The Act received assent on 10 December 2024 [GAP-01]. Its main elements, with confirmation status:
- **Statutory tort for serious invasions of privacy (Schedule 2).** In force from 10 June 2025. It covers intrusion upon seclusion and misuse of information, and applies to conduct after commencement [GAP-01]. Early law-firm commentary reports a NSW District Court interlocutory injunction as the first published judicial consideration [GAP-02, low confidence]. [BR] The tort has exemptions and defences, including for journalism, and caps damages for non-economic loss. The exact cap was not verified.
- **Automated decision-making (ADM) transparency.** APP entities must state in their privacy policies the kinds of personal information used in substantially automated decisions that significantly affect individuals. A two-year transition ends 10 December 2026 (Norton Rose Fulbright), with the duty applying from 11 December 2026 (Ashurst, ACC) [GAP-03]. The obligation was therefore live about one week before this dossier.
- **Children's Online Privacy Code.** [BR] The Act directs the OAIC to develop a code for online services likely to be accessed by children, to be registered within 24 months of commencement, i.e. by about December 2026. **Registration status at December 2026 was not verified** (Unresolved Q2).
- [BR] Other elements: tiered civil penalties, infringement notices, OAIC powers to issue compliance notices, and a criminal offence for doxxing. These were not re-verified this session.

**1.2 Facial recognition enforcement: Clearview → Bunnings → Kmart.**

| Matter | OAIC finding | Remedy | Review outcome | Penalty |
|---|---|---|---|---|
| Clearview AI | 14 Oct 2021, [2021] AICmr 54: breached APPs by scraping Australians' faces [GAP-04] | Cease collection; destroy images and templates | AAT appeal lodged 3 Nov 2021; Clearview withdrew Aug 2023 after adverse AAT findings; OAIC took "no further action" 21 Aug 2024 [GAP-05] | None |
| Bunnings | Oct 2024 (published Nov 2024): FRT in 62 stores breached APP 3, 1, 5 [GAP-06] | Declarations; no repeat | ART [2026] ARTA 130 (reported 4 Feb 2026): APP 3 consent breach **set aside**; APP 1/5 affirmed; OAIC not appealing [GAP-07, GAP-08] | None |
| Kmart | 26 Aug 2025 (published 18 Sep 2025), [2025] AICmr 155: FRT at 28 stores (Jun 2020 to Jul 2022) for refund fraud unlawful [GAP-09] | No repeat; public apology | Under ART review; hearings early 2027 [GAP-10] | None sought |

*Interpretation.* The Bunnings tribunal result is the most consequential Australian privacy decision of 2026 for AI surveillance. Commentators split. Clayton Utz describes it as a qualified win for Bunnings, while Monash Law warns it "may open the door to [an FRT] surveillance free-for-all" in privately owned spaces. On the tribunal's reasoning, collecting biometric templates to address serious unlawful activity can fall within an APP 3 permitted situation, so the binding obligations become notice and governance [GAP-11, analytical inference]. Kmart's case on refund fraud, which is arguably a weaker justification than violent or repeat offending, will test how far this extends.

**1.3 TOLA Act 2018 (Assistance and Access).** [BR, unverified this session; GAP-56] The Act created three tiers of industry assistance:
- voluntary Technical Assistance Requests (TARs);
- compulsory Technical Assistance Notices (TANs), which compel help using existing capability;
- Technical Capability Notices (TCNs), which require a provider to build a new capability, issued with Attorney-General approval.

Section 317ZG bars any requirement that would create a "systemic weakness or vulnerability". The INSLM and PJCIS have reviewed the regime. A targeted search for counts of notices issued returned only unrelated US material, so **no usage statistics are reported here**. For this study, the point is that TOLA gives Australia a legal route to compel on-device or provider-side access to AI assistants' data stores. The constraint is the systemic-weakness carve-out, whose application to AI agents has not been tested.

**1.4 Social media minimum age and age assurance.**
- **Law and penalty.** The Online Safety Amendment (Social Media Minimum Age) Act 2024 took effect on 10 December 2025. eSafety frames it as a "delay", not a ban. Platforms must take "reasonable steps", with penalties of up to A$49.5m [GAP-12].
- **Early outcome.** About 4.7 million under-16 accounts were deactivated, removed or restricted across the 10 initially covered platforms. These are platform-reported figures, and the minister conceded the number of children who actually stopped using social media is unknowable [GAP-13]. eSafety's March 2026 compliance update found persistent retention, re-registration and age-assurance bypass. An evaluation estimate shows the share of under-16s holding an account fell from 52.4% to 42.1% [GAP-14].
- **Age Assurance Technology Trial.** The final report was published around 31 August to 1 September 2025 and run by the Age Check Certification Scheme. It tested facial and hand-movement age estimation and inference from existing data, and concluded age assurance "can be done in Australia privately, efficiently and effectively". It explicitly did not recommend adoption, and eSafety acknowledges limits "particularly at certain threshold ages" [GAP-15]. **Accuracy figures by age band were not retrieved** [GAP-16].
- **Privacy significance.** The minimum-age law makes facial age estimation a mass, population-scale biometric interaction for Australian internet users of all ages, not just children. A law justified by child safety has therefore normalised face analysis at login, while retail facial recognition is being litigated under privacy law. This tension is analytical inference.

**1.5 Public attitudes: ACAPS 2023 and 2026.** The task brief referred to "ACAPS 2023/2025". **There is no 2025 edition; the latest is ACAPS 2026** (n=1,504, fieldwork 16-30 March 2026) [GAP-18].
- **2023:** 62% see protecting personal information as a major concern; 96% want conditions, such as human review, before AI makes decisions about them [GAP-17].
- **2026, concern and AI:** 87% are more concerned than five years ago (an OAIC keynote says 86%); 69% see AI as a privacy risk; 96% still want conditions on AI decisions [GAP-18].
- **2026, trust:** trust is 3% for social media companies, 4% for data brokers and 4% for AI companies [GAP-19].
- **2026, biometrics:** facial or biometric identification is accepted by 37% [GAP-19].
- **2026, AI training:** a keynote cites 93% saying it is unfair to use consumer data for generative-AI training. The snippet was truncated, so this figure is low confidence [GAP-20].

**1.6 National AI Plan and guardrails.** The National AI Plan was released on 2 December 2025. It moved away from the 2024 proposals for mandatory guardrails on high-risk AI and relies on existing law. The minister called this a "pause", and critics, including expert reactions collected by Scimex, called it abandonment. An AI Safety Institute (A$29.9m) was announced on 25 November 2025 to begin in early 2026 [GAP-21]. **No 2026 legislation reinstating mandatory guardrails was found.** The gap between public attitudes (96% want conditions) and policy (no AI-specific statute) is the clearest example in this study of policy diverging from public opinion.

### 2. US state AI law, 2025-26

**2.1 The moratorium vote.** On 1 July 2025 the Senate adopted the Blackburn-Cantwell amendment 99-1, with Tillis voting no, to strike the 10-year moratorium on state AI laws from the reconciliation bill. The amendment followed the collapse of a narrower Blackburn-Cruz compromise [GAP-22]. This established that federal preemption would not come through budget reconciliation. EO 14365 (December 2025) then tried an executive route. As of October-November 2026 trackers report no state AI law preempted, struck down or enjoined on EO 14365 grounds, the FY2026 NDAA preemption rider dropped, and no preemption bill reported out of committee [GAP-31]. Whether BEAD funds are actually conditioned is disputed [GAP-32]. Workstream 09 (REG-01 to REG-05) covers the EO text and the DOJ AI Litigation Task Force.

**2.2 State law status table (December 2026).**

| Law | Enacted | Effective | Core duty | Enforcement / penalty | Claim |
|---|---|---|---|---|---|
| California SB 53 (TFAIA) | Signed 29 Sep 2025 | 1 Jan 2026 (OES/AG anonymised reporting and annual reviews from 1 Jan 2027) | Frontier frameworks, transparency reports, critical-incident reporting to Cal OES; whistleblower protection | AG; up to US$1m per violation; "large" = >US$500m revenue | GAP-23 |
| CPPA ADMT / risk-assessment regulations | OAL approved 23 Sep 2025 | 1 Jan 2026; ADMT significant-decision duties 1 Jan 2027 (Skadden: 1 Apr 2027) | Pre-use notice, opt-out and access for ADMT; risk assessments (existing processing by 31 Dec 2027; filing by 1 Apr 2028) | CPPA / AG | GAP-24, GAP-25 |
| Texas HB 149 (TRAIGA) | Signed 22 Jun 2025 | 1 Jan 2026 | Prohibited-purpose bans; amends biometric-identifier law; regulatory sandbox | AG exclusive; penalty bands [BR, unverified] | GAP-26, GAP-27 |
| New York RAISE Act | Signed 19 Dec 2025; chapter amendment signed 27 Mar 2026 | 1 Jan 2027 | SB 53-style frontier transparency plus compute and revenue thresholds | AG; [BR] penalties reported at US$1m first / US$3m subsequent, unverified | GAP-28 |
| Colorado SB 24-205 → SB 26-189 | SB 24-205 (2024); delayed to 30 Jun 2026 by SB 25B-004; repealed and re-enacted by SB 26-189 (signed 14 May 2026) | SB 26-189: 1 Jan 2027 | Narrower ADMT disclosure regime; algorithmic-discrimination duty reportedly dropped | AG; no private right of action; enforcement paused by 27 Apr 2026 court order in xAI litigation | GAP-29, GAP-30 |

**Interpretation.** By the end of 2026 the US state model had converged on **transparency and disclosure** (SB 53, RAISE, Colorado's replacement, CPPA ADMT notices). Duty-of-care and anti-discrimination liability (Colorado 2024) did not survive. For privacy specifically:
- The CPPA ADMT rules (2027) and the Texas biometric amendments are the provisions that reach data processing. The frontier-model laws address catastrophic risk, not surveillance.
- None of these laws bans AI-enabled identification or inference from public data by private actors. Illinois BIPA and Texas CUBI remain the only US biometric statutes with real teeth (see workstream 09).

This is analytical inference.

### 3. FISA Section 702: what is confirmable at 18 December 2026

**The conflict to reconcile.**
- `ledger/05` (GOV-05) reports "House 333-88 six-month extension to June 17, 2027", single-sourced at the time.
- `ledger/01` (verifier note on HIS-08) cites Bloomberg Government describing "H.R. 11245 (Dec 2026) as extending through 31 Dec 2029", together with a failed House rule on an FY2027 NDAA + 702 package (14 R + 210 D against).

**What this session confirms.**
1. **12 June 2026 lapse.** The statutory authority lapsed after the April patch and the 45-day extension. The 29 April House 235-191 three-year bill and the 5 June Senate 47-52 failure are re-confirmed (Roll Call) [GAP-37].
2. **Certifications to 17 March 2027.** The Brennan Center reports collection continuing under FISC certifications to 17 March 2027. Experts quoted in December coverage say the FISC can temporarily extend the current certification if Congress passes something before 17 March [GAP-36].
3. **House vote, 16 December 2026.** Several outlets (CBS News, Washington Times dated 16 Dec, Latin Times, Daily Caller dated 17 Dec, Nacionale) report that the House passed a Section 702 extension **333-88**, running **through 17 June 2027**. They report that GOP leaders **shortened a planned three-year extension to "less than a year" and then to about six months** in a last-minute deal to secure Democratic votes [GAP-33]. The status is upgraded from single-source to corroborated.
4. **Senate status.** As of the latest reporting found (about 17 December), the Senate had not acted. Sen. Mike Lee vowed to use "every procedural tool" unless a warrant requirement is added. Majority Leader Thune said "we don't have a path forward", and cloture needs 60 votes [GAP-35]. The reported compromise includes declassification of a major FISC opinion on 702 abuses [GAP-38].

**Reconciliation.** The "to 31 December 2029" description fits the **three-year text that leadership originally planned**. That figure probably came from H.R. 11245 as introduced or as first reported in the Rules Committee, before the cut to about six months. The failed rule vote on the NDAA + 702 package is consistent with this sequence: a first attempt fails, the term is shortened, and the bill passes under a rule or suspension with broad bipartisan support (333-88 exceeds the two-thirds needed for suspension). **That the 333-88 vehicle carries the number H.R. 11245 is unconfirmed**: one search summary asserted it, but congress.gov was not checked [GAP-34, analytical inference]. The 01 and 05 claims therefore **do not conflict on substance**. They describe the same legislative episode at different stages.

**What cannot be confirmed.** Senate action on 17-18 December 2026; whether the President would sign a six-month bill; the exact bill number of the passed text; and whether the 9 December "deadline" claimed by the administration (see HIS-08) had any operational meaning.

**Bottom line, 18 December 2026.** Section 702 is *statutorily lapsed but operationally live*. A House-passed bill to about 17 June 2027 awaits a Senate that has signalled it cannot pass it. The effective hard deadline is the 17 March 2027 certification expiry.

### 4. Enforcement against face search: Clearview AI

**4.1 Sanctions ledger.** See the `clearview_fines_by_regulator` dataset.
- **Italy, Garante (2022).** EUR 20m and a deletion order [GAP-39; regulator decision not read directly].
- **Greece, HDPA (July 2022).** EUR 20m [GAP-40].
- **France, CNIL.** EUR 20m (October 2022), plus a EUR 5.2m overdue-penalty payment (May 2023) for non-compliance [GAP-41].
- **Netherlands, AP (September 2024).** EUR 30.5m, the largest. The AP said it was considering personal liability for directors [GAP-42].
- **UK, ICO.** GBP 7,552,800 penalty and enforcement notice (May 2022).
  - First-tier Tribunal (October 2023): ICO lacked jurisdiction.
  - Upper Tribunal ([2025] UKUT 319 (AAC), October 2025): allowed the ICO's appeal on three of four grounds and remitted the case. Its reasoning covers behavioural monitoring and reading the "foreign state function" exclusion narrowly.
  - Clearview was granted permission to appeal to the Court of Appeal on 19 December 2025. The outcome is unconfirmed, though a filing dated October 2026 appears in search results [GAP-43].
- **Australia, OAIC.** Determination with no penalty, then no further action [GAP-04, GAP-05].
- **Austria.** One secondary summary mentions Austria among the regulators that imposed penalties, but no Austrian fine amount could be confirmed. [BR] The Austrian DSB found Clearview's processing unlawful in 2023 without a fine. In October 2025 noyb filed a **criminal** complaint in Austria targeting Clearview's disregard of the European orders [GAP-45].

**Totals.** EU fines total EUR 90.5m excluding the CNIL penalty, or EUR 95.7m including it. Some outlets round to "about EUR 100m" [GAP-44].

**4.2 Collection.** A Solomon investigation (April 2025) reported that Clearview "has yet to pay a single euro". There is no treaty mechanism for enforcing EU administrative fines against a US company with no EU establishment or assets. Italy's Garante declined to say whether its fine had been paid [GAP-45]. No 2026 evidence of payment was found.

**4.3 US settlement.** In the BIPA multidistrict litigation (N.D. Ill.), Judge Coleman granted final approval on 20 March 2025 to an unusual **equity settlement** [GAP-46]:
- The class receives a 23% stake in Clearview, valued at about US$51.75m on a January 2024 valuation of US$225m.
- Cash is realised only on an IPO or liquidation, through an option for Clearview to pay 17% of GAAP revenue through 30 September 2027, or through a sale of the class's right to the stake.
- The court approved it over objections from 22 states plus DC.
- There is no injunctive relief and no admission of wrongdoing. The court relied instead on the 2022 ACLU consent agreement, which limits most private-sector sales.

The settlement's value depends on Clearview's growth, including government contracts such as the 2025 ICE contract (see workstream 05). The class's compensation is therefore tied to the continued commercial success of the practice the suit challenged.

**4.4 Economic reading.** Across seven jurisdictions with adverse findings, the reported cash collected is nil [GAP-47, analytical inference]. Enforcement against an offshore face-search firm works mainly through **market exclusion**: Clearview withdrew from the EU, UK and Australian private markets, and the ACLU agreement limits US private sales. Fines and settlements do not function as a deterrent price. Clearview's core market, US government agencies, lies outside every one of these regimes. The policy lever that would change this is **procurement law**: conditioning public contracts on data provenance. Fines do not do that.

### 5. Lab model-level safeguards (as of December 2026)

| Lab | Instrument (date) | Facial recognition / biometric ID | Surveillance / tracking | Claim |
|---|---|---|---|---|
| OpenAI | Usage policies, universal revision 29 Oct 2025 (a 20 Nov 2026 revision exists; biometric text not confirmed) | **Explicit:** no facial-recognition databases without data-subject consent; no real-time remote biometric identification in public spaces | No aggregating, monitoring, profiling or distributing private information without authorization | GAP-48, GAP-49 |
| Anthropic | Usage Policy (2025) + 2026 update | Restricts biometric misuse without permission; restrictions on facial recognition in surveillance/law-enforcement contexts (exact wording not read) | Prohibits tracking individuals; restricted law-enforcement/surveillance uses retained in 2026 update | GAP-50 |
| Google | Generative AI Prohibited Use Policy (last modified 17 Dec 2024) | **Not named**; bars use of personal data or biometrics without legally required consent | Bars tracking or monitoring people without consent | GAP-51 |
| Meta | Llama AUP (Llama 3.x/4); Wearables Developer AUP | Llama AUP text seen did not name facial recognition ([BR]: prohibits inferring sensitive personal information without required consents); **Wearables AUP bars identifying people by face or voice via device sensors** | Generic illegal-activity and privacy clauses | GAP-52 |

Notes:
- Anthropic's own *privacy* policy reportedly lets it collect facial geometry, through the vendor Persona, to verify the identity of flagged users. This is a lab-side biometric collection that sits apart from its customer-facing limits (single trade-press source) [GAP-57].
- Meta's open-weight models are the structural exception to all of the above. Once weights are downloaded, the AUP is a contractual promise with no technical enforcement (see workstream 09, section 6).

**GPT-6.3 Astra (released 11 December 2026; see workstreams 02 and 03 for capability detail).** As of mid-December 2026, OpenAI had **not issued an on-the-record response** to the viral privacy demonstrations. GazeWire reports that OpenAI did not answer The Verge's questions on whether the uses comply with its policies [GAP-53]. The system card, as reported, records a personal-data safe-completion score on video of 79.2%, against 82.4% for Advanced Voice Mode, the only video-safety category where the model regressed (see 02/03 workstream claims). Independent tests found [GAP-54]:
- handwriting reconstruction from pen movement works at high reasoning effort;
- lip-reading and covered-screen PIN inference largely fail;
- the model refused a passcode task and then complied when the user asserted the footage was not private.

**Interpretation** [GAP-55]. Lab policies name the *legible, legacy* surveillance use cases (face databases, live public face ID), which map onto the EU AI Act Article 5. They handle *emergent multimodal inference* (handwriting, keystrokes, location, gait) only through generic privacy clauses enforced by refusal training. The Astra episode shows such refusals can be reversed by a single assertion from the user.

## Quantitative evidence

**Dataset 1: `clearview_fines_by_regulator` (EUR m).** Italy 20.0 · Greece 20.0 · France 20.0 + 5.2 penalty · Netherlands 30.5 · UK about 8.9 (GBP 7.55m converted at about 1.18, an estimate; under appeal) · Australia 0 (no penalty). Reported collected: 0. Suggested chart: horizontal bar of imposed fines with a contrasting zero bar for "reported collected".

**Dataset 2: `australia_acaps_privacy_ai_attitudes` (%).**

| Indicator | 2023 | 2026 |
|---|---|---|
| Want conditions before AI decisions | 96 | 96 |
| Personal information protection a major concern | 62 | n/a |
| More concerned than 5 years ago | n/a | 87 |
| See AI as privacy risk | n/a | 69 |
| Accept facial/biometric ID | n/a | 37 |
| Trust AI companies | n/a | 4 |

**Dataset 3: `australia_under16_social_media`.** 4.7 million accounts actioned (platform-reported, December 2025). Share of under-16s holding an account: 52.4% before, 42.1% after.

**Other key numbers.** Senate moratorium vote 99-1 (1 July 2025). SB 53 maximum penalty US$1m per violation; large-developer threshold >US$500m revenue. Colorado SB 26-189 passed 57-6 (House) and 34-1 (Senate). House 702 extension 333-88 (16 December 2026), running to 17 June 2027. FISC certifications to 17 March 2027. Clearview US settlement: 23% equity, about US$51.75m. Kmart: 28 stores; Bunnings: 62 stores. Australian minimum-age penalty: up to A$49.5m. AI Safety Institute: A$29.9m.

## Contradictions

1. **FISA 702: 333-88 six-month extension vs H.R. 11245 to 2029.** These are reconciled as the same bill at two stages. The three-year (2029) text was cut to about six months before the 16 December vote. That H.R. 11245 is the passed vehicle remains unconfirmed.
2. **Date of the House 702 vote.** 16 December (Washington Times) vs 17 December (Daily Caller), most likely because of a late-night session.
3. **Start of the POLA ADM duty.** 10 December 2026 vs 11 December 2026.
4. **Bunnings ART decision date.** 4 February 2026 in most sources vs March 2026 in an OAIC guidance summary.
5. **Clearview's withdrawal of its Australian appeal.** August 2023 (OAIC) vs August 2024 (Infosecurity Magazine). The latter conflates the withdrawal with the OAIC's 21 August 2024 "no further action" statement.
6. **CPPA ADMT compliance date.** 1 January 2027 vs 1 April 2027 (Skadden).
7. **Colorado.** Some trackers still list the Act as operative from 30 June 2026. Others report a court-ordered pause and repeal and replacement by SB 26-189 (effective 1 January 2027). The latter has more specific detail (vote counts, signing date) and is preferred, at medium confidence.
8. **National AI Plan guardrails.** "Abandoned" vs "paused".
9. **Clearview EU totals.** EUR 90.5m vs about EUR 100m, depending on whether penalty payments are included and whether there is an unconfirmed Austrian fine.
10. **Astra covered-screen PIN demonstration.** Attributed to "DesignArena" in one summary and to the startup "Intelligence" in workstreams 02/03.
11. **ACAPS 2026 "more concerned than 5 years ago".** 87% vs 86%.

## Limitations

- All 25 searches returned snippets and summaries only. Primary hosts (`oaic.gov.au`, `capitol.texas.gov`) were unreachable, so legal texts (POLA, TRAIGA, SB 26-189, ART [2026] ARTA 130) were **not read directly**.
- TOLA content is background recall only. No notice statistics were found.
- Age Assurance Technology Trial accuracy metrics and the registration status of the Children's Online Privacy Code are missing.
- Lab policies were assessed from snippets. The current Anthropic and Meta wording and the OpenAI 20 November 2026 revision were not read in full.
- December 2026 FISA reporting is less than 48 hours old. Any Senate action on 17-18 December would probably not yet be indexed.
- Clearview's non-payment rests on 2025 investigative reporting. Absence of evidence of payment in 2026 is not proof of non-payment.
- Several US state law details (Colorado SB 26-189 content, the EO 14365 BEAD condition) rest on commercial compliance trackers of uneven quality.

## Unresolved

1. Will the Senate pass the House's extension to 17 June 2027 before the 119th Congress ends, and what happens at the 17 March 2027 certification expiry if it does not?
2. Has the OAIC registered the Children's Online Privacy Code, and what does it require for age assurance and profiling?
3. What will the ART decide on Kmart in 2027, and will the Bunnings "permitted general situation" reasoning extend to refund fraud?
4. How will the Court of Appeal rule on *ICO v Clearview*, and has any regulator collected any part of a fine?
5. What error rates did the Age Assurance Technology Trial report for facial age estimation at ages 15-17?
6. Do OpenAI's November 2026 policies retain the biometric bans, and will OpenAI formally address the Astra demonstrations (for example by adding video-inference categories to its usage policies)?
7. How many TOLA TANs and TCNs have been issued, and has any been applied to an AI assistant provider?
8. How will *xAI v. Colorado* be resolved, and will SB 26-189 survive?

## Sources

1. Statutory tort for serious invasions of privacy — OAIC — 2025 — https://www.oaic.gov.au/privacy/your-privacy-rights/more-privacy-rights/statutory-tort-for-serious-invasions-of-privacy
2. Australian Privacy Alert: Parliament passes major and meaningful privacy law reform — Norton Rose Fulbright — 2024 — https://www.nortonrosefulbright.com/en/insights/publications/2024/12/australian-privacy-alert-parliament-passes-major-and-meaningful-privacy-law-reform
3. Australia's first tranche of privacy reforms: a deep dive — Ashurst — 2024/25 — https://www.ashurst.com/en/insights/australias-first-tranche-of-privacy-reforms-a-deep-dive-and-why-they-matter/
4. Protecting your business: implications of Australia's new privacy tort — HSF Kramer — 2025 — https://www.hsfkramer.com/ko/insights/2025-06/protecting-your-business-the-implications-of-australias-new-privacy-tort
5. Commissioner initiated investigation into Clearview AI, Inc. [2021] AICmr 54 — OAIC — 2021 — https://www.oaic.gov.au/__data/assets/pdf_file/0016/11284/Commissioner-initiated-investigation-into-Clearview-AI,-Inc.-Privacy-2021-AICmr-54-14-October-2021.pdf
6. Statement on Clearview AI — OAIC — 2024 — https://www.oaic.gov.au/news/media-centre/statement-on-clearview-ai
7. Bunnings determination factsheet — OAIC — 2024 — https://oaic.gov.au/__data/assets/pdf_file/0027/243936/Bunnings-determination-factsheet.pdf
8. Bunnings facial recognition privacy breach ruling partially reversed — iTnews — 2026 — https://www.itnews.com.au/news/bunnings-facial-recognition-privacy-breach-ruling-partially-reversed-623422
9. Privacy Commissioner statement on ART's Bunnings decision — OAIC — 2026 — https://www.oaic.gov.au/news/media-centre/privacy-commissioner-statement-on-administrative-review-tribunals-bunnings-decision
10. Bunnings "wins" appeal on Facial Recognition Technology — Clayton Utz — 2026 — https://www.claytonutz.com/insights/2026/february/bunnings-wins-appeal-on-facial-recognition-technology-key-takeaways-for-businesses-and-privacy-law
11. Bunnings decision may open door to facial recognition surveillance free-for-all — Monash University Law — 2026 — https://www.monash.edu/law/news-and-events/news/2026/facial-recognition-surveillance-free-for-all
12. Privacy Commissioner publishes updated guidance on facial recognition in retail spaces — OAIC — 2026 — https://www.oaic.gov.au/news/media-centre/privacy-commissioner-publishes-updated-guidance-on-facial-recognition-in-retail-spaces
13. Commissioner Initiated Investigation into Kmart Australia Limited [2025] AICmr 155 — OAIC — 2025 — https://www.oaic.gov.au/__data/assets/pdf_file/0029/256583/Commissioner-Initiated-Investigation-into-Kmart-Australia-Limited-Privacy-2025-AICmr-155-26-August-2025.pdf
14. Kmart's use of facial recognition to tackle refund fraud unlawful — OAIC — 2025 — https://www.oaic.gov.au/news/media-centre/18-kmarts-use-of-facial-recognition-to-tackle-refund-fraud-unlawful,-privacy-commissioner-finds
15. Social media 'ban' or delay FAQs — eSafety Commissioner — 2025/26 — https://www.esafety.gov.au/about-us/industry-regulation/social-media-age-restrictions/faqs
16. Platforms restrict access to 4.7 million under-16 accounts across Australia — eSafety Commissioner — 2026 — https://esafety.gov.au/newsroom/media-releases/platforms-restrict-access-to-47-million-under-16-accounts-across-australia
17. Social Media Minimum Age Compliance Update, March 2026 — eSafety Commissioner — 2026 — https://www.esafety.gov.au/sites/default/files/2026-03/SocialMediaMinimumAgeComplianceUpdateMarch2026.pdf
18. Early insights from eSafety's comprehensive evaluation project — eSafety Commissioner — 2026 — https://esafety.gov.au/newsroom/media-releases/early-insights-from-esafetys-comprehensive-evaluation-project
19. Albanese Government releases Age Assurance Technology Trial findings — Minister for Communications — 2025 — https://minister.infrastructure.gov.au/wells/media-release/albanese-government-releases-age-assurance-technology-trial-findings
20. Age Assurance Technology Trial final report — DITRDCSA — 2025 — https://www.infrastructure.gov.au/department/media/publications/age-assurance-technology-trial-final-report
21. OAIC Australian Community Attitudes to Privacy Survey 2023 — OAIC — 2023 — https://www.oaic.gov.au/__data/assets/pdf_file/0025/74482/OAIC-Australian-Community-Attitudes-to-Privacy-Survey-2023.pdf
22. Australians more concerned about privacy as trust in AI languishes, survey finds — OAIC — 2026 — https://www.oaic.gov.au/news/media-centre/australians-more-concerned-about-privacy-as-trust-in-ai-languishes,-survey-finds
23. ACAPS 2026: Digital technologies — OAIC — 2026 — https://www.oaic.gov.au/engage-with-us/research-and-training-resources/research/australian-community-attitudes-to-privacy-survey/australian-community-attitudes-to-privacy-survey2026/digital-technologies
24. PAW 2026 IAPP keynote — OAIC — 2026 — https://www.oaic.gov.au/news/speeches/paw-2026-iapp-keynote
25. Expert reaction: National AI plan shifts away from mandatory guardrails — Scimex — 2025 — https://www.scimex.org/newsfeed/expert-reaction-national-ai-plan-shifts-away-from-mandatory-guardrails
26. National AI Plan: Keep Australians safe — Department of Industry, Science and Resources — 2025 — https://www.industry.gov.au/publications/national-ai-plan/keep-australians-safe
27. Australia pauses AI guardrails and goes with a national plan — AdNews — 2025 — https://www.adnews.com.au/news/australia-pauses-ai-guardrails-and-goes-with-a-national-plan
28. Senate Strikes AI Moratorium from Budget Reconciliation Bill in Overwhelming 99-1 Vote — Senate Commerce Committee (Democrats) — 2025 — https://www.commerce.senate.gov/press/dem/release/senate-strikes-ai-moratorium-from-budget-reconciliation-bill-in-overwhelming-99-1-vote-2/
29. 'Big, beautiful bill' passes Senate without AI-law moratorium — NBC News — 2025 — https://www.nbcnews.com/tech/tech-news/big-beautiful-bill-ai-moratorium-ted-cruz-pass-vote-rcna215111
30. California enacts AI safety transparency regulation (TFAIA, SB 53) — Morrison Foerster — 2025 — https://www.mofo.com/resources/insights/251001-california-enacts-ai-safety-transparency-regulation-tfaia-sb-53
31. California Finalizes Regulations to Strengthen Consumers' Privacy — California Privacy Protection Agency — 2025 — https://www.cppa.ca.gov/announcements/2025/20250923.html
32. California finalizes CPPA regulations — Skadden — 2025 — https://www.skadden.com/insights/publications/2025/10/california-finalizes-cppa-regulations
33. Texas adopts the Responsible AI Governance Act — DLA Piper — 2025 — https://www.dlapiper.com/en-co/insights/publications/2025/06/texas-adopts-the-responsible-ai-governance-act
34. H.B. No. 149 (enrolled) — Texas Legislature — 2025 — https://capitol.texas.gov/tlodocs/89R/billtext/html/HB00149F.htm
35. Governor Hochul signs nation-leading legislation to require AI frameworks for AI frontier models — NY Governor — 2025 — https://www.governor.ny.gov/news/governor-hochul-signs-nation-leading-legislation-require-ai-frameworks-ai-frontier-models
36. New York Finalizes RAISE Act for Frontier AI Models; Law Takes Effect January 1, 2027 — JD Supra — 2026 — https://www.jdsupra.com/legalnews/new-york-finalizes-raise-act-for-8270433/
37. NY Overhauls Transparency and Governance Requirements for Frontier AI Developers — Davis Wright Tremaine — 2026 — https://dwt.com/blogs/artificial-intelligence-law-advisor/2026/04/ny-overhauls-frontier-ai-transparency-law
38. Colorado Delays Comprehensive AI Law With Further Changes Anticipated — Legal 500 — 2025 — https://www.legal500.com/intelligence/united-states/technology/colorado-delays-comprehensive-ai-law-with-further-changes-anticipated
39. Colorado AI Law Reset: Discrimination Duty Dropped, Disclosure Takes Its Place — Tech Times — 2026 — https://www.techtimes.com/articles/319420/20260701/colorado-ai-law-reset-discrimination-duty-dropped-disclosure-takes-its-place.htm
40. Colorado AI Act (SB 24-205): 2026 Status & SB 26-189 — AI Compliance Atlas — 2026 — https://aicomplianceatlas.com/law/colorado-ai-act
41. State AI Law Preemption in 2026: What Still Applies — Fruggr — 2026 — https://www.fruggr.io/en/state-ai-law-preemption/
42. Can States Still Regulate AI? Preemption Tracker — RecordingLaw — 2026 — https://www.recordinglaw.com/us-laws/ai-laws/state-ai-law-preemption/
43. House renews key spy tool through June 17, fate now up to Senate — Washington Times — 2026 — https://www.washingtontimes.com/news/2026/dec/16/house-renews-fisa-section-702-spy-tool-june-fate-senate/
44. House renews controversial spy authority for 6 months, sending measure to Senate — CBS News — 2026 — https://www.cbsnews.com/news/house-fisa-section-702-reauthorization-vote-surveillance-warrant-senate/
45. House Revives Controversial FISA Spy Powers in 333-88 Vote — Latin Times — 2026 — https://www.latintimes.com/house-votes-fisa-section-702-extension-june-2027-602952
46. A Swampy Night In Congress Sends Controversial Spy Tool To The Senate — Daily Caller — 2026 — https://dailycaller.com/2026/12/17/swampy-night-congress-sends-controversial-spy-tool-fisa-702-senate/
47. Did the House extend FISA Section 702? Yes, for six months — Nacionale — 2026 — https://www.nacionale.com/en/articles/did-house-extend-fisa-section-702-six-months-june-2027-senate-vote
48. FISA reauthorization stalls in early-morning Senate vote — Roll Call — 2026 — https://rollcall.com/2026/06/05/fisa-reauthorization-stalls-in-early-morning-senate-vote/
49. Section 702 surveillance will continue until March 2027 even if statute expires — Brennan Center — 2026 — https://www.brennancenter.org/index%2Ephp/our-work/research-reports/section-702-surveillance-will-continue-until-march-2027-even-if-statute
50. Challenge against Clearview AI in Europe — Privacy International — 2022-25 — https://privacyinternational.org/legal-action/challenge-against-clearview-ai-europe
51. Greek DPA imposes 20M euro fine on Clearview AI — IAPP — 2022 — https://iapp.org/news/a/greek-dpa-imposes-20m-euro-fine-on-clearview-ai-for-unlawful-processing-of-personal-data
52. Clearview AI fined in France — TechCrunch — 2022 — https://techcrunch.com/2022/10/20/clearview-ai-fined-in-france
53. Clearview AI hit with another CNIL GDPR fine — TechCrunch — 2023 — https://techcrunch.com/2023/05/10/clearview-ai-another-cnil-gspr-fine
54. Netherlands DPA fines US AI company 30.5M euros over facial recognition database — JURIST — 2024 — https://www.jurist.org/news/2024/09/netherlands-data-protection-authority-fines-us-ai-company-30-5-million-euros-over-facial-recognition-database
55. UK Upper Tribunal hands down judgment on Clearview AI Inc — ICO — 2025 — https://ico.org.uk/about-the-ico/media-centre/news-and-blogs/2025/10/uk-upper-tribunal-hands-down-judgment-on-clearview-ai-inc
56. ICO v Clearview AI Inc (Privacy International intervening) [2025] UKUT 319 (AAC) — UK Upper Tribunal — 2025 — https://www.gov.uk/administrative-appeals-tribunal-decisions/the-information-commissioners-office-v-clearview-ai-inc-privacy-international-intervening-2025-ukut-319-aac
57. Clearview: how a shady US AI company dodged fines and defied regulators across Europe — Solomon — 2025 — https://wearesolomon.com/mag/format/investigation/clearview-how-a-shady-us-ai-company-dodged-fines-and-defied-regulators-across-europe/
58. Clearview AI faces criminal heat for ignoring EU data fines — The Register — 2025 — https://www.theregister.com/2025/10/28/noyb_criminal_charges_clearview/
59. Clearview AI Gets Settlement Approved in Face Scan Privacy Case — Bloomberg Law — 2025 — https://news.bloomberglaw.com/class-action/clearview-ai-gets-settlement-approved-in-face-scan-privacy-case
60. US biometric data privacy lawsuit against Clearview concludes after 5 years — Biometric Update — 2025 — https://www.biometricupdate.com/202505/us-biometric-data-privacy-lawsuit-against-clearview-concludes-after-5-years
61. Usage policies (revision 2025-10-29) — OpenAI — 2025 — https://openai.com/policies/usage-policies/revisions/2025-10-29/
62. Usage policies (revision 2026-11-20) — OpenAI — 2026 — https://openai.com/policies/usage-policies/revisions/2026-11-20/
63. Usage Policy — Anthropic — 2025/26 — https://www.anthropic.com/aup
64. 2026 usage policy update — Anthropic — 2026 — https://anthropic.com/news/2026-usage-policy-update
65. Anthropic's new privacy policy collects biometric data from flagged Claude users — The Next Web — 2026 — https://thenextweb.com/news/anthropic-claude-id-verification-privacy-policy-persona-biometric
66. Generative AI Prohibited Use Policy — Google — 2024 — https://policies.google.com/terms/generative-ai/use-policy
67. Llama 4 Acceptable Use Policy — Meta — 2025 — https://developer.meta.com/ai/llama4/use-policy/
68. Meta Wearables Developer Acceptable Use Policy — Meta — 2025/26 — https://wearables.developer.meta.com/acceptable-use-policy/
69. GPT-6.3 Astra viral claims tested: mixed results — GazeWire — 2026 — https://gazewire.com/technology-innovation/ai-and-automation/viral-gpt-6-3-astra-clips-point-to-real-privacy-gaps-tests-show
70. From Reading Lips to Guessing PINs: GPT-6.3 Astra Is Getting Creepy — Decrypt — 2026 — https://decrypt.co/385260/reading-lips-guessing-pins-gpt-6-3-astra-getting-creepy
71. Home Affairs reports to parliament (TOLA statistics not surfaced) — Department of Home Affairs — n.d. — https://www.homeaffairs.gov.au/reports-and-publications/reports/reports-to-parliament
