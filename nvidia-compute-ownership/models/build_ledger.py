"""Build the claim-verification ledger and source registry from the research workflow journal and work/*.md notes.
Usage: python3 build_ledger.py <journal.jsonl>"""
import csv
import glob
import json
import os
import re
import sys
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..")
DATA = os.path.join(ROOT, "data")


def load(journal):
    started, research, verify = {}, {}, {}
    for line in open(journal):
        d = json.loads(line)
        if d["type"] == "started":
            started[d["key"]] = d["label"]
        elif d["type"] == "result" and isinstance(d.get("result"), dict):
            lab = started.get(d["key"], "")
            ws = lab.split(":", 1)[-1]
            (research if lab.startswith("research:") else verify if lab.startswith("verify:") else {})[ws] = d["result"]
    return research, verify


def main(journal):
    research, verify = load(journal)
    rows, missed = [], []
    for ws, r in research.items():
        v = verify.get(ws, {})
        verdicts = {x.get("id"): x for x in v.get("verdicts", [])}
        for c in r.get("claims", []):
            vd = verdicts.get(c.get("id"), {})
            rows.append(dict(
                claim_id=c.get("id"), workstream=ws,
                claim=c.get("claim", ""),
                researcher_category=c.get("category", c.get("evidence_type", "")),
                researcher_confidence=c.get("confidence", ""),
                source=c.get("source", c.get("source_url", c.get("sources", ""))),
                verdict=vd.get("verdict", "not verified (verifier pending)" if ws not in verify else "no verdict returned"),
                final_category=vd.get("final_category", ""),
                corrected_claim=vd.get("corrected_claim", ""),
                verifier_evidence=vd.get("evidence", vd.get("notes", vd.get("reason", ""))),
                verifier_source=vd.get("source", vd.get("source_url", vd.get("sources", ""))),
            ))
        for m in v.get("missed_material_facts", []):
            missed.append(dict(workstream=ws, fact=m if isinstance(m, str) else json.dumps(m)))
    for r in rows:
        for k, val in r.items():
            if isinstance(val, (list, dict)):
                r[k] = "; ".join(map(str, val)) if isinstance(val, list) else json.dumps(val)
    with open(os.path.join(DATA, "claim_verification_ledger.csv"), "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
    with open(os.path.join(DATA, "verifier_added_facts.csv"), "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=["workstream", "fact"]); w.writeheader(); w.writerows(missed)
    json.dump({ws: v.get("overall_assessment", "") for ws, v in verify.items()},
              open(os.path.join(DATA, "verifier_assessments.json"), "w"), indent=1)

    # source registry: every URL cited in work notes, ledger and transcript
    url_re = re.compile(r"https?://[^\s\)\]\>\"'|,]+")
    reg = {}
    for f in sorted(glob.glob(os.path.join(ROOT, "work", "*.md"))):
        name = os.path.basename(f)[:-3]
        for line in open(f, encoding="utf-8", errors="ignore"):
            for u in url_re.findall(line):
                u = u.rstrip(".;:")
                e = reg.setdefault(u, dict(url=u, domain=re.sub(r"^www\.", "", u.split("/")[2]), cited_in=set(), context=""))
                e["cited_in"].add(name)
                if not e["context"]:
                    e["context"] = re.sub(r"\s+", " ", url_re.sub("", line)).strip(" -*|:")[:220]
    for r in rows:
        for u in url_re.findall(str(r["source"]) + " " + str(r["verifier_source"])):
            u = u.rstrip(".;:")
            e = reg.setdefault(u, dict(url=u, domain=re.sub(r"^www\.", "", u.split("/")[2]), cited_in=set(), context=r["claim"][:220]))
            e["cited_in"].add("ledger:" + r["claim_id"])
    primary = ("sec.gov", "nvidia.com", "investor.nvidia.com", "nvidianews.nvidia.com", "blogs.nvidia.com", "bis.gov", "federalregister.gov",
               "congress.gov", "house.gov", "senate.gov", "federalreserve.gov", "bls.gov", "fred.stlouisfed.org", "oracle.com", "coreweave.com",
               "micron.com", "amd.com", "investor.", "ir.")
    def tier(dom):
        if any(dom.endswith(p) or dom.startswith(p) for p in primary):
            return "primary (filing, company, government)"
        if any(k in dom for k in ("bloomberg", "reuters", "ft.com", "wsj", "cnbc", "theinformation", "semafor", "nytimes", "economist", "washingtonpost", "axios", "fortune", "barrons", "marketwatch")):
            return "tier-1 press"
        if any(k in dom for k in ("nber", "aeaweb", "jstor", "doi.org", "ssrn", "arxiv", "oup.com", "uchicago", "mit.edu", "harvard")):
            return "academic"
        return "secondary (aggregator, trade press, blog)"
    out = []
    for e in reg.values():
        out.append(dict(url=e["url"], domain=e["domain"], source_tier=tier(e["domain"]),
                        cited_in="; ".join(sorted(e["cited_in"])), context=e["context"]))
    out.sort(key=lambda x: (x["source_tier"], x["domain"]))
    with open(os.path.join(DATA, "source_registry.csv"), "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(out[0].keys())); w.writeheader(); w.writerows(out)

    print("claims", len(rows), "by workstream", Counter(r["workstream"] for r in rows))
    print("verdicts", Counter(r["verdict"] for r in rows))
    print("final categories", Counter(r["final_category"] for r in rows))
    print("missed facts", len(missed), "sources", len(out), Counter(x["source_tier"] for x in out))


if __name__ == "__main__":
    main(sys.argv[1])
