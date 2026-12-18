"""
Lifetime unit economics of one accelerator (Vera Rubin GPU package) under four business models — v2.

    M1  One-time sale                        Nvidia sells hardware; cash at t=0
    M2  Sale + recurring software            M1 + per-GPU subscription (NVIDIA AI Enterprise-style)
    M3  Nvidia-owned, Nvidia-operated rental Nvidia keeps the system and sells GPU-hours itself, paying hosting/ops
    M4  Ownership + revenue-share waterfall  Nvidia keeps title; a regional cloud hosts/operates/sells it.
                                             Reported (Bloomberg, 17 Dec 2026, preliminary): Nvidia first ~$5/GPU-hr,
                                             cloud next ~$3, revenue above ~$8 shared (split undisclosed).
    M4c Incentive-compatible M4              Same, but the host cloud must clear its hosting cost plus a minimum
                                             margin each year (Nvidia's take floats down), and the cloud exits when
                                             the market price falls below that floor.

v2 changes after independent verification and red-team review (work/calc-verify-unit.md, work/redteam-*.md):
  * base discount rate for ownership cash flows is risk-adjusted (12%) — the sale is cash at t=0;
  * maintenance on the same basis for every owner (% of all-in replacement value A = P + X);
  * A tied to P + X; dormant debt logic removed;
  * annual loss hazard (seizure / licence loss / counterparty default) and channel defection added;
  * paybacks and IRRs reported on the opportunity-cost basis -(P+X);
  * host-cloud economics (cloud_view) and the incentive-compatible variant M4c.

All amounts USD per GPU package, annual periods, mid-year discounting for operating flows.
Pre-tax, unlevered. HYPOTHETICAL model calibrated to public estimates; not Nvidia guidance.
"""
from __future__ import annotations

import copy
import json
from dataclasses import dataclass

HOURS = 8760.0
OWN_MODELS = ("M3", "M4", "M4c")


@dataclass
class Params:
    # --- hardware & sale ---
    sale_price: float = 75_000.0          # P: Nvidia revenue per Rubin GPU package when sold (GPU + CPU/NVLink/NIC/switch attach)
    gross_margin: float = 0.72            # Nvidia GM on its content -> COGS C = P(1-GM)
    third_party_capex: float = 45_000.0   # X: non-Nvidia server content Nvidia must buy if it OWNS the system
    # --- software (M2) ---
    sw_price_per_year: float = 4_500.0    # NVIDIA AI Enterprise list per GPU-year (2024-25 list)
    sw_attach: float = 0.15
    sw_realization: float = 0.60
    sw_margin: float = 0.90
    # --- rental market ---
    rate_y1: float = 8.00                 # market price per GPU-hour, year 1 (market-consistent base: buyer IRR ~13%)
    price_decline: float = 0.18           # annual decline in this generation GPU-hour price
    utilization: float = 0.85             # billable share of hours
    life_years: int = 5
    residual_pct: float = 0.05            # residual market value at end of life, % of A
    # --- hosting (paid by Nvidia in M3, by the host cloud in M4/M4c) ---
    power_kw: float = 1.9                 # IT kW per GPU package at rack level (VR NVL72 ~136 kW / 72)
    pue: float = 1.20
    power_price: float = 0.09             # $/kWh
    colo_per_kw_month: float = 170.0      # $/IT-kW-month
    ops_pct_rev: float = 0.10             # sales, support, cloud ops as % of rental revenue
    # --- owner costs and risks ---
    maint_pct_A: float = 0.02             # maintenance/spares, % of all-in value A, any owner
    compliance_per_year: float = 1_500.0  # inspections, location verification, end-user KYC (red-team range 1.5-5k)
    loss_hazard: float = 0.01             # annual probability the unit stops earning (seizure, licence loss, host default)
    defection: float = 0.0                # lost Nvidia sales (in GPUs) per owned GPU, from channel conflict
    # --- M4 waterfall ---
    tier1: float = 5.0
    tier2: float = 3.0
    share_above: float = 0.50
    cloud_min_margin: float = 0.50        # $/GPU-hr host must clear above its hosting cost (M4c)
    # --- finance ---
    discount_rate: float = 0.12           # risk-adjusted rate for ownership cash flows (Nvidia corporate ~9%)
    tax_rate: float = 0.15

    # derived
    def mfg_cost(self) -> float:
        return self.sale_price * (1.0 - self.gross_margin)

    def all_in(self) -> float:
        return self.sale_price + self.third_party_capex

    def own_capex(self) -> float:
        return self.mfg_cost() + self.third_party_capex

    def residual_value(self) -> float:
        return self.all_in() * self.residual_pct

    def hosting_per_year(self) -> float:
        return self.power_kw * self.pue * self.power_price * HOURS + self.colo_per_kw_month * self.power_kw * 12

    def hosting_per_hour_billable(self) -> float:
        return self.hosting_per_year() / (HOURS * self.utilization)


