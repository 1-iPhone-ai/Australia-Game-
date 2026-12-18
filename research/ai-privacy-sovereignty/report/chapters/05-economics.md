# 5. The Economics of Intelligence and Surveillance

Chapter 3 showed that AI has collapsed the cost of interpreting collected information. This chapter asks who captures the value that results, and whether the price collapse creates a durable incentive for more pervasive surveillance. It applies a six-dimension framework to three classes of actor, tests a "Capture Gap" hypothesis against quantitative proxies, and assesses the demand evidence and the constraints that still bind.

The framework scores and the Capture Gap verdict were revised after the project's adversarial review. The government score for Value Retention was raised. The fines proxy was relabelled. The Capture Gap is now supported only in its monetary form. All figures carry ledger claim identifiers. Claims the fact-checkers could not verify are flagged where they are used.

## 5.1 The six-dimension framework

Each cell scores the net effect of AI, as of end-2026, on one actor's position along one dimension. The scale runs from −2 (strong, well-evidenced deterioration) through 0 (no clear net effect, or offsetting effects) to +2 (strong, well-evidenced improvement). The scores are analyst judgements based on the cited claims, not measurements.

| Dimension | What it asks | Individuals | Corporations | Governments |
|---|---|---|---|---|
| Value Creation | Does AI create value for the actor? | +1 | +2 | +1 |
| Value Capture | Who receives the monetary value of personal information? | −1 | +2 | +1 |
| Value Retention | Who keeps the value of information over time? | −2 | +1 | +2 |
| Ownership | Who controls the means of interpretation? | −1 | +1 | 0 |
| Scalability | How cheaply does the actor's activity extend to more people? | −2 | +2 | +2 |
| Time Sovereignty | Who controls their own time, and the speed at which others act on information about them? | −1 | +1 | +2 |

![Fig. 9 — Economics of intelligence and surveillance: net effect of AI by actor and dimension, scored from −2 to +2. Source: economic synthesis framework scores (post-review); analyst judgements, not measurements.](../charts/fig09_economics_framework.png)

Criminals are not given a numerical score. The ledger has no measure of criminal revenue or prevalence, and criminal use of open-weight models leaves no trace [REG-39]. Their position is best described as unknown, with a strongly positive mechanism and censored evidence. The relative gain is plausibly largest for actors who began with no analytic capacity, such as stalkers and extortionists. For them a USD 1–4 unmasking [AGT-10] or a USD 16–100 dossier [AGT-16; AGT-17] is a new good, not a cheaper one.

### Value Creation

AI creates measurable value for individuals. In a large call-centre study, an AI assistant raised chats resolved per hour by 14–15% on average and by 34% for novices [SOV-22; SOV-23]. In a preregistered experiment it cut writing time by about 40% and raised quality by about 18% [SOV-25]. However, these gains are measured as employer-side output, not as worker income or independence [SOV-28]. Individuals therefore score +1, not +2. The productivity and surveillance channels are also linked. The call-centre setting that produced the largest gain is the one the European Commission uses to illustrate the EU ban on workplace emotion recognition [REG-15], and inference-based scoring already prices individuals in insurance [COR-37; COR-41].

Corporations gain most (+2), because AI raises the inferential yield of data they already hold. A model that infers income or location from text [ECO-27] makes an existing data asset more valuable at no new collection cost. US internet advertising revenue rose from USD 124.6bn in 2019 [COR-32] to USD 258.6bn in 2024 [COR-31]. Governments gain investigative throughput (+1). The Metropolitan Police attributed 962 arrests to live facial recognition over twelve months [GOV-33]. The same technology carries documented error costs, including at least 14 US wrongful arrests [GOV-31].

### Value Capture

The direct monetary flows from personal information go to platforms, brokers and surveillance vendors. Google and Meta reportedly earned about USD 294.7bn and USD 196bn in 2025 advertising revenue (unverified) [ECO-35]. Vendors such as Palantir, Clearview and LexisNexis hold public contracts [GOV-16; GOV-19; GOV-20]. Individuals receive almost nothing directly. AI raises the value others can extract per datum while the individual's share stays where it was. That is a relative deterioration. It scores −1 rather than −2 because the pre-AI baseline was already close to zero. Governments capture capability rather than revenue, and they pay vendors for it (+1).

