"""Sensitivity, breakeven, stress and Monte Carlo analysis for the per-GPU unit economics (unit_economics.py, v2).
Writes CSV/JSON outputs to ../data. All results HYPOTHETICAL."""
from __future__ import annotations

import copy
import csv
import json
import math
import os
import random

import unit_economics as ue

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "data")

BASE = ue.Params()                         # market-consistent, risk-adjusted base (v2)
FAV = ue.Params(**ue.FAVOURABLE)           # reported-terms headline case (= v1 base)

# (unfavourable-for-ownership, favourable-for-ownership) — sources: ws-valuecapture §10.1, ws-longterm §5, redteam-*.md
RANGES = {
    "rate_y1": (6.0, 10.0),
    "price_decline": (0.30, 0.08),
    "utilization": (0.65, 0.95),
    "discount_rate": (0.15, 0.09),
    "sale_price": (100_000.0, 60_000.0),
    "third_party_capex": (50_000.0, 34_000.0),
    "residual_pct": (0.0, 0.15),
    "tier1": (4.0, 6.0),
    "compliance_per_year": (5_000.0, 500.0),
    "loss_hazard": (0.05, 0.0),
    "defection": (0.25, 0.0),
    "share_above": (0.30, 0.70),
    "maint_pct_A": (0.04, 0.01),
}
LABELS = {
    "rate_y1": "Starting GPU-hour price ($6 / $10)",
    "price_decline": "Annual price decline (30% / 8%)",
    "utilization": "Billable utilization (65% / 95%)",
    "discount_rate": "Risk-adjusted discount rate (15% / 9%)",
    "sale_price": "Forgone sale price ($100k / $60k)",
    "third_party_capex": "Non-Nvidia server content ($50k / $34k)",
    "residual_pct": "Residual value (0% / 15% of all-in)",
    "tier1": "Nvidia senior tranche ($4 / $6)",
    "compliance_per_year": "Compliance cost ($5k / $0.5k per GPU-yr)",
    "loss_hazard": "Annual loss hazard (5% / 0%)",
    "defection": "Channel defection (0.25 / 0 lost GPUs per owned)",
    "share_above": "Nvidia share above $8 (30% / 70%)",
    "maint_pct_A": "Maintenance (4% / 1% of all-in)",
}


def with_(p, **kw):
    q = copy.deepcopy(p)
    for k, v in kw.items():
        setattr(q, k, int(round(v)) if k == "life_years" else v)
    return q


def inc(p, model="M4"):
    return ue.incremental(model, p)["incremental_npv"]


def tornado(model="M4", base=BASE):
    b = inc(base, model)
    rows = []
    for k, (lo, hi) in RANGES.items():
        if model == "M3" and k in ("tier1", "share_above"):
            continue
        a, c = inc(with_(base, **{k: lo}), model), inc(with_(base, **{k: hi}), model)
        rows.append(dict(param=k, label=LABELS[k], unfavourable=a, favourable=c, swing=abs(c - a), base=b))
    a, c = inc(with_(base, life_years=4), model), inc(with_(base, life_years=6), model)
    rows.append(dict(param="life_years", label="Economic life (4 / 6 yrs)", unfavourable=a, favourable=c, swing=abs(c - a), base=b))
    rows.sort(key=lambda r: -r["swing"])
    return rows


def grid(model="M4", base=BASE):
    utils = [0.60, 0.70, 0.80, 0.85, 0.90, 0.95]
    decl = [0.0, 0.08, 0.15, 0.18, 0.25, 0.30, 0.40]
    return utils, decl, [[inc(with_(base, utilization=u, price_decline=d), model) for d in decl] for u in utils]


def breakevens(model="M4", base=BASE):
    out = {
        "rate_y1": ue.breakeven("rate_y1", base, model, lo=1.0, hi=40.0),
        "utilization": ue.breakeven("utilization", base, model, lo=0.05, hi=1.0),
        "price_decline": ue.breakeven("price_decline", base, model, lo=0.0, hi=0.9),
        "discount_rate": ue.breakeven("discount_rate", base, model, lo=0.0, hi=2.0),
        "sale_price": ue.breakeven("sale_price", base, model, lo=10_000, hi=400_000),
        "tier1": ue.breakeven("tier1", base, model, lo=0.5, hi=20.0) if model != "M3" else None,
    }
    out["life_years_min"] = next((L for L in range(1, 11) if inc(with_(base, life_years=L), model) > 0), None)
    return out


