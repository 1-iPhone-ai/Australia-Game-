"""Alphabet AI scenario model, 2026E-2030 (conservative / base / accelerated).

Transparent driver model. ONLY the 2024Q1-2026Q3 actuals come from the canonical
dataset (data/alphabet_quarterly.csv, data/alphabet_capex_annual.csv); everything
else is an explicit ASSUMPTION documented below. Outputs are forecasts, not facts.

Drivers per scenario: segment revenue growth (Search & other, YouTube ads,
Google Cloud, Other = residual incl. subscriptions/devices/Other Bets), operating
cash-flow margin, capex path. FCF = OCF - capex. Also: cumulative capex,
incremental-revenue coverage of capex, and a one-at-a-time sensitivity on 2030 FCF.
"""
import csv, json, os, copy
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
Q = {r["quarter"]: r for r in csv.DictReader(open(f"{ROOT}/data/alphabet_quarterly.csv"))}
f = lambda q, k: float(Q[q][k])

# ---- 2025 actual & 2026E base year -----------------------------------------
seg = ["search", "youtube", "cloud", "other"]
def q_seg(q):
    rev = f(q, "revenue_bn"); s = f(q, "search_other_bn"); y = f(q, "youtube_ads_bn"); c = f(q, "cloud_revenue_bn")
    return {"search": s, "youtube": y, "cloud": c, "other": rev - s - y - c, "total": rev}
fy25 = {k: sum(q_seg(q)[k] for q in ["Q1 2025", "Q2 2025", "Q3 2025", "Q4 2025"]) for k in seg + ["total"]}
q3_26, q3_25, q4_25 = q_seg("Q3 2026"), q_seg("Q3 2025"), q_seg("Q4 2025")
# ASSUMPTION A1: Q4 2026 segment revenue grows YoY at the Q3 2026 YoY rate of each segment.
q4_26 = {k: q4_25[k] * q3_26[k] / q3_25[k] for k in seg}
q4_26["total"] = sum(q4_26[k] for k in seg)
ytd26 = {k: sum(q_seg(q)[k] for q in ["Q1 2026", "Q2 2026", "Q3 2026"]) for k in seg + ["total"]}
fy26 = {k: ytd26[k] + q4_26[k] for k in seg + ["total"]}
# OCF 2026 YTD = FCF + capex (FCF Q1 +10.1, Q2 -5.85, Q3 -9.07 per dossier 14 RE / D07-V8)
ocf_ytd26 = (10.1 + 35.7) + (-5.85 + 44.9) + (-9.07 + 51.4)
ocf_margin_ytd26 = ocf_ytd26 / ytd26["total"]
CAPEX26 = 200.0  # ASSUMPTION A2: midpoint of $195-205B guidance (reaffirmed 2026-10-28)

YEARS = [2027, 2028, 2029, 2030]
SCEN = {
  "conservative": {
    "desc": "AI answers cannibalise query monetisation; model leadership rotates away; Cloud growth normalises fast as backlog conversion slows; capex cut back to ~$200B under investor pressure.",
    "g": {"search": [0.04, 0.02, 0.00, -0.01], "youtube": [0.06]*4, "cloud": [0.45, 0.25, 0.18, 0.15], "other": [0.05]*4},
    "ocf_margin": [0.33, 0.32, 0.32, 0.32], "capex": [230, 210, 200, 200],
    "gemini_mau_2030_bn": 1.3, "ai_mode_share_2030": "15-25%", "aa_rank": "#3-5 (follower)"},
  "base": {
    "desc": "Search grows high-single-digit as AI Mode monetisation closes part of the gap; Gemini 4 family keeps Google within ~1 model-cycle of the frontier; Cloud converts its $560.8B backlog; capex rises ~40% in 2027 then plateaus at ~$300B.",
    "g": {"search": [0.09, 0.08, 0.07, 0.06], "youtube": [0.09]*4, "cloud": [0.60, 0.40, 0.30, 0.22], "other": [0.09]*4},
    "ocf_margin": [0.36, 0.37, 0.38, 0.38], "capex": [280, 300, 300, 300],
    "gemini_mau_2030_bn": 1.8, "ai_mode_share_2030": "30-45%", "aa_rank": "#1-3 (co-leader, rotating)"},
  "accelerated": {
    "desc": "Google sustains frontier leadership plus a structural cost-per-task advantage; agentic commerce/ads monetise AI Mode at or above classic Search; TPU external sales scale; Cloud becomes the largest hyperscaler AI platform.",
    "g": {"search": [0.12, 0.11, 0.10, 0.09], "youtube": [0.12]*4, "cloud": [0.80, 0.50, 0.38, 0.28], "other": [0.13]*4},
    "ocf_margin": [0.38, 0.40, 0.41, 0.41], "capex": [320, 360, 390, 410],
    "gemini_mau_2030_bn": 2.5, "ai_mode_share_2030": "50-70%", "aa_rank": "#1 (sustained leader)"},
}