### Value Retention

AI makes old data newly valuable, because archives collected when interpretation was expensive can be re-analysed later (analytical inference; [HIS-45], unverifiable). Clearview's claimed image store grew from about 10bn to 50bn images between 2021 and 2024, by unaudited company figures [HIS-27]. Individuals have new deletion tools, but these act on records, not on inferences. California's Delete Request and Opt-out Platform (DROP) had more than 550,000 sign-ups by October 2026 [COR-20], about 1.4% of the state's population [FOR-16]. The agency reports that 99% of users had data deleted by at least one broker [COR-21]. That figure is self-reported and unaudited. A contrary figure, about 25% of brokers reporting processing [COR-23], is unverifiable. Deletion also leaves intact the ability to infer from fresh observation [COR-42]. Individuals score −2.

Corporations score only +1, because retention costs are rising. Hard-drive prices are up about 46% since September 2025 [ECO-33], and DROP non-compliance carries a USD 200 penalty per request per day [COR-16]. Governments score +2, raised from +1 after review. Section 702 collection continued after the statute lapsed [GOV-03]. An ICE facial-recognition app retains photos for 15 years [GOV-23]. The intelligence community buys commercial data without knowing how much it holds [HIS-10; GOV-07]. The one notable court constraint, on sharing IRS addresses with ICE, arrived only after disclosures had occurred [GOV-24].

### Ownership

Concentration is real at the infrastructure layer, where Amazon, Microsoft and Google hold 63% of cloud infrastructure spending [HIS-35]. At the model layer, interpretation is commoditising. OpenRouter attributes an 84% fall in average price paid largely to a shift toward open-weight models and caching [ECO-13], and open weights evade lab refusals [REG-39]. Corporate gains are therefore capped at +1. Individuals have a partial path to owning their own inference through on-device models [PET-36]. Formal ownership of personal data remains weak, so individuals score −1. Governments score 0, because since 2020 the main US growth vector has been procurement and inter-agency data pooling rather than new statutory collection authority [GOV-38]. States increasingly rent capability.

### Scalability

This is where the asymmetry is starkest. For surveillers, the marginal cost per additional target is single-digit dollars for unmasking [ECO-30] and about USD 100 for a dossier [AGT-17]. As a theoretical illustration, the ImmigrationOS contract of about USD 60m [GOV-19] would buy about 600,000 dossiers at list price (60,000,000 / 100). This is not a description of what ICE bought. Corporations and governments both score +2. Individual defences do not scale the same way. Two-factor authentication and unique passwords protect accounts. They do not protect against inference from public traces, which content-protecting privacy technologies do not reach [PET-35]. Individuals score −2.

### Time Sovereignty

Surveillers gain speed. Attribute inference takes about 240 times less time than human labelling [ECO-28]. Deanonymisation takes minutes rather than hours [ECO-30]. ICE's field face-recognition app has been used about 100,000 times [GOV-22]. Speed matters most for state action, so governments score +2. Individuals bear an unchanged time burden. Reading every privacy policy encountered would take about 201 hours a year [SOV-19]. AI privacy agents could in principle reduce this [SOV-32, forecast], but agents that file rights requests on a person's behalf have not been evaluated. Individuals score −1 rather than −2, because AI also saves them time on work tasks [SOV-25].

## 5.2 The Capture Gap hypothesis

### Operational definition

For a population over a period, the Capture Gap is **CG = M − R**. Here **M** is the monetary value institutions realise from personal information about that population: revenue, contract value or avoided investigative cost. **R** is the value returned to the people who generated it: cash compensation, settlements paid out, and the monetised value of effective control such as deletion. The more useful statistic is the **capture ratio R / M**. The hypothesis holds if R / M is small *and* AI is raising M faster than R.

Two cautions apply. M is not "the value of personal data", since some advertising is contextual, so revenue is an upper bound. The free services consumers receive are a real return that this definition omits.

### Quantitative proxies

**Monetisation per user (M side).** Google and Meta's reported 2025 advertising revenue, 294.7 + 196 = USD 490.7bn [ECO-35, unverifiable], divided by 6bn internet users [HIS-32], gives about **USD 82 per internet user per year** (490.7 / 6 = 81.8) for two firms. Total global advertising of USD 1.19tn gives about USD 198 per user, on an unverifiable estimate [ECO-34]. These are averages across all users. The ledger contains no platform per-user revenue figures.

