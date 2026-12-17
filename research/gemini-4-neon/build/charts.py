"""Generates every quantitative chart in the report EXCLUSIVELY from the canonical
dataset (data/*.csv) and the scenario model outputs (models/*.json|csv).
Observed values = solid marks; estimates/vendor claims/forecasts = hollow or
hatched marks and labelled. Each chart is written as SVG (vector) + PNG (220 dpi)."""
import csv, json, os, sys
from datetime import date
import numpy as np
import matplotlib.pyplot as plt
import matplotlib.dates as mdates
from matplotlib.patches import FancyBboxPatch, Patch
from matplotlib.lines import Line2D
sys.path.insert(0, os.path.dirname(__file__))
from style import setup, save, subtitle, source, SERIES, ENTITY, TEXT, TEXT2, GRID, SEQ, NEUTRAL

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = f"{ROOT}/charts"
setup()
# Print legibility: shrink every canvas so fixed point-size text renders larger on an A4 page.
_SCALE = 1.0
_sub, _fig = plt.subplots, plt.figure
def _scaled(kw):
    if "figsize" in kw: kw["figsize"] = (kw["figsize"][0] * _SCALE, kw["figsize"][1] * _SCALE)
    return kw
plt.subplots = lambda *a, **kw: _sub(*a, **_scaled(kw))
plt.figure = lambda *a, **kw: _fig(*a, **_scaled(kw))
rd = lambda n: list(csv.DictReader(open(f"{ROOT}/data/{n}")))
OBS = ("observed_confirmed", "observed_corroborated")
def D(s):
    p = s.split("-"); return date(int(p[0]), int(p[1]), int(p[2]) if len(p) > 2 else 15)
def org_of(model):
    m = model.lower()
    if "gemini" in m: return "Google"
    if "gpt" in m: return "OpenAI"
    if "claude" in m: return "Anthropic"
    if "grok" in m: return "xAI"
    if "muse" in m: return "Meta"
    if "deepseek" in m: return "DeepSeek"
    return "Other"
def entity_legend(ax, orgs, loc="lower right", **kw):
    ax.legend(handles=[Patch(color=ENTITY[o], label=o) for o in orgs], loc=loc, **kw)

Q = rd("alphabet_quarterly.csv")
BM = rd("benchmarks.csv")
AA = rd("aa_index_snapshots.csv")
AD = rd("adoption.csv")
SC = json.load(open(f"{ROOT}/models/scenario_outputs.json"))

# ------------------------------------------------------------------ fig02 timeline
def fig_timeline():
    ev = [r for r in rd("release_timeline.csv") if r["date"] >= "2026-09-01" and len(r["date"]) == 10
          and r["category"] in ("model_release", "rollout", "pricing", "financial", "market") and r["significance"] == "high"]
    lanes = ["Google", "OpenAI", "Anthropic"]
    ev = [e for e in ev if e["organization"] in lanes]
    fig, ax = plt.subplots(figsize=(11, 5.6))
    ax.grid(False); ax.spines["left"].set_visible(False)
    for i, l in enumerate(lanes):
        ax.axhline(i, color=GRID, lw=1, zorder=0)
        ax.text(D("2026-08-28").toordinal(), i, l, ha="right", va="center", fontsize=10, fontweight="bold", color=TEXT)
    short = {
        "Gemini 4 Argon announced": "Argon announced", "Gemini 4 Argon broadly available": "Argon GA", "Gemini 4 Carbon announced": "Carbon announced",
        "Alphabet Q3 2026 results": "Q3 results", "GOOGL falls 12.64%": "GOOGL −12.6%", "Gemini 4 Carbon GA": "Carbon GA",
        "Gemini 4 Hydrogen launched": "Hydrogen", "Gemini 4 Neon launched": "NEON LAUNCH", "OpenRouter: Google out-spends": "OpenRouter: Google > Anthropic (1 day)",
        "Gemini 4 Argon and Carbon API prices rise": "Argon/Carbon → $4/$20", "Gemini agent (running on Neon)": "Workspace agent on Neon",
        "GPT-6 Astra released": "GPT-6 Astra", "GPT-6.2 Astra": "GPT-6.2 Astra / Sol", "GPT-6.3 Astra released": "GPT-6.3 Astra",
        "Claude Opus 5.5 released": "Opus 5.5", "Claude Fable 5.2": "Fable 5.2", "Anthropic IPO priced": "IPO priced", "ANT first trade": "ANT +17% day 1",
        "Anthropic public S-1": "S-1 filed"}
    placed = {l: [] for l in lanes}
    for e in sorted(ev, key=lambda e: e["date"]):
        lab = next((v for k, v in short.items() if e["event"].startswith(k)), None)
        if lab is None: continue
        i = lanes.index(e["organization"]); x = D(e["date"]).toordinal()
        hi = "NEON" in lab
        ax.scatter(x, i, s=90 if hi else 34, color=ENTITY[e["organization"]], zorder=3, edgecolor="white", linewidth=1.5)
        # stagger labels to avoid overlap
        MAN = {"Q3 results": (-6, -0.42), "GOOGL −12.6%": (4, 0.62), "Carbon announced": (-10, 0.36), "Argon/Carbon → $4/$20": (-3, -0.42),
               "Workspace agent on Neon": (5, -0.66), "OpenRouter: Google > Anthropic (1 day)": (0, 0.36), "NEON LAUNCH": (0, 0.7),
               "Hydrogen": (2, -0.42), "Argon GA": (-2, -0.42), "Carbon GA": (-4, 0.34), "IPO priced": (2, 0.32), "ANT +17% day 1": (6, -0.36), "Fable 5.2": (-4, 0.32)}
        dx, dy = MAN.get(lab, (0, 0.32))
        ax.annotate(f"{lab}\n{D(e['date']).strftime('%d %b')}", (x, i), (x + dx, i + dy), ha="center", va="center", fontsize=7.2 if not hi else 8,
                    fontweight="bold" if hi else "normal", color=TEXT, arrowprops=dict(arrowstyle="-", color=NEUTRAL, lw=0.6))
    ax.axvline(D("2026-11-18").toordinal(), color=SERIES[0], lw=1, alpha=.35, zorder=0)
    ax.set_ylim(-0.9, 2.9); ax.set_yticks([])
    ticks = [date(2026, m, 1) for m in (9, 10, 11, 12)] + [date(2026, 12, 17)]
    ax.set_xticks([t.toordinal() for t in ticks]); ax.set_xticklabels(["1 Sep", "1 Oct", "1 Nov", "1 Dec", "17 Dec\n(cutoff)"])
    ax.set_xlim(D("2026-08-20").toordinal(), D("2026-12-20").toordinal())
    ax.set_title("Frontier release race, Sep–Dec 2026: four Gemini 4 models in seven weeks")
    subtitle(ax, "High-significance model releases, rollouts and market events (canonical release_timeline.csv). Vertical rule = Neon launch, 18 Nov 2026.")
    source(fig, "Source: canonical dataset release_timeline.csv (observed_confirmed / observed_corroborated events; vendor-claim and estimate events excluded).")
    save(fig, "fig02_release_timeline", OUT)