def breakeven_rate_table(model="M4", base=BASE):
    rows = []
    for L in (3, 4, 5, 6):
        for u in (0.65, 0.75, 0.85, 0.95):
            p = with_(base, life_years=L, utilization=u)
            rows.append(dict(life_years=L, utilization=u, breakeven_rate_y1=ue.breakeven("rate_y1", p, model, lo=0.5, hi=60.0)))
    return rows


def discount_curve(base=BASE):
    rows = []
    for r in (0.07, 0.09, 0.11, 0.12, 0.13, 0.15, 0.18):
        rows.append(dict(rate=r, **{f"{m}_base": ue.incremental(m, base, r)["incremental_npv"] for m in ue.OWN_MODELS},
                         **{f"{m}_favourable": ue.incremental(m, FAV, r)["incremental_npv"] for m in ue.OWN_MODELS}))
    return rows


def funding_cost_comparison(base=BASE):
    """Like-for-like: the SAME owner economics (M3 cash flows on the all-in value A, same maintenance, same
    compliance cost and loss hazard) at different owners' costs of capital. Nvidia's row is its incremental NPV
    of owning vs selling at 8.5%: it equals the Nvidia-grade-funded buyer's NPV, because Nvidia's low cash cost
    ($21k COGS) is not an advantage — it is the margin forgone by not selling (Miller-Upton)."""
    rows = []
    for owner, rate in [("Hyperscaler / Nvidia-grade funding (~8.5%)", 0.085), ("IG neocloud, contracted (~10%)", 0.10),
                        ("Corporate neocloud (~13%)", 0.13), ("Distressed neocloud (~17%)", 0.17)]:
        rows.append(dict(owner=owner, discount_rate=rate, npv_per_gpu=ue.buyer_view(base, rate, frictions=True)["npv"]))
    rows.append(dict(owner="Nvidia: incremental vs selling, same 8.5%", discount_rate=0.085,
                     npv_per_gpu=ue.incremental("M3", base, 0.085)["incremental_npv"]))
    return rows


def stress_table(base=BASE):
    """Named stresses from the red-team reviews, applied one at a time and combined."""
    cases = [
        ("Market-consistent base (v2)", {}),
        ("Reported-terms favourable case (v1 base: $8.50, -15%, 9%, low frictions)", ue.FAVOURABLE),
        ("Price falls 30%/yr (cadence: Rubin Ultra 2027, Feynman 2028)", dict(price_decline=0.30)),
        ("4-year economic life", dict(life_years=4)),
        ("Utilization 70% (no take-or-pay)", dict(utilization=0.70)),
        ("Compliance $3k/GPU-yr", dict(compliance_per_year=3_000)),
        ("Loss hazard 5%/yr (seizure, licence loss, host default)", dict(loss_hazard=0.05)),
        ("Channel defection 0.25 GPUs lost per GPU owned", dict(defection=0.25)),
        ("Residual 0% (export-restricted resale)", dict(residual_pct=0.0)),
        ("'$5 per die' reading ($10 per package)", dict(tier1=10.0, tier2=3.0)),
        ("Antitrust cap: senior tranche $3", dict(tier1=3.0)),
        ("Combined moderate frictions (compliance $2k, hazard 3%, defection 0.25)",
         dict(compliance_per_year=2_000, loss_hazard=0.03, defection=0.25)),
        ("Combined moderate frictions + 30% decline", dict(compliance_per_year=2_000, loss_hazard=0.03, defection=0.25, price_decline=0.30)),
        ("Favourable case + host-cloud constraint enforced (M4c)", "FAV_M4C"),
    ]
    rows = []
    for name, kw in cases:
        if kw == "FAV_M4C":
            rows.append(dict(case=name, M3=None, M4=None, M4c=inc(FAV, "M4c")))
            continue
        p = with_(base, **kw)
        rows.append(dict(case=name, M3=inc(p, "M3"), M4=inc(p, "M4"), M4c=inc(p, "M4c")))
    return rows


