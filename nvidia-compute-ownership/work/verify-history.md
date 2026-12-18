# Verification report: workstream "Historical financial dataset (SEC filings)"

*Adversarial re-check prepared 2026-12-18. I re-downloaded every cited primary document from www.sec.gov/Archives myself, converted it to text and re-read the relevant passages. Documents checked: the FY2015, FY2016, FY2019, FY2020, FY2021, FY2023, FY2024, FY2025 and FY2026 10-Ks; the Q1, Q2 and Q3 FY27 10-Qs; the Q1 FY26 and Q3 FY27 releases; the Q4 FY26 and Q3 FY27 CFO commentaries; the 8-Ks of 2026-06-18, 08-17, 11-12, 11-23 and 12-09; and the NT 10-Q of 2026-12-04. Secondary news was checked with web search. WebFetch could not resolve khaleejtimes.com or chipdispatch.com, so I could not open those articles.*

**Bottom line**

- The SEC-derived numbers are accurate. I found no misread figure, unit error or fiscal-year misalignment among the 30 claims. Every spot-checked value matched the filing.
- Four claims need correction or qualification:
  - **HISTORY-27:** the capital-need logic is mis-specified.
  - **HISTORY-25:** stale. The $5/GPU-hour terms were reported by Bloomberg on Dec 17.
  - **HISTORY-13:** omits material contingencies and the buy-back obligation.
  - **HISTORY-20:** the memory attribution is slightly off.
- The researcher missed two material items in the filing record:
  - The **NT 10-Q of 2026-12-04**: material weaknesses, FY2026 10-K ICFR (internal control over financial reporting) conclusions withdrawn, and a review of Taiwan controlled-product shipments.
  - The **new BIS export controls effective 2026-11-19**: license requirements for Malaysia, Singapore, Thailand, Indonesia and Brazil, plus remote-access controls on overseas data centers. These bear directly on the "own the servers overseas" thesis.

## 1. Verdict table

