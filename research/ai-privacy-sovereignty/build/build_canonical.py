"""Build the canonical verified dataset, claim-verification ledger and source registry.

Inputs
  data/raw/NN-*.json                 research claims + datasets (one file per workstream)
  ledger/NN-*.verification.json      independent adversarial fact-check per workstream
  ledger/12-reverification.json      targeted re-verification (overrides earlier verdicts)

Rules
  refuted                -> claim excluded from canonical set (kept in ledger)
  corrected              -> corrected claim text / value / status replace the original
  unverifiable           -> kept, flagged verification='unverifiable'
  verified               -> kept
  dataset row 'remove'   -> dropped; 'corrected' -> corrected_value; 'unverifiable' -> flagged
  Workstreams 08 and 10 were re-researched after their fact-check (remediation pass); their
  original verdicts are applied only as notes and their verification is marked 'remediated'
  unless re-verified in 12-reverification.json or the final audit.
"""
import csv, glob, json, os, re
from collections import OrderedDict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REMEDIATED = {"08", "10"}


def load(p):
    with open(p) as f:
        return json.load(f)


def main():
    raw = sorted(glob.glob(f"{ROOT}/data/raw/*.json"))
    rever = {}
    # later override files win: 12 = high-stakes re-verification, 13 = audit of remediated workstreams,
    # 14 = final publication audit
    for rp in sorted(glob.glob(f"{ROOT}/ledger/1[2-9]-*.json")):
        for v in load(rp).get("verdicts", []):
            rever[v["claim_id"]] = v

    ledger, canonical_rows, sources = [], [], OrderedDict()
    os.makedirs(f"{ROOT}/data/canonical", exist_ok=True)
    stats = {}

    for path in raw:
        n = os.path.basename(path)[:2]
        d = load(path)
        vfile = glob.glob(f"{ROOT}/ledger/{n}-*.verification.json")
        vd = load(vfile[0]) if vfile else {"verdicts": [], "dataset_checks": []}
        verdicts = {v["claim_id"]: v for v in vd.get("verdicts", [])}
        ws = d.get("workstream", n)
        for c in d["claims"]:
            v = rever.get(c["id"]) or verdicts.get(c["id"]) or {}
            src = "reverification" if c["id"] in rever else ("fact-check" if v else "none")
            verdict = v.get("verdict", "not_checked")
            if n in REMEDIATED and c["id"] not in rever:
                verdict, src = "remediated", "remediation pass (re-researched after fact-check)"
            row = dict(c)
            row.update({
                "workstream": ws, "original_claim": c["claim"], "original_status": c.get("status"),
                "verification": verdict, "verification_source": src,
                "evidence_url": v.get("evidence_url", ""), "verifier_note": v.get("note", ""),
            })
            if verdict == "corrected":
                if v.get("corrected_claim"):
                    row["claim"] = v["corrected_claim"]
                if v.get("corrected_value") is not None:
                    row["value"] = v["corrected_value"]
                if v.get("corrected_status"):
                    row["status"] = v["corrected_status"]
            elif v.get("corrected_status") and verdict in ("verified", "unverifiable"):
                row["status"] = v["corrected_status"]
            row["in_canonical"] = verdict != "refuted"
            ledger.append(row)
            stats.setdefault(ws, {}).setdefault(verdict, 0)
            stats[ws][verdict] += 1
            for u in (c.get("source_url"), v.get("evidence_url")):
                if u and u.startswith("http") and u not in sources:
                    sources[u] = {"url": u, "title": c.get("source_title", "") if u == c.get("source_url") else "(verifier evidence)",
                                  "source_type": c.get("source_type", "") if u == c.get("source_url") else "",
                                  "first_cited_by": c["id"]}

        checks = {}
        for dc in vd.get("dataset_checks", []):
            checks[(dc.get("dataset"), str(dc.get("x")), str(dc.get("series")))] = dc
        for ds in d.get("datasets", []):
            for r in ds["rows"]:
                dc = checks.get((ds["name"], str(r.get("x")), str(r.get("series"))), {})
                verdict = dc.get("verdict", "not_checked")
                if n in REMEDIATED:
                    verdict = "remediated"
                if verdict == "remove":
                    continue
                value = r.get("value")
                if verdict == "corrected" and dc.get("corrected_value") is not None:
                    value = dc["corrected_value"]
                canonical_rows.append({
                    "workstream": ws, "dataset": ds["name"], "dataset_title": ds.get("title", ""),
                    "series": r.get("series"), "x": r.get("x"), "value": value, "unit": r.get("unit"),
                    "status": r.get("status"), "verification": verdict, "source_url": r.get("source_url"),
                    "note": (r.get("note") or "") + ((" | verifier: " + dc.get("note")) if dc.get("note") else ""),
                })
                u = r.get("source_url")
                if u and u.startswith("http") and u not in sources:
                    sources[u] = {"url": u, "title": ds.get("title", ""), "source_type": "dataset", "first_cited_by": ds["name"]}

    fields = ["id", "workstream", "claim", "status", "value", "unit", "year", "observe_or_infer", "confidence",
              "verification", "verification_source", "source_title", "source_url", "source_type", "evidence_url",
              "verifier_note", "original_status", "original_claim", "in_canonical"]
    with open(f"{ROOT}/ledger/claim_verification_ledger.csv", "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fields, extrasaction="ignore")
        w.writeheader()
        w.writerows(ledger)
    with open(f"{ROOT}/ledger/claim_verification_ledger.json", "w") as f:
        json.dump(ledger, f, indent=1)
    cfields = ["workstream", "dataset", "dataset_title", "series", "x", "value", "unit", "status", "verification", "source_url", "note"]
    with open(f"{ROOT}/data/canonical/canonical_dataset.csv", "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=cfields)
        w.writeheader()
        w.writerows(canonical_rows)
    with open(f"{ROOT}/ledger/source_registry.csv", "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=["n", "url", "domain", "title", "source_type", "first_cited_by"])
        w.writeheader()
        for i, s in enumerate(sources.values(), 1):
            dom = re.sub(r"^https?://(www\.)?", "", s["url"]).split("/")[0]
            w.writerow({"n": i, "domain": dom, **s})
    with open(f"{ROOT}/ledger/verification_summary.json", "w") as f:
        json.dump(stats, f, indent=1)
    print(f"claims={len(ledger)} canonical_rows={len(canonical_rows)} sources={len(sources)}")
    for k, v in stats.items():
        print(f"  {k}: {v}")


if __name__ == "__main__":
    main()
