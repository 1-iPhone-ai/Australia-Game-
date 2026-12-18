"""Generate all report charts (static PNG, light mode) into ../charts.
Palette: validated reference categorical slots in fixed order (dataviz skill references/palette.md)."""
from __future__ import annotations

import json
import os

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.text as _mtext

_orig_text_init = _mtext.Text.__init__


def _text_init(self, *a, **k):  # treat "$" literally everywhere (no mathtext)
    k.setdefault("parse_math", False)
    _orig_text_init(self, *a, **k)


_mtext.Text.__init__ = _text_init
import numpy as np
import pandas as pd

import sensitivity as sens
import scenarios as scn
import unit_economics as ue

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..")
OUT = os.path.join(ROOT, "charts")
DATA = os.path.join(ROOT, "data")
os.makedirs(OUT, exist_ok=True)

S = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"]
TXT, TXT2, GRID, SURF = "#191919", "#666666", "#e6e6e6", "#ffffff"
NEG, NEU, POS = "#dc3c3d", "#efefef", "#1b64be"

plt.rcParams.update({
    "font.family": "DejaVu Sans", "font.size": 9, "axes.edgecolor": "#bdbdbd", "axes.labelcolor": TXT2,
    "xtick.color": TXT2, "ytick.color": TXT2, "axes.spines.top": False, "axes.spines.right": False,
    "axes.grid": True, "grid.color": GRID, "grid.linewidth": 0.6, "axes.axisbelow": True,
    "axes.titlesize": 11, "axes.titleweight": "bold", "axes.titlecolor": TXT, "axes.titlelocation": "left",
    "legend.frameon": False, "figure.dpi": 100, "savefig.dpi": 200, "savefig.bbox": "tight",
    "lines.linewidth": 2.0,
})


def note(fig, text):
    import textwrap
    width = int(fig.get_figwidth() * 19)
    wrapped = "\n".join(textwrap.fill(par, width) if par else "" for par in text.split("\n"))
    fig.text(0.01, -0.02, wrapped, fontsize=7, color=TXT2, ha="left", va="top")


def save(fig, name):
    fig.savefig(os.path.join(OUT, name), facecolor=SURF)
    plt.close(fig)


def money(x, pos=None):
    return f"${x:,.0f}"


# ---------------------------------------------------------------- historical
annual = pd.read_csv(os.path.join(DATA, "nvidia_annual_FY2015_FY2026.csv"))
quarterly = pd.read_csv(os.path.join(DATA, "nvidia_quarterly_FY2025Q1_FY2027Q3.csv"))
fy27_q = quarterly[quarterly.quarter.str.startswith("FY2027")]
fy27_rev = fy27_q.revenue.sum() + 130_000  # 9M actual + Q4 guidance midpoint
fy27_dc = fy27_q.data_center_revenue.sum() + 121_000  # Q4 DC assumed ~93% of guide (estimate)


def chart_revenue_mix():
    fy = list(annual.fiscal_year) + [2027]
    dc = list(annual.data_center_revenue / 1000) + [fy27_dc / 1000]
    tot = list(annual.revenue / 1000) + [fy27_rev / 1000]
    other = [t - d for t, d in zip(tot, dc)]
    fig, ax = plt.subplots(figsize=(7.5, 3.8))
    x = np.arange(len(fy))
    ax.bar(x, dc, color=S[0], width=0.72, label="Data Center")
    ax.bar(x, other, bottom=dc, color=S[1], width=0.72, label="All other (Gaming, ProViz, Auto, OEM)",
           edgecolor=SURF, linewidth=1.0)
    ax.set_xticks(x, [f"FY{str(f)[2:]}" + ("E" if f == 2027 else "") for f in fy])
    ax.yaxis.set_major_formatter(lambda v, p: f"${v:,.0f}B")
    for i in (0, 9, 11, 12):
        ax.text(i, tot[i] + 6, f"{dc[i]/tot[i]*100:.0f}% DC", ha="center", fontsize=7.5, color=TXT)
    ax.set_title("Nvidia revenue by market, FY2015–FY2027E ($B)")
    ax.legend(loc="upper left")
    note(fig, "Source: Nvidia 10-K filings FY2015–FY2026; FY2027E = Q1–Q3 FY2027 actuals (10-Q/8-K) + Q4 guidance midpoint ($130B); "
              "Q4 Data Center split is an estimate. Fiscal years end late January.")
    save(fig, "01_revenue_mix_history.png")


def chart_cash_history():
    fy = annual.fiscal_year
    fig, ax = plt.subplots(figsize=(7.5, 3.6))
    ax.plot(fy, annual.revenue / 1000, color=S[0], marker="o", ms=4)
    ax.plot(fy, annual.free_cash_flow / 1000, color=S[1], marker="o", ms=4)
    ax.plot(fy, annual.capex / 1000, color=S[2], marker="o", ms=4)
    ax.text(2026.15, annual.revenue.iloc[-1] / 1000, "Revenue", va="center", color=TXT)
    ax.text(2026.15, annual.free_cash_flow.iloc[-1] / 1000, "Free cash flow", va="center", color=TXT)
    ax.text(2026.15, annual.capex.iloc[-1] / 1000 + 4, "Capex", va="center", color=TXT)
    ax.set_xlim(2014.6, 2027.8)
    ax.yaxis.set_major_formatter(lambda v, p: f"${v:,.0f}B")
    ax.set_title("An asset-light machine: revenue, free cash flow and capex, FY2015–FY2026")
    note(fig, "Source: Nvidia 10-K filings. FCF = operating cash flow − purchases of PP&E and intangibles. "
              "FY2026 capex was 2.8% of revenue; FCF margin 44.8%.")
    save(fig, "02_cash_history.png")


