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
