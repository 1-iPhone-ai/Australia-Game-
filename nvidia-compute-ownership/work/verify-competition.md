# Verification report: Competitive intelligence workstream (`ws-competition.md`)

Verifier: independent adversarial verifier. Date: 2026-12-18.

## Method

**Re-read primary filings.** I downloaded these from `www.sec.gov/Archives` and text-searched them:

- Nvidia: Q3 FY27 10-Q, FY26 10-K and Q3 FY27 CFO commentary.
- Alphabet: Q3 2026 10-Q and release.
- Amazon: Q3 2026 release and **10-Q**.
- AMD: Q3 2026 release and 10-Q, plus the 8-Ks of **6 Oct 2025 (OpenAI)** and **24 Feb 2026 (Meta)**.
- Broadcom: Q4 FY26 release, the 26 Oct 2026 8-K and the **FY26 10-K**.
- Anthropic: the S-1 (26 Oct 2026) and the **final 424B4 prospectus (18 Nov 2026)**.
- Dell: Q3 FY27 release and 10-Q.
- Supermicro: Q1 FY27 release.
- Nebius: Q3 2026 6-K.
- Marvell: **Q3 FY27 8-K Ex. 99.1**.

**Limits on secondary sources.**

- WebFetch could not resolve any of the cited secondary hosts tried (tipranks, gurufocus, techstrong.ai, finance.yahoo.com, mlq.ai, blogs.microsoft.com). Those hosts would have to be allowed in the session's network settings.
- The shared web-search budget ran out after six searches.
- I therefore checked secondary-source claims against those six searches and against sibling verifier files in this folder (`verify-transcript.md`, `verify-ownership.md`, `verify-bizmodel.md`). Where I could not check a claim independently, it is marked `unverifiable`.

## Headline findings

1. **The Anthropic figures are stale.** The final 424B4 (18 Nov 2026) supersedes the S-1 the researcher used:
   - Google commitment ≥**$121.3B** (S-1: $114.5B).
   - Microsoft ≥**$47.2B and up to $49.2B**, through Jun 2033 (S-1: $44.9B).
   - Lambda's Aug 2026 agreement (**$34.9B of the $41.3B**) is now **terminable by either party**, because Lambda missed its facility-lease deadline.
   - The "~$657B non-contingent" label is wrong. The total mixes "up to" amounts (SpaceXAI, Nscale), delivery-contingent fees, and an AMD figure the filing says is *not* a fixed commitment.
2. **The AMD warrant accounting is misread.** The $1,179M is the cash-flow add-back "non-cash impact of warrants issued to customers, net". The 10-Q says it consists mainly of a **$1.1–1.2B remeasurement loss recorded in Other income (expense)**, not a revenue reduction. The 10-Q also does not name OpenAI or Meta. The names come from AMD's 8-Ks, so they are still primary-sourced.
3. **Groq: the filed total was missed.** The FY26 10-K discloses **$13.0B paid at closing plus $4B (including imputed interest) payable within a year**. That is roughly $17B of consideration, against CNBC's reported $20B. The 10-K also records $14.4B of goodwill and a $2.5B intangible.
4. **Jefferies' 12% is misattributed.** It refers to **Nscale's project pause**, because Nscale is reportedly Dell's largest 2027-order customer. It is not an estimate of exposure to Nvidia's ownership model. Dell's 11 Dec fall was also confounded by its CFO's PC-unit outlook and the Nscale news.
5. **Nvidia's market share mixes bases.** The "82–84% including networking" figure counts Nvidia's networking but strips Broadcom's AI networking (~25% of Broadcom AI revenue).
   - On a like-for-like basis the figure is **~79–80%**.
   - Nvidia does not disclose a networking split for Q3 FY27, so the 15–20% networking assumption has no source.
