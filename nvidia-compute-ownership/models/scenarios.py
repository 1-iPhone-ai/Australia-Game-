"""
Company-level scenario model, calendar years 2027-2040 (Nvidia fiscal year ~= calendar year + 1,
e.g. CY2027 ~ FY2028) — v2.

Cohort-based: each year a share of Nvidia's data-center system output is RETAINED under an ownership model
instead of sold. Retained cohorts earn Nvidia's rental / revenue-share take (per-GPU flows from unit_economics.py,
survival-adjusted), are depreciated, can be impaired, and return a residual at end of life.

v2 fixes after independent verification (work/calc-verify-scenarios.md) and red team (work/redteam-*.md):
  * per-cohort net book value carries impairments and hazard write-offs; depreciation re-based on remaining NBV;
  * change in net working capital in FCF; corporate D&A on OPENING invested capital;
  * channel defection (lost sales per retained unit) and DISPLACEMENT (share of retained units that would
    otherwise have been sold; the rest is a market that is reachable only through ownership, e.g. licence-gated);
  * explicit-period value and terminal value reported separately at 9% and 12%;
  * no file side effects outside __main__.

All outputs are HYPOTHETICAL scenario estimates, not forecasts of record. Inputs live in scenario_inputs.json.
"""
from __future__ import annotations

import copy
import csv
import json
import os

import unit_economics as ue

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "data")
YEARS = list(range(2027, 2041))


def unit_curves(p: ue.Params, model: str):
    """Per retained GPU: Nvidia revenue and cash opex by age (survival-adjusted)."""
    rows = [r for r in ue.flows(model, p) if r.get("mid")]
    return [r["revenue"] for r in rows], [r["opex"] for r in rows]


def run(s: dict, sell_only: bool = False):
    """sell_only=True: the counterfactual. Nothing is retained; the non-displaced part of the retained volume
    (a market reachable only via ownership) is simply not served."""
    y0 = s["base_year_values"]
    out, cohorts = [], []
    D = y0["dc_revenue"]
    other = y0["other_revenue"]
    sw = y0["software_services_revenue"]
    corp_ic = y0["corporate_invested_capital"]
    prev_rev = y0["base_year_total_revenue"]
    for i, yr in enumerate(YEARS):
        D *= 1 + s["dc_growth"][i]
        other *= 1 + s["other_growth"]
        sw *= 1 + s["software_growth"][i]
        f = s["retained_share"][i]
        gm = s["hw_gross_margin"][i]
        disp = s["displacement"][i]
        p = ue.Params(**{**s["unit_params"], "gross_margin": gm, "price_decline": s["rental_price_decline"][i]})
        if sell_only:
            retained = 0.0
            sold_dc = D * (1 - f * (1 - disp))
            lost_to_defection = 0.0
        else:
            retained = D * f
            lost_to_defection = retained * s.get("defection", 0.0)     # customers who buy elsewhere
            sold_dc = D * (1 - f) - lost_to_defection
            units = retained / p.sale_price
            rev_c, opex_c = unit_curves(p, s["ownership_mix_model"])
            cohorts.append(dict(year=yr, units=units, cost=units * p.own_capex(), nbv=units * p.own_capex(),
                                resid_book=units * p.residual_value(), rev=rev_c, opex=opex_c,
                                life=p.life_years, hazard=p.loss_hazard, impaired=0.0))
        hw_rev = sold_dc + other
        hw_cogs = sold_dc * (1 - gm) + other * (1 - s["other_gross_margin"])
        rental_rev = rental_opex = dep = resid_proceeds = hazard_wo = impair = 0.0
        ishare = s["impairment_share"][i] if not sell_only else 0.0
        fleet_capex = cohorts[-1]["cost"] if (cohorts and cohorts[-1]["year"] == yr) else 0.0
        for c in cohorts:
            age = yr - c["year"]
            if 0 <= age < c["life"]:
                live = 1 - c["impaired"]
                rental_rev += c["units"] * c["rev"][age] * live
                rental_opex += c["units"] * c["opex"][age] * live
                # hazard write-off (units lost to seizure / licence loss / default), already removed from revenue
                wo = c["nbv"] * c["hazard"]
                c["nbv"] -= wo; c["resid_book"] *= (1 - c["hazard"]); hazard_wo += wo
                if ishare:   # obsolescence stress: a share of the live fleet becomes uneconomic
                    imp = c["nbv"] * ishare
                    c["nbv"] -= imp; c["resid_book"] *= (1 - ishare); impair += imp
                    c["impaired"] = 1 - (1 - c["impaired"]) * (1 - ishare)
                d = max(c["nbv"] - c["resid_book"], 0.0) / (c["life"] - age)
                c["nbv"] -= d; dep += d
            elif age == c["life"]:
                resid_proceeds += c["resid_book"]; c["nbv"] -= c["resid_book"]; c["resid_book"] = 0.0
        nbv = sum(max(c["nbv"], 0.0) for c in cohorts)
        guar = float(s.get("guarantee_losses", {}).get(str(yr), 0.0))
        total_rev = hw_rev + sw + rental_rev
        gross_profit = (hw_rev - hw_cogs) + sw * s["software_gross_margin"] + (rental_rev - rental_opex - dep)
        opex_corp = total_rev * s["opex_pct_revenue"][i]
        ebit = gross_profit - opex_corp - impair - hazard_wo - guar
        nopat = ebit - max(ebit, 0) * s["tax_rate"]
        corp_capex = total_rev * s["corp_capex_pct"]
        corp_dep = corp_ic * s["corp_ic_dep"]                     # on opening corporate IC
        ic_open = corp_ic + s["nwc_pct_rev"] * prev_rev + (out[-1]["fleet_nbv"] if out else 0.0)
        corp_ic = corp_ic - corp_dep + corp_capex
        d_nwc = s["nwc_pct_rev"] * (total_rev - prev_rev)
        fcf = nopat + dep + impair + hazard_wo + corp_dep + resid_proceeds - corp_capex - fleet_capex - d_nwc
        prev_rev = total_rev
        out.append(dict(
            year=yr, fiscal_year=f"FY{yr+1}",
            dc_system_value=D, retained_share=(0.0 if sell_only else f), retained_value=retained,
            retained_gpus_m=retained * 1e3 / p.sale_price,
            lost_to_defection=lost_to_defection,
            hardware_revenue=hw_rev, software_services_revenue=sw, rental_revenue=rental_rev, total_revenue=total_rev,
            recurring_pct=(sw + rental_rev) / total_rev,
            gross_margin=gross_profit / total_rev, operating_margin=ebit / total_rev,
            ebit=ebit, nopat=nopat, fleet_capex=fleet_capex, total_capex=fleet_capex + corp_capex,
            fleet_depreciation=dep, fleet_nbv=nbv, impairment=impair, hazard_writeoffs=hazard_wo,
            guarantee_losses=guar, residual_proceeds=resid_proceeds, delta_nwc=d_nwc, fcf=fcf,
            fcf_margin=fcf / total_rev, invested_capital_open=ic_open, roic=nopat / ic_open,
        ))
    return out


