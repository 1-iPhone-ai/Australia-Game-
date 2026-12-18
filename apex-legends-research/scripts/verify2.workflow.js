export const meta = {
  name: 'apex-verify-gapfill2',
  description: 'Independent claim verification of a stratified sample of gap-fill-2 rows (S12-S31 profiles, ALGS, population, ranked, equipment, technical)',
  phases: [{ title: 'Verify', detail: '9 independent verifiers, <=14 searches each' }],
}
const BASE = '/home/user/Australia-Game-/apex-legends-research'
const CAP = 14
const LABELS = ['V10-seasons-s12-s31','V11-legend-changes-g2','V12-weapon-changes-g2','V13-patches-g2','V14-algs-g2','V15-population-g2','V16-ranked-g2','V17-equipment-g2','V18-technical-perks-g2']
const RET = { type: 'object', properties: { label: { type: 'string' }, searches_run: { type: 'number' },
  counts: { type: 'object', additionalProperties: { type: 'number' } }, contradictions: { type: 'array', items: { type: 'string' } },
  systematic_issues: { type: 'array', items: { type: 'string' } } }, required: ['label', 'searches_run', 'counts'] }
const P = (label) => `You are an INDEPENDENT fact-checker for an evidence-first Apex Legends history database. Today is 2026-12-18; the current season is Season 31 "Cipher" (began 2026-11-03).

Claims to check: ${BASE}/verification/claims_${label}.json (a list of {row_id, dataset, claim, recorded_status, recorded_source_url}). These rows were written by other researchers from web-search summaries; some are wrong. Your job is to try to REFUTE or confirm each using NEW searches, preferably NOT the recorded source. Do not trust the claim because it sounds plausible; do not use model memory as evidence.

HARD BUDGET: WebSearch is a shared, limited resource. Issue AT MOST ${CAP} WebSearch calls in total (count them). Plan first: group claims that one query can settle (same season/patch/event), choose queries that name the exact entity + season/date + a preferred site (ea.com patch notes, apexlegends.fandom.com, liquipedia.net/apexlegends, dotesports, dexerto, esports.gg, steamdb/steamcharts). Prioritise numeric and date claims, and claims where the recorded status is OFFICIAL_CONFIRMED or CORROBORATED (overconfident labels are the worst error). Claims you cannot reach in budget get verdict NOT_CHECKED (no search). Never fabricate a URL: evidence_url must be a URL that a search result actually returned.

Verdict values: CONFIRMED (an independent result states the same fact incl. numbers/dates), PARTIALLY_CONFIRMED (core right, some field/number/date/attribution differs or only approximate; say which in note), CONTRADICTED (an independent result states something different; put it in correct_value), UNVERIFIABLE (searched, nothing usable), NOT_CHECKED.
Check carefully: season numbers vs names, date vs season windows (S12 2022-02-08, S13 2022-05-10, S14 2022-08-09, S15 2022-11-01, S16 2023-02-14, S17 2023-05-09, S18 2023-08-08, S19 2023-10-31, S20 2024-02-13, S21 2024-05-07, S22 2024-08-06, S23 2024-11-05, S24 2025-02-11, S25 2025-05-06, S26 2025-08-05, S27 2025-11-04, S28 2026-02-10, S29 2026-05-05, S30 2026-08-04, S31 2026-11-03 - verify rather than assume if a claim depends on them), announced vs live changes, buff/nerf direction, tracker/scope/window attached to statistics, Steam CCU vs other population metrics.

Output: write ${BASE}/verification/${label}.json = a JSON list with ONE object per claim (every claim in the file, same row_id): {row_id, dataset, verdict, correct_value (null unless CONTRADICTED/PARTIAL, then a short string with the right value), evidence_url, independent_of_original_source (true/false/null), note (<=40 words)}. Validate the JSON with python3. Also list in 'systematic_issues' any pattern you notice (e.g. all dates off by a day in one dataset). Return the small summary; label must be '${label}'; counts = number of claims per verdict.`

phase('Verify')
const results = await parallel(LABELS.map(l => () => agent(P(l), { label: l, phase: 'Verify', schema: RET })))
const ok = results.filter(Boolean)
return { failed: LABELS.filter((l, i) => !results[i]), summaries: ok.map(r => ({ label: r.label, searches: r.searches_run, counts: r.counts, contradictions: (r.contradictions || []).slice(0, 6), systematic: (r.systematic_issues || []).slice(0, 4) })) }
