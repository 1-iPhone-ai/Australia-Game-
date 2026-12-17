"""Assemble the canonical Markdown report and the print HTML (-> PDF) from
report/sections/*.md. Single source of truth: both outputs are produced from the
same section text, so the PDF and Markdown are substantively identical.

Conventions handled:
  [S0123]            -> numbered reference [n] (order of first appearance), linked to References
  [REL-05]           -> claim-ledger id (kept; styled)
  [[vendor claim]]   -> evidence tag
  {{fig:stem|cap}}   -> figure (SVG in PDF, PNG in Markdown)
  {{kpis}}           -> KPI tiles (HTML) / KPI table (Markdown)
"""
import csv, os, re, subprocess, sys, json, html
from collections import Counter, OrderedDict
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SEC = f"{ROOT}/report/sections"
REG = {r["source_id"]: r for r in csv.DictReader(open(f"{ROOT}/data/source_registry.csv"))}
REG.update({r["source_id"]: r for r in csv.DictReader(open(f"{ROOT}/data/source_registry_additions.csv"))})
TAGS = ["confirmed", "corroborated", "vendor claim", "estimate", "inference", "disputed", "forecast"]
TAGCLS = {"confirmed": "c", "corroborated": "co", "vendor claim": "vc", "estimate": "e", "inference": "i", "disputed": "d", "forecast": "f"}

KPIS = [  # (value, label, tag) — every value appears in the canonical dataset
    ("18 Nov 2026", "Gemini 4 Neon launch (gemini-4-neon); 4th Gemini 4 model in ~7 weeks", "confirmed"),
    ("$3 / $15", "API price per 1M input/output tokens (list, not promo); no free tier", "corroborated"),
    ("62 · #3–4", "AA Intelligence Index (xhigh, v5.0.2) vs Fable 5.2 65, GPT-6.3 Astra 64", "corroborated"),
    ("$6.44", "AA cost per index task (xhigh) vs Astra $6.13, Carbon $7.76, Fable 5.2 $26.54", "confirmed"),
    ("93.8%", "ARC-AGI-2 (ARC Prize verified), tied with Fable 5.2; Gemini 3 Pro was 31.1%", "confirmed"),
    ("100T", "API tokens in ~2 weeks after launch (Pichai)", "vendor claim"),
    ("$30.7B", "Google Cloud Q3 2026 revenue (+103% YoY), backlog $560.8B (pre-Neon)", "confirmed"),
    ("$195–205B", "Alphabet 2026 capex guidance; FCF negative in Q2 and Q3 2026", "corroborated"),
]

def load_sections():
    files = sorted(f for f in os.listdir(SEC) if f.endswith(".md"))
    return [(f, open(f"{SEC}/{f}").read().strip() + "\n") for f in files]

