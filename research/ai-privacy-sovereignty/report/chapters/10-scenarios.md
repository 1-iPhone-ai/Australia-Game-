# 10. Strategic Forecast: Scenarios to 2040

The preceding chapters described the position at the end of 2026. This chapter looks forward to 2040. It sets out three end-states for the relationship between AI and individual sovereignty, assigns them probabilities with a structured model, and identifies the indicators that would show which one is arriving. Three cautions govern everything that follows. Every statement about 2027 or later is a forecast or a scenario condition, not a measurement. The probabilities are structured expert judgement, defensible only as ranges. And the model was revised after the adversarial review, which withdrew one of its original headline findings. The revised values are used throughout.

## 10.1 Method

### Drivers, weights and blending

The model is structured expert judgement, not a statistical model. Eight drivers were defined and weighted to sum to 1. For each driver the current evidence was read and expressed as an allocation of 100 points across the three scenarios, once for 2030 and once for 2040, with 2035 taken as the midpoint. The weighted average of the allocations forms the *driver pool*.

**Table 10.1 — Scenario drivers, weights and post-review allocations (Expansion / Uneven / Dominance)**

| Driver | Weight | 2026 evidence reading | 2030 | 2040 |
|---|---|---|---|---|
| D1 Interpretation-cost collapse and capability | 0.15 | Fixed-capability cost falling 3–5x a year (13x upper sensitivity); agent time horizons doubling every ~3.6 months [ECO-04; ECO-08; ECO-03; AGT-25]. Shared by all scenarios, so weakly diagnostic | 15/40/45 | 15/40/45 |
| D2 Sensor and data-surface expansion, gated by access | 0.10 | >7m camera glasses sold in 2025; 109,577 mapped licence-plate readers; a face-search vendor claiming more than 60bn scraped images [FOR-34; GOV-27; GOV-17]; legacy footage siloed and face ID weak in the wild [MMA-26] | 10/45/45 | 10/40/50 |
| D3 Regulatory and enforcement effectiveness | 0.15 | GDPR fines flat at ~EUR 1.2bn; laws growing ~4.6% a year; 16-month AI Act deferral; Article 5 in force [SOV-14; FOR-32; REG-19; REG-13] | 15/60/25 | 15/55/30 |
| D4 Institutional power concentration and state demand | 0.15 | Procurement-led growth; 63% cloud share; PRC operational model use; constraint only after the fact; the Section 702 lapse is *not* a constraint because collection continued [GOV-19; HIS-35; AGT-31; GOV-24; GOV-03] | 10/40/50 | 10/35/55 |
| D5 Privacy-preserving technology deployment | 0.12 | Default E2EE, attested private clouds, large on-device models (size unverified); against: UK backup withdrawal, TEE attacks [PET-13; PET-36; PET-37; PET-42; PET-09] | 35/45/20 | 40/40/20 |
| D6 AI accessibility and open-weight diffusion | 0.08 | Average token price down 84%; volume up 25x [ECO-13]. Dual-use: local models protect one's own data, but open weights evade monitoring [REG-39] | 20/50/30 | 20/45/35 |
| D7 Public demand and political salience | 0.12 | 81% concerned about company data use, 71% about government; AI concern 50% and bipartisan; DROP >550,000 [SOV-04; SOV-05; SOV-10; SOV-12; COR-20] | 30/50/20 | 30/45/25 |
| D8 Geopolitical and security pressure | 0.13 | Internet-freedom decline reported for a 16th year on a reduced sample; Chinese vendors in 63 countries; UK capability notice [FOR-41; GOV-10; PET-42] | 5/45/50 | 5/40/55 |

*Source: scenario model, post-review. Allocations are analyst judgements.*

The pool is then blended with two further components. The first is an **ignorance prior**, weighted λ = 0.10, 0.20 and 0.30 for 2030, 2035 and 2040, because long-range AI forecasts are unstable. After review the prior is residual-weighted at 25/50/25 rather than uniform. Expansion requires four conditions to hold jointly and Dominance three, while Uneven is the residual category covering every other combination, so a uniform prior over-weighted both conjunctive tails. The second is an **inertia** term, weighted μ = 0.25, 0.15 and 0.10, which pulls toward each region's 2026 status quo: Uneven for the United States, the European Union and the United Kingdom and Australia, and Dominance for Chinese state surveillance. The pool therefore carries weight 1 − λ − μ, which is 0.65 in 2030 and 2035 and 0.60 in 2040.

