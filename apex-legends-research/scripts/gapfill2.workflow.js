export const meta = {
  name: 'apex-gapfill-2',
  description: 'Second budget-capped gap-fill: Seasons S12-S31 profiles/patches/meta, equipment, ALGS, population, technical, ranked history, current legend perks',
  phases: [{ title: 'GapFill2', detail: '15 budget-capped specialist agents (<=12 searches each)' }],
}
const BASE = '/home/user/Australia-Game-/apex-legends-research'
const CONTRACT = BASE + '/00_data_contract.md'
const CAP = 12

const PREFACE = `You are a specialist researcher on an evidence-first Apex Legends history project. Today is 2026-12-18. Current season: Season 31 "Cipher" (began 2026-11-03).

CRITICAL BUDGET RULE: WebSearch has a SHARED budget of roughly 200 calls across ALL agents in this run. You may issue AT MOST ${CAP} WebSearch calls in total. Plan queries first; each must be specific and high-yield (name the season + the topic + preferably a site such as ea.com patch notes / apexlegends.fandom.com / liquipedia / dotesports / dexerto / esports.gg); batch independent searches in one turn; use mode "standard" only; never repeat a query. If a search is refused for budget, STOP searching immediately, write what you have, and say so in coverage_gaps. Load WebSearch first via ToolSearch query "select:WebSearch". Direct fetches (curl/WebFetch) to ea.com, wikis, trackers, Steam are blocked — do not try.

Read ${CONTRACT} first and follow field names, ids, verification_status values exactly. Existing data lives in ${BASE}/data/*.json — read the rows relevant to your task FIRST (python3 is available) so you add NEW information and corrections rather than duplicating; where you find an existing row is wrong, emit a row with the corrected value and status DISPUTED/THIRD_PARTY and explain in evidence_note. Never invent numbers: pick rates / win rates / population / ALGS statistics / rank distributions need a retrieved source (else UNAVAILABLE). Season ids: S00..S31 with S12 Defiance, S13 Saviors, S14 Hunted, S15 Eclipse, S16 Revelry, S17 Arsenal, S18 Resurrection, S19 Ignite, S20 Breakout, S21 Upheaval, S22 Shockwave, S23 From the Rift, S24 Takeover, S25 Prodigy, S26 Showdown (EA slug; some outlets say Rivalry), S27 Amped, S28 Breach, S29 Overclocked, S30 Marked, S31 Cipher (verify against what you retrieve; keep conflicts as DISPUTED).

Write ${BASE}/raw/<label>.json (valid JSON; validate it) and ${BASE}/dossiers/<label>.md (Findings, Quantitative data, Source references, Evidence quality, Contradictions, Coverage gaps, Limitations, Unresolved questions). Return the small structured summary; label must equal your label; include searches_run.`

const RET = {
  type: 'object',
  properties: {
    label: { type: 'string' }, files: { type: 'array', items: { type: 'string' } },
    row_counts: { type: 'object', additionalProperties: { type: 'number' } },
    key_findings: { type: 'array', items: { type: 'string' } },
    coverage_gaps: { type: 'array', items: { type: 'string' } },
    contradictions: { type: 'array', items: { type: 'string' } },
    searches_run: { type: 'number' },
  },
  required: ['label', 'files', 'row_counts', 'coverage_gaps', 'searches_run'],
}

const SEASONAL = `Role: season intelligence. For EACH of your seasons separately produce: a 'seasons' row (fill meta_summary, historical_significance, headline_changes, transformative_flag with reasoning; keep dates unless you retrieve conflicting official ones), 'patches' rows for the season launch patch, midseason patch, event patches and notable hotfixes (official EA patch-note URL, version if shown, affected legends/weapons/maps/systems, paraphrased summary, developer rationale, announced vs live), and where the patch notes quote exact before/after numbers add atomic 'legend_changes' / 'weapon_changes' rows. In the dossier: dominant legends/weapons/strategies (public vs ranked vs ALGS) ONLY where a retrieved source states them, ranked/mode/map/event changes, notable bugs and fixes, community/pro reaction, and why the season did or did not transform the game. Own datasets: seasons, patches, legend_changes, weapon_changes.`

