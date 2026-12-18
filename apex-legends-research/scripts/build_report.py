#!/usr/bin/env python3
"""Assemble the canonical Markdown report from (a) narrative sections written from the data (report/sections/*.md)
and (b) data-driven tables generated here straight from data/*.json and analysis/*.json, so numbers cannot drift.

Outputs: report/APEX_LEGENDS_REPORT.md, report/EXECUTIVE_SUMMARY.md (copied from sections/00_executive_summary.md + stats strip)."""
import json, os, glob, re
from collections import Counter, defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = lambda n: json.load(open(os.path.join(ROOT, 'data', n + '.json'), encoding='utf-8'))
AN = json.load(open(os.path.join(ROOT, 'analysis', 'analysis_results.json'), encoding='utf-8'))
REP = json.load(open(os.path.join(ROOT, 'data', 'consolidation_report.json'), encoding='utf-8'))
FIGS = {f['file']: f for f in json.load(open(os.path.join(ROOT, 'figures', 'manifest.json')))}
SEC = os.path.join(ROOT, 'report', 'sections')
SHORT = {'OFFICIAL_CONFIRMED': 'official', 'CORROBORATED': 'corroborated', 'THIRD_PARTY': '3rd-party', 'CALCULATED': 'calc', 'ESTIMATE': 'estimate', 'INFERENCE': 'inference',
         'DISPUTED': 'DISPUTED', 'RECALL_UNVERIFIED': 'recall-unverified', 'UNAVAILABLE': 'UNAVAILABLE'}
BACKED = ('OFFICIAL_CONFIRMED', 'CORROBORATED', 'THIRD_PARTY')
sn = lambda s: int(s[1:]) if s and str(s)[:1] == 'S' and str(s)[1:].isdigit() else 99


def cell(v, n=160):
    if v is None: return ''
    if isinstance(v, (list, dict)): v = '; '.join(map(str, v)) if isinstance(v, list) else json.dumps(v, ensure_ascii=False)
    v = re.sub(r'\s+', ' ', str(v)).replace('|', '\\|')
    if re.fullmatch(r'\[[^\]]+\]\([^)]+\)', v): return v  # never truncate a Markdown link
    return v if len(v) <= n else v[:n - 1] + '…'


def table(rows, cols, n=160):
    if not rows: return '_none retrieved_\n'
    out = ['| ' + ' | '.join(h for h, _ in cols) + ' |', '|' + '|'.join('---' for _ in cols) + '|']
    for r in rows:
        out.append('| ' + ' | '.join(cell(k(r) if callable(k) else r.get(k), n) for _, k in cols) + ' |')
    return '\n'.join(out) + '\n'


ev = lambda r: ('[%s](%s)' % (SHORT.get(r.get('verification_status'), r.get('verification_status')), r['source_url'])) if r.get('source_url') else SHORT.get(r.get('verification_status'), '')
EV = ('Evidence', ev)
fig = lambda name: ('![%s](../figures/%s.png)\n\n*%s*\n' % (FIGS[name]['title'], name, FIGS[name]['caption'])) if name in FIGS and FIGS[name]['status'] == 'generated' else '_Figure %s not generated: %s_\n' % (name, FIGS.get(name, {}).get('reason', 'insufficient data'))
rows = {n: D(n) for n in ['seasons', 'legends', 'weapons', 'maps', 'events', 'game_modes', 'patches', 'ranked_rules', 'ranked_distribution', 'player_population', 'competitive_meta', 'technical_changes',
                          'legend_pick_rates', 'legend_performance', 'weapon_ttk', 'data_coverage', 'claim_verification', 'sources', 'legend_changes', 'weapon_changes', 'equipment', 'matchmaking_changes', 'gameplay_changes']}
seasons = sorted(rows['seasons'], key=lambda r: sn(r['season_id']))
tot_rows = sum(v['rows'] for k, v in REP['datasets'].items() if k not in ('sources', 'weapon_ttk', 'claim_verification', 'data_coverage'))
sc = Counter()
for ds, v in REP['datasets'].items():
    if ds in ('sources', 'weapon_ttk', 'claim_verification', 'data_coverage'): continue
    sc.update(v['status_counts'])
V = REP['verification']['verdicts']
checked = sum(V.get(k, 0) for k in ('CONFIRMED', 'PARTIALLY_CONFIRMED', 'CONTRADICTED', 'UNVERIFIABLE'))
parts = []
A = parts.append

