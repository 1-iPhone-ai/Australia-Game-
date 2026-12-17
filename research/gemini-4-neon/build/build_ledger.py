"""Builds the claim-level verification ledger and source registry from the
structured workflow outputs (original research + independent verification +
remediation). Deterministic: no judgement added here beyond mapping verdicts."""
import json, csv, os, re
from urllib.parse import urlparse
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ws = json.load(open(f"{ROOT}/data/workstream_results.json"))
rem_path = f"{ROOT}/data/remediation_results.json"
rem = json.load(open(rem_path)) if os.path.exists(rem_path) else []

rows, sources = [], {}
def addsrc(url, title="", publisher="", date="", ws_code=""):
    if not url or not url.startswith("http"): return
    s = sources.setdefault(url, {"url": url, "title": title, "publisher": publisher, "date": date,
                                 "domain": urlparse(url).netloc.replace("www.", ""), "workstreams": set()})
    if title and not s["title"]: s["title"] = title
    if date and not s["date"]: s["date"] = date
    s["workstreams"].add(ws_code)

for w in ws:
    code = w["code"]; d = w["dossier"]; v = w.get("verification") or {}
    for s in d.get("sources", []): addsrc(s.get("url"), s.get("title",""), s.get("publisher",""), s.get("date",""), code)
    vmap = {x["id"]: x for x in v.get("verdicts", [])}
    for f in d["findings"] + [dict(m, _missed=True) for m in v.get("missed_findings", [])]:
        vv = vmap.get(f["id"], {})
        for u in f.get("source_urls", []) + vv.get("source_urls", []) : addsrc(u, ws_code=code)
        rows.append({
            "claim_id": f["id"], "workstream": code, "origin": "verifier_added" if f.get("_missed") else "research",
            "claim": f["claim"], "research_classification": f["classification"], "research_confidence": f.get("confidence",""),
            "verification_verdict": vv.get("verdict", "added_by_verifier" if f.get("_missed") else "not_checked"),
            "corrected_claim": vv.get("corrected_claim",""), "corrected_classification": vv.get("corrected_classification",""),
            "verification_evidence": vv.get("evidence",""), "remediation_verdict": "", "remediation_note": "",
            "source_urls": " | ".join(f.get("source_urls", [])), "notes": f.get("notes",""),
        })
for r in rem:
    res = r.get("result") or {}
    for it in res.get("items", []):
        for u in it.get("source_urls", []): addsrc(u, ws_code=r["code"])
        rows.append({"claim_id": it["id"], "workstream": r["code"], "origin": "remediation", "claim": it["claim"],
            "research_classification": it.get("classification",""), "research_confidence": "",
            "verification_verdict": "", "corrected_claim": "", "corrected_classification": "", "verification_evidence": "",
            "remediation_verdict": it["verdict"], "remediation_note": (it.get("value","") + (" | as of " + it["as_of"] if it.get("as_of") else "") + (" | " + it.get("notes","") if it.get("notes") else "")).strip(" |"),
            "source_urls": " | ".join(it.get("source_urls", [])), "notes": it.get("topic","")})

with open(f"{ROOT}/data/claim_verification_ledger.csv", "w", newline="") as fh:
    wr = csv.DictWriter(fh, fieldnames=list(rows[0].keys())); wr.writeheader(); wr.writerows(rows)
TIER = lambda dom: ("primary" if any(k in dom for k in ["blog.google","google.com","deepmind","abc.xyz","sec.gov","openai.com","anthropic.com","x.com/sundar","googleblog","cloud.google"]) else
    "independent_eval" if any(k in dom for k in ["artificialanalysis","lmarena","vals.ai","arcprize","epoch.ai","metr","openrouter","swebench","tbench"]) else
    "tier1_press" if any(k in dom for k in ["reuters","bloomberg","cnbc","ft.com","wsj","theinformation","axios","fortune","theverge","techcrunch","venturebeat","apnews","nytimes","9to5google","arstechnica","wired","businessinsider","spglobal","marketwatch","barrons"]) else "secondary")
with open(f"{ROOT}/data/source_registry.csv", "w", newline="") as fh:
    wr = csv.writer(fh); wr.writerow(["source_id","domain","tier","title","publisher","date","workstreams","url"])
    for i, s in enumerate(sorted(sources.values(), key=lambda s: (s["domain"], s["url"])), 1):
        wr.writerow([f"S{i:04d}", s["domain"], TIER(s["domain"] + urlparse(s["url"]).path), s["title"], s["publisher"], s["date"], ";".join(sorted(x for x in s["workstreams"] if x)), s["url"]])
from collections import Counter
print(len(rows), "claims;", len(sources), "sources")
print(Counter(r["verification_verdict"] for r in rows)); print(Counter(r["remediation_verdict"] for r in rows if r["remediation_verdict"]))
print(Counter(TIER(urlparse(u).netloc + urlparse(u).path) for u in sources))
