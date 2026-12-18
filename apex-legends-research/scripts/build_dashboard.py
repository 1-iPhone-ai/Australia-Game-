#!/usr/bin/env python3
"""Build the standalone dashboard: dashboard/apex_dashboard.html (data embedded; no network needed)."""
import json, os, glob, datetime
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd = lambda p, d=None: json.load(open(os.path.join(ROOT, p), encoding='utf-8')) if os.path.exists(os.path.join(ROOT, p)) else d
BACKED = {'OFFICIAL_CONFIRMED', 'CORROBORATED', 'THIRD_PARTY'}
names = sorted(os.path.basename(p)[:-5] for p in glob.glob(os.path.join(ROOT, 'data', '*.json')) if not p.endswith(('game_state_snapshots.json', 'consolidation_report.json')))
DATA, meta_ds, counts, total = {}, [], {}, 0
DROP = {'row_id', 'agent', 'merged_agents', 'source_tier', 'game_mode_note'}
for n in names:
    rows = rd('data/%s.json' % n, [])
    out = []
    for r in rows:
        o = {}
        for k, v in r.items():
            if v is None or k in DROP: continue
            if isinstance(v, str) and len(v) > 700: v = v[:700] + '…'
            o[k] = v
        out.append(o)
    DATA[n] = out
    if n not in ('data_coverage', 'sources', 'weapon_ttk'):
        vs = [r.get('verification_status') for r in out if r.get('verification_status')]
        meta_ds.append({'name': n, 'rows': len(out), 'backed': sum(1 for s in vs if s in BACKED or s == 'DISPUTED')})
        total += len(out)
        for s in vs: counts[s] = counts.get(s, 0) + 1
    elif n in ('sources', 'weapon_ttk', 'data_coverage'):
        meta_ds.append({'name': n, 'rows': len(out), 'backed': len(out) if n != 'weapon_ttk' else sum(1 for r in out if r.get('input_provenance') == 'all_inputs_source_backed')})
for need in ['claim_verification', 'seasons', 'legends', 'weapons', 'maps', 'events', 'patches', 'game_modes', 'weapon_ttk', 'data_coverage', 'sources', 'legend_pick_rates', 'ranked_rules', 'ranked_distribution', 'competitive_meta', 'legend_compositions', 'player_population', 'matchmaking_changes', 'game_mode_changes', 'map_changes', 'map_pois', 'map_rotations', 'event_rewards', 'event_gameplay_changes', 'loot_pools', 'legend_abilities', 'legend_stats', 'legend_upgrades', 'legend_changes', 'weapon_stats', 'weapon_changes']:
    DATA.setdefault(need, [])
an = rd('analysis/analysis_results.json', {})
an['season_rankings_all'] = (an.get('season_rankings') or {}).get('all', [])
snaps = rd('data/game_state_snapshots.json', {})
for s in snaps.values():  # slim for embedding
    for k in ('legend_abilities', 'legend_upgrades', 'loot_pool'): s.pop(k, None)
backed_rows = sum(counts.get(k, 0) for k in BACKED | {'DISPUTED'})
head = rd('analysis/headlines.json', None) or ['Headlines are generated after the final verification pass; see the report for the full assessment.']
disc = ('Coverage is uneven by design of the available evidence: research used web-search summaries only (official pages, wikis and trackers could not be opened directly). '
        'Rows labelled UNAVAILABLE are explicit gap markers, rows labelled RECALL_UNVERIFIED come from model memory and are excluded from all statistics, and pick-rate/population/ALGS figures appear only when a retrieved source stated them.')
DATA['_meta'] = {'rows_total': total, 'backed_share': round(100 * backed_rows / max(total, 1), 1), 'as_of': '2026-12-18', 'built': datetime.date.today().isoformat() if False else '2026-12-18',
                 'datasets': meta_ds, 'status_counts': counts, 'headlines': head, 'disclosure': disc}
DATA['snapshots'] = snaps
DATA['analysis'] = an
tpl = open(os.path.join(ROOT, 'dashboard', 'template.html'), encoding='utf-8').read()
blob = json.dumps(DATA, ensure_ascii=False, separators=(',', ':'), default=str).replace('</', '<\\/')
open(os.path.join(ROOT, 'dashboard', 'apex_dashboard.html'), 'w', encoding='utf-8').write(tpl.replace('/*__DATA__*/', blob))
print('dashboard built: %.2f MB, %d rows' % (len(blob) / 1e6, total))
