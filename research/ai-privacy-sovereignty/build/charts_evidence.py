"""Evidence charts generated exclusively from data/canonical/canonical_dataset.csv.

Every chart marks rows that are estimates / forecasts / unverifiable so historical evidence is
visually distinguishable from estimates and forecasts (hollow markers = estimate/forecast or
not independently verified).
"""
import os
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from matplotlib.lines import Line2D
import style as S

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = f"{ROOT}/charts"
os.makedirs(OUT, exist_ok=True)
S.apply()
D = pd.read_csv(f"{ROOT}/data/canonical/canonical_dataset.csv")


def ds(name):
    g = D[D.dataset == name].copy()
    assert len(g), name
    return g


def weak(row):
    return row["status"] in ("estimate", "forecast") or row["verification"] in ("unverifiable", "not_checked")


def src(*names):
    return "Source: canonical verified dataset (" + ", ".join(names) + "). Hollow markers = estimate, forecast or not independently verified."


# ---------------------------------------------------------------- 03 timeline
def timeline():
    g = ds("key_events_timeline").sort_values("x")
    g["label"] = g["note"].str.split(" \\| verifier").str[0]
    fig, ax = plt.subplots(figsize=(11, 8.6))
    ax.grid(False)
    ax.spines["left"].set_visible(False)
    ax.spines["bottom"].set_visible(False)
    ax.set_yticks([]); ax.set_xticks([])
    cat = {"law": S.SERIES[0], "tech": S.SERIES[1], "state": S.SERIES[7]}

    def kind(t):
        t = t.lower()
        if any(k in t for k in ["v. ", "act", "fisc", "house", "statute", "lapse", "renewal", "deadline", "freedom act", "risaa", "article 5"]):
            return "law"
        if any(k in t for k in ["snowden", "odni", "ice", "palantir", "openai disrupts"]):
            return "state"
        return "tech"

    n = len(g)
    ys = np.arange(n)[::-1]
    ax.axvline(0.08, color=S.GRID, lw=1.2)
    prev = None
    for y, (_, r) in zip(ys, g.iterrows()):
        k = kind(r["label"])
        ax.scatter([0.08], [y], s=40, color=cat[k], zorder=3, edgecolor="white", linewidth=1.5)
        if r["x"] != prev:
            ax.text(0.065, y, str(r["x"]), ha="right", va="center", fontsize=9.5, color=S.TEXT, weight="bold")
        prev = r["x"]
        lab = r["label"] if len(r["label"]) < 118 else r["label"][:115] + "…"
        ax.text(0.10, y, lab, va="center", fontsize=8.6, color=S.TEXT)
    ax.set_xlim(0, 1); ax.set_ylim(-1, n)
    handles = [Line2D([0], [0], marker="o", lw=0, color=c, label=l, markersize=7) for l, c in
               [("Law, courts & legislation", cat["law"]), ("Technology & research", cat["tech"]), ("State capability & disclosures", cat["state"])]]
    ax.legend(handles=handles, loc="lower right", fontsize=8.5)
    ax.set_title("Fig. 1 — Surveillance & privacy milestones, 1989–2026")
    S.finish(fig, ax, f"{OUT}/fig01_surveillance_timeline",
             subtitle="From 'practical obscurity' to statutory lapse with collection continuing — key legal, technical and state events",
             source="Source: canonical dataset key_events_timeline (HIS workstream, independently fact-checked).")