*Worked derivation, global 2030.* The pool's Expansion value is 0.15×15 + 0.10×10 + 0.15×15 + 0.15×10 + 0.12×35 + 0.08×20 + 0.12×30 + 0.13×5 = 17.0. Its Dominance value is 0.15×45 + 0.10×45 + 0.15×25 + 0.15×50 + 0.12×20 + 0.08×30 + 0.12×20 + 0.13×50 = 36.2, leaving Uneven at 46.8. Blending gives Expansion = 0.65×17.0 + 0.10×25 = 13.6; Uneven = 0.65×46.8 + 0.10×50 + 0.25×100 = 60.4; and Dominance = 0.65×36.2 + 0.10×25 = 26.0.

Uncertainty comes from a 20,000-draw Monte Carlo simulation, with 10,000 draws for each regional run. It perturbs the weights, the allocations (independent noise of 7 points per cell plus a correlated 6-point shock to Dominance), λ by ±50%, μ from zero to twice its central value, and the prior as a random mix of uniform and residual. Published ranges are the 10th to 90th percentiles, widened by 5 points on each side for model-form uncertainty and rounded to the nearest 5.

### Why the probabilities are defensible only as ranges

Long-range AI forecasts have a poor record of stability. The aggregate expert estimate for high-level machine intelligence moved 13 years between surveys a year apart, and METR's estimate of the agent capability doubling time roughly halved within 20 months [FOR-40; FOR-27]. Doubling-time estimates also move with the task suite and time window [FOR-46]. The model has no backtest and no reference class. The evidence base records no established democracy moving into "ambient identification, rights without remedies" between 2010 and 2026, which argues for caution about the upper end of the Dominance range for democracies.

The sensitivity analysis shows where the uncertainty lies. **The weights barely matter; the evidence readings, the inertia parameter and the prior matter a great deal.** Halving or raising by half any single driver's weight moves no scenario by more than 0.8 points in 2035. Moving 20 allocation points within one driver moves a scenario by 1–2 points. Correlated re-readings matter more: an enforcement breakthrough (D3 and D7) adds 3.5 points to Expansion in 2035, and a security shock (D4 and D8) adds 3.6 to Dominance. Inertia and the prior are the largest levers.

**Table 10.2 — Sensitivity of central values to parameters and reviewer re-readings (Expansion / Uneven / Dominance, %)**

| Variant | 2030 | 2035 | 2040 |
|---|---|---|---|
| Revised headline | 13.6 / 60.4 / 26.0 | 16.3 / 54.0 / 29.7 | 18.1 / 50.5 / 31.4 |
| Driver pool only (no prior, no inertia) | 17.0 / 46.8 / 36.2 | 17.3 / 44.6 / 38.0 | 17.6 / 42.5 / 39.8 |
| No inertia (μ = 0) | 17.8 / 47.1 / 35.1 | 18.9 / 45.7 / 35.4 | 19.9 / 44.8 / 35.4 |
| Inertia doubled | 9.3 / 73.7 / 17.0 | 13.7 / 62.3 / 24.0 | 16.3 / 56.2 / 27.4 |
| Uniform prior instead of residual | 14.4 / 58.7 / 26.9 | 17.9 / 50.7 / 31.4 | 20.6 / 45.5 / 33.9 |
| Escalatory re-reading of D6 and D7, revised parameters | 11.9 / 60.5 / 27.6 | 14.6 / 54.1 / 31.3 | 16.5 / 50.6 / 32.8 |
| Escalatory re-reading, original parameters | 12.7 / 58.9 / 28.4 | 17.0 / 48.0 / 35.0 | 20.5 / 39.9 / 39.6 |
| Deflationary re-reading (D1 and D2 neutral), revised parameters | 16.9 / 59.0 / 24.1 | 19.6 / 52.8 / 27.7 | 21.1 / 49.5 / 29.4 |

*Source: scenario model sensitivity tables, post-review.*