def chart_balance_sheet_exposure():
    items = [("Supply & capacity purchase commitments", 390.0), ("Maximum guarantee exposure", 118.0),
             ("Data-center leases not yet commenced", 74.0), ("Non-marketable equity investments", 65.5),
             ("Neocloud capacity agreements (rev-share)", 32.0), ("Nvidia's own cloud service agreements", 28.0),
             ("Long-term debt", 32.4), ("Cash & marketable securities", 97.7)]
    items = items[::-1]
    fig, ax = plt.subplots(figsize=(7.5, 3.6))
    cols = [S[0] if "Cash" not in n else S[2] for n, _ in items]
    ax.barh([n for n, _ in items], [v for _, v in items], color=cols, height=0.62)
    for i, (n, v) in enumerate(items):
        ax.text(v + 4, i, f"${v:,.1f}B", va="center", fontsize=8, color=TXT)
    ax.xaxis.set_major_formatter(lambda v, p: f"${v:,.0f}B")
    ax.grid(axis="y", visible=False)
    ax.set_title("Nvidia's balance sheet is already a financier: commitments at 25 Oct 2026")
    note(fig, "Source: Nvidia 10-Q for the quarter ended 25 Oct 2026 (filed 9 Dec 2026) and Q3 FY27 CFO commentary. "
              "Guarantees: $105B SB Energy/OpenAI residual-value guaranty covering data-center, power and transmission assets (not GPUs), "
              "mostly effective from FY2029, with OpenAI obliged to reimburse; plus $9.5B power & systems and $3.5B land/power/shell. "
              "Effective exposure today is ~$13B. Categories overlap partially and are not additive.")
    save(fig, "03_commitments_guarantees.png")


def chart_investments_history():
    q = quarterly
    fig, ax = plt.subplots(figsize=(7.5, 3.2))
    ax.bar(q.quarter.str.replace("FY20", "FY"), q.non_marketable_securities / 1000, color=S[0], width=0.65)
    for i, v in enumerate(q.non_marketable_securities / 1000):
        if i in (0, 4, 7, 10):
            ax.text(i, v + 1.2, f"${v:,.1f}B", ha="center", fontsize=8, color=TXT)
    ax.yaxis.set_major_formatter(lambda v, p: f"${v:,.0f}B")
    ax.set_title("Non-marketable equity stakes in customers & partners, by quarter")
    ax.tick_params(axis="x", labelsize=7.5)
    note(fig, "Source: Nvidia 10-Q/10-K balance sheets (non-marketable equity securities), FY2025 Q1–FY2027 Q3.")
    save(fig, "04_strategic_investments.png")



# ---------------------------------------------------------------- unit economics (v2)
MODEL_NAMES = {"M1": "One-time sale", "M2": "Sale + software", "M3": "Own & operate",
               "M4": "Own + rev-share (reported terms)", "M4c": "Own + rev-share (host must break even)"}
MODEL_COL = {"M1": S[0], "M2": S[1], "M3": S[2], "M4": S[3], "M4c": S[4]}
BASE_NOTE = ("Market-consistent base: $75k Nvidia content at 72% GM ($21k COGS) + $45k non-Nvidia server content; $8.00/GPU-hr "
             "falling 18%/yr; 85% billable; 5-yr life; 5% residual; 12% risk-adjusted discount; compliance $1.5k/yr; 1%/yr loss hazard. "
             "At these inputs an outside buyer paying $120k earns ~13% — i.e. hardware is priced at its rental value.")


def chart_lifetime_cash():
    cum = sens.cumulative_paths()
    fig, ax = plt.subplots(figsize=(7.5, 3.9))
    yrs = list(range(len(cum["M1"])))
    for m in ("M1", "M2", "M3", "M4", "M4c"):
        ax.plot(yrs, [v / 1000 for v in cum[m]], color=MODEL_COL[m], marker="o", ms=4.5, label=MODEL_NAMES[m])
    ax.axhline(0, color="#9c9c9c", lw=0.8)
    ax.legend(loc="lower right", fontsize=7.5)
    ax.set_xticks(yrs, ["Ship"] + [f"Yr {y}" for y in yrs[1:-1]] + ["End-of-life"])
    ax.yaxis.set_major_formatter(lambda v, p: f"${v:,.0f}k")
    ax.set_title("Cumulative Nvidia net cash per Vera Rubin GPU, by business model (undiscounted)")
    end = ", ".join(f"{MODEL_NAMES[m].split(' (')[0] if m not in ('M4','M4c') else m} ${cum[m][-1]/1000:,.0f}k" for m in cum)
    note(fig, f"End-of-life totals: {end}. Undiscounted cash ignores time and risk; NPV comparisons follow. " + BASE_NOTE)
    save(fig, "05_lifetime_cumulative_cash.png")