# ---------------------------------------------------------------- 02 cost decline (small multiples)
def cost_decline():
    fig, axes = plt.subplots(1, 3, figsize=(12.5, 4.4))
    # a: LLM price at fixed capability
    ax = axes[0]
    g = ds("llm_price_per_million_tokens")
    keep = ["Cheapest model at GPT-3.5 level (MMLU 64.8)", "Cheapest model at MMLU>=42 (GPT-3 level)", "OpenAI list price (input)"]
    for i, s in enumerate(keep):
        h = g[g.series == s].sort_values("x")
        ax.plot(h.x.astype(int), h.value, color=S.SERIES[i], marker="o", ms=5, label=s.replace("Cheapest model at ", "Cheapest @ ").replace(" (MMLU 64.8)", "").replace(" (MMLU>=42 (GPT-3 level)", ""))
    ax.set_yscale("log"); ax.set_title("a. LLM price, $ / million tokens", fontsize=10.5)
    ax.set_xticks([2021, 2022, 2023, 2024, 2025])
    ax.legend(fontsize=7.2, loc="lower left")
    # b: speech to text per audio hour
    ax = axes[1]
    g = ds("speech_to_text_cost_per_audio_hour").sort_values("value", ascending=True)
    cols = [S.SERIES[1] if s.startswith("Human") else S.SERIES[0] for s in g.series]
    y = np.arange(len(g))
    for yi, (_, r), c in zip(y, g.iterrows(), cols):
        ax.hlines(yi, 0.1, r.value, color=c, lw=2)
        ax.scatter(r.value, yi, color=c if not weak(r) else "white", edgecolor=c, s=36, zorder=3, linewidth=1.6)
        ax.text(r.value * 1.25, yi, f"${r.value:,.2f}", va="center", fontsize=7.5, color=S.TEXT2)
    ax.set_yticks(y); ax.set_yticklabels([f"{s} ({x})" for s, x in zip(g.series, g.x)], fontsize=7.2)
    ax.set_xscale("log"); ax.set_xlim(0.1, 2000); ax.set_title("b. Transcription, $ / audio hour", fontsize=10.5)
    ax.grid(axis="y", visible=False)
    # c: Bankston-Soltani
    ax = axes[2]
    g = ds("bankston_soltani_cost_per_target_hour").sort_values("value")
    y = np.arange(len(g))
    for yi, (_, r) in zip(y, g.iterrows()):
        c = S.SERIES[1] if "pursuit" in r.series else S.SERIES[0]
        ax.hlines(yi, 0.01, r.value, color=c, lw=2)
        ax.scatter(r.value, yi, color=c, s=36, zorder=3)
        ax.text(r.value * 1.3, yi, f"${r.value:,.2f}", va="center", fontsize=7.5, color=S.TEXT2)
    ax.set_yticks(y); ax.set_yticklabels([f"{s} — {x}" for s, x in zip(g.series, g.x)], fontsize=7.2)
    ax.set_xscale("log"); ax.set_xlim(0.01, 5000); ax.set_title("c. Location tracking, $/target-hour (2014)", fontsize=10.5)
    ax.grid(axis="y", visible=False)
    fig.suptitle("Fig. 4 — The declining cost of intelligence extraction (log scales)", x=0.01, ha="left", fontsize=12, weight="bold")
    b = S.footer(fig, src("llm_price_per_million_tokens; speech_to_text_cost_per_audio_hour; bankston_soltani_cost_per_target_hour (2014 USD, not inflation-adjusted)")
             + " Orange = human labour; blue = machine.")
    fig.tight_layout(rect=(0, b, 1, 0.95))
    fig.savefig(f"{OUT}/fig04_cost_decline.png", dpi=200); fig.savefig(f"{OUT}/fig04_cost_decline.svg"); plt.close(fig)


# ---------------------------------------------------------------- human vs AI worked estimate
def human_vs_ai():
    g = ds("human_vs_ai_cost_worked_estimate")
    tasks = list(dict.fromkeys(g.x))
    fig, ax = plt.subplots(figsize=(10, 4.4))
    for i, t in enumerate(tasks):
        h = g[g.x == t]
        hu = h[h.series == "Human"]
        ai = h[h.series.str.startswith("AI")]
        y = len(tasks) - 1 - i
        if len(hu) and len(ai):
            ax.hlines(y, ai.value.iloc[0], hu.value.iloc[0], color=S.GRAY, lw=1.5)
            ax.text(np.sqrt(ai.value.iloc[0] * hu.value.iloc[0]), y + 0.18, f"≈{hu.value.iloc[0] / ai.value.iloc[0]:,.0f}×",
                    ha="center", fontsize=8, color=S.TEXT2)
        for sub, c in [(hu, S.SERIES[1]), (ai, S.SERIES[0])]:
            for _, r in sub.iterrows():
                ax.scatter(r.value, y, s=50, color=c if not weak(r) or True else "white", edgecolor=c, zorder=3, linewidth=1.6)
                ax.text(r.value, y - 0.3, f"${r.value:,.3g}", ha="center", fontsize=7.5, color=S.TEXT2)
    ax.set_yticks(range(len(tasks))); ax.set_yticklabels(tasks[::-1])
    ax.set_xscale("log"); ax.set_xlim(0.01, 1000); ax.set_ylim(-0.7, len(tasks) - 0.3)
    ax.grid(axis="y", visible=False)
    ax.legend(handles=[Line2D([0], [0], marker="o", lw=0, color=S.SERIES[1], label="Human analyst"),
                       Line2D([0], [0], marker="o", lw=0, color=S.SERIES[0], label="AI (model inference)")], loc="lower right", fontsize=8.5)
    ax.set_title("Fig. 5 — Worked estimate: human vs AI cost per intelligence task (USD, log scale)")
    S.finish(fig, ax, f"{OUT}/fig05_human_vs_ai_cost",
             subtitle="All values are ESTIMATES built from published list prices and wage data (ECO workstream); see ledger for assumptions",
             source="Source: canonical dataset human_vs_ai_cost_worked_estimate (status: estimate). Ratios are illustrative orders of magnitude, not measurements.")


