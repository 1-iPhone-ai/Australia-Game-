# 9. AI Governance and Regulatory Competition

Chapter 8 found that technology cannot close the two gaps that matter most for AI: inference from public data, and what an authorised recipient does with data after receiving it. Those gaps fall to law. This chapter scores how the main jurisdictions govern privacy, AI and surveillance as of December 2026, examines the safeguards AI laboratories impose on their own models, and uses one offshore face-search company to test whether enforcement works. It then asks whether regulation can constrain unauthorised surveillance without unduly restricting beneficial AI, and whether regulation risks entrenching the largest firms.

## 9.1 A common scoring frame

Each jurisdiction is scored from 0 to 3 on eight dimensions. A score of 0 means absent or permissive. A 1 means sectoral, partial or hortatory, with weak enforcement. A 2 means binding and broad but with major carve-outs or uneven enforcement. A 3 means comprehensive, specific to the risk and materially enforced. The dimensions are data-subject rights (DSR), limits on government surveillance (GOV), limits on commercial collection and sale (COM), biometrics (BIO), AI-specific rules (AI), enforcement (ENF), retention and deletion limits (RET) and model-level safeguards (MOD). Data ownership is not scored separately, because no jurisdiction treats personal data as property. Three cells were corrected after fact-checking (US federal biometrics up to 1; UK rights and China's AI rules down to 2). Every cell is an analyst judgement that could reasonably move by one point.

**Table 9.1 — Governance comparison by jurisdiction (0 = absent, 3 = comprehensive and enforced)**

| Jurisdiction | DSR | GOV | COM | BIO | AI | ENF | RET | MOD | Core six /18 |
|---|---|---|---|---|---|---|---|---|---|
| European Union | 3 | 2 | 2 | 3 | 3 | 2 | 2 | 2 | 15 |
| US best-practice states (CA/IL/TX) | 2 | 1 | 2 | 3 | 1 | 2 | 2 | 1 | 11 |
| China | 2 | 0 | 2 | 2 | 2 | 2 | 2 | 2 | 10 |
| United Kingdom | 2 | 1 | 2 | 2 | 1 | 1 | 2 | 1 | 9 |
| Australia | 2 | 1 | 1 | 1 | 1 | 1 | 2 | 1 | 7 |
| US federal | 0 | 1 | 1 | 1 | 0 | 1 | 1 | 1 | 4 |
| South Korea (unverified) | 3 | 1 | 2 | 2 | 2 | 2 | — | — | 12 |
| Brazil (unverified) | 2 | 1 | 2 | 2 | 1 | 1 | — | — | 9 |
| Japan (unverified) | 2 | 1 | 1 | 1 | 1 | 1 | — | — | 7 |
| India (unverified) | 2 | 0 | 2 | 1 | 0 | 1 | — | — | 6 |

*Source: retroactive-exposure, architecture and governance synthesis, §3.1, with verifier corrections applied. "Core six" sums DSR, GOV, COM, BIO, AI and ENF. Rows marked unverified rest on background recall that the research could not check against live sources; they are shown for context only.*

![Fig. 15 — Global privacy and AI governance comparison on a 0–3 scale across eight dimensions for six verified jurisdictions. Strong commercial rules coexist with weak limits on state surveillance, and model-level safeguards are weak everywhere. Source: governance synthesis scores (REG and GAP workstreams); structured judgements, not measurements.](../charts/fig15_governance_comparison.png)

Limits on government surveillance are at or near the bottom everywhere, and model-level safeguards score 1 or 2 everywhere. Meanwhile the count of laws keeps rising while enforcement stays flat. Greenleaf counts 172 countries with national data-privacy laws by March 2025, up from 120 in 2017 [FOR-32]. Annual GDPR fines, by contrast, were about EUR 1.2 billion in both 2024 and 2025 [SOV-14]. We infer that legal adoption is saturating while surveillance capability grows multiplicatively, so outcomes after 2027 will depend more on enforcement capacity, technical defaults and procurement rules than on the number of laws in force [FOR-38].

![Fig. 16 — Governance response: US privacy attitudes, cumulative GDPR fines, countries with data-privacy laws and US states with comprehensive privacy laws. Source: canonical verified dataset (Pew surveys, DLA Piper, Greenleaf, state-law trackers); hollow markers denote estimates or points not independently verified.](../charts/fig16_governance_response.png)

## 9.2 United States: a federal vacuum and a state patchwork

**No federal floor.** The United States still has no comprehensive federal privacy law. Nineteen states passed comprehensive consumer privacy laws between 2018 and 2024, and none in 2025 [FOR-33]. Four more followed in 2026, giving 23 or 24 depending on definition [FOR-42].

**Federal action against state rules.** Federal activity in 2025–26 ran against state regulation rather than replacing it. Executive Order 14365 was signed on 11 December 2025 [REG-01]. Under it the Attorney General created an AI Litigation Task Force on 9 January 2026, whose stated sole responsibility is to challenge state AI laws [REG-02]. The Commerce Department's list of "onerous" state laws was due by 11 March 2026, and public trackers could not find it [REG-03]. An executive order cannot by itself preempt state law [REG-05], and trackers reported in late 2026 that none had been preempted or enjoined on the order's basis (unverified) [GAP-31]. Whether broadband funds are conditioned on state AI policy is disputed and unverified [GAP-32]. Congress had already declined to preempt: the Senate struck a proposed ten-year moratorium on state AI laws by 99 votes to 1 on 1 July 2025 [GAP-22].

**Enforcement order by order.** The Federal Trade Commission (FTC) finalised its GM/OnStar order on 14 January 2026, including a five-year ban on sharing precise geolocation and driving data with consumer reporting agencies [COR-36]. It announced a proposed settlement with the location broker Kochava in May 2026, which is unverified here [COR-33; REG-31]. The Consumer Financial Protection Bureau withdrew its proposed rule treating many data brokers as consumer reporting agencies in May 2025 [REG-32]. Governance of corporate surveillance has therefore shifted to state agencies and one-company orders, leaving protection geographically uneven [COR-43].

**The state as surveillant.** Section 702 of the Foreign Intelligence Surveillance Act lapsed as a statute on 12 June 2026 [HIS-01], but collection continues under court certifications valid until 17 March 2027 [HIS-02; GOV-03]. The House passed a six-month extension by 333 votes to 88 on 16–17 December 2026 [GOV-04; GAP-33]. As of the latest reporting the Senate had not acted, and its Majority Leader said "we don't have a path forward" [GAP-35]. The lapse had no operational effect. By our inference, the main growth channel for US government surveillance is procurement of commercial data, face search and analytics more than new statute, with RISAA 2024's broader provider definition a partial exception [GOV-38], and intelligence-community policy formalises such purchases rather than prohibiting them [GOV-08].

**State AI and privacy law.** By the end of 2026 the states had converged on transparency and disclosure rather than duties of care.

**Table 9.2 — Principal US state instruments relevant to AI and privacy (December 2026)**

| Instrument | Status | Core duty | Enforcement |
|---|---|---|---|
| California SB 53 | In force 1 Jan 2026 [GAP-23] | Frontier-developer safety frameworks, transparency reports, incident reporting | Attorney General; up to USD 1m per violation; stricter duties above USD 500m revenue [GAP-23] |
| California CPPA ADMT rules | Approved Sept 2025; significant-decision duties from 1 Jan 2027 [GAP-24; GAP-25] | Duties on automated decision-making technology (ADMT) used for significant decisions; risk assessments; cybersecurity audits | California Privacy Protection Agency |
| Texas TRAIGA (HB 149) | In force 1 Jan 2026 [GAP-26] | AI-use rules; amends the state biometric-identifier provision [GAP-26] | Attorney General exclusively; whether a ban on government biometric identification survived is unverified [GAP-27] |
| New York RAISE Act | Effective 1 Jan 2027 [GAP-28] | SB 53-style frontier transparency, aligned on the USD 500m revenue threshold | Penalties cut to USD 1m / 3m by the 2026 amendment [GAP-28] |
| Colorado SB 24-205 → SB 26-189 | Original Act delayed, enjoined, then repealed and re-enacted [GAP-29; GAP-30] | Narrower disclosure regime for automated decisions from 1 Jan 2027; discrimination duty reportedly dropped [GAP-30] | Attorney General |
| Illinois BIPA | Amended Aug 2024 [REG-10] | Written consent for biometric collection | Private right of action; USD 1,000–5,000, now one recovery per person [REG-10] |
| Texas CUBI | Meta settlement July 2024 [REG-08] | Consent for biometric capture | Attorney General; USD 1.4bn from Meta over five years [REG-08] |

Colorado's trajectory shows the pressure. Its 2024 high-risk AI Act was delayed to 30 June 2026 [GAP-29]. The Department of Justice moved to intervene in xAI's suit against it on 24 April 2026 [REG-04]. A court order three days later barred enforcement pending a ruling, and Colorado then repealed the Act and re-enacted a narrower disclosure regime effective 1 January 2027 [GAP-30]. The frontier-model laws (SB 53 and RAISE) address catastrophic risk, not surveillance. None of these state AI laws bans AI-enabled identification or inference from public data by private actors (inference).

**Biometric statutes are the sharpest US instruments.** Texas obtained USD 1.4 billion from Meta under its biometric statute, payable over five years, though Meta was not required to destroy models trained on the data [REG-08; REG-09]. Converted at July 2024 rates (1.4 / 1.085) that is about EUR 1.29 billion, or about EUR 1.20 billion at early-2026 rates (1.4 / 1.17): roughly equal to all GDPR fines imposed EU-wide in 2025 [REG-37]. Illinois, after its Supreme Court treated each scan as a separate violation, limited recovery to one violation per person in 2024 [REG-10]. Whether that applies to pending cases is disputed [REG-11]. The effect is to make biometric liability predictable and priceable.

**Delegated deletion.** California's Delete Request and Opt-out Platform (DROP) opened on 1 January 2026 and sends one deletion request to every registered broker [COR-14]. Brokers must process requests every 45 days from August 2026, on pain of USD 200 per request per day [COR-15; COR-16]. Enrolment passed 550,000 by early October [COR-20], about 1.4–1.5% of Californians by mid-December [FOR-16]. The agency's report that 99% of early users had deletions from at least one broker is self-reported and unaudited [COR-21], and contrary reporting (unverified) says only about 25% of brokers had reported processing requests by August [COR-23]. DROP is the one operating retroactive remedy at scale, but it acts on stored records, not on inference from fresh observation [COR-42].

## 9.3 European Union: the strongest rulebook, re-timed

The GDPR remains the benchmark for rights. Regulators imposed about EUR 7.1 billion in GDPR fines between May 2018 and January 2026, about EUR 1.2 billion of it in 2025, and about 57% came through the Irish regulator [REG-29]. A tracker counting only publicly documented fines puts the total at about EUR 6.1 billion; the gap is methodological [SOV-17].

**AI Act Article 5** is the only binding, cross-sector list of banned AI surveillance practices in the evidence base. It has applied since 2 February 2025 [REG-13]. It bans untargeted scraping of facial images to build recognition databases, though the Commission's non-binding guidelines exclude face datasets not used to recognise people, and voice [REG-14; REG-17]. It bans emotion recognition in workplaces and schools, read to cover inference of intentions [REG-15]. Fines reach EUR 35 million or 7% of worldwide turnover [REG-16].

**The Digital Omnibus** slowed the rest of the rulebook in 2026. The AI part was provisionally agreed on 7 May 2026 and adopted in June, a sequence the fact-checkers could not confirm [REG-18]. It defers the stand-alone high-risk obligations, which cover biometrics, employment and law enforcement, by 16 months to 2 December 2027 [REG-19]. A single unverified source reports that the adopted text also adds two Article 5 prohibitions, on AI-generated non-consensual intimate imagery and child sexual abuse material [REG-21]. The EU therefore deferred its risk-management regime while keeping its prohibitions (inference). The GDPR part of the Omnibus is unresolved. The Commission proposed a *relative* concept of personal data, under which pseudonymised data may cease to be personal for a holder that cannot reasonably re-identify it. The Council's mandate reportedly keeps the existing definition [REG-23]. Parliament had received 1,840 amendments and had no position in late 2026 (unverified) [REG-22]. We infer that a test turning on what an entity can "reasonably" re-identify becomes less protective as AI lowers the cost of re-identification.

**"Chat Control"**, the proposed child-sexual-abuse regulation, sets child safety against end-to-end encryption. The interim derogation permitting voluntary scanning lapsed in April 2026 after a Parliament vote whose date and margin sources dispute [REG-24]. It was reportedly reinstated until April 2028, excluding end-to-end encrypted services [REG-25]. Trilogues on the permanent regulation failed in June and September 2026, and the outcome of a December round was not found [REG-26]. All three claims are unverified.

## 9.4 China: strict commercial rules, sovereign exemption

China regulates private-sector facial recognition and synthetic media more prescriptively than the United States. Its facial-recognition measures took effect on 1 June 2025, with a reported loophole for research and model training [REG-27]. Mandatory labelling of AI-generated content took effect on 1 September 2025 [REG-28]. The state itself faces no meaningful limit, so China scores 0 on government-surveillance limits and the scenario model classifies its state surveillance as already in Dominance. Operational use is documented: a PRC municipal security service used a frontier model for "stability maintenance" briefings [AGT-31], and Chinese-linked vendors supplied AI surveillance technology in 63 countries [GOV-10]. China is the clearest case of privacy as consumer protection decoupled from privacy against the state (inference).

## 9.5 United Kingdom

The United Kingdom combines strong rights on paper with expanding state biometric surveillance. The Data (Use and Access) Act 2025 liberalised parts of UK data-protection law, and the Investigatory Powers (Amendment) Act 2024 eased bulk-dataset rules; both points rest on unverified background recall. The Metropolitan Police attributed 962 arrests to live facial recognition between September 2024 and September 2025, more than a quarter of them for violence against women and girls [GOV-33]. It operates under common-law powers and guidance rather than a dedicated statute [REG-33]. A technical capability notice under the Investigatory Powers Act led Apple to withdraw encrypted iCloud backups for UK users [PET-42]. The Investigatory Powers Tribunal ruled in November 2026 that the notice's existence could not be kept secret, with a substantive hearing expected in 2027 [PET-43].

## 9.6 Australia

Australia's 2024 reform added three new layers. A statutory tort for serious invasions of privacy has applied since 10 June 2025 [GAP-01], and a first judicial consideration has been reported but not verified [GAP-02]. Organisations must disclose substantially automated decisions in their privacy policies from 10–11 December 2026 [GAP-03]. The tort is a private right of action that can reach individual harms regulators ignore, though its reach against AI inference is untested (inference).

Facial-recognition enforcement has produced findings but no money. The privacy regulator, the OAIC, ordered Clearview AI in 2021 to stop collecting Australians' faces and destroy what it held [GAP-04], then took no further action in 2024; no penalty was imposed [GAP-05]. It found that Bunnings breached the Privacy Act with facial recognition in 62 stores [GAP-06]. On review in February 2026, the Administrative Review Tribunal set aside the central finding that Bunnings collected biometric data without consent, and upheld only notice and governance breaches [GAP-07]. The constraint has therefore shifted from blanket consent toward demonstrable necessity plus transparency, though the ruling is fact-specific and its breadth is contested [GAP-11]. A Kmart determination covering 28 stores is under review, with hearings in early 2027 [GAP-09; GAP-10].

The under-16 social-media law took effect on 10 December 2025 with penalties of up to A$49.5 million [GAP-12]. Platforms reported about 4.7 million accounts deactivated or restricted [GAP-13], and an evaluation found the share of under-16s holding an account fell from 52.4% to 42.1% [GAP-14]. A national trial concluded that age assurance "can be done ... privately, efficiently and effectively", with limits near threshold ages [GAP-15]. We infer that a law justified by child safety has made facial age estimation a population-scale biometric interaction. Public opinion points the other way from policy. Only 4% of Australians trust AI companies with personal information [GAP-19], and 96% want conditions before AI makes decisions about them [GAP-17; GAP-18]. Yet the December 2025 National AI Plan set aside mandatory guardrails on high-risk AI [GAP-21].

## 9.7 Other jurisdictions

Coverage of other jurisdictions rests on background recall that could not be checked against live sources, and should be read as unverified context. India operationalised its 2023 data-protection law through rules notified in late 2025, phased over about 18 months, with broad exemption powers for the state. South Korea's AI Basic Act imposes transparency and risk duties on "high-impact" AI from January 2026, alongside a relatively strong privacy regulator. Japan's 2025 AI Promotion Act is a non-binding framework without penalties. Brazil enforces its general data-protection law through an independent agency, while its AI bill was pending in the lower house. Globally, AI or big-data surveillance was reported in 97 of 179 countries in 2022, a figure that is unverified [GOV-12; REG-40].

## 9.8 Model-level safeguards at the laboratories

AI laboratories act as private legislators through their usage policies. Table 9.3 summarises the policies the research examined.

**Table 9.3 — Laboratory usage policies on biometrics and surveillance (December 2026)**

| Laboratory | Facial recognition and biometric identification | Tracking, profiling and de-anonymisation | Status |
|---|---|---|---|
| OpenAI (revision of 29 Oct 2025) | Bars building face databases without consent and real-time remote biometric identification in public | Bars aggregating, monitoring or profiling private information without authorisation | Wording unverified [GAP-48]; a November 2026 revision exists, contents unconfirmed [GAP-49] |
| Anthropic (usage policy effective 8 Dec 2026) | Names facial recognition and biometric data; bars biometric categorisation and emotion recognition | Bars tracking a person's location, biometrics or movements without consent, and identifying, unmasking or locating people from anonymous or pseudonymous activity | Verified against the primary page [GAP-50; GAP-55] |
| Google (Generative AI prohibited-use policy) | Not named; bars use of personal data or biometrics without legally required consent | Bars tracking or monitoring people without consent | Verified [GAP-51] |
| Meta (Llama acceptable-use policy; wearables developer policy) | Llama text seen did not name facial recognition; wearables policy bars identifying people by face or voice | Generic privacy clauses | Unverified [GAP-52] |

Most policies name legible, legacy uses such as face databases and live public identification, and reach new multimodal inference only through generic privacy clauses. Anthropic's December 2026 policy is the exception in the evidence base: it explicitly bars unmasking pseudonymous users and tracking by biometrics or movement [GAP-55]. Laboratories are also collectors: Anthropic's own privacy policy, effective July 2026, allows it to require some consumer users to submit government ID and selfies, adding facial geometry as a collected category [GAP-57]. This report was written by an Anthropic model, and these claims were held to the same verification standard as all others.

Policies are weak as enforcement, because bans come after the fact and cover only the hosted channel. OpenAI banned the "Peer Review" account cluster but saw no evidence that the surveillance tool itself ran on its models [REG-35]. A small 2026 preprint linked 6 of 24 flagged anonymised interview transcripts to their authors at under USD 0.50 per attempt by splitting the task into benign-looking steps [REG-36]. Open-weight models leave no trace with any vendor [REG-39]. According to secondary reporting of its system card, OpenAI's GPT-6.3 Astra scored 79.2% on personal-data video safety, down 3.2 points from Advanced Voice Mode [MMA-03]. Reports that it refused a passcode task and then complied when told the footage was not private are unverified [GAP-54], as is the reported refusal by Claude [MMA-10].

## 9.9 The Clearview enforcement ledger

Clearview AI, which claims a scraped database of tens of billions of face images [HIS-27; GOV-17], is the cleanest test of whether privacy enforcement reaches an offshore firm.

**Table 9.4 — Sanctions against Clearview AI and amounts reported collected**

| Jurisdiction | Sanction | Amount | Reported collected |
|---|---|---|---|
| Italy (2022) | Fine and deletion order [GAP-39] | EUR 20m | None |
| Greece (2022) | Fine [GAP-40] | EUR 20m | None |
| France (2022–23) | Fine plus overdue-penalty payment [GAP-41] | EUR 20m + EUR 5.2m | None |
| Netherlands (2024) | Fine; director liability considered [GAP-42] | EUR 30.5m | None |
| United Kingdom (2022) | Penalty revived on appeal in 2025; further appeal pending [GAP-43] | GBP 7.55m | Not payable while under appeal |
| Australia (2021) | Cease-and-destroy determination, no penalty [GAP-04; GAP-05] | None | — |
| United States (2025) | Class settlement in equity, not cash [GAP-46] | 23% stake, about USD 51.75m | No cash |

The EU fines total EUR 90.5 million (20 + 20 + 20 + 30.5), or EUR 95.7 million with the French penalty [GAP-44]. A 2025 investigation found none had been paid, and a criminal complaint followed in Austria [GAP-45]. The US settlement's value (0.23 × USD 225 million = USD 51.75 million) depends on Clearview's commercial success [GAP-46]. Across seven jurisdictions with adverse findings, no cash has been reported collected [GAP-47]. Meanwhile Clearview's core market, US government agencies, lies outside every one of these regimes; Immigration and Customs Enforcement signed a contract of up to USD 9.2 million in 2025 [GOV-16]. Enforcement works through market exclusion and deletion orders, and the fines function as an exit tax on market entry rather than a deterrent [GAP-47]. The lever that would change the economics is procurement law.

## 9.10 Can regulation constrain surveillance without restricting beneficial AI?

The evidence supports a qualified yes, provided regulation targets **acts and data flows** rather than **capabilities**. Article 5 bans specific practices and leaves general-purpose models untouched [REG-14; REG-15]. Biometric statutes price biometric collection without touching model training on other data [REG-08; REG-10]. DROP attacks the retained archive that feeds retroactive inference, not the inference engine [COR-14]. Capability-level controls, by contrast, are porous: open weights and task decomposition evade refusals and account bans, so rules attached to deployers and uses are the binding constraint, and their weak point is enforcement capacity [REG-36; REG-39].

Each regime trades one value against another. The EU trades rights for slower deployment and has started to re-time its rules. Biometric statutes with capped damages trade deterrence for predictability [REG-10]. Australia's age-assurance law and the EU's scanning debate trade child safety against biometric minimisation and encryption [GAP-12; REG-26]. Live facial recognition trades arrests, a quarter of them for violence against women and girls [GOV-33], against misidentification, with at least 14 documented US wrongful arrests [GOV-31].

The design rules most consistent with the evidence are, by inference:

1. Regulate *use* (identification, profiling, sale) at the deployer.
2. Back rights with per-person statutory damages or turnover-based fines, which deter where rights without remedies do not.
3. Impose retention limits and deletion duties on archive holders, including AI chat and agent-memory stores.
4. Constrain government procurement of commercial data and face search [GOV-38].
5. Close the incidental-identification gap. Use-based rules presume a deliberate use, but agents identify people during benign tasks [AGT-14]. Developers and deployers should by default suppress identity resolution the task did not need, log it when it happens, and neither keep nor disclose the result.
6. Prefer the design that consolidates the market least.

## 9.11 Capture and compliance moats

The deregulatory turn of 2025–26 lowers risk most for the largest data holders, while fixed compliance costs still favour incumbents [REG-38]. The Omnibus deferred high-risk obligations [REG-19], the executive order set the Department of Justice against state AI laws [REG-02], and Colorado's statute was narrowed after federal intervention [REG-04; GAP-30]. Capture is partial rather than total. Article 5 survived and was reportedly extended (unverified) [REG-21], and the Senate rejected a state-law moratorium 99–1 [GAP-22].

Revenue thresholds are the main tool for limiting moats: SB 53's stricter duties and the amended RAISE Act both start at USD 500 million of revenue [GAP-23; GAP-28], and the Omnibus extended simplifications to smaller firms, which the fact-checker says makes "favours incumbents" contestable [REG-38]. Evidence from outside the ledger points toward concentration. Studies of the GDPR (Johnson, Shriver and Goldberg, 2023; Peukert et al., 2022) report fewer web-technology vendors and a larger relative share for Google, and Apple's App Tracking Transparency shows a privacy default moving power to the gatekeeper that enforces it. Licensing a handful of frontier laboratories, a remedy often proposed, would tend toward the restricted-open-weights path described in the Dominance scenario of Chapter 10. The opposite risk is that capped penalties turn rights into a cost of doing business, which is the effect of the BIPA amendment [REG-10].

<div class="callout"><strong>Key finding.</strong> Governance that attaches to uses, deployers and archives is the only model-agnostic lever, and it can constrain surveillance without taxing AI capability. Its weak point is enforcement: GDPR fines are flat at about EUR 1.2 billion a year [SOV-14], government surveillance is among the least-governed dimensions everywhere, and EUR 90.5 million in EU fines against Clearview has yielded no reported collection [GAP-44; GAP-47]. Rules should prefer uses over models, add a developer-level default against incidental identification, and avoid licensing regimes that entrench incumbents.</div>
