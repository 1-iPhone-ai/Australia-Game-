# Nvidia: From Selling Compute to Owning Compute

**Recurring revenue, infrastructure ownership and economic value capture**

*Independent research report · Information cutoff 18 December 2026 · Historical scope FY2015–FY2027 · Forecast horizon 2027–2040*

> **How to read the evidence labels.** Every material claim carries one label. **[Verified]**: confirmed against a primary document (SEC filing, company release, government document). **[Reported]**: credible press or analyst reporting not confirmed against a primary document. **[Inference]**: our reasoning from verified or reported facts. **[Estimate]**: output of our models or arithmetic at stated assumptions. **[Speculative]**: a forecast or scenario. Model outputs are hypothetical; none is Nvidia guidance. Nothing here is investment advice.

## Executive summary

**The question.** On 17 December 2026 Bloomberg reported that Nvidia proposed to keep ownership of Vera Rubin servers placed with overseas cloud providers and take a senior share of their rental revenue — roughly the first $5 of every GPU-hour, with the cloud keeping revenue up to about $8 and anything above that shared [Reported]. Market commentary that day called it "chips going SaaS." We asked whether Nvidia is turning from a company that sells AI hardware once into one that owns compute and earns from it continuously, and whether that would create more value than selling.

**Final determination: a real but early and narrow shift, driven mainly by export-control compliance; not yet a structural transformation of how Nvidia makes money. Ownership raises the revenue Nvidia collects per GPU but, at market-consistent prices, not the value it creates. It beats selling only where Nvidia has an edge the buyer lacks — above all, access to customers who cannot legally buy.**

### Key findings

1. **The ownership policy is confirmed; the rental terms are not.** Jensen Huang's prepared remarks to the House Intelligence Committee on 10 December 2026 commit Nvidia to supply Vera Rubin to regional cloud providers only under a framework in which Nvidia retains ownership of the systems for their useful life, to prevent diversion to China [Verified]. The $5 / $8 waterfall, multi-year commitments, leaseback of idle capacity and possible U.S. use come from Bloomberg's report of preliminary, unconfirmed terms [Reported]. The commentary's "$5 to Nvidia, $3 to the cloud" arithmetic is correct but omits the shared band above $8 and the cloud's operating costs, and it treats preliminary terms as final [Inference].

2. **The bigger, verified change is Nvidia's balance sheet acting as financier, guarantor and capacity buyer.** At 25 October 2026 Nvidia disclosed $118.0B of maximum guarantee exposure, of which only about $13B is plausibly effective today; $32B of contingent commitments to buy capacity from neoclouds that it supplies; $28B of its own cloud service agreements; $74B of data-centre leases not yet commenced; about $65.5B of non-marketable equity stakes, largely in customers and partners; and $390B of supply commitments [Verified]. These instruments support sales. They do not yet make Nvidia an owner-operator of compute at scale [Inference].

3. **Today the scale is small.** Customers headquartered in the five countries newly subject to licence requirements were under 1% of revenue [Verified]. One broker estimate puts the business that could move to rentals at about $31B a year, roughly 4% of FY2028 revenue [Reported]. The last official software and services run-rate was about $1.5B (November 2024) [Verified]. Owned compute is, for now, economically negligible next to roughly $424B of FY2027 revenue, nearly all of it one-time hardware sales [Estimate].

4. **Ownership multiplies the revenue Nvidia collects per GPU — about 2.2× over five years under the reported terms ($167k versus a $75k sale)** [Estimate]. But revenue is not value. When the hardware's sale price already reflects its rental value — our market-consistent base, at which an outside buyer paying $120k all-in earns about 13% — and five years of rents are discounted for their risk (12%), owning is roughly equal to selling: −$1.2k per GPU under the reported waterfall, −$5.9k if Nvidia operates the capacity itself [Estimate]. The "headline" case behind market enthusiasm (+$26k per GPU) depends mainly on discounting risky rents as if they were AA-rated cash [Estimate].

5. **The reported terms carry a structural flaw: the host cloud loses money once rental prices fall below about $6.40 per GPU-hour.** With prices falling 18% a year from $8, that happens in the third year — and the second year's $6.56 is already below the ~$6.96 the host needs to earn even a modest margin. If Nvidia's take must flex so the host can cover its costs plus a modest margin, owning is worth about $26k per GPU *less* than selling [Estimate]. In a correlated Monte Carlo simulation, owning beats selling in 21% of draws under the reported terms and 9% under incentive-compatible terms [Estimate].

6. **This is the classic lease-versus-buy equivalence (Miller–Upton): owning creates value only through frictions.** The frictions that can favour Nvidia are cheaper capital than its customers (worth about $9k per GPU against an owner with a 13% cost of capital, but only about $3k against a contracted, investment-grade-financed neocloud at about 10%), information about real utilization and residual values, keeping used GPUs from undercutting new ones, and — decisively — **reaching customers who cannot legally buy**. Where ownership competes with no sale at all, it is worth roughly $28–53k per GPU [Estimate].

7. **At company level, ownership at scale is a capital-intensive bet with a long J-curve.** In our base scenario Nvidia retains 3% of data-centre output in 2027 rising to 8% by 2035; recurring revenue reaches 13% of revenue by 2040; cumulative free cash flow is $183B lower over 2027–2032; the owned fleet's net book value reaches $332B; and value falls by $263B at a 12% discount rate [Speculative]. The answer flips positive (+$101B) only if owned GPUs serve demand Nvidia could not otherwise reach. A conditional "accelerated" path — ownership spreading beyond export-controlled markets — could make half of revenue recurring by 2040 and add about $2.5T of value at 12% (about $1.7T if host clouds must be kept whole), but needs a $2.8T owned fleet [Speculative]. An "overreach" path that retains at scale and meets a price bust destroys about $2.7T [Speculative].

8. **What would make this structural.** Ownership extended beyond markets where export controls require it (for example to U.S. or allied neoclouds); at least 10% of data-centre shipments retained; rental and revenue-share income at 10–15% of revenue; a separately disclosed rental line or lessor accounting; all sustained for three years or more. What would reverse it: location-verification rules that make sales compliant again, hosts renegotiating the $5 senior tranche, GPU-hour prices sustained below $5, or antitrust action against bundling ownership with supply [Inference].

9. **On productive-asset ownership in general:** the hypothesis that "selling a productive asset monetizes its transfer; retaining ownership creates an opportunity to monetize its productivity repeatedly" is **true but incomplete**. A competitive sale price already capitalizes the asset's expected productivity; monetizing it repeatedly adds value only for an owner with an edge, and the owner also inherits the asset's depreciation and obsolescence. In AI infrastructure the value has gone to the owner of the **bottleneck** — Nvidia earns a ~75% gross margin selling chips, while the largest neocloud owners of those chips earn single-digit operating margins — not to the owner of the depreciating hardware [Inference].

### Scorecard: the six questions

| Question | Answer | Confidence |
|---|---|---|
| Is Nvidia undergoing a structural business-model transformation? | Not yet. A compliance-driven ownership framework for regional clouds, layered on a large and growing financing/guarantee role. Structural only if the thresholds in finding 8 are crossed. | High on the facts; medium on direction |
| Can ownership increase lifetime value capture per GPU? | Revenue: yes (~2.2× the sale price over five years). Economic value: only with an edge — not at market-consistent prices. | Medium–high |
| How large could the recurring opportunity become? | ~2% (conservative) to ~13% (base) of revenue by 2040; ~50% only on a conditional accelerated path. | Low (scenarios) |
| Is ownership superior to one-time sales? | Only for otherwise-unreachable customers, with cheaper capital, or with information/pricing advantages; inferior where it replaces a sale and hosts must be kept whole. | Medium |
| Long-term implications for profitability and competitive position | Lower margins, ROIC and near-term free cash flow; deeper lock-in in capital-poor regional markets; more conflict with cloud customers and more antitrust exposure. | Medium |
| What does it reveal about productive-asset ownership? | Value accrues to whoever controls the scarce input and bears the least risk per dollar of return, not to whoever holds title. | Medium–high |

## 1. Objective, scope and method

### 1.1 Objective
We set out to establish whether Nvidia is moving from selling AI hardware once to owning computing infrastructure and earning from it continuously; to measure the economics of that choice per GPU and for the company; and to test what it implies about the economics of owning productive assets. The catalyst was a live financial programme broadcast on 17 December 2026, whose claims we treated as leads to verify, not as evidence.