def chart_npv_cases():
    units = sens.scenario_units()
    cases = ("low", "base", "favourable", "high")
    models = ("M1", "M2", "M3", "M4", "M4c")
    fig, axes = plt.subplots(1, 4, figsize=(8.6, 3.6), sharey=True)
    fig.subplots_adjust(wspace=0.08)
    for ax, case in zip(axes, cases):
        vals = [units[case][m]["npv"] / 1000 for m in models]
        ax.bar(range(5), vals, color=[MODEL_COL[m] for m in models], width=0.72)
        for i, v in enumerate(vals):
            ax.text(i, v + (4 if v >= 0 else -4), f"{v:,.0f}", ha="center", va="bottom" if v >= 0 else "top", fontsize=6.8, color=TXT)
        ax.axhline(units[case]["M1"]["npv"] / 1000, color=S[0], lw=0.8, ls=":")
        ax.axhline(0, color="#9c9c9c", lw=0.8)
        ax.set_xticks(range(5), ["Sale", "+SW", "Own", "M4", "M4c"], fontsize=7.2)
        ax.set_title({"favourable": "Reported-terms\n(favourable)", "base": "Market-consistent\nbase", "low": "Low", "high": "High"}[case], fontsize=9)
        ax.grid(axis="x", visible=False)
    axes[0].yaxis.set_major_formatter(lambda v, p: f"${v:,.0f}k")
    handles = [plt.Rectangle((0, 0), 1, 1, color=MODEL_COL[m]) for m in models]
    fig.legend(handles, [MODEL_NAMES[m] for m in models], ncol=3, loc="upper center", bbox_to_anchor=(0.5, 0.0), fontsize=7.2)
    fig.suptitle("NPV to Nvidia per Vera Rubin GPU, by business model and case ($k)", x=0.01, ha="left", fontweight="bold",
                 fontsize=11, color=TXT, y=1.04)
    note(fig, "\n\n\nDotted line = one-time sale. Low: $6.50, −30%/yr, 65%, 4 yrs, 15% discount, 0% residual, $3k compliance, 3% hazard, 0.15 defection. "
              "Favourable = the reported-terms headline case ($8.50, −15%, 10% residual, 9% discount, low frictions). High: $10, −8%, 95%, 6 yrs, 9%, 15% residual. "
              "Hypothetical; models/sensitivity.py.")
    save(fig, "06_npv_by_model_cases.png")


def chart_waterfall():
    rows = sens.waterfall_table()
    x = [r["market_price"] for r in rows]
    fig, ax = plt.subplots(figsize=(7.5, 3.8))
    ax.stackplot(x, [r["nvidia_M4"] for r in rows], [r["cloud_gross_M4"] for r in rows], colors=[S[0], S[1]],
                 edgecolor=SURF, linewidth=0.8,
                 labels=["Nvidia, reported terms (first $5, then 50% above $8)", "Host cloud gross (pays power, facility, staff)"])
    ax.plot(x, [r["nvidia_M4c"] for r in rows], color=TXT, lw=1.6, ls="--",
            label="Nvidia take if the host must earn its costs + $0.50/hr")
    hh = sens.BASE.hosting_per_hour_billable()
    be = (sens.BASE.tier1 + hh) / (1 - sens.BASE.ops_pct_rev)
    ax.legend(loc="upper left", fontsize=7.8)
    for v in (5, 8):
        ax.axvline(v, color="#9c9c9c", lw=0.8, ls=":")
    ax.axvline(be, color=NEG, lw=0.9)
    ax.text(be - 0.12, 9.6, f"Reported terms: host\nloses money below\n~${be:.2f}/hr", fontsize=7.3, color=NEG, ha="right")
    ax.axvspan(6.15, 12.11, color="#9c9c9c", alpha=0.08, lw=0)
    ax.text(9.2, 0.5, "Reported Rubin reserved quotes $6.15–$12.11", fontsize=7.2, color="white")
    ax.set_xlim(2, 15); ax.set_ylim(0, 15)
    ax.xaxis.set_major_formatter(lambda v, p: f"${v:,.0f}")
    ax.yaxis.set_major_formatter(lambda v, p: f"${v:,.0f}")
    ax.set_xlabel("Market rental price per GPU-hour")
    ax.set_ylabel("Revenue per GPU-hour")
    ax.set_title("The reported revenue-share waterfall: who gets each dollar of a GPU-hour")
    note(fig, "Terms per Bloomberg (17 Dec 2026), preliminary and unconfirmed by Nvidia; split above $8 undisclosed (50/50 assumed). "
              f"Host hosting cost ≈ ${sens.BASE.hosting_per_hour_billable():.2f} per billable hour (1.9 kW, PUE 1.2, $0.09/kWh, $170/kW-month colocation) plus 10% of revenue for sales/ops. "
              "Between $5 and ~$6.40 the reported waterfall leaves the host losing money (~$6.96 with a $0.50/hr minimum margin), so either Nvidia's senior $5 bends or hosts leave. Quote range: GetDeploying via enzu.com (26 Nov 2026).")
    save(fig, "07_revenue_share_waterfall.png")


def chart_value_split():
    """Who captures lifetime GPU-hour revenue (nominal), sale vs own + revenue share, market-consistent base."""
    p = sens.BASE
    hours = ue.billable_hours(p)
    total = sum(pr * hours for pr in ue.price_path(p))
    hosting = p.hosting_per_year() * p.life_years
    ops = p.ops_pct_rev * total
    nv_take = sum(ue.nvidia_take_per_hour("M4", p, pr) * hours for pr in ue.price_path(p))
    sale = {"Nvidia": p.sale_price, "Other hardware suppliers": p.third_party_capex, "Power, facility & ops": hosting + ops,
            "Cloud operator margin": total - p.sale_price - p.third_party_capex - hosting - ops}
    own = {"Nvidia": nv_take - p.third_party_capex, "Other hardware suppliers": p.third_party_capex,
           "Power, facility & ops": hosting + ops, "Cloud operator margin": total - nv_take - hosting - ops}
    fig, ax = plt.subplots(figsize=(7.5, 3.0))
    keys = list(sale.keys())
    for row, (label, d) in enumerate((("Own + revenue share", own), ("One-time sale", sale))):
        left = 0
        for i, k in enumerate(keys):
            v = d[k] / 1000
            if v > 0:
                ax.barh(row, v, left=left, color=S[i], height=0.55, edgecolor=SURF, linewidth=1.5)
            if v > 12:
                ax.text(left + v / 2, row, f"${v:,.0f}k\n{d[k]/total*100:.0f}%", ha="center", va="center", fontsize=7.5,
                        color="white" if i == 0 else TXT)
            elif k == "Cloud operator margin":
                ax.text(left + max(v, 0) + 2, row, f"cloud margin {'−' if v < 0 else ''}${abs(v):,.1f}k", ha="left", va="center", fontsize=7.5, color=TXT)
            left += max(v, 0)
    ax.set_yticks([0, 1], ["Own + revenue\nshare (M4)", "One-time\nsale (M1)"])
    ax.set_xlim(0, total / 1000 * 1.25)
    ax.xaxis.set_major_formatter(lambda v, p: f"${v:,.0f}k")
    ax.grid(axis="y", visible=False)
    handles = [plt.Rectangle((0, 0), 1, 1, color=S[i]) for i in range(4)]
    ax.legend(handles, keys, ncol=4, loc="upper center", bbox_to_anchor=(0.5, -0.18), fontsize=7.5)
    ax.set_title(f"Who captures the ~${total/1000:,.0f}k of lifetime rental revenue from one Rubin GPU (nominal)")
    note(fig, "\n\nMarket-consistent base. Nvidia's bar is net of the non-Nvidia server content it must buy when it owns. Nvidia's own manufacturing cost "
              "($21k) sits inside its bar in both models; maintenance, compliance and losses (owner costs) are not shown. "
              "Under the reported waterfall the host cloud's lifetime margin is negative at this price path.")
    save(fig, "08_value_capture_split.png")