| id | verdict | corrected claim (if any) | evidence | sources |
|---|---|---|---|---|
| HISTORY-01 | confirmed | none | FY2015 10-K revenue $4,681,507K; FY2026 10-K $215,938M; FY2021 $16,675M. Recomputed CAGR 41.67% (11y) and 66.9% (5y). | [FY15 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581015000036/nvda-2015x10k.htm), [FY26 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm) |
| HISTORY-02 | confirmed | none | The FY2016 10-K market-platform table shows Datacenter FY2015 = $317M (FY2016 $339M). FY2026 DC = $193,737M. Shares 6.8% / 89.7% / 92.9% (107,610/115,844). CAGR 79.2%. | [FY16 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581016000205/nvda-2016x10k.htm), [Q3 FY27 PR](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm) |
| HISTORY-03 | confirmed | none | PR income statement: 115,844 / GM 74.8% / op inc 77,520 / NI 65,287 / diluted EPS $2.70. DC $107.6B +110%. Note that non-GAAP NI ($64,870M) is *below* GAAP because of $1.8B of equity gains. | [Q3 FY27 PR](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm) |
| HISTORY-04 | confirmed | none | The outlook text matches verbatim: "includes an additional week"; $130.0B ±3%; no China DC compute; GM 71.0-72.0%; opex ~$11.0B / $10.7B; FY tax 16-18%. | [Q3 FY27 PR](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm) |
| HISTORY-05 | confirmed (inference) | Add caveat: FY2027 is a 53-week year. Roughly 1/14 of Q4 (~$9B, ~4 pts of growth) comes from the extra week. Like-for-like growth is about +92%, not +96%. | 293,681 + 130,000 = 423,681 (range 419,781-427,581); +96.2% y/y. | [Q3 FY27 PR](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm) |
| HISTORY-06 | confirmed | none | 55.5% (FY15 10-K), 62.3% (FY21), 56.9% (FY23), 72.7% (FY24), 75.0% (FY25), 71.1% (FY26). The FY26 10-K cites the $4.5B H20 charge. Q1 FY26 GAAP GM was 60.5%. FY27 Q1-Q3 were 74.9 / 75.0 / 74.8. | [FY26 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm), [Q1 FY26 PR](https://www.sec.gov/Archives/edgar/data/1045810/000104581025000115/q1fy26pr.htm) |
| HISTORY-07 | confirmed | none | Capex/revenue ranged from 1.72% (FY16) to 6.80% (FY23). FY26: capex 6,042, PP&E 10,383, total assets 206,803 (5.0%). | FY15-FY26 10-Ks |
| HISTORY-08 | confirmed | Cite the individual 10-Ks, not the EDGAR browse page. Note the definition is OCF minus capex, not company FCF. | Re-summed from the CSV, with OCF, capex, buybacks and dividends spot-checked against the FY15, FY16, FY19, FY20, FY21, FY23 and FY26 10-K cash-flow statements: FCF 214,876; capex 16,350; returns 103,149. | 10-Ks listed in ws-history §2 |
| HISTORY-09 | confirmed | none | OCF 102,718; capex 6,042; principal payments 101; FCF 96,575 (Q4 FY26 CFO commentary). Company-defined FCF margins 44.2% / 46.5% / 44.7%. | [Q4 FY26 CFO](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000019/q4fy26cfocommentary.htm) |
| HISTORY-10 | confirmed | none | Q3 capex 4,422; 9M 8,856 > FY26 6,042. PP&E 19,227 (+85.2%). Operating-lease assets 6,383 vs 2,867. | [Q3 FY27 PR](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm) |
| HISTORY-11 | confirmed | Wording: these are cloud service agreements with CSPs, stated as supporting R&D, open models and DGX Cloud. They are distinct from the $32B neocloud agreements. Q2 FY27 was $29B. | FY23 10-K: "$2.23 billion of multi-year cloud service agreements". FY24: $3.5B. FY25: $10.9B. FY26: $27B. Q1 FY27: $30B. Q2: $29B. Q3: $28B. | FY23, FY24, FY25, FY26 10-Ks; Q1, Q2, Q3 FY27 10-Qs |
| HISTORY-12 | confirmed | Add: the $518B excludes the $32B neocloud agreements and the $118B of guarantees. | 10-Q and CFO commentary tables: 390 / 28 / 74 / 20 / 6 = 518. | [Q3 FY27 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm), [Q3 CFO](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm) |
| HISTORY-13 | partially_confirmed | The commitments take effect only if (i) neoclouds secure financing AND (ii) capacity is "deployed, made operational, and accepted by us". "The substantial majority of these commitments have not yet taken effect." The agreements are "typically six years". If neoclouds do not sell committed capacity to third parties, "we have agreed to purchase that capacity". The amount fell from $36B ("AI cloud agreements", Q2) to $32B. | 10-Q Note 10 and MD&A quotes. | [Q3 FY27 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm), [Q2 FY27 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000075/nvda-20260726.htm) |
| HISTORY-14 | confirmed | Add context: SB Energy guarantees become effective only phase by phase as buildings are completed (first in FY2029), so the *current* effective exposure is far below $118B. Partners have placed $712M in escrow against the neocloud LPS (land, power and shell) guarantees. | 3.5 + 105.0 + 9.5 = 118.0. "To date, we have not made any payments". Credit derivative asset $450M. | [Q3 FY27 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| HISTORY-15 | confirmed | Precision: OpenAI reimburses "any and all amounts actually paid". Nvidia pays the shortfall versus a "guaranteed minimum value". Obligations end if OpenAI reaches a satisfactory credit rating. The 10-Q calls these "credit support guarantees". | The 8-K Item 1.01 describes "residual value guaranties" capped at $105B for ~4.25 GW, with ready-for-service expected from 2028 (FY2029). The release covers the $1.5B investment, exclusive hosting and the 20-year lease to OpenAI. | [8-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000069/nvda-20260817.htm), [ex. 99.1](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000069/sbeoainvidia-portsrelease.htm) |
| HISTORY-16 | partially_confirmed | The first sentence is verified fact. "Can come to own GPU fleets" is an inference. The $9.5B covers two VIEs (one power, one GPU systems) and the GPU-systems share is not disclosed. The risk factor warns that recovery rights "may be subordinated to the rights of other creditors". | 10-Q: "we may assume the underlying lease, electric service agreement, or GPU systems in the event a guarantee is triggered". | [Q3 FY27 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| HISTORY-17 | confirmed | Add: the 10-Q gives total "equity investments of $114 billion". | FY21 10-K: investment in non-affiliated entities $77M (FY20). FY25 10-K: 1,321 / 3,387. Q3 balance sheet: 65,528 non-marketable and 44,219 marketable equity. | [FY21 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581021000010/nvda-20210131.htm), [Q3 FY27 PR](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm) |
| HISTORY-18 | confirmed | none | The 8-K lists 7 tranches: 2028 4.25% $3.5B; 2029 4.35% $3.5B; 2031 4.50% $4.0B; 2033 4.75% $3.5B; 2036 4.95% $4.0B; 2046 5.55% $3.0B; 2056 5.625% $3.5B. Debt went from 8,468 to 32,371 after a $1.0B repayment. Interest expense 399 vs 61. | [8-K](https://www.sec.gov/Archives/edgar/data/1045810/000119312526275783/d48176d8k.htm), [10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| HISTORY-19 | confirmed | none | FY26 10-K: leases of $22.7B (1.8-20 years, mainly R&D); guarantees "in exchange for warrants", max $3.5B, 5-7 year terms, $712M escrow; investment commitments $11.4B. | [FY26 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm) |
| HISTORY-20 | partially_confirmed | The CFO commentary attributes the *increase* from $279B to $390B "primarily" to multi-year memory procurement. The 10-Q describes the $390B *total* as "primarily memory and manufacturing facilities". FY2015's $507M = $456M inventory plus $51M capital purchase obligations, and the definitions have changed over time. | Each figure matches the filings. | FY15 10-K, FY24/FY25/FY26 10-Ks, Q1-Q3 FY27 10-Qs |
| HISTORY-21 | confirmed | The "overwhelmingly transactional" characterization is an inference. RPO excludes contracts of one year or less. | 10-Q: RPO >1yr $3.9B ($3.6B deferred revenue). LTM revenue 293,681 + 68,127 = 361,808. | [Q3 FY27 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| HISTORY-22 | confirmed | none | CFO commentary: Hyperscale $60.1B +71%; ACIE $47.5B +195%. 47,474 / 107,610 = 44.1%. | [Q3 CFO](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm) |
| HISTORY-23 | confirmed | none | 9M buybacks 61,166 and dividends 12,316. $0.25 dividend (first declared in the Q2 PR). +$150B in Sep 2026; $227.3B remaining "through fiscal 2028". | [Q3 PR](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm), [Q3 CFO](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm) |
| HISTORY-24 | confirmed | Add material context: the 10-Q was **late**. An NT 10-Q was filed 2026-12-04, disclosing material weaknesses in ICFR and the Megaspeed investigation (from 2026-11-08). The reason for the resignation comes from the Dec 9 8-K, not the Nov 12 8-K. | Nov 12 8-K: resignation accepted 11-11; Kress interim CEO. Nov 23 PR: reinstatement; NSEC committee formed. Dec 9 8-K: "due to his violations of the Company's Code of Conduct and Conflict of Interest Policy". EDGAR index shows the 10-Q filed 2026-12-09. | [8-K Nov 12](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000082/nvda-20261111.htm), [PR Nov 23](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000090/nov23pressrelease.htm), [8-K Dec 9](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000100/nvda-20261207.htm), [NT 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000095/q3fy27nt10-q.htm) |
| HISTORY-25 | partially_confirmed | Outdated. On ~Dec 17, Bloomberg (via aggregators: longbridge, tokenpost, cryptobriefing, gurufocus) reported these preliminary terms: ~$5/GPU-hr to Nvidia first; the cloud keeps $5-8; revenue above $8 is shared; multi-year commitments tied to Vera Rubin; initially outside the US, also explored for some US projects; not final. Separately, the Washington Post (Dec 10) reported that Huang's testimony proposed ending chip sales in Asia in favor of leasing them inside complete systems. Accounts differ on which committee heard it (Foreign Affairs / Select Committee on China / Intelligence), and the session was closed-door. All of this is still "reported", not in any filing. | Web search results. I could not open the Khaleej Times or Zawya pages. | [WaPo](https://www.washingtonpost.com/technology/2026/12/10/lawmakers-probe-chinese-spying-secret-hearing-with-nvidia-ceo/), [Longbridge](https://longbridge.com/en/news/309106498), [CNBC](https://www.cnbc.com/2026/12/02/jensen-huang-nvidia-chips-china-testimony.html), [tokenpost](https://tokenpost.com/news/technology/77826) |
| HISTORY-26 | confirmed (inference) | none | A text search of the Q3 10-Q found no lessor, sales-type lease, rental-revenue or title-retention language. The neocloud model is as described ("earn revenue on the upfront sale ... and ... participate in revenue share"). | [Q3 FY27 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm), [Q3 CFO](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm) |
| HISTORY-27 | partially_confirmed | The $33.4B per 10% is the **forgone upfront sales value**, not the balance-sheet capital. Owned servers would be carried at Nvidia's *cost*, roughly 25-29% of price at a 71-75% GM: about $8.4-9.7B per 10% of DC volume per year, which is 0.8-1.0x LTM capex. Cash outflow could exceed that if Nvidia also funds third-party content or deployment. Liquidity: Nvidia's own metric is cash plus marketable **debt** securities of $53.5B. The $97.7B adds $44.2B of volatile marketable equity. LTM OCF is $158.9B. | LTM DC 334,193; LTM capex 10,140; Q3 CFO commentary "$53.5 billion". | [Q3 PR](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm), [Q3 CFO](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm) |
| HISTORY-28 | confirmed | Add: 9M non-marketable *net gain* of $6.3B, including $2.0B of impairments. | 10-Q MD&A: Q3 +$1.8B = +$2.8B public − $1.0B non-marketable (incl. $1.8B impairment). 9M $25.5B. | [Q3 FY27 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| HISTORY-29 | confirmed | none | OCF 48,253; FCF 43,777; AR 81,033; DSO 64. 10-Q: "longer payment terms ranging from 90 days up to one year to assist customers with large data center builds" for investment-grade customers. | [Q3 CFO](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm), [10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| HISTORY-30 | confirmed | none | FY26 10-K: Compute 162,361; Networking 31,376 (+142%). Q4 FY26 CFO commentary: networking 10,980 (+263%). | [Q4 FY26 CFO](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000019/q4fy26cfocommentary.htm) |

## 2. Model inputs I would adjust

| Input | Proposed | Adjusted | Reason / source |
|---|---|---|---|
| Cash + marketable securities | base 97,731 | **base 53,512 (cash + marketable debt); show marketable equity of 44,219 separately** | Nvidia's own liquidity metric is $53.5B ([Q3 CFO](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)). Equity stakes in customers are mark-to-market and correlated with AI demand (the 10-Q's concentration risk factor). |
| Cost of new Nvidia debt | base 4.75% | **base 4.83%** (principal-weighted coupon); effective rates 4.82-5.66% on the long tranches | Computed from the [8-K tranches](https://www.sec.gov/Archives/edgar/data/1045810/000119312526275783/d48176d8k.htm); the 10-Q debt table gives effective rates. |
| FY2027 implied revenue | 423,681 | Keep it, but flag the 53-week year; a 52-week-equivalent is about 414,400 | Q4 includes an extra week ([Q3 PR](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm)). |
| Steady-state GAAP GM | base 75.0, low 71.1 | **base ~73.5, range 71.0-75.0** | The Rubin ramp is guided at 71-72% for Q4. 75% was a mature-Blackwell-Ultra level, and new-architecture ramps have repeatedly diluted GM (FY26). |
| Capex intensity | base 2.8% | Keep historical, but use **3.0% (9M FY27) / 3.8% (Q3)** as the current run-rate | Q3 PR cash-flow statement. |
| LTM OCF | 158,864 | 158,865 (immaterial) | 122,675 + 36,190 (Q4 FY26 PR). |
| Neocloud agreements | 32 | Keep $32B as the *maximum*. Model **expected effective exposure well below the maximum** (the "substantial majority" is not yet effective; ~6-year terms). Add the backstop-purchase obligation. | [Q3 10-Q Note 10 / MD&A](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| Maximum guarantee exposure | 118.0 | Keep as the max. Add an "effective today" input (≤ $13B: $3.5B LPS less $0.7B escrow, plus $9.5B), with SB Energy phasing in from FY2029 | 10-Q guarantee note. |
| Non-marketable securities | 65,528 | Keep. Add total equity investments of $114B, $20B commitments and $11B of post-quarter investments (through Dec 7) | 10-Q MD&A. |
| Capital need per 10% of DC owned (HISTORY-27) | $33B | **~$8.4-9.7B at cost**, plus $33B of deferred revenue recognition | Inference from the GM guidance. |
| Non-GAAP comparability | n/a | Note that non-GAAP has included SBC since Q1 FY27; historical non-GAAP was restated | [Q3 CFO](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm) |

## 3. Material facts the researcher missed

1. **NT 10-Q (Form 12b-25), filed 2026-12-04.**
   - Nvidia identified **material weaknesses in ICFR** (tone at the top; failure to report relationships; Speak Up hotline escalation).
   - On 2026-12-03 it determined that the ICFR conclusion and PwC's ICFR opinion in the **FY2026 10-K should no longer be relied upon**, nor the disclosure-controls conclusions in the Q1 and Q2 FY27 10-Qs.
   - It is "re-evaluating certain shipments of controlled products in Taiwan for compliance with U.S. rules".
   - Source: [NT 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000095/q3fy27nt10-q.htm). This makes the Q3 10-Q late, not merely three weeks after the release. The Q3 10-Q concludes that disclosure controls were **not effective**.
2. **Megaspeed investigation.**
   - The Board began an independent investigation on 2026-11-08 into Huang's relationship with a former executive of Megaspeed International Pte. Ltd. (Singapore), including possible export-control violations.
   - The SEC, DOJ, Commerce and state authorities are investigating.
   - A securities class action is pending: *Kistenmacher v. NVIDIA*, class period 2024-12-19 to 2026-11-12, plus derivative suits.
   - Source: [Q3 FY27 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm), legal proceedings.
3. **New BIS export controls effective 2026-11-19.**
   - The AI Diffusion IFR was rescinded.
   - Remote-access licensing now applies to overseas data centers, including neoclouds, that serve specified foreign entities.
   - A **BIS license is required for Brazil, Indonesia, Malaysia, Singapore and Thailand regardless of end user**.
   - New diligence duties apply to foreign data centers.
   - This is the regulatory backdrop to the "retain ownership overseas" model and to the transcript's Lutnick item. Source: Q3 FY27 10-Q risk factors.
4. **Huang's December 2026 House testimony** (closed-door): he acknowledged that chips had been diverted to China and proposed leasing rather than selling in Asia.
   - [CNBC 2026-12-02](https://www.cnbc.com/2026/12/02/jensen-huang-nvidia-chips-china-testimony.html), [WaPo 2026-12-10](https://www.washingtonpost.com/technology/2026/12/10/lawmakers-probe-chinese-spying-secret-hearing-with-nvidia-ceo/).
   - Category: reported.
5. **Neocloud agreement terms.**
   - The substantial majority is not yet effective; terms are typically six years.
   - Nvidia **agreed to purchase capacity neoclouds fail to sell**.
   - The amount fell from $36B (Q2) to $32B (Q3).
   - Sources: [Q3 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm), [Q2 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000075/nvda-20260726.htm).
6. **Guarantee mitigants.**
   - $712M of escrow.
   - SB Energy guarantees cover "defined portions of lease and power payments", end on OpenAI reaching a satisfactory credit rating, and are reimbursable by OpenAI.
   - The power guarantee steps up between 2032 and 2037.
   - Source: Q3 10-Q.
7. **Equity investments.**
   - Equity investments total $114B, with $20B of commitments and $11B of new investments between quarter-end and Dec 7, 2026.
   - $3.9B is equity-method stakes in "infrastructure financiers", with a VIE maximum loss of $4.7B.
   - Source: Q3 10-Q.
8. **Other Q3 operating facts.**
   - $8B of prepaid supply assets.
   - $2.4B of Hopper DC shipments to China in Q3.
   - Customer advances of $28.5B in 9M FY27.
   - One AI research company (indirect) contributed "a meaningful amount" of revenue through cloud purchases.
   - Sources: Q3 10-Q and CFO commentary.
9. **Debt and deals.**
   - $25B commercial paper program, undrawn. Debt fair value is $29.4B vs $32.4B carrying.
   - Poolside license: $6.6B of consideration.
   - Hugging Face: $11.9B plus up to $1.0B of retention.
   - Source: Q3 10-Q.
10. **Geography basis in ws-history §6.** The 10-Q reports geography by **headquarters location of direct customers**, which changed from billing location in Q3 FY26. It is not "revenue billed to the US". Source: Q3 10-Q, segment note.
11. **Stock context, single-source and unverified.** One aggregator reported NVDA up as much as ~12% on 2026-12-17 after the Bloomberg report and down ~21% over the prior month. Cross-check this with a market-data source before use.