**Enforcement intensity (not R).** Fines go to treasuries, not to data subjects [SOV-31], so after review they are treated as a measure of enforcement intensity rather than of returns to individuals. GDPR fines were about EUR 1.2bn in 2025 [SOV-14]. The ledger's own conversion implies EUR 1 = USD 1.08–1.17 (USD 1.4bn ≈ EUR 1.2–1.3bn [REG-37]; 1.4 / 1.3 = 1.077 and 1.4 / 1.2 = 1.167). On that basis EUR 1.2bn is USD 1.29–1.40bn.

| Comparison | Arithmetic | Result |
|---|---|---|
| 2025 GDPR fines vs Google + Meta 2025 ad revenue | 1.29–1.40 / 490.7 | **0.26%–0.29%** |
| 2025 GDPR fines vs global ad spend | 1.29–1.40 / 1,190 | **0.11%–0.12%** |
| Cumulative GDPR fines to January 2026 (EUR 7.1bn ≈ USD 7.65–8.28bn) [SOV-13] vs one year of Google + Meta ad revenue | 7.65–8.28 / 490.7 | **1.6%–1.7%** |
| Texas v. Meta biometric settlement, USD 1.4bn over five years [REG-08], vs Meta 2025 ad revenue | (1.4 / 5) / 196 = 0.28 / 196 | **0.14% a year** |

The scopes do not match, and the two biases run in opposite directions. Counting all-sector EU fines inflates the numerator. Using global rather than EU revenue inflates the denominator. The net bias is unknown, so the conclusion rests on the size of the numbers: every ratio is under 2%. The trend is weaker evidence. Fines were flat at about EUR 1.2bn in 2024 and 2025 [SOV-14]. US internet advertising revenue grew about 2.1 times in nominal terms between 2019 and 2024 (258.6 / 124.6 = 2.08) [COR-32; COR-31]. A reported 2025 figure of USD 294.6bn rests on an unverifiable claim [COR-28]. Comparing US revenue with EU fines also mixes scopes, so this shows at most that enforcement is not keeping pace.

**Collection against an offshore AI-native firm.** EU regulators imposed about EUR 90.5m in GDPR fines on Clearview [GAP-44]. An investigation reported that none had been paid, citing the lack of treaties to enforce EU administrative fines against US firms [GAP-45]. The reported collection rate is therefore **0%**. Across seven jurisdictions with adverse findings, no cash has been reported collected, and enforcement works mainly through market exclusion and deletion orders [GAP-47]. The US class action settled for a 23% equity stake valued at about USD 51.75m instead of cash [GAP-46]. Against a claimed 50bn images [GOV-16], that is about **USD 0.001 per image** (51.75m / 50bn). In the same period, a single ICE contract with Clearview was worth up to USD 9.2m [GOV-16].

**The price of exercising control (R side).** The opportunity cost of reading online privacy policies was estimated at about USD 781bn a year in 2008 [SOV-18]. That is about **3.0 times** US internet advertising revenue in 2024 (781 / 258.6 = 3.02) [COR-31]. The years differ, and the cost is notional, because nobody actually spends it. The point is structural. The notional cost of using notice-and-consent exceeds the revenue of the industry it is meant to govern. Rational individuals therefore do not exercise control, and capture happens by default [SOV-21].

**State capture through procurement.** Palantir's ImmigrationOS contract went from about USD 30m in April 2025 to about USD 60m in September 2025 [GOV-18; GOV-19]. A planned CBP Clearview deal priced 15 licences at about USD 225,000, or about USD 15,000 per licence-year (225,000 / 15) [GOV-17]. Pew counted 109,577 mapped Flock licence-plate-reader nodes [GOV-27], and cameras are typically priced at USD 2,500–3,000 a year [ECO-40]. Assuming list price for every node, that implies about **USD 274m–329m a year** of recurring spending (109,577 × 2,500 and 109,577 × 3,000). This is an inference. In this channel R is effectively zero, and the only remedy is litigation [GOV-24].

