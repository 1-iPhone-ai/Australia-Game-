export const meta = {
  name: 'apex-report-audit-2',
  description: 'Second independent adversarial audit of report chapters against data (no web access); fixes in place',
  phases: [{ title: 'Audit2', detail: '4 adversarial auditors with disjoint chapter groups' }],
}
const BASE = '/home/user/Australia-Game-/apex-legends-research'
const SEC = BASE + '/report/sections'
const RET = { type: 'object', properties: { files: { type: 'array', items: { type: 'string' } }, claims_checked: { type: 'number' }, errors_found: { type: 'number' }, fixes: { type: 'array', items: { type: 'string' } }, unresolved: { type: 'array', items: { type: 'string' } } }, required: ['files', 'claims_checked', 'errors_found'] }
const GROUPS = [
  { k: 'A', files: ['00_executive_summary.md', '11_final_assessment.md'], focus: 'Every number, ranking, named Legend/weapon, date and confidence statement. Recompute counts from data (python3). Check that each of the 16 answers is no stronger than chapters + data allow, that "not assessable" items are not answered by implication, and that confidence per domain is coherent.' },
  { k: 'B', files: ['01_scope_method.md', '02_seasons_history.md', '03_legends.md'], focus: 'Dates, season membership, release seasons, class histories (note gap-fill 4 changes: Hemlok S00 via C100, Ballistic Assault via C101, Alter via C102), counts of agents/files, and the disclosure of research activity (must be accurate; count files in raw/ dossiers/ verification/).' },
  { k: 'C', files: ['04_pick_rates_and_stats.md', '05_weapons_equipment.md', '08_competitive_population.md'], focus: 'Pick-rate values and their set/scope/tier; no mixing of metrics; DPS/TTK numbers vs data/weapon_ttk.json and analysis/weapon_lethality_S31.csv; ALGS results; population numbers and windows; Steam vs other populations.' },
  { k: 'D', files: ['06_maps_events_modes.md', '07_ranked_gameplay_technical.md', '09_meta_rankings_states.md', '10_statistics_adversarial.md'], focus: 'Map/event/mode dates, ranked rules, technical changes, the statistics in chapter 10 versus analysis/analysis_results.json, game-state snapshot claims, the S11 vs S31 comparison.' },
]
phase('Audit2')
const res = await parallel(GROUPS.map(g => () => agent(`You are a hostile, independent second-pass auditor of report chapters for "Apex Legends: The Definitive Historical Encyclopedia & Statistical Intelligence Database" (research as of 2026-12-18). A first auditor already reviewed them; assume they missed things. NO web tools. Sources of truth: ${BASE}/data/*.json (lists of rows; see data/DATA_DICTIONARY.md), analysis/analysis_results.json, analysis/*.csv, verification/*.json, data/consolidation_report.json, data/game_state_snapshots.json, dossiers/*.md. Use python3 to recompute, do not trust prose.

Your files in ${SEC}/: ${g.files.join(', ')}.
Focus: ${g.focus}

Procedure: (1) extract EVERY checkable claim (dates, counts, percentages, names, rankings, causal/comparative statements, evidence labels) and check each against the rows by script where possible; (2) hunt specifically for: numbers that drifted from the data, evidence labels stronger than the row's verification_status, claims relying on DISPUTED/UNAVAILABLE/RECALL_UNVERIFIED rows presented as fact, metric mixing (pick vs presence vs ALGS), causal language, extrapolation, outside knowledge, internal contradictions between chapters, Markdown table breakage, dead figure links (figures must exist in ${BASE}/figures/ and be generated in manifest.json), stale statements about earlier data (e.g. Hemlok release S31, Ballistic original class Support, Valkyrie current Recon); (3) FIX each problem in place by editing the file (minimal edits; correct, soften or delete; never add unsupported content); (4) return the structured summary with counts, the list of fixes, and anything unresolved.`, { label: 'audit2-' + g.k, phase: 'Audit2', schema: RET })))
return res