# --------------------------------------------------------------- front matter
A('''---
title: "Apex Legends: The Definitive Historical Encyclopedia & Statistical Intelligence Database"
subtitle: "Launch (2019-02-04) to Season 31 \\"Cipher\\" - research as of 2026-12-18"
---

# Reading guide

**What this is.** A reproducible evidence database and analysis of Apex Legends' history, with every fact carrying an evidence label, a source URL and (where checked) an independent verification verdict. It is *not* a complete copy of the game's history: coverage is uneven and this report says where.

**Evidence labels** used in every table: *official* (an official EA/Respawn page was returned by search and states the fact), *corroborated* (two or more independent sources), *3rd-party* (one non-official source), *calc* (derived by formula), *estimate*, *inference* (analytical judgement, not a stated fact), *DISPUTED* (sources conflict), *recall-unverified* (model memory, never used for statistics), *UNAVAILABLE* (searched, not found - a recorded gap).

**How the research was done and what it could not do.** All research used web-search summaries; direct access to ea.com, wikis, trackers, Steam and web archives was blocked in the research environment (a request to open those hosts was declined). Search results often name an official page without showing its text, so many figures are *search-summary-level* and are labelled as such in the evidence notes. This limits every chapter below.
''')

# --------------------------------------------------------------- generated headline strip
A('''# Database at a glance

| Item | Value |
|---|---|
| Canonical datasets | %d entity/evidence datasets, plus the source registry, claim ledger, coverage matrix and computed TTK table (CSV + JSON + XLSX sheets) |
| Rows in entity/evidence datasets | %d |
| Source registry | %d distinct URLs across %d domains |
| Row evidence mix (all datasets) | %s |
| Independent claim-verification ledger | %d claims; %d checked: %d confirmed, %d partially confirmed, %d contradicted, %d unverifiable; %d not checked |
| Corrections applied by the review layer | %d (every one stamped on its row; raw files never edited) |
| Reconstructed game-state snapshots | %d seasons: %s |
''' % (len([k for k in REP['datasets'] if k not in ('sources','claim_verification','data_coverage','weapon_ttk')]), tot_rows, len(rows['sources']), len({s['domain'] for s in rows['sources']}),
       ', '.join('%s %d' % (SHORT.get(k, k), v) for k, v in sc.most_common()),
       len(rows['claim_verification']), checked, V.get('CONFIRMED', 0), V.get('PARTIALLY_CONFIRMED', 0), V.get('CONTRADICTED', 0), V.get('UNVERIFIABLE', 0), V.get('NOT_CHECKED', 0),
       len(REP.get('corrections_applied', [])), len(json.load(open(os.path.join(ROOT, 'data', 'game_state_snapshots.json')))),
       ', '.join('%s %d' % kv for kv in REP['snapshot_levels'].items())))

# --------------------------------------------------------------- narrative sections
secs = sorted(glob.glob(os.path.join(SEC, '[0-9][0-9]_*.md')))
for f in secs:
    if os.path.basename(f).startswith('00_'): continue
    A(open(f, encoding='utf-8').read().strip() + '\n')

# --------------------------------------------------------------- data-driven appendices
A('\n# Appendix A - Season reference table\n')
A('Dates follow one convention: a season ends the day before the next begins (the originally reported end is kept in the dataset as `end_date_reported`). "Transformative" is a research judgement (INFERENCE), not a published classification.\n')
def tf(r):
    v = r.get('transformative_flag'); return {True: 'yes', False: 'no'}.get(v, 'n/a') if not isinstance(v, str) else {'true': 'yes', 'false': 'no'}.get(v.lower(), 'n/a')
A(table(seasons, [('S', 'season_id'), ('Name', 'season_name'), ('Start', 'start_date'), ('End', 'end_date'), ('Days', 'duration_days'), ('New Legends', 'new_legend_ids'), ('New weapons', 'new_weapon_ids'), ('Transformative (inference)', tf), EV], 70))

A('\n# Appendix B - Legend reference table\n')
lc = [r for r in rows['legend_changes'] if r['verification_status'] in BACKED and r.get('legend_id')]
cnt = defaultdict(Counter)
for r in lc: cnt[r['legend_id']][r.get('classification')] += 1
leg = sorted([l for l in rows['legends'] if not l.get('is_group_row')], key=lambda l: (sn(l.get('release_season_id')), l['legend_id']))
A(table(leg, [('Legend', lambda r: r.get('name') or r['legend_id']), ('Released', 'release_season_id'), ('Class at launch', 'class_original'), ('Class now', 'class_current'), ('Buffs', lambda r: cnt[r['legend_id']]['buff']), ('Nerfs', lambda r: cnt[r['legend_id']]['nerf']), ('Reworks', lambda r: cnt[r['legend_id']]['rework']), EV], 40))
A('Counts are *source-backed change rows retrieved*, a lower bound of the official record.\n')