def appendix_verification():
    L = list(csv.DictReader(open(f"{ROOT}/data/claim_verification_ledger.csv")))
    v1 = Counter(r["verification_verdict"] for r in L if r["origin"] in ("research", "verifier_added"))
    v2 = Counter(r["remediation_verdict"] for r in L if r["origin"] == "remediation")
    cls = Counter((r["corrected_classification"] or r["research_classification"]) for r in L)
    tiers = Counter(r["tier"] for r in REG.values())
    t = ["# Appendix A. Evidence Registry and Verification Outcomes", "",
         "This appendix summarises the claim-level verification ledger (`data/claim_verification_ledger.csv`, one row per claim with its research classification, verifier verdict, corrections and sources) and the source registry (`data/source_registry.csv`).", "",
         "## A.1 Claims by origin", "", "| Origin | Claims |", "|---|---|"]
    for k, v in Counter(r["origin"] for r in L).most_common(): t.append(f"| {k.replace('_', ' ')} | {v} |")
    t += ["", "## A.2 First-pass independent verification (phase 3)", "",
          "Verifiers were instructed to try to refute each claim. Because the shared search budget ran out, \"unverified\" overwhelmingly means *not re-checked*, not *found false*. **No claim was refuted.**", "",
          "| Verdict | Claims |", "|---|---|"]
    for k, v in v1.most_common(): t.append(f"| {k.replace('_', ' ') or '—'} | {v} |")
    t += ["", "## A.3 Remediation and re-verification (phase 3b, 140 live searches)", "", "| Verdict | Items |", "|---|---|"]
    for k, v in v2.most_common(): t.append(f"| {k.replace('_', ' ')} | {v} |")
    t += ["", "## A.4 Claims by final evidence classification", "", "| Classification | Claims |", "|---|---|"]
    for k, v in cls.most_common(): t.append(f"| {k.replace('_', ' ')} | {v} |")
    t += ["", "## A.5 Source registry by tier", "", "| Tier | Unique sources | Definition |", "|---|---|---|"]
    D = {"primary": "Company / official domains (Google, DeepMind, OpenAI, Anthropic, Google Cloud)", "independent_eval": "Independent evaluators and trackers (Artificial Analysis, Vals, ARC Prize, Epoch, METR, OpenRouter)",
         "tier1_press": "Major financial and technology press", "secondary": "Other secondary coverage, aggregators, blogs, social posts"}
    for k, v in tiers.most_common(): t.append(f"| {k.replace('_', ' ')} | {v} | {D.get(k, '')} |")
    t += ["", "## A.6 Material corrections made during verification", "",
          "- **Neon pricing:** $3/$15 per 1M tokens is Neon's *list* price. The \"$2/$10 introductory, then $4/$20\" schedule applied to Argon and Carbon, not Neon.",
          "- **Neon cost vs Carbon:** Google's −32% cost-per-task claim compares with Artificial Analysis's independent ≈−17% ($6.44 vs $7.76). Google's launch post does also claim roughly 50–80% lower cost per task than unnamed top competitors (high setting, Vals Index and Agent Arena); this is a vendor claim with unnamed comparators; on AA's index Neon high ($3.74) is only about 7% below GPT-6.2 Astra ($4.00) and about 39% below GPT-6.3 Astra ($6.13).",
          "- **AA index 61 → 62:** this reflects an index-version change (v5.0.1 → v5.0.2), not a re-test.",
          "- **Infrastructure:** TPU 8t/8i (April 2026) replaced stale \"no v8\" findings. Ironwood HBM bandwidth was corrected to 7.37 TB/s. 2026 capex guidance follows the path $175–185B → $180–190B → $195–205B.",
          "- **Financials:** Q3 2026 net income $26.17B; equity-investment loss ≈$8.7B (not ≈$8.2B, and not attributable to SpaceX alone without a filing). First negative-FCF quarter: Q2 2026 (−$5.85B) rather than Q3.",
          "- **\"Code red\":** no 2026 OpenAI \"code red\" was found. The documented one followed Gemini 3 (18 Nov 2025), which shares Neon's calendar date, so the two are easy to conflate.", ""]
    P = list(csv.DictReader(open(f"{ROOT}/data/primary_source_verification_2026-12-17.csv")))
    t += ["## A.7 Primary-source check (17 December 2026)", "",
          "After network access to the primary hosts was opened, one agent per source fetched it directly (read-only GET requests) and checked the canonical data; a second agent independently re-fetched every contradicted or partial finding. Full results: `data/primary_source_verification_2026-12-17.csv`.", "",
          "| Source | Confirmed | Partially | Contradicted | Not found | Unreachable |", "|---|---|---|---|---|---|"]
    for src in dict.fromkeys(r["source"] for r in P):
        c = Counter(r["status"] for r in P if r["source"] == src)
        t.append(f"| {src} | {c['confirmed']} | {c['partially']} | {c['contradicted']} | {c['not_found']} | {c['unreachable']} |")
    rc = Counter(r["recheck"] for r in P if r["recheck"])
    t += ["", f"Re-check outcome: {rc['upheld']} discrepancies upheld and corrected in the report; {rc['not upheld']} not upheld (false alarms or already disclosed). SEC EDGAR rejected automated requests, LMArena now redirects to arena.ai (not on the allowed network) and abc.xyz returned HTTP 403 to a reachability test (no agent was assigned to it), so Alphabet financials and Arena scores remain sourced from secondary reporting.", ""]
    return "\n".join(t)

def appendix_gaps():
    g = open(f"{ROOT}/data/DATA_GAPS.md").read()
    g = re.sub(r"^# .*\n", "", g, count=1)
    g = re.sub(r"^## ", "## B.", g, flags=re.M)
    g = re.sub(r"^### ", "### ", g, flags=re.M)
    g = re.sub(r"^#### ", "#### ", g, flags=re.M)
    return "# Appendix B. Data Gaps and Conflicting Values\n\n" + g.strip() + "\n"