def run(p):
    rows = [{"year": 2025, **{k: fy25[k] for k in seg}, "total": fy25["total"], "capex": 91.4, "ocf": None, "fcf": None, "kind": "actual"},
            {"year": 2026, **{k: fy26[k] for k in seg}, "total": fy26["total"], "capex": CAPEX26,
             "ocf": fy26["total"] * ocf_margin_ytd26, "fcf": fy26["total"] * ocf_margin_ytd26 - CAPEX26, "kind": "estimate"}]
    cur = dict(fy26)
    for i, y in enumerate(YEARS):
        cur = {k: cur[k] * (1 + p["g"][k][i]) for k in seg}
        tot = sum(cur.values()); ocf = tot * p["ocf_margin"][i]
        rows.append({"year": y, **cur, "total": tot, "capex": p["capex"][i], "ocf": ocf, "fcf": ocf - p["capex"][i], "kind": "forecast"})
    return rows

out = {}
for name, p in SCEN.items():
    rows = run(p)
    cum_capex = sum(r["capex"] for r in rows if r["year"] >= 2026)
    cum_fcf = sum(r["fcf"] for r in rows if r["year"] >= 2026)
    inc_rev = rows[-1]["total"] - fy25["total"]
    out[name] = {"rows": rows, "cum_capex_26_30": cum_capex, "cum_fcf_26_30": cum_fcf,
                 "rev_2030": rows[-1]["total"], "cloud_2030": rows[-1]["cloud"], "search_2030": rows[-1]["search"],
                 "fcf_2030": rows[-1]["fcf"], "capex_intensity_2030": rows[-1]["capex"] / rows[-1]["total"],
                 "incremental_rev_2030_vs_2025_per_capex_dollar": inc_rev / cum_capex,
                 "gemini_mau_2030_bn": p["gemini_mau_2030_bn"], "ai_mode_share_2030": p["ai_mode_share_2030"], "aa_rank": p["aa_rank"], "desc": p["desc"]}

# ---- sensitivity: one-at-a-time on base-case 2030 FCF ----------------------
def fcf2030(p): return run(p)[-1]["fcf"]
base = SCEN["base"]; b0 = fcf2030(base); sens = []
def bump(label, fn_lo, fn_hi):
    lo, hi = copy.deepcopy(base), copy.deepcopy(base); fn_lo(lo); fn_hi(hi)
    sens.append({"driver": label, "low": fcf2030(lo) - b0, "high": fcf2030(hi) - b0})
bump("Cloud growth ±10pp/yr", lambda p: p["g"].__setitem__("cloud", [x - .10 for x in p["g"]["cloud"]]), lambda p: p["g"].__setitem__("cloud", [x + .10 for x in p["g"]["cloud"]]))
bump("Search growth ±3pp/yr", lambda p: p["g"].__setitem__("search", [x - .03 for x in p["g"]["search"]]), lambda p: p["g"].__setitem__("search", [x + .03 for x in p["g"]["search"]]))
bump("OCF margin ±3pp", lambda p: p.__setitem__("ocf_margin", [x - .03 for x in p["ocf_margin"]]), lambda p: p.__setitem__("ocf_margin", [x + .03 for x in p["ocf_margin"]]))
bump("Capex ±15%", lambda p: p.__setitem__("capex", [x * 1.15 for x in p["capex"]]), lambda p: p.__setitem__("capex", [x * 0.85 for x in p["capex"]]))
bump("YouTube & Other growth ±4pp/yr", lambda p: [p["g"].__setitem__(k, [x - .04 for x in p["g"][k]]) for k in ("youtube", "other")], lambda p: [p["g"].__setitem__(k, [x + .04 for x in p["g"][k]]) for k in ("youtube", "other")])
sens.sort(key=lambda s: -(abs(s["high"]) + abs(s["low"])))