def monte_carlo(n=20000, seed=7, model="M4", correlated=True, rate_range=(0.09, 0.12, 0.15)):
    """Triangular marginals; Gaussian copula over [price, decline, utilization, residual] with correlations
    price-decline -0.4, price-util +0.5, price-residual +0.2, decline-util -0.3, decline-residual -0.3, util-residual +0.3."""
    rnd = random.Random(seed)

    def tri_ppf(u, lo, mode, hi):
        c = (mode - lo) / (hi - lo)
        if u < c:
            return lo + math.sqrt(u * (hi - lo) * (mode - lo))
        return hi - math.sqrt((1 - u) * (hi - lo) * (hi - mode))

    def phi(x):
        return 0.5 * (1 + math.erf(x / math.sqrt(2)))

    # Cholesky of correlation among z = [price, decline, util, residual]
    R = [[1, -0.4, 0.5, 0.2], [-0.4, 1, -0.3, -0.3], [0.5, -0.3, 1, 0.3], [0.2, -0.3, 0.3, 1]] if correlated else \
        [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]
    L = [[0.0] * 4 for _ in range(4)]
    for i in range(4):
        for j in range(i + 1):
            s = sum(L[i][k] * L[j][k] for k in range(j))
            L[i][j] = math.sqrt(R[i][i] - s) if i == j else (R[i][j] - s) / L[j][j]
    res = []
    for _ in range(n):
        e = [rnd.gauss(0, 1) for _ in range(4)]
        z = [sum(L[i][k] * e[k] for k in range(i + 1)) for i in range(4)]
        u = [phi(x) for x in z]
        p = with_(BASE,
                  rate_y1=tri_ppf(u[0], 5.5, 8.0, 11.0),
                  price_decline=tri_ppf(u[1], 0.05, 0.18, 0.40),
                  utilization=tri_ppf(u[2], 0.55, 0.85, 0.97),
                  residual_pct=tri_ppf(u[3], 0.0, 0.05, 0.15),
                  life_years=rnd.choice([4, 4, 5, 5, 5, 6]),
                  discount_rate=rnd.triangular(rate_range[0], rate_range[2], rate_range[1]),
                  sale_price=rnd.triangular(60_000, 100_000, 75_000),
                  third_party_capex=rnd.triangular(34_000, 50_000, 45_000),
                  share_above=rnd.triangular(0.3, 0.7, 0.5),
                  gross_margin=rnd.triangular(0.68, 0.75, 0.72),
                  compliance_per_year=rnd.triangular(500, 5_000, 1_500),
                  loss_hazard=rnd.triangular(0.0, 0.05, 0.01))
        res.append(inc(p, model))
    res.sort()
    pct = lambda q: res[int(q * (len(res) - 1))]
    return dict(n=n, model=model, correlated=correlated, rate_range=rate_range,
                p_ownership_beats_sale=sum(1 for x in res if x > 0) / n,
                mean=sum(res) / n, p5=pct(0.05), p25=pct(0.25), p50=pct(0.5), p75=pct(0.75), p95=pct(0.95)), res


def scenario_units():
    cases = {
        "low": dict(rate_y1=6.5, price_decline=0.30, utilization=0.65, life_years=4, discount_rate=0.15,
                    residual_pct=0.0, compliance_per_year=3_000, loss_hazard=0.03, defection=0.15),
        "base": {},
        "favourable": ue.FAVOURABLE,
        "high": dict(rate_y1=10.0, price_decline=0.08, utilization=0.95, life_years=6, discount_rate=0.09,
                     residual_pct=0.15, compliance_per_year=500, loss_hazard=0.0),
    }
    out = {}
    for k, kw in cases.items():
        p = with_(BASE, **kw)
        s = ue.summary(p)
        s["buyer_view_12pct"] = ue.buyer_view(p, 0.12)
        s["buyer_view_12pct_with_frictions"] = ue.buyer_view(p, 0.12, frictions=True)
        s["cloud_view_M4"] = ue.cloud_view("M4", p)
        s["cloud_view_M4c"] = ue.cloud_view("M4c", p)
        s["params"] = {f: getattr(p, f) for f in p.__dataclass_fields__}
        s["own_capex"] = p.own_capex(); s["nvidia_cogs"] = p.mfg_cost(); s["all_in"] = p.all_in()
        s["price_path"] = ue.price_path(p)
        out[k] = s
    return out


def cumulative_paths(p=BASE, models=("M1", "M2", "M3", "M4", "M4c")):
    out = {}
    for m in models:
        yearly = [0.0] * (p.life_years + 1)
        for r in ue.flows(m, p):
            yearly[min(r["t"], p.life_years)] += r["cf_op"] + r["invest"]
        cum, c = [], 0.0
        for v in yearly:
            c += v; cum.append(c)
        out[m] = cum
    return out


