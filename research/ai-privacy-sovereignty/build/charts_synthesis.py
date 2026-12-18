"""Framework, scenario and conceptual charts.

Quantitative panels read ONLY from the synthesis/scenario JSON files, which are themselves
derived from the canonical verified dataset (scores are analyst judgements under rubrics
documented in the synthesis Markdown). Conceptual diagrams (fig01, fig12) carry no data.
"""
import json, os, textwrap
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch
from matplotlib.colors import LinearSegmentedColormap, ListedColormap
import style as S

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = f"{ROOT}/charts"
S.apply()
J = lambda p: json.load(open(f"{ROOT}/{p}"))
S1, S2, S3, SC = J("synthesis/S1-economics.json"), J("synthesis/S2-sovereignty-power.json"), \
    J("synthesis/S3-retro-architecture-governance.json"), J("scenarios/scenarios.json")

DIV = LinearSegmentedColormap.from_list("div", ["#ec4647", "#f5a3a3", "#efefef", "#84b9f3", "#1757ac"])
SEQ = LinearSegmentedColormap.from_list("seq", ["#f4f8fd", "#cce3fd", "#84b9f3", "#338ced", "#1757ac", "#0e3d7e"])


def heat(ax, M, rows, cols, cmap, vmin, vmax, fmt="{:+d}", note=None, txt_thresh=0.62):
    ax.grid(False)
    ax.imshow(M, cmap=cmap, vmin=vmin, vmax=vmax, aspect="auto")
    ax.set_xticks(range(len(cols))); ax.set_xticklabels(cols, fontsize=8.4)
    ax.set_yticks(range(len(rows))); ax.set_yticklabels(rows, fontsize=8.6)
    ax.tick_params(length=0)
    for s in ax.spines.values(): s.set_visible(False)
    for i in range(M.shape[0]):
        for j in range(M.shape[1]):
            v = M[i, j]
            if np.isnan(v):
                ax.text(j, i, "n/a", ha="center", va="center", fontsize=8, color=S.TEXT2); continue
            norm = abs((v - (vmin + vmax) / 2) / ((vmax - vmin) / 2)) if cmap is DIV else (v - vmin) / (vmax - vmin)
            ax.text(j, i, fmt.format(int(v)) if float(v).is_integer() else f"{v:g}", ha="center", va="center", fontsize=9,
                    color="white" if norm > txt_thresh else S.TEXT, weight="bold")
    ax.set_xticks(np.arange(-.5, len(cols)), minor=True); ax.set_yticks(np.arange(-.5, len(rows)), minor=True)
    ax.grid(which="minor", color="white", linewidth=2); ax.tick_params(which="minor", length=0)