# ---- unit economics: price-performance (from canonical pricing) -------------
pr = [r for r in csv.DictReader(open(f"{ROOT}/data/pricing.csv")) if r["aa_cost_per_index_run_usd"]]

meta = {"fy2025_actual": fy25, "q4_2026_estimate": q4_26, "fy2026_estimate": fy26, "ocf_margin_ytd2026": ocf_margin_ytd26,
        "capex_2026_assumed": CAPEX26, "base_fcf_2030": b0, "sensitivity_base_fcf_2030": sens,
        "assumptions": {"A1": "Q4 2026 segment revenue grows YoY at each segment's Q3 2026 YoY rate.",
                        "A2": "2026 capex = $200B midpoint of $195-205B guidance.",
                        "A3": "OCF margin 2026E = 2026 YTD OCF / revenue (OCF = reported FCF + capex).",
                        "A4": "2027 capex: guidance is only 'significantly higher'; BofA ~$300B and Wedbush ~$315B are analyst estimates near the base/accelerated paths.",
                        "A7": "OCF margin (operating cash flow / revenue) excludes capex and depreciation: 2024 ~36%, 2026 YTD 35.6%. Scenario paths 32% / 36-38% / 38-41%.",
                        "A5": "Cloud 2027 growth anchored to backlog: $560.8B RPO with just over 55% expected within 24 months (~$154B/yr average), which supports ~$160-200B 2027 Cloud revenue.",
                        "A6": "'Other' is a residual (total minus Search, YouTube ads, Cloud): subscriptions, platforms & devices, network, Other Bets, hedging."}}
json.dump({"meta": meta, "scenarios": out}, open(f"{ROOT}/models/scenario_outputs.json", "w"), indent=1, default=float)
with open(f"{ROOT}/models/scenario_outputs.csv", "w", newline="") as fh:
    w = csv.writer(fh); w.writerow(["scenario", "year", "kind", "search_bn", "youtube_bn", "cloud_bn", "other_bn", "total_revenue_bn", "capex_bn", "ocf_bn", "fcf_bn"])
    for n, s in out.items():
        for r in s["rows"]:
            w.writerow([n, r["year"], r["kind"]] + [None if r[k] is None else round(r[k], 1) for k in ["search", "youtube", "cloud", "other", "total", "capex", "ocf", "fcf"]])
with open(f"{ROOT}/models/sensitivity_fcf2030.csv", "w", newline="") as fh:
    w = csv.writer(fh); w.writerow(["driver", "delta_low_bn", "delta_high_bn", "base_fcf_2030_bn"])
    for s in sens: w.writerow([s["driver"], round(s["low"], 1), round(s["high"], 1), round(b0, 1)])
print("FY25", {k: round(v, 1) for k, v in fy25.items()}); print("Q4'26E", {k: round(v, 1) for k, v in q4_26.items()})
print("FY26E", {k: round(v, 1) for k, v in fy26.items()}, "OCF margin YTD", round(ocf_margin_ytd26, 3))
for n, s in out.items():
    print(n, "rev2030", round(s["rev_2030"]), "cloud2030", round(s["cloud_2030"]), "search2030", round(s["search_2030"]), "fcf2030", round(s["fcf_2030"]), "cumcapex", s["cum_capex_26_30"], "cumFCF", round(s["cum_fcf_26_30"]), "capex int", round(s["capex_intensity_2030"], 3), "incrRev/capex$", round(s["incremental_rev_2030_vs_2025_per_capex_dollar"], 2))
print("sens", [(s["driver"], round(s["low"]), round(s["high"])) for s in sens])