def chart_tornado():
    rows = sens.tornado("M4")
    base = rows[0]["base"] / 1000
    fig, ax = plt.subplots(figsize=(7.5, 4.6))
    rows = rows[::-1]
    for i, r in enumerate(rows):
        lo, hi = r["unfavourable"] / 1000, r["favourable"] / 1000
        ax.barh(i, lo - base, left=base, color=NEG, height=0.6)
        ax.barh(i, hi - base, left=base, color=POS, height=0.6)
        ax.text(min(lo, hi) - 1.5, i, f"{min(lo,hi):,.0f}", ha="right", va="center", fontsize=7, color=TXT2)
        ax.text(max(lo, hi) + 1.5, i, f"{max(lo,hi):,.0f}", ha="left", va="center", fontsize=7, color=TXT2)
    ax.set_yticks(range(len(rows)), [r["label"] for r in rows], fontsize=7.6)
    ax.axvline(base, color=TXT, lw=0.9)
    ax.text(base + 1, len(rows) - 0.4, f"Base {base:+,.1f}k (≈ break-even)", fontsize=7.5, color=TXT)
    lo_all = min(min(r["unfavourable"], r["favourable"]) for r in rows) / 1000
    ax.set_xlim(lo_all - 14, None)
    ax.xaxis.set_major_formatter(lambda v, p: f"${v:,.0f}k")
    ax.grid(axis="y", visible=False)
    ax.set_title("What decides it: incremental NPV of owning (reported waterfall) vs selling one Rubin GPU ($k)")
    note(fig, "Each bar flexes one input between the two values in its label (unfavourable / favourable to ownership), all others at the market-consistent base. "
              "Red = towards selling; blue = towards owning. Numbers are the resulting incremental NPV ($k).")
    save(fig, "09_tornado_own_vs_sell.png")


def chart_heatmap():
    from matplotlib.colors import LinearSegmentedColormap, TwoSlopeNorm
    cmap = LinearSegmentedColormap.from_list("div", [NEG, "#f3b3b3", NEU, "#9dc8f7", POS])
    fig, axes = plt.subplots(1, 2, figsize=(8.6, 3.7), sharey=True)
    fig.subplots_adjust(wspace=0.06)
    grids = [sens.grid(base=sens.BASE), sens.grid(base=sens.FAV)]
    lim = max(np.abs(np.array(g[2])).max() for g in grids) / 1000
    for ax, (utils, decl, g), title in zip(axes, grids, ("Market-consistent base ($8.00 start, 12%)", "Reported-terms favourable ($8.50 start, 9%)")):
        arr = np.array(g) / 1000
        im = ax.imshow(arr, cmap=cmap, norm=TwoSlopeNorm(0, -lim, lim), aspect="auto")
        for i in range(len(utils)):
            for j in range(len(decl)):
                v = arr[i, j]
                ax.text(j, i, f"{v:+,.0f}", ha="center", va="center", fontsize=7, color="white" if abs(v) > lim * 0.6 else TXT)
        ax.set_xticks(range(len(decl)), [f"{d*100:.0f}%" for d in decl], fontsize=7.5)
        ax.set_yticks(range(len(utils)), [f"{u*100:.0f}%" for u in utils])
        ax.set_xlabel("Annual GPU-hour price decline")
        ax.set_title(title, fontsize=9)
        ax.grid(False)
    axes[0].set_ylabel("Billable utilization")
    fig.suptitle("Own (reported waterfall) minus sell: incremental NPV per Rubin GPU ($k)", x=0.01, ha="left", fontweight="bold", fontsize=11, color=TXT, y=1.02)
    note(fig, "Blue: owning beats selling; red: selling wins. All other inputs at each panel's case. The favourable panel is what market commentary implicitly assumes; "
              "the base panel prices the hardware at its rental value and discounts the rents for their risk.")
    save(fig, "10_heatmap_util_x_decline.png")