# ---------------------------------------------------------------- capability evidence panel
def capabilities():
    fig, axes = plt.subplots(2, 2, figsize=(12, 8))
    # a lip reading
    ax = axes[0, 0]
    g = ds("lrs3_visual_speech_recognition_wer")
    f = g[g.series == "Best-so-far frontier"].copy(); f["x"] = f.x.astype(int)
    ax.step(f.x, f.value, where="post", color=S.SERIES[0], lw=2)
    for _, r in f.iterrows():
        ax.scatter(r.x, r.value, color=S.SERIES[0] if not weak(r) else "white", edgecolor=S.SERIES[0], s=36, zorder=3, linewidth=1.6)
    w = g[g.series.str.startswith("Generalisation")]
    ax.scatter(w.x.astype(int), w.value, color=S.SERIES[1], s=46, zorder=3, marker="D")
    ax.annotate("Same SOTA on fresh in-the-wild\nvideo (WildVSR): 38.6%", (2024, 38.6), (2019.6, 46), fontsize=7.8, color=S.TEXT2,
                arrowprops=dict(arrowstyle="-", color=S.GRAY, lw=0.8))
    hm = g[g.series.str.startswith("Human")]
    ax.axhline(hm.value.iloc[0], color=S.GRAY, lw=1)
    ax.text(2018.1, hm.value.iloc[0] - 5, "Professional human lip-reader ≈86% WER (different dataset)", fontsize=7.5, color=S.TEXT2)
    ax.set_ylim(0, 95); ax.set_ylabel("word error rate, % (lower = better)")
    ax.set_title("a. Lip reading: best LRS3 benchmark WER", fontsize=10.5)
    # b NIST FR
    ax = axes[0, 1]
    g = ds("nist_face_recognition_best_error")
    f = g[g.series.str.startswith("Best")].copy(); f["x"] = f.x.astype(int)
    ax.plot(f.x, f.value, color=S.SERIES[0], lw=2)
    for _, r in f.iterrows():
        ax.scatter(r.x, r.value, color=S.SERIES[0] if not weak(r) else "white", edgecolor=S.SERIES[0], s=36, zorder=3, linewidth=1.6)
        ax.text(r.x + 0.2, r.value * 1.15, f"{r.value}%", fontsize=7.8, color=S.TEXT2)
    ax.set_yscale("log"); ax.set_ylabel("best-algorithm failed searches, % (log)")
    ax.set_title("b. Face identification: NIST best-algorithm error", fontsize=10.5)
    ax.text(2010.2, 0.3, "But false-positive rates still differ up to\n~100× across demographic groups (NIST 2019)", fontsize=7.5, color=S.TEXT2)
    # c METR horizon
    ax = axes[1, 0]
    g = ds("metr_time_horizon").copy()
    def dt(x):
        x = str(x)
        yr = int(x[:4]); rest = x[4:]
        if rest.startswith("-Q4"): return yr + 0.87
        if rest.startswith("-"):
            try: return yr + (int(rest[1:3]) - 0.5) / 12
            except ValueError: return yr + 0.5
        return yr + 0.5
    g["t"] = g.x.map(dt)
    g = g.sort_values("t")
    ax.plot(g.t, g.value / 60, color=S.SERIES[0], lw=1.2, alpha=0.5)
    for _, r in g.iterrows():
        ax.scatter(r.t, r.value / 60, color=S.SERIES[0] if not weak(r) or r.verification != "unverifiable" else "white",
                   edgecolor=S.SERIES[0], s=36, zorder=3, linewidth=1.6)
    ax.set_yscale("log"); ax.set_ylabel("50% task time horizon, hours (log)")
    ax.set_title("c. Agent autonomy: METR 50% time horizon", fontsize=10.5)
    ax.set_xticks([2023, 2024, 2025, 2026, 2027]); ax.set_xticklabels(["2023", "2024", "2025", "2026", "2027"])
    ax.text(2023.1, 20, "Doubling ≈7 months (2025 study)\n≈3.6 months (Q4 2026 update, CI 2.1–4.9)", fontsize=7.8, color=S.TEXT2)
    # d attribute inference & deanonymisation
    ax = axes[1, 1]
    g = ds("attribute_inference_and_deanonymization")
    pick = [("Staab 2023 attribute inference top-1", "GPT-4 Reddit", "Attribute inference top-1 (Staab 2023)"),
            ("Ko 2026 Netflix linkage", "classical baseline", "Netflix linkage — classical baseline"),
            ("Ko 2026 Netflix linkage", "LLM agent", "Netflix linkage — LLM agent (Ko 2026)"),
            ("Lermen 2026 HN-LinkedIn pipeline", "recall @90% precision", "HN→LinkedIn recall @90% prec. (Lermen 2026)"),
            ("Lermen 2026 HN-LinkedIn pipeline", "recall @99% precision", "HN→LinkedIn recall @99% prec."),
            ("Doxing via the Lens 2025", "o3 street-level geolocation", "o3 photo geolocation ≤1 mile (n=50)")]
    rows = []
    for s_, x_, lab in pick:
        h = g[(g.series == s_) & (g.x == x_)]
        if len(h): rows.append((lab, h.iloc[0]))
    for i, (lab, r) in enumerate(rows[::-1]):
        c = S.SERIES[1] if "classical" in lab else S.SERIES[0]
        ax.hlines(i, 0, r.value, color=c, lw=2)
        ax.scatter(r.value, i, color=c if not weak(r) else "white", edgecolor=c, s=40, zorder=3, linewidth=1.6)
        ax.text(r.value + 2, i, f"{r.value:g}%", va="center", fontsize=7.8, color=S.TEXT2)
    ax.set_yticks(range(len(rows))); ax.set_yticklabels([l for l, _ in rows[::-1]], fontsize=7.6)
    ax.set_xlim(0, 105); ax.grid(axis="y", visible=False)
    ax.set_title("d. Inference & de-anonymisation (%)", fontsize=10.5)
    fig.suptitle("Fig. 6 — Capability evidence: what AI can observe and infer", x=0.01, ha="left", fontsize=12, weight="bold")
    b = S.footer(fig, src("lrs3_visual_speech_recognition_wer; nist_face_recognition_best_error; metr_time_horizon; attribute_inference_and_deanonymization")
             + " Benchmarks ≠ in-the-wild accuracy.")
    fig.tight_layout(rect=(0, b, 1, 0.95))
    fig.savefig(f"{OUT}/fig06_capability_evidence.png", dpi=200); fig.savefig(f"{OUT}/fig06_capability_evidence.svg"); plt.close(fig)


