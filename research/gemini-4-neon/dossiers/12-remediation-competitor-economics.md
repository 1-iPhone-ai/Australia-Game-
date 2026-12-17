# Dossier 12: Remediation of Competitor Economics and Adoption Gaps

**Project:** Gemini 4 Neon: Google's AI Leadership & Strategic Impact
**Information cutoff:** 2026-12-17
**ID prefix:** RC-
**Method:** 28 WebSearch calls (standard mode), run in parallel batches. The network proxy blocked direct page fetches, so every figure below comes from search-result extracts of the cited pages. Each figure was checked against the result URLs and dates the search engine returned. Background knowledge was used only to choose queries and is labelled [BK] wherever it appears.
**Gaps targeted:** dossier 07 (FIN-20, FIN-21, and the open questions in its §"not retrieved"), dossier 04 (ADO-01, -04, -15, -18), dossier 03 (CMP-22, CMP-25), and dossier 08 (STR-23, -24, Microsoft/OpenAI).

**Classification key:**
- `confirmed`: a primary or official source, such as a company blog, filing or docs page.
- `corroborated`: two or more independent credible outlets.
- `vendor_claim`: a self-reported company metric.
- `estimate`: a third-party or analyst figure.
- `inference`: this analyst's own reasoning.
- `disputed`: sources conflict.
- `forecast`: a forward-looking figure.

---

## Summary

1. **Anthropic is now a public company. This resolves FIN-21.**
   - It priced its IPO at **$83/share on 2026-11-18**, above the $70–78 range.
   - It began trading on Nasdaq as **ANT on 2026-11-19**, the day after Gemini 4 Neon launched. It opened at $111.50 and closed at $97.17 (+17%) [34].
   - The raise was about $81.3B, but one outlet's headline says ">$100B", so the figure is disputed.
   - First-day market cap is reported between about **$1.28T** (shares outstanding) and **$1.76T** (fully diluted) [34].
   - Before the IPO, Anthropic raised a **$30B Series G at $380B** (Feb 2026, confirmed) [27] and **$65B at $965B** (late May 2026, corroborated) [28].
2. **Anthropic revenue is growing faster than OpenAI's on a run-rate basis.**
   - Run-rate: about $9B at end-2025, about $20B in early Mar 2026, more than $30B on 6 Apr 2026 (official), more than $47B in May, about $65B in Jul–Aug, and an estimated $80–81B at end-Oct [21–25].
   - S-1 figures: H1 2026 revenue **$16.29B** (vs $1.16B in H1 2025); Q3 2026 revenue about **$17B** (amended S-1) [30][32].
   - H1 net loss was **~$80.7B**, of which ~$72.4B was non-cash revaluation. Operating loss was only ~$0.69B [30].
   - A year-end $100–110B run-rate is a reported internal **target/forecast**, not a result [26].
3. **OpenAI's revenue is large, but reports disagree.**
   - Axios/Reuters report ARR "nearing **$70B**" (29 Sep 2026). The FT (via Bloomberg Law, about 8 Oct 2026) says it is closer to **$50B** [1–3].
   - The latest priced valuation is **$852B post-money**, from a **$122B** round closed on 31 Mar 2026 (confirmed, openai.com) [6][7].
   - Altman ruled out a 2026 IPO on 12 Sep 2026 [13].
   - Projected losses and cash burn: Q1 2026 burn of $3.7B; full-year 2026 burn forecast around $25B; ~$1.4T of compute commitments over 8 years, as of Nov 2025 [8–12].
4. **ChatGPT users.**
   - 900M weekly active users (WAU) and 50M paying subscribers as of 27 Feb 2026 (confirmed via OpenAI and TechCrunch) [14].
   - About 1B WAU around 6 Aug 2026 [15], and about 1.2B WAU at DevDay on 29 Sep 2026 (vendor_claim, secondary) [16].
   - A claim of ">100M paid subscribers" on 2 Dec 2026 comes from a **single secondary source** and is unverified [17].
5. **Microsoft and OpenAI amended their deal on 27 Apr 2026.**
   - Microsoft's IP license is now **non-exclusive**, through 2032.
   - OpenAI can serve its products on **any cloud**. Azure stays "primary" and ships first.
   - Microsoft no longer pays OpenAI a revenue share. OpenAI's payments to Microsoft continue to 2030, subject to a cap [18–20].
   - The last confirmed stake figure is still about **27% (~$135B)**, from Oct 2025 [18].
