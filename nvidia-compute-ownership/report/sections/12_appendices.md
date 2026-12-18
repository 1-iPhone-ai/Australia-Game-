## Appendices

### Appendix A. Claim-verification ledger (summary)

Nine research workstreams produced **293 material claims**. Each was checked by an independent verifier who re-read primary documents (mainly SEC EDGAR filings) and tried to refute it. The full ledger, with the corrected wording and the verifier's evidence for every claim, is `data/claim_verification_ledger.csv`. Verifiers also logged **108 material facts the researchers had missed** (`data/verifier_added_facts.csv`); the most important are used in the body of the report.

| Workstream | Claims | Confirmed | Partially confirmed | Unverifiable | Final: Verified | Reported | Inference | Speculative |
|---|---|---|---|---|---|---|---|---|
| Transcript claims | 30 | 11 | 14 | 5 | 13 | 12 | 5 | 0 |
| Business model evolution | 35 | 22 | 12 | 1 | 24 | 7 | 3 | 1 |
| Infrastructure ownership | 34 | 18 | 14 | 2 | 18 | 13 | 3 | 0 |
| AI infrastructure financing | 33 | 15 | 12 | 6 | 17 | 13 | 3 | 0 |
| Value capture | 32 | 9 | 16 | 7 | 8 | 16 | 7 | 1 |
| Historical financials | 30 | 25 | 5 | 0 | 26 | 1 | 3 | 0 |
| Competitive intelligence | 32 | 15 | 11 | 6 | 17 | 10 | 4 | 1 |
| Long-term forecasting | 33 | 19 | 12 | 2 | 20 | 6 | 5 | 2 |
| Ownership economics | 34 | 22 | 11 | 1 | 17 | 6 | 10 | 1 |
| **Total** | **293** | **156** | **107** | **30** | **160** | **84** | **43** | **6** |

No claim was refuted outright. **18 claims the researchers labelled as verified fact were downgraded** (mostly to *reported*), usually because the only source was press or an aggregator rather than a primary document. 'Partially confirmed' means the core fact held but a figure, date, scope or framing needed correction; the corrected wording is in the ledger. 'Unverifiable' claims are used in this report only with the label [Reported] and an explicit caveat.

**Limits of verification.** Verifiers could read SEC EDGAR directly, but many news and data hosts were not reachable from the research environment and the shared web-search budget ran out during verification. Several press-only items (market moves, analyst estimates, hearing quotes) therefore remain *reported* rather than confirmed. Nothing in the paywalled Bloomberg report of 17 December 2026 could be read in the original; its terms are known from secondary summaries.

#### Selected corrections that change the analysis