def price_path(p: Params):
    return [p.rate_y1 * (1.0 - p.price_decline) ** t for t in range(p.life_years)]


def billable_hours(p: Params):
    return HOURS * p.utilization


def _disc(rate, t, mid=True):
    return 1.0 / (1.0 + rate) ** (t + (0.5 if mid else 0.0))


def cloud_floor(p: Params) -> float:
    """Market price per billable GPU-hour below which the host cloud cannot cover hosting, ops (% of price)
    and its minimum margin even if Nvidia took nothing."""
    return (p.hosting_per_hour_billable() + p.cloud_min_margin) / (1 - p.ops_pct_rev)


def nvidia_take_per_hour(model: str, p: Params, price: float) -> float:
    w = min(price, p.tier1) + p.share_above * max(price - p.tier1 - p.tier2, 0.0)
    if model == "M4":
        return w
    if model == "M4c":
        cap = (1 - p.ops_pct_rev) * price - p.hosting_per_hour_billable() - p.cloud_min_margin
        if cap <= 0:
            return 0.0  # host exits / idles; no revenue (conservative: no redeployment)
        return min(w, cap)
    raise ValueError(model)


def flows(model: str, p: Params):
    """Rows: t, invest, revenue, opex, dep, cf_op, mid. Year 0 = deployment year."""
    C = p.mfg_cost()
    if model in ("M1", "M2"):
        rows = [dict(t=0, invest=-C, revenue=p.sale_price, opex=0.0, dep=0.0, cf_op=p.sale_price)]
        if model == "M2":
            sw = p.sw_price_per_year * p.sw_attach * p.sw_realization
            for t in range(p.life_years):
                rows.append(dict(t=t, invest=0.0, revenue=sw, opex=sw * (1 - p.sw_margin), dep=0.0,
                                 cf_op=sw * p.sw_margin, mid=True))
        return rows
    K = p.own_capex()
    H = billable_hours(p)
    dep = max(K - p.residual_value(), 0.0) / p.life_years
    rows = [dict(t=0, invest=-K, revenue=0.0, opex=0.0, dep=0.0, cf_op=0.0)]
    surv = 1.0
    for t, price in enumerate(price_path(p)):
        if model == "M3":
            rev = price * H
            opex = p.hosting_per_year() + p.ops_pct_rev * rev + p.maint_pct_A * p.all_in() + p.compliance_per_year
        else:
            rev = nvidia_take_per_hour(model, p, price) * H
            opex = p.maint_pct_A * p.all_in() + p.compliance_per_year
            if model == "M4c" and rev == 0.0:
                opex = 0.25 * p.maint_pct_A * p.all_in() + p.compliance_per_year  # idle unit, still monitored
        surv_mid = surv * (1 - p.loss_hazard) ** 0.5
        rows.append(dict(t=t, invest=0.0, revenue=rev * surv_mid, opex=opex * surv_mid, dep=dep,
                         cf_op=(rev - opex) * surv_mid, mid=True))
        surv *= (1 - p.loss_hazard)
    rows.append(dict(t=p.life_years, invest=p.residual_value() * surv, revenue=0.0, opex=0.0, dep=0.0, cf_op=0.0))
    return rows


