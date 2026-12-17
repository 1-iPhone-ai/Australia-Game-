# Independent Adversarial Review: "Gemini 4 Neon: Google's AI Leadership & Strategic Impact"

Reviewer scope: all chapters 01–13 (`report/sections/`), checked against `data/*.csv`, `data/DATA_GAPS.md`, `data/claim_verification_ledger.csv`, `models/scenario_outputs.csv`, `models/sensitivity_fcf2030.csv`, `models/scenario_model.py` and `build/_unresolved.md`. No web research was done. Line numbers refer to the current section files.

## 1. Overall assessment of reliability

**Verdict: reliable on direction, medium reliability on individual figures, with a handful of framing and tagging problems to fix before release.**

What holds up:
- **The arithmetic is sound.** I recomputed about 60 derived figures: growth rates, ratios, CAGRs, scenario cumulative totals, payback figures, the probability-weighted FCF, capex intensity, OpenRouter ratios, the 100T→~13% calculation, the stock drawdowns and the Search counterfactual. All are correct to rounding. Tables 10.2 and 13.3 reproduce `scenario_outputs.csv` exactly, and Table 13.4 reproduces `sensitivity_fcf2030.csv`.
- **Most headline metrics agree across chapters and with the canonical CSVs.** This covers the AA index (Neon 61 on v5.0.1 → 62 on v5.0.2; Fable 65; GPT-6.3 Astra 64; GPT-6.2 Astra 62), AA cost per task ($6.44 / $6.13 / $7.76 / $26.54), Search growth (19% / 17% / 12%), capex ($52.5B / $91.4B / $195–205B guide; quarterly $35.7B / $44.9B / $51.4B), the Q3 2026 Cloud figures ($30.7B, +103%, OI $11.1B, backlog $560.8B), OpenRouter (32→35→41%, ~17% coding spend, 29 Nov one-day lead, ~51% chart read, 562B vs 1.54T, 78% open-weight), Gemini MAU (1B Google vs 591–662M Sensor Tower), and Anthropic ($9B → >$30B → ~$80–81B run-rate; IPO $83 → $97.17; $1.28–1.76T).
- **Attribution discipline is generally good.** Neon-specific, Gemini 4 family and Alphabet-wide effects are separated consistently. The Ultra "more than doubled" claim is always treated as family-level, and Q3 2026 Search and FCF are always flagged as pre-Neon.
- **The "code red" trap is handled correctly.** Only Chapter 11 discusses it, and it correctly dates the code red to December 2025. I found no 2025/2026 conflation anywhere in the report.

What weakens it:
1. **The report's main investment conclusion ("underwrite Google's staying power / self-funding") rests on wording that the report's own cash-flow data contradict.** FCF was negative in Q2 and Q3 2026, YTD FCF is about −$4.8B, the 2026E is −$22.1B, and Q3 capex was 1.27x operating income. See C1.
2. **Evidence tags are inconsistent across chapters for the same fact.** Examples: $3.74/task; first negative-FCF quarter; Carbon opened to AI Pro in AI Mode; "15% more tokens"; Workspace agent on Neon; the 16 July stock drop. A reader comparing chapters will see the same claim marked [[confirmed]], [[corroborated]], [[estimate]] and [[disputed]].
3. **A few inferences are stated more strongly than their basis supports.** These are revenue per query (M2), the circular use of the scenario model as evidence for the Supernova Paradox (M3), "capex is largely customer-backed" (M4), "rivals now benchmark against it on cost" (M8), and "worst hallucination rate in the family" (M12).
4. **There are small but visible cross-chapter number conflicts.** Release cadence is 3–8 vs 3–11 weeks. Carbon's pre-Neon Arena score is 1528 vs 1526. Shipping time is 49 vs 50 days. 2027 capex estimates are $300–315B vs $315–350B.
5. **The structural evidence limit stays in place.** Primary pages were read via snippets, 7 of 9 first-pass verifiers were starved of searches, and many ledger rows remain "unverified". Individual leaderboard values should be read as ±1 rank or point.