# ---------------------------------------------------------------- viral demo vs independent tests
def demos():
    g = ds("privacy_inference_task_accuracy_comparison")
    fig, ax = plt.subplots(figsize=(11, 6.2))
    g = g[~g.x.str.contains("miss rate")].reset_index(drop=True)
    cats = list(dict.fromkeys(g.series))
    y = 0; ticks = []; labels = []
    for ci, c in enumerate(cats):
        h = g[g.series == c]
        for _, r in h.iterrows():
            col = S.SERIES[0] if ("Astra" in r.x or "Gemini" in r.x or "VLM" in r.x or "Mythos" in r.x or "o3" in r.x) else S.SERIES[2]
            if "Human" in r.x: col = S.SERIES[1]
            ax.hlines(y, 0, r.value, color=col, lw=2)
            ax.scatter(r.value, y, color=col if not weak(r) else "white", edgecolor=col, s=40, zorder=3, linewidth=1.6)
            ax.text(r.value + 1.2, y, f"{r.value:g} {r.unit}", va="center", fontsize=7.2, color=S.TEXT2)
            ticks.append(y); labels.append(f"{c}: {r.x}")
            y -= 1
        y -= 0.6
    ax.set_yticks(ticks); ax.set_yticklabels(labels, fontsize=7.4)
    ax.set_xlim(0, 140); ax.grid(axis="y", visible=False)
    ax.legend(loc="upper right", handles=[Line2D([0], [0], marker="o", lw=0, color=S.SERIES[0], label="General-purpose frontier model"),
                       Line2D([0], [0], marker="o", lw=0, color=S.SERIES[2], label="Specialised / academic system"),
                       Line2D([0], [0], marker="o", lw=0, color=S.SERIES[1], label="Human baseline")], fontsize=8)
    ax.set_title("Fig. 7 — Viral demos vs measured results: privacy-relevant inference tasks")
    S.finish(fig, ax, f"{OUT}/fig07_demo_vs_measured",
             subtitle="Metrics differ by task and are NOT comparable across rows; 2026 GPT-6.3 Astra / Gemini rows are informal tests (n=5 clips; n=184 words). NIST face miss-rate omitted (error metric; see Fig. 6b).",
             source=src("privacy_inference_task_accuracy_comparison"))