# --------------------------------------------------------------- fig01 conceptual transition
def fig01():
    fig, ax = plt.subplots(figsize=(12, 5.6))
    ax.set_xlim(0, 12); ax.set_ylim(0, 6); ax.axis("off")
    stages = [("Collection", "2000–2012", "Web logs, social media,\nsmartphones, CCTV.\nConstraint: storage &\nlegal process"),
              ("Aggregation", "2008–2018", "Cloud, data brokers,\nadtech RTB, bulk\nprograms (§215/§702).\nConstraint: analyst labour"),
              ("Machine\nperception", "2014–2022", "CNN face search (20×\nmore accurate 2014–18),\nASR transcription.\nConstraint: narrow tasks"),
              ("Interpretation &\ninference", "2023–2026", "LLM attribute inference,\nde-anonymisation $1–4,\nagent dossiers ~$100.\nConstraint: law, access,\nbase rates"),
              ("Retrospective &\ncontinuous", "2027– (forecast)", "Agents re-reading\narchives; always-on\nwearable capture.\nConstraint: retention\n& purpose limits")]
    w, gap = 2.05, 0.3
    for i, (t, era, d) in enumerate(stages):
        x = 0.25 + i * (w + gap)
        fc = S.SEQ[min(1 + i, 6)]
        ec = "#0e3d7e"
        style = "round,pad=0.02,rounding_size=0.12"
        ax.add_patch(FancyBboxPatch((x, 2.0), w, 2.7, boxstyle=style, fc=fc, ec="none", alpha=0.95 if i < 4 else 0.35))
        if i == 4:
            ax.add_patch(FancyBboxPatch((x, 2.0), w, 2.7, boxstyle=style, fc="none", ec=ec, ls=(0, (4, 3)), lw=1.2))
        tc = "white" if i in (2, 3) else S.TEXT
        ax.text(x + w / 2, 4.38, t, ha="center", va="top", fontsize=10.2, weight="bold", color=tc)
        ax.text(x + w / 2, 3.68, era, ha="center", va="top", fontsize=8.2, color=tc, style="italic")
        ax.text(x + w / 2, 3.3, d, ha="center", va="top", fontsize=7.7, color=tc, linespacing=1.35)
        if i < 4:
            ax.annotate("", (x + w + gap - 0.02, 3.35), (x + w + 0.02, 3.35), arrowprops=dict(arrowstyle="-|>", color="#0e3d7e", lw=1.4))
    # transitions band
    trans = ["Mass collection → mass interpretation", "Reactive investigation → continuous monitoring",
             "Human analysis → autonomous analysis", "Information retrieval → information inference",
             "Contemporaneous → retrospective extraction"]
    for i, t in enumerate(trans):
        ax.text(0.3 + (i % 3) * 3.95, 1.35 - (i // 3) * 0.45, "▸ " + t, fontsize=8.6, color=S.TEXT)
    ax.text(0.25, 5.55, "Fig. 3 — From mass data collection to mass data interpretation", fontsize=12, weight="bold", color=S.TEXT)
    ax.text(0.25, 5.15, "Each stage removed the binding constraint of the previous one; AI's distinctive contribution is the collapse of "
            "interpretation cost, not new collection", fontsize=8.8, color=S.TEXT2)
    ax.text(0.25, 0.12, "Conceptual synthesis (no plotted data). Stage dates are approximate eras; figures cited are from the claim ledger "
            "[HIS-25, AGT-07, AGT-10, AGT-17]. Dashed stage = forecast.", fontsize=7, color=S.TEXT2)
    fig.savefig(f"{OUT}/fig03_collection_to_interpretation.png", dpi=200, bbox_inches="tight")
    fig.savefig(f"{OUT}/fig03_collection_to_interpretation.svg", bbox_inches="tight"); plt.close(fig)


# --------------------------------------------------------------- fig07 retroactive vulnerability
def fig07():
    R = S3["retroactive"]
    cols = [("exposure_scale_0_5", "Exposure\nscale"), ("ai_extractability_2026_0_5", "AI extract-\nability 2026"),
            ("ai_extractability_2030_0_5", "AI extract-\nability 2030 (f)"), ("reconstruction_reliability_0_5", "Reconstruction\nreliability"),
            ("individual_control_0_5", "Individual\ncontrol")]
    M = np.array([[r[c] for c, _ in cols] for r in R], dtype=float)
    fig, ax = plt.subplots(figsize=(10, 4.9))
    heat(ax, M, [r["data_type"] for r in R], [l for _, l in cols], SEQ, 0, 5, fmt="{:d}")
    ax.xaxis.tick_top()
    ax.set_title("Fig. 8 — Retroactive privacy vulnerability by data type (0–5)")
    S.finish(fig, ax, f"{OUT}/fig08_retroactive_vulnerability",
             subtitle="High exposure and rising extractability meet low individual control; reconstruction reliability is limited by what the source actually captured (resolution, angle, gaps) and by confabulation risk. (f) = forecast",
             source="Source: synthesis/S3-retro-architecture-governance.json (analyst scores under the S3 rubric, post-review). Claim IDs per row in the JSON.")


# --------------------------------------------------------------- fig08 actor power / asymmetry
def fig08():
    A = S2["actor_power"]
    cols = [("data_access", "Data\naccess"), ("compute", "Compute"), ("intelligence_systems", "Intelligence\nsystems"),
            ("distribution", "Distri-\nbution"), ("legal_authority", "Legal\nauthority")]
    A = sorted(A, key=lambda a: -(a["data_access"] + a["legal_authority"]))
    M = np.array([[a[c] for c, _ in cols] for a in A], dtype=float)
    net = np.array([[np.nan if a["net_change_2020_2026"] is None else a["net_change_2020_2026"]] for a in A], dtype=float)
    fig, (ax, ax2) = plt.subplots(1, 2, figsize=(11, 5.6), gridspec_kw={"width_ratios": [5, 1.25]})
    heat(ax, M, [a["actor"] for a in A], [l for _, l in cols], SEQ, 0, 5, fmt="{:d}")
    ax.xaxis.tick_top()
    heat(ax2, net, [""] * len(A), ["Net change\n2020–26"], DIV, -2, 2)
    ax2.set_yticks([]); ax2.xaxis.tick_top()
    ax.set_title("Fig. 11 — Institutional vs individual information asymmetry: resources by actor (0–5)")
    S.finish(fig, ax, f"{OUT}/fig11_actor_power_asymmetry",
             subtitle="Intelligence systems are the most evenly distributed resource; data and legal authority the least — so cheap intelligence amplifies existing data/authority asymmetries",
             source="Source: synthesis/S2-sovereignty-power.json (analyst scores; S2 rubric; R3 post-review). Final assessment raises liberal-democratic governments as data buyers; criminal net change unknown (evidence censored).")


# --------------------------------------------------------------- fig09 economics framework
def fig09():
    F = S1["framework"]
    M = np.array([[f["individuals_score"], f["corporations_score"], f["governments_score"]] for f in F], dtype=float)
    fig, ax = plt.subplots(figsize=(8.4, 4.9))
    heat(ax, M, [f["dimension"] for f in F], ["Individuals", "Corporations", "Governments"], DIV, -2, 2)
    ax.xaxis.tick_top()
    ax.set_title("Fig. 9 — Economics of Intelligence & Surveillance: net effect of AI by actor (−2…+2)")
    S.finish(fig, ax, f"{OUT}/fig09_economics_framework",
             subtitle="Individuals are net negative on five of six dimensions; institutions gain most on retention and scalability — the 'Capture Gap' in direction (magnitude unmeasured)",
             source="Source: synthesis/S1-economics.json (analyst judgement under S1 rubric; criminals not scored: no measured data). Red = net loss, blue = net gain.")


# --------------------------------------------------------------- fig10 four dimensions
def fig10():
    D = S2["four_dimensions"]
    fig, ax = plt.subplots(figsize=(10, 4.6))
    y = np.arange(len(D))[::-1]
    for yi, d in zip(y, D):
        ax.barh(yi + 0.17, d["strengthening_score"], height=0.3, color=S.SERIES[0])
        ax.barh(yi - 0.17, -d["weakening_score"], height=0.3, color=S.SERIES[7])
        mech = d.get("weakening_mechanism_only")
        if mech and mech != d["weakening_score"]:
            ax.barh(yi - 0.17, -mech, height=0.3, fill=False, edgecolor=S.SERIES[7], lw=1, ls=(0, (3, 2)))
        ax.text(5.6, yi, f"net {d['net_score']:+d}", va="center", fontsize=9.5, weight="bold",
                color=S.TEXT)
        ax.text(7.0, yi, d["confidence"].replace(" (direction), ", " direction /\n").replace(" (magnitude)", " magnitude"), va="center", fontsize=7.4, color=S.TEXT2)
    ax.set_yticks(y); ax.set_yticklabels([d["dimension"] for d in D])
    ax.axvline(0, color=S.TEXT2, lw=0.8)
    ax.set_xlim(-5.6, 9.5); ax.set_xticks(range(-5, 6)); ax.set_xticklabels([str(abs(t)) for t in range(-5, 6)])
    ax.text(-2.8, len(D) - 0.35, "◀ weakening (0–5)", fontsize=8.5, color=S.SERIES[7], ha="center")
    ax.text(2.5, len(D) - 0.35, "strengthening (0–5) ▶", fontsize=8.5, color=S.SERIES[0], ha="center")
    ax.text(7.0, len(D) - 0.35, "confidence", fontsize=8.5, color=S.TEXT2)
    ax.grid(axis="y", visible=False)
    ax.set_title("Fig. 10 — The Four (+1) Dimensions of Individual Sovereignty: does AI strengthen or weaken each?")
    S.finish(fig, ax, f"{OUT}/fig10_four_dimensions",
             subtitle="Solid = documented evidence; dashed outline = mechanism-only weakening where evidence is censored. Associational sovereignty is a provisional fifth dimension proposed in review.",
             source="Source: synthesis/S2-sovereignty-power.json (rubric-scored, post-review R3). Scores are structured judgements, not measurements.")


# --------------------------------------------------------------- fig12 architectures (conceptual)
def fig12():
    fig, axes = plt.subplots(1, 2, figsize=(12.5, 5.6))
    def box(ax, x, y, w, h, t, fc, tc=S.TEXT, fs=8.4):
        ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.02,rounding_size=0.08", fc=fc, ec="none"))
        ax.text(x + w / 2, y + h / 2, t, ha="center", va="center", fontsize=fs, color=tc, linespacing=1.3)
    def arrow(ax, a, b, c="#0e3d7e", ls="-"):
        ax.annotate("", b, a, arrowprops=dict(arrowstyle="-|>", color=c, lw=1.3, ls=ls))
    for ax in axes:
        ax.set_xlim(0, 10); ax.set_ylim(0, 10); ax.axis("off")
    a = axes[0]
    a.text(0, 9.6, "A. Centralised (status quo)", fontsize=11, weight="bold")
    box(a, 0.2, 6.6, 2.4, 1.6, "Person\n(device, posts,\ncamera feeds)", "#cce3fd")
    box(a, 3.8, 6.2, 2.8, 2.4, "Provider cloud\nplaintext data +\nlong-lived memory\n+ model inference", "#1757ac", "white")
    box(a, 7.4, 8.0, 2.4, 1.2, "Advertisers /\ndata brokers", "#f9c9a9")
    box(a, 7.4, 6.2, 2.4, 1.2, "Government\nrequests / purchase", "#f9c9a9")
    box(a, 7.4, 4.4, 2.4, 1.2, "Breach / insider", "#f9c9a9")
    box(a, 3.8, 2.6, 2.8, 1.6, "Public web & archives\n(scraped; inference\nby anyone)", "#efefef")
    arrow(a, (2.6, 7.4), (3.8, 7.4)); arrow(a, (6.6, 7.8), (7.4, 8.5)); arrow(a, (6.6, 7.3), (7.4, 6.8)); arrow(a, (6.6, 6.8), (7.4, 5.0))
    arrow(a, (1.4, 6.6), (3.8, 3.6), c=S.GRAY)
    a.text(0.2, 1.4, "Protection rests on institutional promises:\npolicy, contract, regulator. Every arrow is a policy choice.", fontsize=8.4, color=S.TEXT2)
    b = axes[1]
    b.text(0, 9.6, "B. Privacy-preserving intelligence stack", fontsize=11, weight="bold")
    box(b, 0.2, 6.2, 3.0, 2.4, "Person's device\non-device model (TRL 9)\nlocal memory & keys\nE2EE incl. backups", "#cce3fd")
    box(b, 4.2, 7.3, 2.9, 1.5, "Attested stateless\nprivate cloud (TEE)\nverifiable, breakable", "#338ced", "white")
    box(b, 4.2, 5.2, 2.9, 1.5, "Agent gateway: scoped,\nlogged, purpose-bound\npermissions (TRL 6)", "#84b9f3")
    box(b, 7.7, 7.3, 2.2, 1.5, "Services receive\nZK proofs, not data\n(TRL 8)", "#b6d5f8")
    box(b, 7.7, 5.2, 2.2, 1.5, "Aggregates via\nDP / federated\nlearning (TRL 9)", "#b6d5f8")
    box(b, 4.2, 2.6, 2.9, 1.6, "Public web & archives\nUNPROTECTED by any PET\n→ needs law on inference", "#fde2e2")
    arrow(b, (3.2, 8.0), (4.2, 8.0)); arrow(b, (3.2, 6.6), (4.2, 6.0)); arrow(b, (7.1, 8.0), (7.7, 8.0)); arrow(b, (7.1, 6.0), (7.7, 6.0))
    arrow(b, (1.6, 6.2), (4.2, 3.4), c=S.SERIES[7], ls="--")
    b.text(0.2, 1.4, "Technically enforceable per channel (transit, compute, proofs, aggregates);\nnot for inference from already-public data or post-authorisation misuse.", fontsize=8.4, color=S.TEXT2)
    fig.suptitle("Fig. 14 — Centralised vs privacy-preserving AI architectures", x=0.01, ha="left", fontsize=12, weight="bold")
    fig.text(0.01, 0.01, "Conceptual diagram. TRL values from the PET maturity matrix (dossier 08, audited); see Fig. 13 and S3 architecture table.", fontsize=7, color=S.TEXT2)
    fig.tight_layout(rect=(0, 0.03, 1, 0.95))
    fig.savefig(f"{OUT}/fig14_architectures.png", dpi=200); fig.savefig(f"{OUT}/fig14_architectures.svg"); plt.close(fig)


# --------------------------------------------------------------- fig13 governance comparison
def fig13():
    G = S3["governance"]
    jur = ["EU", "US best-practice states (CA/IL/TX composite)", "China", "UK", "Australia", "US federal"]
    dims = ["data_subject_rights", "biometric_protection", "government_surveillance_limits", "commercial_collection_limits",
            "ai_specific_rules", "enforcement_strength", "retention_and_deletion", "model_level_safeguards"]
    lab = {d: d.replace("_", " ").replace("government surveillance limits", "gov't surveillance limits").capitalize().replace("Ai specific", "AI-specific").replace("Model level", "Model-level") for d in dims}
    M = np.full((len(jur), len(dims)), np.nan)
    for g in G:
        if g["jurisdiction"] in jur and g["dimension"] in dims:
            M[jur.index(g["jurisdiction"]), dims.index(g["dimension"])] = g["score_0_3"]
    tot = np.nansum(M[:, :6], axis=1)
    fig, ax = plt.subplots(figsize=(12, 4.6))
    heat(ax, M, [f"{j.replace(' (CA/IL/TX composite)', ' (CA/IL/TX)')}  [{int(t)}/18]" for j, t in zip(jur, tot)],
         ["\n".join(textwrap.wrap(lab[d], 14)) for d in dims], SEQ, 0, 3, fmt="{:d}", txt_thresh=0.55)
    ax.xaxis.tick_top()
    ax.set_title("Fig. 15 — Global privacy & AI governance comparison (0 = none … 3 = strong)")
    S.finish(fig, ax, f"{OUT}/fig15_governance_comparison",
             subtitle="Bracketed totals = core six dimensions /18. Strong commercial rules coexist with weak limits on state surveillance (China, UK); model-level safeguards are weak everywhere",
             source="Source: synthesis/S3-retro-architecture-governance.json (rubric in S3 §3; verifier corrections applied). Scores are structured judgements from the REG and GAP workstreams.")


# --------------------------------------------------------------- fig14 scenarios
def fig14():
    P, C, Q = SC["probabilities"], SC["model_central"], SC["model_p10_p90"]
    years = ["2030", "2035", "2040"]
    names = [("expansion", "Sovereignty Expansion", S.SERIES[0]), ("uneven", "Uneven Sovereignty", S.SERIES[3]),
             ("dominance", "Surveillance Dominance", S.SERIES[7])]
    fig, (ax, ax2) = plt.subplots(1, 2, figsize=(12.5, 4.8), gridspec_kw={"width_ratios": [1.25, 1]})
    for k, (key, lab, col) in enumerate(names):
        for i, yv in enumerate(years):
            x = i + (k - 1) * 0.24
            lo, hi = P[yv][key]
            ax.add_patch(plt.Rectangle((x - 0.09, lo * 100), 0.18, (hi - lo) * 100, color=col, alpha=0.22, lw=0))
            ql, qh = Q[yv][key]
            ax.vlines(x, ql * 100, qh * 100, color=col, lw=2)
            ax.scatter(x, C[yv][key] * 100, color=col, s=36, zorder=3, edgecolor="white", linewidth=1)
            if i == 2:
                ax.text(x + 0.12, C[yv][key] * 100, f"{C[yv][key] * 100:.0f}%", fontsize=7.6, va="center", color=S.TEXT2)
        ax.plot([i + (k - 1) * 0.24 for i in range(3)], [C[y][key] * 100 for y in years], color=col, lw=1, alpha=0.6, label=lab)
    ax.set_xticks(range(3)); ax.set_xticklabels(years); ax.set_ylim(0, 80); ax.set_ylabel("probability, %")
    ax.legend(fontsize=8, loc="upper right")
    ax.set_title("a. Global: central, model P10–P90 (line), judgement range (band)", fontsize=10)
    R = SC["regional"]
    regs = [("EU", "EU"), ("US", "US"), ("UK_Australia", "UK / Australia"), ("China", "China")]
    for i, (rk, rl) in enumerate(regs):
        c = R[rk]["model_central"]["2035"]
        left = 0
        for key, lab, col in names:
            v = c[key] * 100
            ax2.barh(i, v, left=left, color=col, height=0.55, edgecolor="white", linewidth=2)
            if v > 7:
                ax2.text(left + v / 2, i, f"{v:.0f}", ha="center", va="center", fontsize=8.5, color="white" if key != "uneven" else S.TEXT, weight="bold")
            left += v
    ax2.set_yticks(range(len(regs))); ax2.set_yticklabels([r[1] for r in regs]); ax2.invert_yaxis()
    ax2.set_xlim(0, 100); ax2.grid(axis="y", visible=False)
    ax2.set_title("b. Regional central probabilities, 2035 (%)", fontsize=10)
    fig.suptitle("Fig. 17 — Strategic scenarios 2030–2040: structured-judgement probabilities", x=0.01, ha="left", fontsize=12, weight="bold")
    b = S.footer(fig, "Source: scenarios/scenarios.json — 8-driver structured expert-judgement model with Monte Carlo over weights, inertia and prior (post-review R3). "
                 "FORECASTS, not statistical estimates; ranges exclude regime shocks (a US security emergency moves 2035 Dominance from ~29% to ~52%).")
    fig.tight_layout(rect=(0, b, 1, 0.94))
    fig.savefig(f"{OUT}/fig17_scenarios.png", dpi=200); fig.savefig(f"{OUT}/fig17_scenarios.svg"); plt.close(fig)


# --------------------------------------------------------------- fig15 empowerment vs control
def fig15():
    A = [a for a in S2["actor_power"]]
    fig, ax = plt.subplots(figsize=(9.5, 6.2))
    xs = np.array([a["intelligence_systems"] + a["compute"] for a in A], dtype=float)
    ys = np.array([a["data_access"] + a["legal_authority"] for a in A], dtype=float)
    seen = {}
    for a, x, y in zip(A, xs, ys):
        k = (x, y); off = seen.get(k, 0); seen[k] = off + 1
        col = S.SERIES[1] if a["actor"] == "Individuals" else S.SERIES[0]
        ax.scatter(x, y, s=70, color=col, zorder=3, edgecolor="white", linewidth=1.5)
        ax.text(x + 0.12, y + 0.18 - off * 0.38, a["actor"], fontsize=8.4, color=S.TEXT, va="center")
    ax.axhline(5, color=S.GRAY, lw=0.8); ax.axvline(5, color=S.GRAY, lw=0.8)
    ax.set_xlim(2.5, 11); ax.set_ylim(0, 11)
    ax.set_xlabel("Empowerment: intelligence systems + compute (0–10)")
    ax.set_ylabel("Control: data access + legal authority (0–10)")
    ax.text(10.9, 10.6, "capable & controlling", ha="right", fontsize=8, color=S.TEXT2, style="italic")
    ax.text(10.9, 0.3, "capable but exposed", ha="right", fontsize=8, color=S.TEXT2, style="italic")
    ax.annotate("Individuals gained intelligence access\nbut not data or authority — the\n'sovereignty paradox'", (5, 2), (6.2, 1.2),
                fontsize=8, color=S.TEXT2, arrowprops=dict(arrowstyle="-", color=S.GRAY, lw=0.8))
    ax.set_title("Fig. 12 — Individual empowerment vs institutional control (2026)")
    S.finish(fig, ax, f"{OUT}/fig12_empowerment_vs_control",
             subtitle="Each actor positioned by summed resource scores; AI narrows the horizontal gap far more than the vertical one",
             source="Source: synthesis/S2-sovereignty-power.json actor_power scores (analyst judgement, 0–5 per resource, summed). Positions are ordinal, not measured.")


if __name__ == "__main__":
    for fn in [fig01, fig07, fig08, fig09, fig10, fig12, fig13, fig14, fig15]:
        fn(); print("ok", fn.__name__)