def npv(model: str, p: Params, rate: float | None = None) -> float:
    """NPV to Nvidia. Sale cash (t=0) is undiscounted, so the rate only bites on ownership flows."""
    r = p.discount_rate if rate is None else rate
    total = 0.0
    for row in flows(model, p):
        if row.get("mid"):
            total += row["cf_op"] * _disc(r, row["t"], True)
        else:
            total += (row["cf_op"] + row["invest"]) * _disc(r, row["t"], False)
    if model in OWN_MODELS and p.defection:
        total -= p.defection * (p.sale_price - p.mfg_cost())  # displaced sales' gross profit
    return total


def undiscounted(model: str, p: Params):
    rows = flows(model, p)
    return sum(r["revenue"] for r in rows), sum(r["cf_op"] + r["invest"] for r in rows)


def _irr(cfs):
    def f(rate):
        return sum(c * _disc(rate, t, m) for t, c, m in cfs)
    lo, hi = -0.99, 10.0
    if f(lo) * f(hi) > 0:
        return None
    for _ in range(200):
        mid = (lo + hi) / 2
        if f(lo) * f(mid) <= 0:
            hi = mid
        else:
            lo = mid
    return (lo + hi) / 2


def incremental(model: str, p: Params, rate: float | None = None):
    """Own vs sell the same unit (supply-constrained counterfactual): at t=0 Nvidia forgoes P and pays X
    (its COGS is incurred either way), loses defection x (P-C) of other sales, then receives the ownership flows.
    Returns incremental NPV, opportunity-cost IRR and payback on the -(P+X) basis."""
    r = p.discount_rate if rate is None else rate
    cfs = [(0, -(p.sale_price + p.third_party_capex) - p.defection * (p.sale_price - p.mfg_cost()), False)]
    for row in flows(model, p):
        if row.get("mid"):
            cfs.append((row["t"], row["cf_op"], True))
        elif row["t"] > 0:
            cfs.append((row["t"], row["invest"], False))
    inc = sum(c * _disc(r, t, m) for t, c, m in cfs)
    cum, pb = cfs[0][1], None
    for t, c, m in cfs[1:]:
        if m and c > 0 and cum + c >= 0 and pb is None:
            pb = t + (-cum) / c
        cum += c
    return dict(incremental_npv=inc, opportunity_cost_irr=_irr(cfs), payback_vs_sale_years=pb,
                value_capture_multiple=npv(model, p, r) / npv("M1", p, r))


def cloud_view(model: str, p: Params, rate=0.13):
    """Host cloud's annual net cash and NPV per GPU under M4/M4c (it pays hosting + ops from its tranche)."""
    H = billable_hours(p)
    rows = []
    for t, price in enumerate(price_path(p)):
        nv = nvidia_take_per_hour(model, p, price)
        if model == "M4c" and nv == 0.0:
            rows.append(0.0)
            continue
        surv_mid = (1 - p.loss_hazard) ** (t + 0.5)   # host earns nothing on units lost to the hazard
        rows.append(((price - nv) * H - p.hosting_per_year() - p.ops_pct_rev * price * H) * surv_mid)
    return dict(annual=rows, npv=sum(c * _disc(rate, t) for t, c in enumerate(rows)))


def after_tax_incremental(model: str, p: Params, rate=None):
    """Rough after-tax increment: tax on sale gross profit at t=0 vs tax on ownership EBIT (straight-line
    depreciation of K to residual), same discount rate."""
    r = p.discount_rate if rate is None else rate
    tau = p.tax_rate
    sale_at = (p.sale_price - p.mfg_cost()) * (1 - tau)
    own = -p.own_capex()
    for row in flows(model, p):
        if row.get("mid"):
            ebit = row["revenue"] - row["opex"] - row["dep"]
            own += (row["cf_op"] - tau * ebit) * _disc(r, row["t"], True)
        elif row["t"] > 0:
            own += row["invest"] * _disc(r, row["t"], False)
    own -= p.defection * (p.sale_price - p.mfg_cost()) * (1 - tau)
    return own - sale_at