def load_inputs():
    with open(os.path.join(HERE, "scenario_inputs.json")) as fh:
        return json.load(fh)


def expand(series, n=len(YEARS)):
    """Compact inputs: a number, a full list, or {year: value} anchors linearly interpolated."""
    if isinstance(series, (int, float)):
        return [float(series)] * n
    if isinstance(series, list):
        return series
    pts = sorted((int(k), float(v)) for k, v in series.items())
    vals = []
    for yr in YEARS:
        if yr <= pts[0][0]:
            vals.append(pts[0][1]); continue
        if yr >= pts[-1][0]:
            vals.append(pts[-1][1]); continue
        for (a, va), (b, vb) in zip(pts, pts[1:]):
            if a <= yr <= b:
                vals.append(va + (vb - va) * (yr - a) / (b - a)); break
    return vals


SERIES_KEYS = ["dc_growth", "retained_share", "hw_gross_margin", "rental_price_decline",
               "software_growth", "opex_pct_revenue", "impairment_share", "displacement"]


def prepare(s):
    s = copy.deepcopy(s)
    s.setdefault("impairment_share", 0.0)
    s.setdefault("displacement", 1.0)
    for k in SERIES_KEYS:
        s[k] = expand(s[k])
    return s


def scenario(name, inputs=None, **override):
    inputs = inputs or load_inputs()
    s = {**inputs["common"], **inputs["scenarios"][name], **override}
    if "unit_params_override" in override:
        upo = dict(override["unit_params_override"])
        if "price_decline" in upo:            # the scenario-level series drives cohort price decline
            s["rental_price_decline"] = upo.pop("price_decline")
        s["unit_params"] = {**s["unit_params"], **upo}
    return prepare(s)


def value_delta(own, sell, rate, g=0.03):
    dcf = [o["fcf"] - q["fcf"] for o, q in zip(own, sell)]
    explicit = sum(x / (1 + rate) ** (i + 0.5) for i, x in enumerate(dcf))
    terminal = dcf[-1] * (1 + g) / (rate - g) / (1 + rate) ** (len(dcf) - 0.5)
    return explicit, terminal