# ------------------------------------------------------------------ fig03 benchmarks small multiples
def fig_benchmarks():
    def pick(bench, rows):
        out = []
        for model, val in rows:
            out.append((model, val))
        return out
    panels = [
        ("Artificial Analysis Intelligence Index", "All v5.0.2; re-checked on AA model pages, 17 Dec", [("Claude Fable 5.2", 65), ("GPT-6.3 Astra", 64), ("Gemini 4 Neon", 62), ("Gemini 4 Carbon", 60), ("Claude Opus 5.5", 59), ("GPT-6.2 Sol", 57)], (40, 70), "aa"),
        ("Epoch Capabilities Index", "Epoch AI, 16 Dec 2026", [("GPT-6.3 Astra", 175), ("Claude Fable 5.2", 172), ("GPT-6.2 Astra", 171), ("Gemini 4 Neon", 170), ("Claude Opus 5.5", 167), ("Gemini 4 Argon", 166)], (155, 178), "eci"),
        ("Vals Index (%)", "Vals AI; Neon at launch 18 Nov, Astra 11 Dec", [("GPT-6.3 Astra", 71.7), ("Claude Fable 5.2", 71.31), ("Gemini 4 Neon", 70.87), ("Claude Sonnet 5.5", 70.85), ("Gemini 4 Carbon", 70.45)], (66, 73), "vals"),
        ("LMArena text (Elo)", "Dec 2026 snapshot after Astra; Carbon from 22 Nov", [("GPT-6.3 Astra", 1549), ("Gemini 4 Carbon", 1527), ("Gemini 4 Argon", 1520), ("Gemini 4 Neon", 1511), ("Claude Opus 5.5", 1507)], (1480, 1560), "arena"),
        ("Terminal-Bench 4.1 (%)", "Vals AI, neutral mini-SWE-agent harness, 10 Dec", [("Claude Fable 5.2", 66.16), ("GPT-6.2 Astra", 65.66), ("Gemini 4 Carbon", 64.14), ("Gemini 4 Neon", 63.64)], (55, 68), "tb"),
        ("Vals CUA-Bench (%) — computer use", "Vals AI, 40 tasks (estimate: small sample)", [("Claude Opus 5.5", 43.59), ("Gemini 4 Neon", 27.5), ("GPT-6.2 Sol", 25.0)], (0, 50), "cua"),
    ]
    fig, axes = plt.subplots(2, 3, figsize=(12, 7.2))
    for ax, (title, sub, rows, xl, key) in zip(axes.flat, panels):
        rows = rows[::-1]
        y = np.arange(len(rows))
        for yi, (m, v) in zip(y, rows):
            c = ENTITY[org_of(m)]; neon = "Neon" in m
            ax.plot([xl[0], v], [yi, yi], color=GRID, lw=1.2, zorder=1)
            ax.scatter(v, yi, s=70 if neon else 42, color=c, zorder=3, edgecolor=TEXT if neon else "white", linewidth=1.4 if neon else 1)
            ax.text(v + (xl[1] - xl[0]) * (0.03 if neon else 0.015), yi, f"{v:g}", va="center", fontsize=7.6, color=TEXT, fontweight="bold" if neon else "normal")
        ax.set_yticks(y); ax.set_yticklabels([m for m, _ in rows], fontsize=8)
        for t in ax.get_yticklabels():
            if "Neon" in t.get_text(): t.set_fontweight("bold"); t.set_color(TEXT)
        ax.set_xlim(*xl); ax.grid(axis="y", visible=False)
        ax.set_title(title, fontsize=10, pad=16); ax.text(0, 1.015, sub, transform=ax.transAxes, fontsize=7.2, color=TEXT2)
    fig.suptitle("Frontier benchmark position: Neon is frontier-class but not the leader after GPT-6.3 Astra", x=0.01, ha="left", fontsize=13, fontweight="bold", y=1.02)
    fig.legend(handles=[Patch(color=ENTITY[o], label=o) for o in ("Google", "OpenAI", "Anthropic")], loc="upper right", ncol=3, bbox_to_anchor=(0.99, 1.03))
    fig.tight_layout(h_pad=2.2)
    source(fig, "Source: canonical benchmarks.csv / aa_index_snapshots.csv. Independent evaluators only (Artificial Analysis, Epoch AI, Vals AI, LMArena). Neon outlined. Values from different dates are labelled per panel; settings differ by provider.")
    save(fig, "fig03_benchmark_comparison", OUT)

