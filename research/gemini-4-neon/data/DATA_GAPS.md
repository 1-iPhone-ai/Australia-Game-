# Data gaps and conflicts: Gemini 4 Neon canonical dataset

Information cutoff: 2026-12-17. This file accompanies the 11 CSVs in this folder and lists:
- values that are left out of the CSVs (blank cells or omitted rows) because no dossier could verify them;
- values where sources conflict. For each conflict, both sides and their sources are given.

The dossiers are in `../dossiers/`. Remediation dossiers 10–14 take precedence over dossiers 01–09.

---

> **17 Dec primary-source check.** blog.google and Artificial Analysis were read directly on 17 Dec and several conflicts below were resolved (see `primary_source_verification_2026-12-17.csv`). SEC EDGAR, abc.xyz and LMArena (now arena.ai) still could not be read, so the financial and Arena gaps remain.

## 1. Conflicting values

Each entry gives the value(s) used in the CSVs, then the competing value(s) and their sources.

### Benchmarks and model quality

| # | Item | Value A (source) | Value B (source) | Treatment in CSVs |
|---|---|---|---|---|
| 1 | Neon AA Intelligence Index (xhigh) | 61, rank #3, AA v5.0.1 launch article, 2026-11-18 (artificialanalysis.ai/articles/gemini-4-neon-intelligence-gain) | 62, AA v5.0.2 model and comparison pages, Dec 2026 (artificialanalysis.ai/models/gemini-4-neon; FourWeekMBA relay) | Both rows kept in `aa_index_snapshots.csv`. The change is version drift, not a re-test (RD-01) |
| 2 | Neon current AA rank | #3 among current models; #4 counting the deprecated GPT-6.2 Astra (62.19 vs 61.55 unrounded); #9 of 111 variants (AA pages, 17 Dec, resolved) | "#2 globally" (AlphaSignal headline; this actually refers to the Vals Index) | Rank given as "3 (current) / 4 (incl. deprecated) / 9 of 111 variants" |
| 3 | Gemini 4 Hydrogen AA Index | 54 (xhigh; AA v5.0.2, 54.07, read directly 17 Dec) | Not found in two remediation searches (RD-06) | Resolved: 54 `observed_confirmed` |
| 4 | Gemini 4 Argon AA Index | 53 on the pre-v5 index (AA, 2026-09-30, confirmed) | About 50 implied on v5 (Carbon "9 points above"); 51 on an AA page of uncertain version; 52.6 "at launch" (dossier 03) | 53 marked `observed_confirmed`; 51 now `observed_confirmed` (Argon high, AA v5.0.2, read directly 17 Dec); 50 stays `estimate` |
| 5 | Neon cost per task vs Carbon | -32% (Google vendor claim, Neon high vs an unspecified Carbon baseline) | -17% (AA: $6.44 xhigh vs $7.76); about -29.6% (implied by Vals); about -60% (Silicon Report); "less than half" at Carbon's $4/$20 (Capital & Compute, single source) | Only AA's absolute $/task values are in the CSVs. The percentages are not stored |
| 6 | Neon Vals Index | 70.87% (#2 of 42, launch, vals.ai model page) | 69.8% (v2.3 page, 11-18); 69.23% at $7.40 (11-25 leaderboard); 70.9% (aggregator, 12-05); 69.76% at $7.36 (12-15, dossier 02, **not re-found**) | 70.87% `observed_confirmed`; 69.8% and 69.23% `disputed`; 69.76% omitted |
| 7 | Carbon Vals Index | 70.45% at $10.51 (vals.ai, 11-16; dossier 02) | 69.27% (#4, dossier 03) | 70.45% kept as `disputed`. They may be different index versions |
| 8 | GPT-6.3 Astra Vals Index | 71.7% (aggregators) | 71.74% (dossier 02; exact value not found) | 71.7% kept |
| 9 | Fable 5.2 Vals Index | 71.31% (launch) | 70.35–70.4% (later) | Both kept with dates |
| 10 | Neon Arena text Elo | 1511 xHigh, #5 (Arena model page, after 12-11); 1512 (11-22 board); 1518 High (11-18) | About 1523 (undated aggregator, dossiers 02/04) | 1523 omitted (RD-13: undated, do not use) |
| 11 | Neon Epoch ECI | 170, about #4 (epoch.ai, about 12-16) | 171.58, #2 (Epoch data of 12-06 via FourWeekMBA); 171.8 (Pydantic) | All kept with dates. ECI is refit as data arrives |
| 12 | "ECI 171.8" for GPT-6.3 Astra | OpenAI's own "Epoch Capabilities Index v1.2" composite (system card) | Epoch's own ECI = 175 | Stored as separate benchmarks; do not mix them |
| 13 | Neon Terminal-Bench 4.1 | 65.2% (Google table, vendor) | 63.64% (Vals, 12-10, mini-SWE-agent); 55.1% (TB 4.1-AA medium, OpenAI-attributed); 61.2% (OpenAI launch table / BenchLM, **not re-found**); 65.15% / 63.64% (llmleaderboard) | 65.2, 63.64 and 55.1 kept, each with its harness. 61.2 omitted |
| 14 | GPT-6.3 Astra cost per AA task | $6.13 (AA article; also model page and leaderboard on 17 Dec) | $5.88 (one relayed AA table; not seen on AA's pages on 17 Dec) | $6.13 kept |
| 15 | Neon AA time per task | 21 min (AA) | 23.4 min (US Tech Automations) | 21 kept; 23.4 noted |
| 16 | Muse Wonder AA Index | 44 (AA v5.0.2, 43.73, read directly 17 Dec) | 52 (v4.3.2 launch coverage); 43 (v5 blog) | 44 `observed_confirmed`; 52 stays `disputed` |
| 17 | DeepSeek V4.1 Flash AA Index | 40 (September build) | 39 | 40 kept as `disputed` for the September build; the December 1214 build scores 41 on v5.0.2 (`observed_confirmed`, 17 Dec) |
| 18 | ARC-AGI-2 Neon entry date | 2026-11-18 (arcprize.org/results) | About 2026-11-24 (ARC Prize X post) | 2026-11-18 used |
| 19 | Neon Arena WebDev | 1765 (#5) | 1759 (#7, other tracker) | 1765 kept as `disputed` |
| 20 | Neon AA Coding Agent Index | 59 (Google launch: "58.6", #1; AA data 0.5864, 17 Dec) | 58.64 (tie with Fable 5.2 at 58.47) | 59 kept; 58.64 now consistent with AA's own data |

### Adoption, usage and OpenRouter

| # | Item | Value A (source) | Value B (source) | Treatment |
|---|---|---|---|---|
| 21 | Google first-party API tokens/min, Q3 2026 (~32B) | Confirmed via blog.google Q3 2026 CEO remarks (RC-17) | Vendor claim attributed to the call; primary PDF not read (RA-25); secondary only (dossiers 04/06 IV) | Kept as `observed_confirmed` per RC-17 |
| 22 | Earlier API tokens/min series (7B, 10B, 16B, 22B) | Dossier 04 (vendor claim) | Not individually re-checked in remediation. 22B is consistent with 32B / 1.4 (inference) | Kept as `vendor_claim` |
| 23 | Pichai "100T tokens" post date | 2026-12-04 (9to5Google URL) | 2026-12-05 (most outlets, X post) | 12-04 used |
| 24 | Neon in Search AI Mode date | 2026-12-04 | 2026-12-03 (time-zone stamp); 2026-12-05 (Wisevoter/Archyde) | 12-04 used |
| 25 | Neon weekly OpenRouter tokens | 4.4T, week to 12-02 (dossier 04) | 3.55T, late Nov, rank #10 (dossier 09) | Both kept as `disputed` |
| 26 | Neon daily OpenRouter tokens | 562B (24h to 12-01); about 620B (12-09) | 766B (+87%) and 910B (from 407B, +124%) in other windows | All `estimate` or `disputed`. 766B omitted (no separate source URL) |
| 27 | Google share of Google+Anthropic OpenRouter spend, 11-29 | About 51% (chart reading, FourWeekMBA) | 51.5% (aimatter.in; no OpenRouter publication) | 51 kept as `estimate`; 51.5 omitted (RD-23) |
| 28 | DeepSeek V4.1 Flash weekly tokens (84.6T) | Week of 12-07 (dossier 04) | "Through 12-15" (dossier 03) | Kept as `disputed` |
| 29 | ChatGPT 1.2B WAU (DevDay, 09-29) | Vendor claim, secondary reports | Usage definition questioned (logged-out users) | Kept as `vendor_claim` |
| 30 | Gemini MAU | 1B (Google, 08-11 and 10-28) | 662M (Sensor Tower, May 2026); 591M (Sensor Tower, Q3 2026) | Both kept; panel values are `estimate` |

### Alphabet financials and stock

| # | Item | Value A (source) | Value B (source) | Treatment |
|---|---|---|---|---|
| 31 | First negative-FCF quarter | Q2 2026 (-$5.85B to -$5.9B; Tom's Hardware, Semafor, Search Engine Journal; RE-12) | Q3 2026 (-$9.07B; dossiers 06/07, INF-X03) | Q2 2026 per dossier 14. FCF is not a column in `alphabet_quarterly.csv` |
| 32 | 2025 capex guidance path ($75B → $85B → $91–93B) | Corroborated (dossier 14 sources [14][24][26][31]) | "Not re-searched; remains unverified" (dossier 10, RA-12) | Kept as `observed_corroborated` per dossier 14 |
| 33 | Market value lost, 2026-10-29 | ≈$517B (FinanceCharts via financiarul.ro) | ≈$500B (Dealroom); ~$475–550B range across outlets | $517B noted in the event text |
| 34 | 2026-07-16 reaction (3.5 Pro delay) | -4.4% to $354.64 (Barchart) | "Nearly 3%" (Reuters); $354.46 (dossier 01 typo variant); "about 4%" (CNBC) | -4.4% / $354.64 kept |
| 35 | $199B market value lost on 2026-07-16 | Single source | Unverified (RB-06) | Omitted |
| 36 | GOOGL 52-week high | $402.62 close, 2026-05-13 (JournalArta, Barchart) | $408.61 (FinanceFeeds, Unusual Whales, Motley Fool; probably GOOG or intraday) | $402.62 kept |
| 37 | GOOGL 52-week low | $265.29 close (11-20); ≈$262.57 close (12-15) | $264.00 (GOOG 11-20); $262.73; $262.07; $259.00 intraday (12-16) | 265.29 and 262.57 kept; the others noted |
| 38 | Q1 2026 diluted EPS | $5.11 (S&P Global, Business Standard) | $2.81 (one source) | Not stored (no EPS column) |
| 39 | Alphabet market cap, mid-December | ≈$3.2T (Motley Fool, 12-16) | $3.31T (Massive); ≈$3.27T (Orford, 10-Q shares × price); $3.277T for 12-14 (dossier 07, not re-found) | Range noted in the 12-16 event text; `market_cap_tn` left blank |
| 40 | Pre-Neon market cap of $3.46T on 11-16 | Dossier 07 | Suspect; not supported by remediation | Omitted |

### Competitors

| # | Item | Value A (source) | Value B (source) | Treatment |
|---|---|---|---|---|
| 41 | OpenAI run-rate, autumn 2026 | Nearing $70B (Axios/Reuters, 09-29) | Nearer $50B (FT via Bloomberg Law, ~10-08) | Both `disputed` |
| 42 | Anthropic Q3 2026 revenue | ~$17B (amended S-1) | $16.8B (earlier FT-sourced report) | ~$17B kept as `disputed`, with $16.8B noted |
| 43 | Anthropic compute commitments | $265.6B fixed/minimum (S-1 extract) | $417B (DCD headline); >$600B (another headline); total left blank in the S-1 (another outlet) | 265.6 and 417 kept as `disputed`; >$600B noted here only |
| 44 | Anthropic IPO raise | ~$81.3B | "More than $100B" (NPR headline) | Not stored. No `competitor_economics` metric fits a raise size |
| 45 | Anthropic first-day market cap | ~$1.28T (shares outstanding) | ~$1.76T (fully diluted) | Both `disputed` |
| 46 | Microsoft 2026 capex | $190B calendar-2026 forecast (Tom's Hardware) | About $170B after a 2026-10-28 cut (ValueAdd VC, secondary) | Both `disputed` |
| 47 | Haiku 5.5 price | ~$0.10 / $0.50 (garbled extract) | Partially verified only | Kept as `estimate` |

### Infrastructure and pricing

| # | Item | Value A (source) | Value B (source) | Treatment |
|---|---|---|---|---|
| 48 | Ironwood GA date | Announced as GA 2025-11-06 ("in the coming weeks") (Google Cloud blog, Constellation) | "Seventh-gen TPU is here" 2025-11-25; "made generally available at Cloud Next 2026" (TheNextWeb) | `disputed` |
| 49 | TPU 8i pod compute format | 11.6 EF, format unstated (TechRadar) | FP8/INT8 (Heise); "331.8 EF" (Wccftech, unverified) | 11.6 `disputed`; 331.8 omitted |
| 50 | TPU 8t GA | "Available soon" / "later in 2026" | A search summary of the TPU page says "Generally available" (page unreadable) | GA marked "not confirmed", `disputed` |
| 51 | Ironwood HBM bandwidth | 7.37 TB/s (06 verifier correction) | 7.2 TB/s (original dossier 06) | 7.37 used |
| 52 | Google AI Plus price | $7.99 | $4.99 (after a reported June 2026 price drop) | Not stored. Subscription prices are not in scope of `pricing.csv` |
| 53 | Neon list price status | $3/$15 is consistent across many secondary sources | Google's official Vertex pricing page showed only a placeholder row when indexed | `observed_corroborated`, not confirmed |
| 54 | Neon vs Carbon price relationship | Neon about 50% more per token than Carbon from 11-18 to 11-30 (Carbon $2/$10 promo) | Neon about 25% less per token from 12-01 (Carbon $4/$20) (CMP-X01) | Both price periods stored in `pricing.csv` |

---

## 2. Values left out or blank (not verified)

### Alphabet quarterly (`alphabet_quarterly.csv` blank cells)
- **Search & other:** Q1 2024 ($46.2B) and Q3 2024 ($49.4B). Neither was re-found (RE-01, RE-03).
- **Cloud operating income:**
  - Q2 2024: only an 11% margin, implying ≈$1.1–1.2B (inference).
  - Q3 2024: only a 17% margin, implying ≈$1.9B (inference).
- **Consolidated operating income and margin:**
  - Q2 2024: not found. Dossier 07 has ~32%, but it is unverified.
  - Q4 2024: not found. The 8-K figure in dossier 07 is unverified.
  - Q3 2025: not found.
- **Cloud backlog:**
  - All 2024 quarters: not found. The Q3 2024 ≈$85B figure is an inference.
  - Q1 2025: not found. The ≈$90B figure is an inference.
- **Approximations and bounds kept in the table:**
  - Q1 2026 backlog is reported as ">$460B"; the stored 460 is a lower bound.
  - Q2 2026 YouTube ads is reported as $11.05–11.06B; 11.05 is stored.
  - Q1 2024 Cloud OI (~0.9) and Q3 2024 capex (~13.1) are approximate.
  - Q1 2025 OI (~30.6, 33.9%) and Q4 2025 OI (~35.9, ~31.5%) are approximate.
- **Not stored at all:** FCF, EPS, net income, FY totals and the 2026 YTD capex sum ($132.0B, inference). They are listed here for reference:
  - FCF: Q1 2026 +$10.1B; Q2 2026 -$5.85B to -$5.9B; Q3 2026 -$9.07B.
  - Q3 2026 diluted EPS: $2.12, against ~$3.01 consensus.

### Capex (`alphabet_capex_annual.csv`)
- **2023 actual (~$32B):** unverified, so omitted.
- **2027:** management said only that capex will "increase significantly", with no dollar figure.
  - Estimates exist: BofA ~$300B, Dan Ives ~$315B and Rosenblatt $350B. These are third-party estimates, not guidance, and are omitted. Do not cite $300B as guidance (RA-16).
- **Implied Q4 2026 capex** of $63–73B is an inference and is not stored.

### Stock (`stock_events.csv`)
- **GOOGL closes not found:**
  - 2026-11-19, the day after Neon launched. Only a pre-market $293.74 (+4%) is reported, and it is unverified.
  - 2026-11-30, the Jefferies day. Only the +5.6% intraday move is known.
  - 2026-12-11. Only the GOOG close is known. Dossier 07's GOOGL $267.57 "12-12" figure is unverified, and 12-12 was a Saturday.
  - 2026-12-04. Beinsure's $285.39 is single-source and was not re-checked.
- **Market cap:** the 12-14 figure of $3.277T is not directly re-found.
- **Q4 2026 earnings date:** not announced. The expected 2027-02-03 date is a forecast (RE-22) and is outside the timeline window.

### Benchmarks
- No SWE-bench Verified or SWE-bench Pro score for Neon exists in any source (RD-17).
- No full HLE (non-Diamond) score for Neon was found (RD-18).
- No Gemini 3 Pro AA Intelligence Index score was found (RD-08). Comparing Gemini 3 with Neon across AA v4 and v5 is not valid.
- These values are unverified and omitted:
  - Neon Vals 69.76% / $7.36 (12-15).
  - Neon Terminal-Bench 61.2% and GPT-6.3 Astra 67.3% in OpenAI's launch table.
  - The exact GPT-6.3 Astra Vals figure of 71.74%.
- No METR time horizon was found for Gemini 4 models.

### Adoption and OpenRouter
- **No post-Neon Gemini app MAU** has been disclosed (ADO-02). There is no monthly-token figure after I/O 2026.
- **Gemini MAU of 450M (Jul 2025):** not re-checked, so omitted.
- **ChatGPT paid subscribers of more than 100M (2026-12-02):** single secondary source, unverified, so omitted.
- **OpenRouter coding-spend shares for December** (Neon 11.9%, Opus 5.5 20.1% on 12-07): unverified, so omitted (RD-24). No December figure was found for the programming-spend share.
- **No dollar totals for OpenRouter spend** were published.
- **Perplexity's 1.11T Neon tokens:** a partner claim. No primary URL was captured in the dossiers, so it is omitted.
- **Claude Code $25B ARR:** unverified, so omitted.

### Infrastructure
- **TPU 8t/8i:** GA not confirmed as of 2026-12-17.
- **Neon hardware:** the TPU generation used to train or serve Neon is not disclosed.
- **Google data-center capacity:** no disclosure of total installed or contracted data-center GW.
- **Anthropic's 2026 capacity:** actual delivered GW in 2026 not found.
- **TPU revenue:** no TPU revenue figure has been disclosed. The FourWeekMBA figure of $13.3B TPU inventory is headline-only and unverified.
- **Stargate:** no December 2026 status.
- **Other custom silicon:** AWS Trainium 3 and Microsoft Maia 200 status not verified.

### Timeline
- **FSF v3.1 (2026-04-17):** no source URL was captured in the remediation sources, so it is omitted.
- **Gemini Enterprise Agent Platform:** the rebrand from Vertex AI is mentioned in REL-05, dated 2026-04-22. It has no standalone source, so it is omitted as an event.
- **OpenAI GPT-6 Sol/Luna API (09-22) and GPT-6.1 Terra (10-26):** single source in dossier 03, so omitted.
- **Amodei comment (2026-11-30)** that the next frontier Claude model is delayed to January: single source with no URL, so omitted (RC-13).