def chart_monte_carlo():
    mc, res = sens.monte_carlo(model="M4", correlated=True)
    vals = [v / 1000 for v in res]
    fig, ax = plt.subplots(figsize=(7.5, 3.5))
    bins = np.linspace(-120, 100, 56)
    n, b, patches = ax.hist(np.clip(vals, -120, 100), bins=bins, color=POS, edgecolor=SURF, linewidth=0.8)
    for patch, left in zip(patches, b[:-1]):
        if left < 0:
            patch.set_facecolor(NEG)
    ax.axvline(0, color=TXT, lw=0.9)
    others = json.load(open(os.path.join(DATA, "unit_economics_results.json")))["monte_carlo"]
    ax.text(28, max(n) * 0.95, f"Owning beats selling in {mc['p_ownership_beats_sale']*100:.0f}% of draws", fontsize=8.5, color=TXT)
    ax.text(28, max(n) * 0.84, f"Median {mc['p50']/1000:+,.0f}k · P5 {mc['p5']/1000:+,.0f}k · P95 {mc['p95']/1000:+,.0f}k", fontsize=8, color=TXT2)
    ax.text(28, max(n) * 0.70, "Share of draws where owning wins:\n"
            f"  independent inputs {others['M4_indep_9-15']['p_ownership_beats_sale']*100:.0f}%\n"
            f"  lower discount 7–12% {others['M4_corr_7-12']['p_ownership_beats_sale']*100:.0f}%\n"
            f"  host must break even (M4c) {others['M4c_corr_9-15']['p_ownership_beats_sale']*100:.0f}%\n"
            f"  own & operate (M3) {others['M3_corr_9-15']['p_ownership_beats_sale']*100:.0f}%", fontsize=7.5, color=TXT2, va="top")
    ax.xaxis.set_major_formatter(lambda v, p: f"${v:,.0f}k")
    ax.set_ylabel("Draws")
    ax.set_title("Monte Carlo (20,000 draws): incremental NPV of owning vs selling a Rubin GPU")
    note(fig, "Reported waterfall (M4). Triangular marginals: price $5.5–11 (mode 8), decline 5–40% (18%), utilization 55–97% (85%), residual 0–15% (5%), "
              "discount 9–15% (12%), life 4–6 yrs, sale price $60–100k, non-Nvidia content $34–50k, compliance $0.5–5k, hazard 0–5%. "
              "Gaussian copula: price–utilization +0.5, price–decline −0.4, utilization–residual +0.3. Values clipped to the axis range for display.")
    save(fig, "11_monte_carlo.png")


def chart_financing():
    rows = sens.funding_cost_comparison()
    fig, ax = plt.subplots(figsize=(7.5, 2.9))
    names = [r["owner"] for r in rows][::-1]
    vals = [r["npv_per_gpu"] / 1000 for r in rows][::-1]
    ax.barh(names, vals, color=[S[1] if n.startswith("Nvidia:") else S[0] for n in names], height=0.6)
    for i, v in enumerate(vals):
        ax.text(v + (0.4 if v >= 0 else -0.4), i, f"${v:,.1f}k", va="center", ha="left" if v >= 0 else "right", fontsize=8, color=TXT)
    ax.axvline(0, color="#9c9c9c", lw=0.8)
    ax.set_xlim(min(vals) - 4, max(vals) + 4)
    ax.xaxis.set_major_formatter(lambda v, p: f"${v:,.0f}k")
    ax.grid(axis="y", visible=False)
    ax.tick_params(axis="y", labelsize=7.8)
    ax.set_title("Funding cost is the real ownership edge: NPV of owning one Rubin GPU at $120k")
    note(fig, "Blue bars: identical owner economics — buy at $120k all-in, rent at market, pay hosting, ops, maintenance, $1.5k/yr compliance, 1%/yr loss hazard — "
              "discounted at each owner's cost of capital (Nvidia AA-range debt; CoreWeave DDTL 4.5 ~7.4%; unsecured neocloud bonds 14–18% in late 2026). "
              "Orange: Nvidia's gain from owning instead of selling at the same 8.5%. It equals the cheaply funded buyer's NPV exactly: Nvidia's $21k "
              "manufacturing cost is not an advantage, because owning forgoes the $54k margin on the sale. The edge is the cost of capital (~$9k vs a 13% owner).")
    save(fig, "12_financing_arbitrage.png")


def chart_discount_curve():
    rows = sens.discount_curve()
    fig, ax = plt.subplots(figsize=(7.5, 3.4))
    r = [x["rate"] * 100 for x in rows]
    for m, c in (("M4", S[3]), ("M4c", S[4]), ("M3", S[2])):
        ax.plot(r, [x[f"{m}_favourable"] / 1000 for x in rows], color=c, ls="--", lw=1.5)
        ax.plot(r, [x[f"{m}_base"] / 1000 for x in rows], color=c, marker="o", ms=4, label=MODEL_NAMES[m])
    ax.axhline(0, color="#9c9c9c", lw=0.8)
    ax.legend(loc="upper right", fontsize=7.5)
    ax.xaxis.set_major_formatter(lambda v, p: f"{v:.0f}%")
    ax.yaxis.set_major_formatter(lambda v, p: f"${v:,.0f}k")
    ax.set_xlabel("Discount rate applied to ownership cash flows")
    ax.set_title("The verdict hinges on the discount rate: incremental NPV of owning vs selling")
    note(fig, "Solid = market-consistent base inputs; dashed = reported-terms favourable inputs. The sale is cash at shipment, so the discount rate only "
              "touches ownership. Treating five years of GPU rents like AA-rated cash (~9%) manufactures most of the headline advantage.")
    save(fig, "19_discount_rate_curve.png")