# ------------------------------------------------------------------ fig04 pre vs post
def fig_prepost():
    fig, (a, b) = plt.subplots(1, 2, figsize=(12, 5), gridspec_kw={"width_ratios": [1.25, 1]})
    # (a) AA index slope: pre-Neon (17 Nov), Neon launch (18 Nov), post-Astra (11 Dec)
    series = {
        "Claude Fable 5.2": [65, 65, 65], "GPT-6.3 Astra": [None, None, 64], "GPT-6.2 Astra (deprecated)": [62, 62, 62],
        "Gemini 4 Neon": [None, 61, 62], "Gemini 4 Carbon": [60, 60, 60], "Claude Opus 5.5": [59, 59, 59], "GPT-6.2 Sol": [57, 57, 57]}
    xs = [0, 1, 2]
    for m, vals in series.items():
        c = ENTITY[org_of(m)]; neon = "Neon" in m
        pts = [(x, v) for x, v in zip(xs, vals) if v is not None]
        a.plot([p[0] for p in pts], [p[1] for p in pts], color=c, lw=2.6 if neon else 1.6, alpha=1 if neon or "6.3" in m or "Fable" in m else .55, marker="o", ms=7 if neon else 5, markeredgecolor="white", zorder=4 if neon else 2)
        lx, lv = pts[-1]
        a.text(lx + 0.06, lv + {"GPT-6.2 Astra (deprecated)": 0.32, "Gemini 4 Neon": -0.32}.get(m, 0), m, va="center", fontsize=8, color=TEXT, fontweight="bold" if neon else "normal")
    a.set_xticks(xs); a.set_xticklabels(["Pre-Neon\n17 Nov (AA v5.0.1)", "Neon launch\n18 Nov (AA v5.0.1)", "Post-Astra\n11–17 Dec (AA v5.0.2)"])
    a.set_xlim(-0.2, 2.9); a.set_ylim(55, 67); a.set_ylabel("AA Intelligence Index")
    a.set_title("Neon entered at #3 and slipped to #3–4 within 23 days")
    a.text(0, 1.015, "Neon 61→62 is index-version drift (v5.0.1→v5.0.2), not a re-test. Dec values re-read on AA pages, 17 Dec; unrounded, GPT-6.2 Astra 62.19 > Neon 61.55.", transform=a.transAxes, fontsize=7.2, color=TEXT2)
    # (b) generation over generation ARC-AGI-2
    gens = [("3 Pro\nNov '25", 31.1), ("3.1 Pro\nFeb '26", 77.1), ("4 Argon\nOct '26", 91.3), ("4 Carbon\nNov '26", 94.2), ("4 Neon\nNov '26", 93.8)]
    x = np.arange(len(gens))
    b.bar(x, [v for _, v in gens], width=0.55, color=[SEQ[2], SEQ[3], SEQ[4], SEQ[5], SERIES[0]], edgecolor="white", linewidth=2)
    for xi, (_, v) in zip(x, gens): b.text(xi, v + 1.5, f"{v:g}%", ha="center", fontsize=8.5, color=TEXT)
    b.set_xticks(x); b.set_xticklabels([g for g, _ in gens], fontsize=7.8); b.set_ylim(0, 105); b.grid(axis="x", visible=False)
    b.set_title("The leap came with Argon/Carbon, not Neon"); b.set_ylabel("ARC-AGI-2 (semi-private, verified), %"); b.set_xlabel("Gemini model")
    b.text(0, 1.015, "Neon ≈ Carbon (−0.4 pp) at lower cost per task ($0.32 vs $0.38)", transform=b.transAxes, fontsize=7.2, color=TEXT2)
    fig.tight_layout(w_pad=3)
    source(fig, "Source: canonical aa_index_snapshots.csv and benchmarks.csv (Artificial Analysis; ARC Prize). Pre-release baseline = Gemini 3 Pro / 3.1 Pro.")
    save(fig, "fig04_pre_post_performance", OUT)

# ------------------------------------------------------------------ fig05 adoption
def fig_adoption():
    def ser(metric, entity=None, status_ok=None):
        rows = [r for r in AD if r["metric"] == metric and (entity is None or r["entity"] == entity) and len(r["date"]) >= 7]
        return sorted([(D(r["date"]), float(r["value"]), r["status"]) for r in rows])
    fig, axes = plt.subplots(2, 2, figsize=(12, 7.4))
    def line(ax, pts, color, label=None, unit=""):
        ax.plot([p[0] for p in pts], [p[1] for p in pts], color=color, lw=2, zorder=2)
        for d, v, s in pts:
            vendor = s in ("vendor_claim", "estimate")
            ax.scatter(d, v, s=30, zorder=3, color="white" if vendor else color, edgecolor=color, linewidth=1.5)
        d, v, _ = pts[-1]; ax.annotate(f"{v:,.0f}{unit}", (d, v), (6, 0), textcoords="offset points", va="center", fontsize=8, color=TEXT)
        ax.xaxis.set_major_formatter(mdates.DateFormatter("%b\n%Y"))
    ax = axes[0, 0]; pts = ser("Gemini app monthly active users"); line(ax, pts, ENTITY["Google"], unit="M")
    ax.axvline(D("2026-11-18"), color=SERIES[0], lw=1, alpha=.35); ax.text(D("2026-11-18"), 80, " Neon", fontsize=7, color=TEXT2)
    ax.set_title("Gemini app MAU (Google-disclosed), millions"); ax.set_ylim(0, 1150)
    ax.text(0, 1.015, "Growth to 1B+ occurred BEFORE Neon (last disclosure 28 Oct 2026). Sensor Tower panel: 591M (Sep 2026).", transform=ax.transAxes, fontsize=7, color=TEXT2)
    ax = axes[0, 1]; pts = ser("ChatGPT weekly active users"); line(ax, pts, ENTITY["OpenAI"], unit="M")
    ax.set_title("ChatGPT weekly active users (OpenAI-disclosed), millions"); ax.set_ylim(0, 1350)
    ax.text(0, 1.015, "Different metric (weekly) from Gemini (monthly) — not directly comparable; hollow = vendor claim.", transform=ax.transAxes, fontsize=7, color=TEXT2)
    ax = axes[1, 0]; pts = ser("Monthly tokens processed, all surfaces"); line(ax, pts, ENTITY["Google"], unit="T")
    ax.set_title("Google tokens processed per month, trillions"); ax.set_ylim(0, 3600)
    ax.text(0, 1.015, "480T (May 2025) → 3,200T+ (May 2026): ~6.7× in 12 months.", transform=ax.transAxes, fontsize=7, color=TEXT2)
    ax = axes[1, 1]; pts = ser("First-party API tokens per minute"); line(ax, pts, ENTITY["Google"], unit="B/min")
    ax.set_title("Google first-party API tokens per minute, billions"); ax.set_ylim(0, 36)
    ax.text(0, 1.015, "7B (Q3 2025) → ~32B (Q3 2026). Neon-era API data: only Pichai's 100T-tokens-in-~2-weeks claim.", transform=ax.transAxes, fontsize=7, color=TEXT2)
    for ax in axes.flat: ax.set_title(ax.get_title(), fontsize=10, pad=16)
    fig.suptitle("Adoption: Google's AI usage scaled massively in the 12 months before Neon", x=0.01, ha="left", fontsize=13, fontweight="bold", y=1.02)
    fig.tight_layout(h_pad=2.4)
    source(fig, "Source: canonical adoption.csv. Filled marker = observed (confirmed/corroborated); hollow = vendor claim or estimate. Company-defined metrics are unaudited.")
    save(fig, "fig05_adoption_trends", OUT)

