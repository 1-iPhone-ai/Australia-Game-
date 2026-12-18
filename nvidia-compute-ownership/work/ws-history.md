# Workstream: Historical financial dataset (SEC filings), Nvidia FY2015 to FY2027 Q3

*Prepared 2026-12-18. All figures are in USD millions unless stated otherwise. Fiscal years end on the last Sunday of January (FY2026 = 27 Jan 2025 to 25 Jan 2026; FY2027 Q3 ended 25 Oct 2026).*

**Deliverables**

- `/home/user/Australia-Game-/nvidia-compute-ownership/data/nvidia_annual_FY2015_FY2026.csv`: 12 fiscal years, 40+ columns, with a source URL and notes on every row.
- `/home/user/Australia-Game-/nvidia-compute-ownership/data/nvidia_quarterly_FY2025Q1_FY2027Q3.csv`: 11 quarters, including next-quarter guidance and a comparison with the prior quarter's guidance.

---

## 0. Executive summary

1. **Scale.** Revenue grew from $4,681.5M (FY2015) to $215,938M (FY2026), an 11-year CAGR of 41.7%. Data Center revenue grew from $317M to $193,737M (79.2% CAGR), and its share of revenue rose from 6.8% to 89.7%. Over the last nine months (FY2027 Q1 to Q3) revenue was $293,681M. Q4 FY2027 guidance is $130.0B ±3%. Together these imply FY2027 revenue of about $424B, or +96% year on year (inference) ([Q3 FY27 release](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm), 2026-11-17).
2. **Margins.** GAAP gross margin moved from about 55 to 62% (FY2015 to FY2021), to 72.7% (FY2024), 75.0% (FY2025) and 71.1% (FY2026). FY2026 was cut by a $4.5B H20 charge in Q1, which took that quarter to 60.5%. Recent quarters run at about 75%. Q4 FY2027 is guided to 71 to 72% because of the Rubin ramp.
3. **Nvidia has been asset-light, and that is now changing.** Capex was 1.7 to 6.8% of revenue in every year from FY2015 to FY2026. FY2026 capex was $6,042M, or 2.8% of revenue. Net PP&E was only $10,383M against $206,803M of total assets (5.0%) at the end of FY2026. Cumulative FY2015 to FY2026 capex was $16.4B, against cumulative FCF (OCF minus capex) of $214.9B. Historically, nearly all economic value was captured by **selling** chips and systems.
4. **The balance sheet is turning toward infrastructure.** In the 9 months to Q3 FY2027:
   - Net PP&E rose 85% to $19,227M and operating-lease assets more than doubled to $6,383M. Q3 capex reached $4,422M, more than the whole of FY2024.
   - Non-marketable securities rose from $22,251M to $65,528M. The 10-Q describes the non-marketable investees as "frontier labs, infrastructure financiers and other private companies".
   - Off-balance-sheet commitments reached **$518B**: supply $390B, cloud services $28B, data center leases not yet commenced $74B, equity investments $20B and capex $6B. A further **$32B** of "neocloud cloud service agreements" carries a revenue-share feature.
   - Maximum guarantee exposure is **$118.0B**, including **$105B** of credit-support guarantees to SB Energy for an OpenAI-tenanted 4.25 GW campus.
   - Sources: [Q3 FY27 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm), filed 2026-12-09; [Q3 FY27 CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm).