Uneven is modal in 2030 and 2035 in every variant tested. In 2040 it leads or ties in every variant except one: the escalatory re-reading applied to the *original*, pre-review model, where Dominance leads by 0.9 points (40.4 vs 39.5; this variant is not shown in Table 10.2, whose 'original parameters' row keeps the revised drivers and is a near-tie).

### What changed after review, and why "drift to Dominance" was withdrawn

The original model reported that probability "drifts toward Dominance more than toward Expansion" between 2030 and 2040. The deflationary review showed that this drift was mostly mechanical, and the adjudication accepted the point. In the original model Dominance rose 11.5 points over the decade: 6.7 from the growing uniform prior ((0.30 − 0.10) × 33.3), 1.8 from weight released as inertia fell to zero, and only 3.1 from the evidence readings. Expansion received the same 6.7 from the prior. A 3.6-point difference in readings cannot carry a headline when the noise on each cell is 7 points.

The review led to five changes. The uniform prior became residual-weighted. Inertia in 2040 rose from zero to 0.10, because zero assumed no institutional inertia over 14 years. D1 moved toward neutral, because every scenario assumes accelerating capability and compute is no longer the binding cost of surveillance programmes. D2 was re-read as gated by data access. D4 stopped counting the Section 702 lapse as a constraint, and D6 was re-read as dual-use. The adjudication declined the escalatory review's re-reading of public demand (D7) toward Dominance: it rested on a "resignation" reading of survey data, but the fact-checker notes that the fall in Americans reporting little or no control over company data use, from 81% to 73%, reflects higher perceived control or a change in question wording, not resignation [FOR-13].

In the revised model Dominance rises 5.4 points between 2030 and 2040: +5.0 from the prior ((0.30 − 0.10) × 25), −1.8 because the pool's weight falls from 0.65 to 0.60 (−0.05 × 36.2), and +2.2 from the readings (0.60 × (39.8 − 36.2)). Expansion rises 4.5 points (+5.0, −0.85 and +0.4). The evidence separates the two tails by under 2 points over the decade. The "drift to Dominance" is therefore withdrawn as a model result. It survives only as an analyst judgement about the asymmetry between capability curves that grow multiplicatively and enforcement that stays flat [FOR-38].

## 10.2 The three scenarios

Each scenario is described below across eight dimensions at 2030, 2035 and 2040. All cells are scenario-conditional forecasts, not predictions that the scenario will occur.

### Sovereignty Expansion

*Definition.* In jurisdictions covering most of the relevant population, use- and inference-based limits are enforced. Privacy-preserving defaults (on-device processing, E2EE including backups, attested private compute) are the mass-market norm. Delegated rights tools are widely used, state access to commercial data requires a warrant, and AI access remains broad.

*Mechanism.* Institutions deliberately rebuild the friction AI removed: legal friction, by treating inference as a new collection, and architectural friction, by confining sensitive inference to user-controlled hardware. The building blocks exist in 2026 [PET-36; PET-13; PET-25; COR-14], but each has a documented weakness [PET-09; PET-35; PET-29], and Expansion needs enforcement to grow, not just law.

| Dimension | 2030 | 2035 | 2040 |
|---|---|---|---|
| Technology | Default consumer AI on personal data runs on-device or in attested private compute | Personal agents act as privacy fiduciaries: filing rights requests and auditing inference exposure | Observation remains technically possible everywhere; sensitive inference is confined to user-controlled hardware |
| Economic incentives | Liability attaches to inference as well as collection | Verified-privacy compute is the default commercial tier, not a premium | Personal data monetised mainly through consented, licensed channels |
| Power concentration | Cloud concentration persists (top three ~63% [HIS-35]), but agencies may not buy what they could not lawfully compel | Inter-agency data pooling subject to statutory purpose limits and audit | Intelligence widely distributed; power over people constrained by law and architecture |
| Individual economic independence | Productivity gains of the kind measured in customer support (15% on average, more for novices [SOV-23]) realised through worker-controlled tools | Data and agent memory portable; switching costs fall | Individual AI capacity translates into income and bargaining power |
| Privacy and information ownership | Delegated deletion routine in leading jurisdictions | Zero-knowledge credentials replace document upload for most identity checks in the EU, UK and Australia | "Practical obscurity" re-created in law: inference from lawfully held data needs its own legal basis |
| Regulatory effectiveness | Enforcement grows faster than the law count | Cross-border penalties against offshore face search are collected | Use-based regimes interoperate with mutual enforcement |
| AI accessibility | Open weights lawful, with restrictions on uses and deployers rather than models | Frontier-adjacent capability on consumer hardware, not conditioned on identity disclosure | Privacy guarantees are a feature of the stack, not a brake on it |
| Societal consequences | AI-enabled doxxing and stalking visibly prosecuted; trust recovers from a very low base | Internet-freedom decline reverses in most democracies | High-trust adoption without a privacy backlash |