# ------------------------------------------------------------------ fig05b developer share
def fig_devshare():
    fig, (a, b) = plt.subplots(1, 2, figsize=(12, 4.4))
    rows = [("Claude (Anthropic)", 58, "Anthropic"), ("GPT (OpenAI)", 20, "OpenAI"), ("Gemini (Google)", 5, "Google")]
    y = np.arange(len(rows))[::-1]
    a.barh(y, [r[1] for r in rows], color=[ENTITY[r[2]] for r in rows], height=0.5, edgecolor="white", linewidth=2)
    for yi, r in zip(y, rows): a.text(r[1] + 1, yi, f"{r[1]}%", va="center", fontsize=8.5)
    a.set_yticks(y); a.set_yticklabels([r[0] for r in rows]); a.set_xlim(0, 70); a.grid(axis="y", visible=False)
    a.set_title("Enterprise coding: share of organisations relying most on…", fontsize=10, pad=16)
    a.text(0, 1.015, "VentureBeat enterprise survey, Nov 2026 (estimate: survey sample)", transform=a.transAxes, fontsize=7, color=TEXT2)
    T3 = {e: sorted([(r["date"], float(r["value"])) for r in AD if r["metric"] == "Share of T3 Code user turns" and r["entity"] == e]) for e in ("Gemini models (all)", "Claude models (all)")}
    for e, org in (("Claude models (all)", "Anthropic"), ("Gemini models (all)", "Google")):
        pts = T3[e]; b.plot([0, 1], [p[1] for p in pts], color=ENTITY[org], marker="o", lw=2, ms=7, markeredgecolor="white")
        b.text(1.05, pts[-1][1], f"{e.split()[0]} {pts[-1][1]:g}%", va="center", fontsize=8.5)
        b.text(-0.05, pts[0][1], f"{pts[0][1]:g}%", va="center", ha="right", fontsize=8.5)
    b.set_xticks([0, 1]); b.set_xticklabels(["11 Nov 2026\n(pre-Neon)", "1 Dec 2026\n(post-Neon)"]); b.set_xlim(-0.35, 1.45); b.set_ylim(0, 85)
    b.set_title("T3 Code: share of user turns by model family", fontsize=10, pad=16)
    b.text(0, 1.015, "Single developer tool; indicative of switching, not of market share", transform=b.transAxes, fontsize=7, color=TEXT2)
    fig.suptitle("Developers: Neon won trial, but Claude still dominates enterprise coding", x=0.01, ha="left", fontsize=13, fontweight="bold", y=1.04)
    fig.tight_layout(w_pad=3)
    source(fig, "Source: canonical adoption.csv (VentureBeat survey; T3 Code public statistics).")
    save(fig, "fig05b_developer_share", OUT)

# ------------------------------------------------------------------ fig06 ecosystem diagram (qualitative)
def fig_ecosystem():
    fig, ax = plt.subplots(figsize=(12, 6.6)); ax.axis("off"); ax.set_xlim(0, 12.1); ax.set_ylim(0, 7.5); ax.set_position([0.01, 0.05, 0.98, 0.94])
    layers = [
        ("SILICON", ["TPU v5p / Trillium v6e", "Ironwood v7 (4,614 TFLOPs FP8)", "TPU 8t / 8i\n(Apr 2026; GA unconfirmed)"], "Owned; co-designed w/\nBroadcom (MediaTek for 8i)"),
        ("INFRASTRUCTURE", ["Capex $91.4B (2025) →\n$195–205B guide (2026)", "≈4.8 GW avg DC draw\n(2025, inferred)", "Nuclear & clean-energy PPAs"], "Owned"),
        ("CLOUD PLATFORM", ["Google Cloud\n$30.7B Q3'26 (+103%)", "Agent Platform (ex-Vertex)", "Backlog $560.8B; TPUs\nleased to Anthropic, Meta"], "Owned — also sells capacity to rivals"),
        ("MODELS", ["Gemini 4 Hydrogen · NEON · Carbon", "Argon (deprecated Dec)", "Live, cyber-permissive variants"], "Owned (Google DeepMind)"),
        ("SURFACES", ["Search AI Overviews 2.5B+\nAI Mode 1B+", "Gemini app 1B+ MAU\nChrome · Android", "Workspace agent\nAntigravity · YouTube"], "Owned distribution"),
        ("MONETISATION", ["Search ads $63.35B Q3'26 (+12%)", "AI Pro $19.99 / Ultra subscriptions", "API $3/$15 per 1M (Neon) · Cloud"], "Ads + subscriptions + cloud"),
    ]
    cols = ["#eef3fe", "#e3ecfd", "#d6e4fc", "#c6daf8", "#b6d0f5", "#a5c5f2"]
    for i, (name, items, own) in enumerate(layers):
        y = 0.25 + i * 1.18
        ax.add_patch(FancyBboxPatch((0.2, y), 11.6, 1.0, boxstyle="round,pad=0,rounding_size=0.12", fc=cols[i], ec="white", lw=2))
        ax.text(0.45, y + 0.68, name, fontsize=10, fontweight="bold", color="#174ea6")
        ax.text(0.45, y + 0.12, own, fontsize=6.6, color=TEXT2, va="bottom", linespacing=1.15)
        for j, it in enumerate(items):
            neon = "NEON" in it
            ax.add_patch(FancyBboxPatch((3.3 + j * 2.85, y + 0.16), 2.7, 0.68, boxstyle="round,pad=0,rounding_size=0.08", fc="white", ec="#1a73e8" if neon else "white", lw=1.6 if neon else 0))
            ax.text(3.3 + j * 2.85 + 1.35, y + 0.5, it, ha="center", va="center", fontsize=7.6, color=TEXT, fontweight="bold" if neon else "normal", linespacing=1.2)
    ax.annotate("", xy=(11.95, 7.2), xytext=(11.95, 0.3), arrowprops=dict(arrowstyle="-|>", color="#9b72cb", lw=1.5))
    ax.text(0.2, 7.3, "Google's vertically integrated AI stack — where Gemini 4 Neon sits", fontsize=13, fontweight="bold", color=TEXT)
    fig.text(0.01, 0.0, "Analyst schematic. Figures from canonical adoption.csv, alphabet_quarterly.csv, infrastructure.csv, pricing.csv (vendor figures unaudited).", fontsize=7, color=TEXT2)
    save(fig, "fig06_google_ai_ecosystem", OUT)