5. **Funding.** Debt was flat at about $8.5B from FY2025 to FY2026. In June 2026 Nvidia issued **$25.0B of senior notes**, bringing debt to $32.4B at Q3 FY2027 ([8-K 2026-06-18](https://www.sec.gov/Archives/edgar/data/1045810/000119312526275783/d48176d8k.htm)). Quarterly interest expense rose to $399M in Q3 FY27, from $61M a year earlier. Shareholder returns also stepped up: the dividend is now $0.25 per quarter ($6.0B paid per quarter), the September 2026 buyback authorization was increased by $150B, and $28.1B was returned in Q3 FY27.
6. **What this means for the ownership thesis.** The SEC record already contains several elements of an "own or underwrite the compute" model:
   - Nvidia rents cloud capacity back: $27 to 30B of multi-year cloud service agreements.
   - It shares revenue with neoclouds on capacity it has committed to.
   - It guarantees partners' land, power and shell (data center building) and GPU-system leases.
   - It signs 15 to 20 year data center leases that it "may assign to third parties".
   - It holds rising equity stakes in customers.

   No SEC filing yet describes Nvidia **retaining title to servers and earning per-GPU-hour rental revenue**. That December 2026 plan is reported only by outside sources (see §8).

---

## 1. Methods

### 1.1 Data acquisition
- **Source system.** SEC EDGAR Archives on www.sec.gov. I listed filings with `cgi-bin/browse-edgar?action=getcompany&CIK=0001045810&type={10-K,10-Q,8-K}&output=atom` and fetched each filing's `index.json`. data.sec.gov and efts.sec.gov were not used (both are blocked).
- **Structured extraction.** For each 10-K (FY2015 to FY2026) and 10-Q (FY2025 Q1 to FY2027 Q3) I downloaded the XBRL instance document:
  - FY2015 to FY2019: traditional `.xml` instance files.
  - FY2020 onward: the inline-XBRL extracted `_htm.xml` files.

  I parsed contexts, periods and dimensions with a custom Python parser. Annual values use the 12-month duration (or the instant at fiscal year end) **taken from that year's own 10-K, as originally reported**. Later restatements are not used, with the exceptions flagged in notes.
- **Concept mapping, with fallbacks across years:**

| Field | XBRL concept(s) |
|---|---|
| Revenue | `us-gaap:Revenues` |
| Data Center / Gaming | `Revenues` with `srt:ProductOrServiceAxis` or `nvda:MarketAxis` = DataCenter/Datacenter, Gaming |
| Compute & Networking segment | `Revenues` with `StatementBusinessSegmentsAxis` = ComputeAndNetworking(Segment)Member |
| Capex | `us-gaap:PaymentsToAcquireProductiveAssets` (FY2024+); `nvda:PurchasesOfPropertyAndEquipmentAndIntangibleAssets` (FY2015 to FY2023). Both are the cash-flow line "Purchases related to property and equipment and intangible assets" |
| D&A | `DepreciationAndAmortization` (to FY2021 10-K); `DepreciationDepletionAndAmortization` (FY2022+) |
| SBC | `us-gaap:ShareBasedCompensation` (cash-flow add-back) |
| Total debt | `LongTermDebt` (carrying, including current) plus `ConvertibleDebtCurrent` where separately presented (FY2017, FY2018) |
| Non-marketable equity | `EquitySecuritiesWithoutReadilyDeterminableFairValueAmount` (FY2024+); "Investment in non-affiliated entities" from the Other-assets note (FY2020 to FY2023) |
| Purchase obligations / cloud | Text and XBRL of the Commitments and Contingencies note; `us-gaap:OtherCommitment` with `OtherCommitmentsAxis = MultiYearCloudServiceAgreementCommitmentsMember` (FY2026) or `ProductOrServiceAxis = LicenseAndServiceMember` (FY2023 to FY2025) |

- **Quarterly data.** Income statement, 3-month cash flow, free cash flow (company definition) and guidance come from each quarter's earnings 8-K exhibit 99.1 press release, parsed from HTML. Market-platform revenue comes from 10-Q XBRL dimensions and the CFO commentary (exhibit 99.2). Quarter-end balance sheet items come from 10-Q and 10-K XBRL instants.

### 1.2 Definitions
- **free_cash_flow** (annual) and **fcf_ocf_minus_capex** (quarterly) = operating cash flow minus purchases of PP&E and intangibles.
- **fcf_company_definition** = Nvidia's non-GAAP FCF, which also subtracts "principal payments on property and equipment and intangible assets" (financed capex). The reconciliation holds: FY2026 102,718 − 6,042 − 101 = 96,575, matching the [Q4 FY26 CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000019/q4fy26cfocommentary.htm).
- **cash_and_marketable_securities** = cash and equivalents plus current marketable securities *as presented on the balance sheet*. From FY2026 this includes **marketable equity securities**, consistent with Nvidia's own "$62.6B" figure for FY2026. Excluding equity, FY2026 = $49,670M, and the CFO commentaries from FY2027 onward quote "cash, cash equivalents and marketable **debt** securities".
- **purchase_obligations_supply** = inventory, supply and capacity purchase obligations (plus capital purchase obligations in FY2015 to FY2019). **total_purchase_commitments** = total from the future-commitments table, where one is disclosed.
- **diluted_eps_as_reported** is shown exactly as originally reported, unadjusted for later splits: 4:1 in July 2021 and 10:1 in June 2024. I did not restate per-share data, as the task allowed.

### 1.3 Verification (spot-checks)
- I checked XBRL-derived values against the rendered statement pages (R htm) of four 10-Ks. FY2019: revenue 11,716, gross profit 7,171, net income 4,141, cash 782, marketable securities 6,640, PP&E 1,404, total assets 13,292. FY2016: revenue 5,010, OCF 1,175, D&A 197, SBC 204, buybacks 587, dividends 213. FY2023: revenue 26,974, gross profit 15,356, R&D 7,339, short- and long-term debt. FY2026: revenue 215,938, operating income 130,387, net income 120,067, marketable securities 51,951, non-marketable equity 22,251, debt 999 + 7,469. **All matched.**
- I checked quarterly values against 10-Q XBRL. For example, Q3 FY27 revenue was 115,844 and operating income 77,520. Q1 FY27 net income was 58,321, inflated by a $15.9B gain on investments, and OCF was 50,344. Quarterly revenue sums to the annual 10-K totals: FY2026 44,062 + 46,743 + 57,006 + 68,127 = 215,938 ✓. Compute & Networking Q4 FY25 = 116,193 − (22,675 + 26,446 + 31,036) = 36,036 ✓, matching the CFO commentary.
- Prior-quarter guidance for FY2025 Q1 ($24.0B ±2%) was confirmed from the [Q4 FY24 release](https://www.sec.gov/Archives/edgar/data/1045810/000104581024000028/q4fy24pr.htm).

### 1.4 Known limitations and caveats
- **FY2015 segment data.** FY2015 Data Center ($317M) and Gaming ($2,058M) revenue come from the FY2016 10-K, the first filing with market-platform tables. The FY2015 10-K reported only GPU and Tegra segments.
- **Non-marketable equity before FY2024** comes from an "Other assets" sub-line ("investment in non-affiliated entities"). It is not shown for FY2015 to FY2019, when the amounts were immaterial and not broken out. The FY2023 figure is $299M per the FY2023 10-K, but the FY2024 10-K roll-forward opens at $288M.
- **Multi-year cloud service agreements** are disclosed only from FY2023. In FY2022, "other purchase obligations" of $1.30B were not broken out.
- **FY2027 segment re-cut.** Market-platform reporting changed in FY2027: Data Center is split into Hyperscale and ACIE (AI Clouds, Industrial & Enterprise), and Edge Computing replaces Gaming, ProViz and Auto. The compute vs networking split is no longer disclosed. Hyperscale and ACIE figures are as originally reported each quarter; Q2 FY27 recast Q1 after reclassifying one customer (Q1 Hyperscale $37,869M became $43,050M).
- **Late Q3 10-Q.** The Q3 FY2027 10-Q was filed on 2026-12-09, three weeks after the 2026-11-17 release. The release said "We plan to file our 10-Q in the coming weeks". This coincides with the CEO governance events in §7.

---

## 2. Filings used

| FY / period | Form | Filed | Accession | Primary document |
|---|---|---|---|---|
| FY2015 | 10-K | 2015-03-12 | 0001045810-15-000036 | [nvda-2015x10k.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581015000036/nvda-2015x10k.htm) |
| FY2016 | 10-K | 2016-03-17 | 0001045810-16-000205 | [nvda-2016x10k.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581016000205/nvda-2016x10k.htm) |
| FY2017 | 10-K | 2017-03-01 | 0001045810-17-000027 | [nvda-2017x10k.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581017000027/nvda-2017x10k.htm) |
| FY2018 | 10-K | 2018-02-28 | 0001045810-18-000010 | [nvda-2018x10k.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581018000010/nvda-2018x10k.htm) |
| FY2019 | 10-K | 2019-02-21 | 0001045810-19-000023 | [nvda-2019x10k.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581019000023/nvda-2019x10k.htm) |
| FY2020 | 10-K | 2020-02-20 | 0001045810-20-000010 | [nvda-2020x10k.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581020000010/nvda-2020x10k.htm) |
| FY2021 | 10-K | 2021-02-26 | 0001045810-21-000010 | [nvda-20210131.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581021000010/nvda-20210131.htm) |
| FY2022 | 10-K | 2022-03-18 | 0001045810-22-000036 | [nvda-20220130.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581022000036/nvda-20220130.htm) |
| FY2023 | 10-K | 2023-02-24 | 0001045810-23-000017 | [nvda-20230129.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581023000017/nvda-20230129.htm) |
| FY2024 | 10-K | 2024-02-21 | 0001045810-24-000029 | [nvda-20240128.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581024000029/nvda-20240128.htm) |
| FY2025 | 10-K | 2025-02-26 | 0001045810-25-000023 | [nvda-20250126.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581025000023/nvda-20250126.htm) |
| FY2026 | 10-K | 2026-02-25 | 0001045810-26-000021 | [nvda-20260125.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm) |
| FY25 Q1/Q2/Q3 | 10-Q | 2024-05-29 / 08-28 / 11-20 | -24-000124 / -24-000264 / -24-000316 | [Q1](https://www.sec.gov/Archives/edgar/data/1045810/000104581024000124/nvda-20240428.htm), [Q2](https://www.sec.gov/Archives/edgar/data/1045810/000104581024000264/nvda-20240728.htm), [Q3](https://www.sec.gov/Archives/edgar/data/1045810/000104581024000316/nvda-20241027.htm) |
| FY26 Q1/Q2/Q3 | 10-Q | 2025-05-28 / 08-27 / 11-19 | -25-000116 / -25-000209 / -25-000230 | [Q1](https://www.sec.gov/Archives/edgar/data/1045810/000104581025000116/nvda-20250427.htm), [Q2](https://www.sec.gov/Archives/edgar/data/1045810/000104581025000209/nvda-20250727.htm), [Q3](https://www.sec.gov/Archives/edgar/data/1045810/000104581025000230/nvda-20251026.htm) |
| FY27 Q1/Q2/Q3 | 10-Q | 2026-05-20 / 08-26 / **12-09** | -26-000052 / -26-000075 / -26-000101 | [Q1](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000052/nvda-20260426.htm), [Q2](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000075/nvda-20260726.htm), [Q3](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| Earnings releases | 8-K ex. 99.1 / 99.2 | 2024-02-21 to 2026-11-17 | -24-000028, -24-000113, -24-000262, -24-000315, -25-000021, -25-000115, -25-000207, -25-000228, -26-000019, -26-000051, -26-000073, -26-000088 | e.g. [Q3 FY27 PR](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm), [Q3 FY27 CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm), [Q3 FY27 supplemental](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/supplementalfinancialinfor.htm) |
| $25.0B notes | 8-K 8.01 | 2026-06-18 | 0001193125-26-275783 | [d48176d8k.htm](https://www.sec.gov/Archives/edgar/data/1045810/000119312526275783/d48176d8k.htm) |
| SB Energy / OpenAI guarantees | 8-K 1.01 / 2.03 / 7.01 | 2026-08-17 | 0001045810-26-000069 | [8-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000069/nvda-20260817.htm), [ex. 99.1](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000069/sbeoainvidia-portsrelease.htm) |
| Hugging Face acquisition | 8-K 8.01 | 2026-09-03 | 0001045810-26-000078 | [nvda-20260902.htm](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000078/nvda-20260902.htm) |
| CEO resignation / reinstatement / compensation | 8-K 5.02 | 2026-11-12 / 11-23 / 12-09 | -26-000082 / -26-000090 / -26-000100 | [Nov 12](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000082/nvda-20261111.htm), [Nov 23 PR](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000090/nov23pressrelease.htm), [Dec 9](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000100/nvda-20261207.htm) |

---

## 3. Annual dataset (abridged; full columns in the CSV)

| FY | Revenue | Data Center | DC % | Gaming | GM % | R&D | Op. inc. | Net inc. | OCF | Capex | FCF | D&A | SBC |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2015 | 4,681.5 | 317* | 6.8 | 2,058* | 55.5 | 1,359.7 | 759.0 | 630.6 | 905.7 | 122.4 | 783.3 | 220.1 | 157.8 |
| 2016 | 5,010 | 339 | 6.8 | 2,818 | 56.1 | 1,331 | 747 | 614 | 1,175 | 86 | 1,089 | 197 | 204 |
| 2017 | 6,910 | 830 | 12.0 | 4,060 | 58.8 | 1,463 | 1,934 | 1,666 | 1,672 | 176 | 1,496 | 187 | 247 |
| 2018 | 9,714 | 1,932 | 19.9 | 5,513 | 59.9 | 1,797 | 3,210 | 3,047 | 3,502 | 593 | 2,909 | 199 | 391 |
| 2019 | 11,716 | 2,932 | 25.0 | 6,246 | 61.2 | 2,376 | 3,804 | 4,141 | 3,743 | 600 | 3,143 | 262 | 557 |
| 2020 | 10,918 | 2,983 | 27.3 | 5,518 | 62.0 | 2,829 | 2,846 | 2,796 | 4,761 | 489 | 4,272 | 381 | 844 |
| 2021 | 16,675 | 6,696 | 40.2 | 7,759 | 62.3 | 3,924 | 4,532 | 4,332 | 5,822 | 1,128 | 4,694 | 1,098 | 1,397 |
| 2022 | 26,914 | 10,613 | 39.4 | 12,462 | 64.9 | 5,268 | 10,041 | 9,752 | 9,108 | 976 | 8,132 | 1,174 | 2,004 |
| 2023 | 26,974 | 15,005 | 55.6 | 9,067 | 56.9 | 7,339 | 4,224 | 4,368 | 5,641 | 1,833 | 3,808 | 1,544 | 2,709 |
| 2024 | 60,922 | 47,525 | 78.0 | 10,447 | 72.7 | 8,675 | 32,972 | 29,760 | 28,090 | 1,069 | 27,021 | 1,508 | 3,549 |
| 2025 | 130,497 | 115,186 | 88.3 | 11,350 | 75.0 | 12,914 | 81,453 | 72,880 | 64,089 | 3,236 | 60,853 | 1,864 | 4,737 |
| 2026 | 215,938 | 193,737 | 89.7 | 16,042 | 71.1 | 18,497 | 130,387 | 120,067 | 102,718 | 6,042 | 96,676 | 2,843 | 6,386 |

\*From the FY2016 10-K. Sources: each year's 10-K (§2). Data Center compute/networking split: FY2025 $102,196M / $12,990M; FY2026 $162,361M / $31,376M (networking +142% y/y). Compute & Networking segment revenue: FY2021 6,841; FY2022 11,046; FY2023 15,068; FY2024 47,405; FY2025 116,193; FY2026 193,479. Segment operating income FY2026: $130,141M.

| FY | Cash + mkt sec. | Total assets | Total debt | PP&E net | Op. lease ROU | Goodwill | Non-mkt equity | Buybacks | Dividends | Supply/purchase obligations | Total commitments | Multi-yr cloud |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2015 | 4,623 | 7,201 | 1,384 | 557 | n/a | 618 | n/d | 814 | 186 | 507 | n/d | n/d |
| 2016 | 5,037 | 7,370 | 1,413 | 466 | n/a | 618 | n/d | 587 | 213 | 427 | n/d | n/d |
| 2017 | 6,798 | 9,841 | 2,779 | 521 | n/a | 618 | n/d | 739 | 261 | 1,038 | n/d | n/d |
| 2018 | 7,108 | 11,241 | 2,000 | 997 | n/a | 618 | n/d | 909 | 341 | 1,465 | n/d | n/d |
| 2019 | 7,422 | 13,292 | 1,988 | 1,404 | n/a | 618 | n/d | 1,579 | 371 | 1,170 | n/d | n/d |
| 2020 | 10,897 | 17,315 | 1,991 | 1,674 | 618 | 618 | 77 | 0 | 390 | 1,346 | n/d | n/d |
| 2021 | 11,561 | 28,791 | 6,963 | 2,149 | 707 | 4,193 | 144 | 0 | 395 | 2,857 | n/d | n/d |
| 2022 | 21,208 | 44,187 | 10,946 | 2,778 | 829 | 4,349 | 266 | 0 | 399 | 9,000 | 10,296 | n/d |
| 2023 | 13,296 | 41,182 | 10,953 | 3,807 | 1,038 | 4,372 | 299 | 10,039 | 398 | 4,920 | 8,063 | 2,230 |
| 2024 | 25,984 | 65,728 | 9,709 | 3,914 | 1,346 | 4,430 | 1,321 | 9,533 | 395 | 16,100 | 20,707 | 3,500 |
| 2025 | 43,210 | 111,601 | 8,463 | 6,283 | 1,793 | 5,188 | 3,387 | 33,706 | 834 | 30,800 | 45,079 | 10,900 |
| 2026 | 62,556 | 206,803 | 8,468 | 10,383 | 2,867 | 20,832 | 22,251 | 40,086 | 974 | 95,200 | 137,000 | 27,000 |

FY2026 total commitments = $95.2B manufacturing, supply and capacity + $27B multi-year cloud + $11.4B investment commitments + $3.4B other, all per the FY2026 10-K commitments note. FY2026 also discloses $22.7B of data center leases not yet commenced (FY2027 to FY2030 start, 1.8 to 20 year terms, "primarily data center leases to support our research and development efforts") and $3.5B maximum exposure on facility lease guarantees given "in exchange for warrants" ([FY2026 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm)).

## 4. Quarterly dataset (FY2025 Q1 to FY2027 Q3)

| Qtr | End | Revenue | Data Center | GM % | Op. inc. | Net inc. | OCF | Capex | FCF (co.) | Cash + mkt | Non-mkt sec. | Debt | PP&E | Next-Q rev guide ($B) | Beat vs prior guide |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| FY25 Q1 | 2024-04-28 | 26,044 | 22,563 | 78.4 | 16,909 | 14,881 | 15,345 | 369 | 14,936 | 31,438 | 1,463 | 9,710 | 4,006 | 28.0 | +8.5% |
| FY25 Q2 | 2024-07-28 | 30,040 | 26,272 | 75.1 | 18,642 | 16,599 | 14,489 | 977 | 13,483 | 34,800 | 1,819 | 8,461 | 4,885 | 32.5 | +7.3% |
| FY25 Q3 | 2024-10-27 | 35,082 | 30,771 | 74.6 | 21,869 | 19,309 | 17,629 | 813 | 16,787 | 38,487 | 2,237 | 8,462 | 5,343 | 37.5 | +7.9% |
| FY25 Q4 | 2025-01-26 | 39,331 | 35,580 | 73.0 | 24,034 | 22,091 | 16,628 | 1,077 | 15,519 | 43,210 | 3,387 | 8,463 | 6,283 | 43.0 | +4.9% |
| FY26 Q1 | 2025-04-27 | 44,062 | 39,112 | 60.5 | 21,638 | 18,775 | 27,414 | 1,227 | 26,135 | 53,691 | 3,240 | 8,464 | 7,136 | 45.0 | +2.5% |
| FY26 Q2 | 2025-07-27 | 46,743 | 41,096 | 72.4 | 28,440 | 26,422 | 15,365 | 1,894 | 13,450 | 56,791 | 3,799 | 8,466 | 9,141 | 54.0 | +3.9% |
| FY26 Q3 | 2025-10-26 | 57,006 | 51,215 | 73.4 | 36,010 | 31,910 | 23,750 | 1,637 | 22,089 | 60,608 | 8,187 | 8,467 | 9,780 | 65.0 | +5.6% |
| FY26 Q4 | 2026-01-25 | 68,127 | 62,314 | 75.0 | 44,299 | 42,960 | 36,190 | 1,284 | 34,902 | 62,556 | 22,251 | 8,468 | 10,383 | 78.0 | +4.8% |
| FY27 Q1 | 2026-04-26 | 81,615 | 75,246 | 74.9 | 53,536 | 58,321 | 50,344 | 1,757 | 48,554 | 80,572 | 43,364 | 8,470 | 12,403 | 91.0 | +4.6% |
| FY27 Q2 | 2026-07-26 | 96,221 | 89,023 | 75.0 | 63,734 | 59,688 | 24,077 | 2,677 | 21,341 | 99,369 | 51,157 | 33,366 | 14,285 | 108.0 | +5.7% |
| FY27 Q3 | 2026-10-25 | 115,844 | 107,610 | 74.8 | 77,520 | 65,287 | 48,253 | 4,422 | 43,777 | 97,731 | 65,528 | 32,371 | 19,227 | 130.0 (±3%) | +7.3% |

Notes:
- Data Center split, FY2025 to FY2026 (compute / networking): Q1 FY25 19,392 / 3,171 … Q4 FY26 51,334 / 10,980.
- Data Center split, FY2027 (Hyperscale / ACIE): Q1 37,869 / 37,377; Q2 48,710 / 40,313; Q3 60,136 / 47,474.
- "Cash + mkt" includes marketable equity securities. Q3 FY27 marketable equity was $44,219M; cash plus marketable debt securities was $53.5B.
- Sources: each quarter's 8-K exhibit 99.1/99.2 and the 10-Q/10-K (URLs in the CSV).

### 4.1 FY2027 Q4 guidance, recorded verbatim
From the [Q3 FY27 release](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm) of 2026-11-17:
- The quarter **includes an additional week** (a 14-week quarter).
- **Revenue $130.0B ±3%**. Nvidia is "not assuming any Data Center compute revenue from China".
- GAAP and non-GAAP **gross margin 71.0% to 72.0%**.
- GAAP / non-GAAP **opex about $11.0B / $10.7B**.
- FY2027 tax rate 16 to 18%.

Implied FY2027 revenue is $419.8B to $427.6B (midpoint $423.7B, +96% y/y). That figure is an inference.

---

## 5. Key trends (analysis)

### 5.1 Growth and mix
- **Revenue CAGR:** FY2015 to FY2026 41.7%; FY2021 to FY2026 66.9%. Net income CAGR FY2015 to FY2026: 61.2%.
- **Data Center share of revenue:** 6.8% (FY2015), 25% (FY2019), 40% (FY2021), 78% (FY2024), 89.7% (FY2026), and 92.9% in Q3 FY2027 (107,610 / 115,844).
- **Networking** is the fastest-growing sub-line: FY2026 $31.4B, +142% y/y; Q4 FY26 $10,980M, +263% y/y ([Q4 FY26 CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000019/q4fy26cfocommentary.htm)). This matters because a system or "AI factory" sale is increasingly a full-stack sale.
- **Customer mix is diversifying away from hyperscalers.** ACIE (AI clouds, industrial and enterprise, which includes neoclouds and sovereign customers) grew 195% y/y in Q3 FY27, to 44% of Data Center revenue. Hyperscale grew 71% and is 56% of Data Center revenue ([Q3 FY27 CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)). These ACIE customers are exactly the ones that "are growing faster than their balance sheets and long-term credit profiles can support", per the same commentary. That language is the company's own rationale for the guarantee and financing programs.

### 5.2 Gross margin trajectory
- GAAP gross margin was 55.5% in FY2015 and 62.3% in FY2021.
- FY2023 fell to 56.9% on inventory charges.
- FY2024 rose to 72.7% (Hopper) and FY2025 to 75.0%.
- FY2026 was 71.1%, including the Q1 $4.5B H20 charge that took the quarter to 60.5%.
- FY2027 Q1 to Q3 were 74.8 to 75.0%, and Q4 is guided at 71 to 72% (Rubin ramp).
- **Implication.** Nvidia's current model monetizes the value of the asset **at transfer**, at about 75% gross margin. Any ownership or rental model has to beat that hurdle on a present-value basis after depreciation, financing, utilization and residual-value risk.

### 5.3 Capex intensity and asset base
- **Capex as % of revenue:** 2.6% (FY2015), 6.1% (FY2018), 6.8% (FY2023), 1.8% (FY2024), 2.8% (FY2026). In FY2027 it ran 2.2% / 2.8% / 3.8% in Q1 / Q2 / Q3. Q3 FY27 capex of $4,422M was the largest quarter on record, and 9M FY27 capex of $8,856M already exceeds the whole of FY2026 ($6,042M).
- **PP&E net:** $557M (FY2015) to $10,383M (FY2026), a 30.5% CAGR, then $19,227M at Q3 FY27 (+85% in 9 months). PP&E is still only 5.2% of total assets ($372.2B).
- **Operating-lease ROU assets:** $618M (FY2020, ASC 842 adoption) to $2,867M (FY2026) to $6,383M (Q3 FY27). The weighted-average remaining lease term lengthened to 11.1 years (from 8.8), and lease periods now run to FY2075 (Q3 FY27 10-Q).
- **D&A** was only $2,843M in FY2026 (1.3% of revenue), against more than $40B of annual depreciation needed to own a hyperscaler-sized fleet (inference). The income statement therefore carries almost no "owned compute" today.
- **Cloud capacity is already rented back.** Multi-year cloud service agreements were $2.23B (FY2023), $3.5B (FY2024), $10.9B (FY2025), $26B (Q3 FY26), $27B (FY2026), $30B (Q1 FY27), $29B (Q2 FY27) and $28B (Q3 FY27). This is effectively an operating-expense form of "owning" compute: Nvidia buys capacity from the CSPs and neoclouds it sells GPUs to. Disclosed uses: R&D, DGX Cloud (until FY2026), and open models (Nemotron, Cosmos, GR00T).

### 5.4 Free cash flow and capital allocation
- **FCF margin:** 17% (FY2015), 30% (FY2018), 14% (FY2023), 44 to 47% (FY2024 to FY2026). 9M FY27 company-defined FCF was $113.7B, 38.7% of revenue. Working capital is absorbing cash: receivables rose to $81.0B (DSO 64 days, up because of "extended payment terms on large, multi-quarter agreements with certain investment-grade customers") and inventory to $39.7B.
- **FCF to net income** was 0.81 to 0.91 from FY2022 to FY2026. In 9M FY27 it was 0.62, distorted by $25.5B of equity gains booked in other income, which are non-cash.
- **Cumulative FY2015 to FY2026:** FCF $214.9B; buybacks plus dividends $103.1B; capex $16.4B.
- **FY2027 step-up in shareholder returns:** buybacks of $61.2B and dividends of $12.3B in 9M FY27, with the quarterly dividend raised to $0.25 per share. Remaining authorization is $227.3B, which Nvidia plans to use "through fiscal 2028".
- **Strategic outlays (9M FY27):** purchases of equity securities $58.1B; non-marketable net additions $46.4B; the Groq license ($13.0B paid at close in FY2026 plus about $4B deferred); Poolside license ($2.9B accrued); and the Hugging Face acquisition ($11.9B, expected to close 1H 2027).
- **Leverage turning.** Debt jumped from $8.5B to $32.4B after the June 2026 $25.0B, seven-tranche issue (2028 to 2056 maturities, coupons 4.25 to 5.625%). Nvidia also has a $25.0B commercial paper program (Q1 FY27 10-Q). Q3 interest expense was $399M vs $61M a year earlier.

### 5.5 Investments, commitments and guarantees: the infrastructure-finance stack

| Item | FY2025 end | FY2026 end | Q1 FY27 | Q2 FY27 | Q3 FY27 |
|---|---|---|---|---|---|
| Non-marketable securities (B/S line) | 3,387 | 22,251 | 43,364 | 51,157 | 65,528 |
| Marketable equity securities (current) | n/a | 12,886 | 30,237 | 42,783 | 44,219 |
| Supply & capacity commitments ($B) | 30.8 | 95.2 | 119 | 279 | 390 |
| Cloud service agreements ($B) | 10.9 | 27 | 30 | 29 | 28 |
| Data center leases not commenced ($B) | n/d | 22.7 | n/d | 25 (+20 "for third party") | 74 |
| Equity investment commitments ($B) | n/d | 11.4 | n/d | 25 | 20 |
| Neocloud / "AI cloud" agreements with revenue share ($B) | n/d | n/d | n/d | 36 | 32 |
| Guarantees, maximum exposure ($B) | 0 | 3.5 | 3.5 | 108.5 | 118.0 |

Sources: 10-K FY2025 and FY2026; 10-Q Q1, Q2 and Q3 FY27 commitments notes; CFO commentaries.

Key primary-source language from the [Q3 FY27 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm):

- **Neocloud cloud service agreements ($32B).**
  - Neoclouds "procure our data center infrastructure products, and we commit to cloud service agreements".
  - The neoclouds "can unilaterally stop providing capacity to us and sell it to third-party customers at more advantageous rates". The commitments take effect "only if the neoclouds secure financing to purchase the data center infrastructure products".
  - "If certain criteria are met, we will participate in a revenue share generated by the neoclouds from third-party customers."
  - The CFO commentary adds: "we will earn revenue on the upfront sale of our infrastructure **and** … participate in revenue share".
  - This is the **closest SEC-documented precedent to the reported $5/$3-per-GPU-hour waterfall**. Under it Nvidia sells the hardware (recognizing revenue upfront), acts as a backstop renter, and takes upside through a revenue share. It does not retain title.
- **SB Energy / OpenAI ($105B cap).** These are residual-value guaranties on leases for about 4.25 GW at PORTS-Pike, Ohio, with nine phases starting in FY2029 and 20-year leases.
  - In exchange, the "site will exclusively host NVIDIA AI infrastructure".
  - On a trigger, Nvidia may "assume the applicable lease", relet the premises, or initiate a sale.
  - OpenAI agreed to reimburse Nvidia for any amounts it pays.
  - Nvidia holds an option on about 3.8 GW more and is investing $1.5B in SB Energy.
  - Sources: [8-K 2026-08-17](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000069/nvda-20260817.htm) and [ex. 99.1](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000069/sbeoainvidia-portsrelease.htm).
- **Power and systems guarantees ($9.5B).** These cover two variable interest entities (VIEs) that "develop power infrastructure or acquire GPU systems that are leased to a third party", with 5 to 20 year terms. Nvidia "may assume the underlying lease, electric service agreement, or **GPU systems** in the event a guarantee is triggered". Owning GPU fleets on default is therefore already contractually possible.
- **Accounting.** Guarantees are treated as credit derivatives; the asset balance was $450M at Q3 FY27, and "certain guarantee arrangements include fees payable to us". Nvidia concluded it is "not the primary beneficiary of any VIEs", so none are consolidated. A move to retained server ownership would bring the assets onto the balance sheet. That would be a visible break from the current off-balance-sheet structure (inference).

---

## 6. Corroborating data points relevant to other workstreams
- **Geography.** In Q3 FY27, revenue billed to the US was $72,899M (63%), Taiwan $30,295M, and China including Hong Kong $11,050M (from 10-Q XBRL). The CFO commentary says Data Center Hopper shipments to China were $2.4B in the quarter. Note that billing location is not the same as deployment location.
- **Customer concentration.** Two direct customers accounted for 18% and 17% of receivables at Q3 FY27. At FY2026 end, three customers accounted for 25%, 18% and 13%.
- **Deferred revenue and customer advances.** Customer advances were $28.5B in 9M FY27 (vs $8.4B a year earlier). Remaining performance obligations on contracts longer than one year are only $3.9B. Nvidia's revenue is therefore still overwhelmingly **transactional**, not contracted or recurring.
- **Equity-gain sensitivity.** Gains from equity securities were $25.5B in 9M FY27. In Q3 FY27 the non-marketable book had a net loss of $1.0B, including a **$1.8B impairment**. The portfolio of "infrastructure financiers" and labs now moves reported earnings.

## 7. Governance and context events in the filing record (verified, 8-Ks)
- **2026-11-11.** Jensen Huang resigned as President, CEO and director, and CFO Colette Kress became interim CEO ([8-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000082/nvda-20261111.htm)). A later 8-K states the resignation was "due to his violations of the Company's Code of Conduct and Conflict of Interest Policy". He forfeited about $189M of unvested equity ([8-K 2026-12-09](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000100/nvda-20261207.htm)).
- **2026-11-23.** The Board reinstated Huang ([PR](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000090/nov23pressrelease.htm)). The release cites input from "senior levels of the United States government" that the reinstatement "poses no national security risk", and refers to "recent reporting that Mr. Huang has been the target of a foreign intelligence effort". The Board formed a National Security and Export Control Committee and created a Chief Compliance Officer role. His salary is $1 through FY2028.
- **Relevance.** Export-control compliance has become a board-level priority. That makes the reported "retain ownership of overseas servers as an anti-diversion measure" model governance-consistent (inference).

## 8. What is verified vs reported vs inferred

| Category | Items |
|---|---|
| **Verified fact** (SEC filings) | All CSV values; FY2027 Q4 guidance; $518B commitments; $32B neocloud agreements with revenue share; $118.0B guarantees including the $105B SB Energy/OpenAI cap; $25.0B notes; multi-year cloud agreement history ($2.23B to $27B); non-marketable securities $65.5B; CEO resignation and reinstatement; Groq ($14.4B goodwill) and Hugging Face ($11.9B) deals |
| **Reported** (secondary sources, not in SEC filings) | Nvidia plans to keep title to Vera Rubin systems supplied to regional and overseas cloud providers. Reuters-syndicated coverage ([Khaleej Times](https://www.khaleejtimes.com/business/nvidia-trades-chip-sales-for-rentals-taking-on-risks-of-aging-hardware), [Zawya](https://www.zawya.com/en/special-coverage/insights/nvidia-trades-chip-sales-for-rentals-taking-on-risks-of-aging-hardware-2939937), [SCMP](https://scmp.com/tech/big-tech/article/3377691/nvidia-lease-not-sell-vera-rubin-ai-systems-curb-chip-diversion-china), [eWeek](https://eweek.com/news/nvidia-vera-rubin-server-ownership/)) ties this to Huang's prepared remarks to a House committee around 2026-12-10, requiring end-user disclosure and export licenses. **The $5/GPU-hour waterfall could not be confirmed in my search**; [tech-insider.org](https://tech-insider.org/nvidia-vera-rubin-lease-regional-cloud-providers-no-prices-disclosed/) said no prices had been disclosed as of about Dec 12. The ownership and financing workstreams should reconcile this with the Bloomberg-sourced aggregator reports from Dec 14 to 17. |
| **Inference** | FY2027 implied revenue of about $424B; the ownership model would bring depreciation onto Nvidia's income statement and assets onto its balance sheet; the neocloud revenue-share structure is the nearest precedent; capex is inflecting |
| **Speculation** | How much revenue an ownership model might shift from upfront to recurring over 2027 to 2040 (left to the modeling workstreams) |

---

## 9. Implications for the thesis: selling a productive asset monetizes its transfer; retaining ownership monetizes its productivity repeatedly

1. **Historical baseline (verified).** For 12 years Nvidia captured value almost entirely at transfer. It shipped GPUs and systems at 55 to 75% gross margins and kept PP&E below about 6% of assets and capex below 7% of revenue. This produced $215B of cumulative FCF and $103B of shareholder returns. RPO beyond one year is only $3.9B against about $362B of LTM revenue, so there is almost no contracted recurring revenue today.
2. **Ownership would change the accounting (inference).** Retaining title to servers turns a roughly $3 to 4M rack (75% GM, recognized upfront) into a depreciating asset recognized as hourly rental revenue over 4 to 6 years. Near term, reported revenue and gross margin would fall for any shipments moved into the model. D&A, capex, debt and balance-sheet size would rise sharply. Value creation then depends on utilization × price per GPU-hour × useful life, minus financing cost.
   - The filings show Nvidia has the firepower: $97.7B of cash and marketable securities, about $160B of LTM OCF, and new access to the bond market ($25B at 4.25 to 5.6%).
   - Every 10% of Data Center shipments held on balance sheet would be about $33B a year at the LTM run-rate. That is more than 3× Nvidia's LTM capex of $10.1B (inference).
3. **The filings show a gradual migration already under way (verified, with inferred direction).** The sequence so far:
   - Cloud capacity buy-backs: $27 to 30B.
   - Revenue-share neocloud agreements: $32B.
   - Lease guarantees "in exchange for warrants": $3.5B.
   - Credit support for the land, power and shell (the data center buildings) and GPU systems: $114.5B. On default Nvidia can step into the lease or **take the GPU systems**.
   - Data center leases it "may assign to third parties": $74B.
   - Stakes in customers and financiers: $65.5B non-marketable plus $44.2B marketable equity.

   Each step moves Nvidia further down the value chain toward the economics of the deployed asset, while so far keeping the hardware sale and its upfront revenue. The reported overseas Vera Rubin ownership model would be the first step where **title stays with Nvidia**.
4. **Risk transfer is the price of recurring capture (verified risk disclosures; analysis is inference).** The 10-Q states these "strategic commitments and guarantees may impact our financial results and are dependent on the performance of our customers and partners". A $1.8B non-marketable impairment in Q3 FY27 shows the downside is already flowing through earnings. Owning servers adds obsolescence and residual-value risk on a one-year product cadence, which is the opposite of the asset-light model behind 45% FCF margins.
5. **What to watch next in filings.** The FY2027 10-K, due about late February 2027, should show:
   - Whether any "property and equipment held for lease", leased equipment, or "revenue from cloud services / rental" line appears.
   - Lease-revenue disclosures under ASC 842 if Nvidia becomes a lessor.
   - Whether guarantee exposure starts converting into owned assets.
   - Whether capex continues at more than $4B per quarter.
   - The revenue-recognition policy for any per-hour revenue-share model.