*Catalysts and shifts toward Expansion.* Hardening of enclaves against physical attack; transparency logs for inference; evaluated agents that file rights requests [SOV-32]. Politically: a US federal law limiting inference and use, a warrant requirement on Section 702 and on purchases of commercial data, a court extending *Carpenter* to purchased data or AI inference, a salient doxxing scandal involving camera glasses, or the first collected cross-border fine against a face-search firm, against a reported record of zero [GAP-44; GAP-45].

### Uneven Sovereignty

*Definition.* Protections are real but vary sharply by jurisdiction, income and technical literacy. Law counts rise while enforcement stays flat, privacy becomes a premium or postcode good, and carve-outs multiply. This is the 2026 status quo for the United States, the European Union, and the United Kingdom and Australia.

*Mechanism.* This is the extrapolation of 2026. Deregulatory moves lower compliance risk most for the largest data holders [REG-38; REG-19; REG-02]. US governance has moved to state agencies and firm-specific orders [COR-43], and encryption is being settled one jurisdiction at a time [PET-42]. AI decentralises intelligence but concentrates the returns to data: individuals end up better equipped but worse positioned.

| Dimension | 2030 | 2035 | 2040 |
|---|---|---|---|
| Technology | Agent time horizons pass METR's 200-hour benchmark ceiling (METR's naive extrapolation gives July 2027 [AGT-43]) | Camera glasses mainstream | Interpretation effectively free; what differs is who may act on it, and where |
| Economic incentives | Surveillance advertising keeps growing (US internet advertising ~15.7% a year in 2019–24: (258.6 / 124.6)^(1/5)^ ≈ 1.157 [COR-31; COR-32]) | Two-tier market: paid "sovereign" tiers with private compute, ad-funded tiers with inference | Inference markets regulated in some blocs, booming in others |
| Power concentration | State capability grows by procurement and data pooling [GOV-38] | Cloud and compute concentration persists; regional "AI sovereignty" blocs form | Protective and surveillance blocs coexist with platforms spanning both |
| Individual economic independence | Novice productivity gains coexist with employer capture of output | Income and literacy determine who is protected and who is profiled | Sovereignty a function of citizenship and wealth |
| Privacy and information ownership | Delegated deletion where a state provides it, almost nothing elsewhere | Rights depend on residence (EU, California, Illinois) | Practical obscurity survives only where law re-creates it |
| Regulatory effectiveness | Law count saturates while enforcement stays flat | EU high-risk obligations apply from December 2027 [REG-19] with light enforcement | Law near-universal on paper; enforcement concentrated in a handful of regulators |
| AI accessibility | Personal-data features withheld or delayed in some jurisdictions, as ChatGPT memory initially was [AGT-41] | Monitored hosted and unmonitored open channels coexist [REG-39] | Access broad; quality of privacy protection varies with the access tier |
| Societal consequences | High concern and low trust; harms fall on people with sparse or atypical data [AGT-39] | Scandals produce local fixes, not systemic change | Chronic low trust; selective chilling among minorities, migrants and dissidents |

*Catalysts and shifts toward Uneven.* Third-party face-identification on commodity glasses, already chained in a 2024 demonstration [AGT-18]; paid "sovereign" tiers; open weights keeping the unmonitored channel alive [REG-39]. Politically: more than 30 state privacy laws with no federal floor, further encryption carve-outs, and EU high-risk rules applied with light enforcement.

### Surveillance Dominance