def avg_roic(model: str, p: Params):
    """Average after-tax return on net book value (cash-cost basis) — descriptive only."""
    if model not in OWN_MODELS:
        return None
    K = p.own_capex()
    rows = [r for r in flows(model, p) if r.get("mid")]
    dep = rows[0]["dep"]
    out = []
    for i, r in enumerate(rows):
        nbv = K - dep * (i + 0.5)
        out.append((r["revenue"] - r["opex"] - dep) * (1 - p.tax_rate) / nbv)
    return sum(out) / len(out)


def summary(p: Params):
    out = {}
    for m in ("M1", "M2", "M3", "M4", "M4c"):
        rev, cf = undiscounted(m, p)
        d = dict(npv=npv(m, p), lifetime_revenue=rev, lifetime_net_cash=cf)
        if m in OWN_MODELS:
            d.update(incremental(m, p))
            d["cash_cost_irr"] = _irr([(0, -p.own_capex(), False)] +
                                      [(r["t"], r["cf_op"], True) for r in flows(m, p) if r.get("mid")])
            d["avg_roic_cash_basis"] = avg_roic(m, p)
            d["after_tax_incremental"] = after_tax_incremental(m, p)
        out[m] = d
    return out


def breakeven(param: str, p: Params, model="M4", lo=None, hi=None, target=0.0):
    """Value of a continuous `param` at which incremental NPV (model vs sale) == target."""
    if param == "life_years":
        raise ValueError("use integer search for life_years")
    base = getattr(p, param)
    lo = base * 0.05 if lo is None else lo
    hi = base * 5 if hi is None else hi

    def g(x):
        q = copy.deepcopy(p)
        setattr(q, param, x)
        return incremental(model, q)["incremental_npv"] - target

    if g(lo) * g(hi) > 0:
        return None
    for _ in range(100):
        mid = (lo + hi) / 2
        if g(lo) * g(mid) <= 0:
            hi = mid
        else:
            lo = mid
    return (lo + hi) / 2


def buyer_view(p: Params, buyer_rate=0.11, frictions=False):
    """Outside buyer paying A = P + X and operating like M3 (same maintenance basis).
    frictions=False: an ordinary buyer outside the export-control framework (no compliance cost, no loss hazard) —
    used for the market-consistency check. frictions=True: the buyer bears the same compliance cost and loss hazard
    as Nvidia does in the regional-cloud framework — used for like-for-like funding comparisons."""
    H = billable_hours(p)
    h = p.loss_hazard if frictions else 0.0
    comp = p.compliance_per_year if frictions else 0.0
    cfs = [(0, -p.all_in(), False)]
    for t, price in enumerate(price_path(p)):
        rev = price * H
        cf = rev - p.hosting_per_year() - p.ops_pct_rev * rev - p.maint_pct_A * p.all_in() - comp
        cfs.append((t, cf * (1 - h) ** (t + 0.5), True))
    cfs.append((p.life_years, p.residual_value() * (1 - h) ** p.life_years, False))
    return dict(npv=sum(c * _disc(buyer_rate, t, m) for t, c, m in cfs), irr=_irr(cfs))


# v1 'base' = reported-terms headline case (what market commentary implicitly assumes)
FAVOURABLE = dict(rate_y1=8.50, price_decline=0.15, residual_pct=0.10, compliance_per_year=500.0,
                  loss_hazard=0.0, discount_rate=0.09)


if __name__ == "__main__":
    p = Params()
    print(json.dumps(summary(p), indent=1, default=float))
    print("buyer", buyer_view(p), "cloud M4", cloud_view("M4", p), "cloud M4c", cloud_view("M4c", p))