def appendix_files():
    rows = ["# Appendix C. Research Directory, Datasets and Models", "",
            "| Path | Content |", "|---|---|",
            "| `report/Gemini-4-Neon-Report.pdf` | Publication PDF (this document) |",
            "| `report/Gemini-4-Neon-Report.md` | Canonical Markdown report (same text as the PDF) |",
            "| `report/Executive-Summary.md` / `.pdf` | Standalone executive summary |",
            "| `report/sections/` | Chapter sources |",
            "| `dossiers/01–09` | Workstream research dossiers, each with an Independent Verification section |",
            "| `dossiers/10–14` | Remediation and re-verification dossiers |",
            "| `data/*.csv` | Canonical verified dataset (11 files) + `DATASET_README.md`, `DATA_GAPS.md` |",
            "| `data/claim_verification_ledger.csv` | Claim-level ledger (442 claims) |",
            "| `data/source_registry.csv` | Source registry (808 unique sources, tiered) plus `data/source_registry_additions.csv` (sources added in the 17 Dec primary-source check) |",
            "| `data/workstream_results.json`, `remediation_results.json` | Raw structured agent outputs |",
            "| `models/scenario_model.py` | 2026E–2030 scenario model (assumptions A1–A7) |",
            "| `models/scenario_outputs.{csv,json}`, `sensitivity_fcf2030.csv` | Model outputs |",
            "| `charts/*.svg`, `charts/*.png` | Vector and 220-dpi raster charts, generated by `build/charts.py` |",
            "| `build/` | Chart, ledger and report build scripts (reproducible) |",
            "| `visual-evidence/` | Empty: no screenshots could be captured (leaderboard hosts were blocked by the network policy) |", ""]
    return "\n".join(rows)

def build(mode, only=None):
    secs = load_sections()
    if only: secs = [x for x in secs if x[0].startswith(only)]
    else: secs += [("90-a.md", appendix_verification()), ("91-b.md", appendix_gaps()), ("92-c.md", appendix_files())]
    text = "\n\n".join(s for _, s in secs)
    # pandoc needs a blank line before a list that directly follows a paragraph line
    out = []
    for line in text.split("\n"):
        if re.match(r"^(\s{0,3}[-*] |\s{0,3}\d+\. )", line) and out and out[-1].strip() and not re.match(r"^(\s*[-*] |\s*\d+\. |\s*\|)", out[-1]):
            out.append("")
        out.append(line)
    text = "\n".join(out)
    # figure numbering in order of appearance
    fig_no = OrderedDict()
    def fig_sub(m):
        stem, cap = m.group(1).strip(), m.group(2).strip()
        cap = re.sub(r"^Figure\s+\d+[a-z]?\.\s*", "", cap)
        n = re.match(r"fig0?(\d+[a-z]?)", stem).group(1)
        rep = stem in fig_no
        fig_no.setdefault(stem, n)
        if rep: cap = cap + " (Repeated for reference.)"
        if mode == "md":
            return f"![Figure {n}. {cap}](../charts/{stem}.png)\n\n*Figure {n}. {cap}*"
        return f'<figure id="fig-{stem}"><img src="../charts/{stem}.svg" alt="Figure {n}"><figcaption><b>Figure {n}.</b> {html.escape(cap)}</figcaption></figure>'
    text = re.sub(r"\{\{fig:([^|}]+)\|([^}]*)\}\}", fig_sub, text)
    # in-text "Figure N" references are left as written by authors; renumber map recorded
    # citations
    ref_no = OrderedDict()
    def cite(m):
        sid = "S" + m.group(1)
        if sid not in REG: return f"[{sid}?]"
        if sid not in ref_no: ref_no[sid] = len(ref_no) + 1
        n = ref_no[sid]
        return f"[[{n}]](#ref-{n})" if mode == "md" else f'<sup class="cite"><a href="#ref-{n}">{n}</a></sup>'
    text = re.sub(r"\[S(\d{4})\]", cite, text)
    if mode == "html":
        text = re.sub(r"</sup>\s*<sup class=\"cite\">", '<span class="cs">,</span>', text)
    # evidence tags
    def tag(m):
        t = m.group(1).strip().lower()
        if t not in TAGCLS: return m.group(0)
        return f"*[{t}]*" if mode == "md" else f'<span class="ev ev-{TAGCLS[t]}">{t}</span>'
    text = re.sub(r"\[\[([a-z ]+)\]\]", tag, text)
    # claim ids
    if mode == "html":
        text = re.sub(r"\[((?:REL|TEC|CMP|ADO|ECO|INF|FIN|STR|IND|RA|RB|RC|RD|RE)-[A-Z0-9]+(?:-[A-Z0-9]+)?)\]", r'<span class="cid">\1</span>', text)
    # KPIs
    if mode == "md":
        k = "| Indicator | Value | Evidence |\n|---|---|---|\n" + "\n".join(f"| {l} | **{v}** | {t} |" for v, l, t in KPIS)
    else:
        k = '<div class="kpis">' + "".join(f'<div class="kpi"><div class="t">{t}</div><div class="v">{html.escape(v)}</div><div class="l">{html.escape(l)}</div></div>' for v, l, t in KPIS) + "</div>"
    text = text.replace("{{kpis}}", k)
    # references
    refs = ["# References", "", "Numbered in order of first citation. Each source carries its registry ID and tier. The full registry of sources consulted is in `data/source_registry.csv` (808) and `data/source_registry_additions.csv` (added in the 17 Dec primary-source check).", ""]
    for sid, n in ref_no.items():
        r = REG[sid]
        title = (r["title"] or r["domain"]).replace("|", "-").strip()
        meta = ", ".join(x for x in [r["publisher"], r["date"]] if x)
        if mode == "md":
            refs.append(f'<a id="ref-{n}"></a>{n}. {title}{" — " + meta if meta else ""}. <{r["url"]}> ({sid}; {r["tier"].replace("_", " ")})')
        else:
            refs.append(f'<p class="ref" id="ref-{n}"><span class="rn">{n}.</span> {html.escape(title)}{" — " + html.escape(meta) if meta else ""}. <a href="{html.escape(r["url"])}">{html.escape(r["url"][:110])}{"…" if len(r["url"]) > 110 else ""}</a> <span class="rid">{sid} · {r["tier"].replace("_", " ")}</span></p>')
    text += "\n\n" + "\n".join(refs if mode == "html" else [refs[0], ""] + [x + "  " for x in refs[1:]]) + "\n"
    return text, fig_no, ref_no