*Definition.* States, platforms or both routinely interpret observed data at population scale with little practical constraint. Identification in public is ambient, legal rights exist on paper but yield no remedies, and privacy is available mainly through non-participation. Chinese state surveillance is classified here in 2026.

*Mechanism.* Three cheap layers stack, and a fourth gates them: ubiquitous sensors [GOV-27; FOR-34], identity graphs [HIS-27; COR-25], near-free interpretation [AGT-16; AGT-17], and *data access*, which arrives through procurement, compulsion or platform ownership rather than camera counts [GOV-38; GOV-23]. The composite claim that every camera plus face ID yields names, passwords and conversations at scale is speculative: each link has been shown only in isolation [MMA-09; MMA-05]. Error does not prevent Dominance. Running the published deanonymisation pipeline over a million closed-world profiles at 55–68% recall and 90% precision would wrongly name about 61,000–76,000 people (550,000 / 0.9 − 550,000; 680,000 / 0.9 − 680,000), for about USD 1–4 million [ECO-30; AGT-07; AGT-10]. Error restrains surveillance only where the operator pays for false positives.

| Dimension | 2030 | 2035 | 2040 |
|---|---|---|---|
| Technology | Population-scale re-analysis of existing archives (unverified inference [HIS-45]) | Continuous multi-sensor identification (face, gait, voice) fused with online identity | Observation and inference ambient; PETs persist only as niche tools |
| Economic incentives | Per-profile deanonymisation falls from USD 1–4 [AGT-10] toward cents | Inference is the business model; behavioural prediction sold as a utility | Data monopolies entrenched by sensor ownership |
| Power concentration | State–platform fusion; Section 702-type authorities renewed without warrants | A handful of states and platforms hold population-scale behavioural models | Durable asymmetry between institutions and individuals |
| Individual economic independence | Inferred-trait scoring spreads into insurance, employment and credit [COR-41] | Opportunity conditional on behavioural scores | Independence contingent on compliance with behavioural norms |
| Privacy and information ownership | Practical obscurity gone; privacy mainly through non-participation | Information about a person owned by whoever can infer it | Privacy a privilege of the powerful |
| Regulatory effectiveness | Laws on the books; enforcement nominal | Regulators captured or bypassed | Formal rights, no remedies |
| AI accessibility | Frontier capability licensed or identity-gated for the public | Open weights restricted under security rationales | Capability abundant for institutions, rationed for individuals |
| Societal consequences | Chilling and self-censorship; transnational repression scales [AGT-31] | Low-trust equilibrium; dissent and minorities most exposed | Normalised surveillance; reduced political pluralism |

*Catalysts and shifts toward Dominance.* Native face recognition on mass-market glasses [AGT-19]; fused gait, voice and face re-identification; agents running standing investigations once time horizons pass the benchmark ceiling [AGT-43]; falling safe-completion scores on personal-data requests [MMA-03]. Politically: a security shock that triggers emergency powers, Section 702 reauthorised without a warrant requirement alongside unrestricted data purchases, mandated client-side scanning of encrypted services, financed exports of surveillance systems, and public resignation, meaning concern falling together with perceived control.

## 10.3 Probabilities

**Table 10.3 — Global scenario probabilities for a typical jurisdiction (post-review)**

| Scenario | 2030 central (range) | 2035 central (range) | 2040 central (range) |
|---|---|---|---|
| Sovereignty Expansion | 13.6% (5–25%) | 16.3% (10–25%) | 18.1% (10–30%) |
| Uneven Sovereignty | 60.4% (45–75%) | 54.0% (40–65%) | 50.5% (35–60%) |
| Surveillance Dominance | 26.0% (15–40%) | 29.7% (20–45%) | 31.4% (20–45%) |

*Ranges are widened 80% intervals and do not sum to 100%. They exclude discrete regime change. Original pre-review centrals were 14.4 / 58.9 / 26.7 (2030), 18.8 / 47.8 / 33.3 (2035) and 22.4 / 39.4 / 38.2 (2040).*

The 2040 ordering of Uneven and Dominance is not robust. On the evidence readings alone the 2040 pool is 17.6 / 42.5 / 39.8, a gap of 2.7 points that lies inside the model's own noise. Uneven leads in the central case mainly because of the inertia and prior parameters.