### 1.2 Scope
- **Information cutoff:** 18 December 2026. Later events are not reflected.
- **History:** Nvidia fiscal years 2015–2026 (years end in late January; FY2026 ended 25 January 2026) and quarters through Q3 FY2027 (ended 25 October 2026).
- **Forecasts:** calendar years 2027–2040 (Nvidia's fiscal year is roughly the calendar year plus one).
- **Unit of analysis:** one Vera Rubin GPU package (72 per NVL72 rack). Where reports price "per GPU-hour" without saying whether a GPU means a package or a die, we flag the ambiguity; it matters by a factor of two.

### 1.3 Method
1. **Research.** Nine workstreams — transcript claims, business-model evolution, infrastructure ownership, AI-infrastructure financing, value capture, historical financials, competition, long-term forecasting, and the economics of ownership — each produced notes and a structured list of claims with sources (293 claims in total).
2. **Independent verification.** A separate verifier for each workstream tried to refute every claim, re-reading primary documents (chiefly SEC EDGAR filings) and recording a verdict, corrected wording and final evidence label. No claim was refuted outright; 107 needed correction and 30 could not be independently confirmed (Appendix A). Where a verifier corrected a researcher, this report uses the corrected version.
3. **Datasets.** Annual and quarterly Nvidia financials were built from 10-K and 10-Q filings and checked for internal consistency and against the filings.
4. **Models.** A per-GPU model compares five ways to monetize one GPU; a sensitivity module stress-tests it; a cohort model projects company-level scenarios against a sell-only counterfactual (Appendix C).
5. **Adversarial review.** The first version of the models was recalculated independently and attacked by an economic and a strategic red team. Their objections changed the conclusions: the headline advantage of ownership in the first version came mostly from a low discount rate and from pricing the hardware below its rental value. The revised models (v2) were then recalculated again from a written specification.
6. **Synthesis.** Each section states its conclusion first, labels its evidence, and separates verified facts from inference and from forecasts.

### 1.4 What we could not do
- Bloomberg's 17 December report is paywalled; its terms are known from secondary summaries and are preliminary.
- Nvidia has disclosed no rental revenue, no owned-fleet size and no contract terms for the regional-cloud framework.
- Some press, market and analyst claims could not be re-checked because news hosts were unreachable from the research environment; they are labelled [Reported].
- Forecasts to 2040 are scenarios, not predictions. They are most useful for showing which assumptions decide the answer.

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

## 3. Business model evolution, 2015–2026

Between FY2015 and FY2026 Nvidia changed what it sells and who it sells to. How it is paid did not change: almost all revenue still comes from one-time sales in which title to hardware passes to the customer at shipment. The products grew from gaming boards to rack-scale data-centre systems. Revenue rose about 46-fold, and Data Center went from 6.8% of revenue to 89.7% [Verified]. Nvidia tried three times to sell software and services on a recurring basis: NVIDIA AI Enterprise, DGX Cloud and DGX Cloud Lepton. None of these is disclosed as a separate revenue line [Verified]; that none became material is our reading [Inference]. The larger change after 2023 is on the balance sheet. Nvidia has become an equity investor in its customers, a buyer of their capacity, a guarantor of their facilities and a bond issuer, all to keep its hardware sales financed [Verified]. Retaining ownership of deployed compute, announced in December 2026 for regional cloud providers, is the latest step in that sequence. It does not yet appear in any filing [Inference].

### 3.1 The numbers: an asset-light hardware seller at very large scale

**Conclusion: Nvidia's financial history is a story of growth in hardware sales at rising margins, with almost no capital tied up in productive assets.** Table 3.1 gives the record at two-year intervals and for each of the last four years, from the 10-K filings, plus our estimate for FY2027.

**Table 3.1. Nvidia financial history, FY2015–FY2027E (fiscal years end late January; $B unless stated)**

| Fiscal year | Revenue ($B) | Data Center revenue ($B) | DC share (%) | GAAP gross margin (%) | Operating income ($B) | FCF, OCF − capex ($B) | Capex ($B) | Capex (% of revenue) |
|---|---|---|---|---|---|---|---|---|
| FY2015 | 4.7 | 0.3 | 6.8 | 55.5 | 0.8 | 0.8 | 0.1 | 2.6 |
| FY2017 | 6.9 | 0.8 | 12.0 | 58.8 | 1.9 | 1.5 | 0.2 | 2.5 |
| FY2019 | 11.7 | 2.9 | 25.0 | 61.2 | 3.8 | 3.1 | 0.6 | 5.1 |
| FY2021 | 16.7 | 6.7 | 40.2 | 62.3 | 4.5 | 4.7 | 1.1 | 6.8 |
| FY2023 | 27.0 | 15.0 | 55.6 | 56.9 | 4.2 | 3.8 | 1.8 | 6.8 |
| FY2024 | 60.9 | 47.5 | 78.0 | 72.7 | 33.0 | 27.0 | 1.1 | 1.8 |
| FY2025 | 130.5 | 115.2 | 88.3 | 75.0 | 81.5 | 60.9 | 3.2 | 2.5 |
| FY2026 | 215.9 | 193.7 | 89.7 | 71.1 | 130.4 | 96.7 | 6.0 | 2.8 |
| FY2027E | ~423.7 | ~392.6 | ~92.7 | ~73.9 | ~276.7 | ~164 | ~13.3 | ~3.1 |

Sources: `data/nvidia_annual_FY2015_FY2026.csv` and `data/nvidia_quarterly_FY2025Q1_FY2027Q3.csv`, compiled from each year's 10-K (e.g. [FY2015 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581015000036/nvda-2015x10k.htm), [FY2026 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm)). FY2015 Data Center revenue is from the [FY2016 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581016000205/nvda-2016x10k.htm), the first filing with market-platform tables. FY2015–FY2026 values are [Verified]. FY2027E is our [Estimate]. It adds Q1–Q3 FY2027 actuals (revenue $293.7B, Data Center $271.9B, OCF $122.7B, capex $8.9B) to the Q4 guidance midpoint in the [Q3 FY2027 release](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm): revenue $130.0B, gross margin 71.5%, GAAP opex about $11.0B. We assume Q4 Data Center share at the Q3 level (92.9%), Q4 capex at the Q3 level ($4.4B) and Q4 free cash flow at the nine-month FCF margin (38.8%).

Five points stand out.

- **Growth came from the data centre.** Revenue grew at a 41.7% compound annual rate from FY2015 to FY2026, and Data Center revenue at 79.2% [Verified]. Data Center passed half of revenue in FY2023 [Verified]. It reached 92.6% in the first nine months of FY2027 and 92.9% in Q3 alone ([Q3 FY2027 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm)) [Verified].
- **Margins rose as the product moved up the stack.** GAAP gross margin moved from 55.5% (FY2015) to 75.0% (FY2025). FY2026's 71.1% includes a $4.5B H20 charge [Verified]. Q4 FY2027 is guided at 71.0–72.0% [Verified]. Nvidia attributed the Q3 dip to the initial Rubin ramp but gave no driver for the Q4 guide [Verified]. Our FY2027E of ~73.9% is a blend of nine months at ~74.9% and the guided Q4 [Estimate].
- **FY2027 growth is flattered by the calendar.** FY2027E revenue of ~$423.7B is +96% year on year. Q4 is a 14-week quarter, so like-for-like growth is about +92% ([Q3 FY2027 release](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm)) [Estimate].
- **Capital intensity stayed low.** Capex was 1.7–6.8% of revenue every year from FY2015 to FY2026 [Verified]. Cumulative capex over those twelve years was $16.4B, against $214.9B of cumulative free cash flow (operating cash flow minus capex) and $103.1B of buybacks and dividends [Verified]. Net PP&E was 5.0% of total assets at the end of FY2026 [Verified].
- **Capex is starting to rise.** Nine-month FY2027 capex of $8.9B already exceeds all of FY2026 ($6.0B). Net PP&E rose 85% in nine months, to $19.2B ([Q3 FY2027 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm)) [Verified]. At ~3% of revenue it is still small. It is not yet the capital profile of a company that owns a compute fleet [Inference].

![Figure 1. Nvidia revenue by market, FY2015–FY2027E ($B).](../charts/01_revenue_mix_history.png)

Take from Figure 1 that Data Center went from a rounding error to almost all of revenue in under a decade.

![Figure 2. Revenue, free cash flow and capex, FY2015–FY2026 ($B).](../charts/02_cash_history.png)

Take from Figure 2 that the capex line barely leaves zero while revenue and free cash flow rise steeply: through FY2026 Nvidia earned its returns by selling productive assets, not by holding them.

### 3.2 Six overlapping phases

**Conclusion: each phase widened what Nvidia sells or the help it gives buyers to pay for it, but until December 2026 none changed who owns the hardware after delivery.** The phases overlap. Cloud service agreements began in 2H FY2023, and the CoreWeave backstop and the reported Lambda leaseback date from 2025, so this is not a strict sequence [Inference].

**Table 3.2. Phases of Nvidia's business model, 2015–2026**

| Phase | Period | How Nvidia was paid | Defining evidence | Label |
|---|---|---|---|---|
| 1. Chip and board seller | FY2015–FY2016 | One-time sale of GPUs, add-in boards and Tegra SoCs; gaming 44% of revenue | Segments "GPU" and "Tegra"; Datacenter $317M ([FY2016 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581016000205/nvda-2016x10k.htm)) | Verified |
| 2. Data-centre accelerator and appliance seller | Apr 2016–FY2020 | One-time sale of accelerators and complete systems | DGX-1 appliance at ~$129,000 ([Nvidia, 5 Apr 2016](https://nvidianews.nvidia.com/news/nvidia-launches-world-s-first-deep-learning-supercomputer)); Volta Tensor Core GPU, 2017 | Verified |
| 3. Full-stack platform with a software ambition | Apr 2020–FY2023 | Hardware sale plus networking; first subscription software | Mellanox closed 27 Apr 2020, ~$7.0B ([8-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581020000052/form8-kmellanoxclosing.htm)); AI Enterprise GA, Aug 2021 | Verified |
| 4. Rack-scale systems vendor with cloud experiments | 2H FY2023–FY2026 | Hardware sale; Nvidia also rents capacity back from its own customers | Cloud service agreements from $2.23B (Jan 2023); DGX Cloud (Mar 2023); GB200 NVL72 racks; CoreWeave $6.3B backstop (Sep 2025) | Verified |
| 5. Balance-sheet financier, guarantor and capacity buyer | FY2026–Q3 FY2027 | Hardware sale, supported by equity stakes, guarantees, backstop purchases and an optional revenue share | Q2 FY2027 "new business model"; $118.0B maximum guarantees; $25B notes ([Q3 FY2027 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm)) | Verified |
| 6. Retained ownership for regional clouds | Announced 10 Dec 2026 | Rent: reportedly the first ~$5 per GPU-hour, with a share above ~$8 | Huang's prepared remarks; Bloomberg's preliminary terms | Verified (statement) / Reported (terms) |

### 3.3 The unit of sale kept getting bigger

**Conclusion: Nvidia captured more of each data-centre dollar by selling larger units, not by changing the transaction.** The unit of sale went from a board, to the DGX appliance (2016), to HGX baseboards for server makers, to the liquid-cooled GB200/GB300 NVL72 rack with 36 Grace CPUs and 72 Blackwell GPUs (2024–25), to Vera Rubin NVL72, which was shipping in Q3 FY2027 [Verified]. Along the way Nvidia added networking through Mellanox, its own CPUs (Grace, then Vera), and NVLink switches. Networking alone was $31.4B of FY2026 Data Center revenue, up from $3.7B in FY2023 ([FY2026 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm)) [Verified].

Press estimates put a GB200 NVL72 rack at about $3M ([TweakTown/HSBC](https://www.tweaktown.com/news/98292/nvidias-new-gb200-superchip-costs-up-to-70-000-full-b200-nvl72-ai-server-3-million/index.html)). Analyst estimates put a Vera Rubin NVL72 rack at $7.8M (Morgan Stanley, [PC Gamer](https://www.pcgamer.com/hardware/a-single-nvidia-vera-rubin-rack-is-estimated-to-cost-usd7-803-148-with-over-usd2-million-of-that-figure-spent-on-memory-alone)) to $9.1M (Bernstein, [Digital Citizen](https://www.digitalcitizen.life/nvidia-vera-rubin-rack-pricing-could-climb-as-hbm4-memory-costs-surge/)), with DigiTimes at up to $8.8M ([Tom's Hardware](https://www.tomshardware.com/tech-industry/artificial-intelligence/price-of-nvidias-vera-rubin-nvl72-racks-skyrockets-to-as-much-as-usd8-8-million-apiece-but-server-makers-margins-will-be-tight-nvidia-is-moving-closer-to-shipping-entire-full-scale-systems)) [Reported]. Older press figures as low as ~$5M exist. Our model's all-in $120k per GPU implies ~$8.6M per rack [Estimate]. Each step still ended in a transfer of title and revenue recognised at shipment [Verified]. From Q1 FY2027 Nvidia reports Data Center as Hyperscale and ACIE (AI Clouds, Industrial & Enterprise), plus Edge Computing. Its reportable segments are unchanged ([Q1 FY2027 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000052/nvda-20260426.htm)) [Verified]. ACIE, the bucket that holds neoclouds and sovereign customers, grew 195% year on year in Q3 FY2027 to $47.5B, 44.1% of Data Center ([Q3 FY2027 CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)) [Verified]. These are the customers whose financing Nvidia increasingly supports (§3.5).

### 3.4 Software and services: three attempts at recurring revenue

**Conclusion: CUDA and Nvidia's software make the hardware hard to replace, but software and services have never been a material disclosed revenue stream. Nvidia's attempt to sell GPU-hours under its own brand was scaled back.**

**NVIDIA AI Enterprise.** Nvidia released its enterprise software suite on 24 August 2021, priced from $2,000 per CPU socket per year ([Nvidia](https://nvidianews.nvidia.com/news/global-availability-of-nvidia-ai-enterprise-makes-ai-accessible-for-every-industry)) [Verified]. At its March 2022 Investor Day it described a ~$1T long-term opportunity that included $150B for AI Enterprise software ([The Register](https://www.theregister.com/2022/03/25/nvidia_trillion_dollar_revenue/)) [Reported]. List pricing moved to $4,500 per GPU per year, or $1 per GPU-hour in cloud marketplaces ([The Register, Aug 2024](https://www.theregister.com/2024/08/06/nvidia_software_empire/)) [Verified as of 2024–25; current price unconfirmed].

Nvidia has given only two official run-rates:
- about $1B annualised for "software and services" on the Q4 FY2024 call, 21 February 2024 ([Nasdaq](https://www.nasdaq.com/articles/nvidia-is-already-making-waves-outside-of-semiconductors.-heres-the-companys-latest)) [Verified];
- $1.5B annualised for "software, service and support" on 20 November 2024, with an expected FY2025 exit rate above $2B ([call transcript via AOL](https://www.aol.com/finance/nvidia-nvda-q3-2025-earnings-020011460.html)) [Verified].

Nvidia never confirmed that the >$2B exit rate was reached. We found no later official figure [Inference]. Even at $2B, software would be about 1.5% of FY2025 revenue and about 0.5% of FY2027E revenue [Estimate]. The FY2026 10-K still warns that Nvidia "may fail to sell any meaningful standalone software or services" ([FY2026 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm)) [Verified].

**DGX Cloud, a branded GPU rental.** GeForce NOW, launched as a paid service in February 2020, was Nvidia's first scaled consumer subscription running on GPUs it hosted ([Nvidia blog](https://blogs.nvidia.com/?p=44641)) [Verified]. The enterprise equivalent, DGX Cloud, launched on 21 March 2023 at $36,999 per month for an eight-GPU instance, first hosted on Oracle ([Nvidia](https://nvidianews.nvidia.com/news/nvidia-launches-dgx-cloud-giving-every-enterprise-instant-access-to-ai-supercomputer-from-a-browser)) [Verified]. DGX Cloud ran on capacity Nvidia rented from cloud providers. In FY2023, several of those providers bought Nvidia hardware "to support multi-year cloud service agreements" for Nvidia's own offerings ([FY2023 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581023000017/nvda-20230129.htm)) [Verified]. In effect, Nvidia sold GPUs and then rented them back [Inference].

Commitments under these cloud service agreements grew from $2.23B (January 2023) to $10.9B (January 2025), $27B (January 2026) and $28B (October 2026) [Verified]. Their stated purpose shifted over the same period:
- "R&D… and DGX Cloud offerings" in the [Q3 FY2026 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581025000230/nvda-20251026.htm) (October 2025), the last filing that names DGX Cloud;
- "research and development efforts" in the FY2026 10-K, which also dropped DGX Cloud from the segment definition;
- "open models, such as NVIDIA Nemotron, Cosmos, and GR00T, and our autonomous vehicle software" in the [Q2 FY2027 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000075/nvda-20260726.htm) [Verified].

The Information reported a step back from competing with AWS and Azure in September 2025 and a reorganisation in December 2025 ([Tom's Hardware](https://www.tomshardware.com/tech-industry/nvidia-steps-back-from-dgx-cloud); [Tom's Hardware](https://www.tomshardware.com/tech-industry/nvidia-restructures-dgx-cloud-team-refocuses-cloud-efforts-internally)) [Reported]. Nvidia disputed that characterisation [Reported].

**DGX Cloud Lepton, a marketplace rather than a cloud.** Lepton, announced 19 May 2025, sends developers to GPU capacity at partner clouds (CoreWeave, Crusoe, Lambda, Nebius and others, later AWS and Azure) ([Nvidia](https://nvidianews.nvidia.com/news/nvidia-announces-dgx-cloud-lepton-to-connect-developers-to-nvidias-global-compute-ecosystem)) [Verified]. Nvidia acts as an aggregator here. It does not own the capacity, and no revenue from Lepton is disclosed [Verified]. We could not confirm whether Lepton is still operating after the reorganisation [Inference].

Together these attempts show that Nvidia can run cloud services and is a very large buyer of GPU-hours ($28B committed), but that a retail Nvidia cloud ran into channel conflict with its largest customers and did not scale [Inference]. Recent software moves look more like platform investments than recurring-revenue lines: Run:ai (closed December 2024), the Groq and Poolside licences, and the ~$11.9B agreement to acquire Hugging Face, with closing expected in 1H 2027 ([8-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000078/nvda-20260902.htm)) [Verified].

### 3.5 2023–2026: the balance sheet becomes part of the sale

**Conclusion: the business-model change that is verified in filings is financial. Nvidia now lends its balance sheet to customers through equity, guarantees, backstop purchases and payment terms, so that they can keep buying hardware.** Each of the instruments below was disclosed in the [Q3 FY2027 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) and [CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm) unless stated [Verified].

- **Equity in customers and financiers.** Non-marketable equity securities rose from $0.3B (FY2023) to $22.3B (FY2026) and $65.5B at 25 October 2026. Total equity investments were $114B, with $20B more committed. The 10-Q describes the investees as "frontier labs, infrastructure financiers and other private companies". $3.9B is held as equity-method stakes in infrastructure financiers [Verified]. Q3 FY2027 included a $1.8B impairment on the non-marketable book [Verified].
- **Capacity backstops.** In September 2025 Nvidia agreed to buy CoreWeave's residual unsold capacity through April 2032, under a $6.3B order ([CoreWeave 8-K](https://www.sec.gov/Archives/edgar/data/1769628/000176962825000047/crwv-20250909.htm)) [Verified]. It also reportedly agreed a ~$1.5B leaseback of about 18,000 GPUs from Lambda ([Tom's Hardware](https://www.tomshardware.com/tech-industry/artificial-intelligence/nvidia-signs-usd1-5-billion-deal-with-cloud-startup-lambda-to-rent-back-its-own-ai-chips-18-000-gpus-will-be-leased-over-4-years-as-lambda-gears-up-for-its-ipo)) [Reported].
- **The "new business model" with neoclouds.** In Q2 FY2027 Nvidia "introduced a new business model" in which neoclouds buy Nvidia infrastructure and Nvidia commits to roughly six-year cloud service agreements. "If certain criteria are met, we will participate in revenue share generated by the [clouds] from third-party customers, which may contribute to revenue in the future" ([Q2 FY2027 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000075/nvda-20260726.htm)) [Verified]. Commitments fell from $36B to $32B in Q3. They take effect only once the neocloud has financing and the capacity is accepted, and "the substantial majority" had not yet taken effect [Verified]. These are contingent purchase commitments, not revenue. Nvidia still books the upfront hardware sale [Verified].
- **Guarantees.** Maximum guarantee exposure was $118.0B [Verified], made up of:
  - $3.5B of land, power and shell guarantees for neoclouds, partly offset by $712M of partner escrow;
  - $9.5B of credit support for two variable-interest entities, one developing power infrastructure and one acquiring GPU systems leased to a third party;
  - a $105B residual value guaranty to SB Energy for the OpenAI-tenanted PORTS-Pike campus ([8-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000069/nvda-20260817.htm)).

  The SB Energy guaranty covers data-centre, power and transmission assets, not GPUs. It is phased in from FY2029 (which begins in calendar 2028), and OpenAI must reimburse Nvidia [Verified]. Exposure that is plausibly effective today is about $13B [Inference].
- **Leases, supply and debt.** Nvidia had $74B of data-centre leases not yet commenced, with terms up to 20 years, including leases it expects to reassign to third parties [Verified]. Supply commitments were $390B, mainly memory and manufacturing capacity [Verified]. Nvidia issued $25.0B of senior notes in June 2026 ([8-K](https://www.sec.gov/Archives/edgar/data/1045810/000119312526275783/d48176d8k.htm)), taking debt from $8.5B to $32.4B [Verified]. In August 2026 it signed MoUs with capital providers for financing platforms intended to mobilise more than $500B, with optional "limited residual-value support" [Verified]. The "up to 25%" cap comes from media relaying Huang ([TheNextWeb](https://thenextweb.com/news/nvidia-credit-risk-eases-huang-500bn-plan)) [Reported].
- **Payment terms.** Receivables reached $81.0B, or 64 days of sales, partly because of "extended payment terms on large, multi-quarter agreements with certain investment-grade customers", ranging from 90 days to one year [Verified].

![Figure 4. Non-marketable equity stakes in customers and partners, by quarter ($B).](../charts/04_strategic_investments.png)

Take from Figure 4 that Nvidia's private stakes in its own ecosystem rose about nineteenfold in seven quarters, from $3.4B at the end of FY2025 to $65.5B, most of it after FY2026, which puts customer risk on Nvidia's balance sheet well before any owned fleet appears.

**December 2026: retained ownership.** On 10 December 2026, Huang's prepared remarks to a closed session of the House Intelligence Committee said that complete systems supplied to regional cloud providers "will remain Nvidia's property for their entire useful life". Vera Rubin would be offered to those providers only on that basis ([Tom's Hardware](https://www.tomshardware.com/tech-industry/big-tech/nvidia-to-tackle-chip-smuggling-by-leasing-advanced-ai-chips-to-regional-cloud-providers-rather-than-selling-them-end-to-end-compliance-business-model-means-nvidia-will-retain-ownership-of-chips-for-entire-useful-lifespan-starting-with-vera-rubin); [TechTarget](https://www.techtarget.com/news/nvidia-to-retain-ownership-of-ai-systems-sold-to-regional-cloud-providers/877117/)) [Verified]. The stated motive is to prevent diversion of chips, following the Megaspeed case and the 19 November 2026 BIS rule that requires licences for Brazil, Indonesia, Malaysia, Singapore and Thailand [Verified]. Customers headquartered in those five countries were under 1% of revenue [Verified].

Bloomberg's preliminary terms, all from one anonymous-source report, are [Reported]:
- Nvidia takes the first ~$5 per GPU-hour;
- the host cloud keeps revenue up to ~$8;
- revenue above ~$8 is shared;
- commitments are multi-year;
- some US deployments are under consideration ([Finimize](https://finimize.com/content/nvidia-wants-to-own-overseas-servers-and-split-cloud-revenue)).

Dell closed down 8.85% on 11 December ([Trefis](https://www.trefis.com/stock/dell/articles/634625/what-sent-dell-stock-lower-on-friday/2026-12-14)) [Verified]. StoneX estimated that about $31B a year, ~4.2% of FY2028 revenue, could move from upfront sales to rentals ([Reuters via US News](https://money.usnews.com/investing/news/articles/2026-12-11/analysis-nvidia-trades-chip-sales-for-rentals-taking-on-risks-of-aging-hardware)) [Reported].

No SEC filing through the Q3 FY2027 10-Q contains lessor accounting, rental revenue or language about retaining title [Inference, from verifier text search].

### 3.6 What has and has not changed in how Nvidia gets paid

**Conclusion: the way Nvidia gets paid is essentially unchanged since 2015. The size of the risk it takes to keep getting paid has changed a great deal.**

**Table 3.3. How Nvidia gets paid: FY2015 versus late 2026**

| Dimension | FY2015 | Q3 FY2027 / December 2026 | Changed? |
|---|---|---|---|
| Revenue event | Title passes at shipment | Title passes at shipment; revenue share only "if certain criteria are met" | No [Verified] |
| Unit of sale | Chip or board | Rack-scale system and "AI factory" platform | Yes [Verified] |
| Disclosed recurring base | None | RPO on contracts over one year $3.9B, ~1.1% of LTM revenue of $361.8B; last software run-rate $1.5B (Nov 2024) | Marginally (amounts [Verified]; share of revenue [Estimate]) |
| Owned, revenue-earning compute | None | Announced for regional clouds; none in filings | Not yet [Inference] |
| Balance-sheet role | Supplier | Equity holder, guarantor (max $118.0B), capacity buyer ($28B internal-use plus $32B contingent), bond issuer | Yes [Verified] |
| Capital intensity | Capex 2.6% of revenue | Capex 3.0% of revenue (9M FY2027) | Slightly [Verified] |
| Customer concentration | Diverse gaming channel | Four direct customers at 13%, 12%, 12% and 11% of 9M FY2027 revenue | Yes [Verified] |

Sources: [FY2015 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581015000036/nvda-2015x10k.htm); [Q3 FY2027 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm).

Three points follow.

1. **Recurring revenue is tiny.** Contracted multi-year revenue of $3.9B is small next to $518B of outbound scheduled commitments and $118.0B of maximum guarantees [Verified]. The flows that recur in Nvidia's accounts today run outward, as purchase commitments, leases and guarantees. Inward revenue is still one-off [Inference].
2. **Financing has replaced ownership as the bridge to customers.** Nvidia took on credit, utilisation and residual-value risk through the instruments in §3.5 while keeping the high-margin upfront sale. Before December 2026 it took none of the depreciation [Inference]. Owned compute currently adds approximately zero to Nvidia's economics [Inference].
3. **Ownership, if it scales, would change the accounts sharply.** Each 10% of Data Center volume moved to an owned model would defer about $33B a year of upfront revenue. That is about 445,000 GPUs a year at $75k of Nvidia content each. On the unit model's basis of $66k of Nvidia cash outlay per GPU (Nvidia's own ~$21k cost plus ~$45k of third-party server content), it would need about $29B a year of capital, roughly 2.9 times last-twelve-months capex of $10.1B. Nvidia's own manufacturing cost alone would be about $8.4–9.7B a year, 0.8–1.0 times LTM capex, but that figure leaves out the server content Nvidia would also have to buy [Estimate]. The unit economics are set out in the ownership-economics sections that follow.

### 3.7 Governance: the NT 10-Q and material weaknesses

**Conclusion: the controls environment matters for an ownership model, because that model depends on compliance monitoring, and Nvidia has just disclosed control failures.** Nvidia filed a notice of late filing (NT 10-Q) on 4 December 2026 ([NT 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000095/q3fy27nt10-q.htm)) [Verified]. It disclosed material weaknesses in internal control over financial reporting: tone at the top, failure to report relationships, and failure to escalate Speak Up hotline reports [Verified]. It said that management's FY2026 conclusion on internal control and PwC's opinion on it should no longer be relied on, and neither should the disclosure-control conclusions for Q1 and Q2 FY2027 [Verified]. It was also re-evaluating certain shipments of controlled products in Taiwan [Verified]. The Q3 10-Q followed on 9 December and concluded that disclosure controls were not effective [Verified].

These disclosures followed a board investigation, begun 8 November, into Huang's relationship with a former Megaspeed executive. Huang resigned on 11 November, with Colette Kress as interim CEO, and was reinstated on 22 November, announced 23 November ([8-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000082/nvda-20261111.htm); [release](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000090/nov23pressrelease.htm)) [Verified]. The board created a National Security and Export Control committee and a Chief Compliance Officer role [Verified].

We read the December ownership framework partly as a governance response: keeping title is a way to show regulators that Nvidia can control where its chips end up [Inference]. The same history shows that Nvidia's compliance controls had gaps until recently, and an ownership model that relies on inspections and location verification inherits that risk [Inference].

*Sources for this section: `work/ws-bizmodel.md`, `work/verify-bizmodel.md`, `work/ws-history.md`, `work/verify-history.md`, `data/nvidia_annual_FY2015_FY2026.csv`, `data/nvidia_quarterly_FY2025Q1_FY2027Q3.csv`, `data/claim_verification_ledger.csv`.*

## 4. Nvidia as owner, lessee, guarantor and financier

**Conclusion: Nvidia already carries a large amount of AI-infrastructure risk, but almost none of it comes from owning compute.** At 25 October 2026 Nvidia held $114B of equity investments, $20B of equity commitments and $118.0B of maximum guarantee exposure [Verified] ([Nvidia 10-Q, Q3 FY2027](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm)). Counted once, its unfunded credit-type exposure to customers is about $170B gross, or 0.64 times shareholders' equity of $266.7B. Of the guarantees, only about $13B is plausibly in force today [Inference]. Revenue-earning compute that Nvidia owns is approximately zero [Inference]. Today Nvidia is a financier and guarantor that is preparing to become an owner.

### 4.1 One direction, six rungs

**Since 2023, each step has given up part of the upfront sale for a claim on the asset's later cash flows, and has added to the asset risk Nvidia carries.** The corrected order of steps is [Inference, on Verified filings]:

| Rung | Role | Instrument | Date |
|---|---|---|---|
| 1 | Tenant | Cloud capacity for DGX Cloud and R&D | Second half of FY2023 |
| 2 | Backstop buyer | Purchase of CoreWeave's unsold capacity | September 2025 |
| 3 | Guarantor | Neocloud data-centre lease guarantees (Nscale) | October 2025 |
| 4 | Revenue sharer | AI Compute Partnership | July 2026 |
| 5 | Residual-value guarantor | SB Energy/OpenAI guaranty | August 2026 |
| 6 | Owner | Vera Rubin regional-cloud framework | Announced December 2026 |

The $105B SB Energy instrument appears in different sources as both the "OpenAI guarantee" and the "residual value guaranty". It is one instrument and one rung.

### 4.2 Owner: the Vera Rubin regional-cloud framework

**As a policy, the ownership channel is real; in the accounts it does not yet exist.** In prepared remarks to the House Intelligence Committee on 10 December 2026, Huang said Nvidia will offer Vera Rubin to regional cloud providers only under a framework in which it retains ownership of the systems for their useful life. The framework includes inspections, Fleet Intelligence location checks, end-user disclosure and Commerce licences [Verified] ([Tom's Hardware](https://www.tomshardware.com/tech-industry/big-tech/nvidia-to-tackle-chip-smuggling-by-leasing-advanced-ai-chips-to-regional-cloud-providers-rather-than-selling-them-end-to-end-compliance-business-model-means-nvidia-will-retain-ownership-of-chips-for-entire-useful-lifespan-starting-with-vera-rubin)). He did not define "regional cloud provider" and gave no price, tenor or country list [Verified].

Bloomberg's preliminary terms come from anonymous sources, and Nvidia declined to comment [Reported] ([TheFly, citing Bloomberg](https://www.tipranks.com/news/the-fly/nvidia-proposes-revenue-share-model-to-cloud-providers-bloomberg-says-thefly-news)):
- Nvidia takes roughly the first $5 per GPU-hour;
- the host keeps revenue up to about $8;
- revenue above $8 is shared;
- commitments are multi-year;
- Nvidia may rent idle capacity back;
- some US deployments are being explored.

Bloomberg did **not** report that Nvidia bears maintenance and compliance costs. Depreciation follows from holding title [Inference].

As owner, Nvidia would bear the full asset risk [Inference]:
- utilisation, since the $5 accrues only on rented hours unless a minimum is agreed;
- prices falling below the senior tranche;
- obsolescence and residual value;
- host default, seizure and loss of licences.

None of this is on the balance sheet yet. No 8-K, 10-Q note or lessor accounting policy formalises the model [Verified] ([EDGAR filing index](https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001045810&type=8-K)). Property and equipment rose from $10.4B in January 2026 to $19.2B in October 2026 [Verified]. That growth reflects Nvidia's own facilities and R&D compute, not a rental fleet [Inference].

StoneX estimates that about $31B a year (~4.2% of FY2028 revenue) could shift from sales to rentals [Reported; single source, unconfirmed] ([Stocktwits/StoneX](https://stocktwits.com/news-articles/markets/equity/nvidia-faces-31-b-revenue-shift-under-vera-rubin-rental-plan-stone-x-says-as-it-cuts-price-target/cN58XY6R9yF)). Customers headquartered in the five licence-required countries were under 1% of revenue [Verified]. In our model, owning one GPU costs Nvidia $66k of cash: $21k of its own manufacturing cost plus $45k of non-Nvidia content. The economic cost, though, is the $54k sale margin it gives up [Estimate] (`models/unit_economics.py`).

### 4.3 Revenue sharer and capacity buyer: the AI Compute Partnership

**The July 2026 programme is the commercial forerunner of the December framework. Its $32B of commitments are contingent purchase obligations, not revenue.** On 1 July 2026 Nvidia launched a "revenue-sharing and credit-support model" for AI clouds. The launch partners were Sharon AI (up to ~40,000 GB300) and Firmus (up to 170,000 GPUs at Batam, Indonesia) [Verified] ([Nvidia blog](https://blogs.nvidia.com/blog/nvidia-unlocks-ai-compute-at-scale/)).

The 10-Q describes the mechanics [Verified]:
- **Sale and commitment.** Neoclouds buy Nvidia infrastructure, and Nvidia commits to cloud service agreements, typically for six years.
- **Exit.** The neoclouds "can unilaterally stop providing capacity to us and sell it to third-party customers at more advantageous rates".
- **Trigger.** The commitments take effect only once the neocloud has secured financing and the capacity has been accepted.
- **Revenue share.** Nvidia shares in revenue "if certain criteria are met".
- **Size and status.** Commitments fell from $36B (26 July) to $32B (25 October). "The substantial majority" had not taken effect, and the amounts sit outside the $518B commitments table.

The CFO commentary confirms that Nvidia "will earn revenue on the upfront sale of our infrastructure" [Verified] ([CFO commentary, Q3 FY2027](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)). In economic terms, each deal is a sale, plus a put option written to the cloud, plus a share of upside. The cloud's lenders underwrite against Nvidia's commitment to rent the capacity [Inference]. Nvidia's own explanation is that neoclouds "are growing faster than their balance sheets and long-term credit profiles can support" [Verified].

The WSJ reported that Nvidia paused some deals over antitrust and control concerns, and that the deals gave Nvidia 50% of revenue above a threshold [Reported] ([The Star/WSJ](https://www.thestar.com.my/tech/tech-news/2026/08/28/nvidia-pauses-revenue-sharing-deals-with-ai-cloud-companies-wsj-reports)). The December terms make two changes. Title moves to Nvidia, and Nvidia's claim changes from a share of upside to a senior first-dollar claim [Inference]. Firmus's site is in a licence-required country, so partners like it are the natural first candidates for conversion [Speculative].

### 4.4 Lessee: cloud service agreements and data-centre leases

**Nvidia is already a large renter of GPU capacity. It is also becoming a head lessee of data centres for third parties.**

- **Own cloud service agreements.** These grew from $2.23B (January 2023) to $28B (October 2026). They are now used mainly for R&D [Verified].
- **Capacity deals likely included in that line** [Inference on allocation]:
  - CoreWeave: a $6.3B order to buy its residual unsold capacity through April 2032 [Verified] ([CoreWeave 8-K](https://www.sec.gov/Archives/edgar/data/1769628/000176962825000047/0001769628-25-000047-index.htm));
  - Nscale: $1.2B of reserved capacity [Verified] ([Nscale S-1](https://www.sec.gov/Archives/edgar/data/2110365/000119312526395475/ck0002110365-20260918.htm));
  - Lambda: a ~$1.5B leaseback [Reported] ([RCR Wireless](https://rcrwireless.com/20250908/ai-infrastructure/nvidia-lambda)).
- **Data-centre leases not yet commenced.** These total $74B, with terms of up to 20 years [Verified].
  - In Q2, $20B of them were "for third party" leases that Nvidia "expect[s] to reassign" [Verified] ([Q2 FY2027 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000075/nvda-20260726.htm)).
  - Nvidia warns that delays in assignment "could cause us to bear the related lease costs longer than anticipated" [Verified].
  - The reported ~$20B Nueces County lease for Lambda and Anthropic fits this pattern [Reported] ([Capacity](https://capacityglobal.com/news/nvidia-becomes-landlord-in-anthropics-175bn-compute-spree/)).
  - Nvidia is the lessee and intended assignor, not the landlord.

### 4.5 Guarantor: $118.0B, counted once

**Of the $118.0B maximum, $105.0B is a single instrument on real estate and power, not GPUs, and it is not yet effective.** The guarantee book grew from $0.86B (October 2025) to $3.5B (January 2026) and then $118.0B. The guarantees are classified as credit derivatives (asset $450M), and some earn fees. Nvidia states: "To date, we have not made any payments related to our guarantees" [Verified]. Losses of $216M (quarter) and $250M (nine months) are sometimes attributed to these guarantees. They in fact relate to a $1.0B equity forward contract [Verified].

**Table 4.1. Nvidia's guarantee book at 25 October 2026**

| Component | Max exposure ($B) | What it covers | Status | Label |
|---|---|---|---|---|
| Land, power and shell (neoclouds) | 3.5 | Lease payments on default; $712M partner escrow; warrants received; includes Nscale Ward County (up to $860.3M) | In force | [Verified] |
| Power and systems credit support | 9.5 | Two VIEs, one for power and one that acquires GPU systems leased to a third party; Nvidia may assume the GPU systems | In force; GPU part amortises, power part steps up 2032–2037 | [Verified] |
| SB Energy residual value guaranty (OpenAI tenant) | 105.0 | Shortfall on data-centre, power and transmission value, not GPUs; OpenAI reimburses and indemnifies | Not yet effective; phased in from FY2029 (which begins in calendar 2028), first phase "originally scheduled" for FY2029 | [Verified] |
| **Total** | **118.0** | | **~13.0 in force** | [Verified]/[Inference] |

Sources: [Nvidia 10-Q, Q3 FY2027](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm); [Nvidia 8-K, 17 Aug 2026](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000069/nvda-20260817.htm). That the Nscale guarantee sits inside the first line is our [Inference].

**The $105B guaranty is less risky than its size suggests.** It is indemnified, it is secured on relettable land and power, and it amortises over 20-year leases. Lease commencement also "requires SB Energy to successfully finance the project" [Verified].

**The $9.5B guarantee matters more than its size.** It is the first filed case of Nvidia standing behind a GPU-leasing vehicle, and it gives Nvidia a contractual route to owning GPU fleets if the vehicle defaults [Inference].

**Two further supports are optional:**
- **Financing platforms.** In August 2026 Nvidia signed MoUs for platforms intended to mobilise more than $500B. Under them it "may provide limited residual-value support" at its option [Verified]. The "up to 25%" figure is Huang's verbal ceiling [Reported] ([Fortune](https://fortune.com/2026/08/11/nvidia-500-billion-ai-financing/)).
- **Anthropic.** For Anthropic's ~$17B chip-debt talks, Nvidia's support is reported as up to 25% of the chips' residual value. On that basis $4.25B is a ceiling, not the exposure [Reported; Nvidia's participation unconfirmed] ([investingLive/FT](https://investinglive.com/stocks/nvidia-eyes-17-billion-anthropic-chip-deal-but-the-stock-is-still-below-key-levels/)).

### 4.6 Equity holder and credit provider to customers

**Nvidia's largest funded exposure to AI infrastructure is equity in its own customers.**
- **Size.** Equity investments were $114B, with $20B more committed and $11B added through 7 December [Verified].
- **Composition.** Non-marketable holdings were $65.5B. That comprises $61.65B of securities and $3.9B of equity-method stakes in "infrastructure financiers", whose maximum loss is $4.7B [Verified].
- **Earnings effect.** Equity gains were $25.5B in the first nine months of FY2027, about 14% of net income. Q3 also included a $1.8B impairment [Verified]. These gains move with the same AI cycle as product revenue [Inference].

**Two customers show how the roles stack up.**
- **CoreWeave.** Nvidia invested $2B in January 2026 so that CoreWeave could "leverage NVIDIA's financial strength" for land, power and shell [Verified] ([CoreWeave Ex. 99.1](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000044/ex991pressrelease_final.htm)). It held 47.2M shares worth $4.11B at 30 September [Verified] ([13F](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000084/information_table.xml)). Nvidia is therefore exposed to CoreWeave as shareholder, customer and buyer of its unsold capacity at once [Inference].
- **Anthropic.** Nvidia committed up to $10B in November 2025. It also agreed to buy 120,481,927 IPO shares for about $10.0B at $83.00 [Verified] ([Anthropic 424B4](https://www.sec.gov/Archives/edgar/data/2130357/000162828026074944/anthropicpbc-424b4.htm)). One private stake showed a $12.7B unrealised gain in November [Verified]; CNBC reports it is Anthropic [Reported].

**Other exposures:**
- OpenAI: $30B [Reported].
- SpaceX: 130.5M shares worth $19.7B, from the xAI stake [Verified holding].
- Vendor credit: receivables were $81.0B, and payment terms run from 90 days to one year for investment-grade customers [Verified] ([CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)).

Nvidia's November 2025 memo said it used no SPVs and had one immaterial guarantee ([Yahoo Finance](https://finance.yahoo.com/news/read-nvidias-rebuttal-michael-burrys-073704833.html)). That is no longer true [Inference].

### 4.7 The exposure map

**Table 4.2. Every channel by which Nvidia carries AI-infrastructure risk (25 October 2026 unless stated)**

| Instrument | Amount ($B) | Status | Risk Nvidia bears | Label | Source |
|---|---|---|---|---|---|
| Owned systems (Vera Rubin regional-cloud framework) | Not disclosed (StoneX: ~31/yr of revenue could shift) | Announced; terms preliminary; nothing on books | Full asset risk: utilisation, price, obsolescence, residual, host default, seizure | [Verified] policy; [Reported] terms | [Tom's Hardware](https://www.tomshardware.com/tech-industry/big-tech/nvidia-to-tackle-chip-smuggling-by-leasing-advanced-ai-chips-to-regional-cloud-providers-rather-than-selling-them-end-to-end-compliance-business-model-means-nvidia-will-retain-ownership-of-chips-for-entire-useful-lifespan-starting-with-vera-rubin); [TheFly/Bloomberg](https://www.tipranks.com/news/the-fly/nvidia-proposes-revenue-share-model-to-cloud-providers-bloomberg-says-thefly-news) |
| AI Compute Partnership revenue share (Jul 2026) | Not disclosed (WSJ: 50% above a threshold) | Contingent on criteria; some deals paused | Upside only; antitrust and channel conflict | [Verified] programme; [Reported] split | [Nvidia blog](https://blogs.nvidia.com/blog/nvidia-unlocks-ai-compute-at-scale/); [The Star/WSJ](https://www.thestar.com.my/tech/tech-news/2026/08/28/nvidia-pauses-revenue-sharing-deals-with-ai-cloud-companies-wsj-reports) |
| Neocloud capacity purchase commitments (same programme) | 32.0 | Contingent; "substantial majority" not effective | Buys capacity the market will not; cloud can exit when prices are high | [Verified] | [10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| Own cloud service agreements | 28.0 | Effective | Pays for compute it may not need; likely includes CoreWeave's 6.3 | [Verified] | [10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| Data-centre leases not commenced | 74.0 | Contingent (start Q4 FY27–FY2033) | Lease cost if assignment is delayed | [Verified] | [10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| Land, power and shell guarantees | 3.5 | Effective | Neocloud lease default (net of 0.7 escrow) | [Verified] | [10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| Power and systems guarantees | 9.5 | Effective | VIE default; may take GPU systems | [Verified] | [10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| SB Energy/OpenAI residual value guaranty (one instrument) | 105.0 | Contingent (phased in from FY2029, which begins in calendar 2028) | Real estate and power shortfall; indemnified by OpenAI | [Verified] | [8-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000069/nvda-20260817.htm) |
| Financing-platform residual-value support | Optional ("up to 25%") | MoUs only | Residual value of financed GPUs | [Verified] MoUs; [Reported] 25% | [Fortune](https://fortune.com/2026/08/11/nvidia-500-billion-ai-financing/) |
| Anthropic chip-debt support | ≤4.25 (ceiling) | Talks | GPU residual value | [Reported] | [investingLive/FT](https://investinglive.com/stocks/nvidia-eyes-17-billion-anthropic-chip-deal-but-the-stock-is-still-below-key-levels/) |
| Equity investments (CoreWeave, Anthropic, OpenAI, SpaceX/xAI and others) | 114.0 | Funded | Customer equity risk, correlated with chip demand | [Verified] | [10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| Equity commitments | 20.0 (+11 to 7 Dec) | Committed, unfunded | As above | [Verified] | [10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) |
| Extended payment terms | Part of 81.0 receivables | Effective | Customer credit, 90 days to 1 year | [Verified] | [CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm) |

**Table 4.3. Exposure total, double count removed ($B, 25 October 2026)**

| Bucket | Items | Amount |
|---|---|---|
| Funded | Equity investments at carrying value | 114.0 |
| Effective, unfunded (credit-type) | Guarantees in force 13.0 + equity commitments 20.0 | 33.0 |
| Contingent, not yet effective (credit-type) | SB Energy guaranty 105.0 + neocloud commitments 32.0 | 137.0 |
| *Subtotal: unfunded credit-type* | | *170.0 (0.64× equity)* |
| Own operating commitments | Cloud agreements 28.0 (effective) + leases 74.0 (contingent) | 102.0 |
| **Total** | | **386.0** |
| *of which funded or effective* | 114.0 + 33.0 + 28.0 | *175.0* |
| *of which contingent* | 137.0 + 74.0 | *211.0* |

**How Table 4.3 was built.** The amounts are filed figures [Verified]; the buckets are our classification [Inference]. We put the whole neocloud line under "contingent" because its effective portion is undisclosed.

**What is excluded, and why:**
- the CoreWeave, Nscale and Lambda deals and the likely Anthropic placement, because they sit inside lines already counted;
- the optional financing-platform support, because Nvidia has not committed to it;
- $390B of supply commitments, because they are inventory risk rather than customer risk.

**Double counts to avoid.** Counting the SB Energy "guarantee" and "residual value guaranty" separately would add a spurious $105B. The widely quoted $164.5B equals exactly the Q2 contingent maximums ($36B + $20B + $3.5B + $105B). It is not funded exposure [Inference].

![Figure 3. Nvidia's commitments, guarantees and investments at 25 October 2026 ($B).](../charts/03_commitments_guarantees.png)

Figure 3 shows that Nvidia's commitments far exceed its $97.7B of cash and marketable securities. The categories overlap, however, and most are contingent: of the $118B guarantee bar, about $13B is in force.

### 4.8 The financing stack around AI infrastructure

**AI infrastructure is financed by four layers of capital, and the cost rises sharply down the stack. Nvidia's credit sits near the top.**

1. **Hyperscaler balance sheets.**
   - **Capex.** Amazon, Alphabet, Meta and Microsoft guide to roughly $720–740B of 2026 capex [Reported]; Amazon's figure is checked against its filing [Verified] ([Amazon Q3 Ex. 99.1](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000038/amzn-20260930xex991.htm)). Goldman puts five-hyperscaler capex near $1.2T in 2027 [Reported] ([NextFin](https://www.nextfin.ai/en/news/goldman-sees-hyperscaler-ai-capex-rising-50-to-1-2-trillion-cef5ee436b)).
   - **Free cash flow.** Amazon's trailing-twelve-month FCF is −$42.4B, and Alphabet and Meta were FCF-negative in Q3 2026 [Verified].
   - **Debt.** Bond issuance by these companies plus Oracle reached ~$279–289B in 2026, against $109B in 2025 [Reported] ([mlq.ai](https://mlq.ai/news/hyperscaler-bond-issuance-reaches-about-220-billion-as-ai-financing-costs-rise/); [yieldtheory](https://www.yieldtheory.app/research/hyperscaler-bond-issuance)). The ~$220B in the mlq.ai headline was an earlier year-to-date figure.
   - **Off-balance-sheet vehicles.** Meta's Hyperion SPV issued $27.3B of A+ bonds at 6.581% [Verified] ([Fortune](https://fortune.com/2025/10/31/metas-27-billion-bet-turns-ai-compute-into-wall-streets-hottest-new-investment/)).
2. **Investment-grade structured neocloud debt.** CoreWeave's DDTL 4.5 is a $4.347B delayed-draw term loan [Verified] ([CoreWeave Ex. 99.1](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000496/ex991ddtl45.htm)).
   - **Dates:** entered 11 December; closed 14 December.
   - **Price and rating:** SOFR+300, about 7.4%; rated A-/Baa1/A(low).
   - **Recourse:** non-recourse except for a bad-acts guarantee.
   - **Collateral:** GPUs under a Meta take-or-pay contract [Reported].

   Lenders fund GPUs cheaply when an investment-grade offtaker stands behind them [Inference].
3. **Sub-investment-grade neocloud debt.**
   - **Secured loans.** CoreWeave's recourse GPU loans carry 9–11% effective rates [Verified] ([CoreWeave 10-Q](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000465/crwv-20260930.htm)).
   - **Unsecured bonds.** These yielded about 14.5–17.9% in October–November, then partly recovered in December [Reported] ([mlq.ai](https://mlq.ai/news/coreweaves-2031-bonds-yield-179-as-its-shares-fall-10-in-the-ai-sell-off/)).
   - **Refinancing.** CoreWeave has $10.97B of principal due in 2027, against $5.7B of undrawn availability [Verified].
4. **Private credit and vendor finance.**
   - **Private credit.** Apollo, Blackstone, Blue Owl, Brookfield, KKR and BlackRock fund GPU SPVs and joint ventures. Six of them are partners in Nvidia's financing-platform MoUs [Verified] ([Blackstone release](https://www.blackstone.com/news/press/nvidia-partners-with-apollo-blackrock-blackstone-brookfield-goldman-sachs-and-kkr-to-establish-ai-compute-infrastructure-financing-platforms-to-mobilize-over-500-billion-of-third-party-capital/)). The BIS calls these structures "shadow borrowing" [Verified] ([BIS Quarterly Review, Mar 2026](https://www.bis.org/publ/qtrpdf/r_qt2603u.htm)).
   - **Vendor finance is industry-wide** [Verified]:
     - Broadcom: residual value guaranties of 85% (cap $29B) and 72.5% (cap $43B) on AI rack leases, a $15.7B secured loan and up to $42B of lessee convertible notes ([Broadcom 10-K](https://www.sec.gov/Archives/edgar/data/1730168/000173016826000094/avgo-20261101.htm));
     - Amazon: an Anthropic facility of up to $20B, now $15B ([Amazon 10-Q](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000040/amzn-20260930.htm));
     - Alphabet: $75.7B of data-centre backstop obligations ([Alphabet 10-Q](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000084/goog-20260930.htm)).

**Nvidia's own position:**
- **Ratings.** Moody's rates it Aa1 (stable). S&P placed its AA rating on CreditWatch Negative on 25 November, citing governance [Verified] ([CNBC](https://www.cnbc.com/2026/12/08/nvidia-credit-rating-jensen-huang.html)).
- **Cost of debt.** Its June 2026 ten-year notes priced at 4.973% (T+50) [Verified] ([FWP](https://www.sec.gov/Archives/edgar/data/1045810/000119312526271326/d49394dfwp.htm)). Its marginal cost of debt is now about 5.6–5.9% [Inference].
- **Cash.** In the first nine months of FY2027, buybacks, dividends and equity purchases exceeded free cash flow of $113.7B, and the $25B bond filled the gap [Verified]. Financing customers competes with buybacks for the same cash [Inference].

![Figure 12. NPV of owning one Rubin GPU bought at $120k all-in, by owner's cost of capital ($k per GPU).](../charts/12_financing_arbitrage.png)

Figure 12 shows that the same rental asset, with the framework's compliance cost and loss hazard applied to every owner, is worth +$1.1k to an owner funded at 8.5%, −$2.0k at 10%, −$7.8k to a corporate neocloud at 13% and −$14.6k to a distressed neocloud at 17%. The funding edge is about $9k per GPU against a 13% owner [Estimate] (`data/funding_cost_comparison.csv`).

Two qualifications narrow that gap (figures [Estimate]; interpretation [Inference]):
- **Better-funded buyers.** A contracted investment-grade neocloud at about 10% is at −$2.0k, so Nvidia's edge over it is only about $3k per GPU. Nvidia's own gain from owning rather than selling at 8.5% is +$1.1k, identical by construction to the cheaply funded buyer's NPV: with the same frictions, owning and selling have the same value (the Miller–Upton result).
- **Debt cost alone.** The chart uses whole-capital rates. On debt alone, Nvidia's ~5.6–5.9% against DDTL-style 7.4% is a gap of only ~100–200bp. On a $120k GPU at 7,446 billable hours a year (85% utilisation), that is about $0.16–0.32 per GPU-hour on the full balance, or roughly $0.08–0.16 on the average balance of an amortising loan [Estimate].

Nvidia's funding edge is large against stressed neoclouds, which is why its balance sheet is in demand. It is small against contracted structured debt, which is why it does not by itself make ownership valuable [Inference].

### 4.9 Why vendor financing has been dangerous

**Vendor financing tends to fail just when it is most needed, because the vendor's customer risk, its collateral value and its own sales all fall at the same time.** The historical-analogues section gives the full comparison; two cases set the scale:

- **Lucent** had $8.1B of customer-financing commitments in September 2000. Its FY2001 10-K shows a reserve balance of $2.1B against $3.0B of drawn customer financing, about 70% of funded exposure, as revenue fell 26%. That reserve balance differs from the $2.25B FY2001 P&L provision "for uncollectibles and customer financings", which also includes bad debt on trade receivables [Verified] ([Lucent 10-K FY2001](https://www.sec.gov/Archives/edgar/data/1006240/000095011701501896/a31752.txt)).
- **Nortel**'s revenue fell 62% from 2000 to 2002. Its provisions reached about 66% of drawn financing, and its ability to place loans with third parties "was significantly reduced during 2001" [Verified] ([Nortel 10-K 2001](https://www.sec.gov/Archives/edgar/data/72911/000113031902000168/t06646e10-k.htm); [Nortel 10-K 2002](https://www.sec.gov/Archives/edgar/data/72911/000090956703000343/t09107e10vk.htm)).

**Four mechanisms carry over** [Inference]:
1. Financing pulls forward revenue from customers who could not otherwise pay.
2. Losses concentrate in a few names. Nvidia's $105B exposure to a single campus is far larger than anything Lucent held.
3. Third-party lenders withdraw in a downturn.
4. Used equipment loses value at the same moment.

**Nvidia differs in three ways** [Inference]:
- Most of its exposure is not yet effective, and none has paid out.
- Its largest guarantee is indemnified and secured on real estate.
- Its unfunded credit exposure is below its equity.

**Warning signs are nonetheless visible in its own filings** [Verified]:
- DSO rose from 45 to 64 days during FY2027.
- Inventory reached $39.7B.
- Private stakes took a $1.8B impairment.
- Guarantees are valued with Level 3 inputs, under internal controls that Nvidia has itself found to have material weaknesses ([NT 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000095/q3fy27nt10-q.htm)).

### 4.10 Conclusion

**Today Nvidia is mainly a financier, guarantor and capacity buyer, not an owner.** The verified shift is in the risks its balance sheet carries for customers:
- $114B of funded equity in customers;
- $170B of unfunded credit-type exposure, of which about $33B is in force;
- $102B of its own cloud and lease commitments.

The amounts are [Verified]; the classification is [Inference]. Owned, revenue-earning compute contributes approximately nothing yet [Inference].

The December framework would move Nvidia from contingent claims, mostly senior or indemnified, to the full first-loss risk of ownership. Whether that pays depends less on Nvidia's funding cost, which gives only a modest edge against structured debt, than on the frictions examined in the following sections: licence-gated demand, pricing power and the host cloud's willingness to take part [Inference].

*Sources for this section: `work/ws-ownership.md`, `work/verify-ownership.md`, `work/ws-financing.md`, `work/verify-financing.md`, `data/claim_verification_ledger.csv` (OWNERSHIP-01 to -34, FINANCING-01 to -33), `data/verifier_added_facts.csv`, `data/funding_cost_comparison.csv`.*

## 5. Unit economics: four ways to monetize one GPU

**Conclusion first.** Owning a Vera Rubin GPU instead of selling it multiplies the revenue Nvidia collects from it, but at market-consistent prices it adds almost no economic value. Under the reported revenue-share terms Nvidia would collect about $167k over five years from a GPU it would otherwise sell for $75k [Estimate]. Yet once the hardware is priced at its rental value and the rents are discounted at a risk-adjusted 12%, the incremental net present value (NPV: the value today of future cash flows, discounted at a rate that reflects their risk) of ownership against a sale is −$5.9k for own-and-operate, −$1.2k for the reported revenue share, and −$26.4k if the host cloud must cover its own costs [Estimate]. The large gains in commentary, and in our own first model, came mostly from discounting five years of risky GPU rents as if they were AA-rated cash and from hardware priced below its rental value. Ownership beats selling clearly in one case: where a sale is not allowed at all. That is the case the regional-cloud framework addresses [Inference].

All figures in this section are hypothetical model outputs per Vera Rubin GPU package. They come from `models/unit_economics.py` and `models/sensitivity.py` (version 2), unless a source is given.

### 5.1 The models compared

We compare five ways for Nvidia to earn from one GPU. The last is a variant of the fourth.

- **M1 — one-time sale.** Nvidia sells the GPU package and its attached Nvidia content (CPU, NVLink, networking) for $75k and is paid at shipment. Its gross profit is $54k [Estimate].
- **M2 — sale plus recurring software.** M1 plus an NVIDIA AI Enterprise-style subscription. The list price was $4,500 per GPU-year in 2024–25 [Verified] ([NVIDIA AI Enterprise licensing guide](https://docs.nvidia.com/ai-enterprise/planning-resource/licensing-guide/latest/pricing.html)). We assume 15% attach and 60% price realization, which gives $405 of revenue per GPU-year at a 90% margin [Estimate].
- **M3 — Nvidia-owned rental (own and operate).** Nvidia keeps the system, buys the non-Nvidia server content, pays hosting, power and operations, and sells GPU-hours at the market price.
- **M4 — ownership plus revenue share (reported waterfall).** Nvidia keeps title and a regional cloud hosts, operates and sells the capacity. Rental revenue is split in a waterfall, an order of priority in which each party is paid from successive slices of the hourly price. Nvidia takes roughly the first $5 per GPU-hour, the cloud keeps revenue up to about $8, and revenue above $8 is shared at an undisclosed ratio (we assume 50%) [Reported] ([Bloomberg via Finimize](https://finimize.com/content/nvidia-wants-to-own-overseas-servers-and-split-cloud-revenue)). The terms are preliminary and Nvidia has not confirmed them. The title-retention leg is on record: Huang told the House Intelligence Committee on 10 December 2026 that Nvidia would offer Vera Rubin to regional cloud providers only under a framework in which the systems remain Nvidia's property for their useful life [Verified] ([Huang prepared statement](https://www.courthousenews.com/wp-content/uploads/2026/12/jensen-huang-house-intel-cmte-opening-statement.pdf)). Bloomberg did not report who bears which costs; we assume Nvidia pays maintenance and compliance and the host pays hosting and operations [Estimate].
- **M4c — incentive-compatible revenue share.** Same as M4, except the host cloud must cover its hosting cost, 10% of revenue for sales and operations, and a minimum margin of $0.50 per GPU-hour each year. When the reported $5 would leave the host short, Nvidia's take bends down. If the market price falls below the host's floor, the unit goes idle [Estimate].

**The comparison is incremental.** We assume Nvidia is supply-constrained, so every GPU it keeps is a GPU it could have sold. Choosing ownership therefore costs Nvidia, at shipment, the $75k sale price it forgoes plus the $45k of non-Nvidia server content it must buy. Its own $21k manufacturing cost is spent either way and cancels [Inference]. "Incremental NPV" below means NPV(ownership) − NPV(sale) on that basis. Where a sale is impossible, the right comparison is ownership against zero (Section 5.6).

### 5.2 Assumptions

The base case is **market-consistent**. At these inputs an outside buyer who pays the full $120k for an installed system and rents it at market earns an internal rate of return (IRR: the discount rate at which NPV is zero) of 13.0%. This is an ordinary buyer outside the export framework. A buyer that bears the framework's compliance cost and loss hazard earns about 9.0%, and its NPV at 12% (−$5.9k) equals Nvidia's M3 incremental NPV [Estimate]. The 13.0% is close to a neocloud's cost of capital, so the hardware is priced at roughly its rental value [Estimate]. The **favourable** case reproduces the reported-terms headline case that market commentary implicitly assumes, and which was our own first base. At favourable inputs the same buyer earns 22.6%, so the hardware is under-priced relative to its rents [Estimate].

| Input | Market-consistent base | Favourable (reported-terms headline) | Basis |
|---|---|---|---|
| Nvidia revenue if sold (P), $ per GPU | 75,000 | 75,000 | Morgan Stanley ~$55k GPU plus CPU/network attach [Reported] |
| Nvidia gross margin; manufacturing cost (C) | 72%; $21,000 | same | Q4 FY27 guide 71–72% [Verified] ([CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)) |
| Non-Nvidia server content (X), $ | 45,000 | same | Analyst NVL72 rack estimates of $7.8M (Morgan Stanley) to $9.1M (Bernstein) ÷ 72, less P; press figures as low as ~$5M exist [Reported] ([PC Gamer](https://www.pcgamer.com/hardware/a-single-nvidia-vera-rubin-rack-is-estimated-to-cost-usd7-803-148-with-over-usd2-million-of-that-figure-spent-on-memory-alone)). Our all-in $120k per GPU implies ~$8.6M per rack [Estimate] |
| All-in installed value A = P + X, $ | 120,000 | same | [Estimate] |
| Nvidia cash outlay to own K = C + X, $ | 66,000 | same | [Estimate] |
| Upfront revenue to Nvidia, $ | M1/M2: 75,000; M3/M4: 0 | same | — |
| Market price, year 1, $ per GPU-hour | 8.00 | 8.50 | Rubin reserved quotes $6.15–12.11; 3-year committed >$8.50 [Reported] |
| Annual price decline | 18% | 15% | Cadence and history (Section 5.9) [Estimate] |
| Billable utilization | 85% (7,446 h/yr) | 85% | [Estimate] |
| Economic life | 5 years | 5 years | Peers use 5–6-year book lives [Verified] |
| Residual value (resale value at end of life) | 5% of A ($6,000) | 10% of A ($12,000) | [Estimate] |
| Maintenance, any owner | 2% of A ($2,400/yr) | same | [Estimate] |
| Compliance (inspection, location checks, KYC) | $1,500/yr | $500/yr | [Estimate] |
| Annual loss hazard (seizure, licence loss, host default) | 1% | 0% | [Estimate] |
| Hosting (power at 1.9 kW, PUE 1.2, $0.09/kWh; colocation $170/kW-month) | $5,674/yr = $0.76 per billable hour | same | [Estimate] |
| Sales and operations | 10% of rental revenue | same | [Estimate] |
| Discount rate for ownership cash flows | 12% (risk-adjusted) | 9% (an AA-issuer financing rate, below Nvidia's WACC) | Section 5.7 |
| Tax rate (after-tax view only) | 15% | 15% | [Estimate] |

**Monthly recurring revenue and costs per GPU.** The model is annual. Expressed per month (year 1 = deployment year), the recurring streams look like this [Estimate]:

| $ per GPU per month, base | Year 1 | Year 3 | Year 5 |
|---|---|---|---|
| M2 software revenue to Nvidia | 34 | 34 | 34 |
| M3 gross rental revenue to Nvidia | 4,964 | 3,338 | 2,244 |
| M4 Nvidia take (reported waterfall) | 3,102 | 3,102 | 2,244 |
| M4c Nvidia take (host must break even) | 3,102 | 2,221 | 1,237 |
| Owner costs: maintenance / compliance | 200 / 125 | 200 / 125 | 200 / 125 |
| Hosting (paid by Nvidia in M3, by the host in M4) | 473 | 473 | 473 |
| Straight-line depreciation of Nvidia's $66k outlay to a $6k residual | 1,000 | 1,000 | 1,000 |

Before survival-hazard adjustments, the year-1 take of $3,102 a month is $5.00 × 7,446 hours ÷ 12. Software is worth about 1% of that, which is why M2 barely moves value: M2 NPV is $55.4k against M1's $54.0k [Estimate]. Under M4, Nvidia's take stays flat at $5 as long as the market price stays above $5. The waterfall pushes price declines onto the host until the market falls to Nvidia's tranche [Inference].

### 5.3 What changed after verification

The headline numbers in our first model (v1) were revised after an independent recalculation and an economic red-team review. The v1 arithmetic reproduced exactly. The objections were about calibration and framing [Inference]. v1 reported an incremental NPV for M4 of about +$30.5k at 9%, and ownership winning in 64% of Monte Carlo draws. **Both figures are superseded.** The bridge from v1 to the v2 results runs as follows [Estimate]:

| Step | M4 incremental NPV, $ per GPU |
|---|---|
| v1 headline (maintenance charged on Nvidia's $66k cost, 9% discount) | ≈ +30,500 (superseded) |
| Same maintenance basis for every owner (2% of the $120k installed value) = v2 favourable case | +26,149 |
| Favourable inputs, discounted at a risk-adjusted 12% | +17,018 |
| Market-consistent inputs ($8.00, −18%/yr, 5% residual, $1.5k compliance, 1% hazard) at 12% = v2 base | −1,230 |
| Host must cover its costs plus $0.50/hr (M4c) | −26,389 |

The four reasons for the revision:

1. **Market-consistent calibration.** v1 priced the hardware well below its rental value: an outside buyer earned over 20%. Any model that under-prices the sale makes ownership look good, but the cure for under-pricing is a higher price, which needs no balance sheet [Inference].
2. **Risk-adjusted discounting.** The sale is cash at shipment. The ownership flows are a five-year exposure to GPU-hour prices, utilization, a non-US counterparty and export policy. Discounting both at Nvidia's corporate rate flattered ownership [Inference].
3. **Maintenance basis.** v1 charged Nvidia maintenance on its $66k cash cost and the buyer on $120k. The hardware is the same, so v2 uses 2% of the installed value for every owner [Inference].
4. **Frictions.** v2 adds compliance cost, an annual loss hazard and optional channel defection. It also reports paybacks and IRRs against the forgone sale, not against Nvidia's cash cost, and adds the host participation constraint (M4c) and a per-die stress [Inference].

### 5.4 Results: NPV, lifetime revenue and cash

**At base, own-and-operate and the reported waterfall are worth slightly less than a sale and the incentive-compatible version much less; at favourable inputs the reported waterfall is worth about $26k more.**

| NPV to Nvidia, $ per GPU (incremental vs sale) | M1 sale | M2 sale + software | M3 own & operate | M4 reported waterfall | M4c host breaks even | Buyer IRR at $120k |
|---|---|---|---|---|---|---|
| Low | 54,000 | 55,116 | −40,570 (−94,570) | −24,684 (−78,684) | −48,820 (−102,820) | −41.4% |
| **Market-consistent base** | 54,000 | 55,391 | 48,061 (−5,939) | 52,770 (−1,230) | 27,611 (−26,389) | 13.0% |
| Favourable (reported-terms headline) | 54,000 | 55,480 | 83,317 (+29,317) | 80,149 (+26,149) | 58,507 (+4,507) | 22.6% |
| High | 54,000 | 55,707 | 198,251 (+144,251) | 139,944 (+85,944) | 138,649 (+84,649) | 59.5% |

The low case is $6.50 falling 30%/yr, 65% utilization, a 4-year life, a 15% discount rate, no residual, $3k compliance, 3% hazard and 0.15 lost sales per owned GPU. The high case is $10 falling 8%/yr, 95% utilization, a 6-year life, 9%, a 15% residual and minimal frictions [Estimate].

![Figure 6. NPV to Nvidia per Vera Rubin GPU, by business model and case ($k).](../charts/06_npv_by_model_cases.png)

Take from Figure 6 that ownership models swing from far below the sale to far above it as the inputs move, while the sale and software bars never move: ownership turns a fixed payment into a leveraged bet on the rental market.

**Lifetime revenue and cash (base, undiscounted).**

| Base, $ per GPU | M1 | M2 | M3 | M4 | M4c |
|---|---|---|---|---|---|
| Lifetime revenue to Nvidia | 75,000 | 77,025 | 203,894 | 167,472 | 130,733 |
| Lifetime net cash (after capex, costs, residual) | 54,000 | 55,823 | 76,526 | 88,160 | 51,421 |
| NPV ÷ sale NPV ("value-capture multiple") | 1.00 | 1.03 | 0.89 | 0.98 | 0.51 |

Ownership more than doubles revenue per GPU (M4: 2.2× the sale price) and adds $34k of undiscounted cash. Most of that is payment for capital, time and risk [Estimate].

![Figure 5. Cumulative Nvidia net cash per Vera Rubin GPU, by business model (undiscounted, market-consistent base).](../charts/05_lifetime_cumulative_cash.png)

Take from Figure 5 that ownership is still about $33k in the hole after its first year of rent and passes the sale's $54k only in its fourth year, so its extra cash sits at the risky end of the GPU's life.

Figure 8 (Section 6) shows who captures the lifetime rental revenue of one Rubin GPU under a sale and under ownership with revenue share. Ownership raises Nvidia's share of about $208k of lifetime rental revenue from 36% to 61%, net of the server content it must buy, and leaves the host cloud with a negative margin of about $12k [Estimate].

**IRR, payback and return on capital: two bases.** Two bases give very different answers, and only one is right for the own-or-sell decision.

- **Cash-cost basis.** Measured on Nvidia's $66k cash outlay, ownership looks superb. The IRR is 57.7% for M3, 51.5% for M4 and 35.6% for M4c. Average after-tax return on invested capital (ROIC, operating profit after tax over net book value) is 31.3%, 48.5% and 17.7% [Estimate]. These figures ignore the $54k of gross margin Nvidia gives up by not selling. Nvidia's low cash cost is not an advantage: the margin forgone is the true cost [Inference].
- **Opportunity-cost basis.** Measured on the $120k actually given up (the forgone $75k sale plus the $45k of content bought), the IRR is 9.0% for M3, 11.5% for M4 and −1.0% for M4c. The payback against the sale is 3.9, 3.8 and never years respectively [Estimate]. This is the basis for the decision. At base, M4's 11.5% sits just below the 12% hurdle, which is why its incremental NPV is slightly negative.

**Residual value plays a small role.** The base residual is 5% of installed value ($6,000), received after five years. Moving it from 0% to 15% shifts M4's incremental NPV only from −$4.5k to +$5.2k [Estimate]. Its strategic role is larger than its NPV. Under the 19 November 2026 remote-access rule, Brazil, Indonesia, Malaysia, Singapore and Thailand need licences [Verified] ([Nvidia 10-Q, Q3 FY2027](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm)). Resale of retained systems may therefore be limited to compliant buyers, which argues for a low residual. On the other side, retaining title lets Nvidia decide when and where used GPUs re-enter the market [Inference].

### 5.5 Breakevens

**At base, ownership needs only small improvements to break even, but each one has to come with low frictions.** The table shows the value of each input at which incremental NPV equals zero, holding the others at their case values [Estimate].

| Breakeven input | M3 base | M4 base | M4c base | M4 favourable |
|---|---|---|---|---|
| Starting price, $ per GPU-hour (base $8.00) | 8.32 | 8.15 | 10.12 | 5.55 |
| Billable utilization (base 85%) | 88.4% | 85.8% | none ≤100% | 70.2% |
| Annual price decline (base 18%) | 15.7% | 17.2% | 7.5% | 28.8% |
| Discount rate (base 12%) | 9.0% | 11.5% | none ≥0% | 18.7% |
| Forgone sale price, $ (base 75,000) | 69,331 | 73,825 | 49,810 | 100,732 |
| Nvidia senior tranche, $ per GPU-hour (base 5.00) | — | 5.07 | — | 3.87 |
| Minimum economic life, years (base 5) | 7 | 6 | none | 4 |

Two points stand out [Inference]:

- **M4c cannot be rescued by utilization or a lower discount rate.** It needs a higher price path: a start of about $10 or declines of 7.5% a year or less. Even undiscounted, its lifetime cash ($51.4k) is below the sale's $54k.
- **The sale-price breakeven shows the under-pricing effect directly.** At favourable inputs ownership wins unless Nvidia could sell the GPU for more than about $101k. In other words, the favourable case's advantage is rent that a higher hardware price would also capture.

**Breakeven starting price by life and utilization (M4, base; other inputs at base)** [Estimate]:

| Life \ utilization | 65% | 75% | 85% | 95% |
|---|---|---|---|---|
| 3 years | $18.49 | $15.71 | $13.58 | $11.90 |
| 4 years | $15.72 | $13.07 | $10.59 | $8.08 |
| 5 years | $13.65 | $10.55 | $8.15 | $6.23 |
| 6 years | $11.92 | $9.08 | $7.00 | $5.73 |

Against reported Rubin reserved quotes of $6.15–12.11 per GPU-hour [Reported] ([enzu.com summary of GetDeploying](https://enzu.com/nvidia-vera-rubin.php)), ownership is comfortably in the money only for 6-year lives or utilization above 90% [Inference].

![Figure 9. What decides it: incremental NPV of owning (reported waterfall) vs selling one Rubin GPU ($k).](../charts/09_tornado_own_vs_sell.png)

Take from Figure 9 that utilization, the forgone sale price, the size of Nvidia's senior tranche and the rate of price decline dominate the answer. Each swings the result by $30–46k, more than any financing assumption.

The largest one-at-a-time swings for M4 at base are: utilization 65%/95% (−$31.8k/+$14.1k); forgone sale price $100k/$60k (−$27.4k/+$14.5k); tranche $4/$6 (−$18.4k/+$14.0k); price decline 30%/8% (−$22.4k/+$7.5k); starting price $6/$10 (−$16.2k/+$13.1k) [Estimate]. Nvidia's share above $8 has no effect at base, because the market price never exceeds $8 after year 1 [Estimate].

![Figure 10. Own (reported waterfall) minus sell: incremental NPV per Rubin GPU by utilization and price decline ($k), base vs favourable.](../charts/10_heatmap_util_x_decline.png)

Take from Figure 10 that at market-consistent inputs ownership wins only where utilization is at least 85% and prices fall no faster than 15% a year (18% at 90% utilization, 25% at 95%), while the favourable panel is blue in more than half the grid: the inputs, not the business model, produce the headline.

### 5.6 Why ownership is roughly a wash: the Miller–Upton logic

The base result follows from a standard theorem. Miller and Upton (1976) showed that in a competitive capital market, leasing an asset and buying it have the same value. By extension, a vendor is indifferent between selling an asset and renting it out: the sale price is the present value of the rents, net of operating costs, plus the residual [Inference]. Ownership then adds value only through frictions [Inference]:

1. **Cheaper capital than buyers.** Applying the same owner economics at each owner's cost of capital gives NPVs per GPU of +$1.1k at 8.5% (hyperscaler or Nvidia-grade funding), −$2.0k at 10% (investment-grade, contracted neocloud), −$7.8k at 13% (corporate neocloud) and −$14.6k at 17% (distressed neocloud) [Estimate] (`data/funding_cost_comparison.csv`, Figure 12). Every owner bears the same compliance cost and loss hazard. Nvidia's edge over a 13% neocloud is therefore about $9k per GPU, and about $3k against a contracted neocloud financed with investment-grade debt at about 10% [Estimate]. Against investment-grade structured debt the gap shrinks to 100–200bp. CoreWeave's $4.347B DDTL 4.5, entered on 11 December 2026, prices at about SOFR+300, roughly 7.4% [Verified] ([CoreWeave IR](https://investors.coreweave.com/news/news-details/2026/CoreWeave-Closes-4-3-Billion-Investment-Grade-Financing-Facility-Further-Capitalizing-on-the-Strength-of-its-Contracted-Customer-Demand/default.aspx)). Unsecured neocloud bonds, by contrast, yielded about 14.5–17.9% in October–November 2026 [Reported] ([TIKR](https://www.tikr.com/blog/coreweave-bonds-now-yield-over-17-lenders-are-pricing-a-neocloud-in-distress)). Owning instead of selling at the same 8.5% adds +$1.1k for Nvidia, identical by construction to the 8.5% buyer's NPV [Estimate]. The funding edge belongs to whoever holds the asset, and a buyer with cheap debt captures it too.
2. **Market power the sale price does not capture.** If buyers earn more than their cost of capital, Nvidia could raise prices rather than build a fleet [Inference].
3. **The durable-goods monopoly problem.** Coase (1972) and Bulow (1982) showed that a monopolist selling durable goods competes with its own installed base, and that leasing removes that competition. Keeping title stops used Rubin GPUs from undercutting Rubin Ultra and Feynman. The benefit is real but partial, because Nvidia would own only a subset [Inference]. Leasing-only strategies have drawn antitrust remedies before: United Shoe (1953) and IBM (1956 consent decree) were both required to offer machines for sale, not only to lease them [Reported].
4. **Better information.** Nvidia may know more than buyers about real utilization, useful life and residual values [Inference].
5. **Sales that are otherwise impossible.** Where export licensing blocks a sale, ownership competes with zero. At base, the per-GPU NPV of ownership is then +$48.1k (M3), +$52.8k (M4) and +$27.6k (M4c) [Estimate]. This is the situation the 10 December framework creates for regional clouds in licence-gated markets [Inference]. The caveat: in the low case even these are negative, at −$24.7k for M4 [Estimate].

### 5.7 Discount-rate dependence

**Most of the reported-terms advantage is the discount rate.** The sale is cash at shipment, so the rate only touches ownership [Estimate].

| Discount rate | 7% | 9% | 11% | 12% | 13% | 15% | 18% |
|---|---|---|---|---|---|---|---|
| M4 incremental, base ($k) | +11.5 | +6.1 | +1.1 | −1.2 | −3.5 | −7.8 | −13.8 |
| M4 incremental, favourable ($k) | +32.9 | +26.1 | +19.9 | +17.0 | +14.2 | +8.9 | +1.6 |
| M4c incremental, base ($k) | −17.7 | −21.4 | −24.8 | −26.4 | −27.9 | −30.9 | −35.0 |
| M3 incremental, base ($k) | +4.4 | +0.0 | −4.0 | −5.9 | −7.8 | −11.3 | −16.2 |

![Figure 19. Incremental NPV of owning vs selling, by discount rate applied to ownership cash flows.](../charts/19_discount_rate_curve.png)

Take from Figure 19 that at market-consistent inputs the sign flips at about 9% for own-and-operate and 11.5% for the reported waterfall, and M4c is negative at every rate. Moving the favourable case from 9% to 12% removes about $9k of its $26k advantage.

We use 12% because these flows carry GPU-price, utilization, counterparty and sovereign risk that a sale does not. Nvidia's weighted average cost of capital is roughly 12–13%, because its capital is almost entirely equity (cost of equity about 13%; debt about 1% of capital) [Estimate]; its 9% AA-issuer borrowing rate is used only in the favourable case. Neocloud unsecured debt traded at 14.5–17.9% [Reported]. Nvidia's cheap debt does not make the asset safe: in Modigliani–Miller terms the discount rate follows the asset's risk, not the owner's credit rating [Inference].

### 5.8 Monte Carlo

**When all inputs vary together, owning beats selling in about one draw in five.** We drew 20,000 combinations from triangular distributions:

- starting price $5.50–11 (mode $8);
- decline 5–40% (18%);
- utilization 55–97% (85%);
- residual 0–15% (5%);
- discount rate 9–15% (12%);
- life 4–6 years;
- sale price $60–100k;
- non-Nvidia content $34–50k;
- compliance $0.5–5k;
- loss hazard 0–5%;
- share above $8 of 30–70%.

A Gaussian copula links price to utilization (+0.5), price to decline (−0.4) and utilization to residual (+0.3). In a glut, prices and utilization fall together [Estimate].

| Model and setting | P(own > sell) | Mean ($k) | P5 ($k) | Median ($k) | P95 ($k) |
|---|---|---|---|---|---|
| M4, correlated, 9–15% | 20.8% | −21.5 | −63.9 | −21.7 | +21.7 |
| M4, independent inputs, 9–15% | 15.3% | −21.9 | −56.0 | −22.2 | +13.9 |
| M4, correlated, 7–12% | 27.9% | −16.4 | −61.1 | −16.6 | +29.6 |
| M4c, correlated, 9–15% | 9.4% | −42.8 | −91.8 | −44.2 | +10.7 |
| M3, correlated, 9–15% | 26.8% | −23.0 | −81.8 | −26.1 | +46.4 |

![Figure 11. Monte Carlo (20,000 draws): incremental NPV of owning (reported waterfall) vs selling a Rubin GPU.](../charts/11_monte_carlo.png)

Take from Figure 11 that the distribution is wide and centred well below zero, and that even the deterministic base (−$1.2k) sits near the 78th percentile of the correlated draws. The base case is not pessimistic [Estimate].

The median is far below the base because the plausible ranges are skewed against ownership: price declines can be much faster than 18%, utilization much lower than 85%, and compliance much costlier than $1.5k, but not symmetrically better [Inference]. M3 has the fattest tails in both directions because Nvidia takes the whole price risk without a host to absorb it [Inference].

### 5.9 Stress tests

**Every stress the red-team reviews proposed, applied one at a time to the base, pushes ownership further below the sale** [Estimate].

| Stress (incremental NPV vs sale, $k) | M3 | M4 | M4c |
|---|---|---|---|
| Market-consistent base | −5.9 | −1.2 | −26.4 |
| Reported-terms favourable case | +29.3 | +26.1 | +4.5 |
| Price falls 30%/yr (annual cadence: Rubin Ultra 2027, Feynman 2028) | −32.2 | −22.4 | −52.7 |
| 4-year economic life | −13.9 | −14.0 | −32.2 |
| Utilization 70% (no take-or-pay) | −31.8 | −24.2 | −47.7 |
| Compliance $3k per GPU-year | −11.5 | −6.8 | −32.0 |
| Loss hazard 5%/yr (seizure, licence loss, host default) | −14.2 | −11.3 | −33.3 |
| Channel defection: 0.25 lost sales per owned GPU | −19.4 | −14.7 | −39.9 |
| Residual 0% (export-restricted resale) | −9.2 | −4.5 | −29.6 |
| "$5 per die" reading ($10 per package) | −5.9 | +31.5 | −19.8 |
| Antitrust cap: senior tranche $3 | −5.9 | −39.3 | −45.0 |
| Combined moderate frictions (compliance $2k, hazard 3%, defection 0.25) | −25.4 | −21.7 | −45.2 |
| Combined moderate frictions + 30% decline | −50.1 | −41.4 | −69.9 |

![Figure 20. Stress tests: incremental NPV of owning vs selling one Rubin GPU ($k).](../charts/20_stress_cases.png)

Take from Figure 20 that the only clear ownership gains come from the favourable headline inputs and the per-die reading, and the per-die gain disappears once the host must break even.

The 30% decline stress reflects Nvidia's annual product cadence. Per unit of compute, prices fall roughly 38% per generation (AWS prices Rubin about 60% above B300 for about 2.6× the compute; Section 6.4) [Inference]. December 2026 data point the same way: Ornn's B200 settled price fell 12.2% in the 30 days to 13 December [Reported] ([beri.net](https://www.beri.net/article/gpu-rental-prices-december-2026-ornn-b200-h100-down-12-percent-silicon-data-list-prices-up-neocloud-reservation-repricing-checklist)). Against that, Nvidia said in November that rents were rising across generations [Reported] ([TrendForce](https://www.trendforce.com/news/2026-11-19/news-nvidia-highlights-rising-gpu-rental-rates-hopper-up-to-2x-b300-up-over-60/)). Each lost sale costs about $54k of gross profit, so defection of 0.25 GPUs per owned GPU costs about $13.5k per owned GPU [Estimate].

### 5.10 The host cloud's participation constraint

**The reported waterfall only works while prices stay high, because the host pays its costs out of its own tranche.** Hosting costs about $0.76 per billable hour, plus 10% of revenue for sales and operations. Under the reported terms the host therefore loses money whenever the market price is below about $6.40 per GPU-hour, or $6.96 if it needs a $0.50/hr margin [Estimate]. On the base path ($8.00 → $6.56 → $5.38 → $4.41 → $3.62), the price is below $6.96 from the second year and below $6.40 from the third [Estimate].

| Host cloud, $ per GPU (survival-adjusted) | Yr 1 | Yr 2 | Yr 3 | Yr 4 | Yr 5 | NPV at 13% |
|---|---|---|---|---|---|---|
| Base, reported waterfall (M4) | +10,654 | +1,042 | −6,685 | −8,648 | −7,997 | −4,288 |
| Base, host guaranteed costs + $0.50/hr (M4c) | +10,654 | +3,667 | +3,631 | +3,594 | +3,558 | +20,147 |
| Favourable, M4 | +12,197 | +5,514 | −1,749 | −7,922 | −8,977 | +4,432 |

![Figure 21. The host cloud's side of the deal: NPV per Rubin GPU hosted, at 13% ($k).](../charts/21_host_cloud_economics.png)

Take from Figure 21 that the host's NPV is negative under the reported terms at base (−$4.3k) and in the low case (−$16.5k). The arrangement is stable only if the terms flex or prices hold up.

A rational host facing years 3–5 of losses would exit, renegotiate or deprioritize Nvidia-owned capacity. Making the deal incentive-compatible lowers Nvidia's take path from a flat $5.00 to $5.00, $4.64, $3.58, $2.71 and $1.99 [Estimate]. That costs Nvidia about $25k of NPV per GPU at base, taking incremental NPV from −$1.2k to −$26.4k [Estimate]. Take-or-pay commitments would not remove the risk. They turn price risk into credit risk on a small, often non-US counterparty [Inference]. The reported option for Nvidia to lease idle capacity back would move utilization risk back to Nvidia [Inference]. The WSJ reported in August 2026 that Nvidia had paused some earlier revenue-sharing deals, which shows these terms can be renegotiated [Reported] ([The Star, citing WSJ](https://www.thestar.com.my/tech/tech-news/2026/08/28/nvidia-pauses-revenue-sharing-deals-with-ai-cloud-companies-wsj-reports)).

### 5.11 After-tax view

Taxes do not change the ranking [Estimate]. The rough after-tax increment uses a 15% rate: the sale's gross profit is taxed at shipment, and ownership income is taxed after straight-line depreciation of the $66k outlay to the residual. On that basis it is:

- base: −$7.6k (M3), −$3.6k (M4) and −$25.0k (M4c);
- favourable: +$22.8k, +$20.1k and +$1.7k.

Two effects are not modelled. Ownership defers tax on Nvidia's manufacturing margin, which helps it a little. Foreign-located assets would be depreciated on slower straight-line schedules and foreign rental income could attract withholding, which hurts it [Inference].

### 5.12 Per-package or per-die?

Nobody has said whether the reported "$5 per GPU-hour" refers to a Rubin package (72 per NVL72 rack) or a die (two per package). We use packages, consistent with Nvidia's "Vera Rubin NVL72" naming. That is most likely, but not confirmed [Inference]. The difference is a factor of two. On a per-die reading Nvidia would take $10 per package-hour, more than the $8.00 starting market price. The host would get nothing, which makes the reading implausible as a stable contract [Inference]. Taken literally, it lifts M4's incremental NPV to +$31.5k. Once the host must break even (M4c), the result falls to −$19.8k [Estimate]. Any final terms should be read first for this unit.

### 5.13 Summary

> **Ownership beats selling when…** (thresholds [Estimate]; conditions [Inference])
> - **the sale is not allowed** (licence-gated markets): ownership then competes with zero and is worth +$27.6k (M4c) to +$52.8k (M4) per GPU at base;
> - **rents hold up**: a starting price of at least $8.15 at an 18% decline, or declines of 17% a year or less at $8.00 (M4). If the host must break even, about $10.12, or declines of 7.5% a year or less;
> - **utilization stays at or above about 86% billable** (M4; 88% for own-and-operate), ideally under take-or-pay from creditworthy hosts;
> - **GPUs earn for 6 years or more** (M4; 7 for own-and-operate): at 6 years and 85% utilization the breakeven start price falls to $7.00;
> - **the risk-adjusted discount rate on rents is 11.5% or less** (M4; 9.0% for own-and-operate), for example because contracts are long, senior and with strong counterparties;
> - **Nvidia under-prices the hardware**: at base, ownership wins if the GPU could otherwise sell for less than about $73.8k (M4);
> - **frictions stay low**: compliance at or below about $1.5k per GPU-year, loss hazard at or below about 1%, no customer defection, and a host willing to accept losses late in the GPU's life;
> - **Nvidia's capital is materially cheaper than buyers'**: worth ~$9k per GPU against a 13% neocloud, but only about $3k against a contracted neocloud on investment-grade debt at about 10%.
>
> **Selling wins when…** (thresholds [Estimate]; conditions [Inference])
> - **Nvidia is supply-constrained** and could sell the unit anyway: owning then costs the forgone $75k plus $45k of content at shipment;
> - **the host must earn a living**: M4c is −$26.4k at base and negative at every discount rate;
> - **rental prices fall with the annual cadence**: a 30% decline gives −$22.4k (M4);
> - **utilization or life disappoint**: 70% utilization gives −$24.2k; a 4-year life gives −$14.0k;
> - **frictions accumulate**: moderate compliance, hazard and defection together give −$21.7k, or −$41.4k with a 30% decline;
> - **customers retaliate**: 0.25 lost sales per owned GPU gives −$14.7k;
> - **regulators cap the senior tranche**: at $3 the result is −$39.3k;
> - **rents are discounted for their risk** at 13% or more: M4 is −$3.5k at 13% and −$7.8k at 15%.

Sources for this section: `models/unit_economics.py`, `models/sensitivity.py`, `data/unit_economics_results.json`, `data/sensitivity_*.csv`, `data/funding_cost_comparison.csv`, `work/model_results_digest.md`, `work/calc-verify-unit.md`, `work/redteam-econ.md`, `work/ws-valuecapture.md`, `work/verify-valuecapture.md`.

## 6. Value creation, capture, retention, ownership and scalability

**Conclusion first.** Owning a GPU lets Nvidia collect much more revenue from it than selling it. Ownership does not create much extra value, because the sale price already reflects most of the GPU's expected productivity. Under the reported revenue-share terms, Nvidia's share of a Rubin GPU's lifetime rental revenue rises from 36% to 61%. Its risk-adjusted value from that GPU falls slightly, from $54.0k to $52.8k [Estimate]. Ownership also moves two costs onto Nvidia that a sale leaves with the buyer: capital tied up for five years and the falling price of an ageing GPU. Across the AI value chain today, the money goes to the owner of the bottleneck, not to the owner of the depreciating hardware. Nvidia already holds the bottleneck by selling.

### 6.1 What we measure

We ask five questions of each business model in Section 5: who makes the GPU productive (creation); how much of the resulting revenue Nvidia collects (capture); how long it keeps that revenue and what erodes it (retention); who holds title and the residual value, meaning what the hardware is worth at the end of its working life (ownership); and how much capital each dollar of revenue needs (scalability).

The models are M1 (one-time sale), M2 (sale plus software), M3 (Nvidia owns, operates and keeps all rental revenue), M4 (Nvidia owns and takes a revenue share under the reported waterfall) and M4c (as M4, but Nvidia's take flexes so the host at least breaks even). The reported waterfall gives Nvidia the first ~$5 per GPU-hour, the host cloud up to ~$8, and shares revenue above ~$8. These terms come from a preliminary, anonymously sourced Bloomberg report that Nvidia has not confirmed [Reported] ([TipRanks/TheFly](https://www.tipranks.com/news/the-fly/nvidia-proposes-revenue-share-model-to-cloud-providers-bloomberg-says-thefly-news)).

We measure capture with the logic of Figure 8, at Section 5's market-consistent base: $8.00 per GPU-hour in year 1 falling 18% a year, 85% utilization (7,446 billable hours a year) and a five-year life. On these inputs one Rubin GPU earns about **$208k of rental revenue over its life**, undiscounted. That is the pie we divide among Nvidia, other hardware suppliers, power and facility, and the cloud operator [Estimate] (`models/unit_economics.py`).

### 6.2 The framework

**Table 6.1. Value framework by business model (one Vera Rubin GPU, market-consistent base).**

| Model | Value creation (who creates the productivity) | Value capture (Nvidia's $ and share of ~$208k lifetime GPU-hour revenue) | Value retention (duration; erosion risk) | Value ownership (title, residual) | Scalability (capital per $ of revenue; growth limit) |
|---|---|---|---|---|---|
| **M1 Sale** | Nvidia designs the chip, system and CUDA ecosystem. The buyer supplies power, facility, operations and customers. | $75k of revenue, **36%**, booked at shipment. Gross profit $54k (26%). NPV $54.0k [Estimate] | Cash in hand at once. No exposure to that unit's later price fall. Erosion comes at the franchise level, through competition at the next sale. | Buyer holds title, residual and all upside above the price. | ~$0.28 of COGS (working capital) per $ of revenue, turned in months. Capex was 1.7–6.8% of revenue in FY2015–FY2026 [Verified]. Limited by wafer, packaging and memory supply. |
| **M2 Sale + software** | As M1, plus Nvidia software (AI Enterprise, list $4,500 per GPU-year [Verified]). | ~$77k, **37%**. NPV $55.4k, of which software adds $1.4k [Estimate] | Software stream of about 5 years. Its value depends on the attach rate and the discount buyers get. | Buyer holds the hardware. Nvidia keeps the software IP. | Near-zero extra capital. Limited by attach rates. |
| **M3 Own & operate** | Nvidia supplies the asset and operations and sells to end customers. | Receives all ~$208k. After $45k of non-Nvidia content, $28k of hosting and $21k of operations, it keeps **~$114k, ~55%**. NPV $48.1k: **−$5.9k vs sale** [Estimate] | A five-year annuity that is front-loaded: annual revenue falls from $59.6k in year 1 to $26.9k in year 5. Exposed to price, utilization, life and loss [Estimate]. | Nvidia holds title and the residual (5%, $6k) and keeps all upside and downside. | $66k of cash ($120k of forgone sale plus purchased content) per $59.6k of first-year revenue: 1.1× (2.0×). Limited by balance sheet, data centres, power and channel conflict. |
| **M4 Own + revenue share** | Joint. Nvidia supplies the asset. The host supplies power, facility, operations and customers. | Takes $171k. Net of the $45k of content it must buy, that is **$126k, 61%**. The host's margin is **−$12.4k**. NPV $52.8k: **−$1.2k vs sale**. M4c: $88k, 42%, NPV −$26.4k vs sale [Estimate] | Senior on price, not on volume. The take is $37.2k a year while price ≥ $5. Hosts lose money below ~$6.40/hr, so the $5 tranche may have to give way from year 3 [Estimate]. | Nvidia holds title and the residual. The host holds the customers. Upside above $8 is shared (split undisclosed; we assume 50/50). | $66k ($120k) per $37.2k of first-year take: 1.8× (3.2×). Limited by free cash flow, host solvency, export licences and $24–29B of capex per GW [Estimate]. |

Sources: digest values from `models/unit_economics.py`. Nvidia capex history from `data/nvidia_annual_FY2015_FY2026.csv`. AI Enterprise list price from the [Nvidia licensing guide](https://docs.nvidia.com/ai-enterprise/planning-resource/licensing-guide/latest/pricing.html). Shares are nominal and before Nvidia's maintenance, compliance and loss costs. Model lifetime revenue after a 1%/yr loss hazard is $204k for M3, $167k for M4 and $131k for M4c.

![Figure 8. Who captures the lifetime rental revenue of one Rubin GPU, sale vs ownership with revenue share (nominal, market-consistent base).](../charts/08_value_capture_split.png)

Figure 8 shows that ownership raises Nvidia's share of the same $208k from 36% to 61%. Most of the gain is the $39k operator margin moving to Nvidia, plus a further $12k that the host loses [Estimate].

Three readings follow from the table.

1. **Capture rises with ownership, but the extra revenue pays for capital, time and risk.** M4 collects about $167k of revenue from a GPU Nvidia would sell for $75k, about 2.2× [Estimate]. To get it, Nvidia spends $66k of cash at once, gives up $54k of day-one gross profit, waits five years and carries price, utilization and counterparty risk. At a risk-adjusted 12% discount rate the gain disappears: M3 is −$5.9k and M4 −$1.2k against the sale [Estimate].
2. **Under the reported terms, much of Nvidia's extra share comes out of the host's pocket.** M4 beats M4c by $25k of NPV only because the host absorbs losses from year 3 [Estimate]. That is a transfer, not new value, and it lasts only as long as hosts accept it.
3. **Ownership and capture separate.** In M1 the buyer owns the asset, yet Nvidia books about a quarter of the GPU's lifetime revenue as gross profit on the day of sale [Estimate]. That reflects pricing power, not ownership.

### 6.3 Scalability: from capital-light to capital-heavy

**Selling scales with supply; owning scales with the balance sheet.**

- **Selling is capital-light.** From FY2015 to FY2026 Nvidia's cumulative capex was $16.4B, against $214.9B of cumulative free cash flow (FCF) [Verified] (`data/nvidia_annual_FY2015_FY2026.csv`). Its growth limit has been supply: Nvidia had $390B of supply commitments at 25 October 2026 [Verified] ([Nvidia CFO commentary, Q3 FY2027](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)).
- **Owning ties up capital per unit.** Each owned GPU needs about $0.32 (M3) to $0.39 (M4) of upfront cash per dollar of lifetime revenue. That revenue arrives over five years [Estimate].

At company scale our scenarios put numbers on this [Speculative]:

- **Base scenario, 2040:** fleet capex is $160B (6.8% of revenue) and fleet net book value is $332B. Return on invested capital (ROIC) is 155%, against 299% if Nvidia only sold.
- **Accelerated scenario, 2040:** fleet capex is $1,063B (18.7% of revenue), net book value is $2.8T and about 15.8M GPUs are retained that year. ROIC is 87%, against 334% for sell-only.

Owning also adds limits that selling does not have: host capacity, the host's willingness to accept the waterfall, export licences, power and customer goodwill. In our scenarios, ownership lowers ROIC, delays cash, and needs a balance sheet several times larger for the same revenue [Estimate].

### 6.4 The price-decline and obsolescence treadmill: who bears it

**Each new Nvidia generation cuts the rental value of the previous one. Whoever owns the old GPU pays that cost.**

Nvidia now ships a new architecture every year: Rubin in 2026, Rubin Ultra in the second half of 2027, Feynman in 2028 [Reported]. Price history shows how fast rents fall:

- **AWS.** It cut on-demand prices for its H100 instances by 44% in June 2025 [Verified] ([AWS](https://aws.amazon.com/blogs/aws/announcing-up-to-45-price-reduction-for-amazon-ec2-nvidia-gpu-accelerated-instances/)).
- **A100.** Market rent fell about 75% over six years, [Reported]; that is roughly 20% a year [Inference].
- **Rubin.** AWS prices Rubin about 60% above B300 for about 2.6× the compute. That implies roughly 38% less per unit of compute in one generation (prices [Reported]; per-compute decline [Inference]) ([FourWeekMBA](https://fourweekmba.com/ai-aws-prices-nvidia-rubin-60-above-b300-for-2-6x-the-compute/)).
- **B200.** Settled B200 trades fell 12.2% in the 30 days to 13 December 2026 [Reported] ([beri.net](https://www.beri.net/article/gpu-rental-prices-december-2026-ornn-b200-h100-down-12-percent-silicon-data-list-prices-up-neocloud-reservation-repricing-checklist)).

The evidence also cuts the other way. H100 rents rose through 2026, and Nvidia says Hopper capacity has been re-contracted at up to 2× its original price [Reported] ([TrendForce](https://www.trendforce.com/news/2026-11-19/news-nvidia-highlights-rising-gpu-rental-rates-hopper-up-to-2x-b300-up-over-60/)). Our base assumes 18% a year. An annual cadence is more consistent with 25–30% [Inference].

**Who bears the decline:**

- **M1:** the buyer bears all of it. As a seller, Nvidia even gains from it, because obsolescence brings buyers back for the next generation. That replacement cycle is already a form of repeated monetization, and Nvidia gets it without owning anything [Inference].
- **M3:** Nvidia bears all of it.
- **M4:** the host bears it first and Nvidia second. At $8.60 per GPU-hour Nvidia gets $5.30 and the host $3.30. If the price falls by a third, Nvidia's take falls 5.7% and the host's falls 77.8% [Estimate]. Below about $6.40 the host loses money. On the base path that happens in year 3, so the burden then moves to Nvidia: through renegotiation (M4c), host default, or idle capacity [Estimate].

**How much it matters.** At a 30% annual decline, the incremental NPV against the sale falls to −$22.4k for M4, −$32.2k for M3 and −$52.7k for M4c. A four-year life gives −$14.0k for M4. M4 breaks even at a 17.2% decline, just below the 18% base, so the base already sits on the knife-edge [Estimate]. The treadmill also shortens accounting lives: Amazon moved a subset of servers from six to five years from January 2025, citing the pace of AI technology [Verified] ([Amazon FY2025 10-K](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000004/amzn-20251231.htm)).

**Ownership creates a conflict of interest.** As a seller, Nvidia benefits from fast obsolescence. As an owner, it is hurt by it [Inference]. Keeping title does give Nvidia one lever. Under the Coase–Bulow durable-goods logic, a seller of durable goods competes with its own second-hand units. Owning the retained GPUs lets Nvidia decide when they re-enter the market, so they cannot undercut the next generation. The lever is partial, because Nvidia would own only a small share of the installed base [Inference].

### 6.5 Testing the hypothesis

> "Selling a productive asset monetizes its transfer. Retaining ownership creates an opportunity to monetize its productivity repeatedly."

**Verdict: true but incomplete.**

**What is true.** An owner is paid every period, and a seller is paid once. Ownership decouples income from the owner's effort: one Rubin GPU bills up to 7,446 hours a year at 85% utilization without any owner labour [Inference]. Per GPU, Nvidia's revenue rises about 2.2× under M4 [Estimate].

**What is missing.** Four points complete the hypothesis.

1. **The sale price already capitalizes expected productivity.** In a competitive capital market, selling and leasing an asset have the same value. This extends the Miller–Upton (1976) lease-versus-buy result [Reported]. Our base prices the hardware at its rental value: an ordinary outside buyer, outside the export framework, paying $120k all-in earns a 13.0% IRR, close to its cost of capital [Estimate]. So the "repeated" stream is the same value Nvidia already collects at the sale, received later and with more risk. Owning ≈ selling: −$5.9k (M3), −$1.2k (M4), −$26.4k (M4c) [Estimate].
2. **Repeated monetization adds value only when the owner has an edge** [Inference]:
   - **A bottleneck the sale price fails to capture.** If buyers earn excess returns, Nvidia could simply raise its prices.
   - **Cheaper capital.** With the same compliance cost and loss hazard applied to every owner, we estimate about $9k per GPU against a 13% owner and about $3k against a contracted investment-grade neocloud at about 10% [Estimate]. On debt alone the gap is 100–200 basis points against investment-grade structured neocloud debt at about 7.4% [Estimate].
   - **Better information** about life, utilization and residual values.
   - **Access others lack.** Where licences block a sale, ownership competes with zero, and its NPV is +$27.6k to +$52.8k per GPU at base [Estimate]. That is the case the 10 December 2026 framework creates for regional clouds in licence-gated markets. In it, Nvidia keeps ownership of Vera Rubin systems for their useful life [Verified] ([Axios](https://www.axios.com/2026/12/10/nvidia-jensen-huang-congress-chip-diversion)).
3. **The owner carries depreciation and obsolescence.** A single GPU is a short annuity, not a perpetuity. At 9%, a five-year annuity is worth about 35% of a perpetuity paying the same amount [Inference]. Repeated monetization becomes perpetual only at the fleet level, by re-buying each generation. That depends on the same technical leadership that already supports Nvidia's sale margins.
4. **The value chain shows where value sits.** In fast-depreciating technology, value goes to the owner of the bottleneck capability, not to the owner of the hardware (Table 6.2).

**Table 6.2. Margins along the AI value chain (most recent reported periods).**

| Layer | Company, period | Margin | Label |
|---|---|---|---|
| Bottleneck seller | Nvidia, Q3 FY2027 | Gross 74.8% GAAP / 74.9% non-GAAP; operating ~66.9% | [Verified] ([Nvidia release](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm)) |
| Owner-operator with a platform | AWS, Q3 2026 | Operating ~38.7%. Part of AWS's 2024 step-up came from extending server lives | [Verified] ([Amazon](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000038/amzn-20260930xex991.htm)) |
| Owner-operator with a platform | Google Cloud, Q3 2026 | Operating 36%. Includes TPU system sales | [Verified] ([Alphabet 10-Q](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000084/goog-20260930.htm)) |
| GPU owner (neocloud) | Nebius, Q3 2026 | AI-cloud adjusted EBITDA 53.2%, but D&A 36% of revenue (~54% excluding ~$325M of non-recurring revenue). Pre-tax breakeven guided for Q4 2027 | [Verified] ([Nebius letter](https://www.sec.gov/Archives/edgar/data/1513845/000110465926126008/tm2629571d1_ex99-2.htm)) |
| GPU owner (neocloud) | CoreWeave, Q3 2026 | Operating 5.7% (0.2% for nine months); interest 23.1% of revenue; net −19.4% | [Verified] ([CoreWeave 10-Q](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000465/crwv-20260930.htm)) |
| Model / application | Anthropic, H1 2026 | Operating −4%; compute 55% of revenue | [Verified] ([Anthropic S-1](https://www.sec.gov/Archives/edgar/data/2130357/000162828026067168/anthropicpbc-sx1.htm)) |

Nvidia's operating margin is about 12× CoreWeave's. CoreWeave holds $56.8B of property and equipment, and its annualized Q3 operating income of about $0.83B is a pre-tax return of under 2% on that base. That is below any plausible cost of capital on reported figures, although growth-stage assets explain part of the gap (figures [Verified]; comparison [Inference]).

This matches Barkai's (2020) finding that the rising share of US income went to pure profits, meaning market power, not to the owners of capital as such [Verified] ([Barkai, J. Finance](https://econpapers.repec.org/RePEc:bla:jfinan:v:75:y:2020:i:5:p:2421-2463)). AWS and Google Cloud earn durable owner-operator margins because they own a platform as well as the machines [Inference].

![Figure 18. Return on owned assets: Nvidia's modeled fleet vs ownership-model analogs (pre-tax).](../charts/18_analog_returns.png)

Figure 18 shows that, measured on Nvidia's $66k cash outlay (the $21k of Nvidia COGS plus the $45k of non-Nvidia content), the fleet earns about 57% pre-tax and looks like AWS; measured on the $120k actually given up, it earns about 9%, close to a lessor's or tower REIT's return [Estimate]. The Nvidia bars (46–69% and 7–11%) are these base estimates ±20%, a mechanical band rather than a modelled range. The cash-cost figure flatters, because the $54k of gross margin forgone is the true cost of owning.

**The hypothesis, restated.** Selling monetizes the transfer at a price that already reflects expected productivity. Retaining ownership monetizes productivity repeatedly, but it earns more than the sale only where the owner holds an edge that buyers lack: a bottleneck, cheaper capital, better information or access. The owner also carries the asset's depreciation and obsolescence. For Nvidia today, the edge that makes ownership pay is mostly regulatory access, not economics [Inference].

### 6.6 Implications

- **For Nvidia.** Ownership pays where it reaches buyers a sale cannot legally serve, at small scale. Applied to units Nvidia could otherwise sell, it swaps a capital-light toll on intellectual property for a depreciating annuity of similar value that bears the cost of Nvidia's own cadence [Inference].
- **For investors.** Rental revenue from owned GPUs should be valued like lessor or infrastructure cash flows, not like software subscriptions [Inference].
- **For owners of productive systems generally.** Owning a system beats selling one's time when the system is a bottleneck the owner controls and its returns outlast its depreciation. Otherwise ownership mainly converts income into risk, and short-lived assets must be re-bought [Inference].

*Sources for this section:* `work/ws-valuecapture.md`, `work/verify-valuecapture.md`, `work/ws-ownershipecon.md`, `work/verify-ownershipecon.md`, `work/redteam-econ.md`, `work/model_results_digest.md`.

## 7. The integrated platform question: competition and historical precedents

**Conclusion: Nvidia already works at scale in three of the six layers of an integrated compute platform (chip and system designer, infrastructure supplier, financier). It is modest in a fourth (enterprise software) and barely present in the last two (capacity owner, revenue-share platform).** It could in principle hold all six. Competitors and history point the same way. Integration pays in the layers where Nvidia controls a bottleneck and where assets are long-lived. It fails, or draws a legal remedy, when a dominant vendor owns fast-obsoleting hardware that it also sells [Inference]. Ownership should therefore stay a targeted, compliance- and financing-driven vertical. It should not become the business model [Inference].

### 7.1 Six layers: where Nvidia stands

**Nvidia is strongest in the layers it already monetises at sale. Its weakest layers are the ones the December 2026 framework would add.** Table 7.1 takes each layer in turn.

**Table 7.1. Nvidia as an integrated compute platform: status by layer (December 2026)**

| Layer | Status today (evidence) | What it would take | Reinforcing advantages | Conflicts |
|---|---|---|---|---|
| Semiconductor and system designer | Dominant. Q3 FY2027 Data Center revenue $107.6B at 74.8% gross margin; Vera Rubin NVL72 shipping [Verified]; ~79–80% of AI-accelerator vendor revenue, like-for-like [Inference] | Keep the annual cadence (Rubin Ultra H2 2027, Feynman 2028) [Reported] | CUDA; NVLink racks; $390B of supply commitments [Verified] | An owned fleet is devalued by each new Nvidia launch [Inference] |
| Infrastructure provider (racks, sites, power) | Growing. Rack-scale "AI factory" sales; $74B of data-centre leases not yet commenced, up to 20 years; $105B residual value guaranty on the SB Energy/OpenAI campus (buildings, power and transmission, not GPUs; phased in from FY2029, which begins in calendar 2028; OpenAI reimburses) [Verified] | Disclosed site strategy; Nvidia says it will "focus on exceptional sites" that "support multiple generations" [Verified] | Long-lived assets outlast any one chip generation [Inference] | Competes with data-centre developers and hyperscalers for power [Inference] |
| Capacity owner (title to deployed GPUs) | Approximately zero revenue-earning fleet. Vera Rubin regional-cloud framework announced 10 Dec 2026 [Verified policy]; no lessor accounting in filings [Verified]; 9M FY2027 capex $8.9B [Verified] | Lessor accounting and fleet disclosure; each 10% of Data Center volume retained defers ~$33B a year of upfront revenue [Estimate] | Title stops used GPUs undercutting new ones (the Coase problem); licence-gated access [Inference] | Fleet net book value of $332B by 2040 in our base scenario and $2.8T in the accelerated one [Speculative]; depreciation and residual risk [Inference] |
| Enterprise software | Modest. Last official run-rate $1.5B (Nov 2024), with >$2B exit rate guided for FY2025 [Verified]; AI Enterprise list price $4,500/GPU/yr [Verified 2024–25]; Hugging Face ($11.9B, pending), Groq (~$17B consideration) and Poolside licences [Verified] | Separately priced, disclosed software attach across the installed base | Runs on every Nvidia GPU, owned or sold [Inference] | DGX Cloud de-emphasised after channel conflict [Reported]; 10-K warns Nvidia "may fail to sell any meaningful standalone software" [Verified] |
| Financing partner | Large. Maximum guarantees $118.0B, [Verified], of which ~$13B is plausibly in force [Inference]; ~$65.5B non-marketable equity; $6.3B CoreWeave capacity backstop; DSO 64 days [Verified] | Limits on exposure to single counterparties; third-party capital (the >$500B platform MoUs) [Verified] | AA-grade funding: ~$9k per GPU vs a 13% neocloud; ~$3k vs contracted IG debt [Estimate] | Lucent/Nortel-type exposure to customer credit at the top of the cycle [Inference] |
| Recurring / revenue-share platform | Nascent. $32B neocloud agreements with revenue share "if certain criteria are met", which are contingent purchase commitments and not revenue [Verified]; RPO beyond one year $3.9B [Verified]; Bloomberg waterfall (first ~$5/GPU-hr to Nvidia) [Reported] | Host terms that the host can live with; a disclosed rental line | Senior first-dollar claim; fleet telemetry [Inference] | WSJ reports a partial pause on antitrust grounds [Reported]; host loses money below ~$6.40/hr [Estimate] |

Sources: [Nvidia 10-Q, Q3 FY2027](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm); [CFO commentary, Q3 FY2027](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm); [FY2026 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm); [Hugging Face 8-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000078/nvda-20260902.htm); [software run-rate, Q3 FY2025 call](https://www.aol.com/finance/nvidia-nvda-q3-2025-earnings-020011460.html); [The Register on AI Enterprise pricing](https://www.theregister.com/2024/08/06/nvidia_software_empire/); [WSJ via US News](https://money.usnews.com/investing/news/articles/2026-08-27/nvidia-pauses-revenue-sharing-deals-with-ai-cloud-companies-wsj-reports); `models/unit_economics.py`, `models/scenarios.py`.

The layers reinforce one another at the top of the stack and conflict at the bottom. Owning GPUs and sharing revenue with hosts turns customers into tenants and puts Nvidia on both sides of every price negotiation [Inference]. Nvidia can fund the model at today's scale, so the binding constraints are competitive, legal and economic, not financial [Inference].

### 7.2 Competitive dynamics: everyone is converging on the same menu

**Conclusion: the industry is converging on one menu (sell, lease, rent, backstop) from both ends. Nvidia, the seller, is moving toward ownership; Google and Amazon, the owners, are moving toward selling with guarantees.** Competition now runs on financing terms as well as performance [Inference].

**Google.** Google is the closest analogue to a chip designer that owns and rents its own accelerator, and it now also sells. Alphabet's Q3 2026 10-Q introduced "product revenues primarily from the sale of TPU systems". Some of these sales include options obliging Google to repurchase the hardware "at pre-set prices", which are below original cost, with maximum potential repurchase payments of $6.6B [Verified]. Inventory, mainly TPU systems, rose from $2.4B to $13.3B in nine months, and data-centre credit backstops reached $48.0B notional within $75.7B of total backstop obligations, including $10.0B for a compute-as-a-service joint venture with Blackstone (Crux AI) [Verified] ([Alphabet 10-Q, Q3 2026](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000084/goog-20260930.htm)). Google Cloud revenue was $30.7B (+103%) with $11.1B of operating income [Verified] ([Alphabet release](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000080/googexhibit991q32026.htm)). Google still buys Nvidia: the Q3 FY2027 release cites general availability of Vera Rubin-based A5X instances on Google Cloud [Verified].

**Amazon.** Amazon intends to sell Trainium outside AWS "late in 2027" ([TechTimes](https://www.techtimes.com/articles/329735/20261030/amazon-commits-selling-trainium-chips-outside-aws-late-2027-target-set.htm)) [Reported; not in Amazon's filings]. Jassy reportedly framed the choice in this report's terms: selling realises revenue sooner, renting earns more over a five-to-six-year life [Reported, unconfirmed]. Amazon is also a vendor financier, with an Anthropic facility of up to $20B (now $15B) drawable as compute is delivered, while its trailing-twelve-month free cash flow was −$42.4B [Verified] ([Amazon 10-Q, Q3 2026](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000040/amzn-20260930.htm)).

**Microsoft and Meta.** Microsoft says Maia 300 will reach multi-gigawatt deployments from 2027 ([Microsoft](https://blogs.microsoft.com/blog/2026/10/12/microsoft-to-expand-azure-maia-system-to-multi-gigawatt-deployments/)) [Reported; company claim]. Meta runs its own MTIA chips [Reported], holds an AMD warrant tied to 6 GW (below) [Verified] and reportedly rents Google TPUs [Reported, unconfirmed]. With several supply lines each, hyperscalers cap Nvidia's pricing power [Inference].

**AMD.** AMD's Q3 2026 Data Center revenue was $8.5B (+97%), and Anthropic, Meta, Microsoft, OpenAI and Oracle Cloud run workloads on its Helios racks [Verified] ([AMD release](https://www.sec.gov/Archives/edgar/data/2488/000000248826000188/q32026991.htm)). AMD buys share with equity. It has issued two warrants, each for up to 160M shares at $0.01, to OpenAI (October 2025) and Meta (February 2026), each tied to 6 GW [Verified] ([AMD–Meta 8-K](https://www.sec.gov/Archives/edgar/data/2488/000000248826000045/pressreleasedatedfebruary2.htm)). The $1,179M non-cash warrant charge to date is mostly a remeasurement loss in other income; a further $4.5B of grant-date fair value will reduce revenue as it is earned [Verified] ([AMD 10-Q](https://www.sec.gov/Archives/edgar/data/2488/000000248826000191/amd-20260926.htm)). AMD rose 11.6% on 17 December [Verified] and is the natural "own your compute" alternative for buyers that want title [Inference].

**Broadcom as vendor-lessor.** Broadcom's AI semiconductor revenue was $22.3B (+245%) in the quarter to 1 November 2026, with $26.0B guided for the next quarter [Verified] ([Broadcom release](https://www.sec.gov/Archives/edgar/data/1730168/000173016826000089/avgo-11012026x8kxex99.htm)). Its FY2026 10-K discloses a financing stack larger than anything Nvidia has offered on GPUs [Verified] ([Broadcom FY2026 10-K](https://www.sec.gov/Archives/edgar/data/1730168/000173016826000094/avgo-20261101.htm)):
- an 85% residual value guaranty (cap $29B);
- a 72.5% guaranty (cap $43B);
- a $15.7B secured term loan to a customer for rack purchases;
- up to $42B of lessee convertible notes.

The racks are custom-accelerator systems leased to a customer, most plausibly Anthropic's $161.2B of TPU leases [Inference] ([Anthropic 424B4](https://www.sec.gov/Archives/edgar/data/2130357/000162828026074944/anthropicpbc-424b4.htm)). Nvidia's reported support for Anthropic's $17B chip financing is up to 25% of residual value, a ceiling of $4.25B [Reported]. Vendor financing is therefore industry practice, not a feature peculiar to Nvidia [Inference].

**Neoclouds: customers that become competitors.** The reported waterfall leaves the host a thin, leveraged band of roughly $3 per GPU-hour, between Nvidia's ~$5 and the ~$8 sharing threshold (tranches [Reported]; band [Inference]). Scaled US neoclouds, which raise contract-backed debt (CoreWeave's December term loan priced at about 7.4% ([CoreWeave Ex. 99.1](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000496/ex991ddtl45.htm)) [Verified]), would compete with an Nvidia-owned fleet that has Nvidia's cost of capital and first call on supply [Inference]. Nebius fell 9.9% and 6.6% on 10–11 December, partly on unrelated news [Reported], and Jim Chanos asked what neocloud moat remains ([TIKR](https://www.tikr.com/blog/nvidia-will-rent-its-own-chips-please-explain-that-neocloud-moat-to-me-again-says-jim-chanos-bad-news-for-coreweave-and-nebius)) [Reported]. Capital-poor, non-US operators gain, because their alternative is no deployment at all [Inference].

**China is lost.** In November 2026 Nvidia stopped shipping H200 to China and is not seeking licences for a successor. Its Q4 FY2027 guidance assumes no China Data Center compute revenue [Verified]. IDC data put Huawei at 28% of China AI-chip units in H1 2026, against Nvidia's 34% ([temperature2/Reuters](https://temperature2.com/p/2026-10-13-nvidia-china-chip-share-falls-huawei-gains/)) [Reported]. Ownership does not recover this market. It is a tool for the licence-gated markets around China [Inference].

**Share.** Like-for-like, Nvidia held about 79–80% of AI-accelerator vendor revenue in calendar Q3 2026 [Inference]. At a frontier lab the picture differs: in Anthropic's final prospectus about 42% of disclosed compute commitments run on TPUs and 38% on Nvidia, and about 19% on Nvidia once the cancellable SpaceXAI and now-terminable $34.9B Lambda agreements are excluded [Inference]. These totals mix firm and "up to" amounts [Verified].

### 7.3 Customer conflict

**Conclusion: the ownership model is aimed at the least defended part of Nvidia's book. Its main cost is the incentive it gives Nvidia's own sales channel to promote rivals.** Hyperscale customers were $60.1B (56%) of Q3 FY2027 Data Center revenue, growing 71%. AI Clouds, Industrial & Enterprise (ACIE) was $47.5B (44%), growing 195% [Verified] ([CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)).

**Table 7.2. Who is in conflict with an owning Nvidia**

| Group | Exposure | Conflict | Likely response | Label |
|---|---|---|---|---|
| Hyperscalers | 56% of DC revenue; not targeted | Nvidia becomes a landlord in regional markets they serve | Sell their own silicon with guarantees (TPU repurchase options, Trainium external sales) | [Verified]/[Inference] |
| Neoclouds | Inside ACIE; Nvidia holds stakes in several | Lose title, price upside and, in the earlier programme, choice of end customer | Weak ones accept the operator role; strong ones keep buying with contract-backed debt or diversify to AMD/TPU | [Inference] |
| OEMs | Dell AI servers $22.0B a quarter, backlog $132.3B; Dell Financial Services originations $6.5B a quarter | Nvidia chooses the integrator; OEM leasing arms compete with Nvidia | Push AMD Helios, their own leasing and "sovereign ownership" | [Verified]/[Inference] |
| Sovereigns | Partly ACIE | "Sovereign AI" implies national title | Cheap-capital states buy or diversify; capital-light states rent | [Speculative] |
| Regulators | Nvidia ~79–80% share | Tying, discrimination, foreclosure, a supplier-set price floor | Remedies on the United Shoe/IBM pattern | [Inference] |

Sources: [Dell Q3 FY2027 release](https://www.sec.gov/Archives/edgar/data/1571996/000157199626000050/exhibit991earnings8kq3fy27.htm); [Alphabet 10-Q](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000084/goog-20260930.htm).

Dell's 8.85% fall on 11 December was confounded by its PC outlook and the Nscale pause; the Jefferies "12% of FY2028 revenue at risk" refers to Nscale, not to Nvidia ownership ([Seeking Alpha](https://seekingalpha.com/news/4681740-dell-falls-nearly-8-amid-nvidias-supply-shift-weakened-pc-market-outlook)) [Reported].

Defection does not need to be large to remove the gain. In the reported-terms favourable case, ownership stops adding value once each owned GPU costs Nvidia about 0.48 GPUs of sales elsewhere [Estimate]. In the market-consistent base case there is no gain to protect: any defection makes owning worse. A defection rate of 0.25 moves M4's incremental NPV from −$1.2k to −$14.7k per GPU [Estimate] (`models/unit_economics.py`). One mitigating factor: in the five licence-required countries AMD Instinct faces the same licensing, so switching vendor there is not an escape from compliance [Inference].

Antitrust risk grows with the model's success. China's SAMR made a preliminary finding in September 2025 that Nvidia's compliance with US export controls "discriminated unfairly" against Chinese customers [Verified] ([Nvidia 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm)). Rent-only supply to one class of customer is also a form of differential supply [Inference]. The US national-security rationale weakens a US challenge but does not bind competition authorities in Brazil, Indonesia, Malaysia, Singapore, the EU, Korea or China [Inference]. The further ownership spreads beyond the export-control mandate, the thinner that shield becomes [Inference].

### 7.4 Historical precedents

**Conclusion: every successful "own and monetise productivity" model had either long-lived assets or near-zero marginal capital. A GPU fleet has neither. Where dominant vendors leased their own fast-improving machines, regulators forced them to sell as well, and other owners of the old machines were wiped out by the vendor's next generation.** [Inference]

Pre-EDGAR history (United Shoe, IBM, Xerox 914 pricing, Rolls-Royce) is standard business history that we could not re-verify against primary sources; it is labelled [Reported].

**Table 7.3. Historical analogues: ownership, leasing, vendor finance and recurring models**

| Analogue | What happened | Returns / margin outcome | Lesson for Nvidia | Label |
|---|---|---|---|---|
| United Shoe (1953) and IBM (1956 consent decree) | Dominant lease-only vendors. United Shoe's leasing was held to be monopolisation (*U.S. v. United Shoe Machinery*, 110 F. Supp. 295). IBM had to offer machines for sale on terms no less favourable than leases, and unbundled software in 1969. Itel and other third-party lessors collapsed (Chapter 11, 1981) after IBM's 303x/4300 price cuts | Very high returns under monopoly, then remedies | The standard remedy is "must also offer to sell", which would remove the price floor. The owner of the roadmap destroys other owners' residual values, and with ownership also its own | [Reported] |
| Xerox 914 (1959) | Leased at ~$95/month including 2,000 copies, plus ~4¢ per extra copy. A 1975 FTC order forced patent licensing; Japanese rivals sold cheaper machines outright. In 2001–02 Xerox restated sales-type leases: equipment-sale revenue cut by $6.4B for 1997–2001, offset by $5.1B recognised later (net $1.3B; $1.9B including earlier years) ([Xerox 2001 10-K, Ex. 13](https://www.sec.gov/Archives/edgar/data/108772/000095013002004718/dex13.txt)) | Explosive growth while it held a monopoly; share loss afterwards | Metering captures the most while technology is unrivalled. Once rivals can sell, the meter becomes a price umbrella. Lease accounting is where the model breaks | [Reported] (lease terms); [Verified] (restatement) |
| Rolls-Royce TotalCare ("power by the hour") | Engines sold near or below cost; profit earned per flying hour over 20–25 years. Flying hours collapsed in 2020, followed by a ~£2B rights issue | Aftermarket profits, but cash flow moved with the cycle | A usage-linked $5 strip carries utilisation risk unless it is a fixed minimum. Engines last ~25 years; Rubin lasts 5–6 | [Reported] |
| GE Capital | 2007: assets $646.1B, debt/equity 8.10:1, net earnings $10.3B (46% of GE's net, 55% of continuing earnings). 2015: exited ~$200B of ending net investment with a ~$16B after-tax charge, keeping only the industrial "verticals" ([GE 2007 Ex. 13](https://www.sec.gov/Archives/edgar/data/40545/000004054508000011/ex13.htm); [GE 8-K, Apr 2015](https://www.sec.gov/Archives/edgar/data/40545/000004054515000036/ge8kex99apr10.htm)) | Inflated earnings in the upswing; near-failure in 2008 | Keep only the financing that unlocks industrial sales | [Verified] |
| GECAS / AerCap | GECAS sold to AerCap in 2021 (111.5M shares + $24B cash + $1B). AerCap 2025 lease revenue $7.37B; net income $3.75B, including $0.82B of gains on sale; aircraft depreciated over 25 years to a 15% residual ([AerCap 20-F](https://www.sec.gov/Archives/edgar/data/1378789/000162828026007513/aer-20251231.htm)) | Durable but cyclical; a peer (Air Lease) earns roughly zero spread before gains on sale | Leasing works when assets last 4–5× longer than GPUs and the lessor is not the manufacturer | [Verified]; [Inference] (spread) |
| Caterpillar Financial | 2025 segment revenue $4.22B, profit $966M on $41.5B of assets ([Cat 10-K](https://www.sec.gov/Archives/edgar/data/18230/000001823026000008/cat-20251231.htm)) | ~2.5% pre-tax return on assets | A captive lender is a sales enabler with low ROA, worth having only for the sales it unlocks | [Verified]; [Inference] (ROA) |
| Lucent / Nortel vendor finance | Lucent had $8.1B of commitments in 2000; at FY2001 year-end its reserve balance on drawn commitments was $2.1B against $3.0B drawn (~70% of funded exposure). This is a balance-sheet reserve, distinct from the $2.25B FY2001 P&L provision, which also includes trade-receivable bad debt. Revenue fell 26%. Nortel's revenue fell 62% from 2000 to 2002, with provisions at ~66% of drawn exposure (see §4.9) | Collapse in gross margin (Nortel 45.9% to 19.1%) | Vendor support peaks when customer quality is lowest, and third-party lenders leave in the downturn | [Verified] |
| AWS | 2025 operating margin 35.4% (37.0% in 2024); return on average segment assets 30.1% to 22.3%; net PP&E additions 75% of sales. Server lives cut from 6 to 5 years for AI, adding $1.4B of depreciation ([Amazon 10-K 2025](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000004/amzn-20251231.htm)) | ~20–30% pre-tax return on assets; part of the 2024 margin jump came from a server-life accounting change | AWS owns the customer, the software and a fleet that spans generations. Nvidia's plan gives it the asset but leaves the customer with the host | [Verified]; [Inference] (returns) |
| Arm | FY2026 revenue $4.92B; royalties 53%; ~98% gross margin; 18% operating margin; 30% of revenue from related parties ([Arm 20-F](https://www.sec.gov/Archives/edgar/data/1973239/000197323926000097/arm-20260331.htm)) | Durable recurring toll, small absolute capture | A royalty is capital-light and recurring but captures less per unit than Nvidia's ~75% hardware margin | [Verified] |
| Adobe subscription shift | FY2013 revenue −8%, operating income −64%; subscriptions 96% of revenue by FY2025, when revenue was 5.4× FY2012 ([Adobe 10-K FY2025](https://www.sec.gov/Archives/edgar/data/796343/000079634326000003/adbe-20251128.htm)) | J-curve, then re-rating | Investors tolerate a J-curve when KPIs are disclosed and capex is trivial. Nvidia's would be capex-heavy | [Verified] |
| American Tower | Revenue $10.64B on $63.2B of assets; >$54B of non-cancellable lease revenue (~5.1× annual revenue); ~3% escalators; ~2% churn ([AMT 10-K](https://www.sec.gov/Archives/edgar/data/1053507/000105350726000035/amt-20251231.htm)) | Modest but highly valued return | The tower-like layer of AI is power, land and shells, where Nvidia's leases and the SB Energy guaranty already sit, not the GPUs | [Verified] |
| Google TPU | Owner-renter since 2018, now selling TPU systems with repurchase options ($6.6B) and backstops ($75.7B) | Not disclosed; Google Cloud margin 36%, blended | The two models converge: both put the designer's balance sheet behind deployed compute. They differ in accounting and control of title | [Verified]; [Inference] |

Figure 18 in Section 6 sets the return on owned assets in these analogues against the modelled Nvidia fleet. We do not repeat it here.

Two numbers show why GPUs are harder than aircraft or towers. With GPU-hour prices falling 15% a year, about 62% of a six-year rental stream arrives in years 1–3 (about 68% discounted at 10%) [Estimate]. And the owner of the hardware earns little: CoreWeave's Q3 2026 operating margin was about 5.7% ([CoreWeave Q3 2026 release](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000461/coreweave3q26earningspress.htm)), below its cost of capital on reported numbers, while Nvidia earns a 74.8% gross margin on the bottleneck it supplies (figures [Verified]; comparison [Inference]).

### 7.5 When does "own and rent" beat "sell"?

**Conclusion: Nvidia passes the tests that concern control and fails the tests that concern the asset.**

**Table 7.4. Success conditions from the analogues, scored for Nvidia**

| Condition | Where it held | Nvidia today | Score |
|---|---|---|---|
| Asset life long relative to product cycle | Aircraft (25 yrs), towers (decades) | GPUs 5–6 yrs on an annual cadence | Fails [Inference] |
| Owner is not the source of obsolescence | AerCap, American Tower | Nvidia sets the cadence (the IBM conflict) | Fails [Inference] |
| Owner controls demand and utilisation | AWS | Host owns the customer; Nvidia holds a senior slice | Partial [Inference] |
| Contracted, escalating revenue | American Tower (~5.1× backlog) | Multi-year terms sought, not final | Partial [Reported] |
| Moderate, diversified leverage | Caterpillar, not GE | Debt $32.4B, but $118.0B of guarantees concentrated in one $105B campus | Partial (figures [Verified]; verdict [Inference]) |
| Regulatory acceptability | Failed for United Shoe, IBM, Xerox | Anti-diversion rationale, but a dominant-firm price floor | Mixed [Inference] |
| Durable technology lead | Xerox to 1975; IBM in the 1960s | CUDA strong; ~80% share eroding at the margin | Strong, eroding [Inference] |

### 7.6 Answer to the integrated platform question

**Nvidia can become all six things, but each layer should be judged on whether it protects the bottleneck.** [Inference]

- **Already true:** designer, systems and infrastructure supplier, and financier. These are verified in filings and growing [Verified].
- **Worth building:** recurring software across the installed base, and long-lived infrastructure (power, shells, 20-year leases). These are the Arm, Adobe and tower parts of the analogue set [Inference].
- **Worth keeping narrow:** title to GPUs and senior revenue shares. These are the IBM and Xerox parts, which worked until competition, regulators or a new generation arrived. The GE-2015 and Caterpillar template fits: ownership where it unlocks sales that are otherwise impossible (licence-gated markets, credit-constrained hosts), and selling everywhere else [Inference]. Applied broadly (base scenario, 75% displacement), ownership lowers value by $263B at 12%; confined to licence-gated demand (0% displacement), it adds about +$101B [Estimate].
- **What would change this view:** ownership extended to US or allied neoclouds or to hyperscalers, at least 10% of shipments retained, and a disclosed rental line (Section 11) [Inference].

*Sources for this section: `work/ws-competition.md`, `work/verify-competition.md`, `work/ws-longterm.md` §3–4, `work/verify-longterm.md`, `work/ws-history.md`, `work/redteam-strategic.md` §2–3, `work/ws-ownershipecon.md` §5.5, `work/model_results_digest.md`, `data/claim_verification_ledger.csv` (COMPETITION-01 to -32, LONGTERM-01 to -33).*

## 8. Scenarios to 2040

**Conclusion first.** At company scale, retaining ownership of GPUs lowers Nvidia's value in every scenario except one that depends on conditions not yet met. In our base scenario Nvidia retains 3% of data-centre (DC) output in 2027, rising to 8% by 2035. Recurring revenue reaches 13% of revenue by 2040, cumulative free cash flow (FCF) is $183B lower over 2027–2032, and the owned fleet's net book value reaches $332B. Value falls by $263B at a 12% discount rate [Speculative]. The sign turns positive (+$101B) only if the retained GPUs serve demand that Nvidia could not otherwise reach, such as licence-gated markets [Speculative].

A conditional "accelerated" path adds about $2.55T at 12%. It assumes ownership spreads beyond export-controlled markets, the reported revenue-share terms hold, and half the retained units reach otherwise-unserved demand. It needs a $2.8T owned fleet and about 15.8M GPUs retained in 2040, and three-quarters of its value lies beyond 2040 [Speculative]. An "overreach" path, which retains at scale and then meets a price bust, destroys about $2.73T [Speculative]. These are scenarios, not forecasts; their use is to show which assumptions decide the answer. Unless a source is given, all forecast figures are hypothetical outputs of `models/scenarios.py` and `models/scenario_inputs.json` (version 2), in calendar years (CY2027 ≈ Nvidia FY2028).

### 8.1 Method

**A cohort model compared with a sell-only twin.** Each year Nvidia's DC system output follows a revenue envelope, and a share of it, the **retained share**, is kept under an ownership model instead of sold, at a nominal $75k per Vera Rubin GPU package. Each year's retained units form a **cohort** that earns, depreciates and retires together. A cohort earns Nvidia's per-GPU take from the Section 5 unit model, survival-adjusted for an annual loss hazard (seizure, licence loss, host default). Nvidia capitalizes its own manufacturing cost plus $45k of non-Nvidia content, depreciates it straight-line to the residual, writes off hazard losses, books any impairment, and receives the residual at end of life [Estimate].

Two frictions link ownership to lost sales:

- **Displacement** is the share of retained units that Nvidia could otherwise have sold. The remainder is demand only ownership can reach, such as buyers in licence-gated countries.
- **Channel defection** is the number of sales lost to rivals per retained GPU, because customers resent competing with their supplier.

**The counterfactual.** The sell-only twin retains nothing: it sells the displaced share and does not serve the remainder. The difference between the runs is the value of ownership. The sell-only line therefore depends on the retained share and displacement; in 2040 it is $2,216B in the base and $2,259B in the overreach case, which share one envelope [Estimate].

**Valuation.** We discount the annual FCF difference, mid-year, at 9% (an AA-issuer financing rate, below Nvidia's equity-dominated WACC of about 12–13%) and 12% (a risk-adjusted rate for GPU rents, as in Section 5). Terminal value (TV), the value of all cash flows after 2040, is a perpetuity on the 2040 FCF difference growing at 3% a year, reported separately from the explicit period. At 3.5% growth the base total at 12% would be −$267B rather than −$263B, and the accelerated total would be +$2.67T rather than +$2.55T [Estimate].

Return on invested capital (ROIC) here is net operating profit after tax divided by opening operating capital: corporate capital, net working capital at 10% of revenue, and fleet net book value (NBV, cost less accumulated depreciation and write-downs).

**What is confirmed, estimated and hypothetical.**

- **Confirmed.** The FY2027 base year is built from nine months of reported revenue ($293.7B) plus the fourth-quarter guide of $130.0B ±3% [Verified] ([Nvidia Q3 FY2027 press release](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm)). That gives FY2027 revenue of about $423.7B, of which DC is about $393B [Inference]. The first forecast year applies the ~75% FY2028 growth outlook given on the November 2026 call [Verified] ([GuruFocus call summary](https://www.gurufocus.com/news/9206596/nvidia-corp-nvda-q3-2027-earnings-call-highlights-record-116-billion-revenue-vera-rubins-historic-ramp-and-a-raised-fy2028-outlook)).
- **Estimated.** The unit calibration comes from Section 5. Corporate invested capital starts at $26B and base-year software and services revenue at $4.0B [Estimate]. The last official software and services run-rate was ~$1.5B in November 2024 [Verified] ([Q3 FY2025 call via AOL](https://www.aol.com/finance/nvidia-nvda-q3-2025-earnings-020011460.html)), so the $4.0B is an assumption.
- **Hypothetical.** Everything after FY2028: the envelopes, the retained shares, displacement, defection, margins and shocks [Speculative].

### 8.2 Assumptions by scenario

The four scenarios differ in how much is retained, on what terms, and in what demand environment [Speculative].

| Assumption | Conservative | Base | Accelerated (conditional) | Overreach stress |
|---|---|---|---|---|
| DC envelope (Nvidia FY) | Bear: −25% digestion year in FY2029 | Consensus to FY2031, then normalising growth | Bull: Nvidia's $3–4T spend thesis | Same as base |
| DC system value, CY2027 / 2030 / 2040 ($B) | 690 / 531 / 895 | 690 / 1,110 / 2,150 | 720 / 1,550 / 3,938 | 690 / 1,110 / 2,150 |
| Retained share, 2027 → 2030 → 2035 → 2040 | 2% → 2% → 1% → 1% (3% peak in 2028) | 3% → 6% → 8% → 8% | 4% → 15% → 25% → 30% | 4% → 15% → 20% → 20% |
| Displacement / defection | 100% / 0.25 | 75% / 0.10 | 50% / 0 | 100% / 0.25 |
| Unit model | M4c (host must break even) | M4c | M4 (reported waterfall) | M4c |
| Start price, annual decline ($/GPU-hr) | $6.50, −30% | $8.00, −18% | $9.00, −12% | $6.50, −30% |
| Utilization / life / residual | 70% / 4 yrs / 0% | 85% / 5 yrs / 5% | 88% / 6 yrs / 12% | 70% / 4 yrs / 0% |
| Compliance ($/GPU-yr) / loss hazard | $3,000 / 3% | $1,500 / 1% | $1,000 / 0.5% | $3,000 / 3% |
| Hardware gross margin, 2027 → 2040 | 71% → 58% | 72% → 67% | 73% → 70% | 72% → 67% |
| Shocks | 25% fleet impairment and $20B guarantee losses in 2029 (losses in both runs) | None | None | 30% fleet impairment in 2030 |

The accelerated case requires ownership to be offered beyond export-controlled markets, for example to US or allied neoclouds, for three years or more [Speculative]. Today the disclosed owned fleet is about zero [Inference]; nine-month FY2027 purchases of property, equipment and intangibles were $8.9B [Verified] ([CFO commentary, Q3 FY2027](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)). The base 2027 retention of $21B (3% of $690B of DC system value) is about two-thirds of StoneX's estimate that ~$31B a year of FY2028 revenue could shift to rentals [Reported] ([Stocktwits on StoneX](https://stocktwits.com/news-articles/markets/equity/nvidia-faces-31-b-revenue-shift-under-vera-rubin-rental-plan-stone-x-says-as-it-cuts-price-target/cN58XY6R9yF)).

### 8.3 Revenue, recurring share and margins

**Ownership changes the mix of revenue much more than its level.** Each cell shows the ownership case and, in brackets, the sell-only twin [Speculative]. Recurring revenue is rental or revenue-share revenue plus software and services.

**2027**

| Scenario | Revenue ($B) | Recurring (% of rev.) | Gross margin | Operating margin | FCF ($B) | Capex, total (fleet) ($B) | ROIC |
|---|---|---|---|---|---|---|---|
| Conservative | 715 (727) | 1.3% | 70.3% (70.6%) | 62.2% (62.6%) | 329 (345) | 23 (12) | 546% (560%) |
| Base | 716 (723) | 2.2% | 71.4% (71.6%) | 63.3% (63.6%) | 330 (349) | 29 (18) | 557% (565%) |
| Accelerated | 746 (744) | 2.9% | 72.5% (72.5%) | 65.0% (65.0%) | 346 (367) | 36 (25) | 596% (595%) |
| Overreach | 703 (728) | 2.1% | 70.8% (71.6%) | 62.7% (63.6%) | 318 (351) | 35 (24) | 542% (569%) |

**2030**

| Scenario | Revenue ($B) | Recurring | Gross margin | Operating margin | FCF ($B) | Capex, total (fleet) ($B) | ROIC |
|---|---|---|---|---|---|---|---|
| Conservative | 572 (578) | 2.4% | 59.9% (61.5%) | 48.8% (50.5%) | 227 (238) | 19 (10) | 223% (265%) |
| Base | 1,160 (1,144) | 7.2% | 68.6% (69.8%) | 60.0% (61.3%) | 533 (570) | 77 (60) | 265% (377%) |
| Accelerated | 1,616 (1,487) | 16.0% | 71.6% (71.8%) | 63.9% (64.2%) | 672 (767) | 229 (205) | 250% (436%) |
| Overreach | 1,045 (1,160) | 9.8% | 64.5% (69.8%) | 48.0% (61.3%) | 397 (578) | 166 (150) | 164% (378%) |

**2035**

| Scenario | Revenue ($B) | Recurring | Gross margin | Operating margin | FCF ($B) | Capex, total (fleet) ($B) | ROIC |
|---|---|---|---|---|---|---|---|
| Conservative | 790 (793) | 1.9% | 57.5% (58.5%) | 46.4% (47.5%) | 302 (309) | 19 (7) | 215% (241%) |
| Base | 1,768 (1,688) | 12.0% | 65.6% (68.4%) | 56.7% (59.7%) | 793 (827) | 147 (120) | 177% (325%) |
| Accelerated | 3,450 (2,433) | 40.1% | 70.3% (71.0%) | 62.3% (63.2%) | 1,474 (1,258) | 648 (596) | 111% (359%) |
| Overreach | 1,526 (1,721) | 15.5% | 52.6% (68.4%) | 42.5% (59.7%) | 482 (843) | 324 (301) | 92% (326%) |

**2040**

| Scenario | Revenue ($B) | Recurring | Gross margin | Operating margin | FCF ($B) | Capex, total (fleet) ($B) | ROIC |
|---|---|---|---|---|---|---|---|
| Conservative | 981 (986) | 1.8% | 57.7% (58.5%) | 46.7% (47.5%) | 376 (385) | 24 (9) | 215% (235%) |
| Base | 2,347 (2,216) | 13.1% | 63.8% (67.0%) | 54.6% (58.0%) | 1,035 (1,058) | 195 (160) | 155% (299%) |
| Accelerated | 5,699 (3,482) | 50.2% | 69.5% (70.1%) | 61.2% (62.1%) | 2,533 (1,772) | 1,149 (1,063) | 87% (334%) |
| Overreach | 2,018 (2,259) | 16.2% | 49.6% (67.0%) | 39.2% (58.0%) | 614 (1,079) | 430 (400) | 78% (299%) |

![Figure 13. Total revenue by scenario, with ownership and sell-only, 2027–2040.](../charts/13_scenario_revenue.png)

Take from Figure 13 that ownership lifts reported revenue clearly only in the accelerated case, where stacked rents from six-year cohorts on favourable terms, half of them serving demand the sell-only twin cannot reach, outrun the sales forgone.

![Figure 14. Recurring revenue (rental or revenue share, plus software and services) as a share of total revenue.](../charts/14_scenario_recurring_pct.png)

Take from Figure 14 that recurring revenue stays below a fifth of the total except on the accelerated path.

**Margins fall wherever ownership grows.**

- Base 2040 operating margin is 54.6% against 58.0% sell-only, because rental revenue carries depreciation, maintenance, compliance and hazard losses that a sale does not [Speculative].
- Overreach 2040 gross margin is 49.6% against 67.0% [Speculative].
- The accelerated case holds margins near sell-only levels only because it assumes the reported terms, a six-year life and a 12% residual, the favourable side of most Section 5 parameters [Inference].

### 8.4 Cash flow, capex and returns

**Owning creates a lessor's J-curve, and only the accelerated case climbs out of it.** Capex is paid at deployment and rents arrive over four to six years, so FCF falls while the fleet grows [Estimate].

![Figure 15. Free cash flow with ownership (solid) and sell-only (dashed), 2027–2040.](../charts/15_scenario_fcf_jcurve.png)

Take from Figure 15 that the base case never earns back its early FCF shortfall. The accelerated case crosses over in 2033 because each GPU returns about three times its sale price and half the units add new demand.

| Scenario | Cum. FCF change 2027–32 ($B) | Cum. FCF change 2027–40 ($B) | First year own FCF > sell-only | 2040 FCF change ($B) |
|---|---|---|---|---|
| Conservative | −79 | −148 | Never | −9 |
| Base | −183 | −406 | Never | −23 |
| Accelerated | −295 | +2,827 | 2033 (cumulative breakeven 2035) | +761 |
| Overreach | −908 | −3,978 | Never | −465 |

All figures are [Speculative].

![Figure 16. ROIC on operating capital (left) and owned-fleet net book value on a log scale (right).](../charts/16_scenario_roic_fleet.png)

Take from Figure 16 the trend, not the level: every owned fleet dilutes returns. In 2040 base ROIC is 155% against 299% sell-only, and accelerated ROIC is 87% against 334% [Speculative].

### 8.5 Ownership requirements, obsolescence and financing exposure

**Ownership turns a capital-light seller into a fleet owner whose book can rival its annual cash generation.** The table shows what each scenario requires and what it puts at risk [Speculative]. "Write-downs" are impairments plus hazard write-offs in that year.

| Scenario, year | Fleet capex ($B) | Fleet NBV ($B) | Retained GPUs that year (M) | Write-downs ($B) | Fleet NBV ÷ FCF |
|---|---|---|---|---|---|
| Conservative 2027 / 2030 / 2035 / 2040 | 12 / 10 / 7 / 9 | 9 / 14 / 11 / 13 | 0.18 / 0.14 / 0.10 / 0.12 | 0.4 / 0.7 / 0.6 / 0.6 | 0.03 / 0.06 / 0.04 / 0.03 |
| Base 2027 / 2030 / 2035 / 2040 | 18 / 60 / 120 / 160 | 15 / 95 / 233 / 332 | 0.28 / 0.89 / 1.75 / 2.29 | 0.2 / 1.2 / 3.2 / 4.6 | 0.04 / 0.18 / 0.29 / 0.32 |
| Accelerated 2027 / 2030 / 2035 / 2040 | 25 / 205 / 596 / 1,063 | 22 / 308 / 1,419 / 2,823 | 0.38 / 3.10 / 8.93 / 15.75 | 0.1 / 1.8 / 8.6 / 17.3 | 0.06 / 0.46 / 0.96 / 1.11 |
| Overreach 2027 / 2030 / 2035 / 2040 | 24 / 150 / 301 / 400 | 18 / 121 / 400 / 550 | 0.37 / 2.22 / 4.39 / 5.73 | 0.7 / 83.6 / 19.6 / 27.6 | 0.06 / 0.30 / 0.83 / 0.90 |

**Cumulative requirements, 2027–2040** [Speculative]:

| Scenario | Fleet capex | Hazard write-offs | Impairments |
|---|---|---|---|
| Conservative | $136B | $9B | $6.9B (2029) |
| Base | $1.34T | $35B | none |
| Accelerated | $6.79T | $100B | none |
| Overreach | $3.31T | $211B | $75.8B (2030) |

**Scale against today's balance sheet.** At 25 October 2026 Nvidia had total assets of $372.2B and equity of $266.7B [Verified] ([Nvidia Q3 FY2027 press release](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm)). The base 2040 fleet alone ($332B) is close to today's total assets. The accelerated fleet ($2.8T) is about 7.6 times them, a lessor larger than any that exists [Inference].

**Obsolescence exposure.** With an annual architecture cadence, the fleet's value depends on prices for GPUs Nvidia itself makes obsolete (Section 6.4). In the overreach case the 2030 bust, modelled as a 30% impairment of the live fleet, costs $76B in one year, and hazard losses cost $211B over the period [Speculative].

**Financing exposure.** The model funds the fleet from FCF, with no debt or financing cost. By 2040 fleet NBV is 0.32× annual FCF in the base case and 1.11× in the accelerated case, where fleet capex absorbs 30% of pre-fleet FCF ($1,063B of $3,596B) [Estimate]. That cash competes with buybacks: Nvidia plans to use $227.3B of authorisation through fiscal 2028 [Verified] ([CFO commentary, Q3 FY2027](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)). Any fleet financed with debt or third-party capital would add interest costs and counterparty exposure that the model leaves out [Inference].

### 8.6 Value per computing asset

**A retained GPU yields more revenue than a sold one, but less cash per dollar invested, except on accelerated terms.** The table applies each scenario's unit terms to its 2027 cohort, per GPU, survival-adjusted [Estimate]. "Incremental NPV" is the net present value of owning minus selling the same GPU at 12%, assuming the unit would otherwise have been sold (100% displacement) and including that scenario's channel defection.

| Per GPU, 2027 cohort | Lifetime Nvidia revenue ($k) | × $75k sale | PV of revenue at 12% ($k) | Lifetime net cash after capex ($k) | Incremental NPV vs sale at 12% ($k) |
|---|---|---|---|---|---|
| Sold GPU (M1) | 75.0 | 1.0× | 75.0 | 54.0 | — |
| Sold GPU + software (M2) | 77.0 | 1.03× | — | 55.8 | +1.4 |
| Conservative (M4c) | 53.8 | 0.72× | 46.8 | −33.3 | −103.0 |
| Base (M4c, incl. 0.10 defection) | 130.7 | 1.74× | 104.9 | 51.4 | −31.8 |
| Base, reported waterfall (M4, incl. 0.10 defection) | 167.5 | 2.23× | 130.1 | 88.2 | −6.6 |
| Accelerated (M4) | 229.8 | 3.06× | 168.1 | 158.4 | +40.6 |
| Accelerated with host constraint (M4c) | 201.1 | 2.68× | 151.3 | 129.8 | +23.8 |
| Overreach (M4c) | 53.8 | 0.72× | 46.8 | −32.6 | −103.1 |

Lifetime net cash deducts Nvidia's capitalized cost of about $66k per owned unit. Under base M4c terms a retained GPU brings in 1.7× the revenue of a sale yet is worth $31.8k less: Nvidia forgoes $75k at shipment, buys $45k of other content, waits five years and loses 0.1 of a sale to defection [Estimate]. The accelerated terms ($9.00 start, −12% a year, six-year life, 12% residual) make each owned GPU worth more than a sale; the accelerated scenario rests on that assumption [Inference]. The base rows (−$6.6k under M4, −$31.8k under M4c) differ from the base headlines used elsewhere in the report (−$1.2k and −$26.4k) only because they include the base scenario's 0.10 channel defection; the headlines assume none [Estimate]. These per-GPU figures exclude the 8–9% corporate operating expense the company model charges on rental revenue [Estimate].

### 8.7 The value delta: explicit period and terminal value

**In the base case most of the value lost is lost within the forecast period. In the accelerated case most of the value gained lies beyond it.** The table gives the present value (PV) of ownership minus selling, in $B [Speculative].

| Scenario | Explicit 2027–40 at 12% | TV at 12% | Total at 12% | Explicit at 9% | TV at 9% | Total at 9% |
|---|---|---|---|---|---|---|
| Conservative | −82 | −23 | −106 | −93 | −50 | −143 |
| Base | −206 | −57 | −263 | −239 | −124 | −363 |
| Accelerated | +667 | +1,885 | +2,552 | +956 | +4,079 | +5,036 |
| Overreach | −1,578 | −1,152 | −2,730 | −1,941 | −2,492 | −4,433 |

![Figure 17. Value added or destroyed by ownership against sell-only: present value of 2027–2040 FCF change and of terminal-value change, at 12% and 9%.](../charts/17_scenario_value_delta.png)

Take from Figure 17 that only the accelerated path adds value, and 74% of its 12% total (81% at 9%) comes from the perpetuity after 2040 [Estimate].

That perpetuity assumes a 30% retained share, the reported waterfall and half the retained units reaching otherwise-unserved demand, indefinitely [Speculative]. A lower discount rate enlarges both gains and losses, so the 9% figures are the wider range, not the more optimistic one.

### 8.8 What flips the answer

**Displacement and the host's participation decide the sign; defection changes only the size, and the discount rate matters mainly for cases already near zero.** We re-ran the base and accelerated scenarios with one change each, in $B [Speculative].

| Case | Explicit at 12% | TV at 12% | Total at 12% | Total at 9% | Cum. FCF change 2027–32 |
|---|---|---|---|---|---|
| Base as published (M4c, displacement 75%, defection 0.10) | −206 | −57 | −263 | −363 | −183 |
| Base, reported waterfall, no host constraint (M4) | −81 | +77 | −4 | +88 | −141 |
| Base, fully supply-constrained (displacement 100%) | −277 | −108 | −385 | −559 | −223 |
| Base, licence-gated markets only (displacement 0%) | +6 | +95 | +101 | +227 | −60 |
| Base, no channel defection | −178 | −37 | −215 | −284 | −166 |
| Base, favourable unit terms ($8.50, −15%, 10% residual, low frictions), M4c | −86 | +72 | −14 | +69 | −141 |
| Base, favourable unit terms + M4 | +8 | +179 | +186 | +422 | −114 |
| Accelerated as published (M4) | +667 | +1,885 | +2,552 | +5,036 | −295 |
| Accelerated with host constraint (M4c) | +380 | +1,364 | +1,744 | +3,526 | −318 |
| Accelerated, fully supply-constrained (displacement 100%) | −16 | +1,149 | +1,133 | +2,579 | −573 |

![Figure 22. Base scenario: what flips the company-level answer (PV at 12%, $B).](../charts/22_base_value_drivers.png)

Take from Figure 22 that the base case turns positive only when owned GPUs reach buyers who cannot legally buy, or when generous unit terms and an unconstrained host are both assumed.

Four points follow [Inference]:

1. **Displacement is the main lever.** If every retained GPU would otherwise have been sold, base value falls by $385B; if none would have been, it rises by $101B. This is the Miller–Upton result at company scale: ownership adds value through access a sale cannot provide, not through ownership itself (Section 5.6).
2. **The host-cloud constraint matters as much as price.** The favourable unit terms move the base result from −$263B to −$14B when the host must break even (M4c), and to +$186B without that constraint (M4). Under the base price path the host loses money on the reported terms from year 3 (Section 5.10). The positive M4 figures assume hosts accept those losses.
3. **The accelerated value depends on its two conditions.** Enforcing host break-even cuts it from +$2.55T to +$1.74T at 12%, and the explicit-period gain from +$667B to +$380B. Making all retained units displace sales pushes the explicit period negative (−$16B), and the remaining value is terminal.
4. **Channel defection is second-order.** Removing it improves the base by $48B at 12%, which leaves the result negative.

### 8.9 Caveats

- **The ROIC level is an artifact.** Corporate invested capital starts at $26B, against $266.7B of equity at Q3 FY2027, and excludes cash, ~$65.5B of non-marketable equity investments and $118.0B of maximum guarantees [Verified] ([CFO commentary, Q3 FY2027](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)). ROIC of several hundred per cent means only that the denominator is small, and the own-versus-sell gap is largely the fleet's added capital [Inference]. Read the direction, not the level.
- **The base DC envelope rests on thin consensus.** It follows sell-side consensus to FY2031 and then normalises. That consensus is pre-November 2026, comes from as few as eight analysts for FY2030, and could not be confirmed against a primary provider [Reported]. The conservative envelope models one −25% year. Nortel's revenue fell 62% from 2000 to 2002 [Verified] ([Nortel 10-K 2002](https://www.sec.gov/Archives/edgar/data/72911/000090956703000343/t09107e10vk.htm)), so a deeper bust is possible. The model's "2040" column is Nvidia FY2041, one year beyond the source envelope [Estimate].
- **Fixed nominal unit economics.** Retained dollars convert to GPUs at a flat $75k and every cohort starts at the same nominal rent ($8.00 in the base), so GPU counts are Rubin-equivalents and each future generation is assumed to earn the same rent per $75k of Nvidia content. Reported AWS prices ($25.83 per GPU-hour for Rubin against $16.15 for B300, for about 2.6 times the FP4 compute) imply compute about 38% cheaper per generation even at the newest tier [Inference]; if that flows into rents per dollar of hardware, later cohorts earn less.
- **No financing cost, no renegotiation.** The fleet is funded from FCF. In the M4 cases the host accepts loss-making late-life years. Under M4c a cohort goes idle when the price falls below the host's floor, and it is not redeployed [Estimate].
- **Modelling simplifications.** Impaired units still earn in the impairment year, and each cohort earns a full year of revenue in its deployment year; a half-year convention would deepen the early J-curve. The assumed $4.0B base-year software revenue adds slightly to every recurring percentage [Estimate].

### 8.10 What the scenarios say

The scenarios support the report's verdict: ownership at Nvidia is real but narrow, and value-accretive only where it reaches otherwise-unreachable demand [Inference]. The base case already assumes a retained share above the 3–5% that the verified evidence supports for about 2030 (we use 6%). Even so, it only grazes the structural thresholds in our house view. Its retained share peaks at 8%, below the 10% threshold. Rental revenue first reaches 10% of total revenue in 2034 and levels off near 12%, the bottom of the 10–15% band, and it does so at a negative value delta [Speculative]. The accelerated case crosses the 10% retention threshold in 2029 and the rental threshold in 2030 [Speculative].

Crossing them decisively needs the accelerated world: ownership beyond export-controlled markets, hosts that accept the reported terms, and a multi-trillion-dollar fleet whose value Nvidia erodes with each annual launch [Speculative]. The overreach case shows the cost of building that fleet without those conditions: −$2.73T at 12%, with 2040 operating margin of 39% [Speculative].

*Sources for this section: `models/scenarios.py`, `models/scenario_inputs.json`, `models/unit_economics.py`, `data/forecast_*.csv`, `data/scenario_value_overlays.csv`, `data/scenario_value_summary.json`, `work/model_results_digest.md`, `work/calc-verify-scenarios.md`, `work/calc-verify-v2.md`, `work/ws-longterm.md`, `work/verify-longterm.md`.*

## 9. Adversarial analysis: where the ownership thesis fails

**Conclusion first.** Of the nine bear arguments we tested, seven hold (antitrust as a tail risk), one holds in part and one is weak (Table 9.1) [Inference]. Financing cost holds only in part: Nvidia's funding is cheap, but that buys little against well-funded buyers. The weak argument is that Nvidia "cannot fund" ownership; at current scale it can. The thesis survives where a sale is not allowed and where regional clouds cannot fund the hardware themselves. There ownership competes with no sale, and Nvidia's control over the deployed base increases [Inference].

Model figures are hypothetical version-2 outputs per Vera Rubin GPU package (`models/unit_economics.py`, `models/sensitivity.py`, `models/scenarios.py`). "Incremental NPV" is the net present value (today's value of future cash flows at a risk-adjusted discount rate) of owning minus selling. M3 is own-and-operate, M4 the reported revenue-share waterfall, M4c the same waterfall with the host cloud kept whole (Section 5.1). Stresses are applied one at a time to the market-consistent base; Figure 20 in Section 5.9 shows them together.

**Table 9.1. Bear arguments: our quantification and verdict**

| Bear argument | Our quantification (v2) | Verdict |
|---|---|---|
| Capital efficiency | Base scenario: cumulative FCF −$183B over 2027–32; 2040 ROIC 155% vs 299% sell-only | Holds |
| Depreciation and obsolescence | 4-year life: M4 −$14.0k per GPU; M4 needs at least 6 years to break even | Holds |
| Declining compute prices | 30%/yr decline: M4 −$22.4k; breakeven decline 17.2%/yr against an 18% base | Holds (timing uncertain) |
| Host-cloud participation | Host NPV under reported terms −$4.3k; keeping the host whole moves Nvidia to −$26.4k | Holds |
| Customer conflict | 0.25 lost sales per owned GPU: M4 −$14.7k; breakeven 0.48 even in the favourable case | Holds |
| Financing costs | Funding edge ~$9k per GPU vs a 13% neocloud, ~$3k vs a contracted 10% borrower, ~0 vs hyperscalers | Partly holds |
| Regulation as primary motive | Licence-gated sales only: base scenario +$101B; at 75% displacement −$263B | Holds |
| Antitrust | $3 senior-tranche cap: M4 −$39.3k, M4c −$45.0k | Holds (tail risk) |
| "Nvidia cannot fund it" | Base fleet capex $18–60B a year over 2027–30, against FCF of $330–533B | Weak |

Sources: `data/sensitivity_stress_cases.csv`, `data/funding_cost_comparison.csv`, `data/forecast_base*.csv` [Estimate].

### 9.1 Capital efficiency

**The argument holds: ownership turns an asset-light, 45%-FCF-margin company into a capital-intensive hybrid, and the extra capital earns about its cost of capital.**

*Argument.* Selling converts a GPU into $54k of gross profit at shipment; owning ties up capital for five years and dilutes returns.

*Evidence.* In FY2026 Nvidia spent $6.0B on capex (2.8% of revenue), generated $96.7B of free cash flow (FCF, a 44.8% margin) and held $10.4B of property and equipment [Verified] ([FY2026 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm)). Capital intensity is already rising without any fleet. Total assets grew from $206.8B to $372.2B between January and October 2026, and 9M FY2027 FCF of $113.7B was only 62% of net income of $183.3B [Verified] ([Q3 FY2027 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm)).

*Quantification.* Per GPU, owning costs $66k of cash ($21k of Nvidia's own cost plus $45k of third-party server content) and forgoes a $75k sale [Estimate]. At 357k–439k GPUs per gigawatt (GW), that is $24–29B of Nvidia capex per GW [Estimate]. In the base scenario's 2030, capex is 6.7% of revenue (1.5% selling only), the FCF margin 46.0% (49.9%) and ROIC, return on invested capital, 265% (377%) [Estimate]. By 2040 ROIC is 155% (299%) and fleet net book value $332B. Cumulative FCF is $183B lower over 2027–32 and $406B lower over 2027–40 (Figure 15) [Speculative].

*Verdict: holds.* Dilution would not matter if the extra capital beat its risk-adjusted cost. At market-consistent prices it does not: M4 earns an opportunity-cost IRR (internal rate of return) of 11.5% against a 12% hurdle [Estimate].

### 9.2 Depreciation and obsolescence

**The argument holds: Nvidia's own one-year cadence shortens the life of every GPU it owns, and ownership needs six or more earning years to break even.**

*Argument.* The owner of a fast-improving asset carries its obsolescence. When the owner also sets the product cadence, each launch writes down its own fleet (the IBM/Itel conflict, Section 7.4).

*Evidence.* Rubin Ultra is expected in the second half of 2027 and Feynman in 2028 [Reported] ([Q3 FY2027 release](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm)). Amazon cut some server lives from six to five years in 2025, citing the pace of technology, adding $1.4B of depreciation [Verified] ([Amazon 10-K 2025](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000004/amzn-20251231.htm)).

*Quantification.* A four-year life moves M4 from −$1.2k to −$14.0k per GPU, and M4c from −$26.4k to −$32.2k. A zero residual value (end-of-life resale price), plausible under export-restricted resale, takes M4 to −$4.5k [Estimate]. M4 breaks even only with a life of six years or more; at six years the breakeven starting price falls to $7.00 [Estimate].

*Verdict: holds.* About 62% of a six-year rental stream arrives in years 1–3 when prices fall 15% a year [Estimate], the years a sale captures at once.

### 9.3 Declining compute prices

**The argument holds, but its timing is uncertain: the base price path is already close to the breakeven, and the cadence points to steeper declines.**

*Argument.* If GPU-hour prices fall faster than assumed, rental income shrinks while the capital is sunk.

*Evidence.* Price per unit of compute falls roughly 38% per generation (AWS Rubin vs B300 pricing; Section 6.4) [Inference]. Ornn's B200 settled price fell 12.2% in the 30 days to 13 December 2026 [Reported] ([beri.net](https://www.beri.net/article/gpu-rental-prices-december-2026-ornn-b200-h100-down-12-percent-silicon-data-list-prices-up-neocloud-reservation-repricing-checklist)). One executive reported multi-year contract rents down 30–40% within weeks; that report is unconfirmed [Reported] ([FourWeekMBA](https://fourweekmba.com/ai-nvidia-chip-rents-fell-30-40-in-weeks-one-executive-says/)). Against this, Nvidia said in November that rents were rising across generations, with Hopper re-contracted at up to twice its original price [Reported] ([TrendForce](https://www.trendforce.com/news/2026-11-19/news-nvidia-highlights-rising-gpu-rental-rates-hopper-up-to-2x-b300-up-over-60/)).

*Quantification.* The base path runs $8.00, $6.56, $5.38, $4.41 and $3.62 per GPU-hour. M4 breaks even at a 17.2% annual decline, so the 18% base is already just past the line [Estimate]. A cadence-consistent 30% annual decline takes M4 to −$22.4k and M4c to −$52.7k. The starting price must be at least $8.15 for M4, or about $10.12 for M4c [Estimate].

*Verdict: holds, timing uncertain.* The annual cadence implies 25–30% annual declines once supply catches up [Inference]; persistent scarcity would delay this.

### 9.4 Host-cloud participation

**The argument holds, and it is the weakness most commentary has missed: the reported $5 senior tranche cannot last a GPU's whole life unless prices stay high.**

*Argument.* The $5 is senior on revenue, not on cash. The host pays hosting, power and operations from its own tranche, so when prices fall it loses money first, then exits or renegotiates.

*Evidence.* The terms are preliminary [Reported] ([TheFly, citing Bloomberg](https://www.tipranks.com/news/the-fly/nvidia-proposes-revenue-share-model-to-cloud-providers-bloomberg-says-thefly-news)), and Nvidia paused some deals under its earlier revenue-share programme within about eight weeks [Reported] ([The Star, citing WSJ](https://www.thestar.com.my/tech/tech-news/2026/08/28/nvidia-pauses-revenue-sharing-deals-with-ai-cloud-companies-wsj-reports)).

*Quantification.* Hosting costs about $0.76 per billable hour, plus 10% of revenue for sales and operations. Under the reported terms the host therefore loses money below about $6.40 per GPU-hour, or $6.96 if it needs a $0.50 margin [Estimate]. On the base path the price is below $6.96 from year 2 and below $6.40 from year 3. The host's survival-adjusted NPV at 13% is −$4.3k per GPU under the reported terms, and −$16.5k in the low case [Estimate]. Keeping the host whole (M4c) lowers Nvidia's incremental NPV from −$1.2k to −$26.4k at base, and from +$26.1k to +$4.5k in the favourable case (Figure 21, Section 5.10). In the correlated Monte Carlo, ownership beats selling in 9.4% of draws under M4c against 20.8% under M4 [Estimate].

*Verdict: holds.* Take-or-pay would only turn price risk into credit risk on small, often non-US hosts [Inference].

### 9.5 Customer conflict

**The argument holds: ownership does not need mass defection to fail. At base, any lost sale makes it worse.**

*Argument.* An owning Nvidia competes with the neoclouds, OEMs and hyperscalers that buy from it, giving them a reason to steer demand to AMD, TPU or Trainium.

*Evidence.* Hyperscalers bought $60.1B (56%) of Q3 FY2027 Data Center revenue [Verified] ([CFO commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)). Each already sells or plans to sell its own silicon. Google sells TPU systems with repurchase options [Verified] ([Alphabet 10-Q](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000084/goog-20260930.htm)), and Amazon plans external Trainium sales from late 2027 [Reported] ([TechTimes](https://www.techtimes.com/articles/329735/20261030/amazon-commits-selling-trainium-chips-outside-aws-late-2027-target-set.htm)). AMD's Data Center revenue was $8.5B in its September 2026 quarter, up 97% [Verified] ([AMD release](https://www.sec.gov/Archives/edgar/data/2488/000000248826000188/q32026991.htm)). Market reactions are weaker evidence: Dell's 8.85% fall on 11 December was confounded by its PC outlook, and the Jefferies "12% of FY2028 revenue at risk" refers to Nscale's project pause, not Nvidia ownership [Reported] ([Seeking Alpha](https://seekingalpha.com/news/4681740-dell-falls-nearly-8-amid-nvidias-supply-shift-weakened-pc-market-outlook)).

*Quantification.* Each lost sale costs about $54k of gross profit. In the favourable case, ownership stops adding value at 0.48 lost GPUs per owned GPU (the 0.565 in earlier work is a version-1 figure) [Estimate]. At base, 0.25 lost GPUs moves M4 from −$1.2k to −$14.7k [Estimate]. At company level, a one-point fall in hardware gross margin on 2030 base-scenario hardware revenue of $1,077B costs about $10.8B of operating profit. Ownership's own effect on 2030 operating profit is already −$5.3B [Estimate].

*Verdict: holds.* One mitigant: in the five licence-required countries AMD Instinct faces the same licensing [Inference].

### 9.6 Financing costs

**The argument partly holds: Nvidia's capital is cheap, but its advantage matters only against expensively funded buyers. The real error is discounting risky rents at Nvidia's corporate rate.**

*Argument.* A fleet's cash flows are risky and country-exposed; the relevant cost of capital is the asset's, not Nvidia's.

*Evidence.* S&P placed Nvidia's AA rating on CreditWatch Negative on 25 November 2026 [Verified] ([Yahoo Finance](https://finance.yahoo.com/markets/stocks/articles/p-puts-nvidia-creditwatch-over-192625970.html)). Its five-year CDS spread rose from about 39bp at end-2025 to about 146–147bp [Reported] ([Crypto Briefing](https://cryptobriefing.com/nvidia-credit-default-swaps-sp-rating-watch/)). CoreWeave's unsecured 2031 notes yielded 17.91% on 25 November [Reported] ([mlq.ai/Reuters](https://mlq.ai/news/coreweaves-2031-bonds-yield-179-as-its-shares-fall-10-in-the-ai-sell-off/)). Its contract-backed DDTL 4.5 facility of $4.347B priced at about SOFR+300bp, roughly 7.4% [Verified] ([CoreWeave Ex. 99.1](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000496/ex991ddtl45.htm)).

*Quantification.* Giving every owner the same economics (including compliance and hazard) at its own cost of capital, the NPV per GPU is +$1.1k at 8.5% (Nvidia or a hyperscaler), −$2.0k at 10% (a contracted investment-grade neocloud), −$7.8k at 13% and −$14.6k at 17% [Estimate]. Nvidia's edge is therefore about $9k per GPU against a 13% neocloud, about $3k against a contracted borrower, and zero against a hyperscaler. We regard $7–10k as the defensible range against typical neoclouds [Estimate]. The discount rate decides the result: M4 at base turns positive only below about 11.5%. Moving the favourable case from 9% to 12% cuts its advantage from $26.1k to $17.0k. M4c is negative at every rate down to 7% (Figure 19, Section 5.7) [Estimate].

*Verdict: partly holds.* A related problem is correlation: the fleet's value moves with the same factor as Nvidia's sales, its $118.0B of maximum guarantees (about $13B plausibly effective today) and its ~$65.5B of non-marketable equity (amounts [Verified]; the effective share [Inference]) ([Q3 FY2027 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm)). Lucent and Nortel ended up reserving about 66–70% of their funded vendor-finance exposure (Section 4.9) [Verified]. These are reserve balances, not single-year P&L charges: Lucent held $2.1B of reserves against $3.0B drawn at September 2001, while its separate FY2001 P&L provision of $2.25B also covered trade-receivable bad debt; Nortel's $887M was a cumulative provision balance against about $1.35B drawn.

**The weak version: "Nvidia cannot fund it."** Base-scenario fleet capex rises from $18B in 2027 to $60B in 2030, against FCF of $330B and $533B [Estimate]. Funding becomes binding only in the accelerated case, which needs $1,063B of fleet capex in 2040 and a $2.8T fleet [Speculative].

### 9.7 Regulation as primary motivation

**The argument holds: title retention appears only where regulation makes it the condition of supply. Paradoxically, regulation is also the only reason ownership creates value.**

*Argument.* If ownership is mainly a compliance device, it is not a strategic shift and may not outlast the rules behind it.

*Evidence.* Huang announced the framework in prepared remarks to the House Intelligence Committee on 10 December 2026, framing it as anti-diversion [Verified] ([Tom's Hardware](https://www.tomshardware.com/tech-industry/big-tech/nvidia-to-tackle-chip-smuggling-by-leasing-advanced-ai-chips-to-regional-cloud-providers-rather-than-selling-them-end-to-end-compliance-business-model-means-nvidia-will-retain-ownership-of-chips-for-entire-useful-lifespan-starting-with-vera-rubin)). It followed Huang's November resignation and reinstatement, the 19 November BIS remote-access rule for Brazil, Indonesia, Malaysia, Singapore and Thailand, and a late 10-Q disclosing material weaknesses [Verified] ([Q3 FY2027 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm)). Customers headquartered in those five countries were less than 1% of revenue [Verified]. StoneX estimates that about $31B a year, about 4.2% of FY2028 revenue, could shift to rentals [Reported] ([Stocktwits/StoneX](https://stocktwits.com/news-articles/markets/equity/nvidia-faces-31-b-revenue-shift-under-vera-rubin-rental-plan-stone-x-says-as-it-cuts-price-target/cN58XY6R9yF)). Given a free choice, Nvidia has avoided carrying capacity: DGX Cloud was scaled back to internal use [Reported] ([Tom's Hardware](https://www.tomshardware.com/tech-industry/nvidia-steps-back-from-dgx-cloud)). Against this, the July 2026 AI Compute Partnership predates the scandal and shows commercial interest [Verified] ([Nvidia blog](https://blogs.nvidia.com/blog/nvidia-unlocks-ai-compute-at-scale/)). Commerce Secretary Lutnick said on 17 December that a chip location-verification rule was coming "within weeks" [Reported] ([WHTC/Reuters](https://whtc.com/2026/12/17/lutnick-says-chip-tracking-requirement-in-the-works/)).

*Quantification.* The base scenario is worth −$263B at 12% when 75% of retained units displace sales Nvidia would otherwise make, and +$101B when they serve only licence-gated demand [Speculative]. Per GPU, ownership against no sale is worth +$27.6k (M4c) to +$52.8k (M4) [Estimate].

*Verdict: holds.* If location verification makes sales compliant again, ownership may prove a temporary compliance bridge [Inference].

### 9.8 Antitrust

**The argument holds as a tail risk, and the risk grows as the model spreads beyond what export control requires.**

*Argument.* A supplier with about 79–80% of AI-accelerator revenue [Inference] holding title, a first-dollar claim that acts as a soft price floor, and allocation control invites tying, discrimination and foreclosure theories.

*Evidence.* China's SAMR found preliminarily in September 2025 that Nvidia's compliance with US export controls "discriminated unfairly" against Chinese customers [Verified] ([Nvidia 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm)). The August 2026 pause was reportedly driven partly by internal antitrust warnings [Reported] ([WSJ via US News](https://money.usnews.com/investing/news/articles/2026-08-27/nvidia-pauses-revenue-sharing-deals-with-ai-cloud-companies-wsj-reports)). The historical remedy for dominant lease-only vendors, United Shoe (1953) and IBM (1956), was "must also offer to sell" [Reported].

*Quantification.* A forced cap of $3 on the senior tranche takes M4 to −$39.3k and M4c to −$45.0k per GPU [Estimate]. A must-sell remedy would make ownership optional and remove the price floor [Inference].

*Verdict: holds as a tail risk.* The US national-security rationale weakens a US challenge but does not bind authorities in Brazil, Indonesia, Malaysia, Singapore, the EU, Korea or China [Inference].

### 9.9 Where ownership succeeds and where it fails

**Table 9.2. Conditions for success and failure**

| Ownership succeeds where… | Ownership fails where… |
|---|---|
| A sale is not licensable, so ownership competes with zero: +$27.6k to +$52.8k per GPU [Estimate] | Nvidia could have sold the GPU anyway (supply-constrained): base M4 −$1.2k, M4c −$26.4k [Estimate] |
| The buyer funds at 13–17%: Nvidia's edge is ~$9k, up to ~$16k vs distressed borrowers [Estimate] | The buyer is a hyperscaler or a contracted investment-grade borrower: edge $0–3k [Estimate] |
| Rents hold: start ≥$8.15 and decline ≤17%/yr (M4) [Estimate] | Cadence drives 25–30% annual declines: M4 −$22.4k at 30% [Estimate] |
| GPUs earn for 6+ years at ≥86% billable utilization [Estimate] | Life is 4 years or utilization 70%: M4 −$14.0k / −$24.2k [Estimate] |
| Title stops used GPUs undercutting the next generation (Coase) [Inference] | The host must be kept whole: −$26.4k [Estimate] |
| Scale stays small enough for the balance sheet (base fleet NBV $95B in 2030) [Speculative] | Ownership scales into a price bust: overreach stress −$2.73T at 12% [Speculative] |
| Regulators want vendor control (anti-diversion) [Inference] | Competition authorities impose must-sell or tranche caps: M4 −$39.3k [Estimate] |

### 9.10 The counter-case: the moat strengthens in the capital-poor regional segment

**The strongest pro-ownership case is about control, not economics, and it is strongest exactly where the policy applies.** Regional clouds in licence-gated markets cannot easily buy Vera Rubin, and when they can, they fund it at junk-bond rates [Inference]. For them, Nvidia ownership:

- **opens a closed market**, the only case in which the base scenario turns positive (+$101B) [Speculative];
- **replaces expensive capital**: against buyers funding at 13–17%, Nvidia's edge is about $9k per GPU, up to ~$16k [Estimate];
- **creates a compliance moat**: an Nvidia-owned, monitored fleet is the easiest route to a BIS licence, and rivals selling outright lose out if Commerce treats vendor control as a de facto licence condition [Inference];
- **adds price and data control**: the senior tranche discourages pricing below ~$5, and fleet telemetry informs pricing and the roadmap [Inference];
- **turns hosts into operators of Nvidia's fleet**, not buyers free to switch vendor at each refresh [Inference].

These gains are bought with channel goodwill and antitrust exposure, and they do not extend to hyperscalers or well-funded neoclouds [Inference]. Elsewhere, ownership is a capital-allocation choice that earns about its cost of capital.

### 9.11 Invalidation triggers

**Table 9.3. Signals that would change our verdict**

| Signal | Threshold | Where to observe | What it would mean |
|---|---|---|---|
| Extension beyond export-controlled markets | Ownership deal with a US or allied neocloud, or title kept on hyperscaler systems | Announcements; 10-Q commitments note | Strategic shift; accelerated scenario becomes live |
| Retained share | ≥10% of data-centre system shipments | Capex; property and equipment | Structural threshold crossed |
| Recurring revenue | Rental plus revenue share ≥10–15% of revenue for ≥3 years (early signal: ≥5% for two quarters) | Revenue disaggregation | Structural transformation |
| Disclosure | Separate rental revenue line or lessor accounting policy | FY2027 10-K (due early 2027) | Ownership becoming material |
| Location-verification rule | Sold chips can comply; Nvidia offers purchase | BIS rulemaking | Ownership was a compliance bridge |
| Host terms | Senior tranche below ~$5.07 (M4 base breakeven) or floating | Final terms; partners | Value falls toward M4c (−$26.4k) |
| GPU-hour prices | Rubin contract rates <$6.40 for over a quarter, or <$5; predecessors −30% within 6 months of Rubin Ultra | Ornn, SemiAnalysis | Hosts lose money; 30% decline stress becomes base |
| Antitrust | Formal case (DOJ/FTC, EU, French FCA, KFTC, CADE, KPPU) on ownership or allocation terms; SAMR final decision | Regulators; 10-Q | Must-sell or tranche cap: M4 −$39.3k |
| Channel defection | ACIE growth below hyperscale for ≥2 quarters; regional clouds adopt AMD/TPU citing terms; DC gross margin −2pt | CFO commentary | Defection penalty is live |
| Funding edge | Neocloud unsecured yields below ~10% (from 14.5–17.9%) | Bond markets | Nvidia's financing advantage fades |
| Stranded assets | Seizure, licence revocation or forced shutdown of Nvidia-owned systems | 8-K; press | Hazard above 1% base; at 5%, M4 −$11.3k |

An upgrade to "structural transformation" needs the first four signals together; a compliant-sales rule, renegotiated host terms or prices below $5 would each point the other way [Inference].

Sources for this section: `work/redteam-econ.md`, `work/redteam-strategic.md`, `work/model_results_digest.md`, `work/verify-competition.md`, `work/verify-ownership.md`.

## 10. The economics of time sovereignty

**Conclusion first.** Owning productive systems decouples income from the owner's hours, and a growing share of income goes to holders of scarce productive capability. That does not mean owning *assets* as such pays: the rising share has gone mainly to rents from market power, while owners of reproducible, fast-depreciating hardware often earn less than their cost of capital. The asset worth owning is the bottleneck. A short-lived asset bought at a competitive price is a treadmill: it turns one payment into a stream of similar value, with more risk and capital tied up. Nvidia's choice fits this rule. It keeps the bottleneck (design, CUDA, supply relationships) by selling, and it plans to own hardware only where ownership gives access that a sale cannot [Inference].

"Time sovereignty" here means earning income that does not depend on selling one's own hours. Whether that is *desirable* is a value judgement, not a finding.

### 10.1 Four ways to earn from productive capacity

**Each way of earning differs in duration, ceiling and who bears risk.**

**Table 10.1. Four income structures.**

| Mode | Income pattern | Scales with | Who bears asset risk | Nvidia / AI example |
|---|---|---|---|---|
| Sell the asset | Once, at transfer; the price capitalizes expected output | Units sold; supply | Buyer | Rubin GPU at ~$75k; $54k gross profit [Estimate] |
| Own and rent the asset | Every period over the asset's life | Installed base × utilization × price | Owner (obsolescence, utilization, price, financing) | Nvidia's first ~$5 per GPU-hour [Reported] |
| Sell labour time | Wage × hours, capped by hours | Hours and skill scarcity | Worker (skill obsolescence, displacement) | Nvidia's ~42,000 employees [Verified] |
| Own productive systems | Sum of many assets' streams, no owner hours | Capital and reinvestment | Owner | A hyperscaler or neocloud fleet; a retained Rubin fleet |

Sources: [Nvidia FY2026 10-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm) for headcount; Sections 2 and 5 for sale and waterfall figures.

A year has 8,760 hours; a full-time schedule is about 2,000, so a GPU can bill about 4.4 times a worker's hours. At the reported $5 senior take and 85% utilization, one Rubin GPU yields about $37.2k a year to its owner. That owner works no hours, although the host cloud supplies labour and Nvidia bears maintenance and compliance cost [Estimate]. But the GPU earns for about five years, while a worker's human capital lasts about forty (Section 10.4) [Inference].

### 10.2 What the macro evidence says, and what it does not

**Labour's share is at a record low, but the gain went mostly to rents, not capital as such, and part of the fall is measurement.**

- **United States.** The BLS nonfarm-business labour share fell to **52.7% in Q3 2026**, the lowest since the series began in 1947. Productivity was revised up to 4.9% annualized and unit labour costs fell 2.0% [Reported] ([BLS release, 8 Dec 2026](https://www.bls.gov/news.release/archives/prod2_12082026.htm); [Le Private Banker](https://leprivatebanker.com/2026/12/08/us-productivity-revised-up-to-4-9-the-fastest-since-2020-as-unit-labor-costs-fall-2-and-labors-share-hits-a-record-low/)). The 52.8% first reported for Q2 2026 is superseded. We could not read the BLS table directly; several secondary reports agree on 52.7%.
- **World.** The ILO estimates the global labour income share fell from 53.0% in 2014 to 52.4% in 2024 [Verified] ([ILO](https://www.ilo.org/resource/news/global-labour-income-share-declines-putting-upward-pressure-inequality-sdg)). The ILO names automation and AI as a *possible* driver, not an established one.
- **Measurement.** Goldman Sachs attributes about 40% of the roughly 7.5 percentage-point fall since the 1990s to measurement: depreciation in the gross-value-added denominator, taxes, equity compensation and pass-through firms. It does not treat that part as a real shift of income to capital [Reported] ([Fortune, 16 Sep 2026](https://fortune.com/2026/09/16/goldman-middle-class-labor-share-income-record-low/)). A Tax Foundation tabulation net of depreciation and taxes puts the labour share within its historical range [Reported].

The literature agrees the share has fallen but not on why, and the reasons matter here.

**Table 10.2. Why the labour share fell: the main findings.**

| Study | Finding | What it implies for ownership | Label |
|---|---|---|---|
| Karabarbounis & Neiman (2014) | Cheaper investment goods, IT above all, explain about half of the global decline. Net of depreciation, the fall is 2.6 pp against 4.7 pp gross | Cheap capital replaces labour; depreciation inflates gross figures | [Verified] ([NBER w19136](https://www.nber.org/papers/w19136); [w20606](https://www.nber.org/papers/w20606.pdf)) |
| Autor, Dorn, Katz, Patterson & Van Reenen (2020) | Output shifted to "superstar" firms with high markups and low labour shares | Gains go to dominant firms, not to all owners | [Verified] ([QJE](https://lkatz.scholars.harvard.edu/publications/fall-labor-share-and-rise-superstar-firms)) |
| De Loecker, Eeckhout & Unger (2020) | Average markup rose from 21% to 61% over marginal cost since 1980, driven by the upper tail; the median was unchanged | Rents concentrate in a few firms | [Verified] ([QJE](https://econpapers.repec.org/RePEc:oup:qjecon:v:135:y:2020:i:2:p:561-644)) |
| Barkai (2020) | Labour *and* capital shares fell; the pure-profit share rose about 14 pp | The rising share is economic rent, not a return to capital | [Verified] ([J. Finance](https://econpapers.repec.org/RePEc:bla:jfinan:v:75:y:2020:i:5:p:2421-2463)) |
| Acemoglu & Restrepo (2022) | 50–70% of changes in the US wage structure over four decades come from automation displacing routine tasks | Income moves from displaced workers to owners of automating capital | [Verified] ([NBER w28920](https://www.nber.org/papers/w28920)) |
| Korinek & Suh (2024) | If tasks are bounded and full automation arrives, wages can collapse; tasks are indexed by compute | Strongest case for compute as the main claim on output; a scenario, not a forecast | [Verified] paper; relevance [Speculative] ([NBER w32255](https://www.nber.org/papers/w32255)) |
| Jordà et al. (2019) | Risky assets earned about 7% real over 1870–2015; r > g in most periods | Capital compounds faster than wages, but only by bearing risk | [Verified] ([NBER w24112](https://www.nber.org/papers/w24112)) |

**Reading.** Technological economies have rewarded capital income relative to wages, so the direction of the thesis holds [Inference]. The mechanism is narrower than "own assets": Barkai and De Loecker et al. place the gain in pure profit and a thin upper tail of firms, and part of the measured shift is depreciation, a cost of owning fast-wearing equipment such as GPUs, not a reward for it [Inference].

### 10.3 What must be owned is the bottleneck

**In the AI stack today, value goes to the holder of a scarce capability, not to the holder of the hardware.**

- Nvidia, selling the bottleneck, earned a 74.9% non-GAAP gross margin and ~67% operating margin in Q3 FY2027 [Verified] ([Nvidia release](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm)).
- CoreWeave, which owns the GPUs, earned a 5.7% operating margin in Q3 2026 and 0.2% over nine months, with interest at 23.1% of revenue [Verified] ([CoreWeave 10-Q](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000465/crwv-20260930.htm)). Annualized, that is about 1.5% pre-tax on $56.8B of property and equipment, below any plausible cost of capital, though growth-stage assets explain part of it [Inference].
- AWS earned about 39% because it owns a platform as well as machines (Table 6.2) [Verified].
- Nvidia's net income per employee rose from about $1.0M in FY2024 to about $2.86M in FY2026 [Estimate]. That is the superstar pattern of Autor et al. at its extreme.

A bottleneck is an input that others cannot reproduce at the margin. Nvidia holds three: the design and software ecosystem (CUDA, NVLink), privileged supply (it had $390B of supply commitments at 25 October 2026 [Verified] ([CFO commentary, Q3 FY2027](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm))), and, since the 10 December 2026 framework, export-compliance legitimacy in licence-gated markets [Inference]. Reproducible capital is competed down to its cost of capital; even where compute becomes the main factor of production, excess returns go to the non-reproducible parts: energy, land, fab capacity and ecosystems [Inference].

Our models show the rule at work [Estimate] (`models/unit_economics.py`; `models/scenarios.py`):

- **Where a sale is possible:** owning a GPU it could have sold is worth −$5.9k (M3), −$1.2k (M4) and −$26.4k (M4c, where the host must break even) per GPU against the sale, at a 12% risk-adjusted rate.
- **Where a sale is not allowed:** ownership competes with zero and is worth +$27.6k to +$52.8k per GPU.
- **At company scale:** the base scenario loses $263B of value at 12%, but turns to +$101B if retained units serve only otherwise-unreachable demand.

Ownership pays where it *is* the bottleneck (access), not where it duplicates a sale.

### 10.4 Depreciation makes some ownership a treadmill

**A short-lived asset is a short annuity. To keep the stream, the owner must keep buying the asset again.**

**Table 10.3. How much of a perpetuity a finite stream is worth.**

| Stream | Discount rate | Annuity factor | Share of a perpetuity of the same payment | Capital recovery per year (% of cost) |
|---|---|---|---|---|
| GPU, 4 years | 9% | 3.24 | 29% | 30.9% |
| GPU, 5 years | 9% | 3.89 | **35%** | 25.7% |
| GPU, 5 years | 12% | 3.60 | 43% | 27.7% |
| GPU, 5 years, rent falling 18%/yr | 9% | 2.81 | 25% | — |
| Aircraft, 25 years | 6% | 12.78 | 77% | 7.8% |
| Working life, 40 years | 9% | 10.76 | 97% | 9.3% |

All rows [Estimate]. Annuity factor = (1 − (1+r)^−n) / r; share of perpetuity = factor × r; capital recovery = 1 / factor. The declining row discounts rents of 1, 0.82, 0.67, 0.55, 0.45.

1. **The "recurring" claim is short.** At 9%, a five-year stream is worth 35% of a level perpetuity, and about 25% once rents fall 18% a year as in our base [Estimate]. One GPU's recurring revenue is mostly a delayed sale.
2. **Staying in place costs capital.** Holding one GPU slot in service indefinitely means buying a new GPU every five years. At 9%, the present value of those purchases is about 2.86 times the first one, before any price change [Estimate]. A perpetual stream needs a constantly renewed fleet, which pays only while the owner's edge lasts.
3. **The treadmill speeds up with cadence.** Nvidia now ships a new architecture every year [Reported]. At a cadence-consistent 30% annual rental decline, M4 falls to −$22.4k per GPU against the sale; with a four-year life it is −$14.0k [Estimate]. Amazon cut a subset of server lives from six to five years in January 2025, citing AI's pace [Verified] ([Amazon FY2025 10-K](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000004/amzn-20251231.htm)).

Even long-lived asset owners earn thin spreads. Air Lease owns each aircraft for about the first third of a 25-year life, and its composite cost of funds is 4.15% [Verified] ([Air Lease 10-K](https://www.sec.gov/Archives/edgar/data/1487712/000162828026007707/al-20251231.htm)). After overhead, its yield net of depreciation is about equal to that cost of funds. Its margin comes largely from gains when it sells aircraft, that is, from residual value [Inference]. A GPU owner must recover about 26% of cost a year against the lessor's 8%, leaving far less margin for error [Estimate].

### 10.5 Ownership converts income into a stream, and adds risk and capital

**Ownership raises cash collected. It does not raise value unless the owner has an edge.**

**Table 10.4. One Rubin GPU, sale vs ownership (market-consistent base, $k per GPU).**

| Measure | M1 sale | M4 own + revenue share |
|---|---|---|
| Revenue to Nvidia | 75.0 | 167.5 (five years) |
| Undiscounted net cash | 54.0 | 88.2 |
| NPV at 12% | 54.0 | 52.8 |
| Upfront cash committed by Nvidia | 0 (cash in at shipment) | 66.0 |

Source: `models/unit_economics.py`; `work/model_results_digest.md` [Estimate].

The stream is 2.2 times the revenue and 1.6 times the cash, yet worth slightly less [Estimate]. In a competitive capital market selling and leasing have the same value (Miller–Upton), so a stream beats a sale only through frictions [Reported]. With correlated uncertain inputs, owning beats selling in about 21% of Monte Carlo draws for M4, and in about 9% if the host must break even [Estimate].

The capital need grows with scale. In the base scenario, ownership lowers cumulative free cash flow by $183B over 2027–2032 and builds a fleet with a net book value of $332B by 2040. ROIC in 2040 is 155%, against 299% if Nvidia only sold [Speculative]. The conditional accelerated scenario needs a $2.8T fleet [Speculative].

Who should own depends on who funds most cheaply. With identical economics, including compliance cost and loss risk, the same rental asset is worth +$1.1k to an owner funded at 8.5%, −$2.0k at 10%, −$7.8k at 13% and −$14.6k at 17% [Estimate] (`data/funding_cost_comparison.csv`). Cheap capital is an edge; expensive capital turns ownership into a transfer to lenders. Ownership also concentrates counterparty risk: in FY2001, as revenue fell 26%, Lucent charged a $2.25B P&L provision for uncollectibles and customer financings (which also covers trade-receivable bad debt), and its reserve balance on drawn customer financing stood at $2.1B against $3.0B drawn [Verified] ([Lucent FY2001 10-K](https://www.sec.gov/Archives/edgar/data/1006240/000095011701501896/a31752.txt)).

### 10.6 Do technological economies increasingly reward ownership of productive infrastructure?

**They increasingly reward ownership of scarce capability, and they penalize ownership of reproducible, fast-obsoleting hardware financed at high cost.**

- **For the thesis:** rising markups, superstar firms and automation-driven wage shifts [Verified], and a record-low US labour share [Reported]. In AI-transition scenarios, compute capital claims output that labour once earned [Speculative].
- **Against a broad reading:** the gains are concentrated in rents, not spread across capital [Verified]. Part of the measured shift is depreciation [Reported]. GPU owners without a platform earn below their cost of capital today [Inference]. Modest estimates of AI's aggregate productivity gain (Acemoglu 2024, not re-verified here) would shrink the rent pool [Reported].

The test is not "own or sell" but "own what". Nvidia sells hardware where a sale is open and keeps title only where title buys access [Inference].

### 10.7 Practical principles

The following are our inferences from the evidence above, not empirical findings [Inference].

**For firms**

1. **Own the bottleneck; sell or rent the commodity.** Keep the non-reproducible layer (IP, ecosystem, supply, licences, customers); hold depreciating hardware only where it reinforces that layer.
2. **Own an asset only with a named edge:** cheaper risk-adjusted capital, better information on life and residuals, access others lack, or control over the price of the installed stock. Without one, take the sale price.
3. **Measure returns against the opportunity cost, not the cash cost.** Nvidia's $66k cash outlay flatters ownership; the $120k it gives up is the right base (Figure 18).
4. **Budget for the treadmill.** Plan the reinvestment needed to keep the stream; match funding and contract length to economic, not accounting, life.
5. **Keep leverage and customer concentration moderate.** Vendor financing imports the customer's credit risk.

**For individuals**

1. **Selling time is a long, capped and relatively safe annuity.** A 40-year earning life is worth 97% of a perpetuity at 9% [Estimate], but hours cap it.
2. **Owning a system beats selling time only when the system is scarce, owner-controlled and outlasts its depreciation.** An asset bought at a competitive price buys a fair return for risk, not freedom from work.
3. **Prefer hard-to-reproduce assets** (skills, intellectual property, distribution, relationships, data) to commodity equipment others can buy on the same terms.
4. **Count returns net of depreciation and capital cost, and expect to re-buy short-lived assets.**
5. **Size the risk.** A worker who loses a job keeps the skills. A leveraged owner of a single depreciating asset can lose the capital.

*Sources for this section: `work/ws-ownershipecon.md`, `work/verify-ownershipecon.md`, `work/model_results_digest.md`, `data/funding_cost_comparison.csv`, `data/claim_verification_ledger.csv` (OWNERSHIPECON-01 to -34).*

## 11. Final assessment

### 11.1 Is Nvidia undergoing a structural business-model transformation?
**Not yet.** Three things are true at once.

- **A real ownership policy now exists.** For Vera Rubin systems supplied to regional cloud providers, Nvidia has told Congress it will keep title for the systems' useful life [Verified], and it has reportedly proposed a senior revenue share on their rental income [Reported]. Since July 2026 it has also run a revenue-share and credit-support programme for AI clouds [Verified].
- **Its motive is mainly regulatory.** The framework was presented as an anti-diversion measure after the Megaspeed case, alongside the November 2026 remote-access rule for five countries, Customers headquartered in the five countries covered by the November remote-access rule were under 1% of revenue [Verified]; the framework's own scope ("regional cloud providers") is undefined [Verified]. A commercial motive is visible too — the July programme predates the testimony — but the ownership mandate itself is compliance-led [Inference].
- **The larger transformation is financial, not operational.** Nvidia's balance sheet now underwrites its customers through guarantees, capacity purchase commitments, leases and equity stakes (Section 4) [Verified]. That makes Nvidia a financier of the AI build-out. It does not yet make it an owner-operator of compute.

We would call the change structural if ownership spread beyond markets where export controls require it, if at least 10% of data-centre shipments were retained, if rental and revenue-share income reached 10–15% of revenue with a separate disclosure line, and if this persisted for three years or more [Inference]. None of these conditions holds today.

### 11.2 Can ownership increase lifetime value capture?
**It increases revenue captured per GPU; it increases value only with an edge.** Under the reported waterfall Nvidia would collect about $167k from a GPU over five years instead of $75k at sale, and its share of the GPU's lifetime rental revenue, net of the other server hardware it must buy, rises from about 36% to about 61% (Figure 8) [Estimate]. But most of that extra revenue is compensation for capital, time and risk that a buyer would otherwise bear. At market-consistent prices the present value of owning is within a few thousand dollars of selling, and below it once the host cloud must be kept whole [Estimate]. Lifetime value capture rises when Nvidia can (a) rent to customers who cannot buy, (b) fund at a lower risk-adjusted cost than buyers, (c) know more than buyers about real utilization, useful life and residual value, or (d) use title to keep old GPUs from undercutting new ones [Inference].

### 11.3 How large could the recurring opportunity become?
**Small under current policy; large only if the model generalizes.** Recurring revenue (rental, revenue share, software and services) reaches about 2% of revenue by 2040 in our conservative scenario and about 13% in the base case; about half in a conditional accelerated case in which ownership spreads well beyond export-controlled markets [Speculative]. That case adds about $2.5T of value at a 12% discount rate under the reported terms, about $1.7T if host clouds must be kept whole, and almost nothing within 2027–2040 if every retained GPU would otherwise have been sold (explicit period −$16B; the ~$1.1T total at 12% is entirely post-2040 terminal value) [Speculative]. The accelerated case requires an owned fleet with a net book value near $2.8T and about 16 million GPUs a year retained by 2040 — a lessor larger than any that exists [Speculative]. The realistic near-term pool is the regional-cloud business that export rules affect, on the order of tens of billions of dollars a year of hardware value, of which only Nvidia's senior tranche would become Nvidia revenue [Inference].

### 11.4 Is ownership economically superior to one-time sales?
**No, in general; yes, in specific conditions.** Selling is superior when the GPU could have been sold anyway (Nvidia is supply-constrained and sells everything it can make), when the host cloud must earn a living from the arrangement, when rental prices fall quickly with Nvidia's own annual product cadence, and when customers that compete with Nvidia-owned capacity shift purchases to rivals [Estimate]. Ownership is superior where the alternative is no sale, where Nvidia's capital is materially cheaper than its customers', and where title protects pricing on the next generation [Inference]. The policy as described fits the first of these conditions — which is why we read it as a rational compliance tool rather than a better business model.

### 11.5 Long-term implications for profitability and competitive position
- **Profitability.** Every owned fleet dilutes margins and returns: in the base scenario 2040 operating margin is about 55% with ownership versus 58% without, and ROIC on operating capital roughly halves; free cash flow carries a J-curve, with cumulative free cash flow $183B lower over 2027–2032 [Speculative].
- **Risk.** Nvidia would carry depreciation, obsolescence, utilization, counterparty and sovereign risks it now passes to buyers, on top of contingent guarantee exposure that is already large [Inference].
- **Competitive position.** Ownership deepens Nvidia's hold on capital-poor regional clouds, which become operators of Nvidia's fleet rather than independent buyers, and it lets Nvidia set prices across the life of a GPU. It also puts Nvidia in competition with its largest customers — hyperscalers and neoclouds who rent GPUs — at a time when Google, Amazon and Broadcom are themselves offering alternatives and financing, and it invites antitrust scrutiny of tying supply to ownership terms [Inference].

### 11.6 What this reveals about productive-asset ownership
Retaining ownership of a productive asset turns a one-time payment into a stream, but a stream is worth more than a payment only if the owner has an advantage the buyer lacks. Where the asset depreciates fast and its output price falls with each new generation, owning the hardware is a treadmill: capital must be re-committed every few years, and the owner absorbs the losses when prices fall. The durable returns in AI infrastructure have gone to the holder of the bottleneck — the design, the software ecosystem and the supply relationships — rather than to the holder of the depreciating machines [Inference]. Nvidia's choice to own servers where it must, while selling everywhere else, is consistent with that lesson. The same principle applies to firms and individuals: owning productive systems beats selling time only when the system is scarce, controlled by the owner, and outlasts its own depreciation.

### 11.7 What to watch
| Signal | Where it would appear | What it would mean |
|---|---|---|
| Rental or revenue-share revenue disclosed as a separate line; lessor accounting for owned systems | 10-Q/10-K revenue disaggregation, property and equipment note | Ownership is becoming material |
| Owned systems outside export-controlled markets (U.S., Europe, Japan neoclouds) | Contract announcements, 10-Q commitments note | Extension beyond the compliance mandate — the key test of a strategic shift |
| Property and equipment or "systems under operating lease" rising sharply | Balance sheet; capex | Fleet build-out under way; J-curve begins |
| Hosts renegotiating the $5 senior tranche, or a floating take | Press, partner disclosures | Incentive-compatible terms; lower value to Nvidia |
| GPU-hour rental prices for current-generation systems below ~$5–6 | Market indices (e.g. SemiAnalysis, Ornn) | Host losses; pressure on the waterfall |
| Location-verification rules allowing compliant sales | BIS rulemaking | Ownership becomes a temporary bridge |
| Guarantees becoming effective or being called | Guarantee footnote; credit-derivative valuation | Financing role turning into realized risk |
| Antitrust inquiry into bundling supply with ownership/revenue-share terms | Regulators, WSJ-type reporting | Constraint on the model |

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