**Net:** after the fixes below, the report's central conclusion is well supported and consistent. That conclusion is that Neon is an incremental capability release and a meaningful pricing and distribution release, inside a structurally strong but not yet economically decisive Alphabet position. It should be stated in a single canonical form (M13).

## 2. Canonical values to use everywhere

| Item | Canonical value | Source |
|---|---|---|
| Neon AA (xhigh) | 61 (v5.0.1, 18 Nov, #3); 62 (v5.0.2, Dec, #3–4 by distinct model) | aa_index_snapshots.csv; DATA_GAPS #1–2 |
| Neon AA (high / medium / low) | 60 / 55 / 44 | aa_index_snapshots.csv |
| AA $/task | Neon xhigh $6.44; Neon high $3.74 (observed_corroborated; CMP-06 not re-checked); Carbon high $7.76 (at $4/$20); GPT-6.3 Astra $6.13 (alt. $5.88); Fable 5.2 $26.54; GPT-6.2 Astra ~$4 (estimate) | pricing.csv; benchmarks.csv; DATA_GAPS #14 |
| Arena text, Carbon pre-Neon | 1528 (#1, early Nov, observed_corroborated). 1526 (9 Nov) is not canonical | benchmarks.csv |
| Arena 22 Nov | Carbon 1527 #1, Argon 1520 #2, Neon 1512 #3, Muse Wonder 1512 #4 (tie on score) | benchmarks.csv |
| Vals | Neon 70.87% #2 at launch (confirmed). Later readings of 69.8% / 69.23% are disputed; 69.76% / #3 on 15 Dec was **not re-found** | benchmarks.csv; DATA_GAPS #6 |
| FCF | Q1 2026 +$10.1B; Q2 −$5.85B to −$5.9B (first negative per dossier 14 / RE-12; dossiers 06/07 said Q3); Q3 −$9.07B; YTD ≈ −$4.8B | DATA_GAPS #31 and §2 |
| 2027 capex | No guidance ("increase significantly"). Analyst estimates: BofA ~$300B, Ives/Wedbush ~$315B, Rosenblatt ~$350B | DATA_GAPS §2 |
| Gemini 4 rollout | 30 Sep → 18 Nov = **49 days** | release_timeline.csv |
| Scenario cumulative FCF 2026–30 | −$38.0B / −$61.4B / −$92.7B | scenario_outputs.csv |

## 3. Issues, most severe first

### CRITICAL

**C1. "Self-funding" / "funds frontier AI from operating profit" contradicts the report's own cash-flow data.** (Ch. 7, 8, 10, 12)

The text says:
- Ch7 l.3: "capex funded from operating cash flow".
- Ch8 l.114: "Alphabet is the only one of the three that funds frontier AI largely from an existing profitable business".
- Ch8 l.122 (takeaway): "Alphabet uniquely self-funds frontier AI. … **Confidence: medium-high.**"
- Ch10 l.112: "Google is the only one of the three that funds frontier AI from operating profit."
- Ch10 l.93: "Self-funded, but…".
- Ch12 l.3: "it owns the stack, funds itself and sells compute to rivals".
- Ch12 l.146: "**It is self-funding.**"
- Ch12 l.176: "staying power: self-funding…".

The problem: FCF was −$5.85B to −$5.9B in Q2 2026 and −$9.07B in Q3, and YTD is about −$4.8B. Model 2026E FCF is −$22.1B, and implied Q4 is about −$17B. Q3 capex was 1.27x operating income (Ch8 l.34), and the base case has cumulative FCF of −$61B to 2030. Capex is therefore not being funded from operating cash flow; the gap is met from the balance sheet. Chapter 9 (self-funding scored 4, not 5) and Chapter 8 l.114 ("even though its FCF turned negative") show the authors know this. The takeaway wording and the confidence levels do not reflect it.

Fix. Use one formulation across all chapters:
> "Alphabet is the only one of the three whose frontier-AI spending is backed by a large, profitable legacy business ($40.58B Q3 2026 operating income) and a balance sheet that can absorb negative FCF. Since Q2 2026, however, capex has exceeded operating cash flow (FCF −$5.85B to −$5.9B in Q2, −$9.07B in Q3), so the build-out is now funded partly from accumulated cash rather than from current operations [[inference]]."

Specific replacements:
- Ch7 l.3: replace "capex funded from operating cash flow" with "capex backed by a profitable ad business and balance sheet, though FCF turned negative in Q2–Q3 2026".
- Ch8 l.122: change to "Alphabet is the best-capitalised of the three and can absorb negative FCF that would force OpenAI to raise capital; it no longer covers capex from current operating cash flow. **Confidence: medium.**"
- Ch10 l.112: replace "funds frontier AI from operating profit" with "backs frontier AI with operating profit and balance-sheet capacity; since Q2 2026 capex has exceeded operating cash flow".
- Ch12 l.3: replace "funds itself" with "can carry negative FCF from its own balance sheet".
- Ch12 l.146: change the heading to "**It can carry the build-out.**" and add "FCF has been negative since Q2 2026 [S0580][S0544] [[corroborated]]."

### MAJOR

**M1. First negative-FCF quarter: inconsistent figure, wording and tag.** (Ch7 l.54, Ch8 l.37, Ch10 l.64, Ch12 l.126, Ch13 l.11)

- Ch7: "Free cash flow was negative in Q2 (about −$5.9B) … we follow the Q2 reading … [[disputed]]".
- Ch8, Ch10 and Ch12: "−$5.85B, Alphabet's first negative-FCF quarter as a public company … [[corroborated]]".

Canonical (DATA_GAPS #31; RE-12): the Q2 2026 value is −$5.85B to −$5.9B, corroborated by three outlets, and Q2 is treated as the first negative quarter per dossier 14. Dossiers 06/07 instead said Q3 was the first.

Fix. Everywhere, write: "FCF was −$5.85B to −$5.9B in Q2 2026 [S0580][S0735] [[corroborated]], which the financial re-verification identifies as Alphabet's first negative quarter (earlier dossiers placed the first negative quarter in Q3) [[disputed]]." In Ch7, replace "about −$5.9B" with "−$5.85B to −$5.9B".

**M2. "Revenue per query is falling" is not supported by the data cited.** (Ch10 l.45, Ch12 l.81)

The text says: "Over the same quarter Google said query growth was the highest in five years [S0586] [[vendor claim]]. Revenue per query is therefore falling [[inference]]." Ch12 adds: "Query growth was the highest in five years …, so revenue per query fell [[inference]]."

"Highest in five years" is an undisclosed rate, and Search revenue grew about 12%. Revenue per query falls only if query growth exceeded about 12%, which Alphabet did not quantify. Paid clicks (+8%) and CPC (+4%) both rose, so revenue per *paid click* rose.

Fix: "If query growth exceeded Search revenue growth of about 12%, which Alphabet did not quantify, revenue per query fell; revenue per paid click rose about 4% [[inference]]." Ch12's bullet heading should read "**Revenue per query is probably falling.**"

**M3. The scenario model is used as evidence for a hypothesis that it assumes.** (Ch10 l.3, l.66–80, l.140; Ch12 l.128–131)

Ch10 says: "The paradox appears inside the model. The accelerated scenario has the best technology outcome: Google stays #1 … It also has the most negative cumulative FCF". The capex paths are set exogenously higher in the stronger scenarios (`scenario_model.py`: capex 230/280/320 for 2027). Ch13 l.86 acknowledges this: "The scenarios are built so that higher growth requires higher capex". The "Google stays #1" label is a narrative overlay that does not enter the calculation (Ch13 l.59). The model therefore cannot "show" or "support" the paradox. It restates the assumption.

Fix. In Ch10, replace "The paradox appears inside the model." with "Our scenarios are constructed so that higher growth requires higher capex; under that assumption the paradox persists to 2030. This illustrates the paradox; it is not independent evidence for it [[inference]]." Delete "Google stays #1" from the capex/FCF sentence, or label it a non-modelled overlay. In the Ch10 takeaway (l.140) and the H2 verdict, cite only the observed FCF and capex as evidence and the model as illustration.

**M4. "Capex is largely customer-backed" overclaims.** (Ch12 l.151)

The text says: "**Capex is largely customer-backed.** The backlog is $560.8B [S0587] [[confirmed]], and Cloud grew 103%". Three problems:
- The backlog is revenue, not cash margin.
- It equals about 0.4x the base-case 2026–30 capex of $1,380B.
- Total RPO includes $16.8B from the related-party Crux AI joint venture (Ch8 l.24, Ch9 l.10, Ch13 l.153).

Fix: "**Cloud demand is contracted at scale.** The backlog is $560.8B, about 2.8x 2026 capex but about 0.4x base-case 2026–30 capex, and it includes $16.8B from a related-party JV [S0587] [[confirmed]]; Cloud grew 103% [S0702] [[corroborated]]."

**M5. Neon's post-Astra Vals rank of "#3" is stated as corroborated or confirmed and carries high confidence.** (Ch3 l.116, l.146; Ch4 l.52, l.64, l.144; Ch12 l.111)

The 15 Dec 69.76% / #3 reading was **not re-found** and is omitted from the canonical dataset (DATA_GAPS #6). The remaining evidence is a disputed v2.3 page (69.8%, #3, dated 18 Nov) and a disputed 69.23% reading (25 Nov).

Fix:
- Ch4 l.52: change "By mid-December Neon is #3 … [[corroborated]]" to "Neon is probably #3 by mid-December (a v2.3 snapshot lists it #3; the 15 Dec reading was not re-found) [[disputed]]".
- Ch3 Table 3.4 and Ch4 Table 4.3: write "Neon ~#3 (disputed)".
- Ch12 l.111: split the tag so that "Its Vals #2 lasted at most 23 days" is [[disputed]] and only the ECI sentence stays [[confirmed]].
- Ch3 l.146: change "**Confidence: high** for the rankings" to "high for AA/ECI/Arena; medium for Vals".

**M6. Release cadence conflicts across chapters, and the 11-week figure ignores GPT-6.1.**

- Ch3 l.129: "each of the three labs ships a frontier update every 3–8 weeks".
- Ch4 l.138: "every 3–8 weeks over Sep–Dec 2026 [CMP-29]".
- Ch11 l.68: "roughly every 3–11 weeks (OpenAI's GPT-6 to GPT-6.2 gap was about 10.5 weeks)".

Ch3 l.32 and Ch4 l.106 cite ARC Prize ranking "GPT-6.1 Sol" between those releases. DATA_GAPS also lists GPT-6 Sol/Luna (22 Sep) and GPT-6.1 Terra (26 Oct) as single-source omissions. OpenAI's gap was therefore probably shorter than 10.5 weeks.

Fix: use a single statement in all three chapters: "Each lab updated its frontier line roughly every 3–11 weeks between Sep and Dec 2026 (the upper bound is OpenAI's GPT-6 → GPT-6.2 Astra gap; intervening GPT-6.1 releases are single-source and excluded from the canonical timeline) [CMP-29] [[inference]]."

**M7. Neon vs Carbon cost per task: the promotional-price caveat is missing outside Chapter 3, and the $3.74 figure is tagged three different ways.**

Chapter 3 (l.89) correctly notes that during Carbon's $2/$10 period its AA cost would have been about $3.88, below Neon xhigh. Ch2 l.168 and its takeaway (l.208), Ch7 l.96 ("Neon at high reaches Carbon-level scores at less than half of Carbon's cost"), Ch8 l.99 ("Neon is therefore about 17% cheaper per task than Carbon") and Ch9 omit this caveat. The tags also differ: $3.74 is [[estimate]] in Ch2, [[disputed]] in Ch8, and [[corroborated]] in Ch3, Ch4 and Ch7. The canonical row in benchmarks.csv is observed_corroborated, with "not re-checked" per CMP-06.

Fix:
- Tag $3.74 as [[corroborated]] everywhere, with the note "(not re-checked in verification)".
- After each Neon-vs-Carbon per-task comparison, add: "These comparisons use Carbon's $4/$20 standard price, in force from 1 Dec; at its $2/$10 launch-period price Carbon's AA cost would have been roughly $3.88, below Neon xhigh [[inference]]."
- In Ch8 l.99, change [TEC-21] [[disputed]] to [[corroborated]] for the $3.74 value and keep [[disputed]] only for the 32%-vs-17% gap.

**M8. "Rivals now benchmark against it on cost" overclaims.** (Ch11 l.3 and bottom line; Ch4 l.140)

The text says: "Neon changed the terms of competition more than it changed who leads. Rivals now benchmark against it on cost". The evidence is a single OpenAI launch table. IND-22 is only partially verified, and its verifier says independent data "weaken the claim that Neon set the cost-per-task reference point". Ch4, Ch7 and Ch12 show GPT-6.3 Astra at per-task cost parity, and Ch11 §11.3 itself attributes price-per-intelligence compression to new models in general.

Fix, Ch11 l.3: "Neon set a low list-price reference for near-frontier capability, and OpenAI's launch materials compared against it, including on cost; at top effort settings GPT-6.3 Astra matched it per AA task within 23 days [[inference]]."
Fix, Ch4 l.140: "OpenAI's launch table compared against Neon, including on cost [S0517] [[vendor claim]]. Even that anchor is fragile at the top effort setting…"

**M9. The Workspace agent's link to Neon is over-tagged in Chapter 9.**

Ch9 l.12 says: "the Gemini agent (running on Neon) … [S0154][S0779] [[confirmed]]". REL-05 is unverified, and ECO-11 treats the agent as family-level. Ch5 and Ch6 say "reportedly" and [[corroborated]].

Fix: "the Gemini agent (which Google Cloud's post reportedly describes as running on Neon) … [S0200][S0218] [[corroborated]]". Also note that admins can add Anthropic and OpenAI models [S0214].

**M10. Perplexity is presented as a confirmed Neon distribution partner, but the underlying figure is excluded from the canonical dataset.** (Ch6 l.29, l.107, l.115)

The 1.11T Neon-tokens claim was omitted from the dataset (DATA_GAPS §2: "partner claim, no primary URL"). Ch6's key takeaway nonetheless lists "partners (GitHub Copilot, Perplexity)" at **Confidence: high**.

Fix: in the takeaway, write "partners (GitHub Copilot [confirmed]; Perplexity, per an unverified partner claim)". In l.29, add "the figure is excluded from the canonical dataset because no primary source was captured [[vendor claim]]".

**M11. "AI revenue scale" compares Google's whole Cloud segment with OpenAI's and Anthropic's pure AI run-rates.** (Ch8 Table 8.3 l.105)

The text says: "AI revenue scale | Cloud ~$123B annualised (Q3 2026)". Google Cloud includes Workspace and non-AI GCP, so the cell overstates Google's AI-specific revenue.

Fix: relabel the row "Revenue scale (segment or run-rate)". Make the Google cell read "Cloud segment ~$123B annualised, all products; AI share undisclosed [[inference]]". Add the note "not comparable with the labs' AI-only run-rates".

**M12. "Highest hallucination rate in the Gemini 4 family" is stated as fact, though the report itself says the ranking is not settled.**

The claim appears in Ch3 Table 3.1 l.27 ("Worst in the Gemini 4 family"), Ch3 l.147, Ch4 l.111 and l.117, and Ch12 l.24. Ch3 l.102 says Argon is 15.1% on another denominator, "so the family ranking is not settled". At 15.1%, Argon would exceed Neon's 14.4%.

Fix: everywhere, use "highest in the Gemini 4 family on S0040's denominator (Argon is 15.1% on another; ranking unsettled) [[estimate]]". In Table 3.1, write "Highest in family on one source; disputed".

**M13. The answer to the central question is phrased inconsistently across Chapters 2, 3, 6, 9–13.**

The chapters mostly converge: incremental capability, significant packaging, and structural advantage at the family and Alphabet level that is not yet economically decisive. Several lines pull away from that:
- Ch11 l.3: "Neon changed the terms of competition".
- Ch6 l.115: "That breadth is a structural advantage. **Confidence: high.**" This attributes Alphabet's distribution to Neon's sweep.
- Ch4 l.140: "The more durable asset is the price anchor". Ch7 and Ch12 (Challenge 3) find the anchor already matched per task.
- Ch9 l.95: "the most durable in the industry" is stated without the C1 cash caveat.
- Ch13 never states a Neon verdict, so the scenario chapter does not close the loop.

Fix: insert one canonical verdict, worded identically, in Ch2 §2.8, Ch9 §9.6, Ch10 §10.7, Ch12 §12.9 and the Ch13 opening:
> "Neon did not by itself fundamentally strengthen Google's AI position. It is an incremental capability release (Carbon-level, #3 on AA at launch, #3–4 by mid-December) and a meaningful pricing and distribution release. The structural strengthening belongs to the Gemini 4 family (Argon/Carbon) and to Alphabet-level assets (TPUs, Cloud, distribution) that predate it. Whether Google converts that position into sustainable economic advantage is unproven; the first test is Q4 2026 results. Confidence: medium."

Ch13 should add one sentence: "Neon does not move our scenario weights; the base case (50%) already assumes a co-leader within one model cycle." In Ch6 l.115, change "That breadth is a structural advantage" to "That breadth reflects Google's pre-existing distribution, which Neon used quickly".

**M14. Ch6 dismisses competitors' distribution in one sentence.** (Ch6 l.7)

The text says: "No competitor can match that distribution reach without partners [[inference]]." ChatGPT has about 1.2B WAU (vendor claim), above Gemini on Sensor Tower panels (Ch5 l.13). Microsoft owns Windows, Office and GitHub, and the GitHub Copilot channel Neon launched on is itself Microsoft's.

Fix: "Few competitors can move a model onto so many first-party surfaces this quickly; Microsoft (Windows, Microsoft 365, GitHub, the very Copilot channel Neon used) and OpenAI (ChatGPT, ~1.2B claimed WAU) have comparable or larger reach in their own channels [[inference]]."

**M15. One-sided reasoning on the end of the promotional prices.** (Ch12 l.60)

The text says: "Doubling prices rather than extending the discounts is not the behaviour of a firm pressing a cost advantage [[inference]]." The $2/$10 prices were announced as limited-time introductory pricing (the VentureBeat headline at pricing.csv says "limited-time low API pricing"), so ending them on schedule is weak evidence. The price change also steers API demand toward Neon, Google's lower-priced near-frontier tier.

Fix: "The scheduled end of the introductory prices, rather than an extension, shows Google prioritising margin and migration to Neon over share gains in its top tier. That is consistent with, though not proof of, a lack of cost headroom [[inference]]."

**M16. T3 Code gains are over-attributed to Neon.** (Ch5 Table 5.1 l.92)

The table says: "Mostly Neon; chart groups all Gemini models". The 11 Nov–1 Dec window also includes Carbon's paid-API GA (10 Nov, at a $2/$10 promotional price) and Hydrogen's launch with a free tier (12 Nov), and the chart does not separate models. Ch5 l.49 says headlines giving Neon 15% "overstate it".

Fix: "Plausibly Neon-led, but the window also includes Carbon GA and Hydrogen; the chart groups all Gemini models [[inference]]."

**M17. The capture-gap illustration picks the comparator that maximises the gap.** (Ch10 l.43)

The text says: "A buyer therefore gets most of Fable's measured capability for about a quarter of the cost. Most of that difference is surplus that stays with the buyer". Against GPT-6.3 Astra, Neon's per-task cost is at parity ($6.44 vs $6.13), so the surplus is not Neon-specific.

Fix: add "Against GPT-6.3 Astra, which scores higher at a similar per-task cost, there is no such surplus; the gap reflects Anthropic's premium pricing as much as Google's [[inference]]."

**M18. Arena values conflict across chapters, and the "top-three sweep" carries different tags.**

- Ch3 Table 3.4 l.117: "Carbon 1528, #1" (pre-Neon).
- Ch4 Table 4.3 l.63: "Carbon 1526; Argon 1522; Muse Wonder 1511 (9 Nov)". This uses S0062, which is not in benchmarks.csv.

The canonical value is 1528 (early Nov, observed_corroborated). The sweep is also [[corroborated]] in Ch3 l.125 and Ch12 l.13 but [[disputed]] in Ch4 l.71, because Muse Wonder tied at 1512. The canonical ranks are Neon #3 and Muse #4.

Fix: in Ch4 Table 4.3, use "Carbon 1528, #1 (early Nov)" and drop the 1526/1522/1511 values, or footnote them as non-canonical aggregator values. In Ch3 and Ch12, add "(Neon tied on score with Meta's Muse Wonder at 1512; Arena ranks Neon #3)" and use [[corroborated]] consistently.

**M19. "Carbon opened to AI Pro in AI Mode" is tagged inconsistently.**

It is [[disputed]] in Ch2 l.131 and Ch6 l.31, but [[corroborated]] in Ch5 l.15 (ADO-X03), Ch8 l.88 (CMP-24) and Ch4 l.119. Ch6 itself notes that another outlet still describes Carbon as Ultra-only.

Fix: use [[disputed]] everywhere, with "reportedly".

### MINOR

- **m1. Ch12 l.102:** "within 50 days" should read "within 49 days" (30 Sep → 18 Nov), matching Ch2, Ch10 and Ch11.
- **m2. Ch12 l.20:** "[RD-17] [[confirmed]]" should be "[RD-16] [[inference]]". In the ledger, RD-16 is the SWE-bench item and RD-17 is the 32% claim, and an absence of evidence is not "confirmed". Likewise Ch12 l.44 "[ADO-02] [[confirmed]]" should be [[inference]].
- **m3. Ch9 l.79:** "analyst estimates of about $315–350B" should be "$300–350B (BofA ~$300B, Ives/Wedbush ~$315B, Rosenblatt ~$350B)", consistent with Ch7 l.50, Ch13 and DATA_GAPS.
- **m4. Ch7 l.58:** the peer capex figures ("Amazon about $220B and Meta $135–145B … [[vendor claim]]") should be tagged [[disputed]] or [[estimate]]. competitor_economics.csv marks them disputed, and they come from a secondary aggregator.
- **m5. "15% more output tokens than Carbon":** this is [[confirmed]] in Ch3 l.94 and Ch7 l.95 but [[estimate]] in Ch12 l.59. TEC-22 is unverified (the verifier could not re-find it). Harmonise to [[estimate]] with "(AA launch article; not re-found)". Optionally add CMP-07 (283M output tokens vs a 65.1M median) as corroborating colour.
- **m6. 16 July drop:** this is [[corroborated]] in Ch2 l.184 and [[disputed]] in Ch9 l.20, and Ch12 l.97 omits the Reuters "nearly 3%" altogether. Use "−4.4% to $354.64 (Reuters: nearly 3%) [[disputed]]" in all three (DATA_GAPS #34).
- **m7. Discovery Loop (Ch2 l.185, Ch9 l.20):** "Dean, Vinyals, Ghemawat and Le left to found Discovery Loop" should read "Dean founded and Vinyals co-founded Discovery Loop; Ghemawat and Le joined" (RB-03).
- **m8. Ch4 Table 4.3:** the Epoch "Neon launch (18–22 Nov)" cell contains 6 December data. Label it "(6 Dec data)" in the column header, or move it to a note.
- **m9. Ch10 l.28:** fig09 is inserted a second time, with a different caption from Ch9 ("all seven layers at or near scale" vs "six of seven"). Remove the `{{fig:fig09…}}` line from Ch10 and refer to "Figure 9 (Chapter 9)". Ch10 l.30 also repeats Anthropic's silicon and cloud scores of 0 without mentioning Ch9's dispute (it argues both should be 1); add that.
- **m10. Ch8 l.66:** "about 34–35% below the May high" computes to 33.9–34.8%. Write "about 34%".
- **m11. Ch8 l.3:** "The share price around the launch was driven by the Q3 miss, capex fears, the Anthropic IPO and competitor launches." This is a causal claim without a tag. Write "appears to have been driven by … [[inference]]".
- **m12. Ch10 l.50:** the Hydrogen comparison ("three times Gemini 3 Flash's $0.50 input price") chooses a December 2025 comparator. Against Gemini 3.7 Flash ($0.75, Aug 2026, promo) the ratio is 2x. Add that.
- **m13. Ch1 l.24:** "verified every number, citation and evidence tag" should read "checked …; unresolved items are listed in the fact-check log". Ch1 l.41 describes `[n]` citations, while the chapters use `[S0123]`; confirm that assembly converts them.
- **m14. Production (charts.py):** the fig03 AA panel subtitle says v5.0.2, 11–17 Dec, but plots v5.0.1 values. The fig07 scatter plots Neon xhigh at 61 while Table 7.2 uses 62, and the panel title "Neon is on the efficient frontier — but so is Astra" is not reconciled with the caption. Figure 4 appears before Figure 3, and Figure 13 appears in Chapter 5. Renumber or reorder.
- **m15. Tags for official disclosures:** these are inconsistent. The 350M paid subscriptions are [[confirmed]] in Ch6 and Ch12 but [[vendor claim]] in Ch8. Q3 EPS of $2.12 is [[confirmed]] in Ch8 but [[corroborated]] in Ch12. Pick one per item.
- **m16. AI Pro value per 10M subscribers:** this is "$2.0–2.4B" in Ch6 l.51 and "$2.4B" in Ch8 l.84. Use "$2.0–2.4B (annual vs monthly pricing)" in both.

## 4. Checks that passed (no action)

- **Code red (item 7 of the brief):** only Chapter 11 mentions it, and it correctly attributes the code red to Altman's memo of about 1 December 2025 after Gemini 3. It explicitly warns against 2026 conflation. No other chapter repeats a 2026 "code red" narrative.
- **Anthropic figures:** consistent across Ch7–Ch11. These are the run-rate path ($9B vendor claim → >$30B → ~$80–81B estimate), H1 revenue of $16.29B, the H1 operating loss of ~$0.69B, Q3 revenue of ~$17B (alt. $16.8B), the IPO at $83 → $97.17 and the $1.28–1.76T valuation.
- **OpenRouter:** all values agree with openrouter.csv, and the "one day, on a Sunday" and denominator caveats are carried consistently.
- **Gemini MAU and Search users:** consistent. Every chapter notes that these predate Neon and that the Sensor Tower panels are lower.
- **Scenario numbers in Ch10, Ch12 and Ch13:** match the model outputs exactly, including CAGRs of 11.9%, 18.1% and 22.8%, the implied Q4 FCF of −$17B, and the probability-weighted 2030 FCF of about $44B.
- **Over-attribution of Alphabet and market events to Neon:** none found in the financial chapters. The Jefferies +5.6%, the 20 Nov low and the 15 Dec 52-week low are all correctly treated as confounded.