def chart_stress():
    rows = sens.stress_table()[:13]
    fig, ax = plt.subplots(figsize=(7.6, 4.6))
    names = [r["case"] for r in rows][::-1]
    import textwrap
    names = ["\n".join(textwrap.wrap(n, 46)) for n in names]
    y = np.arange(len(rows))
    m4 = [r["M4"] / 1000 for r in rows][::-1]
    m4c = [r["M4c"] / 1000 for r in rows][::-1]
    ax.barh(y + 0.19, m4, height=0.36, color=S[3], label=MODEL_NAMES["M4"])
    ax.barh(y - 0.19, m4c, height=0.36, color=S[4], label=MODEL_NAMES["M4c"])
    for i, (a, b) in enumerate(zip(m4, m4c)):
        ax.text(a + (1 if a >= 0 else -1), i + 0.19, f"{a:+,.0f}", va="center", ha="left" if a >= 0 else "right", fontsize=6.5, color=TXT2)
        ax.text(b + (1 if b >= 0 else -1), i - 0.19, f"{b:+,.0f}", va="center", ha="left" if b >= 0 else "right", fontsize=6.5, color=TXT2)
    ax.axvline(0, color=TXT, lw=0.8)
    ax.set_yticks(y, names, fontsize=6.8)
    ax.set_xlim(min(m4c) - 12, max(m4) + 12)
    ax.xaxis.set_major_formatter(lambda v, p: f"${v:,.0f}k")
    ax.grid(axis="y", visible=False)
    ax.legend(loc="upper center", bbox_to_anchor=(0.45, -0.07), ncol=2, fontsize=7.5)
    ax.set_title("Stress tests: incremental NPV of owning vs selling one Rubin GPU ($k)")
    note(fig, "One stress at a time from the market-consistent base (top row), except the combined rows. Stresses come from the economic and strategic red-team reviews "
              "(work/redteam-econ.md, work/redteam-strategic.md). Only the '$5 per die' reading and the favourable headline case show a clear ownership gain, and the "
              "per-die gain disappears once the host must break even.")
    save(fig, "20_stress_cases.png")


def chart_host_cloud():
    units = sens.scenario_units()
    cases = ("low", "base", "favourable", "high")
    fig, ax = plt.subplots(figsize=(7.5, 3.0))
    x = np.arange(4)
    a = [units[c]["cloud_view_M4"]["npv"] / 1000 for c in cases]
    b = [units[c]["cloud_view_M4c"]["npv"] / 1000 for c in cases]
    ax.bar(x - 0.18, a, width=0.34, color=S[3], label="Reported waterfall (M4)")
    ax.bar(x + 0.18, b, width=0.34, color=S[4], label="Host guaranteed costs + $0.50/hr (M4c)")
    for i in range(4):
        for xx, v in ((x[i] - 0.18, a[i]), (x[i] + 0.18, b[i])):
            ax.text(xx, v + (1 if v >= 0 else -1), f"{v:+,.1f}", ha="center", va="bottom" if v >= 0 else "top", fontsize=7.5, color=TXT)
    ax.axhline(0, color="#9c9c9c", lw=0.8)
    ax.set_xticks(x, ["Low", "Market-consistent\nbase", "Reported-terms\nfavourable", "High"])
    ax.yaxis.set_major_formatter(lambda v, p: f"${v:,.0f}k")
    ax.legend(loc="upper left", fontsize=7.5)
    ax.grid(axis="x", visible=False)
    ax.set_title("The host cloud's side of the deal: NPV per Rubin GPU hosted, at 13% ($k)")
    note(fig, "\nHost revenue = market price less Nvidia's take; host pays power, colocation and 10% sales/ops; no capital outlay. Under the reported terms the host "
              "earns well early and loses money once prices fall below ~$6.40, so the arrangement is only stable if terms flex (M4c) or prices hold up.")
    save(fig, "21_host_cloud_economics.png")


# ---------------------------------------------------------------- scenarios
def load_fc(name, sell=False):
    return pd.read_csv(os.path.join(DATA, f"forecast_{name}{'_sell_only' if sell else ''}.csv"))


SC = ["conservative", "base", "accelerated", "overreach_stress"]
SC_LABEL = {"conservative": "Conservative", "base": "Base", "accelerated": "Accelerated (conditional)", "overreach_stress": "Overreach stress"}
SC_COL = {"conservative": S[0], "base": S[1], "accelerated": S[2], "overreach_stress": S[7]}


def chart_scenario_revenue():
    fig, axes = plt.subplots(1, 4, figsize=(9.0, 3.2))
    fig.subplots_adjust(wspace=0.45)
    for ax, name in zip(axes, SC):
        own, sell = load_fc(name), load_fc(name, True)
        ax.plot(own.year, own.total_revenue / 1000, color=SC_COL[name], label="With ownership")
        ax.plot(sell.year, sell.total_revenue / 1000, color="#9c9c9c", ls="--", lw=1.5, label="Sell-only")
        ax.set_xlim(2026.5, 2040.5)
        ax.set_title(SC_LABEL[name], fontsize=8.5)
        ax.yaxis.set_major_formatter(lambda v, p: f"${v:,.1f}T")
        ax.set_xticks([2027, 2033, 2040])
        ax.tick_params(labelsize=7.5)
    axes[0].legend(loc="upper left", fontsize=6.8)
    fig.suptitle("Total revenue by scenario, calendar 2027–2040 ($T)", x=0.01, ha="left", fontweight="bold", fontsize=11, color=TXT, y=1.04)
    note(fig, "Hypothetical scenarios (models/scenarios.py, scenario_inputs.json). Calendar year ≈ Nvidia fiscal year − 1. Each panel has its own scale. "
              "Dashed = same scenario with nothing retained; units that only ownership could reach (non-displaced share) are then not served.")
    save(fig, "13_scenario_revenue.png")


def chart_scenario_recurring():
    fig, ax = plt.subplots(figsize=(7.5, 3.4))
    for name in SC:
        d = load_fc(name)
        ax.plot(d.year, d.recurring_pct * 100, color=SC_COL[name])
        ax.text(2040.3, d.recurring_pct.iloc[-1] * 100, f"{SC_LABEL[name]} {d.recurring_pct.iloc[-1]*100:.0f}%", va="center", fontsize=7.5, color=TXT)
    ax.set_xlim(2026.5, 2045.5)
    ax.set_xticks([2027, 2030, 2033, 2036, 2040])
    ax.yaxis.set_major_formatter(lambda v, p: f"{v:.0f}%")
    ax.set_title("Recurring revenue (rental/revenue-share + software & services) as % of total")
    note(fig, "Hypothetical. Today's disclosed recurring base is small: last official software/services run-rate ~$1.5B (Nov 2024, guided >$2B exit FY25); "
              "RPO on >1-yr contracts $3.9B at 25 Oct 2026. The accelerated path requires ownership to spread beyond export-controlled markets.")
    save(fig, "14_scenario_recurring_pct.png")