### Verdict

The hypothesis is **supported in direction, not in magnitude**. The *monetary* value returned to individuals is a tiny fraction of the monetary value institutions realise. Every observable remedy or enforcement proxy is below 2% of related revenue, most are below 0.3%, and collection against at least one AI-native firm is zero. AI raises M, because the same data now yields more inferences [ECO-27] and more stored data can be interpreted. R is not rising in step: fines are flat, and deletion regimes act on records rather than inferences [COR-42]. The monetary gap is therefore probably widening. That is an inference, held with moderate confidence.

Whether the *net* gap, including consumer surplus, is positive or widening is **undetermined**. The report should not be cited as showing that individuals are net losers in money terms.

<div class="callout warn"><strong>Evidence caution.</strong> The ledger contains no estimate of the consumer surplus from "free" services. Outside the ledger, Brynjolfsson, Collis and Eggers (2019) estimated median willingness-to-accept for giving up search engines in the thousands of US dollars a year, against about USD 82 of Google-plus-Meta revenue per internet user. If figures of that order hold, the net gap could change sign. This is the largest weakness in the hypothesis.</div>

### Counter-evidence

Three further considerations narrow the claim.

The first is that value comes from aggregation, not expropriation. Much of it comes from combining many people's data, and any one person's data is worth little on its own. On this reading the gap reflects returns to aggregation and computation, not a transfer away from individuals. The finding that the novelty of AI deanonymisation is scale rather than skill fits this reading [ECO-30].

The second is that targeted remedies can be large. The single Texas biometric settlement roughly equalled all EU GDPR fines in 2025 [REG-37]. DROP shows that bulk deletion is operationally feasible [COR-21], although its effectiveness is self-reported.

The third is that commoditisation cuts both ways. Open weights and falling prices [ECO-13] weaken any one institution's hold on interpretation. They do not help individuals, because they spread the ability to interpret their data more widely.

## 5.3 Do declining costs create a structural incentive for more pervasive surveillance?

### Jevons evidence and elasticities

Two platform datasets give rough elasticities for general AI demand. The arc elasticity is ln(volume ratio) / ln(price ratio), and the change in spending is the change in volume times the change in price.

| Dataset | Volume | Price | Spending | Elasticity |
|---|---|---|---|---|
| OpenRouter [ECO-13] | ~25x | down 84% (0.88 → 0.14) | 25 × (0.14 / 0.88) = 25 × 0.159 ≈ **4.0x** | ln 25 / ln 6.29 = 3.22 / 1.84 ≈ **1.75** |
| Citadel Securities / Ramp [ECO-14] | up 89% | down 47% | 1.89 × 0.53 ≈ **1.0x** (flat) | ln 1.89 / ln 1.887 ≈ **1.0** |

Both are rough. The OpenRouter windows do not match, and much of its price fall reflects a change in model mix rather than like-for-like cuts. Neither dataset concerns surveillance. The evidence base contains **no direct estimate of the price elasticity of surveillance demand**.

Pervasiveness does not require Jevons effects in the spending sense, however. Even at unit elasticity, a flat compute budget buys proportionally more analysis. If mature-capability prices fall about 4.7 times a year [ECO-04], a fixed compute budget can interpret about 4.7 times more material each year. The Amdahl bound in Chapter 3 limits what this means for whole programmes. At an assumed 10% compute share, a 4.7-fold price fall raises affordable volume by only about 9% (1 / (0.90 + 0.10 / 4.7) ≈ 1.09). Compute has become a non-binding input for established programmes. Its earlier collapse removed the interpretation barrier, and its further fall matters most for new entrants.

The surveillance-specific signals are indirect but point the same way. The Palantir contract doubled in five months [GOV-18; GOV-19]. In 2026 ICE reportedly sought a 24/7 social-media monitoring office [HIS-41, unverifiable]. Flock claims more than 120,000 cameras [GOV-27]. At least 75 of 176 countries used AI for surveillance by 2019 [ECO-39]. Video-surveillance market growth forecast for 2026 is attributed mainly to component price inflation [ECO-37, unverifiable], so it is not evidence of rising volume. Collection infrastructure is largely sunk cost. Interpretation is the variable cost, and it is collapsing.

### Binding constraints

