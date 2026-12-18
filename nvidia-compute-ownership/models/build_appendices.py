"""Generate report/sections/12_appendices.md from the ledger, source registry, data files and model spec."""
import csv
import os
from collections import Counter, defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..")
DATA = os.path.join(ROOT, "data")
OUT = os.path.join(ROOT, "report", "sections", "12_appendices.md")

WS = {"transcript": "Transcript claims", "bizmodel": "Business model evolution", "ownership": "Infrastructure ownership",
      "financing": "AI infrastructure financing", "valuecapture": "Value capture", "history": "Historical financials",
      "competition": "Competitive intelligence", "longterm": "Long-term forecasting", "ownershipecon": "Ownership economics"}
LAB = {"verified_fact": "Verified", "reported": "Reported", "inference": "Inference", "speculation": "Speculative", "": "—"}

DICT = [
    ("nvidia_annual_FY2015_FY2026.csv", "Nvidia annual financials from 10-K filings, FY2015–FY2026 ($M). Cash includes marketable equity; Nvidia's own liquidity metric excludes it.", "Verified (SEC EDGAR)"),
    ("nvidia_quarterly_FY2025Q1_FY2027Q3.csv", "Nvidia quarterly financials, FY2025 Q1–FY2027 Q3 ($M), with guidance where given.", "Verified (SEC EDGAR)"),
    ("claim_verification_ledger.csv", "Every material research claim with the researcher's label, the independent verifier's verdict, final label, corrected wording and evidence.", "Ledger"),
    ("verifier_added_facts.csv", "Material facts the verifiers found that the researchers missed.", "Ledger"),
    ("verifier_assessments.json", "Each verifier's overall assessment of its workstream.", "Ledger"),
    ("source_registry.csv", "Every URL cited in the research and verification notes, with domain, source tier, where it was cited and context.", "Registry"),
    ("unit_economics_results.json", "Per-GPU results: parameters, NPVs by model and case, breakevens, Monte Carlo summaries, cumulative cash paths.", "Estimate"),
    ("sensitivity_tornado_M4_vs_sale.csv / _M3_", "One-at-a-time sensitivities of incremental NPV (owning vs selling).", "Estimate"),
    ("sensitivity_grid_util_x_decline_M4_{base,favourable}.csv", "Incremental NPV over utilization × annual price decline.", "Estimate"),
    ("breakeven_rate_by_life_util_M4.csv", "Year-1 GPU-hour price at which owning equals selling, by life and utilization.", "Estimate"),
    ("sensitivity_discount_rate.csv", "Incremental NPV by discount rate, base and favourable inputs.", "Estimate"),
    ("sensitivity_stress_cases.csv", "Named stress tests from the red-team reviews.", "Estimate"),
    ("funding_cost_comparison.csv", "NPV of the same owner economics at different costs of capital.", "Estimate"),
    ("waterfall_split.csv", "Split of each GPU-hour between Nvidia and the host cloud by market price (reported and incentive-compatible terms).", "Estimate"),
    ("monte_carlo_percentiles.json", "201 quantiles of the incremental-NPV distribution for each Monte Carlo variant.", "Estimate"),
    ("forecast_{conservative,base,accelerated,overreach_stress}.csv", "Company scenarios 2027–2040 with ownership ($B; calendar years ≈ FY−1).", "Speculative"),
    ("forecast_*_sell_only.csv", "The same scenarios with nothing retained (counterfactual).", "Speculative"),
    ("scenario_value_summary.json", "Value deltas (explicit period and terminal, 9% and 12%), FCF crossovers, 2040 metrics by scenario.", "Speculative"),
    ("scenario_value_overlays.csv", "Base-scenario sensitivity of the value delta to unit model, displacement, defection and unit terms.", "Speculative"),
]