| Claim ID | Original claim (abridged) | Corrected finding (abridged) | Final label |
|---|---|---|---|
| TRANSCRIPT-06 | Waterfall sensitivity (assuming a 50/50 split above $8): at $8.60/hr Nvidia gets $5.30 and the cloud $3.30. A 33% rent drop cuts Nvidia's take about 6% and the cloud's about 77%. Nvidia holds the senior, low-volatility claim; the… | Arithmetic is correct: $8.60 gives NV $5.30 and cloud $3.30; a one-third drop to $5.73 gives NV -5.7% and cloud -77.8%. But Nvidia is senior on price only, not on volume. The waterfall applies per rented hour, so lower utilisation cuts Nvidia proportionally unless undisclosed… | Inference |
| TRANSCRIPT-07 | At the $5 floor, Nvidia grosses $32.9k-$43.8k per GPU-year at 75-100% utilisation, about $3.15M/yr per 72-GPU rack. Against reported rack prices of $5-8M, gross payback is about 1.9-3.0 years at 85% utilisation. | The arithmetic is correct: $43.8k / $37.2k / $32.9k per GPU-year; $3.15M per rack at 100%; 1.87-2.98 years at 85% on $5-8M racks. Three caveats apply. (1) The rack price is an unsourced secondary figure. (2) If a GPU-hour counts Rubin dies (144 per NVL144 rack), payback halves… | Inference |
| TRANSCRIPT-11 | Bloomberg (16 Dec 2026) reported Anthropic in early talks with Goldman Sachs, Apollo and Blackstone as arrangers of about $17B of debt to buy Nvidia chips. It would be the first deal from Nvidia's $500B financing-platform MOUs. | Bloomberg (16 Dec) reported Anthropic in early talks for ~$17B of chip financing. The headline names Goldman and Apollo; Blackstone's role was not re-checked. Anthropic, PBC has filed no 8-K on it (last 8-K 25 Nov 2026). | Reported |
| BIZMODEL-07 | No updated official software/services run-rate was found for 2025-2026; the FY2026 10-K still warns Nvidia may fail to sell any meaningful standalone software or services | The FY26 10-K risk factor is verified verbatim. 'No updated run-rate found' is an absence-of-evidence statement and should be labelled inference. | Inference |
| BIZMODEL-09 | NVIDIA AI Enterprise list price is $4,500 per GPU per year (1-year subscription), or $1 per GPU-hour in cloud marketplaces plus instance cost | The AI Enterprise list price was $4,500/GPU/yr (1-year subscription) or $1/GPU-hr in cloud marketplaces as of 2024–25. That it is still current in Dec 2026 is unverified. | Verified |
| BIZMODEL-16 | Nvidia agreed about $1.5B of GPU-server leasebacks from Lambda (reported $1.3B 4-year lease of 10,000 servers plus $200M for 8,000 more) | Nvidia reportedly agreed ~$1.5B of leasebacks from Lambda: a $1.3B four-year lease of ~10,000 GPUs plus $200M for ~8,000 lower-end GPUs (The Information). The units are GPUs, not servers. | Reported |
| OWNERSHIP-02 | Bloomberg (17 Dec 2026) reported preliminary rental terms: Nvidia takes roughly the first $5 per GPU-hour, the cloud keeps $5–8, revenue above $8 is shared; multi-year commitments on Vera Rubin 200; Nvidia may rent idle capacity… | Bloomberg (17 Dec 2026, anonymous sources, preliminary; Nvidia declined to comment) reported: Nvidia takes roughly the first $5 per GPU-hour; the cloud keeps revenue up to about $8; revenue above $8 is shared; the terms are tied to multi-year VR200 commitments; Nvidia may rent… | Reported |
| OWNERSHIP-07 | Nvidia's maximum gross guarantee exposure is $118.0B: $3.5B land/power/shell for neoclouds, $105.0B SB Energy credit support for the OpenAI tenant, and $9.5B power and systems guarantees. These are accounted for as credit… | Confirmed: maximum gross exposure of $118.0B ($3.5B LPS + $105.0B SB Energy + $9.5B power and systems), classified as credit derivatives, with a credit-derivative asset of $450M and no payments to date. Correction: the $216M Q3 and $250M nine-month net losses relate to Nvidia's… | Verified |
| OWNERSHIP-11 | Nvidia reportedly leases back ~18,000 GPUs from Lambda for ~$1.5B over ~4 years ($1.3B for 10k, $200M for 8k). Lambda funded it in Aug 2026 with a ~$917M/$926M term loan. | The ~$1.5B / ~18k GPU leaseback is reported by The Information; no filing exists. The claim that Lambda's Aug 2026 ~$917M / $926M loan funded this leaseback is not established. Sources describe that loan as funding 'an Nvidia GPU purchase contract', and Lambda's 2026 financings… | Reported |
| FINANCING-05 | Financing-like exposure (equity investments + commitments + guarantees + neocloud buy-backs) totals about $284B, about 1.07x shareholders' equity of $266.7B | The arithmetic holds: $114B + $20B + $118B + $32B = $284B, which is 1.07x equity of $266.7B. As an 'exposure' measure it is misleading, because it mixes funded assets ($114B) with gross contingent caps. Contingent and unfunded items alone come to about $170B gross (0.64x… | Inference |
| FINANCING-11 | The OpenAI 'up to $100B' letter of intent (Sep 2025) never became definitive. Nvidia invested $30B in OpenAI's Feb 2026 round ($110B round, $730B pre-money), and Huang called $100B 'probably not in the cards'. | The FY26 10-K says Nvidia was 'finalizing an investment and partnership agreement with OpenAI… no assurance'. The 'letter of intent' wording is in the Q3 FY26 10-Q. The $30B investment in the Feb 2026 round and Huang's 'probably not in the cards' remark are press-reported and… | Reported |
| FINANCING-14 | In Nov 2026 one Nvidia non-marketable stake showed an estimated $12.7B unrealized gain based on an observable transaction. CNBC's source identifies it as Anthropic. | The $12.7B unrealized gain is verified_fact from the 10-Q. That the stake is Anthropic rests on a single source (CNBC, citing a person familiar). | Reported |
| VALUECAPTURE-02 | Nvidia guided Q4 FY27 revenue of $130B ±3% and gross margin of 71-72%; it attributes the sequential GM decline to the initial Rubin ramp | Q4 FY27 (a 14-week quarter) is guided to $130.0B ±3% revenue and 71.0-72.0% GAAP/non-GAAP gross margin. Nvidia attributes the slight Q3-vs-Q2 margin dip (75.0% to 74.8%) to the initial Rubin ramp. The CFO commentary gives no driver for the Q4 guide. | Verified |
| VALUECAPTURE-08 | SemiAnalysis H100 1-year contract index rose from $1.70/hr (Oct 2025) to $2.35/hr (Mar 2026), and to about $2.80 by Oct 2026 | The $1.70 to $2.35 move (Oct 2025 to Mar 2026) is SemiAnalysis index data relayed by at least two outlets. The ~$2.80 for Oct 2026 comes from one secondary source. | Reported |
| VALUECAPTURE-13 | Morgan Stanley estimates a VR200 NVL72 rack at $7,803,148 (what CSPs pay), with a Rubin GPU at about $55,000, a Vera CPU at $5,000, and memory about $2.0M (+435% vs GB300); other estimates run up to $8.8M (DigiTimes) and $9.1M… | Analyst estimates, not facts: Morgan Stanley: about $7.8M per VR200 NVL72. Up to $8.8M (DigiTimes) and $9.1M (Bernstein). Per-GPU estimates of $50-55k. Memory up 435-485% versus GB300; sources conflict. | Reported |
| HISTORY-13 | Nvidia has $32B of 'neocloud cloud service agreements'. Neoclouds buy Nvidia infrastructure and Nvidia commits to rent capacity back. The neoclouds can resell that capacity to third parties, and Nvidia 'will participate in a… | $32B maximum neocloud cloud service commitments (typically ~6 years). Neoclouds buy Nvidia infrastructure; Nvidia commits to buy capacity, which the neoclouds can instead sell to third parties. Nvidia has agreed to purchase capacity the neoclouds fail to sell, and may share… | Verified |
| HISTORY-16 | Under the $9.5B power and systems guarantees, Nvidia may assume the underlying lease, electric service agreement, or GPU systems leased to a third party if a guarantee is triggered. Nvidia can therefore come to own GPU fleets on… | The $9.5B covers two VIEs, one power and one GPU-systems lessor; the GPU-systems share is not disclosed. On a trigger Nvidia 'may assume the underlying lease, electric service agreement, or GPU systems'. That Nvidia could end up owning GPU fleets is an inference. Its recovery… | Verified |
| HISTORY-20 | Supply and purchase commitments rose from about $0.5B (FY2015) to $16.1B (FY2024), $30.8B (FY2025), $95.2B (FY2026), $119B (Q1 FY27), $279B (Q2 FY27) and $390B (Q3 FY27), the latter mainly multi-year memory procurement. | Supply and purchase commitments: ~$0.5B (FY15: $456M inventory + $51M capital obligations), $16.1B (FY24), $30.8B (FY25), $95.2B (FY26), $119B (Q1 FY27), $279B (Q2) and $390B (Q3). The 10-Q describes the $390B total as 'primarily memory and manufacturing facilities'; the CFO… | Verified |
| COMPETITION-08 | Anthropic's S-1 discloses compute commitments of ≥$114.5B to Google, $161.2B of Broadcom TPU equipment leases, ≥$110B to Amazon, ≥$44.9B to Microsoft, up to $120.5B to SpaceXAI (cancellable on 90 days' notice from early 2027),… | The S-1 figures are superseded by the 424B4 (18 Nov 2026): Google >=$121.3B (not $114.5B); Microsoft >=$47.2B and up to $49.2B through Jun 2033 (not $44.9B). Amazon >=$110B, SpaceXAI up to $120.5B, Nscale up to $44.6B, Lambda $41.3B (the $34.9B Aug agreement is now terminable by… | Verified |
| COMPETITION-09 | By my chip attribution of Anthropic's disclosed commitments, about 42% are TPU, 38% Nvidia, 17% Trainium/AWS and 3% AMD. Excluding the cancellable SpaceXAI contract, Nvidia's share is about 24%. | On 424B4 figures: TPU 42.4%, Nvidia 38.1%, AWS 16.5%, AMD 3.0%. Ex-SpaceXAI Nvidia 24.4%; excluding SpaceXAI and the terminable $34.9B Lambda agreement, Nvidia is ~19%. Assigning all of AWS to Trainium and all of Azure to Nvidia are assumptions. | Inference |
| COMPETITION-11 | AMD has issued warrants to OpenAI and Meta for up to a combined 320M shares, booked as reductions of revenue (non-cash impact of $1,179M in 9M 2026). The OpenAI warrant covers 160M shares at $0.01, tied to a 6 GW deployment. | AMD issued two warrants for up to 160M shares each at $0.01: OpenAI (Oct 2025, 6 GW) and Meta (24 Feb 2026, 6 GW). The 10-Q does not name the holders; AMD's 8-Ks do. The $1,179M 'non-cash impact of warrants issued to customers, net' is mostly a fair-value remeasurement loss in… | Verified |
| LONGTERM-05 | Nvidia projects AI infrastructure spend of $3-4T by 2030 (Kress, Q2 FY26 call, Aug 2025) and reaffirmed it in Sep 2026 at the Goldman conference; it has not raised the figure since | Nvidia projects $3-4T of annual AI infrastructure spend by end of decade (Kress, Aug 2025) and reaffirmed it at Goldman Communacopia on 10 Sep 2026. 'Not raised since' cannot be proven; no raise was found through Dec 2026. Scope (IT vs total build incl. power) is unclear. | Verified |
| LONGTERM-08 | 2026 capex guidance: Amazon about $220B, Alphabet $195-205B, Meta $135-145B, Microsoft about $170B for FY2027 (Jul 2026-Jun 2027). The sum is about $720-745B. All four signalled higher 2027 spend without giving numbers | Amazon ~$220B (raised in July; reaffirmed in the Q3 8-K, primary). Meta $135-145B incl. finance-lease principal (Q3 8-K, primary). Alphabet $195-205B (reported). Microsoft ~$170B for FY2027 (Jul-Jun) incl. finance leases, cut from ~$175B partly via an accounting change; some… | Reported |
| LONGTERM-09 | Goldman Sachs (Sep 2026) projects hyperscaler capex of about $1.2T in 2027 and $1.4T in 2028, and total AI capex rising from $765B in 2026 to $1.64T in 2031 ($7.6T cumulative 2026-2031) | Goldman's ~24 Sep 2026 outlook puts hyperscaler capex at ~$1.2T (2027) and ~$1.4T (2028). It covers FIVE hyperscalers including Oracle, and some coverage calls ~$1.1T the base case. The $765B->$1.64T (2031) / $7.6T cumulative series is unverified and does not arithmetically… | Reported |
| OWNERSHIPECON-01 | BLS US nonfarm business labor share fell to 52.8% in Q2 2026, the lowest since the series began in 1947; corporate margins at a record 14.9% of GDP (EY-Parthenon) | The BLS nonfarm-business labor share was first reported at 52.8% for Q2 2026 (3 Sep 2026 release), then the lowest since 1947. Later revisions superseded it: the preliminary Q3 figure of 53.0% was itself called a record, which implies Q2 was revised above 53.0%. The current… | Verified |
| OWNERSHIPECON-03 | ILO global labour income share fell from 53.0% (2014) to 52.4% (2024); labour income would have been US$2.4T higher in 2024 at the 2004 share; technology/automation named a key driver | The claim mixes two ILO vintages. The Sep 2024 update gives a 1.6 pp decline over 2004-24 and US$2.4T of labour income forgone in 2024. The May 2025 release gives 53.0% (2014) to 52.4% (2024); ILOSTAT later gives 53.0% (2015) to 52.6% (2025). The ILO said the trend 'could be… | Verified |
| OWNERSHIPECON-04 | Goldman Sachs attributes ~40% of the 7.5pp labor-share decline since the 1990s to three factors and expects AI to extend it; JPMorgan's Feroli reportedly sees the BLS measure possibly below 50% by end of decade | Goldman (Duggirala, 15 Sep 2026) finds the labor share fell about 7.5 pp since the 1990s. About 40% of that fall reflects measurement quirks (depreciation in the gross-value-added denominator, taxes, equity compensation, pass-through firms), not a real shift of income to… | Reported |

### Appendix B. Source registry (summary)

The registry (`data/source_registry.csv`) lists **695 distinct URLs** cited across the research and verification notes, classified by tier:

| Source tier | URLs |
|---|---|
| secondary (aggregator, trade press, blog) | 472 |
| primary (filing, company, government) | 152 |
| tier-1 press | 56 |
| academic | 15 |

Primary documents carry the analysis: Nvidia's 10-K and 10-Q filings and 8-Ks, other companies' filings (Oracle, CoreWeave, Broadcom, Alphabet, Amazon, AMD, Micron, Anthropic's S-1 and 424B4), Nvidia's own releases and blog posts, and U.S. government documents (BIS rules, congressional testimony). Secondary sources are used for market reaction, reported deal terms and analyst estimates, and are labelled [Reported].

Most-cited domains: sec.gov (122); finance.yahoo.com (31); cnbc.com (20); tomshardware.com (19); fourweekmba.com (15); cryptobriefing.com (13); nber.org (10); bloomberg.com (10); fortune.com (10); 247wallst.com (9); benzinga.com (9); techcrunch.com (9); blogs.nvidia.com (8); nvidianews.nvidia.com (8); thenextweb.com (8).

Most-cited primary filings (40 of the 116 EDGAR documents cited; full list in the registry):

| Filer | Document | Times cited |
|---|---|---|
| Nvidia | [nvda-20261025.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) | 84 |
| Nvidia | [q3fy27cfocommentary.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm) | 45 |
| Nvidia | [nvda-20260125.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm) | 43 |
| Nvidia | [q3fy27pr.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm) | 25 |
| Nvidia | [nvda-20260726.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000075/nvda-20260726.htm) | 23 |
| Nvidia | [nvda-20260817.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000069/nvda-20260817.htm) | 16 |
| Nvidia | [nvda-20251026.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581025000230/nvda-20251026.htm) | 15 |
| Anthropic | [anthropicpbc-sx1.htm](https://www.sec.gov/Archives/edgar/data/2130357/000162828026067168/anthropicpbc-sx1.htm) | 13 |
| Amazon | [amzn-20251231.htm](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000004/amzn-20251231.htm) | 11 |
| CoreWeave | [crwv-20260930.htm](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000465/crwv-20260930.htm) | 11 |
| Amazon | [amzn-20260930xex991.htm](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000038/amzn-20260930xex991.htm) | 10 |
| Nvidia | [nvda-20260426.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000052/nvda-20260426.htm) | 10 |
| Nvidia | [nvda-20250126.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581025000023/nvda-20250126.htm) | 10 |
| Nvidia | [nvda-20230129.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581023000017/nvda-20230129.htm) | 10 |
| Alphabet | [goog-20260930.htm](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000084/goog-20260930.htm) | 8 |
| Nvidia | [nvda-2016x10k.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581016000205/nvda-2016x10k.htm) | 8 |
| Nvidia | [nvda-20240128.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581024000029/nvda-20240128.htm) | 8 |
| Oracle | [orcl-ex99_1.htm](https://www.sec.gov/Archives/edgar/data/1341439/000119312526495937/orcl-ex99_1.htm) | 8 |
| Anthropic | [anthropicpbc-424b4.htm](https://www.sec.gov/Archives/edgar/data/2130357/000162828026074944/anthropicpbc-424b4.htm) | 7 |
| Lucent | [a31752.txt](https://www.sec.gov/Archives/edgar/data/1006240/000095011701501896/a31752.txt) | 7 |
| Nvidia | [nvda2027q2ex101.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000075/nvda2027q2ex101.htm) | 7 |
| Nvidia | [nvda-20210131.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581021000010/nvda-20210131.htm) | 7 |
| Broadcom | [avgo-20261101.htm](https://www.sec.gov/Archives/edgar/data/1730168/000173016826000094/avgo-20261101.htm) | 6 |
| Nebius | [tm2629571d1_ex99-2.htm](https://www.sec.gov/Archives/edgar/data/1513845/000110465926126008/tm2629571d1_ex99-2.htm) | 6 |
| Nvidia | [d48176d8k.htm](https://www.sec.gov/Archives/edgar/data/1045810/000119312526275783/d48176d8k.htm) | 6 |
| Nvidia | [nvda-20261207.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000100/nvda-20261207.htm) | 6 |
| Alphabet | [googexhibit991q32026.htm](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000080/googexhibit991q32026.htm) | 5 |
| Broadcom | [avgo-11012026x8kxex99.htm](https://www.sec.gov/Archives/edgar/data/1730168/000173016826000089/avgo-11012026x8kxex99.htm) | 5 |
| CoreWeave | [ex991ddtl45.htm](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000496/ex991ddtl45.htm) | 5 |
| CoreWeave | [coreweave3q26earningspress.htm](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000461/coreweave3q26earningspress.htm) | 5 |
| Microsoft | [msft-20260630.htm](https://www.sec.gov/Archives/edgar/data/789019/000119312526323660/msft-20260630.htm) | 5 |
| Nvidia | [nvda-20260902.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000078/nvda-20260902.htm) | 5 |
| Nvidia | [nvda-2015x10k.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581015000036/nvda-2015x10k.htm) | 5 |
| Nvidia | [sbeoainvidia-portsrelease.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000069/sbeoainvidia-portsrelease.htm) | 5 |
| Nvidia | [nvda-20250427.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581025000116/nvda-20250427.htm) | 5 |
| AMD | [q32026991.htm](https://www.sec.gov/Archives/edgar/data/2488/000000248826000188/q32026991.htm) | 4 |
| Air Lease | [al-20251231.htm](https://www.sec.gov/Archives/edgar/data/1487712/000162828026007707/al-20251231.htm) | 4 |
| Alphabet | [goog-20251231.htm](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000018/goog-20251231.htm) | 4 |
| Amazon | [amzn-20260930.htm](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000040/amzn-20260930.htm) | 4 |
| EDGAR filer CIK 1571996 | [exhibit991earnings8kq3fy27.htm](https://www.sec.gov/Archives/edgar/data/1571996/000157199626000050/exhibit991earnings8kq3fy27.htm) | 4 |

### Appendix C. Model specification

The full specification is `models/MODEL_SPEC.md`; the code is in `models/`. Summary:

- **Unit model** (`unit_economics.py`): one Vera Rubin GPU package; Nvidia content $75,000 at 72% gross margin ($21,000 cost), $45,000 of non-Nvidia server content, $120,000 all-in. Five business models: M1 sale; M2 sale plus software ($405/yr revenue); M3 Nvidia owns and operates; M4 Nvidia owns and a host cloud operates under the reported revenue-share waterfall; M4c the same with Nvidia's take capped so the host covers its costs plus $0.50/hr. Annual periods, mid-year discounting, survival-adjusted cash flows, residual at end of life. Ownership is compared with selling on an opportunity-cost basis: owning forgoes the $75,000 sale and requires buying the $45,000 of other content.
- **Market-consistent base**: $8.00/GPU-hr falling 18% a year, 85% billable, 5-year life, 5% residual, 12% discount. At these inputs an outside buyer paying $120,000 earns about 13%, so the hardware is priced at its rental value. The **favourable case** ($8.50, −15%, 10% residual, 9% discount, low frictions) reproduces the headline arithmetic implicit in market commentary.
- **Sensitivity** (`sensitivity.py`): tornado, grids, breakevens, discount-rate curve, stress tests, funding-cost comparison, and a 20,000-draw Monte Carlo with correlated inputs.
- **Company scenarios** (`scenarios.py`, `scenario_inputs.json`): cohort model of retained fleets 2027–2040 against a sell-only counterfactual, with displacement, channel defection, impairments, working capital and terminal value reported separately.
- **Verification**: v1 of both models was recalculated independently and attacked by two red teams; v2 incorporates their corrections, and v2 was itself recalculated independently from the written specification (`work/calc-verify-v2.md`).

### Appendix D. Data dictionary

All files are in `data/`.

| File | Contents | Evidence status |
|---|---|---|
| `nvidia_annual_FY2015_FY2026.csv` | Nvidia annual financials from 10-K filings, FY2015–FY2026 ($M). Cash includes marketable equity; Nvidia's own liquidity metric excludes it. | Verified (SEC EDGAR) |
| `nvidia_quarterly_FY2025Q1_FY2027Q3.csv` | Nvidia quarterly financials, FY2025 Q1–FY2027 Q3 ($M), with guidance where given. | Verified (SEC EDGAR) |
| `claim_verification_ledger.csv` | Every material research claim with the researcher's label, the independent verifier's verdict, final label, corrected wording and evidence. | Ledger |
| `verifier_added_facts.csv` | Material facts the verifiers found that the researchers missed. | Ledger |
| `verifier_assessments.json` | Each verifier's overall assessment of its workstream. | Ledger |
| `source_registry.csv` | Every URL cited in the research and verification notes, with domain, source tier, where it was cited and context. | Registry |
| `unit_economics_results.json` | Per-GPU results: parameters, NPVs by model and case, breakevens, Monte Carlo summaries, cumulative cash paths. | Estimate |
| `sensitivity_tornado_M4_vs_sale.csv / _M3_` | One-at-a-time sensitivities of incremental NPV (owning vs selling). | Estimate |
| `sensitivity_grid_util_x_decline_M4_{base,favourable}.csv` | Incremental NPV over utilization × annual price decline. | Estimate |
| `breakeven_rate_by_life_util_M4.csv` | Year-1 GPU-hour price at which owning equals selling, by life and utilization. | Estimate |
| `sensitivity_discount_rate.csv` | Incremental NPV by discount rate, base and favourable inputs. | Estimate |
| `sensitivity_stress_cases.csv` | Named stress tests from the red-team reviews. | Estimate |
| `funding_cost_comparison.csv` | NPV of the same owner economics at different costs of capital. | Estimate |
| `waterfall_split.csv` | Split of each GPU-hour between Nvidia and the host cloud by market price (reported and incentive-compatible terms). | Estimate |
| `monte_carlo_percentiles.json` | 201 quantiles of the incremental-NPV distribution for each Monte Carlo variant. | Estimate |
| `forecast_{conservative,base,accelerated,overreach_stress}.csv` | Company scenarios 2027–2040 with ownership ($B; calendar years ≈ FY−1). | Speculative |
| `forecast_*_sell_only.csv` | The same scenarios with nothing retained (counterfactual). | Speculative |
| `scenario_value_summary.json` | Value deltas (explicit period and terminal, 9% and 12%), FCF crossovers, 2040 metrics by scenario. | Speculative |
| `scenario_value_overlays.csv` | Base-scenario sensitivity of the value delta to unit model, displacement, defection and unit terms. | Speculative |

### Appendix E. Reproducing the analysis

From the project root, with Python 3, pandas, numpy and matplotlib:

```bash
cd models && python3 sensitivity.py && python3 scenarios.py && python3 make_charts.py
```

This regenerates every model output in `data/` and every figure in `charts/`. The PDF is built from the Markdown with pandoc and headless Chromium (`build/make_pdf.cjs`).

### Appendix F. Glossary

- **GPU-hour.** One graphics processor rented for one hour; the unit in which AI compute is priced.
- **Revenue-share waterfall.** An ordered split of rental revenue: Nvidia's senior tranche is paid first (reportedly the first ~$5 per GPU-hour), the host cloud's next (to ~$8), and revenue above that is shared.
- **Host cloud.** The regional cloud provider that houses, powers, operates and sells capacity on Nvidia-owned systems.
- **NPV.** Net present value: future cash flows discounted to today at a rate reflecting their risk, minus the upfront outlay.
- **Incremental NPV.** NPV of owning minus NPV of selling the same GPU. Positive means owning creates more value.
- **IRR.** Internal rate of return: the discount rate at which an investment's NPV is zero.
- **Opportunity-cost basis.** Measuring ownership against what Nvidia gives up — the $75,000 sale — rather than its $21,000 manufacturing cost.
- **ROIC.** Return on invested capital: after-tax operating profit divided by the capital tied up in the business.
- **Residual value.** What the hardware is worth at the end of its economic life.
- **Displacement.** The share of retained (owned) GPUs that Nvidia could otherwise have sold. At 100% every owned GPU replaces a sale; at 0% ownership reaches buyers who could not buy.
- **Channel defection.** Sales lost because customers who compete with Nvidia's owned capacity shift purchases to rival chips.
- **Market-consistent.** Calibrated so that an outside buyer of the hardware earns roughly its cost of capital — i.e. the sale price already reflects the asset's rental value.
- **Residual value guaranty (RVG).** A promise to cover a shortfall if an asset's value at a future date falls below an agreed level.
- **J-curve.** The pattern in which an owner's cash flow falls while it builds a fleet (capex up front) and recovers as rents accumulate.