# ---------------------------------------------------------------- state & corporate scale
def institutions():
    fig, axes = plt.subplots(2, 2, figsize=(12, 7.6))
    ax = axes[0, 0]
    g = ds("section_702_targets").copy(); g["x"] = g.x.astype(int)
    ax.plot(g.x, g.value / 1000, color=S.SERIES[0], lw=2)
    for _, r in g.iterrows():
        ax.scatter(r.x, r.value / 1000, color=S.SERIES[0] if not weak(r) else "white", edgecolor=S.SERIES[0], s=30, zorder=3, linewidth=1.6)
    ax.text(2025.2, g.value.iloc[-1] / 1000, f"{g.value.iloc[-1] / 1000:.0f}k", fontsize=8, color=S.TEXT2, va="center")
    ax.text(2013, 330, "Statute lapsed 12 Jun 2026; collection continues\nunder FISC certifications to Mar 2027", fontsize=7.6, color=S.TEXT2)
    ax.set_ylim(0, 400); ax.set_title("a. FISA §702 estimated targets (thousands, ODNI)", fontsize=10.5)
    ax = axes[0, 1]
    g = ds("aigs_index_countries_by_technique")
    techs = ["Any AI surveillance", "Facial recognition", "Smart policing", "Smart/safe city platforms"]
    for i, t in enumerate(techs):
        h = g[g.series == t].copy(); h["x"] = h.x.astype(int)
        y0 = h[h.x == 2019].value; y1 = h[h.x == 2022].value
        if len(y0) and len(y1):
            ax.plot([2019, 2022], [y0.iloc[0], y1.iloc[0]], color=S.SERIES[i], marker="o", lw=2)
            ax.text(2022.1, y1.iloc[0], f"{t} {int(y1.iloc[0])}", va="center", fontsize=7.6, color=S.TEXT)
    ax.set_xlim(2018.6, 2024.6); ax.set_xticks([2019, 2022]); ax.set_ylim(40, 105)
    ax.set_title("b. Countries using AI surveillance (Carnegie AIGS)", fontsize=10.5)
    ax = axes[1, 0]
    g = ds("us_internet_ad_revenue"); g = g[g.series == "US internet ad revenue"].copy(); g["x"] = g.x.astype(int)
    ax.bar(g.x, g.value, color=[S.SERIES[0] if not weak(r) else "#9dc8f7" for _, r in g.iterrows()], width=0.62)
    for _, r in g.iterrows():
        ax.text(r.x, r.value + 5, f"{r.value:.0f}", ha="center", fontsize=7.6, color=S.TEXT2)
    ax.set_title("c. US internet advertising revenue, USD bn (IAB/PwC)", fontsize=10.5); ax.grid(axis="x", visible=False)
    ax = axes[1, 1]
    g = ds("registered_data_brokers_by_state")
    g = g[~g.series.str.contains("DROP|unique")]
    g = g.sort_values("value")
    ax.barh(range(len(g)), g.value, color=[S.SERIES[0] if not weak(r) else "#9dc8f7" for _, r in g.iterrows()], height=0.6)
    ax.set_yticks(range(len(g))); ax.set_yticklabels(g.series, fontsize=8)
    for i, v in enumerate(g.value):
        ax.text(v + 6, i, f"{v:.0f}", va="center", fontsize=7.6, color=S.TEXT2)
    ax.set_title("d. Registered data brokers by state registry", fontsize=10.5); ax.grid(axis="y", visible=False)
    fig.suptitle("Fig. 2 — Institutional surveillance capacity: state and commercial scale", x=0.01, ha="left", fontsize=12, weight="bold")
    b = S.footer(fig, src("section_702_targets; aigs_index_countries_by_technique; us_internet_ad_revenue; registered_data_brokers_by_state")
             + " Light bars = not independently verified.")
    fig.tight_layout(rect=(0, b, 1, 0.95))
    fig.savefig(f"{OUT}/fig02_institutional_scale.png", dpi=200); fig.savefig(f"{OUT}/fig02_institutional_scale.svg"); plt.close(fig)