A('\n# Appendix C - Current weapon performance (Season 31, theoretical)\n')
R = AN['rankings']['weapon_lethality_S31_all_computable']
lt = sorted(R['rows'], key=lambda r: -(r.get('dps_body') or 0))
A('Theoretical body-shot values from stored stats (formulas in the data dictionary). They ignore recoil, accuracy, burst/charge/spin-up delay, reload (except the sustained metric) and headshots. **%d of %d computable weapons have all inputs source-backed;** the rest include disputed, single-source or carried-forward inputs and are marked.\n' % (R['n_all_inputs_source_backed'], R['n_computable']))
A(table(lt, [('Weapon', 'weapon_id'), ('Class', 'category'), ('DPS (body)', 'dps_body'), ('Damage/mag', 'dmg_per_mag'), ('Shots to kill (200hp)', 'shots_purple'), ('TTK 200hp (s)', 'ttk_purple_s'), ('Input quality', lambda r: 'source-backed' if r.get('input_provenance') == 'all_inputs_source_backed' else 'mixed/unverified'), ('Oldest input (seasons old)', 'oldest_input_age_seasons')], 40))

A('\n# Appendix D - Rankings (explicit methods)\n')
RK = AN['rankings']
A('*' + RK['method_note'] + '*\n')
for t, k in [('Legends with the most documented buffs', 'legend_most_documented_buffs'), ('Legends with the most documented nerfs', 'legend_most_documented_nerfs'), ('Legends with the most reworks / class changes', 'legend_most_reworks'),
             ('Weapons most frequently adjusted', 'weapon_most_frequently_adjusted'), ('Weapons with the most documented nerfs', 'weapon_most_documented_nerfs'), ('Weapons with the most documented buffs', 'weapon_most_documented_buffs')]:
    A('**%s** - %s\n' % (t, ', '.join('%s (%d)' % (x['id'], x['count']) for x in RK[k])))
ss = RK['season_rankings_by_documented_adjustments']
A('\n**Seasons with the most documented Legend adjustments** (documentation density, not true volume): ' + ', '.join('%s (%d)' % (x['season_id'], x['legend_adjustments']) for x in ss['legend']) + '\n')
A('**Seasons with the most documented weapon adjustments:** ' + ', '.join('%s (%d)' % (x['season_id'], x['weapon_adjustments']) for x in ss['weapon']) + '\n')
A('**Pick-rate rankings** are only given inside a single source set (never merged across trackers):\n')
pk = RK['legend_pick_rate_rankings_per_source_set']
if isinstance(pk, list):
    for x in pk:
        A('* %s (scope %s, tier %s): highest %s; lowest %s\n' % (x['source'], x['scope'], x['tier'], ', '.join('%s %.1f%%' % tuple(a) for a in x['highest']), ', '.join('%s %.1f%%' % tuple(a) for a in x['lowest'])))
else:
    A('_%s_\n' % pk.get('reason'))
for k, t in [('legend_popularity_changes_same_domain_scope_tier', 'Largest popularity changes (same source domain, scope, tier)'), ('pick_rates_by_ranked_tier', 'Ranked-tier pick rates')]:
    v = RK[k]
    if v.get('reason'): A('**%s:** %s\n' % (t, v['reason']))
    else: A('**%s:** %d tier-level observations retrieved, covering tiers: %s. Status: %s.\n' % (t, v.get('observations', 0), ', '.join(v.get('tiers_with_data', [])), v.get('status', '')))

A('\n# Appendix E - Coverage matrix (rows per dataset and season)\n')
cov = defaultdict(dict)
for r in rows['data_coverage']:
    cov[r['dataset']][r['season_id']] = r['rows']
sl = [s['season_id'] for s in seasons]
hdr = ['Dataset'] + [s[1:] for s in sl]
A('Numbers are rows per season (S00-S31 shown as 00-31). A dash means no rows - the research found nothing or did not search; it does not mean nothing happened. Rows with no season are not shown.\n')
mat = ['| ' + ' | '.join(hdr) + ' |', '|' + '|'.join('---' for _ in hdr) + '|']
for ds in sorted(cov):
    mat.append('| ' + ' | '.join([ds] + [str(cov[ds].get(s, '')) or '-' if cov[ds].get(s) else '-' for s in sl]) + ' |')