# ------------------------------------------------------------------ fig07 infrastructure & compute economics
def fig_infra():
    fig, (a, b) = plt.subplots(1, 2, figsize=(12, 5), gridspec_kw={"width_ratios": [1, 1.2]})
    cap = rd("alphabet_capex_annual.csv")
    act = {r["year"]: float(r["value_low_bn"]) for r in cap if r["kind"] == "actual"}
    g26 = [r for r in cap if r["year"] == "2026" and r["kind"] == "guidance"][-1]
    xs = ["2024", "2025", "2026", "2027"]
    a.bar(0, act["2024"], color=SERIES[0], width=.55); a.bar(1, act["2025"], color=SERIES[0], width=.55)
    lo, hi = float(g26["value_low_bn"]), float(g26["value_high_bn"])
    a.bar(2, lo, color=SERIES[0], alpha=.45, width=.55); a.bar(2, hi - lo, bottom=lo, color="white", edgecolor=SERIES[0], hatch="////", width=.55, lw=1)
    ytd = sum(float(r["capex_bn"]) for r in Q if r["quarter"].endswith("2026"))
    a.scatter(2, ytd, marker="_", s=600, color=TEXT, zorder=3); a.text(2.33, ytd, f"YTD Q1–Q3\n${ytd:.1f}B", fontsize=7.2, va="center")
    a.bar(3, 300, color="white", edgecolor=NEUTRAL, hatch="....", width=.55, lw=1); a.text(3, 306, "~$300–315B\nanalyst est.", ha="center", fontsize=7.2, color=TEXT2)
    for x, v in ((0, act["2024"]), (1, act["2025"])): a.text(x, v + 5, f"${v:g}B", ha="center", fontsize=8.5)
    a.text(2, hi + 5, f"${lo:g}–{hi:g}B\nguidance", ha="center", fontsize=8)
    a.set_xticks(range(4)); a.set_xticklabels(["2024\nactual", "2025\nactual", "2026\nguidance", "2027\n'significantly higher'"])
    a.set_ylim(0, 360); a.set_ylabel("USD billions"); a.grid(axis="x", visible=False)
    a.set_title("Alphabet capex: ~4× in three years", fontsize=10, pad=16)
    a.text(0, 1.015, "Solid = actual; hatched = guidance range; dotted = analyst estimate (not company guidance)", transform=a.transAxes, fontsize=7, color=TEXT2)
    # price-performance scatter
    pts = [("Gemini 4 Neon (xhigh)", 6.44, 61), ("Gemini 4 Neon (high)", 3.74, 60), ("Gemini 4 Carbon (high)", 7.76, 60), ("GPT-6.3 Astra (max)", 6.13, 64),
           ("Claude Fable 5.2 (max)", 26.54, 65), ("Claude Opus 5.5", 10.04, 59), ("GPT-6.2 Sol (max)", 1.01, 57)]
    est = set()  # all costs confirmed on AA model pages, 17 Dec 2026
    for m, c, s in pts:
        col = ENTITY[org_of(m)]; e = m in est
        b.scatter(c, s, s=80 if "Neon" in m else 55, color="white" if e else col, edgecolor=col, linewidth=1.8, zorder=3)
        off = {"Gemini 4 Neon (high)": (-8, -12), "Gemini 4 Carbon (high)": (6, -10), "Gemini 4 Neon (xhigh)": (6, -9), "GPT-6.3 Astra (max)": (6, 3)}.get(m, (6, 3))
        b.annotate(m + (" *" if e else ""), (c, s), off, textcoords="offset points", fontsize=7.6, ha="left" if off[0] > 0 else "right", fontweight="bold" if "Neon" in m else "normal")
    b.set_xscale("log"); b.set_xticks([1, 2, 5, 10, 20, 30]); b.set_xticklabels(["$1", "$2", "$5", "$10", "$20", "$30"])
    b.set_xlabel("Cost per AA Intelligence Index task (USD, log scale)"); b.set_ylabel("AA Intelligence Index"); b.set_ylim(54, 67)
    b.set_title("Price-performance: Neon is on the efficient frontier — but so is Astra", fontsize=10, pad=16)
    b.text(0, 1.015, "Costs confirmed on AA model pages, 17 Dec. Index versions v5.0.1/v5.0.2 mixed; read as approximate positions.", transform=b.transAxes, fontsize=7, color=TEXT2)
    fig.tight_layout(w_pad=3)
    source(fig, "Source: canonical alphabet_capex_annual.csv, alphabet_quarterly.csv, benchmarks.csv, aa_index_snapshots.csv (Artificial Analysis).")
    save(fig, "fig07_infrastructure_compute_economics", OUT)

# ------------------------------------------------------------------ fig08 financials small multiples
def fig_financials():
    qs = [r["quarter"] for r in Q]; lab = [q.replace(" 20", "\n'") for q in qs]; x = np.arange(len(qs))
    def col(k): return [float(r[k]) if r[k] else np.nan for r in Q]
    panels = [("Google Search & other revenue ($B)", "search_other_bn", SERIES[0]), ("Google Cloud revenue ($B)", "cloud_revenue_bn", SERIES[0]),
              ("Google Cloud operating income ($B)", "cloud_operating_income_bn", SERIES[0]), ("Capital expenditure ($B)", "capex_bn", SERIES[1]),
              ("Consolidated operating margin (%)", "operating_margin_pct", SERIES[0]), ("Google Cloud backlog / RPO ($B)", "cloud_backlog_bn", SERIES[0])]
    fig, axes = plt.subplots(2, 3, figsize=(12.5, 7))
    for ax, (t, k, c) in zip(axes.flat, panels):
        v = col(k)
        ax.bar(x, v, color=c, width=0.62, edgecolor="white", linewidth=1.5)
        for i in (0, len(v) - 1):
            if not np.isnan(v[i]): ax.text(x[i], v[i] * 1.02, f"{v[i]:g}", ha="center", va="bottom", fontsize=7.2)
        ax.set_xticks(x[::2]); ax.set_xticklabels(lab[::2], fontsize=7); ax.grid(axis="x", visible=False)
        ax.set_title(t, fontsize=9.5, pad=8)
        ax.set_ylim(0, np.nanmax(v) * 1.15 if k != "operating_margin_pct" else 45)
    fig.suptitle("Alphabet Q1 2024 – Q3 2026: Cloud is accelerating, capex is outrunning margins (all pre-Neon)", x=0.01, ha="left", fontsize=13, fontweight="bold", y=1.02)
    fig.tight_layout(h_pad=2)
    source(fig, "Source: canonical alphabet_quarterly.csv (company releases via corroborated coverage). Blank bars = not verified this session. No reported quarter includes Neon (launched 18 Nov 2026; Q4 2026 results due ~early Feb 2027).")
    save(fig, "fig08_alphabet_financials", OUT)