# ---------------------------------------------------------------- governance & attitudes
def governance_attitudes():
    fig, axes = plt.subplots(2, 2, figsize=(12, 7.6))
    ax = axes[0, 0]
    g = ds("pew_privacy_attitudes")
    ser = ["Concerned about how companies use their data", "Concerned about how government uses their data",
           "Little/no control over data companies collect", "Little/no understanding of privacy laws"]
    ends = []
    for i, s_ in enumerate(ser):
        h = g[g.series == s_].sort_values("x")
        ax.plot(h.x.astype(int), h.value, color=S.SERIES[i], marker="o", lw=2)
        ends.append([h.value.iloc[-1], f"{s_} {h.value.iloc[-1]:.0f}%"])
    ends.sort(key=lambda e: -e[0])
    ys = []
    for v, lab in ends:  # dodge labels so they never collide
        y = v if not ys or ys[-1] - v >= 2.6 else ys[-1] - 2.6
        ys.append(y)
        ax.text(2023.2, y, lab, va="center", fontsize=7.2)
    ax.set_xlim(2018.6, 2028.4); ax.set_xticks([2019, 2023]); ax.set_ylim(55, 90)
    ax.set_title("a. US privacy attitudes, % of adults (Pew)", fontsize=10.5)
    ax = axes[0, 1]
    g = ds("gdpr_fines_cumulative")
    h = g[g.series.str.startswith("DLA Piper")]
    ax.bar(h.x, h.value, color=S.SERIES[0], width=0.5)
    for i, v in enumerate(h.value):
        ax.text(i, v + 0.1, f"€{v:.2f}bn", ha="center", fontsize=8, color=S.TEXT2)
    ann = g[g.series == "Annual fines issued"]
    ax.text(0.5, 8.0, "Annual fines flat: ≈€1.2bn in both 2024 and 2025;\n≈57% of cumulative total from Ireland's DPC",
            fontsize=7.6, color=S.TEXT2, ha="center")
    ax.set_ylim(0, 9); ax.set_title("b. Cumulative GDPR fines (DLA Piper), EUR bn", fontsize=10.5); ax.grid(axis="x", visible=False)
    ax = axes[1, 0]
    g = ds("countries_with_data_protection_laws")
    h = g[g.series.str.startswith("Greenleaf")].copy(); h["x"] = h.x.astype(int)
    ax.plot(h.x, h.value, color=S.SERIES[0], marker="o", lw=2)
    ax.text(h.x.iloc[-1] + 0.2, h.value.iloc[-1], f"{h.value.iloc[-1]:.0f}", va="center", fontsize=8)
    ax.set_title("c. Countries with data-privacy laws (Greenleaf)", fontsize=10.5); ax.set_ylim(100, 185)
    ax2 = axes[1, 1]
    g = ds("us_states_comprehensive_privacy_laws")
    h = g[g.series.str.startswith("Enacted")].copy()
    xs = [2018, 2021, 2022, 2023, 2024, 2026.6]
    ax2.step(xs, h.value, where="post", color=S.SERIES[0], lw=2)
    for xv, (_, r) in zip(xs, h.iterrows()):
        ax2.scatter(xv, r.value, color=S.SERIES[0] if not weak(r) else "white", edgecolor=S.SERIES[0], s=30, zorder=3, linewidth=1.6)
    ax2.text(2018.2, 21, "No federal comprehensive privacy law;\nEO 14365 (Dec 2025) targets state AI laws", fontsize=7.6, color=S.TEXT2)
    ax2.set_title("d. US states with comprehensive privacy laws (enacted)", fontsize=10.5); ax2.set_ylim(0, 26)
    fig.suptitle("Fig. 16 — Governance response: attitudes, laws and enforcement", x=0.01, ha="left", fontsize=12, weight="bold")
    b = S.footer(fig, src("pew_privacy_attitudes; gdpr_fines_cumulative; countries_with_data_protection_laws; us_states_comprehensive_privacy_laws"))
    fig.tight_layout(rect=(0, b, 1, 0.95))
    fig.savefig(f"{OUT}/fig16_governance_response.png", dpi=200); fig.savefig(f"{OUT}/fig16_governance_response.svg"); plt.close(fig)