6. **Broadcom's vendor financing is much larger than stated** (FY26 10-K):
   - a **second RVG at 85% (cap $29B)**;
   - the 72.5% RVG (cap $43B, peaking at ~$40B in Q2 FY28);
   - **$5.5B** of swap guarantees;
   - a **$1.5B** SPE loan facility;
   - up to **$42B** of lessee convertible notes;
   - a **$15.7B** secured delayed-draw term loan to a customer for rack purchases.

   The 85% figure is therefore primary-sourced, not "reported".
7. **Amazon is also a vendor financier.** Its 10-Q discloses an Anthropic financing facility of up to $20B, cut to $15B after a $5B Series H investment, which becomes drawable as compute-delivery milestones are reached. The AWS backlog of $578B is primary-sourced. This weakens the "Amazon sells because FCF is negative" framing.

## Verdict table

| id | verdict | corrected claim | evidence | sources |
|---|---|---|---|---|
| COMPETITION-01 | confirmed | (Add) These are *direct* customers (mostly ODMs/OEMs), and only those above 10%. The sums (36% vs 61%) are not a full concentration measure. 9M FY27: 13/12/12/11%. Accounts receivable: two customers at 18% and 17%. | 10-Q text: "three direct customers represented 14%, 11%, and 11%"; Q3 FY26 "22%, 15%, 13%, and 11%". 10-K: FY26 "22% … 14%". | [NVDA 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm); [NVDA FY26 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm) |
| COMPETITION-02 | confirmed | Hyperscale and ACIE are *market platforms*, not reportable segments. "The segment the ownership model targets" is an inference. ACIE grew 195% y/y; Hyperscale grew 71%. | CFO table: DC $107.6B; Hyperscale $60.1B; ACIE $47.5B (44.1%). | [CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm) |
| COMPETITION-03 | confirmed | Add: the repurchase prices are "below original cost". Google says counterparties have no economic incentive to exercise. TPU product revenue began in Q2 2026, with the "significant majority" to be recognized in 2027. | The 10-Q language matches: rights of return; financial guarantee on assignment; maximum $6.6B; inventory $13,308M vs $2,439M. | [GOOG 10-Q](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000084/goog-20260930.htm) |
| COMPETITION-04 | confirmed | Context: total backstop obligations are **$75.7B**. Of that, $48.0B is executed (credit derivatives) and $27.7B is future backstops, of which $10.0B is with Crux. The $16.8B is in Alphabet's revenue backlog. Blackstone's commitment is "capital contributions". | Credit-derivative notional $16,940M → $48,012M. Crux text verified. | [GOOG 10-Q](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000084/goog-20260930.htm) |
| COMPETITION-05 | confirmed | — | Release: $30,709M (+103%); operating income $11,121M; "TPU systems sales were also a meaningful contributor". 10-Q: Google Cloud backlog $560.8B. | [GOOG release](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000080/googexhibit991q32026.htm); [10-Q](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000084/goog-20260930.htm) |
| COMPETITION-06 | unverifiable | Keep as `reported`. Neither Amazon's release nor its 10-Q mentions external Trainium sales or the sell-vs-rent framing. | Searches and fetches unavailable. The 10-Q shows Trainium-linked "performance of AWS chips" obligations in the OpenAI and Anthropic deals. | [AMZN 10-Q](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000040/amzn-20260930.htm); researcher's TechTimes/TIKR/Benzinga |
| COMPETITION-07 | confirmed | Add: the AWS backlog of $578B is **primary** (10-Q; weighted-average remaining life 6.1 years), not "reported". | AWS $45,984M (+39%); operating income $17.8B; TTM FCF −$42,357M. | [AMZN release](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000038/amzn-20260930xex991.htm); [AMZN 10-Q](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000040/amzn-20260930.htm) |
| COMPETITION-08 | partially_confirmed | The S-1 figures were accurate on 26 Oct, but the **424B4 (18 Nov 2026)** updates them: Google ≥$121.3B; Microsoft ≥$47.2B, up to $49.2B, to Jun 2033. Lambda's $34.9B Aug agreement is currently terminable. AMD ">$20B" is an expectation with no fixed dollar commitment, excluded from the obligations table. SpaceXAI and Nscale are "up to" amounts. The total (~$666B) is **not "non-contingent"**. | Verbatim S-1 and 424B4 passages. | [S-1](https://www.sec.gov/Archives/edgar/data/2130357/000162828026067168/anthropicpbc-sx1.htm); [424B4](https://www.sec.gov/Archives/edgar/data/2130357/000162828026074944/anthropicpbc-424b4.htm) |
| COMPETITION-09 | partially_confirmed | Arithmetic on S-1 figures is correct (42.0/38.2/16.7/3.0; ex-SpaceXAI Nvidia 24.4%). With 424B4 figures: TPU 42.4%, Nvidia 38.1%, AWS 16.5%, AMD 3.0%; ex-SpaceXAI Nvidia 24.4%; **excluding SpaceXAI and the terminable Lambda $34.9B, Nvidia is ~19%**. Assigning 100% of AWS to Trainium and 100% of Azure to Nvidia are assumptions. | Recomputed in Python. | S-1 and 424B4 above |
| COMPETITION-10 | confirmed | DC growth was driven by EPYC demand *and* the MI450 launch. | Revenue $13,377M; DC $8,546M (+97%); Q4 guide ~$17B ±3%; Helios customer sentence verbatim. | [AMD release](https://www.sec.gov/Archives/edgar/data/2488/000000248826000188/q32026991.htm) |
| COMPETITION-11 | partially_confirmed | Two warrants, each for up to 160M shares at $0.01: OpenAI (Oct 2025) and **Meta (24 Feb 2026, tied to a 6 GW deal)**. The 10-Q does not name the holders. The **$1,179M is not a revenue reduction**: it is mostly a fair-value remeasurement loss in Other income (expense) ($1,097M change in the fair value of the warrant liability). A further **$4.5B** of grant-date fair value will reduce revenue as qualifying revenue is recognised. No shares had vested at 26 Sep 2026. | 10-Q Note 14 and cash-flow statement; AMD 8-K exhibits. | [AMD 10-Q](https://www.sec.gov/Archives/edgar/data/2488/000000248826000191/amd-20260926.htm); [AMD–Meta 8-K](https://www.sec.gov/Archives/edgar/data/2488/000000248826000045/pressreleasedatedfebruary2.htm); [AMD–OpenAI 8-K](https://www.sec.gov/Archives/edgar/data/2488/000119312525230895/d28189dex991.htm) |
| COMPETITION-12 | confirmed | The release is dated 9 Dec 2026. | Hock Tan quote: $22.3B, +245%; Q1 $26.0B; FY26 revenue $106,531M. | [AVGO release](https://www.sec.gov/Archives/edgar/data/1730168/000173016826000089/avgo-11012026x8kxex99.htm) |
| COMPETITION-13 | confirmed | Add from the 10-K: the cap of $43B is expected to peak at ~$40B in Q2 FY28; no racks were deployed at 1 Nov 2026. Also a $1.5B loan facility, $5.5B of swap guarantees, and up to $42B of lessee convertible notes. A **separate 85% RVG (Jun 2026, cap $29B)** exists. The 8-K does not name TPU or the customer. | 8-K text verbatim; 10-K Note 14. | [8-K](https://www.sec.gov/Archives/edgar/data/1730168/000119312526434271/d148323d8k.htm); [AVGO FY26 10-K](https://www.sec.gov/Archives/edgar/data/1730168/000173016826000094/avgo-20261101.htm) |
| COMPETITION-14 | unverifiable | Keep as `reported`. The 10-K verifies only that the top five end customers were ~50% of FY26 revenue. | Call transcripts not reachable. | Researcher's Benzinga/futunn; [AVGO 10-K](https://www.sec.gov/Archives/edgar/data/1730168/000173016826000094/avgo-20261101.htm) |
| COMPETITION-15 | partially_confirmed | Like-for-like (Broadcom's full $22.3B AI revenue vs Nvidia DC including networking): **~79–80%**. Compute-only: ~79.5–80.4%. "82–84%" counts Nvidia's networking but not Broadcom's. The periods are misaligned (AMD Jul–Sep). Instinct and networking splits are assumptions. | Recomputed. | as cited |
| COMPETITION-16 | confirmed | The release is dated 24 Nov 2026. | AI servers $22,031M (+291%); backlog $132.3B after $60.2B of orders; FY27 AI guide $78.0B; DFS originations $6.5B; ISG operating margin 17.0%. | [Dell release](https://www.sec.gov/Archives/edgar/data/1571996/000157199626000050/exhibit991earnings8kq3fy27.htm); [Dell 10-Q](https://www.sec.gov/Archives/edgar/data/1571996/000157199626000054/dell-20261030.htm) |
| COMPETITION-17 | partially_confirmed | Dell closed −8.85% at $300.80 on 11 Dec (corroborated by Trefis/stockanalysis per sibling verifier; others say 8–9%). HPE fell ~3–3.9%. **No source found for an SMCI move tied to this news.** The **Jefferies 12% concerns Nscale** (Dell's largest 2027-order customer) pausing its WV project, not the ownership model. The drop was also driven by the PC outlook. | Web search (Dec 2026 coverage). | [Unusual Whales](https://unusualwhales.com/news/dell-stock-falls-nvidia-ai-server-supply-report-2026-12-11); [Seeking Alpha](https://seekingalpha.com/news/4681740-dell-falls-nearly-8-amid-nvidias-supply-shift-weakened-pc-market-outlook); [Longbridge](https://longbridge.com/en/news/308535303); [24/7 Wall St](https://247wallst.com/investing/2026/12/11/super-micro-is-down-22-in-a-month-as-dell-sinks-8-today-and-ai-server-stocks-reel-from-nvidias-testimony-and-a-taiwan-export-probe/) |
| COMPETITION-18 | confirmed | The figures are confirmed. The "thin integrator margin" reading is inference. SMCI's GAAP GM swung between 9.3% (Q1 FY26), 17.5% (Q4 FY26) and 12.7%, so a single quarter is a weak anchor. Operating cash flow was −$434M. | Release text. | [SMCI release](https://www.sec.gov/Archives/edgar/data/1375365/000137536526000026/exhibit991_20260930.htm) |
| COMPETITION-19 | confirmed | `reported`: "the cloud keeps revenue between ~$5 and ~$8 (~$3)". The rent-back is "in certain cases". Gartner (Gaurav Gupta) sized the impact at $5–7B/quarter (4.3–6% of $115.8B). That comment followed the 10 Dec testimony, not the Bloomberg terms. | My search plus `verify-transcript.md` / `verify-ownership.md`. | [GuruFocus](https://www.gurufocus.com/news/9262466/nvda-unveils-revenuesharing-model-for-overseas-vera-rubin-chips); [cryptobriefing](https://cryptobriefing.com/nvidia-revenue-sharing-cloud-providers/); [futunn](https://news.futunn.com/en/post/1007724137/stock-price-surges-nearly-12-nvidia-transforms-into-an-ai) |
| COMPETITION-20 | confirmed | Reported moves: Nebius −9.9% (10 Dec), −6.6% (11 Dec), 13.5% (globaleye24). Part of the 10 Dec fall followed Nvidia's 10-Q warning on neocloud financing delays and the Nscale pause, not only the rental model. The Chanos quote is confirmed. | Search results. | [TIKR](https://www.tikr.com/blog/nvidia-will-rent-its-own-chips-please-explain-that-neocloud-moat-to-me-again-says-jim-chanos-bad-news-for-coreweave-and-nebius); [cryptobriefing](https://cryptobriefing.com/nebius-shares-fall-nvidia-rental-model/); [globaleye24](https://globaleye24.com/news/nvidia-will-rent-not-sell-vera-rubin-systems-to-neoclouds-nebius-falls-13-5-pct-4935) |
| COMPETITION-21 | partially_confirmed | Revenue $980.8M and PP&E/intangible purchases $15,430.7M are confirmed. The filing does **not** say "partners fund capacity". It says revenue comes from strategic partnerships, "including pursuant to our asset-light model, in which we can earn revenues from a number of go-to-market and infrastructure development activities". Q3 partnership revenue was **$325.1M**, flagged as non-recurring (primary, not just dev.to). | 6-K text. | [Nebius 6-K](https://www.sec.gov/Archives/edgar/data/1513845/000110465926126238/nbis-ex99d1.htm) |
| COMPETITION-22 | partially_confirmed | The WSJ (27–28 Aug 2026) reported that Nvidia paused **some** revenue-sharing deals under the program launched 1 Jul 2026. $36B is the Q2 FY27 10-Q figure for Nvidia's AI-cloud capacity commitments (typically six years), now $32B; it is not a program "size". Nvidia reportedly said the model "is still in place and continues to evolve". Raise confidence to medium. | Sibling verifiers plus 10-Qs. | [US News/Reuters](https://money.usnews.com/investing/news/articles/2026-08-27/nvidia-pauses-revenue-sharing-deals-with-ai-cloud-companies-wsj-reports); [The Star](https://www.thestar.com.my/tech/tech-news/2026/08/28/nvidia-pauses-revenue-sharing-deals-with-ai-cloud-companies-wsj-reports); [Q2 FY27 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000075/nvda-20260726.htm) |
| COMPETITION-23 | confirmed | The China figure is by customer headquarters and includes gaming, networking and automotive; it was $2,973M in Q3 FY26. | 10-Q: H200 exit and no successor licenses; China $11,050M; DC Hopper $2.4B. CFO: "not assuming any Data Center compute revenue from China". | [10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm); [CFO](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm) |
| COMPETITION-24 | confirmed | Precise wording: "exports and reexports to, and transfers within … regardless of end-use or end-user, **unless a specified exclusion applies**". The AI Diffusion IFR was rescinded. HQ-based "Other" revenue (including these five countries) was <1% of revenue. | 10-Q risk factors. | [10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| COMPETITION-25 | unverifiable | Keep as `reported`, low–medium confidence. The data is unit-based and comes from one IDC dataset relayed by secondary sites. | No search or fetch was possible. | researcher's |
| COMPETITION-26 | partially_confirmed | The structure and the 9M FY27 payment ($2,944M) and remaining accrual ($1.0B) are verified. **But the FY26 10-K discloses total consideration of $13.0B paid at closing plus $4B (including imputed interest) within one year, ~$17B in all**, with $14.4B of goodwill and a $2.5B intangible. CNBC's $20B is a reported figure that differs from the filing. Add: the DOJ is reportedly probing the deal (`reported`). | 10-K Note 2; 10-Q cash flow and Note. | [FY26 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm); [10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| COMPETITION-27 | unverifiable | Keep, labelled as a company claim (`reported`). | blogs.microsoft.com is not reachable from this session. Sibling files rely on the same blog. | researcher's |
| COMPETITION-28 | partially_confirmed | Revenue $3.155B and DC $2,650.4M (84%) are **`verified_fact`** via the SEC 8-K exhibit, as is the Q4 guide of $3.9B ±5% and "again raising" FY28. The specific ~$22B FY28 and >$12B FY29 custom figures are not in the release and remain `reported`. | 8-K Ex. 99.1, filed 1 Dec 2026. | [Marvell 8-K Ex. 99.1](https://www.sec.gov/Archives/edgar/data/1835632/000110465926133339/tm2630963d1_ex99-1.htm) |
| COMPETITION-29 | unverifiable | Keep as `reported`, low confidence. | No search was possible. | researcher's |
| COMPETITION-30 | partially_confirmed | The inference is overstated. Google, with $265B of cash and securities and positive FCF, still moved to selling TPU systems. Amazon is selling *and* vendor-financing (Anthropic facility up to $20B). Customer demand for on-premises or sovereign control and ecosystem reach also drive the choice; capital capacity is one driver, not the sole one. | GOOG and AMZN 10-Qs. | [GOOG 10-Q](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000084/goog-20260930.htm); [AMZN 10-Q](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000040/amzn-20260930.htm) |
| COMPETITION-31 | partially_confirmed | $390B of supply commitments is verified. The "$5 price floor" is a reported, non-final term. The claim that the net effect "turns negative if extended to hyperscalers" is speculation. | 10-Q: "increasing supply commitments to $390 billion". | [10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| COMPETITION-32 | unverifiable | A forecast. Rebase 2026 to ~80% (see 15). | n/a | n/a |

## Model inputs I would adjust

| Input | Proposed | My recommendation | Reason / source |
|---|---|---|---|
| Nvidia share of AI-accelerator vendor revenue, CY2026 | 81 (74–85) | **80 (76–84)** | A like-for-like calculation (Broadcom AI including networking) gives ~79–80%. The 82–84% figure is inconsistent. |
| Nvidia share, 2030 / 2040 | 62 / 50 | Keep, but rebase the path from 80. Widen the 2030 low to 48. | The AMD–Meta 6 GW (primary 8-K) plus OpenAI 6 GW deals and Broadcom's financing capacity strengthen alternatives. |
| AMD share 2030 | 9 (5–14) | 9 (5–**16**) | AMD has two 6 GW warrant-backed deals (OpenAI and Meta) plus Anthropic (>$20B). |
| ACIE share of DC | 44 (40–50) | Keep 44 | Verified. Note that the ownership model targets only a subset (regional / non-US clouds). |
| Near-term revenue affected | $6B/qtr (5–7) | Keep | Gartner's sizing relates to the regional-cloud plan (10 Dec testimony). StoneX's ~$31B/yr is consistent. |
| Neocloud band | $3 (2–4) | Keep. Add a separate input for the share above $8 (WSJ precedent: 50%). | `reported` |
| OEM integrator margin | 12.7 (8–17) | **12.7 (9.3–17.5)**, labelled *gross* margin | The original range mixes SMCI GM with Dell ISG *operating* margin. SMCI GAAP GM has ranged 9.3–17.5% over the past year. |
| Anthropic Nvidia share | 38 (24–38) | **38 (19–38)** | 424B4: 38.1%. Excluding SpaceXAI and the terminable Lambda $34.9B: 19.2%. |
| Anthropic TPU share | 42 (42–53) | **42 (42–55)** | 424B4: 42.4%. Ex-SpaceXAI: 51.8%. Ex-SpaceXAI and Lambda: 55.3%. |
| Largest direct customer | 14 (11–22) | Keep | Verified. |
| Huawei China share | 28 (28–50) | Keep; label low quality | IDC (`reported`); Bernstein forecast. |
| Broadcom RVG level | 72.5 (72.5–85) | **Split into two verified inputs:** 72.5% (cap $43B; peak ~$40B in Q2 FY28) and 85% (cap $29B; peak ~$28B in Q3 FY27) | Broadcom FY26 10-K. |
| Google TPU repurchase | 6.6 | Keep | Verified. |
| Google credit backstop | 48.0 | Keep 48.0 executed. **Add $75.7B total** including $27.7B of future backstops. | Alphabet 10-Q. |
| New: Anthropic compute commitments (424B4) | — | Google ≥121.3; Microsoft 47.2–49.2; Amazon ≥110; SpaceXAI ≤120.5; Nscale ≤44.6; Lambda 41.3 (34.9 terminable); Broadcom leases 161.2; AMD >20 (not fixed) | 424B4. |
| New: Groq consideration | — | ~$17B ($13.0B + $4B) | FY26 10-K. |

## Material facts the researcher missed

1. **Anthropic 424B4, 18 Nov 2026** ([link](https://www.sec.gov/Archives/edgar/data/2130357/000162828026074944/anthropicpbc-424b4.htm)):
   - IPO at $83, ticker ANT.
   - Google ≥$121.3B; Microsoft $47.2–49.2B.
   - Lambda's $34.9B agreement is now terminable.
   - The 2028–31 additional TPU compute may be delivered via direct purchase from Google *with five-year financing*, or by lease from third-party TPU providers.
2. **Groq total consideration** of ~$17B ($13.0B at close plus $4B within a year), with $14.4B of goodwill ([FY26 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm)).
3. **Nvidia–Poolside non-exclusive license plus hires (Aug 2026)**: $6.6B total consideration, $4.0B payable through Nov 2027, $5.3B of goodwill ([Q3 FY27 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm)). This is a second Groq-style acquihire.
4. **Broadcom FY26 10-K financing stack**: 85% RVG (cap $29B); 72.5% RVG (cap $43B); $5.5B swap guarantees; $1.5B SPE loan; up to $42B lessee convertible notes; **$15.7B secured DDTL to a customer**; top five end customers ~50% of revenue ([10-K](https://www.sec.gov/Archives/edgar/data/1730168/000173016826000094/avgo-20261101.htm)).
5. **Alphabet**: $75.7B of total data-center backstop obligations; $22.8B of financial guarantees; a **$20.0B contingent future-funding commitment to a private company** (equity derivative notional $21.1B, through 2030) ([10-Q](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000084/goog-20260930.htm)).
6. **Amazon** ([10-Q](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000040/amzn-20260930.htm)):
   - Anthropic financing facility of up to $20B (now $15B) that becomes drawable as compute-delivery milestones are reached;
   - OpenAI–AWS expansion of $100B over 8 years and Anthropic expansion of >$100B over 10 years, both involving "performance of AWS chips";
   - AWS backlog $578B (primary).
7. **AMD–Meta 6 GW agreement and 160M-share warrant (24 Feb 2026)** in a primary 8-K ([link](https://www.sec.gov/Archives/edgar/data/2488/000000248826000045/pressreleasedatedfebruary2.htm)). This supersedes the BISI "~$60B" report.
8. **AMD warrant status**: no shares had vested at 26 Sep 2026; $4.5B of unrecognised grant-date fair value will become future revenue reductions ([AMD 10-Q](https://www.sec.gov/Archives/edgar/data/2488/000000248826000191/amd-20260926.htm)).
9. **Confounders for the 11 Dec stock moves**:
   - Dell's CFO guided PC units −12–15% ([Seeking Alpha](https://seekingalpha.com/news/4681740-dell-falls-nearly-8-amid-nvidias-supply-shift-weakened-pc-market-outlook)).
   - Nscale paused its WV project; per Jefferies via Reuters relays, Nscale is Dell's largest 2027-order customer ([Longbridge](https://longbridge.com/en/news/308535303)).
   - Nvidia's general counsel told Congress it had "blocked several Super Micro opportunities", and there is a Taiwan export probe ([24/7 Wall St](https://247wallst.com/investing/2026/12/08/super-micro-stock-slides-after-nvidia-reveals-it-blocked-deals/)).
10. **Broadcom reportedly will not pursue standalone neocloud deals** unless its top-5 chip customers stand behind the demand (`reported`, [Stocktwits](https://stocktwits.com/news-articles/markets/equity/crwv-nbis-iren-in-focus-broadcom-says-it-won-t-pursue-standalone-neocloud-deals-unless-top-5-chip-customers-are-behind-demand/cN5FxuNR9UY)).
11. **Marvell–Lumentum all-stock acquisition** (agreed 1 Nov 2026; targeted close by end of CY2027) ([8-K Ex. 99.1](https://www.sec.gov/Archives/edgar/data/1835632/000110465926133339/tm2630963d1_ex99-1.htm)).
12. **Nvidia HQ-based "Other" revenue**, which includes Brazil, Indonesia, Malaysia, Singapore and Thailand, was <1% of revenue. Direct revenue exposure to the new BIS licensing countries is therefore small on an HQ basis ([10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm)).