| Constraint | Evidence | Binds on | Strength, end-2026 |
|---|---|---|---|
| Law | EU AI Act Article 5 bans untargeted facial scraping and most real-time police biometric identification, with fines up to EUR 35m or 7% of turnover [ECO-43]; Texas biometric settlement of USD 1.4bn [REG-08] | Collection and specified uses | Strong in the EU and some US states; weak elsewhere and against offshore firms [GAP-45] |
| Data access | Default end-to-end encryption for 3bn+ WhatsApp users [PET-13]; the UK forced Apple to withdraw Advanced Data Protection [PET-42] | Content interception | Strong for encrypted content; does not reach public traces or metadata [PET-35] |
| Error and base rates | For an illustrative classifier (95% sensitivity, 1% false-positive rate), at 0.1% prevalence about 91% of flags are false [AGT-38]; 33–48% hallucination on questions about people [AGT-33]; closed-world deanonymisation of 1m profiles would wrongly name ~61,000–76,000 people (Chapter 3) | Acting on outputs, and their intelligence value | Strong where operators bear the cost of false positives; otherwise error shifts harm onto those wrongly flagged [AGT-39] |
| Liability | 14 documented US wrongful arrests [GOV-31]; biometric statutes [GAP-46; REG-08] | Public-sector action; consumer-facing firms | Moderate; case by case |
| Cost of acting | Arrests and investigations still need human hours: about USD 50 per agent-hour, or USD 250–275 an hour for a surveillance team [ECO-23] | Number of people acted upon | Strong; cheap signals change *who* is targeted more than *how many* |
| Hardware and frontier compute | Hard drives up ~46% [ECO-33]; frontier per-task costs rising [ECO-08] | Full-fidelity retention; frontier reasoning per target | Weak for commodity interpretation |
| Political backlash | At least 30 US localities deactivated Flock cameras or cancelled contracts [GOV-28] | Local deployments | Real but partial; some switched vendors |

### Judgement

**Yes. Falling inference cost creates a structural incentive for more pervasive surveillance, and it is strongest in one specific form: interpreting a far larger share of data that has already been collected.** The mechanism has three steps. Collection is already deployed and largely paid for. Interpretation was the binding cost, which is why Bankston and Soltani's 2014 tracking costs left out review entirely [ECO-26]. That cost has now fallen by one to two orders of magnitude on measured end-to-end tasks, and by more on narrow ones (Chapter 3). Under any non-negative demand elasticity, interpretation coverage rises at fixed budgets, and the procurement evidence suggests budgets are not falling.

The incentive is weaker for expanding collection, and weakest for *acting* on outputs. There, law, encryption, base rates, liability and the human cost of enforcement bind, and price does not. For established programmes, access, law and budgets now decide whether held data is interpreted, not model prices. Coverage is also not the same as information yield. For rare traits, base rates cap how much actionable intelligence extra coverage produces [AGT-38]. Action stays rationed, but it is increasingly aimed by machine-generated suspicion that is often wrong. No numerical probability is attached to this judgement. The evidence base contains no surveillance-specific elasticity or adoption series that would support one.

Three caveats keep the judgement honest. First, much of the friction disappeared before large language models. Four location points already singled out 95% of people [HIS-18], and NIST face-search failure fell twenty-fold between 2014 and 2018 [HIS-25]. State actors using a frontier model gained speed and volume but no novel capabilities [AGT-32]. AI is an accelerant of an older collapse. Second, the ledger documents no in-the-wild harm in a democracy from LLM inference specifically. The documented harms run through collection, data sale and classical face recognition [GOV-31; COR-37; GOV-24]. The mechanism is demonstrated; for LLM inference in democracies the harm is a forecast. Third, the welfare effects of privacy are theoretically ambiguous, and consumer surplus could offset the monetary gap.

<div class="callout"><strong>Key finding.</strong> The economics of AI surveillance favour those who already hold data and authority. Individuals score negatively on five of six dimensions. Monetary remedies are under 2% of related revenue, and collection against at least one offshore firm is zero. Falling inference costs create a structural incentive to interpret far more of what is already held. Because price no longer binds established programmes, the lasting brakes are legal and architectural: rules on access, retention and use, not the cost of compute.</div>