def compare(s):
    own, sell = run(s), run(s, sell_only=True)
    res = dict(
        cum_fcf_delta_2027_2032=sum(o["fcf"] - q["fcf"] for o, q in zip(own[:6], sell[:6])),
        cum_fcf_delta_2027_2040=sum(o["fcf"] - q["fcf"] for o, q in zip(own, sell)),
        min_cum_fcf_delta=min(_cum([o["fcf"] - q["fcf"] for o, q in zip(own, sell)])),
        first_year_fcf_crossover=next((o["year"] for o, q in zip(own, sell) if o["fcf"] > q["fcf"]), None),
        first_year_cum_fcf_breakeven=next((YEARS[i] for i, v in enumerate(_cum([o["fcf"] - q["fcf"] for o, q in zip(own, sell)])) if v > 0 and i > 0), None),
        rev_2040_own=own[-1]["total_revenue"], rev_2040_sell=sell[-1]["total_revenue"],
        recurring_pct_2040=own[-1]["recurring_pct"], fleet_nbv_2040=own[-1]["fleet_nbv"],
        peak_fleet_nbv=max(o["fleet_nbv"] for o in own),
        roic_2040_own=own[-1]["roic"], roic_2040_sell=sell[-1]["roic"],
        op_margin_2040_own=own[-1]["operating_margin"], op_margin_2040_sell=sell[-1]["operating_margin"],
    )
    for r in (0.09, 0.12):
        e, t = value_delta(own, sell, r)
        res[f"value_delta_explicit_{int(r*100)}pct"] = e
        res[f"value_delta_terminal_{int(r*100)}pct"] = t
        res[f"value_delta_total_{int(r*100)}pct"] = e + t
    return own, sell, res


def _cum(xs):
    out, c = [], 0.0
    for x in xs:
        c += x; out.append(c)
    return out


def write_csv(path, rows):
    with open(path, "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)


def overlays(inputs):
    """Sensitivities of the BASE scenario's value delta to the unit model and the displacement assumption."""
    rows = []
    cases = [
        ("Base (M4c, displacement 75%, defection 10%)", {}),
        ("Base with reported waterfall, no host constraint (M4)", dict(ownership_mix_model="M4")),
        ("Base, fully supply-constrained (displacement 100%)", dict(displacement=1.0)),
        ("Base, licence-gated markets only (displacement 0%)", dict(displacement=0.0)),
        ("Base, no channel defection", dict(defection=0.0)),
        ("Base, favourable unit terms ($8.50, -15%, 10% residual, low frictions)",
         dict(unit_params_override=dict(rate_y1=8.5, price_decline=0.15, residual_pct=0.10, compliance_per_year=500.0, loss_hazard=0.0))),
        ("Base, favourable unit terms + M4", dict(ownership_mix_model="M4",
         unit_params_override=dict(rate_y1=8.5, price_decline=0.15, residual_pct=0.10, compliance_per_year=500.0, loss_hazard=0.0))),
    ]
    cases = [("base",) + c for c in cases] + [
        ("accelerated", "Accelerated as published (M4, reported waterfall)", {}),
        ("accelerated", "Accelerated with host constraint (M4c)", dict(ownership_mix_model="M4c")),
        ("accelerated", "Accelerated, fully supply-constrained (displacement 100%)", dict(displacement=1.0)),
    ]
    for scen, label, ov in cases:
        s = scenario(scen, inputs, **ov)
        if "displacement" in ov:
            s["displacement"] = expand(ov["displacement"])
        _, _, r = compare(s)
        rows.append(dict(scenario=scen, case=label, **{k: r[k] for k in ("value_delta_explicit_9pct", "value_delta_terminal_9pct",
                                                         "value_delta_explicit_12pct", "value_delta_terminal_12pct",
                                                         "cum_fcf_delta_2027_2032", "min_cum_fcf_delta", "fleet_nbv_2040")}))
    return rows


if __name__ == "__main__":
    inputs = load_inputs()
    os.makedirs(DATA, exist_ok=True)
    summary = {}
    for name in inputs["scenarios"]:
        own, sell, res = compare(scenario(name, inputs))
        write_csv(os.path.join(DATA, f"forecast_{name}.csv"), own)
        write_csv(os.path.join(DATA, f"forecast_{name}_sell_only.csv"), sell)
        summary[name] = res
        print(name, {k: (round(v, 3) if isinstance(v, float) else v) for k, v in res.items()})
        for r in (own[0], own[3], own[8], own[-1]):
            print("   ", r["year"], "rev", round(r["total_revenue"]), "rec%", round(r["recurring_pct"], 3), "opm",
                  round(r["operating_margin"], 3), "fcf", round(r["fcf"]), "fleetcapex", round(r["fleet_capex"]),
                  "nbv", round(r["fleet_nbv"]), "roic", round(r["roic"], 3), "gpusM", round(r["retained_gpus_m"], 2))
    ov = overlays(inputs)
    write_csv(os.path.join(DATA, "scenario_value_overlays.csv"), ov)
    for r in ov:
        print("OVERLAY", r["case"][:60], {k: round(v) for k, v in r.items() if k not in ("case", "scenario")})
    json.dump(summary, open(os.path.join(DATA, "scenario_value_summary.json"), "w"), indent=1)