6. **Anthropic's model lineup is confirmed or corroborated:**
   - Opus 5.5: 22 Sep 2026, $4/$20 [36]
   - Sonnet 5.5: 28 Sep 2026, $2/$10 [36][37]
   - Haiku 5.5: 7 Oct 2026, ~$0.10/$0.50 (secondary sources) [37]
   - **Fable 5.2 / Mythos 5.2: 9 Nov 2026, $8/$40 (confirmed on Anthropic's docs)** [38]

   **No Anthropic model or announcement responding to Gemini 4 Neon was found.** The "Opus 5.6" rumour is still unverified.
7. **xAI (now "SpaceXAI") and Meta.**
   - Grok 4.7 (21 Sep 2026, $2/$6, AA 46) is confirmed as xAI's latest model [40]. Grok 4.8 has no date. Grok 5, which Musk targeted for "before end-2026", had not been found shipped [41][42].
   - Meta's Superintelligence Labs shipped Muse Spark (8 Apr 2026) and Muse Wonder / Wonder Full (12 Oct 2026, "first frontier model"). No Meta release after October was found [43].
8. **Gemini app MAU history is now confirmed from official Google sources:**
   - 650M (Q3 2025)
   - 750M (Q4 2025, reported Feb 2026)
   - 900M (I/O, May 2026)
   - **950M (Q2 call, 22 Jul 2026)**
   - **1B (blog post, 11 Aug 2026; repeated on the Q3 call, 28 Oct 2026)** [44–48]

   The 450M figure for Jul 2025 was not re-checked in this pass.
9. **Google token disclosures.**
   - Monthly tokens: 480T (May 2025), **980T+ (Jul 2025, confirmed)**, about 1.3 quadrillion (Oct 2025), and **3.2 quadrillion (I/O, May 2026)** [49][50][51]. No later monthly-token figure was found.
   - API rate: **~32B tokens/min in Q3 2026** (+40% QoQ, more than 4x YoY; confirmed) [48].
10. **Search AI surfaces.** AI Overviews passed 2.5B monthly users and AI Mode passed 1B at I/O in May 2026 (vendor_claim, corroborated) [52]. No later absolute count was found.

---

## Verified / Corrected Findings

### A. OpenAI economics

**RC-01: OpenAI annualized revenue (run-rate).** `disputed` (unaudited reports)

| Date | Run-rate | Source |
|---|---|---|
| ~2026-03-05 | more than $25B | [4] |
| mid-2026 | more than $40B ("roughly doubled" from more than $20B at end-2025) | [5] |
| 2026-09-29 | nearing $70B | Axios scoop, carried by Reuters [1][2] |
| ~2026-10-08 | nearer $50B, "less than reported" | FT via Bloomberg Law [3] |

- The $70B and $50B figures conflict, probably because they use different definitions (ARR on recent weeks versus current performance).
- **No December 2026 figure was found.**
- Use "$50–70B run-rate (autumn 2026)" as a range.

**RC-02: OpenAI losses, cash burn and compute commitments.** `estimate` (press reports of internal documents)
- Q1 2026 cash burn was **$3.7B** (The Information, via TNW/PYMNTS) [8].
- The Information reported a forecast burn of about **$25B in 2026** and **$57B in 2027** (via search extract) [8][11].
- Internal documents reportedly projected a **$14B loss in 2026** [12].
- The FT reports cumulative negative FCF of about **$278–280B for 2026–2030** [9]. The Decoder says the cumulative burn forecast rose by about $111B [11].
- Fortune (Nov 2025) reported about **$1.4T of compute commitments over 8 years**, operating losses of about $74B in 2028, and profitability targeted for around 2030 [10]. Another report gives **$665B** of compute spending through 2030 [9].
- Figures mix "commitments", "burn" and "net loss". They are not interchangeable.

**RC-03: OpenAI valuation and funding.** `confirmed`
- OpenAI closed **$122B of committed capital at an $852B post-money valuation** on **2026-03-31** (openai.com, "Accelerating the next phase of AI") [6][7].
- Anchors were Amazon ($50B), NVIDIA ($30B) and SoftBank ($30B), with Microsoft participating. About $3B came from retail investors [7].
- The prior round was $40B at $300B (Mar 2025) [7].
- **Correction to dossier 07 FIN-20:** the ~$1.42T Hyperliquid "implied valuation" is a derivatives-market estimate. The latest *priced* equity valuation found is $852B.

**RC-04: OpenAI will not IPO in 2026.** `corroborated`
- Altman told Fortune on 2026-09-12 "I would say not 2026", citing safety and alignment. The story was widely carried on 12–14 Sep [13].
- A confidential SEC filing has reportedly begun. No date or terms have been set [13].
- Coverage of an "IPO in 2027" (dossier 07) is a `forecast`.

**RC-05: ChatGPT users and subscribers.**

| Date | Metric | Classification | Source |
|---|---|---|---|
| 2025-02 | 400M WAU | vendor_claim | [14] (context) |
| 2025-10-06 | 800M WAU | vendor_claim | [14] (context) |
| **2026-02-27** | **900M WAU; 50M paying subscribers** | vendor_claim, confirmed via Nick Turley/OpenAI and TechCrunch | [14] |
| ~2026-08-06 | passed 1B weekly users | vendor_claim, corroborated by KOMO and TNW | [15] |
| 2026-09-29 (DevDay) | ~1.2B WAU | vendor_claim; secondary reports only. Usage definition questioned (logged-out cookies may be counted) | [16] |
| 2026-12-02 | more than 100M paying subscribers | **unverified**. Single secondary source (FourWeekMBA citing TechCrunch); the OpenAI blog post that day reportedly does not state the count | [17] |

- This confirms dossier 04's ADO-18 figures for Feb and Sep 2026.

**RC-06: Microsoft–OpenAI relationship.** `confirmed` (company blogs) / `corroborated`
- **Oct 2025 recapitalization:** Microsoft holds about **27%** of OpenAI Group PBC on an as-converted diluted basis, worth about **$135B**. An AGI declaration would be verified by an independent expert panel [18].
- **27 Feb 2026 joint statement:** the AGI definition and process are unchanged. Azure stays the exclusive cloud for *stateless* OpenAI APIs, including those offered through third parties such as Amazon [19].
- **27 Apr 2026 amended agreement:**
  - Microsoft's IP license becomes **non-exclusive** and runs **through 2032**.
  - OpenAI may **serve all products on any cloud**. Azure stays "primary", and products ship first on Azure unless Microsoft cannot or chooses not to support them.
  - **Microsoft stops paying OpenAI a revenue share.** OpenAI's payments to Microsoft continue **through 2030 at the same percentage, subject to a total cap** [20].
- No updated stake percentage after April was found.
- **Update to dossier 08 STR-24/25:** "restructured stake and IP rights through 2032" is correct, but the license is now **non-exclusive**, and the Azure exclusivity for stateless APIs has ended.

### B. Anthropic economics

**RC-07: Anthropic run-rate revenue trajectory (2026).**

| Date | Run-rate | Classification | Source |
|---|---|---|---|
| end-2025 | ~$9B | vendor_claim (in Anthropic's 6 Apr 2026 post) | [22] |
| 2026-03-03 | nearly $20B | corroborated (Bloomberg) | [21] |
| **2026-04-06** | **more than $30B** | confirmed (anthropic.com) | [22] |
| 2026-05 | more than $47B | vendor_claim, reported via Fortune/Simon Willison | [23] |
| ~2026-07/08 | more than $65B | corroborated headline (BGov); unclear whether the company is the source | [24] |
| end-Oct 2026 | ~$80–81B | estimate (Sacra and others) | [25] |
| 2026-12-31 | $100–110B "on track" | forecast; secondary report of an internal target. FutureSearch's median is ~$88.5B | [26] |

- **Inference:** by spring–summer 2026, Anthropic's run-rate had overtaken OpenAI's reported $50–70B. Several outlets reported "surpassing OpenAI" from April onward [22]. Definitions differ, so treat this as directional.

**RC-08: Anthropic S-1 financials.** `confirmed` for headline revenue (via multiple reports of the S-1); `disputed` for compute commitments and Q3
- The S-1 was filed publicly on about 2026-10-26 (some reports say mid-October) [29][30].
- H1 2026 revenue was **$16.286B**, against $1.163B in H1 2025 [30].
- H1 2026 net loss was **~$80.7B**. About **$72.4B** of that is non-cash revaluation of convertible notes and similar instruments. **Operating loss was ~$693M** [30].
- H1 compute and infrastructure spend was **~$9B** [30].
- About 20–25% of H1 revenue came from two unnamed customers [30].
- Q2 2026 preliminary revenue was more than **$11.5B** (Bloomberg documents, via Fortune, 2026-08-15) [33].
- Q3 2026 revenue was **~$17B** in the amended S-1, and **$16.8B** in an earlier FT-sourced report (+45% QoQ) [32]. The amended S-1 also disclosed a **$5B charge** on hardware bought at short notice [32].
- **Compute commitments are disputed.** DCD's headline gives **$417B**. The search extract cites ~**$265.6B** of fixed or minimum commitments with 1–20 year terms. Another outlet says the S-1 left the total blank. One headline says "more than $600B" [31].

**RC-09: Anthropic valuation, funding and IPO.**

| Date | Event | Classification | Source |
|---|---|---|---|
| Feb 2026 | **Series G: $30B at $380B post-money**, led by GIC and Coatue. Includes part of the previously announced Microsoft and NVIDIA investments | confirmed (anthropic.com) | [27] |
| 2026-05-28 | **$65B at $965B**, led by Altimeter, Dragoneer, Greenoaks and Sequoia. Includes ~$15B of prior hyperscaler commitments (incl. Amazon). This put Anthropic above OpenAI's $852B | corroborated (AP, Yahoo) | [28] |
| 2026-06-01 | Confidential IPO filing | corroborated | [29] |
| ~Oct 2026 | Public S-1. Nasdaq Global Select, ticker **ANT**. Goldman Sachs and Morgan Stanley lead 24 underwriters. Multi-class structure: Class N non-voting shares held by Amazon and Google; "controlled company" | corroborated (Decrypt and others) | [29] |
| **2026-11-18** | **IPO priced at $83**, above the $70–78 range | corroborated | [34] |
| **2026-11-19** | **First trade:** open $111.50 (+34%), close $97.17 (+17%), more than 846M shares traded on a down market (Nasdaq −2.2%) | corroborated (TNW, Al Jazeera, TechRepublic, NPR/KUOW, Forbes AU) | [34] |
| 2026-11-19 | Size of raise: "~$81.3B" vs NPR headline "more than $100 billion" | **disputed** (possibly includes secondary or greenshoe shares) | [34] |
| 2026-11-19 | First-day market cap: ~$1.28T (outstanding) vs ~$1.76T (fully diluted) | disputed by method | [34] |

- **Correction to dossier 07 FIN-21:** the Benzinga "Anthropic stock … Nasdaq-100 inclusion nears" headline is **consistent with** Anthropic having been listed since 19 Nov 2026. Nasdaq-100 inclusion itself was **not verified**.
- **Inference:** Anthropic listed one day after Neon launched (18 Nov). No source ties the two events.
- No post-IPO earnings report or guidance was found as of 2026-12-17.

**RC-10: Claude Code revenue.**

| Date | Run-rate | Classification | Source |
|---|---|---|---|
| ~Nov 2025 | ~$1B | corroborated (secondary) | [35] |
| **Feb 2026** | **more than $2.5B**, doubled since 1 Jan, with weekly active users more than doubled | vendor_claim (Anthropic, reported by Constellation and others) | [35] |
| ~May 2026 | ~$8B | estimate (FourWeekMBA citing Sacra); no primary source found | [35] |

- A "$25B ARR" Claude Code claim also appears in search results (enterprisedna). It is **unverified**.

**RC-11: Anthropic compute deals.**
- **6 Apr 2026, Google + Broadcom:** "multiple gigawatts" of next-generation TPU capacity, mostly online **from 2027**. Quartz reports about **3.5 GW**. Broadcom's filing mentions a Google supply agreement through 2031, and says Anthropic's access to extra capacity depends on its commercial performance. Classification: `confirmed` (anthropic.com) / ~3.5 GW `corroborated` [22].
- **AWS** remains Anthropic's "primary cloud provider and training partner" (Project Rainier, Trainium). Anthropic also uses Google TPUs and NVIDIA GPUs. Classification: `confirmed` [22].
- The Google deal expands Anthropic's **Nov 2025 pledge of $50B** for US compute infrastructure. Classification: `confirmed` [22].
- **Microsoft/NVIDIA:** Anthropic's Series G post refers to "previously announced investments from Microsoft and NVIDIA" [27]. The **dollar amounts and any Azure compute commitment were not confirmed in this pass**. [BK: Nov 2025 announcements of up to $5B from Microsoft, up to $10B from NVIDIA, and a $30B Azure compute commitment. Unverified here.]
- The Oct 2025 deal for up to 1M TPUs (dossier 08) was not re-checked.

### C. Anthropic models (as of Dec 2026)

**RC-12: Anthropic's current lineup.** This confirms and corrects dossier 03 CMP-22.

| Model | Release | Price per 1M tokens (in/out) | Classification | Source |
|---|---|---|---|---|
| Claude Opus 5 | 2026-07-24 | n/a | corroborated (TechCrunch context) | [36] |
| **Claude Opus 5.5** | **2026-09-22** | **$4 / $20** (below Opus 5; ~40% lower running costs claimed) | corroborated (TechCrunch, 9to5Mac, Decrypt, Mixed) | [36] |
| **Claude Sonnet 5.5** | **2026-09-28** | **$2 / $10** (unchanged from Sonnet 5) | corroborated | [36][37] |
| **Claude Haiku 5.5** | **2026-10-07** | ~$0.10 / $0.50; cached input reportedly $0.01. The extract was garbled | date corroborated; price partially verified | [37] |
| **Claude Fable 5.2 / Mythos 5.2** | **2026-11-09** | **$8 / $40**, 1M context, 128K max output. Mythos 5.2 is the same model, limited to verified organizations | **confirmed** (platform.claude.com docs, anthropic.com/claude/mythos) | [38] |

- The 20% price cut versus Fable 5.1 ($10 → $8 input) comes from secondary trackers only [38].
- Fast mode ($16/$80) and a $0.20 cache-hit rate are secondary claims [38].

**RC-13: No Anthropic response to Gemini 4 Neon was found.** `confirmed (absence in searched sources)`
- A targeted search found no Anthropic model, pricing move or statement referencing Gemini 4 Neon.
- One search extract mentions a **MacRumors item dated 2026-11-30**. It reports Amodei saying pretraining of the next frontier Claude model would be **delayed from November to January** for security and alignment reasons. The specific URL was not returned, so this is a **single-source lead, unverified**.
- The "Opus 5.6" rumour (dossiers 03 and 08) is still **unverified**.

### D. xAI and Meta

**RC-14: xAI / SpaceXAI status.**
- **Corporate:** xAI was acquired by SpaceX in Feb 2026. Musk said in May that it would become "SpaceXAI". A search extract also reports that SpaceXAI acquired Cursor. Classification: `corroborated` (secondary extracts) [41].
- **Grok 4.5** shipped on 2026-07-08 (Axios scoop, Engadget, The Star). Classification: `corroborated` [41].
- **Grok 4.7** shipped on **2026-09-21** at **$2/$6** per 1M tokens:
  - It is available via the Grok API, Grok Build and Cursor.
  - It scores AA 46 (+2 over Grok 4.6).
  - SpaceXAI's own comparison shows it behind Fable 5.1 Max on CursorBench and Terminal-Bench.
  - Classification: `confirmed` (x.ai blog) / `corroborated` (SiliconANGLE, TechRepublic, Decrypt) [40].
- **Grok 4.8, 4.9 and 5** have no release date. Musk said on SpaceX's Aug 2026 earnings call that Grok 5 would come "before end of 2026", trained on Colossus II. **No shipment was found as of 2026-12-17.** Classification: `forecast` / unshipped [42].
- This confirms dossier 03 CMP-25 (xAI).

**RC-15: Meta frontier status.**
- **Muse Spark** shipped on 2026-04-08 as Meta Superintelligence Labs' first model. It is proprietary, marking a move away from Llama. Classification: `confirmed` (about.fb.com) [43].
- **Muse Spark 1.1** followed, with a preview of the Meta Model API. Classification: `confirmed` (ai.meta.com) [43].
- **Muse Wonder / Wonder Full** shipped on **2026-10-12** as Meta's "first frontier model". Meta claims parity with Fable 5.1 and GPT-6 Astra. Classification: `vendor_claim`; independent testing pending [43].
- No Meta frontier release after October was found.

### E. Google adoption metrics

**RC-16: Gemini app MAU history.**

| Date | MAU | Classification | Source |
|---|---|---|---|
| Mar 2025 | ~350M (court documents) | not re-checked here (dossier 04) | — |
| May 2025 (I/O) | 400M | corroborated (cited in Aug 2026 coverage) | [45] |
| Jul 2025 (Q2'25) | 450M | **not re-checked; unverified in this pass** [BK] | — |
| 2025-10-29 (Q3'25) | 650M+ | confirmed / corroborated (9to5Google) | [46] |
| Feb 2026 (Q4'25 report) | 750M+ | corroborated (TechCrunch) | [44] |
| 2026-05-19/20 (I/O) | 900M+ | corroborated (BusinessToday, Digit) | [47][50] |
| **2026-07-22 (Q2'26)** | **950M+**; daily users ~3x YoY | **confirmed** (blog.google CEO remarks, TechCrunch) | [44] |
| **2026-08-11** | **1B monthly users**: "fastest growing product ever", Google's 14th 1B-user product; more than 100M on iOS | **confirmed** (blog.google "One billion monthly users", 9to5Google, SiliconANGLE, Investing.com) | [45] |
| **2026-10-28 (Q3'26)** | "one billion users" | **confirmed** (blog.google Q3 2026 remarks) | [48] |

- This confirms dossier 04 ADO-01. One search extract claimed "no report of Gemini reaching 1B". The next search directly contradicted that, and it should be disregarded.
- Google has not published its exact MAU definition [45].

**RC-17: Google tokens processed.** `vendor_claim` / confirmed as statements

**Monthly tokens, all surfaces:**

| Date | Monthly tokens | Classification | Source |
|---|---|---|---|
| ~2024 | ~9.7T | vendor_claim | [50] |
| May 2025 (I/O) | 480T | confirmed (restated in Q2'25 remarks) | [49] |
| **2025-07-23 (Q2'25)** | **more than 980T** | **confirmed** (blog.google Q2 2025 remarks, abc.xyz transcript) | [49] |
| Oct 2025 (Q3'25) | more than 1.3 quadrillion | corroborated (FourWeekMBA quoting Q3'25 remarks) | [51] |
| **May 2026 (I/O)** | **more than 3.2 quadrillion** (~7x YoY) | corroborated (Shacknews, Digit, Gigazine, Cryptobriefing) | [50] |

- **No monthly-token figure after I/O 2026 was found**, including none after Neon launched.

**First-party API tokens per minute:**

| Date | Tokens per minute | Classification | Source |
|---|---|---|---|
| May 2026 (I/O) | ~19B (more than 375 customers each processed more than 1T tokens in 12 months) | corroborated | [50] |
| **2026-10-28 (Q3'26)** | **nearly 32B**, +40% QoQ, more than 4x YoY (≈46T tokens/day) | **confirmed** (blog.google Q3 2026 remarks) | [48][51] |

- The earlier per-minute series in dossier 04 (7B, 10B, 16B, 22B) was not individually re-checked. **Inference:** 32B / 1.4 ≈ 22.9B, which is consistent with the reported Q2'26 figure of 22B.
- API-only and all-surface figures are **not comparable** [51].

**RC-18: AI Overviews and AI Mode.** `vendor_claim` (corroborated reporting)

| Product | Date | Monthly users | Source |
|---|---|---|---|
| AI Overviews | ~May 2025 | 1.5B | [52] |
| AI Overviews | 2025-07-23 | 2B | [52] |
| AI Overviews | **May 2026 (I/O)** | **more than 2.5B** | [52] |
| AI Mode | Jul 2025 | more than 100M (US and India) | [52] |
| AI Mode | **May 2026 (I/O)** | **more than 1B**, roughly one year after launch; repeated in the Q2'26 remarks | [44][52] |

- Q3 2026 qualitative data: AI Mode queries are about 3x longer than traditional searches, and 1 in 5 use voice, images or documents. AI Mode ads are expanding internationally [48].
- No updated absolute user count after I/O was found.
- A single-source claim that AI Overviews and AI Mode were merged globally is **unverified** [52].

**RC-19: Alphabet Q3 2026 context.** `corroborated` (search extracts; full numbers belong to dossier 07)
- Revenue was **$127.6B** (+25% YoY), slightly below the $127.97B consensus.
- Search revenue grew +12%.
- Shares fell about 8% after hours.
- Google Cloud revenue growth was **reported at +103%** [48]. This figure is unusually high and should be reconciled with dossier 07 / the 10-Q before use.

---

## Quantitative Data

| # | Metric | Entity | Value | As of | Classification | Src |
|---|---|---|---|---|---|---|
| 1 | Annualized revenue (ARR) | OpenAI | ~$70B ("nearing") | 2026-09-29 | disputed (Axios/Reuters) | [1][2] |
| 2 | Annualized revenue | OpenAI | ~$50B | ~2026-10-08 | disputed (FT) | [3] |
| 3 | Annualized revenue | OpenAI | >$25B | ~2026-03-05 | corroborated | [4] |
| 4 | Funding round / post-money valuation | OpenAI | $122B / $852B | 2026-03-31 | confirmed | [6][7] |
| 5 | Q1 cash burn | OpenAI | $3.7B | Q1 2026 | estimate | [8] |
| 6 | 2026 cash burn forecast | OpenAI | ~$25B | 2026 | forecast | [8] |
| 7 | 2026 projected loss (internal docs) | OpenAI | ~$14B | 2026 | forecast | [12] |
| 8 | Negative FCF 2026–2030 | OpenAI | ~$278–280B | 2026 | forecast (FT) | [9] |
| 9 | Compute commitments (8 yr) | OpenAI | ~$1.4T | 2025-11 | vendor_claim (via Fortune) | [10] |
| 10 | ChatGPT WAU | OpenAI | 900M | 2026-02-27 | vendor_claim | [14] |
| 11 | ChatGPT paying subscribers | OpenAI | 50M | 2026-02-27 | vendor_claim | [14] |
| 12 | ChatGPT WAU | OpenAI | ~1B | ~2026-08-06 | vendor_claim (corroborated) | [15] |
| 13 | ChatGPT WAU | OpenAI | ~1.2B | 2026-09-29 | vendor_claim (secondary) | [16] |
| 14 | ChatGPT paying subscribers | OpenAI | >100M | 2026-12-02 | unverified (single secondary) | [17] |
| 15 | Microsoft stake in OpenAI | Microsoft | ~27% (~$135B) | 2025-10-28 | confirmed | [18] |
| 16 | Microsoft IP license term | Microsoft/OpenAI | through 2032, non-exclusive | 2026-04-27 | confirmed | [20] |
| 17 | Run-rate revenue | Anthropic | ~$9B | 2025-12 | vendor_claim | [22] |
| 18 | Run-rate revenue | Anthropic | ~$20B | 2026-03-03 | corroborated | [21] |
| 19 | Run-rate revenue | Anthropic | >$30B | 2026-04-06 | confirmed | [22] |
| 20 | Run-rate revenue | Anthropic | >$47B | 2026-05 | vendor_claim | [23] |
| 21 | Run-rate revenue | Anthropic | >$65B | ~2026-07/08 | corroborated (headline) | [24] |
| 22 | Run-rate revenue | Anthropic | ~$80–81B | 2026-10-31 | estimate (Sacra) | [25] |
| 23 | Run-rate target, year-end | Anthropic | $100–110B | 2026-12-31 | forecast | [26] |
| 24 | H1 revenue (S-1) | Anthropic | $16.286B | H1 2026 | confirmed (S-1 via press) | [30] |
| 25 | H1 net loss / non-cash part | Anthropic | ~$80.7B / ~$72.4B | H1 2026 | confirmed (S-1 via press) | [30] |
| 26 | H1 operating loss | Anthropic | ~$0.69B | H1 2026 | confirmed (S-1 via press) | [30] |
| 27 | H1 compute spend | Anthropic | ~$9B | H1 2026 | corroborated | [30] |
| 28 | Q2 revenue (preliminary) | Anthropic | >$11.5B | Q2 2026 | corroborated (Bloomberg docs) | [33] |
| 29 | Q3 revenue | Anthropic | ~$17B (vs $16.8B FT) | Q3 2026 | corroborated / minor dispute | [32] |
| 30 | Compute commitments (S-1) | Anthropic | $265.6B vs $417B vs ">$600B" | 2026-10 | disputed | [31] |
| 31 | Series G / post-money | Anthropic | $30B / $380B | 2026-02 | confirmed | [27] |
| 32 | Round / post-money | Anthropic | $65B / $965B | 2026-05-28 | corroborated | [28] |
| 33 | IPO price | Anthropic (ANT) | $83 (range $70–78) | 2026-11-18 | corroborated | [34] |
| 34 | Day-1 open / close | Anthropic (ANT) | $111.50 / $97.17 | 2026-11-19 | corroborated | [34] |
| 35 | IPO raise | Anthropic | ~$81.3B (vs ">$100B") | 2026-11-19 | disputed | [34] |
| 36 | Day-1 market cap | Anthropic | ~$1.28T–$1.76T | 2026-11-19 | disputed (method) | [34] |
| 37 | Claude Code run-rate | Anthropic | >$2.5B | 2026-02 | vendor_claim | [35] |
| 38 | Claude Code run-rate | Anthropic | ~$8B | ~2026-05 | estimate | [35] |
| 39 | TPU capacity (Google/Broadcom) | Anthropic | ~3.5 GW, mostly from 2027 | 2026-04-06 | corroborated | [22] |
| 40 | Price in/out | Claude Opus 5.5 | $4 / $20 | 2026-09-22 | corroborated | [36] |
| 41 | Price in/out | Claude Sonnet 5.5 | $2 / $10 | 2026-09-28 | corroborated | [36][37] |
| 42 | Price in/out | Claude Haiku 5.5 | ~$0.10 / $0.50 | 2026-10-07 | partially verified | [37] |
| 43 | Price in/out | Claude Fable 5.2 / Mythos 5.2 | $8 / $40 | 2026-11-09 | confirmed | [38] |
| 44 | Price in/out | Grok 4.7 | $2 / $6 | 2026-09-21 | confirmed | [40] |
| 45 | AA Intelligence Index | Grok 4.7 | 46 | 2026-09 | corroborated | [40] |
| 46 | Gemini app MAU | Google | 650M+ | 2025-10-29 | confirmed | [46] |
| 47 | Gemini app MAU | Google | 750M+ | 2026-02 | corroborated | [44] |
| 48 | Gemini app MAU | Google | 900M+ | 2026-05-19 | corroborated | [47] |
| 49 | Gemini app MAU | Google | 950M+ | 2026-07-22 | confirmed | [44] |
| 50 | Gemini app MAU | Google | 1B | 2026-08-11 | confirmed | [45] |
| 51 | Gemini app users (Q3 call) | Google | 1B | 2026-10-28 | confirmed | [48] |
| 52 | Gemini iOS active users | Google | >100M | 2026-08-11 | vendor_claim | [45] |
| 53 | Monthly tokens (all surfaces) | Google | 480T | 2025-05 | confirmed | [49] |
| 54 | Monthly tokens (all surfaces) | Google | >980T | 2025-07-23 | confirmed | [49] |
| 55 | Monthly tokens (all surfaces) | Google | >1.3 quadrillion | 2025-10 | corroborated | [51] |
| 56 | Monthly tokens (all surfaces) | Google | >3.2 quadrillion | 2026-05 | corroborated | [50] |
| 57 | API tokens/min | Google | ~19B | 2026-05 | corroborated | [50] |
| 58 | API tokens/min | Google | ~32B (+40% QoQ, >4x YoY) | 2026-10-28 | confirmed | [48] |
| 59 | AI Overviews monthly users | Google | >2.5B | 2026-05 | vendor_claim (corroborated) | [52] |
| 60 | AI Overviews monthly users | Google | 2B | 2025-07-23 | vendor_claim | [52] |
| 61 | AI Mode monthly users | Google | >1B | 2026-05 | vendor_claim (corroborated) | [52] |
| 62 | AI Mode monthly users | Google | >100M (US + India) | 2025-07 | vendor_claim | [52] |

---

## Items That Remain Unverified

1. **OpenAI's December 2026 run-rate and any final 2026 revenue figure.** None was found. The $50B vs $70B conflict (Sep–Oct) is unresolved.
2. **ChatGPT ">100M paying subscribers" (2 Dec 2026).** Single secondary source; not confirmed by OpenAI.
3. **The OpenAI ~$1.42T Hyperliquid implied valuation** (dossier 07). Not re-checked. It is a derivatives estimate, not a priced round.
4. **Size of Anthropic's IPO raise** (~$81.3B vs ">$100B") and **market cap method.** Disputed.
5. **Anthropic's S-1 compute-commitment total** ($265.6B / $417B / ">$600B"). Disputed.
6. **Anthropic's post-IPO quarterly report or guidance.** None found as of 2026-12-17.
7. **Nasdaq-100 inclusion of ANT.** Not verified.
8. **Claude Code revenue after Feb 2026.** The ~$8B figure is an estimate; the "$25B" figure is unverified.
9. **Amounts of the Microsoft/NVIDIA investments in Anthropic and any Azure compute commitment.** Only "previously announced investments" was confirmed.
10. **Haiku 5.5 exact pricing.** The extract was garbled; check Anthropic's pricing page.
11. **Any Anthropic response to Gemini 4 Neon; the "Opus 5.6" rumour; Amodei's 30 Nov "pretraining delay".** The last is a single source with no URL captured.
12. **Grok 5 shipment.** Not found. Status "targeted before end-2026" is unconfirmed as of 2026-12-17.
13. **Meta activity after October 2026.** None found.
14. **Gemini MAU of 450M in Jul 2025 and ~350M in Mar 2025.** Not re-checked in this pass.
15. **Any post-Neon Google monthly-token or MAU figure.** None found; consistent with dossier 04 ADO-02.
16. **The earlier API tokens/min series** (7B Q3'25, 10B Q4'25, 16B Q1'26, 22B Q2'26). Not individually re-checked; the 22B figure is arithmetically consistent.
17. **AI Overviews / AI Mode merger; AI Mode user count after I/O.** Unverified.
18. **Google Cloud Q3 2026 "+103%" growth.** Search extract only; reconcile with dossier 07.

---

## Sources

1. Axios, "Scoop: OpenAI's annual recurring revenue nears $70B", 2026-09-29. https://axios.com/2026/09/29/scoop-openais-annual-recurring-revenue-nears-70b
2. The Star (Reuters), "OpenAI's annualized recurring revenue nears $70 billion", 2026-09-29. https://www.thestar.com.my/tech/tech-news/2026/09/29/openai039s-annual-recurring-revenue-nears-70-billion-axios-reports ; KSL https://www.ksl.com/article/51630023/openais-annualized-recurring-revenue-nears-70-billion-source-says
3. Bloomberg Law / BGov (FT), "OpenAI's Revenue Run Rate Nears $50 Billion, Less Than Reported", ~2026-10-08. https://news.bloomberglaw.com/states-of-play/openais-annualized-revenue-nears-50-billion-ft-says
4. RTÉ, "OpenAI tops $25 billion in annualised revenue", 2026-03-05. https://rte.ie/news/business/2026/0305/1561832-openai-tops-25-billion-in-annualised-revenue-report/
5. IBTimes, "OpenAI's Revenue Is Soaring, Topping $40 Billion Ahead of Its IPO", 2026. https://www.ibtimes.com/openais-revenue-soaring-topping-40-billion-ahead-its-ipo-3806424
6. OpenAI, "Accelerating the next phase of AI", 2026-03-31. https://openai.com/index/accelerating-the-next-phase-ai/
7. SiliconANGLE, "OpenAI just closed record-breaking $122B funding round…", 2026-03-31. https://siliconangle.com/2026/03/31/openai-just-closed-record-breaking-122b-funding-round-brings-value-852b/ ; TNW https://thenextweb.com/news/openai-122-billion-round-852-billion-valuation-retail-investors
8. TNW, "OpenAI burned $3.7bn in the first quarter, The Information reports", 2026. https://thenextweb.com/news/openai-burned-3-7-billion-q1-2026 ; PYMNTS https://www.pymnts.com/?p=3859081
9. Crowdfund Insider, "OpenAI Sees $278 Billion Cash Drain by 2030", 2026. https://www.crowdfundinsider.com/?p=311511 ; TechRepublic https://www.techrepublic.com/article/news-openai-compute-costs-280-billion-cash-burn/
10. Fortune, "OpenAI says it plans to report stunning annual losses through 2028…", 2025-11-12. https://fortune.com/2025/11/12/openai-cash-burn-rate-annual-losses-2028-profitable-2030-financial-documents/
11. The Decoder, "OpenAI adds $111 billion to its cash burn forecast", 2026. https://the-decoder.com/openai-adds-111-billion-to-its-cash-burn-forecast-as-ai-costs-spiral-beyond-projections/
12. PC Gamer, "OpenAI's internal documents predict $14 billion loss in 2026", 2026. https://www.pcgamer.com/software/ai/openais-internal-documents-predict-usd14-billion-loss-in-2026-according-to-report/
13. Fortune, Altman interview on IPO delay, 2026-09-12. https://fortune.com/2026/09/12/sam-altman-openai-ipo-delay-ill-advised-moment-safety-concerns/ ; The National, 2026-09-13 https://thenationalnews.com/future/technology/2026/09/13/openai-rules-out-2026-ipo-as-sam-altman-flags-ai-safety-risks ; BGov https://news.bgov.com/capital-markets/openai-ipo-wont-happen-until-2027-sam-altman-tells-fortune
14. TechCrunch, "ChatGPT reaches 900M weekly active users", 2026-02-27. https://techcrunch.com/2026/02/27/chatgpt-reaches-900m-weekly-active-users ; 9to5Mac https://9to5mac.com/2026/02/27/chatgpt-approaching-1-billion-weekly-active-users/
15. KOMO News, "Google Gemini passes 1 billion monthly users as ChatGPT reaches 1 billion weekly users", 2026-08. https://komonews.com/news/nation-world/google-gemini-passes-1-billion-monthly-users-as-chatgpt-reaches-1-billion-weekly-users ; TNW https://thenextweb.com/news/gemini-1-billion-monthly-users-chatgpt-weekly-actives-comparison
16. FourWeekMBA, "ChatGPT's 1.2B Weekly Users, and Where DevDay Landed", 2026-09/10. https://fourweekmba.com/ai-chatgpt-12b-weekly-users-devday-2026-distribution/ ; Diario Bitcoin https://www.diariobitcoin.com/tecnologia/chatgpt-alcanza-1-200-millones-de-usuarios-semanales-y-openai-roza-usd-70-000-millones-de-ingresos-anualizados/ ; FourWeekMBA (counting method) https://fourweekmba.com/ai-what-openais-1-2b-weekly-users-figure-counts-per-its-paper/
17. FourWeekMBA, "ChatGPT Tops 100M Paying Subscribers, Double February's 50M", 2026-12. https://fourweekmba.com/ai-chatgpt-tops-100m-paying-subscribers-double-februarys-50m/
18. Microsoft, "The next chapter of the Microsoft–OpenAI partnership", 2025-10-28. https://blogs.microsoft.com/blog/2025/10/28/the-next-chapter-of-the-microsoft-openai-partnership/
19. Microsoft, "Microsoft and OpenAI joint statement on continuing partnership", 2026-02-27. https://blogs.microsoft.com/blog/2026/02/27/microsoft-and-openai-joint-statement-on-continuing-partnership/
20. OpenAI, "Next phase of Microsoft partnership", 2026-04-27. https://openai.com/index/next-phase-of-microsoft-partnership ; The Register, 2026-04-27 https://www.theregister.com/2026/04/27/microsofts_and_openai_change_relationship/ ; Tom's Hardware https://www.tomshardware.com/tech-industry/artificial-intelligence/openai-and-microsofts-alliance-fractures-as-cloud-exclusivity-deal-ends-azures-single-provider-monopoly-for-chatgpt-is-officially-over
21. Bloomberg, "Anthropic Nears $20 Billion Revenue Run Rate Amid Pentagon Feud", 2026-03-03. https://www.bloomberg.com/news/articles/2026-03-03/anthropic-nears-20-billion-revenue-run-rate-amid-pentagon-feud
22. Anthropic, Google/Broadcom compute partnership, 2026-04-06. https://anthropic.com/news/google-broadcom-partnership-compute ; Bloomberg https://www.bloomberg.com/news/articles/2026-04-06/broadcom-confirms-deal-to-ship-google-tpu-chips-to-anthropic ; Quartz/Yahoo https://finance.yahoo.com/sectors/technology/articles/anthropic-google-broadcom-tpu-deal-113234906.html ; Neowin https://www.neowin.net/news/anthropics-revenue-run-rate-surges-to-30b-surpassing-openai/
23. Simon Willison, 2026-05-29. https://simonwillison.net/2026/may/29/anthropic/ ; Claude AI News https://www.claudeainews.com/news/anthropic-47b-revenue-run-rate-claude-code
24. BGov, "Anthropic's Annualized Revenue Tops $65 Billion Before IPO", 2026. https://news.bgov.com/legal-ops-and-tech/anthropic-revenue-run-rate-surpasses-65-billion-ahead-of-ipo
25. Sacra, Anthropic profile, 2026. https://sacra.com/c/anthropic
26. Crypto Briefing, "Anthropic reportedly on track for $110 billion ARR target", 2026-12. https://cryptobriefing.com/anthropic-on-track-110-billion-arr/ ; FutureSearch https://futuresearch.ai/app/p/a/what-will-anthropic-s-annualized-recurring-2
27. Anthropic, "Anthropic raises $30 billion Series G … $380 billion post-money valuation", 2026-02. https://www.anthropic.com/news/anthropic-raises-30-billion-series-g-funding-380-billion-post-money-valuation ; Crunchbase https://news.crunchbase.com/ai/anthropic-raises-30b-second-largest-deal-all-time/
28. AP via ClickOnDetroit, "Anthropic vaults to a $965 billion valuation…", 2026-05-28. https://www.clickondetroit.com/business/2026/05/28/anthropic-vaults-to-a-965-billion-valuation-with-new-funding-as-claude-demand-surges/ ; Yahoo Finance https://finance.yahoo.com/markets/article/anthropic-more-valuable-than-openai-in-latest-funding-round-184115376.html
29. Decrypt, "Anthropic Makes IPO Filing Public, Plans Nasdaq Listing Under 'ANT'", 2026-10. https://decrypt.co/381818/anthropic-makes-ipo-filing-public-plans-nasdaq-listing-ant ; Irish Times (confidential filing), 2026-06-01 https://www.irishtimes.com/business/2026/06/01/anthropic-confidentially-files-for-us-ipo-as-investors-bet-big-on-ai-future/ ; TNW https://thenextweb.com/news/anthropic-ipo-nasdaq-october-listing
30. FourWeekMBA, "Anthropic's S-1 Shows $16.3B Half-Year Revenue, Up 14x", 2026-10. https://fourweekmba.com/ai-anthropics-s-1-shows-16-3b-half-year-revenue-up-14x/ ; HackerNoon https://hackernoon.com/anthropics-s-1-shows-%24163b-in-half-year-revenue-a-900percent-nrr-and-an-%24807b-loss-that-mostly-isnt ; PPC Land https://ppc.land/anthropic-files-for-nasdaq-ipo-with-16-3bn-in-first-half-revenue/ ; VKTR https://www.vktr.com/ai-market/anthropics-s1-shows-163b-in-revenue-and-compute-squeeze/ ; Crypto Briefing https://cryptobriefing.com/anthropic-h1-revenue-exceeds-compute-costs/
31. DatacenterDynamics, "Anthropic files S-1 for IPO with $417bn in compute commitments", 2026-10. https://datacenterdynamics.com/en/news/anthropic-files-s-1-for-ipo-with-417bn-in-compute-commitments
32. SiliconANGLE, "Ahead of IPO, Anthropic reveals its revenue grew 45% sequentially to $16.8B in Q3", 2026-10-14. https://siliconangle.com/2026/10/14/ahead-of-ipo-anthropic-reveals-its-revenue-grow-45-sequentially-to-16-8b-in-q3/ ; SiliconANGLE (amended S-1, $17B) https://siliconangle.com/?p=852778
33. Fortune, "Anthropic revenue Q2 $11.5 billion", 2026-08-15. https://www.fortune.com/2026/08/15/anthropic-revenue-q2-11-5-billion-ipo-investors/
34. TNW, "Anthropic shares close 17% above their IPO price on first day of trading", 2026-11-19. https://thenextweb.com/news/anthropic-shares-close-17-above-their-ipo-price-on-first-day-of-trading ; Al Jazeera, 2026-11-19 https://www.aljazeera.com/economy/2026/11/19/anthropic-starts-trading-in-the-us-after-blockbuster-ipo ; TechRepublic https://www.techrepublic.com/article/news-anthropic-ipo-nasdaq-trading-debut/ ; NPR/KUOW, 2026-11-19 https://www.kuow.org/npr-news/2026-11-19/ai-giant-anthropic-raises-more-than-100-billion-in-record-setting-ipo ; FourWeekMBA https://fourweekmba.com/ai-anthropic-closes-day-one-at-97-17-up-17-from-83-ipo/ ; Forbes Australia https://www.forbes.com.au/news/innovation/anthropic-ipo-live-shares-close-first-day-up-more-than-17-percent/ ; XTB https://www.xtb.com/en/education/how-to-buy-anthropic-shares-a-guide-for-uk-investors ; The National https://www.thenationalnews.com/business/markets/2026/11/20/anthropic-share-price-today-ant-listing/
35. Constellation Research, "Anthropic's Claude Code revenue doubled since Jan. 1", 2026-02. https://www.constellationr.com/insights/news/anthropics-claude-code-revenue-doubled-jan-1 ; Bloomberg, 2026-02-20 https://www.bloomberg.com/news/articles/2026-02-20/the-surprise-hit-that-made-anthropic-into-an-ai-juggernaut-mlve4nc2 ; FourWeekMBA https://fourweekmba.com/ai-claude-code-run-rate-agentic-layer/ ; Enterprise DNA (unverified $25B) https://enterprisedna.co/resources/news/claude-code-25-billion-arr-anthropic-2026
36. TechCrunch, "Anthropic releases Opus 5.5 with lower prices and Fable-level performance", 2026-09-22. https://techcrunch.com/2026/09/22/anthropic-releases-opus-5-5-with-lower-prices-and-fable-level-performance/ ; 9to5Mac https://9to5mac.com/2026/09/22/anthropic-upgrades-claude-with-new-opus-5-5-model-details-here/ ; Mixed https://mixed-news.com/en/claude-opus-5-5-price-4-per-million-tokens-usage-limits/ ; Decrypt https://decrypt.co/378947/anthropic-claude-opus-5-5-fable-price-comparison
37. DeepLearning.AI The Batch, "Claude fills out its model family", 2026-10. https://www.deeplearning.ai/the-batch/claude-fills-out-its-model-family/ ; FoneArena (Sonnet 5.5) https://www.fonearena.com/blog/?p=493601
38. Anthropic docs, "Mythos 5.2 overview", 2026-11. https://platform.claude.com/docs/models/mythos-5-2/overview ; Anthropic https://anthropic.com/claude/mythos ; aipricing.guru https://www.aipricing.guru/news/claude-fable-5-2-mythos-5-2-pricing-november-2026/ ; Let's Data Science https://letsdatascience.com/news/anthropic-releases-claude-fable-52-and-mythos-52-models-06ebb34e
39. MacRumors, "Anthropic Claude Opus 4.8", 2026-05-28 (context). https://www.macrumors.com/2026/05/28/anthropic-claude-opus-4-8/
40. xAI, "Grok 4.7", 2026-09-21. https://x.ai/blog/grok-4-7 ; SiliconANGLE https://siliconangle.com/2026/09/21/spacex-launches-grok-4-7-with-long-horizon-processing-safety-upgrades/ ; TechRepublic https://www.techrepublic.com/article/news-spacexai-grok-4-7-pricing-token-use/ ; Decrypt https://decrypt.co/378824/xai-launches-grok-4-7
41. Axios, "Musk's SpaceXAI releases new model, Grok 4.5", 2026-07-08. https://axios.com/2026/07/08/spacexai-grok-new-model ; The Star https://www.thestar.com.my/tech/tech-news/2026/07/09/spacexai-launches-grok-45-model-for-coding-agentic-tasks ; Engadget https://engadget.com/2211260/spacex-ai-grok-4-5-cursor
42. MarketWatch/Morningstar, "Elon Musk now says xAI is delaying the Grok 5 launch", 2025-11-14. https://www.morningstar.com/news/marketwatch/20251114413/elon-musk-now-says-xai-is-delaying-the-grok-5-launch-till-next-year ; Wikipedia, "Grok (chatbot)" (search extract only) https://en.wikipedia.org/wiki/Grok_(chatbot)
43. TechCrunch, "Meta releases its first frontier model, Muse Wonder", 2026-10-12. https://techcrunch.com/2026/10/12/meta-releases-its-first-frontier-model-muse-wonder ; Meta, "Introducing Muse Spark", 2026-04-08 https://about.fb.com/news/2026/04/introducing-muse-spark/ ; Meta AI, "Introducing Muse Spark 1.1" https://ai.meta.com/blog/introducing-muse-spark-meta-model-api/
44. Google, "Q2 2026 earnings call: Remarks from our CEO", 2026-07-22. https://blog.google/company-news/inside-google/message-ceo/alphabet-earnings-q2-2026/ ; TechCrunch, 2026-07-23 https://techcrunch.com/2026/07/23/google-closes-in-on-another-billion-user-product-with-gemini/
45. Google, "One billion monthly users" (Gemini app), 2026-08-11. https://blog.google/innovation-and-ai/products/gemini-app/one-billion-monthly-users/ ; 9to5Google https://9to5google.com/2026/08/11/gemini-app-1-billion/ ; SiliconANGLE https://siliconangle.com/2026/08/11/googles-gemini-ai-app-passes-1-billion-monthly-active-users/ ; Investing.com https://www.investing.com/news/company-news/google-says-gemini-app-surpasses-1-billion-monthly-users-4852414
46. 9to5Google, "Gemini app 650 million users", 2025-10-29. https://9to5google.com/2025/10/29/gemini-app-650-million-users/
47. Business Today, "Gemini app doubled its user base in one year to hit 900M monthly users", 2026-05-20. https://www.businesstoday.in/bt-tv/whats-hot/video/the-ai-war-how-gemini-app-doubled-its-user-base-in-one-year-to-hit-900m-monthly-users-532443-2026-05-20
48. Google, "Q3 2026 earnings call: Remarks from our CEO", 2026-10-28. https://blog.google/company-news/inside-google/message-ceo/alphabet-earnings-q3-2026/ ; 9to5Google https://9to5google.com/2026/10/28/alphabet-q3-2026-earnings/ ; TechCrunch https://techcrunch.com/2026/10/28/google-expands-ai-search-ads-globally-as-core-ad-growth-slows/ ; NY1/AP https://ny1.com/nyc/all-boroughs/ap-top-news/2026/10/28/google-misses-revenue-expectations-alphabet-stock-sinks-in-early-after-hours-trading
49. Google, "Q2 2025 earnings call: CEO's remarks", 2025-07-23. https://blog.google/inside-google/message-ceo/alphabet-earnings-q2-2025/ ; Alphabet transcript https://www.abc.xyz/assets/bc/0f/01ca2b344c3b8a4efaa3783f9fdf/2025-q2-earnings-transcript.pdf
50. Shacknews, "Google … processing over 3.2 quadrillion tokens/month", 2026-05. https://www.shacknews.com/article/149205/google-3-2-quadrillion-monthly-ai-tokens ; Digit https://www.digit.in/features/general/google-io-2026-sundar-pichai-gave-numbers-to-explain-rapid-ai-adoption.html ; Gigazine, 2026-05-20 https://gigazine.net/gsc_news/en/20260520-google-monthly-tokens-processed/
51. FourWeekMBA, "Google's API Nears 46 Trillion Tokens a Day, Up Over 4x", 2026-10/11. https://fourweekmba.com/ai-googles-api-nears-46-trillion-tokens-a-day-up-over-4x/
52. TechCrunch, "Google's AI Overviews have 2B monthly users, AI Mode 100M in the US and India", 2025-07-23. https://techcrunch.com/2025/07/23/googles-ai-overviews-have-2b-monthly-users-ai-mode-100m-in-the-us-and-india ; Engadget (1.5B) https://www.engadget.com/ai/15-billion-people-see-googles-ai-overviews-each-month-174526822.html ; Digital Watch https://dig.watch/updates/google-says-ai-mode-surpasses-one-billion-monthly-users ; Dataconomy, 2026-06-12 https://dataconomy.com/2026/06/12/ai-overviews-25-billion-monthly-users/ ; Search Engine Journal https://searchenginejournal.com/google-shares-first-ai-mode-usage-data-after-one-year