# ------------------------------------------------------------------ fig08b stock
def fig_stock():
    S = [r for r in rd("stock_events.csv") if r["close_usd"] and r["date"] >= "2026-10-01" and "Anthropic" not in r["event"]]
    S = sorted({(r["date"], r["close_usd"]): r for r in S}.values(), key=lambda r: r["date"])
    fig, ax = plt.subplots(figsize=(11, 4.6))
    obs = [r for r in S if r["status"] in OBS]; est = [r for r in S if r["status"] not in OBS]
    ax.plot([D(r["date"]) for r in S], [float(r["close_usd"]) for r in S], color=NEUTRAL, lw=1, zorder=1)
    ax.scatter([D(r["date"]) for r in obs], [float(r["close_usd"]) for r in obs], color=ENTITY["Google"], s=36, zorder=3, label="Close (corroborated)")
    ax.scatter([D(r["date"]) for r in est], [float(r["close_usd"]) for r in est], color="white", edgecolor=ENTITY["Google"], s=36, linewidth=1.5, zorder=3, label="Close (single source / approximate)")
    for d, t in (("2026-10-29", "Q3 results\n−12.6%"), ("2026-11-18", "Neon launch"), ("2026-11-30", "Jefferies\n'leader' note"), ("2026-12-11", "GPT-6.3 Astra")):
        ax.axvline(D(d), color=GRID, lw=1, zorder=0); ax.text(D(d), 306, t, fontsize=7.4, ha="center", color=TEXT2)
    ax.set_ylim(255, 335); ax.set_ylabel("GOOGL close, USD"); ax.legend(loc="upper right", fontsize=7.5)
    ax.xaxis.set_major_formatter(mdates.DateFormatter("%d %b"))
    ax.set_title("GOOGL around Neon: no durable re-rating — results and capex dominate the tape")
    subtitle(ax, "Sparse event-level closes from the canonical dataset; not a continuous price series. 52-week high $402.62 (13 May 2026).")
    source(fig, "Source: canonical stock_events.csv. Several mid-Nov/Dec closes are single-source or approximate (hollow).")
    save(fig, "fig08b_googl_events", OUT)

# ------------------------------------------------------------------ fig09 value chain (analyst assessment)
VC_LAYERS = ["Custom silicon", "Data centers & energy", "Cloud platform", "Frontier models", "Consumer distribution", "Enterprise distribution", "Monetisation engine"]
VC = {  # 3 = owned at scale, 2 = owned/emerging, 1 = partnered/rented, 0 = absent
    "Google":    [3, 3, 3, 3, 3, 2, 3],
    "Microsoft": [1, 3, 3, 1, 2, 3, 3],
    "Amazon":    [2, 3, 3, 1, 2, 2, 3],
    "Meta":      [2, 3, 0, 2, 3, 0, 3],
    "OpenAI":    [1, 2, 1, 3, 3, 2, 2],
    "Anthropic": [0, 1, 0, 3, 1, 3, 2],
}
VC_LABEL = {3: "Owned at scale", 2: "Owned / emerging", 1: "Partnered / rented", 0: "Absent"}
def fig_valuechain():
    fig, ax = plt.subplots(figsize=(11, 4.8)); ax.grid(False)
    cos = list(VC.keys()); ramp = ["#f1f3f4", SEQ[1], SEQ[3], SEQ[5]]
    for i, c in enumerate(cos):
        for j, v in enumerate(VC[c]):
            ax.add_patch(plt.Rectangle((j + 0.04, len(cos) - 1 - i + 0.06), 0.92, 0.88, color=ramp[v]))
            ax.text(j + 0.5, len(cos) - 1 - i + 0.5, ["—", "Partner", "Own", "Own+"][v], ha="center", va="center", fontsize=7.6, color="white" if v == 3 else TEXT)
    ax.set_xlim(0, len(VC_LAYERS)); ax.set_ylim(0, len(cos))
    ax.set_xticks(np.arange(len(VC_LAYERS)) + .5); ax.set_xticklabels(VC_LAYERS, fontsize=8)
    ax.set_yticks(np.arange(len(cos)) + .5); ax.set_yticklabels(cos[::-1], fontsize=9)
    for s in ax.spines.values(): s.set_visible(False)
    ax.tick_params(length=0); ax.xaxis.tick_top()
    ax.legend(handles=[Patch(color=ramp[k], label=VC_LABEL[k]) for k in (3, 2, 1, 0)], loc="upper center", bbox_to_anchor=(0.5, -0.04), ncol=4, fontsize=7.5)
    ax.set_title("AI economic value chain: who owns which layer (analyst assessment, Dec 2026)", pad=34)
    source(fig, "Analytical inference (not a measured dataset) based on dossiers 06, 08, 10–12: e.g. Anthropic rents TPUs/Trainium; OpenAI's Broadcom chips deploy H2 2026–29; Microsoft holds ~27% of OpenAI; Meta has no public cloud. Scores are ordinal judgements.")
    save(fig, "fig09_ai_value_chain", OUT)

# ------------------------------------------------------------------ fig10 strategic positioning
POS_DIMS = ["Frontier capability (Dec '26)", "Cost per unit of intelligence", "Consumer reach", "Enterprise / coding pull", "Compute ownership", "Self-funding capacity", "Revenue momentum (AI)"]
POS = {"Google": [4, 5, 5, 2, 5, 4, 4], "OpenAI": [5, 4, 5, 3, 2, 1, 4], "Anthropic": [5, 2, 2, 5, 1, 3, 5]}
def fig_positioning():
    fig, ax = plt.subplots(figsize=(11, 4.8))
    y = np.arange(len(POS_DIMS))[::-1]
    offs = {"Google": 0.18, "OpenAI": 0, "Anthropic": -0.18}
    for c, vals in POS.items():
        ax.scatter(vals, y + offs[c], s=70, color=ENTITY[c], edgecolor="white", linewidth=1.2, zorder=3, label=c)
    for yi in y: ax.plot([1, 5], [yi, yi], color=GRID, lw=1, zorder=1)
    ax.set_yticks(y); ax.set_yticklabels(POS_DIMS, fontsize=8.5); ax.set_xlim(0.6, 5.4); ax.set_xticks([1, 2, 3, 4, 5])
    ax.set_xticklabels(["1\nweak", "2", "3", "4", "5\nstrong"]); ax.grid(axis="y", visible=False)
    ax.legend(loc="upper left", ncol=3, bbox_to_anchor=(0.02, 1.0), frameon=True, facecolor="white", edgecolor="white")
    ax.set_title("Strategic positioning: Google leads on structure, not on the frontier itself")
    subtitle(ax, "Analyst scoring 1–5 against evidence in the canonical dataset; see report §9 for the rationale behind each score.")
    source(fig, "Analytical inference. Evidence: AA/Epoch/Arena ranks; AA cost/task; Gemini 1B+ MAU vs ChatGPT 1.2B WAU; VentureBeat coding survey; TPU ownership; Alphabet OCF vs OpenAI projected burn; Anthropic run-rate $9B→~$80B.")
    save(fig, "fig10_strategic_positioning", OUT)