def main():
    L = list(csv.DictReader(open(os.path.join(DATA, "claim_verification_ledger.csv"))))
    S = list(csv.DictReader(open(os.path.join(DATA, "source_registry.csv"))))
    M = list(csv.DictReader(open(os.path.join(DATA, "verifier_added_facts.csv"))))
    o = []
    w = o.append
    w("## Appendices\n")
    w("### Appendix A. Claim-verification ledger (summary)\n")
    w(f"Nine research workstreams produced **{len(L)} material claims**. Each was checked by an independent verifier who re-read primary documents (mainly SEC EDGAR filings) and tried to refute it. The full ledger, with the corrected wording and the verifier's evidence for every claim, is `data/claim_verification_ledger.csv`. Verifiers also logged **{len(M)} material facts the researchers had missed** (`data/verifier_added_facts.csv`); the most important are used in the body of the report.\n")
    by = defaultdict(Counter)
    for r in L:
        by[r["workstream"]][r["verdict"]] += 1
        by[r["workstream"]]["final_" + r["final_category"]] += 1
    w("| Workstream | Claims | Confirmed | Partially confirmed | Unverifiable | Final: Verified | Reported | Inference | Speculative |")
    w("|---|---|---|---|---|---|---|---|---|")
    tot = Counter()
    for k, name in WS.items():
        c = by[k]; n = sum(v for kk, v in c.items() if not kk.startswith("final_"))
        tot.update(c); tot["n"] += n
        w(f"| {name} | {n} | {c['confirmed']} | {c['partially_confirmed']} | {c['unverifiable']} | {c['final_verified_fact']} | {c['final_reported']} | {c['final_inference']} | {c['final_speculation']} |")
    w(f"| **Total** | **{tot['n']}** | **{tot['confirmed']}** | **{tot['partially_confirmed']}** | **{tot['unverifiable']}** | **{tot['final_verified_fact']}** | **{tot['final_reported']}** | **{tot['final_inference']}** | **{tot['final_speculation']}** |\n")
    down = sum(1 for r in L if r["researcher_category"] == "verified_fact" and r["final_category"] != "verified_fact")
    w(f"No claim was refuted outright. **{down} claims the researchers labelled as verified fact were downgraded** (mostly to *reported*), usually because the only source was press or an aggregator rather than a primary document. 'Partially confirmed' means the core fact held but a figure, date, scope or framing needed correction; the corrected wording is in the ledger. 'Unverifiable' claims are used in this report only with the label [Reported] and an explicit caveat.\n")
    w("**Limits of verification.** Verifiers could read SEC EDGAR directly, but many news and data hosts were not reachable from the research environment and the shared web-search budget ran out during verification. Several press-only items (market moves, analyst estimates, hearing quotes) therefore remain *reported* rather than confirmed. Nothing in the paywalled Bloomberg report of 17 December 2026 could be read in the original; its terms are known from secondary summaries.\n")
    w("#### Selected corrections that change the analysis\n")
    keys = ["TRANSCRIPT", "OWNERSHIP", "FINANCING", "VALUECAPTURE", "HISTORY", "COMPETITION", "LONGTERM", "BIZMODEL", "OWNERSHIPECON"]
    sel = [r for r in L if r["verdict"] == "partially_confirmed" and len(r["corrected_claim"]) > 40]
    picked, seen = [], Counter()
    for r in sel:
        if seen[r["workstream"]] < 3:
            picked.append(r); seen[r["workstream"]] += 1
    w("| Claim ID | Original claim (abridged) | Corrected finding (abridged) | Final label |")
    w("|---|---|---|---|")
    import re as _re
    def clip(s, n):
        s = _re.sub(r"\s*\n\s*-?\s*", " ", s).strip()
        return (s[:n].rsplit(" ", 1)[0] + "…") if len(s) > n else s
    for r in picked:
        w(f"| {r['claim_id']} | {clip(r['claim'].replace('|', '/'), 230)} | {clip(r['corrected_claim'].replace('|', '/'), 280)} | {LAB[r['final_category']]} |")
    w("")
    w("### Appendix B. Source registry (summary)\n")
    tiers = Counter(r["source_tier"] for r in S)
    w(f"The registry (`data/source_registry.csv`) lists **{len(S)} distinct URLs** cited across the research and verification notes, classified by tier:\n")
    w("| Source tier | URLs |\n|---|---|")
    for t, n in tiers.most_common():
        w(f"| {t} | {n} |")
    w("")
    w("Primary documents carry the analysis: Nvidia's 10-K and 10-Q filings and 8-Ks, other companies' filings (Oracle, CoreWeave, Broadcom, Alphabet, Amazon, AMD, Micron, Anthropic's S-1 and 424B4), Nvidia's own releases and blog posts, and U.S. government documents (BIS rules, congressional testimony). Secondary sources are used for market reaction, reported deal terms and analyst estimates, and are labelled [Reported].\n")
    doms = Counter(r["domain"] for r in S)
    w("Most-cited domains: " + "; ".join(f"{d} ({n})" for d, n in doms.most_common(15)) + ".\n")
    prim = [r for r in S if r["source_tier"].startswith("primary") and "sec.gov" in r["domain"] and "Archives" in r["url"]]
    w(f"Most-cited primary filings (40 of the {len(prim)} EDGAR documents cited; full list in the registry):\n")
    import re as _re2
    CIK = {"1045810": "Nvidia", "1769628": "CoreWeave", "1513845": "Nebius", "1018724": "Amazon", "1006240": "Lucent",
           "72911": "Nortel", "40545": "General Electric", "1487712": "Air Lease", "1341439": "Oracle", "723125": "Micron",
           "2488": "AMD", "1730168": "Broadcom", "1652044": "Alphabet", "1326801": "Meta", "789019": "Microsoft",
           "937966": "ASML", "1053507": "American Tower", "18230": "Caterpillar", "1601046": "Keysight", "2130357": "Anthropic"}
    rows_b = []
    for r in prim:
        m = _re2.search(r"/data/(\d+)/", r["url"])
        if not m:
            continue
        who = CIK.get(m.group(1), f"EDGAR filer CIK {m.group(1)}")
        fname = r["url"].rstrip("/").split("/")[-1]
        rows_b.append((who, fname, r["url"], len(r["cited_in"].split(";"))))
    rows_b.sort(key=lambda x: (-x[3], x[0]))
    w("| Filer | Document | Times cited |\n|---|---|---|")
    for who, fname, url, n in rows_b[:40]:
        w(f"| {who} | [{fname}]({url}) | {n} |")
    w("")
    w("### Appendix C. Model specification\n")
    w("The full specification is `models/MODEL_SPEC.md`; the code is in `models/`. Summary:\n")
    w("- **Unit model** (`unit_economics.py`): one Vera Rubin GPU package; Nvidia content $75,000 at 72% gross margin ($21,000 cost), $45,000 of non-Nvidia server content, $120,000 all-in. Five business models: M1 sale; M2 sale plus software ($405/yr revenue); M3 Nvidia owns and operates; M4 Nvidia owns and a host cloud operates under the reported revenue-share waterfall; M4c the same with Nvidia's take capped so the host covers its costs plus $0.50/hr. Annual periods, mid-year discounting, survival-adjusted cash flows, residual at end of life. Ownership is compared with selling on an opportunity-cost basis: owning forgoes the $75,000 sale and requires buying the $45,000 of other content.")
    w("- **Market-consistent base**: $8.00/GPU-hr falling 18% a year, 85% billable, 5-year life, 5% residual, 12% discount. At these inputs an outside buyer paying $120,000 earns about 13%, so the hardware is priced at its rental value. The **favourable case** ($8.50, −15%, 10% residual, 9% discount, low frictions) reproduces the headline arithmetic implicit in market commentary.")
    w("- **Sensitivity** (`sensitivity.py`): tornado, grids, breakevens, discount-rate curve, stress tests, funding-cost comparison, and a 20,000-draw Monte Carlo with correlated inputs.")
    w("- **Company scenarios** (`scenarios.py`, `scenario_inputs.json`): cohort model of retained fleets 2027–2040 against a sell-only counterfactual, with displacement, channel defection, impairments, working capital and terminal value reported separately.")
    w("- **Verification**: v1 of both models was recalculated independently and attacked by two red teams; v2 incorporates their corrections, and v2 was itself recalculated independently from the written specification (`work/calc-verify-v2.md`).\n")
    w("### Appendix D. Data dictionary\n")
    w("All files are in `data/`.\n")
    w("| File | Contents | Evidence status |\n|---|---|---|")
    for f, d, s in DICT:
        w(f"| `{f}` | {d} | {s} |")
    w("")
    w("### Appendix E. Reproducing the analysis\n")
    w("From the project root, with Python 3, pandas, numpy and matplotlib:\n")
    w("```bash\ncd models && python3 sensitivity.py && python3 scenarios.py && python3 make_charts.py\n```\n")
    w("This regenerates every model output in `data/` and every figure in `charts/`. The PDF is built from the Markdown with pandoc and headless Chromium (`build/make_pdf.cjs`).\n")
    w("### Appendix F. Glossary\n")
    gl = [("GPU-hour", "One graphics processor rented for one hour; the unit in which AI compute is priced."),
          ("Revenue-share waterfall", "An ordered split of rental revenue: Nvidia's senior tranche is paid first (reportedly the first ~$5 per GPU-hour), the host cloud's next (to ~$8), and revenue above that is shared."),
          ("Host cloud", "The regional cloud provider that houses, powers, operates and sells capacity on Nvidia-owned systems."),
          ("NPV", "Net present value: future cash flows discounted to today at a rate reflecting their risk, minus the upfront outlay."),
          ("Incremental NPV", "NPV of owning minus NPV of selling the same GPU. Positive means owning creates more value."),
          ("IRR", "Internal rate of return: the discount rate at which an investment's NPV is zero."),
          ("Opportunity-cost basis", "Measuring ownership against what Nvidia gives up — the $75,000 sale — rather than its $21,000 manufacturing cost."),
          ("ROIC", "Return on invested capital: after-tax operating profit divided by the capital tied up in the business."),
          ("Residual value", "What the hardware is worth at the end of its economic life."),
          ("Displacement", "The share of retained (owned) GPUs that Nvidia could otherwise have sold. At 100% every owned GPU replaces a sale; at 0% ownership reaches buyers who could not buy."),
          ("Channel defection", "Sales lost because customers who compete with Nvidia's owned capacity shift purchases to rival chips."),
          ("Market-consistent", "Calibrated so that an outside buyer of the hardware earns roughly its cost of capital — i.e. the sale price already reflects the asset's rental value."),
          ("Residual value guaranty (RVG)", "A promise to cover a shortfall if an asset's value at a future date falls below an agreed level."),
          ("J-curve", "The pattern in which an owner's cash flow falls while it builds a fleet (capex up front) and recovers as rents accumulate.")]
    for a, b in gl:
        w(f"- **{a}.** {b}")
    w("")
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    open(OUT, "w").write("\n".join(o))
    print("wrote", OUT, len(" ".join(o).split()), "words; selected corrections", len(picked))


if __name__ == "__main__":
    main()