**Table 10.4 — Regional probabilities: ranges and central values (Expansion / Uneven / Dominance, %)**

| Region | 2030 range | 2035 range | 2040 range | 2035 central |
|---|---|---|---|---|
| United States | 5–25 / 45–75 / 15–40 | 10–25 / 40–65 / 20–40 | 10–30 / 40–60 / 20–45 | 15.8 / 54.8 / 29.4 |
| European Union | 10–30 / 45–75 / 10–35 | 10–30 / 45–65 / 10–35 | 15–30 / 40–60 / 15–35 | 20.9 / 56.3 / 22.8 |
| China | 0–15 / 10–30 / 65–85 | 0–15 / 10–30 / 55–80 | 5–20 / 15–35 / 50–75 | 7.1 / 23.8 / 69.1 |
| UK and Australia | 5–25 / 45–75 / 10–40 | 10–25 / 45–65 / 15–40 | 10–25 / 40–60 / 20–40 | 15.7 / 56.4 / 27.9 |

*Source: scenario model regional runs. Drivers D1, D2 and D6 are treated as global; the others are re-read by region.*

The US results track the global ones because the evidence base is US-heavy. The EU is the region likeliest to reach Expansion, on the strength of Article 5 [REG-13], though flat fines [SOV-14] and the Omnibus deferral [REG-19] hold it back. China's 5–20% Expansion range for 2040 comes mainly from the ignorance prior, which represents regime-change risk over 14 years. No driver reading points that way [REG-27; GOV-10].

![Fig. 17 — Strategic scenarios 2030–2040: global central probabilities with model 10th–90th percentile lines and widened judgement ranges (left), and regional central probabilities for 2035 (right). Source: eight-driver structured expert-judgement model with Monte Carlo over weights, inertia and prior, post-review; forecasts, not statistical estimates; ranges exclude regime shocks.](../charts/fig17_scenarios.png)

### The population-weighted view

The global figures describe a *typical jurisdiction*, not a randomly chosen person. A crude population weighting, using approximate 2025 populations from outside the ledger (China 1.41bn, EU 0.45bn, US 0.34bn, UK and Australia 0.10bn, world 8.2bn), gives a darker picture.

**Table 10.5 — Population-weighted central values (Expansion / Uneven / Dominance, %)**

| Series | 2030 | 2035 | 2040 |
|---|---|---|---|
| A. Four modelled regions only (2.30bn people) | 8.9 / 35.8 / 55.2 | 11.5 / 36.1 / 52.4 | 13.5 / 36.9 / 49.7 |
| B. World, with the rest of the world at the global central | 12.3 / 53.5 / 34.2 | 14.9 / 49.0 / 36.1 | 16.8 / 46.7 / 36.5 |

For series A in 2030, Dominance = (1.41×75.9 + 0.45×19.3 + 0.34×25.7 + 0.10×24.2) / 2.30 = 126.9 / 2.30 ≈ 55.2. For series B, Dominance = (2.30×55.2 + 5.90×26.0) / 8.2 ≈ 34.2. Series B is a placeholder, because the other 5.9 billion people are not modelled. It probably understates, given that Chinese-linked vendors supplied AI surveillance in 63 countries [GOV-10]. Both series show that the share of people living under Dominance conditions is materially higher than the typical-jurisdiction figure.

### A regime-shock illustration

The Gaussian noise in the simulation cannot represent discrete shocks, such as a security emergency, a client-side-scanning mandate or native face identification on mass-market glasses [AGT-19]. As an illustration, reclassifying the US status quo as Dominance and moving four drivers (D3, D4, D7 and D8) 20 points from Uneven to Dominance turns the US 2035 central from 15.8 / 54.8 / 29.4 into 15.8 / 32.7 / 51.5. In 2030 it moves from 13.1 / 61.2 / 25.7 to 13.1 / 29.1 / 57.9. A single regime change flips the modal scenario. No probability was assigned to such shocks, because the evidence base offers no defensible method for estimating one. If a shock occurs, the model should be re-scored rather than re-sampled.

## 10.4 Trend extrapolations