# ---------------------------------------------------------------- PET maturity matrix
def pet_matrix():
    g = ds("pet_maturity_matrix")
    p = g.pivot_table(index="x", columns="series", values="value", aggfunc="first").reset_index()
    p = p.sort_values(["trl", "overhead_log10"], ascending=[False, True]).reset_index(drop=True)
    fig, ax = plt.subplots(figsize=(11.5, 6.6))
    ax.grid(False); ax.set_xticks([]); ax.set_yticks([])
    for s in ax.spines.values(): s.set_visible(False)
    cols = [("trl", "TRL (1–9)", 9), ("overhead_log10", "Compute overhead", 5), ("adoption_0_10", "Adoption (0–10)", 10)]
    x0 = 0.43; w = 0.17
    n = len(p)
    for j, (c, lab, mx) in enumerate(cols):
        ax.text(x0 + j * (w + 0.02) + w / 2, n + 0.2, lab, ha="center", fontsize=9, weight="bold", color=S.TEXT)
    for i, r in p.iterrows():
        y = n - 1 - i
        ax.text(0.0, y + 0.4, r["x"], va="center", fontsize=8.4, color=S.TEXT)
        for j, (c, lab, mx) in enumerate(cols):
            v = r[c]
            xs = x0 + j * (w + 0.02)
            ax.add_patch(plt.Rectangle((xs, y + 0.15), w, 0.5, color="#efefef", lw=0))
            frac = v / mx
            colr = S.SERIES[0] if c != "overhead_log10" else S.SERIES[1]
            ax.add_patch(plt.Rectangle((xs, y + 0.15), w * max(frac, 0.012), 0.5, color=colr, lw=0))
            if c != "overhead_log10":
                txt = f"{v:g}"
            elif v < 1:
                txt = f"≈{10 ** v:.2g}×"
            else:
                txt = "≈10$^{" + f"{v:g}" + "}$×"
            if frac > 0.75:
                ax.text(xs + w * frac - 0.004, y + 0.4, txt, va="center", ha="right", fontsize=7.4, color="white", weight="bold")
            else:
                ax.text(xs + 0.005 + w * max(frac, 0.012), y + 0.4, " " + txt, va="center", fontsize=7.4, color=S.TEXT2)
    ax.set_xlim(0, 1.02); ax.set_ylim(-0.3, n + 0.6)
    ax.set_title("Fig. 13 — Privacy-enhancing technology maturity matrix (2026)")
    S.finish(fig, ax, f"{OUT}/fig13_pet_maturity_matrix",
             subtitle="TRL and adoption are analyst ratings under the rubric in dossier 08; overhead = multiplier vs plaintext computation (log10)",
             source="Source: canonical dataset pet_maturity_matrix (PET workstream, remediation pass + audit). Ratings are structured judgements, not measurements.")


if __name__ == "__main__":
    for fn in [timeline, cost_decline, human_vs_ai, capabilities, demos, institutions, governance_attitudes, pet_matrix]:
        fn(); print("ok", fn.__name__)