def chart_scenario_fcf():
    fig, axes = plt.subplots(1, 4, figsize=(9.0, 3.2))
    fig.subplots_adjust(wspace=0.5)
    for ax, name in zip(axes, SC):
        own, sell = load_fc(name), load_fc(name, True)
        ax.plot(own.year, own.fcf, color=SC_COL[name], label="With ownership")
        ax.plot(sell.year, sell.fcf, color="#9c9c9c", ls="--", lw=1.5, label="Sell-only")
        cross = next((y for y, a, b in zip(own.year, own.fcf, sell.fcf) if a > b), None)
        if cross:
            ax.axvline(cross, color=TXT2, lw=0.7, ls=":")
            ax.text(cross - 0.3, ax.get_ylim()[0] + (ax.get_ylim()[1] - ax.get_ylim()[0]) * 0.82, f"crossover\n{cross}", fontsize=6.8, color=TXT2, ha="right")
        ax.set_title(SC_LABEL[name], fontsize=8.5)
        ax.yaxis.set_major_formatter(lambda v, p: f"${v:,.0f}B")
        ax.set_xticks([2027, 2033, 2040])
        ax.tick_params(labelsize=7.5)
    axes[0].legend(loc="lower right", fontsize=6.8)
    fig.suptitle("Free cash flow: with ownership (solid) vs sell-only (dashed), $B", x=0.01, ha="left", fontweight="bold", fontsize=11, color=TXT, y=1.04)
    note(fig, "Hypothetical. Ownership depresses FCF while the owned fleet grows (capex up front, rents later) — the lessor's J-curve. Conservative includes a 2029 "
              "digestion shock (25% fleet impairment, $20B guarantee losses, both scenarios); overreach includes a 30% fleet impairment in 2030.")
    save(fig, "15_scenario_fcf_jcurve.png")


def chart_scenario_roic_nbv():
    fig, axes = plt.subplots(1, 2, figsize=(8.6, 3.3))
    fig.subplots_adjust(wspace=0.6)
    for name in SC:
        d = load_fc(name)
        axes[0].plot(d.year, d.roic * 100, color=SC_COL[name])
        axes[0].text(2040.3, d.roic.iloc[-1] * 100 + {"accelerated": 12, "overreach_stress": -12}.get(name, 0), SC_LABEL[name].split(" (")[0], fontsize=7, va="center", color=TXT)
        axes[1].plot(d.year, d.fleet_nbv, color=SC_COL[name])
        axes[1].text(2040.3, d.fleet_nbv.iloc[-1], SC_LABEL[name].split(" (")[0], fontsize=7, va="center", color=TXT)
    s = load_fc("base", True)
    axes[0].plot(s.year, s.roic * 100, color="#9c9c9c", ls="--", lw=1.3)
    axes[0].text(2027.2, s.roic.iloc[0] * 100 + 25, "Base, sell-only", fontsize=7, color=TXT2)
    axes[0].set_title("ROIC (NOPAT / opening operating IC)", fontsize=9.5)
    axes[0].yaxis.set_major_formatter(lambda v, p: f"{v:.0f}%")
    axes[1].set_title("Owned-fleet net book value ($B)", fontsize=9.5)
    axes[1].set_yscale("log")
    axes[1].yaxis.set_major_formatter(lambda v, p: f"${v:,.0f}B")
    for ax in axes:
        ax.set_xlim(2026.5, 2045); ax.set_xticks([2027, 2033, 2040])
    note(fig, "Hypothetical. ROIC levels are inflated by Nvidia's small operating capital base (~$26B corporate IC, excluding cash, ~$114B of equity investments "
              "and off-balance-sheet guarantees); the trend, not the level, is the signal: every owned fleet dilutes it. Fleet NBV on a log scale.")
    save(fig, "16_scenario_roic_fleet.png")


def chart_scenario_value():
    res = json.load(open(os.path.join(DATA, "scenario_value_summary.json")))
    fig, axes = plt.subplots(1, 2, figsize=(8.6, 3.2), gridspec_kw=dict(width_ratios=[1, 1]))
    fig.subplots_adjust(wspace=0.35)
    x = np.arange(len(SC))
    for ax, r in zip(axes, (12, 9)):
        a = [res[n][f"value_delta_explicit_{r}pct"] for n in SC]
        b = [res[n][f"value_delta_terminal_{r}pct"] for n in SC]
        ax.bar(x - 0.19, a, width=0.36, color=S[0], label="PV of 2027–2040 FCF change")
        ax.bar(x + 0.19, b, width=0.36, color=S[1], label="PV of terminal value change (g = 3%)")
        ax.set_yscale("symlog", linthresh=100)
        for i in range(len(SC)):
            for xx, v in ((x[i] - 0.19, a[i]), (x[i] + 0.19, b[i])):
                if v < -300:
                    ax.text(xx, v * 0.35, f"{v:+,.0f}", ha="center", va="center", fontsize=6.3, color="white", rotation=90)
                else:
                    ax.text(xx, v * (1.25 if abs(v) > 100 else 1) + (0 if abs(v) > 100 else (15 if v >= 0 else -15)), f"{v:+,.0f}",
                            ha="center", va="bottom" if v >= 0 else "top", fontsize=6.5, color=TXT)
        ax.axhline(0, color="#9c9c9c", lw=0.8)
        ax.set_xticks(x, ["Cons.", "Base", "Accel.", "Overreach"], fontsize=8)
        ax.set_title(f"Discounted at {r}%", fontsize=9.5)
        ax.grid(axis="x", visible=False)
        ax.yaxis.set_major_formatter(lambda v, p: f"${v:,.0f}B")
        ax.tick_params(axis="y", labelsize=7)
    axes[0].legend(loc="lower left", fontsize=6.8)
    fig.suptitle("Value added (destroyed) by ownership vs sell-only, $B present value", x=0.01, ha="left", fontweight="bold", fontsize=11, color=TXT, y=1.04)
    note(fig, "Hypothetical DCF deltas, not a valuation of Nvidia; symmetric-log scale. Only the accelerated path — which assumes ownership spreads beyond export-controlled "
              "markets, reported-term economics hold and half the retained units reach otherwise-unserved demand — adds value within 2027–2040.")
    save(fig, "17_scenario_value_delta.png")