def waterfall_table(p=BASE):
    rows = []
    for pr in [x / 4 for x in range(8, 61)]:
        nv = ue.nvidia_take_per_hour("M4", p, pr)
        nvc = ue.nvidia_take_per_hour("M4c", p, pr)
        host_cost = p.hosting_per_hour_billable() + p.ops_pct_rev * pr
        rows.append(dict(market_price=pr, nvidia_M4=nv, cloud_gross_M4=pr - nv, cloud_net_M4=pr - nv - host_cost,
                         nvidia_M4c=nvc, cloud_net_M4c=(pr - nvc - host_cost) if nvc > 0 else 0.0))
    return rows


def write_csv(name, rows):
    with open(os.path.join(DATA, name), "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)


def run_all():
    os.makedirs(DATA, exist_ok=True)
    for f in os.listdir(DATA):
        if f.startswith(("sensitivity_", "breakeven_", "financing_arbitrage", "waterfall_split", "monte_carlo")):
            os.remove(os.path.join(DATA, f))
    t4, t3 = tornado("M4"), tornado("M3")
    write_csv("sensitivity_tornado_M4_vs_sale.csv", t4)
    write_csv("sensitivity_tornado_M3_vs_sale.csv", t3)
    for name, b in (("base", BASE), ("favourable", FAV)):
        u, d, g = grid(base=b)
        write_csv(f"sensitivity_grid_util_x_decline_M4_{name}.csv",
                  [dict(utilization=uu, **{f"decline_{int(round(dd*100))}pct": g[i][j] for j, dd in enumerate(d)}) for i, uu in enumerate(u)])
    write_csv("breakeven_rate_by_life_util_M4.csv", breakeven_rate_table())
    write_csv("sensitivity_discount_rate.csv", discount_curve())
    write_csv("funding_cost_comparison.csv", funding_cost_comparison())
    write_csv("sensitivity_stress_cases.csv", stress_table())
    write_csv("waterfall_split.csv", waterfall_table())
    mcs = {}
    hist = {}
    for key, model, corr, rr in [("M4_corr_9-15", "M4", True, (0.09, 0.12, 0.15)), ("M4_indep_9-15", "M4", False, (0.09, 0.12, 0.15)),
                                 ("M4_corr_7-12", "M4", True, (0.07, 0.09, 0.12)), ("M4c_corr_9-15", "M4c", True, (0.09, 0.12, 0.15)),
                                 ("M3_corr_9-15", "M3", True, (0.09, 0.12, 0.15))]:
        s, res = monte_carlo(model=model, correlated=corr, rate_range=rr)
        mcs[key] = s
        hist[key] = [res[int(i / 200 * (len(res) - 1))] for i in range(201)]
    json.dump(hist, open(os.path.join(DATA, "monte_carlo_percentiles.json"), "w"))
    units = scenario_units()
    json.dump(dict(base_params={f: getattr(BASE, f) for f in BASE.__dataclass_fields__},
                   favourable_params={f: getattr(FAV, f) for f in FAV.__dataclass_fields__},
                   unit_cases=units,
                   breakevens={m: breakevens(m) for m in ue.OWN_MODELS},
                   breakevens_favourable={m: breakevens(m, FAV) for m in ue.OWN_MODELS},
                   monte_carlo=mcs, cumulative_cash_paths=cumulative_paths(),
                   cumulative_cash_paths_favourable=cumulative_paths(FAV),
                   cloud_floor_price=ue.cloud_floor(BASE)),
              open(os.path.join(DATA, "unit_economics_results.json"), "w"), indent=1, default=float)
    return units, mcs


if __name__ == "__main__":
    units, mcs = run_all()
    for k, s in units.items():
        print(k, {m: round(s[m]["npv"]) for m in ("M1", "M2", "M3", "M4", "M4c")},
              "inc", {m: round(s[m]["incremental_npv"]) for m in ue.OWN_MODELS},
              "buyerIRR", round(s["buyer_view_12pct"]["irr"] or -9, 3), "cloudM4npv", round(s["cloud_view_M4"]["npv"]))
    print("breakevens M4:", {k: (round(v, 3) if v else v) for k, v in breakevens("M4").items()})
    print("breakevens M4 fav:", {k: (round(v, 3) if v else v) for k, v in breakevens("M4", FAV).items()})
    for k, s in mcs.items():
        print("MC", k, {a: (round(b, 3) if isinstance(b, float) else b) for a, b in s.items() if a not in ("n", "rate_range")})
    for r in stress_table():
        print("STRESS", r["case"][:60], {m: (round(r[m]) if r[m] is not None else None) for m in ("M3", "M4", "M4c")})
    print([(r["owner"], round(r["npv_per_gpu"])) for r in funding_cost_comparison()])