The rows below are naive extrapolations of measured rates. They are forecasts and matter for their order of magnitude, not their precise values.

**Table 10.6 — Trend extrapolations to 2030 and beyond (forecasts)**

| Series and 2026 reading | Arithmetic | Forecast and caveat |
|---|---|---|
| Fixed-capability AI analysis cost, falling 3–5x a year for mature capability (central 4.7x; 13x an upper sensitivity only) [ECO-04; ECO-08; ECO-03] | 2026→2030: 3^4^ = 81; 4.7^4^ ≈ 488; 5^4^ = 625; upper 13^4^ = 28,561 | Analysis compute ~80–600x cheaper by 2030 on the 3–5x planning range (FOR-39's 4.7–13x a year gives ~500–29,000x) [FOR-39]. Compute is a small share of programme cost: at a 10% share, a 4.7x fall raises affordable volume only 1 / (0.9 + 0.1/4.7) ≈ 1.09x |
| Agentic deanonymisation at USD 1–4 per profile [AGT-10] | USD 1–4m per million profiles; illustratively, at 3x a year, ÷81 ≈ USD 12,000–49,000 by 2030 | Direction cheaper; rate unmeasured, and frontier per-task costs have risen [ECO-08] |
| METR 50% time horizon ~27 hours, doubling every 3.61 months (CI 2.08–4.94) [AGT-25]; earlier estimate 7 months [AGT-24] | 200 h needs log₂(200/27) ≈ 2.89 doublings: ~10.4 months (CI 6.0–14.3), or ~20.2 months at 7 months; at 3.61 months, 12 months ≈ 2^3.32^ ≈ 10x | Benchmark ceiling passed around mid-2027 to early 2028 on the current doubling time (METR's own naive extrapolation: July 2027 [AGT-43]), or mid-2028 at the older rate. 50% reliability is not operational reliability: a 100-step chain at 99% per step succeeds ~37% of the time [AGT-37] |
| Countries using AI surveillance: 75 of 176 (2019) to 97 of 179 (2022) [GOV-09; GOV-12] (2022 figure unverified) | Logistic fit reaches ~80% (~144 countries) by 2030; linear ~156 | ~145–155 countries by 2030; no data after 2022 |
| National privacy laws: 172 (March 2025), +3.3 a year long-run, +5.4 since 2020 [FOR-32] | 172 + 5×3.3 = 188.5 to 172 + 5×5.4 = 199, against 194 UN members [FOR-31] | Saturation around 2030; law counts lose value as an indicator [FOR-38] |
| California DROP: >550,000 (early Oct 2026), ~1.4% of population [COR-20; FOR-16] | Base 550,000 / 0.014 ≈ 39.3m; 5% ≈ 1.96m; gap 1.41m; at 62,500 a month 22.6 months, at 38,500 a month 36.7 months | 5% threshold between about August 2028 and late 2029; enrolment comes in publicity-driven bursts |
| Smart glasses: >7m Meta units sold in 2025 [FOR-34]; IDC 13.6m (2026) to 27.3m (2030) [FOR-44] (unverified) | 13.6 × 1.189^2^ ≈ 19.2m (2028); ≈ 22.9m (2029); ≈ 27.3m (2030) | Tens of millions of head-mounted cameras by 2030, not bound by legacy CCTV's resolution limits |

The pattern is that capability and sensor curves grow multiplicatively, while governance curves are saturating (law counts) or flat (enforcement) [FOR-38]. That asymmetry is the main reason for concern after 2030. It is an analyst judgement, not a model output, because capability growth is shared by all three scenarios and discriminates between them only weakly.

## 10.5 Leading indicators and catalysts

The indicators matter more than the numbers. Each has a 2026 reading and a threshold that would move the driver readings in section 10.1.

**Table 10.7 — Leading indicators**

| Indicator | 2026 reading | Threshold | Direction |
|---|---|---|---|
| Fixed-capability inference price decline | ~4.7x a year (mature) to ~13x (average) [ECO-03; ECO-04] | ≥5x a year through 2030 with no inference-use limits; below 3x means slower erosion | Dominance |
| Agent time-horizon doubling time | ~3.61 months [AGT-25] | Stays under 6 months through 2028 | Dominance |
| Agent vs investigator cost ratio | 17.9x, single small-sample preprint [AGT-16] | >100x with accuracy parity in a replicated study | Dominance |
| Deanonymisation recall at 90% precision | 55–68%, closed pools [AGT-07; AGT-10] | >80% in open-world evaluations | Dominance |
| Annual GDPR fines | ~EUR 1.2bn, flat [SOV-14] | >20% growth a year for three years means Expansion; flat means Uneven | Expansion |
| Share of GDPR fines via one regulator | ~57% [SOV-15] | <40% means Expansion; >50% means Uneven | Uneven |
| US comprehensive privacy law coverage | 23 states, no federal law [FOR-42; FOR-33] | Federal law with inference or use limits means Expansion; >30 states with no floor means Uneven | Uneven |
| California DROP enrolment | >550,000, ~1.4% [COR-20; FOR-16] | >5% of covered population | Expansion |
| Section 702 | Lapsed, collection continuing; House six-month extension [GOV-02; GOV-03; GOV-04] | Reauthorised without warrants means Dominance pressure; warrants for US-person queries mean Expansion; a lapse alone is not diagnostic | Dominance |
| Camera glasses and native face ID | >7m Meta glasses sold in 2025; face-ID feature considered, not launched [FOR-34; AGT-19] | Native face ID on a mass-market product, or >20m units a year | Dominance |
| Licence-plate reader network | 109,577 mapped nodes vs ≥30 localities cancelling [GOV-27; GOV-28] | >200,000 nodes with routine federal sharing means Dominance; net removals mean Expansion | Dominance |
| Jurisdictional E2EE carve-outs | UK backup encryption withdrawn; tribunal ruling November 2026 [PET-42; PET-43] | Two or more further jurisdictions means Uneven; UK reversal means Expansion; mandated client-side scanning means Dominance | Uneven |
| Certified EU identity wallets | Zero certified (October 2026; unverified) [PET-46] | >15 member states with certified selective-disclosure wallets by 2028 | Expansion |
| Internet freedom, fixed panel | 16th year of decline, on a sample cut from 72 to 38 countries [FOR-41] | Net improvement in most of the fixed 2026 panel for two editions means Expansion; decline past 2028 means Dominance | Dominance |
| Public concern about AI | 50% more concerned than excited; 61% want more control [SOV-10; SOV-11] | >60% concerned and privacy salient in a national election means Expansion; falling concern with falling perceived control means Dominance | Expansion |
| Cross-border face-search fines collected | ~EUR 95.7m imposed, none reported collected [GAP-44; GAP-45] | Any cross-border collection | Expansion |

*Source: scenario model leading-indicator set (16 of 22 shown). The cost-ratio indicator rests on one unreplicated preprint.*

Two dated checkpoints come first. Section 702 collection certifications expire on 17 March 2027 [GAP-36; HIS-02], and the EU's deferred high-risk obligations apply from 2 December 2027 [REG-19]. The model should be re-scored whenever a threshold is crossed. Beyond those dates the decisive catalysts are the ones listed under each scenario: native face identification on consumer glasses, a security emergency, a warrant requirement on the state as buyer, and the first collected cross-border fine.

<div class="callout"><strong>Key finding.</strong> Uneven Sovereignty is the modal outcome through the mid-2030s (central 60% in 2030 and 54% in 2035) in every model variant tested. Whether 2040 looks more like Uneven or like Surveillance Dominance cannot be resolved on current evidence: the evidence-only readings differ by under 3 points. For people rather than jurisdictions the picture is darker, with a population-weighted Dominance share of about 50–55% across the four modelled regions. Expansion remains achievable without slowing AI, but it requires enforcement capacity to grow at something like the rate of capability, and no 2026 indicator shows that happening.</div>

<div class="callout warn"><strong>Evidence caution.</strong> All probabilities in this chapter are structured judgements from a model with no backtest. They exclude regime shocks, depend heavily on two unanchored parameters (inertia and the prior), and should be read as ranges. Several driver readings rest on unverified claims, including the on-device model size [PET-37], the 2022 surveillance-country count [GOV-12] and the EU wallet count [PET-46].</div>