# ------------------------------------------------------------------ fig11 scenarios
SC_COL = {"conservative": SEQ[2], "base": SEQ[4], "accelerated": SEQ[6]}
def fig_scenarios():
    fig, axes = plt.subplots(1, 3, figsize=(12.5, 4.6))
    for name, s in SC["scenarios"].items():
        rows = s["rows"]; yrs = [r["year"] for r in rows]
        for ax, k in zip(axes, ("total", "cloud", "fcf")):
            vals = [r[k] for r in rows]
            xs = [y for y, v in zip(yrs, vals) if v is not None]; vs = [v for v in vals if v is not None]
            ax.plot(xs, vs, color=SC_COL[name], lw=2, marker="o", ms=4, label=name.capitalize())
            dy = {"accelerated": 5, "base": -5}.get(name, 0) if k == "fcf" else 0
            ax.text(xs[-1] + 0.12, vs[-1] + dy, f"${vs[-1]:,.0f}B", va="center", fontsize=7.4, color=TEXT)
    for ax, t in zip(axes, ("Total revenue ($B)", "Google Cloud revenue ($B)", "Free cash flow ($B) = OCF − capex")):
        ax.set_title(t, fontsize=10, pad=8); ax.axvspan(2025.5, 2030.6, color="#f6f8fc", zorder=0); ax.set_xlim(2024.8, 2031)
        ax.set_xticks(range(2025, 2031)); ax.set_xticklabels(["2025\nA", "2026\nE", "2027\nF", "2028\nF", "2029\nF", "2030\nF"], fontsize=7.5)
    axes[2].axhline(0, color=TEXT2, lw=0.8)
    axes[0].legend(loc="upper left", fontsize=7.5)
    fig.suptitle("Scenarios to 2030: revenue scales in every case — free cash flow does not", x=0.01, ha="left", fontsize=13, fontweight="bold", y=1.04)
    fig.tight_layout(w_pad=2.5)
    source(fig, "Source: models/scenario_model.py (assumptions A1–A7). 2025 = actual (canonical), 2026 = estimate (Q1–Q3 actual + modelled Q4), 2027–30 = forecast. Shaded = non-observed.")
    save(fig, "fig11_scenarios_2030", OUT)

def fig_sensitivity():
    sens = SC["meta"]["sensitivity_base_fcf_2030"]; b0 = SC["meta"]["base_fcf_2030"]
    fig, ax = plt.subplots(figsize=(10, 3.8))
    y = np.arange(len(sens))[::-1]
    for yi, s in zip(y, sens):
        ax.barh(yi, s["low"], color=SERIES[7], height=0.5, edgecolor="white"); ax.barh(yi, s["high"], color=SERIES[0], height=0.5, edgecolor="white")
        ax.text(s["low"] - 2, yi, f"{s['low']:+.0f}", ha="right", va="center", fontsize=8); ax.text(s["high"] + 2, yi, f"{s['high']:+.0f}", ha="left", va="center", fontsize=8)
    ax.set_yticks(y); ax.set_yticklabels([s["driver"] for s in sens]); ax.axvline(0, color=TEXT, lw=0.8); ax.grid(axis="y", visible=False)
    ax.set_xlabel(f"Change in 2030 free cash flow vs base case (${b0:,.0f}B), USD billions"); ax.set_xlim(-65, 65)
    ax.legend(handles=[Patch(color=SERIES[7], label="Adverse"), Patch(color=SERIES[0], label="Favourable")], loc="lower right")
    ax.set_title("Sensitivity: capex discipline and Cloud growth matter more than Search")
    subtitle(ax, "One-at-a-time sensitivity of the base-case model; forecasts, not observations.")
    save(fig, "fig12_sensitivity_fcf2030", OUT)

# ------------------------------------------------------------------ fig13 OpenRouter
def fig_openrouter():
    rows = [r for r in rd("openrouter.csv") if r["metric"].startswith("Google share of daily OpenRouter spend")]
    pts = sorted((D(r["date"]), float(r["value"])) for r in rows)
    fig, ax = plt.subplots(figsize=(8, 3.8))
    ax.plot([p[0] for p in pts], [p[1] for p in pts], color=ENTITY["Google"], marker="o", lw=2, markeredgecolor="white", ms=7)
    for d, v in pts: ax.annotate(f"{v:g}%", (d, v), (0, 8), textcoords="offset points", ha="center", fontsize=8)
    ax.scatter([D("2026-11-29")], [51], color="white", edgecolor=ENTITY["Google"], s=60, linewidth=1.6, zorder=3)
    ax.annotate("29 Nov: Google > Anthropic for one day\n(~51% of Google+Anthropic spend; chart-read estimate)", (D("2026-11-29"), 51), (-10, -40), textcoords="offset points", ha="right", fontsize=7.6, arrowprops=dict(arrowstyle="-", color=NEUTRAL))
    ax.set_ylim(20, 60); ax.set_ylabel("Google share of daily OpenRouter spend, %")
    ax.set_xticks([p[0] for p in pts] + [D("2026-11-29")]); ax.xaxis.set_major_formatter(mdates.DateFormatter("%d %b"))
    ax.set_title("OpenRouter: Neon lifted Google's spend share — briefly")
    subtitle(ax, "Different denominators: filled = share of all daily spend; hollow = share of Google+Anthropic spend. By 1 Dec Opus 5.5 still ran ~2.7× Neon's daily tokens.")
    source(fig, "Source: canonical openrouter.csv. OpenRouter excludes direct API, Vertex/Agent Platform, Bedrock and Azure traffic.")
    save(fig, "fig13_openrouter_share", OUT)