const T = [
  ['gapfill2-seasons-S12-S14', `Seasons S12 Defiance, S13 Saviors, S14 Hunted. ${SEASONAL}`],
  ['gapfill2-seasons-S15-S17', `Seasons S15 Eclipse, S16 Revelry, S17 Arsenal. ${SEASONAL}`],
  ['gapfill2-seasons-S18-S20', `Seasons S18 Resurrection, S19 Ignite, S20 Breakout. ${SEASONAL}`],
  ['gapfill2-seasons-S21-S23', `Seasons S21 Upheaval, S22 Shockwave, S23 From the Rift. ${SEASONAL}`],
  ['gapfill2-seasons-S24-S26', `Seasons S24 Takeover, S25 Prodigy, S26 Showdown. ${SEASONAL}`],
  ['gapfill2-seasons-S27-S29', `Seasons S27 Amped, S28 Breach, S29 Overclocked. ${SEASONAL}`],
  ['gapfill2-seasons-S30-S31', `Seasons S30 Marked and S31 Cipher incl. all in-season updates up to 2026-12-18 (Split 2 changes, Dec 9/10 patches, the 2027-01-05 midseason announcement). ${SEASONAL}`],
  ['gapfill2-equipment-attachments', `Equipment intelligence: attachments and hop-ups history (introduction/removal/return seasons, numeric changes: Turbocharger, Selectfire, Skullpiercer, Hammerpoint, Disruptor Rounds, Anvil Receiver, Kinetic Feeder, Double Tap, Precision Choke, Boosted Loader, Deadeye's Tempo, Quickdraw, optics such as 1x Digital Threat removal, magazines/stocks tiers). Datasets: equipment, equipment_changes, loot_pools. Existing equipment rows are mostly unsourced — add source-backed rows and corrections.`],
  ['gapfill2-equipment-survival', `Equipment intelligence: armor/body shield tiers and Evo shield mechanics by season (HP per tier, Season 4 evo, Season 6/7/ 'Armor rework' of Takeover S24?), knockdown shields, helmets, backpacks, healing items (heal amounts/times), grenades, Mobile Respawn Beacon, crafting/replicator materials and care-package/Heavy Arsenal loot evolution. Datasets: equipment, equipment_changes, loot_pools, gameplay_changes.`],
  ['gapfill2-technical', `Technical intelligence: tick rate (20 to 60 history), servers, hit registration/netcode, crossplay (S14? verify), cross-progression, 120fps/native console ports, Switch version, Apex Legends Mobile lifecycle, anti-cheat and cheating crises, ALGS hacking incident (2024), input-based matchmaking, aim assist changes. Dataset: technical_changes (label verified_engineering vs player_reported vs speculation).`],
  ['gapfill2-algs-early', `ALGS competitive chronology 2020-2023: Preseason/Year 1 to Year 4 (Championships Raleigh 2022? Sapporo 2023, etc.), winners, formats/scoring, map pools, most-picked legends/comps where a source states them. Datasets: competitive_meta, legend_compositions, legend_pick_rates (mode_scope algs). Only retrieved numbers.`],
  ['gapfill2-algs-recent', `ALGS 2024-2026: Year 4-6 Championships (Sapporo 2023/2024?, Championship 2025, 2026 events), Legend/weapon/comp pick data and winners, ALGS format changes, response to balance patches. Datasets: competitive_meta, legend_compositions, legend_pick_rates (mode_scope algs). Only retrieved numbers.`],
  ['gapfill2-population', `Player population: Steam CCU highs/lows by year (2019 launch peak, 2022 crossplay season, 2023-2026), EA statements about players/MAU/net bookings from earnings or press, Apex Legends Mobile numbers, cheating-crisis/layoff-related commentary. Dataset: player_population. Keep metrics separate; ESTIMATE where rounded.`],
  ['gapfill2-ranked-history', `Ranked history S2-S31: ranked series structure, RP/LP scoring, entry costs, placement tables, KP caps, split resets, promotional trials (S19), Season 26-28 'Ranked Drop Zones', 'ranked kill points', and Season 31 legend bans/level gate; rank-distribution percentages by tier where an article or tracker states them. Datasets: ranked_rules, ranked_distribution, matchmaking_changes. Existing rows exist - add only new/correct information.`],
  ['gapfill2-legend-perks-current', `Current (S31) Legend kits: for every Legend retrieve current class, passive/tactical/ultimate names and key numbers (cooldowns, durations, health effects) and the Legend upgrade/perk system as of S31 (introduction season of upgrades — verify: S14? S20? — and class perks). Datasets: legend_abilities, legend_stats, legend_upgrades, legends. Prioritise numbers that exist in retrieved summaries; the 28 legends cannot all be covered in 12 searches — pick searches that return list-style pages (e.g. all-legends guides, class perk lists) and record clearly which legends remain UNAVAILABLE.`],
]

phase('GapFill2')
const results = await parallel(T.map(([label, task]) => () => agent(PREFACE + `\n\nYOUR LABEL: ${label}\nTASK: ${task}`, { label, phase: 'GapFill2', schema: RET })))
const ok = results.filter(Boolean)
return {
  failed: T.filter((t, i) => !results[i]).map(t => t[0]),
  summaries: ok.map(r => ({ label: r.label, searches: r.searches_run, rows: r.row_counts, gaps: (r.coverage_gaps || []).slice(0, 3), findings: (r.key_findings || []).slice(0, 4) })),
}