def chart_overlays():
    rows = [r for r in pd.read_csv(os.path.join(DATA, "scenario_value_overlays.csv")).itertuples() if r.scenario == "base"]
    fig, ax = plt.subplots(figsize=(7.6, 3.4))
    import textwrap
    names = ["\n".join(textwrap.wrap(r.case, 50)) for r in rows][::-1]
    tot = [(r.value_delta_explicit_12pct + r.value_delta_terminal_12pct) for r in rows][::-1]
    exp = [r.value_delta_explicit_12pct for r in rows][::-1]
    y = np.arange(len(rows))
    ax.barh(y + 0.19, exp, height=0.36, color=S[0], label="2027–2040 only")
    ax.barh(y - 0.19, tot, height=0.36, color=S[1], label="Including terminal value")
    for i, (a, b) in enumerate(zip(exp, tot)):
        ax.text(a + (8 if a >= 0 else -8), i + 0.19, f"{a:+,.0f}", va="center", ha="left" if a >= 0 else "right", fontsize=6.8, color=TXT2)
        ax.text(b + (8 if b >= 0 else -8), i - 0.19, f"{b:+,.0f}", va="center", ha="left" if b >= 0 else "right", fontsize=6.8, color=TXT2)
    ax.axvline(0, color=TXT, lw=0.8)
    ax.set_yticks(y, names, fontsize=6.8)
    ax.set_xlim(min(min(exp), min(tot)) - 80, max(max(exp), max(tot)) + 80)
    ax.xaxis.set_major_formatter(lambda v, p: f"${v:,.0f}B")
    ax.grid(axis="y", visible=False)
    ax.legend(loc="upper center", bbox_to_anchor=(0.4, -0.1), ncol=2, fontsize=7.5)
    ax.set_title("Base scenario: what flips the company-level answer (PV at 12%, $B)")
    note(fig, "\n\nDisplacement = share of retained units that Nvidia could otherwise have sold (supply-constrained). At 0% ownership only reaches buyers who cannot "
              "legally buy — the regulatory case — and it then adds value; at 75–100% it mostly replaces sales and subtracts value.")
    save(fig, "22_base_value_drivers.png")


def chart_analogs():
    # pre-tax return on owned assets; analog ranges from ws-longterm (rounded filings)
    p = sens.BASE
    rows_ = [r for r in ue.flows("M4", p) if r.get("mid")]
    A = p.all_in()
    nbv, rets = A, []
    dep = (A - p.residual_value()) / p.life_years
    for r in rows_:
        rets.append((r["cf_op"] - dep) / ((nbv + nbv - dep) / 2)); nbv -= dep
    opp = sum(rets) / len(rets) * 100
    cash = ue.avg_roic("M4", p) / (1 - p.tax_rate) * 100
    rows = [("Captive finance (Caterpillar Financial)", 2.0, 3.0), ("Aircraft lessor (AerCap)", 3.0, 5.0),
            ("Tower REIT (AMT)", 5.0, 8.0), ("AWS (owned infra, rented)", 20.0, 30.0),
            ("Nvidia fleet, on market value of the GPU", opp * 0.8, opp * 1.2),
            ("Nvidia fleet, on its cash cost (flattering)", cash * 0.8, cash * 1.2)]
    fig, ax = plt.subplots(figsize=(7.5, 3.0))
    for i, (n, lo, hi) in enumerate(rows):
        c = S[1] if "Nvidia" in n else "#9dc8f7"
        ax.barh(i, hi - lo, left=lo, color=c, height=0.55)
        ax.text(hi + 1, i, f"{lo:.0f}–{hi:.0f}%", va="center", fontsize=8, color=TXT)
    ax.set_yticks(range(len(rows)), [r[0] for r in rows], fontsize=8)
    ax.xaxis.set_major_formatter(lambda v, p: f"{v:.0f}%")
    ax.axvline(0, color="#9c9c9c", lw=0.8)
    ax.grid(axis="y", visible=False)
    ax.set_title("Return on owned assets: Nvidia's modeled fleet vs ownership-model analogs (pre-tax)")
    note(fig, "Analog ranges from ws-longterm.md §3/§5 (company filings, rounded). Nvidia = modeled average pre-tax return on net book value under the reported "
              "waterfall at market-consistent inputs, ±20%. Measured on its $66k cash outlay the fleet looks like AWS; measured on what the GPU could have been sold "
              "for, it earns roughly a lessor's return.")
    save(fig, "18_analog_returns.png")


if __name__ == "__main__":
    for f in (chart_revenue_mix, chart_cash_history, chart_balance_sheet_exposure, chart_investments_history,
              chart_lifetime_cash, chart_npv_cases, chart_waterfall, chart_value_split, chart_tornado, chart_heatmap,
              chart_monte_carlo, chart_financing, chart_scenario_revenue, chart_scenario_recurring, chart_scenario_fcf,
              chart_scenario_roic_nbv, chart_scenario_value, chart_analogs, chart_discount_curve, chart_stress,
              chart_host_cloud, chart_overlays):
        f()
        print("ok", f.__name__)