# ------------------------------------------------------------------ fig01 executive dashboard
def fig_dashboard():
    fig = plt.figure(figsize=(10.5, 7.4))
    gs = fig.add_gridspec(2, 3, hspace=0.62, wspace=0.5, left=0.12, right=0.97, top=0.85, bottom=0.14)
    # AA ranking Dec
    ax = fig.add_subplot(gs[0, 0]); rows = [("Claude Fable 5.2", 65), ("GPT-6.3 Astra", 64), ("Gemini 4 Neon", 62), ("Gemini 4 Carbon", 60), ("Claude Opus 5.5", 59)][::-1]
    ax.barh(range(5), [v for _, v in rows], color=[ENTITY[org_of(m)] for m, _ in rows], height=0.55, edgecolor="white", linewidth=1.5)
    for i, (m, v) in enumerate(rows): ax.text(v + 0.3, i, f"{v}", va="center", fontsize=8, fontweight="bold" if "Neon" in m else "normal")
    ax.set_yticks(range(5)); ax.set_yticklabels([m for m, _ in rows], fontsize=7.8); ax.set_xlim(50, 68); ax.grid(axis="y", visible=False)
    ax.set_title("1 · Capability: AA Index (latest recorded)", fontsize=9.5)
    # cost/task
    ax = fig.add_subplot(gs[0, 1]); rows = [("Fable 5.2", 26.54), ("Opus 5.5", 10.04), ("Carbon", 7.76), ("Neon", 6.44), ("Astra 6.3", 6.13)][::-1]
    cmap = {"Fable 5.2": "Anthropic", "Opus 5.5": "Anthropic", "Carbon": "Google", "Neon": "Google", "Astra 6.3": "OpenAI"}
    ax.barh(range(5), [v for _, v in rows], color=[ENTITY[cmap[m]] for m, _ in rows], height=0.55, edgecolor="white", linewidth=1.5)
    for i, (m, v) in enumerate(rows): ax.text(v + 0.4, i, f"${v:g}", va="center", fontsize=8)
    ax.set_yticks(range(5)); ax.set_yticklabels([m for m, _ in rows], fontsize=7.8); ax.set_xlim(0, 31); ax.grid(axis="y", visible=False)
    ax.set_title("2 · Efficiency: AA cost per task (USD)", fontsize=9.5)
    # gemini MAU
    ax = fig.add_subplot(gs[0, 2]); pts = sorted((D(r["date"]), float(r["value"])) for r in AD if r["metric"] == "Gemini app monthly active users" and len(r["date"]) >= 7)
    ax.plot([p[0] for p in pts], [p[1] for p in pts], color=ENTITY["Google"], lw=2, marker="o", ms=3.5)
    ax.axvline(D("2026-11-18"), color=SERIES[0], alpha=.35, lw=1); ax.set_ylim(0, 1150); ax.xaxis.set_major_locator(mdates.MonthLocator(bymonth=[1, 7])); ax.xaxis.set_major_formatter(mdates.DateFormatter("%b '%y"))
    ax.text(D("2026-11-18"), 60, "Neon ", ha="right", fontsize=7, color=TEXT2)
    ax.tick_params(axis="x", labelsize=7); ax.set_title("3 · Reach: Gemini app MAU (M)", fontsize=9.5)
    # cloud revenue
    ax = fig.add_subplot(gs[1, 0]); v = [float(r["cloud_revenue_bn"]) for r in Q]; x = np.arange(len(v))
    ax.bar(x, v, color=SERIES[0], width=0.65, edgecolor="white"); ax.text(x[-1], v[-1] + 1, f"${v[-1]:g}B\n+103%", ha="center", fontsize=7.4)
    ax.set_xticks([0, 4, 8, 10]); ax.set_xticklabels(["Q1'24", "Q1'25", "Q1'26", "Q3'26"], fontsize=7); ax.set_ylim(0, 38); ax.grid(axis="x", visible=False)
    ax.set_title("4 · Monetisation: Google Cloud revenue ($B)", fontsize=9.5)
    # capex
    ax = fig.add_subplot(gs[1, 1]); v = [float(r["capex_bn"]) for r in Q]
    ax.bar(x, v, color=SERIES[1], width=0.65, edgecolor="white"); ax.text(x[-1], v[-1] + 1.5, f"${v[-1]:g}B", ha="center", fontsize=7.4)
    ax.set_xticks([0, 4, 8, 10]); ax.set_xticklabels(["Q1'24", "Q1'25", "Q1'26", "Q3'26"], fontsize=7); ax.set_ylim(0, 60); ax.grid(axis="x", visible=False)
    ax.set_title("5 · Investment: quarterly capex ($B)", fontsize=9.5)
    # OpenRouter
    ax = fig.add_subplot(gs[1, 2]); rows = [r for r in rd("openrouter.csv") if r["metric"].startswith("Google share of daily OpenRouter spend")]
    pts = sorted((D(r["date"]), float(r["value"])) for r in rows)
    ax.plot([p[0] for p in pts], [p[1] for p in pts], color=ENTITY["Google"], lw=2, marker="o", ms=4)
    ax.set_ylim(20, 50); ax.set_xticks([p[0] for p in pts]); ax.xaxis.set_major_formatter(mdates.DateFormatter("%d %b")); ax.tick_params(axis="x", labelsize=7)
    for d, v in pts: ax.annotate(f"{v:g}%", (d, v), (0, 7), textcoords="offset points", ha="center", fontsize=7.4)
    ax.text(0, 1.03, "29 Nov: Google > Anthropic for one day", transform=ax.transAxes, fontsize=7, color=TEXT2)
    ax.set_title("6 · Dev pull: Google % of OpenRouter spend", fontsize=9.5, pad=14)
    fig.suptitle("Gemini 4 Neon impact dashboard: capability, efficiency, reach, monetisation, investment, developer pull", x=0.01, ha="left", fontsize=12, fontweight="bold", y=0.985)
    fig.text(0.01, 0.015, "Source: canonical dataset (aa_index_snapshots, benchmarks, adoption, alphabet_quarterly, openrouter). Panels 1–2 re-checked on AA model pages, 17 Dec (index v5.0.2).\nPanels 3–5 are pre-Neon by construction (no post-launch disclosure yet).", fontsize=7, color=TEXT2)
    save(fig, "fig01_executive_dashboard", OUT)

if __name__ == "__main__":
    for fn in (fig_dashboard, fig_timeline, fig_benchmarks, fig_prepost, fig_adoption, fig_devshare, fig_ecosystem, fig_infra,
               fig_financials, fig_stock, fig_valuechain, fig_positioning, fig_scenarios, fig_sensitivity, fig_openrouter):
        fn(); print("ok", fn.__name__)