A('\n'.join(mat) + '\n')
A(fig('F10_coverage_matrix'))

A('\n# Appendix F - Evidence quality by dataset\n')
eq = AN['evidence_quality']
A(AN['evidence_quality_note'] + '\n')
A(table([{'ds': k, **v} for k, v in eq.items()], [('Dataset', 'ds'), ('Rows', 'rows'), ('Placeholders (UNAVAILABLE)', 'unavailable_placeholder_rows'), ('Official share', 'official_share_of_assessable'), ('Corroborated (2+ sources)', 'corroborated_by_2plus_sources_share'),
                                                  ('Any citation', 'any_citation_share'), ('Disputed', 'disputed_share'), ('No citation / estimate', 'no_citation_or_estimate_share')], 30))
A(fig('F11_evidence_quality'))

A('\n# Appendix G - Independent verification ledger summary\n')
bd = REP['verification']['by_dataset']
A(table([{'ds': k, **{kk: v.get(kk, 0) for kk in ('CONFIRMED', 'PARTIALLY_CONFIRMED', 'CONTRADICTED', 'UNVERIFIABLE', 'NOT_CHECKED')}} for k, v in sorted(bd.items())],
        [('Dataset', 'ds'), ('Confirmed', 'CONFIRMED'), ('Partially', 'PARTIALLY_CONFIRMED'), ('Contradicted', 'CONTRADICTED'), ('Unverifiable', 'UNVERIFIABLE'), ('Not checked', 'NOT_CHECKED')]))
contra = [r for r in rows['claim_verification'] if r.get('verdict') == 'CONTRADICTED']
A('\n**Contradicted claims** (all %d) and what the independent check found:\n' % len(contra))
A(table(contra, [('Claim row', 'row_id'), ('Dataset', 'dataset'), ('Recorded status', 'recorded_status'), ('Independent finding', 'correct_value'), ('Evidence', 'evidence_url')], 200))
A('Full ledger: `data/claim_verification.csv`. Sampling was stratified by dataset and weighted to numeric/date claims and to rows labelled official or corroborated; it is not a random sample, so the contradiction rate (%.1f%% of checked claims) is indicative, not an error rate for the whole database.\n' % (100 * V.get('CONTRADICTED', 0) / max(checked, 1)))

A('\n# Appendix H - Corrections applied\n')
cp = json.load(open(os.path.join(ROOT, 'corrections', 'corrections.json')))
A(table(cp, [('ID', 'id'), ('Dataset', 'dataset'), ('Op', 'op'), ('Target', lambda c: json.dumps(c['match'], ensure_ascii=False)), ('Reason', 'reason'), ('Origin', 'origin')], 220))

A('\n# Appendix I - Adversarial review findings and resolution\n')
res_path = os.path.join(ROOT, 'verification', 'adversarial_resolution.json')
if os.path.exists(res_path):
    A(table(json.load(open(res_path)), [('ID', 'id'), ('Severity / confidence', 'severity'), ('Topic', 'topic'), ('Resolution', 'resolution'), ('Where', 'where')], 220))
else:
    A('_resolution ledger not yet written_\n')

A('\n# Appendix J - Source registry summary\n')
dom = Counter()
for s in rows['sources']: dom[s['domain']] += s['rows_supported']
A('%d distinct URLs. Top domains by rows supported:\n' % len(rows['sources']))
A(table([{'d': d, 'n': n, 'official': 'yes' if d.endswith('ea.com') else ''} for d, n in dom.most_common(25)], [('Domain', 'd'), ('Rows supported', 'n'), ('Official EA', 'official')]))
A('Full registry with per-URL tier, datasets and status mix: `data/sources.csv`.\n')

out = '\n'.join(parts)
_es = os.path.join(SEC, '00_executive_summary.md')
if os.path.exists(_es):  # executive summary goes first, right after the YAML front matter
    _i = out.index('---', 4) + 3
    out = out[:_i] + '\n\n' + open(_es, encoding='utf-8').read().strip() + '\n\n' + out[_i:]
os.makedirs(os.path.join(ROOT, 'report'), exist_ok=True)
open(os.path.join(ROOT, 'report', 'APEX_LEGENDS_REPORT.md'), 'w', encoding='utf-8').write(out)
es = os.path.join(SEC, '00_executive_summary.md')
if os.path.exists(es):
    open(os.path.join(ROOT, 'report', 'EXECUTIVE_SUMMARY.md'), 'w', encoding='utf-8').write(open(es, encoding='utf-8').read())
print('report assembled: %d chars, %d narrative sections' % (len(out), len(secs)))
