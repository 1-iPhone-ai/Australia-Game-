# Dossier 13 — Remediation: Independent Re-verification of Benchmark and Competitive Claims

*Information cutoff 2026-12-17. A skeptical re-check of the material technical and competitive numbers in dossiers 01–04 and 08–09. Earlier fact-checkers had marked many of them "unverified" because the search budget ran out. This pass used **28 fresh WebSearch calls**. Direct page fetches were not attempted: artificialanalysis.ai, lmarena, blog.google and similar sites are proxy-blocked. Every value below therefore comes from search-engine snippets of primary pages (AA, ARC Prize, Vals, Arena, Epoch) or from secondary relays, and is labelled that way. Ids use the prefix RD-.*

Classification tags: **confirmed** (primary or official page, seen via snippet) · **corroborated** (two or more independent credible sources) · **vendor_claim** · **estimate** · **inference** · **disputed** · **forecast**.

---

## Summary

- **Most headline numbers hold.** These are now supported by fresh searches:
  - AA Index 61 → 62 for Neon (version drift)
  - GPT-6.3 Astra 64, Claude Fable 5.2 65
  - GPT-6.2 Astra 62, GPT-6.2 Sol 57, Opus 5.5 59, Carbon 60 (all on v5.0.1)
  - Cost per index task: Astra $6.13, Fable $26.54, Carbon $7.76
  - ARC-AGI-2: Neon 93.8% at $0.32 (ARC Prize's own X post), Carbon 94.2%, Gemini 3 Pro 31.1%
  - Vals 70.87% at launch
  - Arena: GPT-6.3 Astra 1549 (#1) and Neon 1511 (#5)
  - Epoch ECI: GPT-6.3 Astra 175, Neon 170
  - Pichai's 100T tokens and the "Day-1 paid-API record" (as vendor statements)
  - Google passing Anthropic in OpenRouter daily spend on 29 Nov
  - Neon around 17% OpenRouter coding spend share (week of 23 Nov)
- **What a skeptic should take away:**
  1. **AA scores move between index versions.** The versions are v5.0 (27 Oct), v5.0.1 and v5.0.2. Carbon was 59 at launch on v5.0 and 60 later. Opus 5.5 was 58 on v5.0 and 59 on v5.0.1. Neon was 61 at launch and is 62 now. Always cite the version.
  2. **Neon is not #2 or #3 "globally" today on AA.** Fable 5.2 (65) and GPT-6.3 Astra (64) lead it. GPT-6.3 Astra's persistent mode (63) and GPT-6.2 Astra (62 on v5.0.1) are level with it or above. By distinct model, Neon is about #3 to #4 (inference).
  3. **The "Gemini 4 top-3 sweep on 18 Nov" date is not supported.** The sweep I found is on the 22 Nov Arena board: Carbon 1527, Argon 1520, Neon 1512. Meta's Muse Wonder was also at 1512.
  4. **Two numbers in the dossiers could not be found anywhere:**
     - The **OpenAI-reported Terminal-Bench 4.1 figures (Neon 61.2%, Astra 67.3%).** OpenAI's chart is image-only in search results.
     - The **Vals 69.76% (15 Dec)** figure. Vals' own snapshots show 70.87% (model page) and 69.23% (25 Nov), and a v2.3 page shows 69.8%. 69.76% is consistent with 69.8% rounded, but it is not confirmed.
  5. **"51.5%" Google share of Google+Anthropic OpenRouter spend is an estimate.** OpenRouter published no lab-level table. One analysis reads its chart as roughly 51% / 49%.
  6. **Google's "32% cheaper per task than Carbon" is a vendor claim.** It is measured at Neon's default HIGH setting, against an unspecified Carbon baseline. AA's independent number is about 17% (xhigh vs high, $6.44 vs $7.76).
  7. **No SWE-bench Verified or SWE-bench Pro score for Neon exists in any source found.** Google's coding row is SWE-sweep.
  8. **No AA Intelligence Index score was found for Gemini 4 Hydrogen.**

---

## Verified / Corrected Findings

### A. Artificial Analysis Intelligence Index

**RD-01 — Neon AA score: 61 at launch, 62 currently.** `corroborated`
- AA's launch article (2026-11-18) gave Neon (xhigh) 61, 1 point above Carbon (high, 60). This was established in dossier 02's check and re-surfaced in this pass [1][2].
- AA's head-to-head comparison page, as relayed by FourWeekMBA, now shows **Fable 5.2 65 (max) vs Neon 62 (xhigh)** [3].
- The drift fits the move from v5.0.1 to v5.0.2: the GPT-6.3 Astra article is scored on v5.0.2 [4].
- Best-supported value: **61 (v5.0.1, 18 Nov) → 62 (v5.0.2, Dec)**.

**RD-02 — GPT-6.3 Astra: 64 (max), #2, one point behind Fable 5.2 (65).** `confirmed`
- Source: AA article "OpenAI's GPT-6.3 Astra is 1 point behind Claude Fable 5.2 at ~4x lower Cost per Task" (2026-12-11), seen via snippet, plus the AA model pages [4][5].
- Effort ladder: persistent 63, max 64, xhigh 62, high 61, medium 57, low 43.
- Corroborated by OfficeChai and CryptoBriefing [6][7].
- TheNewStack says Fable leads by **0.8** points unrounded [8].
- AA says Fable spends about 230k more output tokens per task for its lead [4].

**RD-03 — Claude Fable 5.2: 65 (max), #1 on AA.** `confirmed`
- Supported by RD-02 and by the AA comparison page [3][4].

**RD-04 — GPT-6.2 Astra 62 and GPT-6.2 Sol 57 (both max, v5.0.1); Carbon 60 and Opus 5.5 59 on the same version.** `confirmed` (AA article, 2026-11-17, via snippet) / `corroborated` (OfficeChai)
- AA says GPT-6.2 Astra "overtakes Gemini 4 Carbon (60) and Claude Opus 5.5 (59)" and trails only Fable 5.2 [9][10].
- **Correction to the record:** the Opus 5.5 "59" claim holds on v5.0.1, but on v5.0 (Oct) Opus 5.5 scored 58 [11][12]. Opus 5.5 is not "59" in every snapshot.

**RD-05 — Neon's current AA rank.** `inference`
- On the latest figures, Fable 5.2 (65) and GPT-6.3 Astra (64) are ahead of Neon.
- GPT-6.3 Astra persistent mode (63) is above Neon if it is counted as a separate entry.
- GPT-6.2 Astra (62 on v5.0.1; v5.0.2 value not found) is level with Neon.
- By distinct model, Neon is **about #3, or #4 if the tie breaks against it**. It is not "#2 globally". AlphaSignal's headline "ranks second globally at half the cost" refers to the Vals Index, not AA [13].
- Its launch-day rank was #3, behind GPT-6.2 Astra (max) and Fable 5.2 (max) [1][2].

**RD-06 — Gemini 4 family AA scores.** `confirmed` for Carbon and Argon; `still unverified` for Hydrogen
- **Carbon:** 59 on v5.0 at launch (AA, 2026-10-28, "new #1"); 60 on v5.0.1 [11][14][9]. Cost $7.76 per index task, about 23% below Opus 5.5 [14].
- **Argon:** 53 on the pre-v5 index (AA, 2026-09-30), matching GPT-6 Astra (max, 53), at **$1.99 per task** with a launch discount [15].
  - Carbon's article says Carbon is 9 points above Argon. That *implies* Argon at about 50 on v5 (inference, not a reported figure) [14].
- **Hydrogen:** no AA Intelligence Index score was found in two searches.

**RD-07 — Cost per Intelligence Index task.**

| Model | Figure | Classification | Note | Source |
|---|---|---|---|---|
| Neon (xhigh) | $6.44 | `confirmed` | Verified in an earlier pass | [1] |
| Carbon | $7.76 | `confirmed` | | [14] |
| GPT-6.3 Astra (max) | $6.13 | `confirmed` | One AA model-page table shows **$5.88**, a version or page discrepancy | [4][5] |
| Claude Fable 5.2 (max) | $26.54 | `confirmed` | Hence "~4x" | [4] |
| GPT-6.2 Astra (max) | about $4 | `estimate` | Read off a chart by a secondary source | [10] |

Neon vs Carbon at AA works out to **about 17% cheaper**. That conflicts with Google's 32% (see RD-15).

**RD-08 — Pre-Neon baseline.** `corroborated` for 3.1 Pro; `still unverified` for 3 Pro
- Gemini 3.1 Pro Preview scored **57** on the AA index of its era (Feb 2026, v4.x), at $892 to run the index, per The Batch [16].
- Gemini 3 Pro's AA score was not returned by any search.
- AA versions are not comparable across v4 and v5, so a "Gemini 3 → Neon" AA delta should not be computed.

### B. ARC-AGI

**RD-09 — Neon ARC-AGI-2 93.8% at $0.32 per task; ARC-AGI-1 98.5% at $0.17.** `confirmed`
- Source: ARC Prize's own X post, which says "Neon's 93.8% on ARC-AGI-2 ties Fable 5.2 for fifth, behind both Astra models, GPT-6.1 Sol, and Gemini 4 Carbon." The arcprize.org/results row matches [17][18].
- **Skeptic's note:** Fable 5.2's ARC Prize row reads the same: 98.5% and 93.8%. Several searches surfaced only the Fable row, which raised a conflation concern. ARC Prize's post settles it: the scores are an actual tie.
- **Date discrepancy:** the results page dates the entry 18 Nov; the X post is dated about 24 Nov [17].
- Reasoning level: "medium" is stated by third parties and by dossier 02's sources. It was not seen on ARC Prize's own snippet.

**RD-10 — Family and baseline on ARC-AGI-2.** `confirmed` (ARC Prize page) / `corroborated`

| Model | ARC-AGI-2 | Cost per task | Date | Source |
|---|---|---|---|---|
| Gemini 4 Carbon | 94.2% | — | 10 Nov | [18] |
| Gemini 4 Hydrogen | 92.5% | — | — | [18] |
| Gemini 4 Argon | 91.3% | $0.32 | — | [18][19] |
| Gemini 3 Pro | 31.1% | — | Nov 2025 | [20] |
| Gemini 3.1 Pro Preview | 77.1% | $0.96 | — | [20] |

- Gemini 3 Pro's 31.1% is ARC Prize Verified, from Google DeepMind's benchmark table [20].
- Argon's ARC-AGI-3 standard-harness score is 49.8%, against 97.5% with the provider harness [19].

### C. Vals Index

**RD-11 — Neon 70.87% at launch (#2 of 42).** `confirmed` (vals.ai model page via snippet)
- AlphaSignal says it trailed Fable 5.2 by 0.4 points [13][21].
- **Other Vals snapshots conflict:**
  - **69.23% at $7.40 per test** on the Vals Index leaderboard dated 25 Nov [21].
  - **69.8% (#3)** on a Vals Index v2.3 page dated 18 Nov [22].
  - 70.9% (#2) on a 5 Dec aggregator [22].
- **69.76% (15 Dec) was not found** in any result. It is consistent with the rounded 69.8%. Status: `still unverified` (exact value).
- Best-supported statement: Neon was **about 69–71% depending on index version or snapshot**, #2 at launch and #3 after GPT-6.3 Astra.

**RD-12 — GPT-6.3 Astra Vals 71.7% (#1).** `corroborated`
- Sources: aggregators and a v2.3 page citing OpenAI's announcement [22][23].
- The exact **71.74% was not found**, only 71.7%.
- Fable 5.2 is listed at 70.4% in one launch table [23].
- Carbon is at 70.45% (Vals benchmarks page, 16 Nov) [21]. That supports dossier 02's 70.45% over dossier 03's 69.27%, though the two may be different index versions.

### D. LMArena / Arena text

**RD-13 — GPT-6.3 Astra (Max) 1549, #1 of 430; Neon (xHigh) 1511, #5.** `confirmed`
- Source: Arena's own GPT-6.3 Astra model page, via snippet. The snapshot is undated but post-11 Dec [24].
- The figure of **about 1523 for Neon is undated** (comparison aggregator) and should not be used [24].

**RD-14 — Gemini 4 top-3 sweep.** `corroborated` (sweep) / `disputed` (date)
- On the **22 Nov 2026** board (427 models, 9.24M votes), Google held #1–#3: Carbon (High) 1527, Argon (High) 1520, Neon (xHigh) 1512 [25].
- Meta's Muse Wonder (Max) was also at 1512 (#4). Opus 5.5 (High) led Anthropic at 1507, and OpenAI had no top-15 model at that time [25].
- No source dated the sweep to **18 Nov**, so use "by 22 Nov".
- An early-November report had Carbon #1 at 1528 [26].

### E. Epoch Capabilities Index (ECI)

**RD-15 — GPT-6.3 Astra 175 (#1 of 255); Fable 5.2 172; GPT-6.2 Astra 171; Neon 170.** `confirmed`
- Source: epoch.ai/models/gpt-6-3-astra, via snippet, as of about 16–17 Dec [27].
- The **171.58 (#2) figure is also real but older.** It comes from FourWeekMBA's reading of Epoch data updated 6 Dec: Fable 172.87, Neon 171.58, GPT-6.2 Astra 171.38, with overlapping intervals [28].
- Pydantic's registry shows Neon at 171.8 [29].
- Epoch refits ECI as data arrives, so all of these values are snapshots. For example, GPT-6.2 Astra was reported at 174 on 17 Nov and is 171 now [30].
- Best current value: **Neon 170, about #4**.
- **Naming hazard:** OpenAI's GPT-6.3 Astra system card reports **171.8 on an "OpenAI Epoch Capabilities Index v1.2"**. That is OpenAI's own composite. It is not Epoch's 175, and the two should not be confused [30].

### F. Coding, agentic and HLE

**RD-16 — Terminal-Bench 4.1.** `disputed`

| Figure | Source | Classification |
|---|---|---|
| **Neon 65.2%** | Google-reported; relayed by Emergent | `vendor_claim` [31] |
| **Vals TB 4.1 (10 Dec, mini-SWE-agent):** Fable 5.2 66.16%, GPT-6.2 Astra 65.66%, Carbon 64.14%, **Neon 63.64%**; GPT-6.3 Astra not listed | Vals | `confirmed` [32] |
| **TB 4.1-AA (medium effort):** GPT-6.3 Astra 60.6%, Neon 55.1% | Tracker, attributed to OpenAI's announcement | `vendor_claim` [33] |
| **OpenAI launch table: Neon 61.2%, Astra 67.3%** | Not found. OpenAI's TB chart is image-only in search results | `still unverified` [8][34] |
| Neon 61.20% | BenchLM, cited in dossier 02 | Not re-found; may be where "61.2" came from |

Different harnesses and effort settings make these figures non-comparable.

**RD-17 — SWE-bench Verified / Pro.** `confirmed absence`
- No Neon score was found in any source.
- Google's coding row is **SWE-sweep**: 12.8% with the mini-SWE harness and 39.0% inside Antigravity [31][35]. The harness sensitivity is large.

**RD-18 — HLE.** `corroborated`
- **HLE-Diamond: Neon 71.3%**, against Opus 5.5 67.9% and GPT-6.2 Sol 64.0% (Emergent summary of Google's table) [31].
- One source attributes the figure to AA's ranking. This is consistent with dossier 02 (Klu, Wikipedia).
- The full HLE (non-Diamond) score was not found.

### G. Google's own claims

**RD-19 — "32% lower cost per task than Carbon."** `vendor_claim`; the baseline is underspecified
- Several outlets say Google claims this at Neon's **default HIGH** level, without saying which Carbon price or setting it used [36][37].
- Carbon's introductory price ended 30 Nov and doubled to $4/$20 on 1 Dec. The comparison is therefore date-sensitive: Neon at $3/$15 is more expensive per token than Carbon before 1 Dec and cheaper after [36][37].
- Independent figures:
  - AA: about 17% (xhigh $6.44 vs Carbon $7.76) [1][7].
  - Capital & Compute says AA found Neon high matches Carbon high at "less than half" the cost at Carbon's $4/$20 pricing [36]. This is an `estimate` and single-source.

**RD-20 — Pichai: 100T cumulative API tokens in about two weeks, "50% faster than any of our prior models".** `vendor_claim` (statement corroborated by multiple outlets)
- Date: 9to5Google's URL is dated 4 Dec; most outlets say the X post was 5 Dec [38][39].
- It is a cumulative total, about 5.9T per day on average. There is no paid/free breakdown and no counting definition [38].

**RD-21 — "Neon set a new Day-1 usage record on our paid APIs."** `vendor_claim` (statement corroborated)
- Pichai's X post of about **24 Nov 2026**, relayed by Dealroom and FourWeekMBA [40][41].
- No prior-record value or holder was disclosed.
- The same post says Antigravity tokens per day are up **82%** since Argon's launch about 6 weeks earlier [41].

### H. OpenRouter

**RD-22 — Google out-spent Anthropic on OpenRouter on 29 Nov 2026, the first time in 2026, led by Neon.** `corroborated`
- OpenRouter's post is relayed by TheNewStack, TechStartups (2026-11-30), Let's Data Science and Dealroom [42][43][44].
- Caveats:
  - This is a **one-day lead**.
  - No dollar totals were given.
  - OpenRouter did not say whether Anthropic's absolute spend fell [42].

**RD-23 — "51.5% Google share of Google+Anthropic spend."** `estimate`
- No source shows OpenRouter publishing this number.
- One analysis reads the chart as "roughly 51% vs 49%" and calls it approximate [45].
- Keep it as an estimate (chart reading). Do not label it "corroborated".

**RD-24 — Neon #1 by OpenRouter programming spend share, about 17%, week of 23 Nov.** `corroborated`
- Sources: OfficeChai and FourWeekMBA, citing a chart in OpenRouter's State of AI report [46][47].
- It edged out Opus 5.5, which had been about 19–20% in prior weeks [46].
- **No December figure was found.** Dossier 04's "about 11.9% by 7–9 Dec" remains `still unverified`.
- The measure is spend share, not tokens. Neon's lower price means it needed more traffic than Opus to lead on dollars [46].

---

## Quantitative Data

| # | Metric | Model | Value | As-of | Classification | Src |
|---|---|---|---|---|---|---|
| 1 | AA Intelligence Index (xhigh) | Gemini 4 Neon | 61 (launch, v5.0.1) → 62 (v5.0.2) | 2026-11-18 → Dec | corroborated | [1][3] |
| 2 | AA Index (max) | GPT-6.3 Astra | 64 (#2) | 2026-12-11 | confirmed | [4] |
| 3 | AA Index (persistent / xhigh / high / medium / low) | GPT-6.3 Astra | 63 / 62 / 61 / 57 / 43 | 2026-12-11 | confirmed | [4] |
| 4 | AA Index (max) | Claude Fable 5.2 | 65 (#1) | 2026-12 | confirmed | [3][4] |
| 5 | AA Index (max, v5.0.1) | GPT-6.2 Astra | 62 | 2026-11-17 | confirmed | [9][10] |
| 6 | AA Index (max, v5.0.1) | GPT-6.2 Sol | 57 | 2026-11-17 | corroborated | [10] |
| 7 | AA Index | Claude Opus 5.5 | 58 (v5.0) / 59 (v5.0.1) | Oct / 2026-11-17 | confirmed | [9][12] |
| 8 | AA Index | Gemini 4 Carbon | 59 (v5.0) / 60 (v5.0.1) | 2026-10-28 / 11-17 | confirmed | [11][14][9] |
| 9 | AA Index (pre-v5) | Gemini 4 Argon | 53 | 2026-09-30 | confirmed | [15] |
| 10 | AA Index (v4.x) | Gemini 3.1 Pro Preview | 57 | 2026-02 | corroborated | [16] |
| 11 | AA cost per index task | Neon / Carbon / GPT-6.3 Astra / Fable 5.2 | $6.44 / $7.76 / $6.13 (alt $5.88) / $26.54 | Nov–Dec 2026 | confirmed | [1][14][4][5] |
| 12 | AA cost per task | Argon | $1.99 (launch discount) | 2026-09-30 | confirmed | [15] |
| 13 | AA cost per task | GPT-6.2 Astra (max) | about $4 | 2026-11-17 | estimate | [10] |
| 14 | ARC-AGI-2 / ARC-AGI-1 (verified) | Neon | 93.8% at $0.32 / 98.5% at $0.17 | 2026-11-18 (page) / ~11-24 (post) | confirmed | [17][18] |
| 15 | ARC-AGI-2 | Carbon / Hydrogen / Argon | 94.2% / 92.5% / 91.3% (Argon $0.32) | Nov 2026 | confirmed | [18][19] |
| 16 | ARC-AGI-2 | Gemini 3 Pro / 3.1 Pro | 31.1% / 77.1% ($0.96) | Nov 2025 / Feb 2026 | confirmed / corroborated | [20] |
| 17 | Vals Index | Neon | 70.87% (#2/42); 69.23% ($7.40, 25 Nov); 69.8% (v2.3) | Nov–Dec 2026 | confirmed (70.87, 69.23); corroborated (69.8) | [21][22] |
| 18 | Vals Index | GPT-6.3 Astra | 71.7% (#1) | 2026-12 | corroborated | [22][23] |
| 19 | Arena text | GPT-6.3 Astra (Max) / Neon (xHigh) | 1549 (#1/430) / 1511 (#5) | post-2026-12-11 | confirmed | [24] |
| 20 | Arena text (22 Nov board) | Carbon / Argon / Neon | 1527 / 1520 / 1512 (#1–#3) | 2026-11-22 | corroborated | [25] |
| 21 | Epoch ECI | GPT-6.3 Astra / Fable 5.2 / GPT-6.2 Astra / Neon | 175 / 172 / 171 / 170 | ~2026-12-16 | confirmed | [27] |
| 22 | Epoch ECI (6 Dec data) | Fable / Neon / GPT-6.2 Astra | 172.87 / 171.58 / 171.38 | 2026-12-06 | corroborated (secondary reading of Epoch) | [28] |
| 23 | Terminal-Bench 4.1 (Google) | Neon | 65.2% | 2026-11-18 | vendor_claim | [31] |
| 24 | Terminal-Bench 4.1 (Vals, mini-SWE-agent) | Neon | 63.64% | 2026-12-10 | confirmed | [32] |
| 25 | TB 4.1-AA medium (OpenAI-attributed) | GPT-6.3 Astra / Neon | 60.6% / 55.1% | 2026-12-11 | vendor_claim | [33] |
| 26 | SWE-sweep (mini-SWE / Antigravity) | Neon | 12.8% / 39.0% | 2026-11 | vendor_claim / corroborated | [31][35] |
| 27 | HLE-Diamond | Neon / Opus 5.5 / GPT-6.2 Sol | 71.3% / 67.9% / 64.0% | 2026-11 | corroborated | [31] |
| 28 | Cost per task vs Carbon (Google) | Neon | -32% at HIGH | 2026-11-18 | vendor_claim | [36][37] |
| 29 | Cumulative API tokens | Neon | 100T in about 2 weeks; "50% faster" | 2026-12-04/05 | vendor_claim | [38][39] |
| 30 | Antigravity tokens/day vs Argon launch | Google | +82% | ~2026-11-24 | vendor_claim | [41] |
| 31 | OpenRouter daily spend | Google > Anthropic | first time in 2026 | 2026-11-29 | corroborated | [42][43] |
| 32 | Google share of Google+Anthropic OpenRouter spend | Google | ~51% (51.5% not sourced) | 2026-11-29 | estimate | [45] |
| 33 | OpenRouter programming spend share | Neon | ~17%, #1 | week of 2026-11-23 | corroborated | [46][47] |

---

## Items that remain unverified

1. **OpenAI's launch-table Terminal-Bench 4.1 values (Neon 61.2%, GPT-6.3 Astra 67.3%).** Not found in any text result, because the chart is an image. Fable 5.2's 65.8% is also not found.
2. **Vals 69.76% / $7.36 (15 Dec) and GPT-6.3 Astra 71.74% / $19.70.** Only the rounded values 69.8% and 71.7% were found.
3. **Gemini 4 Hydrogen's AA Intelligence Index score.** Not found in any search.
4. **Gemini 3 Pro's AA Intelligence Index score.** Not found. Only Gemini 3.1 Pro's 57 (v4 era) was found.
5. **GPT-6.2 Astra's score on AA v5.0.2.** This decides whether Neon is #3 or #4 by distinct model.
6. **The "18 Nov" date of the Gemini 4 Arena top-3 sweep.** Only a 22 Nov board was found.
7. **Neon's December OpenRouter coding share (about 11.9%).** No December figure was found.
8. **Neon's reasoning level for the 93.8% ARC result ("medium").** It is stated by third parties, not seen in ARC Prize's snippet.
9. **Full (non-Diamond) HLE, and SWE-bench Verified / Pro for Neon.** No figures exist in the sources found.
10. **The basis of Google's 32% figure.** The Carbon price and setting used were not disclosed.

---

## Sources

1. Artificial Analysis, "Google continues to accelerate its release cadence with Gemini 4 Neon", 2026-11-18 — https://artificialanalysis.ai/articles/gemini-4-neon-intelligence-gain (also /zh/, /de/ variants)
2. OfficeChai, "Gemini 4 Neon Places Ahead Of Gemini 4 Carbon On AA Intelligence Index" — https://officechai.com/ai/gemini-4-neon-places-ahead-of-gemini-4-carbon-on-artificial-analysis-intelligence-index-becomes-googles-top-model/
3. FourWeekMBA, "Gemini 4 Neon Trails Fable 5.2 by 0.75% at 62.5% Less" — https://fourweekmba.com/ai-gemini-4-neon-trails-claude-fable-5-2-by-0-75-for-62-5-less/ ; AA comparison page — https://artificialanalysis.ai/models/comparisons/gemini-4-neon-vs-claude-fable-5-2
4. Artificial Analysis, "OpenAI's GPT-6.3 Astra is 1 point behind Claude Fable 5.2 at ~4x lower Cost per Task", 2026-12-11 — https://artificialanalysis.ai/articles/gpt-6-3-astra-new-number-two-intelligence
5. AA model pages, GPT-6.3 Astra — https://artificialanalysis.ai/models/gpt-6-3-astra ; https://artificialanalysis.ai/models/gpt-6-3-astra-xhigh
6. OfficeChai, "GPT 6.3 Astra Places Second Behind Fable 5.2 On AA Intelligence Index" — https://officechai.com/ai/gpt-6-3-astra-places-second-behind-fable-5-2-on-artificial-analysis-intelligence-index/
7. CryptoBriefing, "OpenAI's GPT-6.3 Astra ranks second on AA Intelligence Index" — https://cryptobriefing.com/openai-gpt-6-3-astra-ranks-second/
8. TheNewStack, "OpenAI GPT-6.3 Astra" — https://thenewstack.io/openai-gpt-6-3-astra
9. Artificial Analysis, "OpenAI has the #2 model in the Intelligence Index with the release of GPT-6.2 Astra and GPT-6.2 Sol", 2026-11-17 — https://artificialanalysis.ai/articles/openai-has-the-2-model-in-the-intelligence-index-with-the-release-of-gpt-6-2-astra-and-gpt-6-2-sol
10. OfficeChai, "GPT 6.2 Astra Places Second On AA Intelligence Index, Edges Out Gemini 4 Carbon By 2 Points" — https://officechai.com/ai/gpt-6-2-astra-artificial-analysis-intelligence-index/
11. Gizmodo Japan, "Artificial Analysis Intelligence Index v5" — https://www.gizmodo.jp/article/2610-artificial-analysis-intelligence-index-v5/ ; AA v5 article, 2026-10-27 — https://artificialanalysis.ai/articles/artificial-analysis-intelligence-index-v5
12. Developers Digest AA leaderboard (Opus 5.5 at 58, 2026-10-17) — https://www.developersdigest.tech/benchmarks/artificial-analysis
13. AlphaSignal, "Google DeepMind's Gemini 4 Neon ranks second globally at half the cost" — https://alphasignal.ai/news/google-deepmind-s-gemini-4-neon-ranks-second-globally-at-half-the-cost
14. Artificial Analysis, "Gemini 4 Carbon new #1", 2026-10-28 — https://artificialanalysis.ai/articles/gemini-4-carbon-new-number-1 ; The Batch — https://www.deeplearning.ai/the-batch/gemini-leads-the-pack-again/
15. Artificial Analysis, "Gemini 4 Argon puts Google in top three labs", 2026-09-30 — https://artificialanalysis.ai/articles/gemini-4-argon-google-top-three-labs
16. The Batch, "Gemini Takes the Lead: Google releases Gemini 3.1 Pro…" — https://www.deeplearning.ai/the-batch/google-releases-gemini-3-1-pro-in-preview-tops-intelligence-index-at-same-price
17. ARC Prize on X, Gemini 4 Neon verified results — https://x.com/arcprize/status/2125262076306137507
18. ARC Prize results — https://arcprize.org/results
19. The Decoder, "Google's Gemini 4 Argon is closer to the AI frontier…" — https://the-decoder.com/googles-gemini-4-argon-is-closer-to-the-ai-frontier-than-any-google-model-in-months/ ; OfficeChai Argon ARC-AGI-3 — https://officechai.com/ai/gemini-4-argon-scores-97-5-on-arc-agi-3-with-harness-only-second-behind-gpt-6-astra/
20. dev.to, "Gemini 3.1 Pro 77% ARC-AGI-2…" — https://dev.to/serenitiesai/gemini-31-pro-77-arc-agi-2-score-full-benchmarks-vs-claude-opus-46-gpt-52-2026-3ge1 ; VentureBeat — https://venturebeat.com/technology/google-launches-gemini-3-1-pro-retaking-ai-crown-with-2x-reasoning
21. Vals AI, Gemini 4 Neon model page — https://www.vals.ai/models/google_gemini-4-neon ; Vals Index — https://vals.ai/benchmarks/vals_index ; Carbon — https://www.vals.ai/models/google_gemini-4-carbon
22. AI Release Tracker, Vals Index v2.3 — https://aireleasetracker.com/md/benchmark/vals-index-v2.3 ; AnotherWrapper Vals Index — https://anotherwrapper.com/tools/llm-pricing/evals/vals-index
23. Beinsure, "OpenAI launches GPT-6.3 Astra…" — https://beinsure.com/news/openai-launches-gpt-6.3-astra-with-native-audio-video-and-persistent-ai/
24. Arena, GPT-6.3 Astra (Max) text model page — https://arena.ai/leaderboard/chat/text/models/gpt-6.3-astra-max-uaqj ; ModelGrep comparison — https://modelgrep.com/compare/google/gemini-4-neon/vs/openai/gpt-6.3-astra
25. FourWeekMBA, "Arena's Top 15 Has No OpenAI Model; Anthropic Holds 8 Spots" — https://fourweekmba.com/ai-arenas-top-15-has-no-openai-model-anthropic-holds-8-spots/
26. AF.NET, "Google Gemini 4 Carbon leads LMArena text leaderboard with 1528 score" — https://af.net/realtime/google-gemini-4-carbon-leads-lmarena-text-leaderboard-with-1528-score/
27. Epoch AI, GPT-6.3 Astra model page — https://epoch.ai/models/gpt-6-3-astra ; benchmarks hub — https://epoch.ai/benchmarks
28. FourWeekMBA, "Gemini 4 Neon Ranks Second on Epoch's Capabilities Index" — https://fourweekmba.com/ai-gemini-4-neon-ranks-second-on-epochs-capabilities-index/
29. Pydantic model registry, ECI — https://pydantic.dev/models/benchmarks/eci/
30. CryptoBriefing, "GPT-6.2 Astra Epoch Capabilities Index 174" — https://cryptobriefing.com/gpt-6-2-astra-epoch-capabilities-index-174/ ; SmartScope (OpenAI system-card ECI v1.2 at 171.8) — https://smartscope.blog/en/blog/gpt-6-3-astra-vs-gpt-6-2-2026/
31. Emergent, "Gemini 4 Neon benchmarks" — https://emergent.sh/learn/gemini-4-neon-benchmarks
32. Vals AI, Terminal-Bench 4.1 — https://www.vals.ai/benchmarks/terminal-bench-4-1
33. AI Release Tracker, Terminal-Bench 4.1-AA medium — https://aireleasetracker.com/benchmark/terminal-bench-4.1-aa-medium
34. VentureBeat, "OpenAI launches GPT-6.3 Astra…" — https://venturebeat.com/ai/openai-launches-gpt-6-3-astra-with-native-audio-video-perception-and-24-hour-persistent-mode
35. TheNewStack, "Gemini Neon Antigravity harness" — https://thenewstack.io/gemini-neon-antigravity-harness/
36. Capital & Compute, "Gemini 4 Neon: Pricing, Benchmarks, Cost per Task" — https://capitalandcompute.net/md/gemini-4-neon-pricing-benchmarks.md
37. Let's Data Science, "Google DeepMind Launches Gemini 4 Neon With Lower Cost Per Task" — https://letsdatascience.com/news/google-deepmind-launches-gemini-4-neon-with-lower-cost-per-t-00b19126 ; FourWeekMBA, "Gemini 4 Neon Costs $3/$15, 25% Under Carbon From Dec. 1" — https://fourweekmba.com/ai-gemini-4-neon-costs-3-15-25-under-carbon-from-dec-1/
38. 9to5Google, "Gemini 4 Neon pushes usage to all-time highs, Sundar Pichai says", 2026-12-04 — https://9to5google.com/2026/12/04/gemini-4-neon-pushes-usage-to-all-time-highs-sundar-pichai-says/
39. FourWeekMBA, "Gemini 4 Neon Passed 100T API Tokens in Two Weeks: Pichai" — https://fourweekmba.com/ai-gemini-4-neon-passed-100t-api-tokens-in-two-weeks-pichai/
40. Dealroom, "Gemini 4 Neon sets a Day-1 usage record on Google's paid APIs…" — https://dealroom.co/news/175662-gemini-4-neon-sets-a-day-1-usage-record-on-google-s-paid-apis-as-perplex/
41. FourWeekMBA, "Pichai: Neon Set a Day-1 API Record, Antigravity Tokens +82%" — https://fourweekmba.com/?p=322668
42. TheNewStack, "Google overtakes Anthropic on OpenRouter" — https://thenewstack.io/google-overtakes-anthropic-openrouter/
43. TechStartups, 2026-11-30 — https://techstartups.com/2026/11/30/google-overtakes-anthropic-in-ai-model-spending-for-the-first-time-in-2026-openrouter-finds/
44. Let's Data Science, "OpenRouter Says Google Overtook Anthropic in User Spend" — https://letsdatascience.com/news/openrouter-says-google-overtook-anthropic-in-user-spend-fbe83421 ; Dealroom — https://dealroom.co/news/177213-google-tops-anthropic-in-openrouter-spend-for-first-time-in-2026/
45. FourWeekMBA, "Google Beat Anthropic in OpenRouter Spend for a Day, Checked" — https://fourweekmba.com/ai-google-beat-anthropic-in-openrouter-spend-for-a-day-checked/
46. OfficeChai, "Gemini 4 Neon Becomes Top Coding Model On OpenRouter For The First Time" — https://officechai.com/ai/gemini-4-neon-becomes-top-coding-model-on-openrouter-for-the-first-time/
47. FourWeekMBA, "Anthropic Holds 39% of Coding Spend; 3 Open Labs Take 34%" — https://fourweekmba.com/ai-anthropic-holds-39-of-coding-spend-3-open-labs-take-34/
