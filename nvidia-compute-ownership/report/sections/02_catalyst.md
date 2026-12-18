## 2. The catalyst: what was said on 17 December 2026, and what is true

The 17 December 2026 broadcast (Deirdre Bosa's live show, presented by Silicon Data) got the main point right. Nvidia does plan to keep ownership of some servers and take a senior share of their rental revenue. But the show presented as news a policy Huang had already set out a week earlier. It treated preliminary, anonymously sourced terms as settled. And it described the economics in a way that leaves out the host cloud's costs. Most of the show's financing facts check out against filings. Its two clear numerical errors are CoreWeave's bond yield and Micron's EPS.

### 2.1 What the show said

The opening monologue framed the day as a "financing thaw". It cited five items:

- Anthropic in talks for a $17B chip-debt package with Nvidia "backstopping up to 25%".
- Nvidia "reportedly now pitching overseas clouds on a model where it owns the servers and shares the rental revenue", pitched as an anti-smuggling measure but meaning "more hardware on Nvidia's books".
- Oracle "fully funded" after cloud infrastructure growth of 146%.
- CoreWeave closing a $4.3B investment-grade loan after its bonds yielded "close to 11%".
- A caveat that "the Fed could continue to raise rates".

Ben Bajarin (Creative Strategies) discussed a neocloud shakeout, Lutnick's testimony and China "loopholes"; the host read Micron's results live. In the closing segment, Cisco's Jeetu Patel described the rental model: "the first $5 of per GPU hour … goes to them and then the next $3 go to … the cloud provider". He called it "a very smart … model at first glance" and "a good tool to have in your toolbox". He also said he had not "dug into the details". The host supplied the phrase "chips go SaaS" (SaaS: software-as-a-service), and Patel echoed it.

### 2.2 How the story actually unfolded

The policy and its pricing arrived a week apart. The policy is verified; the pricing is only reported.

1. **10 December: the policy.** In prepared remarks for a closed House Intelligence Committee hearing, Huang said Nvidia plans "to offer Vera Rubin to regional cloud providers only under this framework". Under that framework Nvidia supplies complete systems and keeps ownership for their useful life. The safeguards are inspections, location verification, end-user disclosure and US licences [Verified] ([Bloomberg Government](https://news.bgov.com/bloomberg-government-news/read-nvidia-ceo-jensen-huangs-message-to-intelligence-committee); [Tom's Hardware](https://www.tomshardware.com/tech-industry/big-tech/nvidia-to-tackle-chip-smuggling-by-leasing-advanced-ai-chips-to-regional-cloud-providers-rather-than-selling-them-end-to-end-compliance-business-model-means-nvidia-will-retain-ownership-of-chips-for-entire-useful-lifespan-starting-with-vera-rubin)). He did not define "regional cloud provider" and gave no price, tenor or country list. Nvidia has filed no 8-K and issued no press release on the model [Verified].
2. **17 December: the terms.** Bloomberg reported that Nvidia takes roughly the first $5 per GPU-hour, the host cloud keeps revenue up to about $8, and revenue above about $8 is shared at an undisclosed ratio [Reported] ([TipRanks/TheFly summary of Bloomberg](https://www.tipranks.com/news/the-fly/nvidia-proposes-revenue-share-model-to-cloud-providers-bloomberg-says-thefly-news)). The reported scope is:
   - Vera Rubin 200 systems on multi-year commitments;
   - a possible right for Nvidia to lease idle servers back;
   - some US deployments under consideration;
   - large US hyperscalers still free to buy outright.

   An Nvidia representative reportedly declined to comment [Reported] ([GuruFocus](https://www.gurufocus.com/news/9262466/nvda-unveils-revenuesharing-model-for-overseas-vera-rubin-chips); [AI Weekly](https://aiweekly.co/alerts/nvidia-pitches-revenue-share-keeps-first-5hour-of-gpu-rentals)).

The model has a commercial antecedent. Nvidia's 1 July 2026 "AI Compute Partnership" already offered AI clouds "a revenue-sharing and credit-support model", with Sharon AI and Firmus (Batam, Indonesia) as launch partners [Verified] ([Nvidia blog](https://blogs.nvidia.com/blog/nvidia-unlocks-ai-compute-at-scale/)). On 28 August the WSJ reported that Nvidia had paused some of these deals over antitrust and control concerns, and that it takes 50% of revenue above a threshold [Reported] ([The Star/WSJ](https://www.thestar.com.my/tech/tech-news/2026/08/28/nvidia-pauses-revenue-sharing-deals-with-ai-cloud-companies-wsj-reports)). The motive is therefore mixed: compliance is the stated reason, but there was commercial interest before the export rule [Inference].

### 2.3 The financing context

Throughout the 17 December news, Nvidia appears more as **financier and guarantor** than as owner [Inference]:

- **Anthropic.** Bloomberg reported talks on about $17B of chip financing [Reported] ([Bloomberg](https://www.bloomberg.com/news/articles/2026-12-16/goldman-apollo-weigh-17-billion-chip-debt-deal-for-anthropic)). Semafor reported Nvidia support of about 25% [Reported] ([Semafor](https://www.semafor.com/article/12/17/2026/anthropics-17b-chip-deal-takes-shape)). The FT version says "up to 25% of the chips' residual value", so $4.25B (25% of $17B) is a ceiling, not the exposure [Reported] ([investingLive/FT](https://investinglive.com/stocks/nvidia-eyes-17-billion-anthropic-chip-deal-but-the-stock-is-still-below-key-levels/)). Anthropic has filed no 8-K on the deal [Verified].
- **Nvidia's own guarantees.** The Q3 FY27 10-Q discloses $118.0B of maximum guarantee exposure [Verified] ([Nvidia 10-Q, Q3 FY2027](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm)). Of this:
  - $105.0B is the SB Energy/OpenAI residual value guaranty. It covers data-centre, power and transmission assets, not GPUs. It is phased in from FY2029 (which begins in calendar 2028), and OpenAI must reimburse Nvidia [Verified] ([Nvidia 8-K, 17 Aug 2026](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000069/nvda-20260817.htm)).
  - The remaining $3.5B (land, power and shell) and $9.5B (power and GPU systems), about $13B together, are what is plausibly effective today [Inference].

  The same 10-Q shows $32B of neocloud capacity purchase commitments, down from $36B in Q2. Nvidia shares in revenue only "if certain criteria are met". These are contingent purchase commitments, not revenue [Verified].
- **Oracle.** Oracle says it is "fully funded for its fiscal 2027 through fiscal 2030 investment cycle, excluding refinancing of existing debt". It reports IaaS revenue of $10.037B (+146%) and borrowings of $134.851B [Verified] ([Oracle 8-K Ex. 99.1](https://www.sec.gov/Archives/edgar/data/1341439/000119312526495937/orcl-ex99_1.htm)). It expects $45B of contracted customer-provided hardware [Verified]. That is the mirror image of Nvidia's plan: customers own the hardware and Oracle hosts it [Inference].
- **CoreWeave.** It signed a $4.347B non-recourse investment-grade term loan (DDTL 4.5) at SOFR+300, about 7.4% [Verified] ([CoreWeave 8-K](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000496/crwv-20261211.htm)). Its unsecured notes yielded about 14.5–17.9% in October–November [Reported] ([mlq.ai/Reuters](https://mlq.ai/news/coreweaves-2031-bonds-yield-179-as-its-shares-fall-10-in-the-ai-sell-off/)). Capital is available to contracted, ring-fenced structures, not to weak balance sheets [Inference].
- **Rates, memory and regulation.**
  - The FOMC raised rates 25bp to 4.00–4.25% on 9 December [Reported; not re-checked by our verifier] ([CNBC](https://www.cnbc.com/2026/12/09/fed-rate-decision-december-2026-live-updates.html)).
  - Micron's revenue rose 366% year on year to $63.613B [Verified] ([Micron Ex. 99.1](https://www.sec.gov/Archives/edgar/data/723125/000072312526000042/a2027q1ex991-pressrelease.htm)).
  - The BIS remote-access rule took effect on 19 November 2026. It requires licences for Brazil, Indonesia, Malaysia, Singapore and Thailand. Customers headquartered in those five countries were under 1% of Nvidia's revenue [Verified] ([Nvidia 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm)).
- **Governance.**
  - Huang resigned on 11 November over Code of Conduct violations and was reinstated on 22 November, announced 23 November [Verified] ([Nvidia 8-K, 22 Nov](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000090/nvda-20261122.htm)).
  - Nvidia filed an NT 10-Q on 4 December. It disclosed material weaknesses, withdrew its FY26 internal-control conclusions and opened a Taiwan shipment review. The 10-Q followed on 9 December [Verified] ([NT 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000095/q3fy27nt10-q.htm)).

  A compliance-led ownership model is partly a response to this governance record [Inference].

### 2.4 Claim-by-claim verification

| Transcript claim | What we found | Label | Correction |
|---|---|---|---|
| Nvidia "now pitching overseas clouds on a model where it owns the servers and shares the rental revenue" (presented as "out today") | Ownership policy: Huang, 10 Dec. Pricing terms: Bloomberg, 17 Dec | Verified (policy); Reported (terms) | The ownership policy was a week old. Only the pricing was new. "Overseas" means "regional cloud providers", which is undefined, and US deployments are under consideration |
| "Pitched as an anti-smuggling measure" | Stated rationale in Huang's remarks (Megaspeed, 19 Nov BIS rule). It builds on the July 2026 AI Compute Partnership | Verified (rationale); Inference (mixed motive) | Motive is compliance plus commercial |
| "More hardware on Nvidia's books" | Follows from ownership. No filing or accounting policy exists yet | Inference | Nothing is on the books yet. Lessor accounting is unconfirmed |
| "Recurring revenue model … chips go SaaS" | Host's phrase, echoed by Patel. Revenue accrues per *rented* hour with no disclosed minimum | Inference | It is a usage-based lease with a senior price claim, not subscription software |
| Starting "international … first with Vera Rubin" | VR200, non-US first; hyperscalers can still buy outright | Reported | Correct as reported |
| "First $5 of per GPU hour … goes to them" | Matches Bloomberg's ~$5 priority tranche. Terms preliminary; no Nvidia confirmation | Reported | Correct, but the unit (die or package) is undisclosed |
| "Next $3 go to … the cloud provider" | Host keeps the $5–$8 band, gross. Hosting costs ~$0.76/hr plus 10% of revenue | Reported (terms); Estimate (costs) | The $3 is before costs. The host loses money below ~$6.40/hr. Revenue above $8 is shared |
| "Recoup that cost … with the first $5" | $5 at 85% utilisation = $37.2k per GPU-year of gross revenue | Estimate | Recovers revenue, not value: base incremental NPV −$1.2k per GPU vs selling |
| "You don't … depress the price of compute" | Below $5 the host earns nothing, which creates a soft floor. The waterfall does not set market prices | Inference | Plausible, not mechanical |
| "A nice option … a tool in your toolbox" | Huang: Rubin offered to regional clouds "only under this framework" | Verified | Mandatory for regional clouds, not optional |
| Anthropic in talks with Goldman, Apollo, Blackstone for $17B | Bloomberg 16 Dec; headline names Goldman and Apollo; no 8-K | Reported | Blackstone's role unconfirmed; talks unsigned |
| "Nvidia backstopping up to 25%" | FT: up to 25% of the chips' *residual value* | Reported | $4.25B is a ceiling; likely exposure is far lower |
| Oracle "fully funded"; infrastructure +146% | Exact, with the qualifier "excluding refinancing of existing debt" | Verified | Add the refinancing qualifier |
| Oracle "roughly 135 billion in debt … one notch above junk" | $134.851B. S&P BBB- (one notch); Moody's Baa2 negative (two notches) | Verified (debt); Reported (ratings) | True at S&P only; plus $37.8B of lease liabilities |
| CoreWeave "closed a $4.3 billion investment grade loan" | $4.347B, entered 11 Dec, announced 14 Dec, ~7.4%, non-recourse except bad acts | Verified | Correct |
| CoreWeave bonds "yielding close to 11%" | ~14.5–15% mid-Oct; 17.91% on 25 Nov | Reported | Understates the stress |
| "Nvidia up more than 11%" | +11.75% to $137.77 from $123.28; still ~43% below the $243.37 high | Verified | Correct; causes were several (Anthropic, Lutnick, rental terms) |
| Micron "adjusted EPS 393 versus 3838" | Non-GAAP EPS $39.93; revenue $63.613B | Verified | Read $39.93 vs ~$38.4 consensus (consensus Reported) |
| "The Fed could continue to raise rates" | 25bp hike to 4.00–4.25% on 9 Dec | Reported | Consistent; unconfirmed by our verifier |
| Loopholes closed on Chinese firms "renting in … Malaysia and Singapore" | BIS remote-access rule, 19 Nov; licences for five countries "regardless of end-use" | Verified | Correct; Brazil, Indonesia and Thailand also covered |
| Policy to sell "nor less advanced chips" to China | No source found; Lutnick cited 127,000 H200s licensed | Reported (unconfirmed) | Not established policy |
| Huang's "ability to remain at the head of this company" | Resigned 11 Nov, reinstated 22 Nov; $1 salary to FY2028; ~$189M equity forfeited; SEC, DOJ, Commerce and state probes | Verified | Reinstated 22 Nov, not 23 Nov |

### 2.5 The $5/$3 arithmetic: what it gets right and what it omits

Patel's arithmetic is correct as far as it goes. The reported waterfall gives Nvidia a senior claim on price: at $8.60 per GPU-hour Nvidia gets $5.30 and the host $3.30 (with a 50/50 split above $8). If the price falls by a third, to $5.73, Nvidia's take falls 5.7% and the host's falls 77.8% [Estimate]. A revenue-share waterfall like this pays each party in order of seniority. Nvidia is paid first, and the host absorbs the first loss on price.

![Figure 7. The reported revenue-share waterfall: who gets each dollar of a GPU-hour.](../charts/07_revenue_share_waterfall.png)

The figure shows that, on the reported terms, the host's gross margin vanishes long before Nvidia's take is touched. If the host must cover its own costs, Nvidia's take bends below about $7.

What the arithmetic leaves out:

1. **Sharing above $8.** The split is undisclosed [Reported]. We assume 50%, the WSJ-reported share under the July programme [Reported]. In our base case the price starts at $8.00 and falls 18% a year, so the upper band never pays. Varying Nvidia's share between 30% and 70% leaves the M4 (own plus revenue share) result unchanged at −$1,230 per GPU (`models/sensitivity.py`) [Estimate]. The band matters only if Rubin rents stay high. Reported reserved quotes are $6.15–$12.11 [Reported] ([enzu/GetDeploying](https://enzu.com/nvidia-vera-rubin.php)). The show's sponsor, Silicon Data, put its B200 index at $5.93 on 10 October [Reported] ([IntuitionLabs](https://intuitionlabs.ai/articles/nvidia-ai-gpu-pricing-guide)).
2. **The terms are preliminary.** The reported terms were "still being negotiated", and Nvidia has not confirmed them [Reported]. The July programme was partly paused over antitrust concerns [Reported]. If hosts or regulators force the senior tranche down to $3, M4 falls to −$39.3k per GPU [Estimate].
3. **Host costs.** Hosting costs about $5,674 per GPU-year, or $0.76 per billable hour, plus 10% of revenue for sales and operations [Estimate]. On the reported terms the host breaks even at about $6.40/hr, or about $6.96 with a $0.50/hr margin [Estimate]. Our base price path is $8.00, $6.56, $5.38, $4.41 and $3.62. It is below $6.96 from year 2 and below $6.40 from year 3, and the host's survival-adjusted NPV under M4 is about −$4.3k per GPU at 13% [Estimate]. A version that keeps the host whole (M4c) lowers Nvidia's incremental NPV to −$26.4k [Estimate] (`models/unit_economics.py`).
4. **Volume.** Nvidia is senior on price, not on volume. At 70% utilisation with no take-or-pay commitment, M4 falls to −$24.2k [Estimate].
5. **Per-die or per-package.** A VR200 NVL144 rack counts 144 GPU dies across 72 packages. If "$5 per GPU-hour" means per die, Nvidia's take per package doubles to $10. M4 then rises to +$31.5k, but the host-constrained M4c is still −$19.8k [Estimate]. If the host leaves, the larger tranche is worth nothing [Inference].
6. **What Nvidia gives up.** Under M4, Nvidia collects about $167k of revenue over five years from a GPU it would sell for $75k, about 2.2 times as much [Estimate]. But the sale price already reflects that productivity. Discounted at a risk-adjusted 12%, owning is worth about the same as selling (−$1.2k), and payback against the forgone sale takes 3.8 years [Estimate]. Nvidia's cash outlay to own a GPU is about $66k: $21k of its own cost of goods plus $45k of non-Nvidia server content. The economic cost, however, is the $54k gross margin forgone [Inference].

Patel's own remark that "we're not in a demand constrained world" works against the model. If supply is the constraint, every GPU Nvidia keeps is a GPU it does not sell [Inference].

### 2.6 What the transcript gets right / wrong

**Right**
- Nvidia intends to retain ownership of Vera Rubin systems placed with regional clouds and take a senior rental tranche, and the $5/$3 split matches the reported waterfall [Verified policy; Reported terms].
- Oracle's funding statement, 146% IaaS growth and ~$135B of debt; CoreWeave's $4.3B loan; Nvidia's 11%+ gain; Micron's $63.6B revenue; the 19 November remote-access rule [Verified].
- Nvidia's balance sheet is increasingly the industry's financing tool [Inference].

**Wrong or incomplete**
- The ownership policy was not new on 17 December. It dates from Huang's 10 December remarks [Verified].
- For regional clouds the model is mandatory, not "a tool in your toolbox" [Verified].
- "Chips go SaaS" mislabels a usage-based lease. Nvidia's revenue depends on rented hours and on the host staying in business [Inference].
- The $3 band is gross. The host loses money below about $6.40/hr, so the $5 tranche may not hold for a GPU's whole life [Estimate].
- Revenue above $8 is shared, the terms are preliminary, and the GPU-hour unit is undefined [Reported].
- "Backstopping up to 25%" overstates the exposure. It is up to 25% of residual value, so $4.25B is a ceiling [Reported].
- CoreWeave's bonds yielded about 14.5–17.9%, not "close to 11%" [Reported].
- Micron's adjusted EPS was $39.93, not "393" [Verified].
- "One notch above junk" is true only at S&P [Reported].
- No source supports a ban on "less advanced chips" to China [Reported, unconfirmed].

Sources for this section: `sources/transcript_2026-12-17.txt`; `work/ws-transcript.md`; `work/verify-transcript.md`; `data/claim_verification_ledger.csv` (TRANSCRIPT-01 to -30); `data/verifier_added_facts.csv`; `work/model_results_digest.md`.