COVER = """<section class="cover"><div><div class="band"></div>
<div class="kicker">Institutional AI Research · December 2026</div>
<div class="title">Gemini 4 Neon</div>
<div class="sub"><b>Google's AI Leadership &amp; Strategic Impact</b><br>Technological advancement, ecosystem integration, competitive positioning and economic value creation</div></div>
<div class="meta">Information cutoff: 17 December 2026 · Forecast horizon: 2027–2030<br>
Evidence-graded: every material claim tagged <span class="ev ev-c">confirmed</span> <span class="ev ev-co">corroborated</span> <span class="ev ev-vc">vendor claim</span> <span class="ev ev-e">estimate</span> <span class="ev ev-i">inference</span> <span class="ev ev-d">disputed</span> <span class="ev ev-f">forecast</span><br>
Built from 14 research dossiers, an 11-file canonical dataset, a 442-claim verification ledger and an 808-source registry.<br>
Prepared with parallel AI research agents and independent verification; see Chapter 1 for methods and limitations.<br>
Not investment advice.</div><div class="band"></div></section>
"""

if __name__ == "__main__":
    md, figs, refs = build("md")
    title = "# Gemini 4 Neon: Google's AI Leadership & Strategic Impact\n\n*Technological Advancement, Ecosystem Integration, Competitive Positioning and Economic Value Creation*  \n*Information cutoff: 17 December 2026 · Forecast horizon 2027–2030 · Evidence-graded research report*\n\n"
    open(f"{ROOT}/report/Gemini-4-Neon-Report.md", "w").write(title + md)
    h, _, _ = build("html")
    open(f"{ROOT}/build/_report_body.md", "w").write(h)
    open(f"{ROOT}/build/_cover.html", "w").write(COVER)
    subprocess.run(["pandoc", f"{ROOT}/build/_report_body.md", "-f", "markdown+raw_html-implicit_figures-tex_math_dollars-tex_math_single_backslash", "-t", "html5", "-s", "--toc", "--toc-depth=2",
                    "--css", f"{ROOT}/build/report.css", "--metadata", "pagetitle=Gemini 4 Neon: Google's AI Leadership & Strategic Impact",
                    "--include-before-body", f"{ROOT}/build/_cover.html", "-o", f"{ROOT}/report/Gemini-4-Neon-Report.html"], check=True)
    json.dump({"figures": figs, "references": len(refs)}, open(f"{ROOT}/build/_assembly_manifest.json", "w"), indent=1)
    # standalone executive summary (same text as in the full report)
    if os.path.exists(f"{SEC}/00-executive-summary.md"):
        emd, _, _ = build("md", only="00")
        open(f"{ROOT}/report/Executive-Summary.md", "w").write(title.replace("research report*", "research report — Executive Summary*") + emd)
        eh, _, _ = build("html", only="00")
        open(f"{ROOT}/build/_exec_body.md", "w").write(eh)
        subprocess.run(["pandoc", f"{ROOT}/build/_exec_body.md", "-f", "markdown+raw_html-implicit_figures-tex_math_dollars-tex_math_single_backslash", "-t", "html5", "-s",
                        "--css", f"{ROOT}/build/report.css", "--metadata", "pagetitle=Gemini 4 Neon — Executive Summary",
                        "--include-before-body", f"{ROOT}/build/_cover.html", "-o", f"{ROOT}/report/Executive-Summary.html"], check=True)
    unknown = re.findall(r"\[S\d{4}\?\]", md)
    print("figures", len(figs), "refs", len(refs), "unknown cites", len(unknown))
