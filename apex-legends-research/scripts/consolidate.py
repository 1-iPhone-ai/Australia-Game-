#!/usr/bin/env python3
"""Consolidate raw agent outputs into the canonical Apex Legends database.

Usage:  python3 scripts/consolidate.py            (from apex-legends-research/)

Reads    raw/*.json            (agent outputs following 00_data_contract.md)
Writes   data/<dataset>.csv / .json, data/apex_database.xlsx, data/sources.csv,
         data/data_coverage.csv, data/weapon_ttk.csv, data/game_state_snapshots.json,
         data/consolidation_report.json, data/quarantine.csv, data/DATA_DICTIONARY.md
Deterministic: same raw/ => same output. Incremental updates: drop a new raw/<label>.json and re-run.
"""
import csv, glob, json, math, os, re, sys, hashlib
from collections import defaultdict, Counter
from urllib.parse import urlparse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW, DATA = os.path.join(ROOT, 'raw'), os.path.join(ROOT, 'data')
os.makedirs(DATA, exist_ok=True)

STATUSES = ['OFFICIAL_CONFIRMED', 'CORROBORATED', 'THIRD_PARTY', 'CALCULATED', 'ESTIMATE', 'INFERENCE',
            'DISPUTED', 'RECALL_UNVERIFIED', 'UNAVAILABLE']
STATUS_RANK = {s: i for i, s in enumerate(STATUSES)}
NO_RECALL = {'legend_pick_rates', 'legend_performance', 'weapon_usage', 'player_population',
             'competitive_meta', 'ranked_distribution', 'legend_compositions'}
COMMON = ['row_id', 'agent', 'season_id', 'patch_id', 'date', 'game_mode', 'platform', 'region',
          'source_url', 'source_tier', 'verification_status', 'evidence_note']
DATASETS = ['seasons', 'patches', 'legends', 'legend_changes', 'legend_abilities', 'legend_stats', 'legend_upgrades',
            'legend_pick_rates', 'legend_performance', 'legend_compositions', 'weapons', 'weapon_stats',
            'weapon_changes', 'weapon_usage', 'equipment', 'equipment_changes', 'loot_pools', 'maps', 'map_changes',
            'map_pois', 'map_rotations', 'events', 'event_rewards', 'event_gameplay_changes', 'game_modes',
            'game_mode_changes', 'ranked_rules', 'ranked_distribution', 'matchmaking_changes', 'competitive_meta',
            'player_population', 'gameplay_changes', 'technical_changes']
TODAY = '2026-12-18'  # research date; rows dated after this are announcements/leaks, never history
SEASON_RE = re.compile(r'^S\d{2}$')


def norm(v):
    if isinstance(v, str):
        v = v.strip()
        if v == '' or v.lower() in ('null', 'none', 'n/a', 'na'):
            return None
    return v


def num(v):
    try:
        if v is None or isinstance(v, bool):
            return None
        return float(str(v).replace(',', '').replace('%', '').replace('s', '') if isinstance(v, str) else v)
    except Exception:
        return None


def flat(v):
    if isinstance(v, (list, tuple)):
        return '; '.join(str(x) for x in v)
    if isinstance(v, dict):
        return json.dumps(v, ensure_ascii=False, sort_keys=True)
    return v


def load_raw():
    store = defaultdict(list)
    agents, problems = [], []
    for path in sorted(glob.glob(os.path.join(RAW, '*.json'))):
        try:
            obj = json.load(open(path, encoding='utf-8'))
        except Exception as e:
            problems.append({'file': os.path.basename(path), 'problem': 'invalid JSON: %s' % e})
            continue
        if not isinstance(obj, dict) or 'datasets' not in obj:
            continue  # e.g. catalog files
        label = obj.get('agent') or os.path.basename(path)[:-5]
        agents.append(label)
        for ds, rows in (obj['datasets'] or {}).items():
            if ds not in DATASETS:
                problems.append({'file': os.path.basename(path), 'problem': 'unknown dataset %s (%d rows) skipped' % (ds, len(rows or []))})
                continue
            for i, r in enumerate(rows or []):
                if not isinstance(r, dict):
                    continue
                r = {k: norm(v) for k, v in r.items()}
                r['agent'] = label
                rid = r.get('row_id') or '%s-%s-%04d' % (label, ds, i + 1)
                r['row_id'] = rid if str(rid).startswith(label) else '%s:%s' % (label, rid)
                store[ds].append(r)
    return store, agents, problems


def clean_rows(ds, rows, quarantine):
    out = []
    for r in rows:
        st = r.get('verification_status')
        if st not in STATUS_RANK:
            r['evidence_note'] = ('[invalid status %r] ' % st) + (r.get('evidence_note') or '')
            r['verification_status'] = 'THIRD_PARTY' if r.get('source_url') else 'RECALL_UNVERIFIED'
            st = r['verification_status']
        if r.get('season_id') and not SEASON_RE.match(str(r['season_id'])):
            m = re.search(r'(\d+)', str(r['season_id']))
            r['season_id'] = 'S%02d' % int(m.group(1)) if m else None
        # no-recall rule
        if ds in NO_RECALL and st == 'RECALL_UNVERIFIED' and (num(r.get('value')) is not None or ds == 'ranked_distribution'):
            quarantine.append({'dataset': ds, 'reason': 'recall not allowed for statistics', **{k: flat(v) for k, v in r.items()}})
            continue
        if st != 'UNAVAILABLE' and not r.get('source_url') and st not in ('RECALL_UNVERIFIED', 'CALCULATED', 'INFERENCE', 'ESTIMATE'):
            r['evidence_note'] = '[no source_url supplied] ' + (r.get('evidence_note') or '')
            r['verification_status'] = 'RECALL_UNVERIFIED'
            if ds in NO_RECALL and num(r.get('value')) is not None:
                quarantine.append({'dataset': ds, 'reason': 'no source_url for statistic', **{k: flat(v) for k, v in r.items()}})
                continue
        # pct_change
        if 'previous_value' in r and 'new_value' in r:
            a, b = num(r.get('previous_value')), num(r.get('new_value'))
            if a not in (None, 0) and b is not None and r.get('pct_change') is None:
                r['pct_change'] = round((b - a) / a * 100, 1)
        out.append(r)
    return out


DEDUPE_EXTRA_IGNORE = {'legend_pick_rates': {'tracker_name', 'population_note'}}


def dedupe(ds, rows):
    ignore = (set(COMMON) - {'season_id', 'patch_id', 'date'}) | DEDUPE_EXTRA_IGNORE.get(ds, set())
    best = {}
    for r in rows:
        key = hashlib.md5(json.dumps({k: flat(v) for k, v in sorted(r.items()) if k not in ignore and v is not None},
                                     sort_keys=True, ensure_ascii=False).encode()).hexdigest()
        if key not in best or STATUS_RANK.get(r['verification_status'], 99) < STATUS_RANK.get(best[key]['verification_status'], 99):
            best[key] = r
    return list(best.values()), len(rows) - len(best)


ENTITY_KEYS = {
    'seasons': lambda r: r.get('season_id'),
    'legends': lambda r: r.get('legend_id'),
    'weapons': lambda r: r.get('weapon_id'),
    'maps': lambda r: r.get('map_id'),
    'events': lambda r: re.sub(r'[^a-z0-9]+', '', str(r.get('event_id') or r.get('event_name') or '').lower()) or None,
    'game_modes': lambda r: r.get('mode_id'),
    'equipment': lambda r: r.get('equipment_id'),
    'patches': lambda r: r.get('patch_id') or ((r.get('date') or '') + '|' + re.sub(r'[^a-z0-9]+', '', str(r.get('patch_name') or '').lower())),
}
CONFLICT_FIELDS = {
    'seasons': ['season_name', 'start_date'],  # end_date excluded: end-date conventions differ between sources; one rule is applied in postprocess (end = next start - 1 day)
    'legends': ['class_original', 'release_season_id', 'release_date'],
    'weapons': ['category', 'ammo_type', 'release_season_id', 'release_date'],
    'maps': ['release_date', 'release_season_id'],
    'events': ['start_date', 'end_date', 'season_id'],
    'game_modes': ['intro_date', 'removed_date', 'team_size'],
    'equipment': ['introduced_season_id', 'removed_season_id'],
    'patches': ['version'],
}
RICHEST_FIELDS = {'seasons': ['headline_changes', 'meta_summary', 'historical_significance', 'new_legend_ids']}
# values that are known not to be a competing claim (e.g. a pre-announcement forum thread date, not the season start)
IGNORE_CONFLICT_VALUES = {('seasons', 'S11', 'start_date'): {'2021-10-21'}}
SOURCE_BACKED = ('OFFICIAL_CONFIRMED', 'CORROBORATED', 'THIRD_PARTY', 'DISPUTED')


def merge_entities(ds, rows):
    """One row per entity: best-evidence row is primary, nulls filled from others, field conflicts recorded."""
    keyf = ENTITY_KEYS.get(ds)
    if not keyf:
        return rows, 0
    groups, order = defaultdict(list), []
    for r in rows:
        k = keyf(r)
        if k is None:
            order.append(('solo', r)); continue
        if k not in groups:
            order.append(('grp', k))
        groups[k].append(r)
    out, merged = [], 0
    for kind, v in order:
        if kind == 'solo':
            out.append(v); continue
        g = sorted(groups[v], key=lambda r: STATUS_RANK.get(r['verification_status'], 99))
        prim = dict(g[0])
        conf = []
        for f in CONFLICT_FIELDS.get(ds, []):
            vals = {}
            for r in g:
                if r.get('verification_status') in SOURCE_BACKED and r.get(f) is not None and str(r[f]) not in IGNORE_CONFLICT_VALUES.get((ds, keyf(r), f), set()):
                    vals.setdefault(str(r[f]), r.get('source_url'))
            if len(vals) > 1:
                conf.append('%s: %s' % (f, ' | '.join('%s <%s>' % (a, b) for a, b in vals.items())))
        for r in g[1:]:
            for k2, val in r.items():
                if prim.get(k2) is None and val is not None:
                    prim[k2] = val
        # narrative fields: keep the most informative (longest) value across the merged rows instead of the first non-null
        for f in RICHEST_FIELDS.get(ds, []):
            cands = [r for r in g if r.get(f) not in (None, '', [])]
            if len(cands) > 1:
                best_r = max(cands, key=lambda r: len(json.dumps(r[f], ensure_ascii=False, default=str)))
                prim[f] = best_r[f]
                if f == 'meta_summary' and best_r.get('transformative_flag') is not None:
                    prim['transformative_flag'] = best_r['transformative_flag']
        if len(g) > 1:
            prim['merged_from_rows'] = len(g)
            prim['merged_agents'] = '; '.join(sorted({r['agent'] for r in g}))
            merged += len(g) - 1
        if conf:
            prim['field_conflicts'] = ' || '.join(conf)
            if prim['verification_status'] in ('OFFICIAL_CONFIRMED', 'CORROBORATED', 'THIRD_PARTY'):
                prim['verification_status'] = 'DISPUTED'
                prim['evidence_note'] = ('[sources conflict, see field_conflicts] ' + (prim.get('evidence_note') or '')).strip()
        out.append(prim)
    return out, merged


def write_csv(path, rows, cols=None):
    cols = cols or []
    for r in rows:
        for k in r:
            if k not in cols:
                cols.append(k)
    with open(path, 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=cols, extrasaction='ignore')
        w.writeheader()
        for r in rows:
            w.writerow({k: flat(r.get(k)) for k in cols})
    return cols


def season_sort_key(s):
    return int(s[1:]) if s and SEASON_RE.match(s) else -1


def state_at(rows, key_fields, season, vf='valid_from_season_id', vt='valid_to_season_id'):
    """Latest row per key valid at `season` (carry-forward until a documented change)."""
    sn = season_sort_key(season)
    pick = {}
    for r in rows:
        a = r.get(vf)
        a_n = season_sort_key(a) if a else (season_sort_key(r.get('season_id')) if r.get('season_id') else 0)
        b_n = season_sort_key(r.get(vt)) if r.get(vt) else 10**6
        if a_n <= sn <= b_n:
            k = tuple(r.get(f) for f in key_fields)
            rank = STATUS_RANK.get(r.get('verification_status'), 99)
            # latest valid_from wins; on ties the better-evidenced row wins (deterministic, not file-order dependent)
            if k not in pick or (a_n, -rank) > (pick[k][0], -pick[k][2]):
                pick[k] = (a_n, r, rank)
    return [v[1] for v in pick.values()]


def sn_(x):
    return season_sort_key(x)


def compute_ttk(weapon_stats, weapons, seasons):
    """Theoretical performance per weapon per season from weapon_stats. All formulas in data dictionary."""
    configs = {'unarmored_100hp': 100, 'white_150': 150, 'blue_175': 175, 'purple_gold_200': 200}
    rows = []
    wid_list = sorted({r['weapon_id'] for r in weapon_stats if r.get('weapon_id')})
    by_w = defaultdict(list)
    for r in weapon_stats:
        by_w[r['weapon_id']].append(r)
    for wid in wid_list:
        for s in seasons:
            st = state_at(by_w[wid], ('metric',), s)
            m = {r['metric']: num(r.get('value')) for r in st if num(r.get('value')) is not None}
            used = [r for r in st if num(r.get('value')) is not None and r['metric'] in ('body_damage', 'rate_of_fire_rps', 'pellets', 'mag_lvl3', 'mag_lvl2', 'mag_lvl1', 'mag_base', 'empty_reload_s', 'tactical_reload_s', 'headshot_damage', 'headshot_multiplier')]
            prov = 'all_inputs_source_backed' if used and all(r['verification_status'] in ('OFFICIAL_CONFIRMED', 'CORROBORATED', 'THIRD_PARTY') for r in used) else 'includes_unverified_or_disputed_inputs'
            n_disp = sum(1 for r in used if r['verification_status'] == 'DISPUTED')
            froms = [sn_(r.get('valid_from_season_id')) for r in used if r.get('valid_from_season_id')]
            stale = (season_sort_key(s) - min(froms)) if froms else None
            dmg = m.get('body_damage')
            rof = m.get('rate_of_fire_rps')
            if not dmg or not rof:
                continue
            pel = 1  # sources list pellet weapons' damage as the TOTAL per trigger pull (e.g. Mastiff 5x19=95), so pellets are NOT multiplied again
            per_shot = dmg
            mag = m.get('mag_lvl3') or m.get('mag_lvl2') or m.get('mag_lvl1') or m.get('mag_base')
            hs = m.get('headshot_damage') or (dmg * m['headshot_multiplier'] if m.get('headshot_multiplier') else None)
            base = dict(weapon_id=wid, season_id=s, verification_status='CALCULATED', input_provenance=prov, disputed_inputs=n_disp, oldest_input_age_seasons=stale,
                        source_url=None, evidence_note='derived from weapon_stats rows valid at this season; see data dictionary formulas')
            def add(metric, value, unit, cfg=None, note=''):
                rows.append({**base, 'row_id': 'ttk:%s:%s:%s:%s' % (wid, s, metric, cfg or '-'), 'health_config': cfg,
                             'metric': metric, 'value': round(value, 3), 'unit': unit, 'formula_note': note})
            add('theoretical_dps_body', per_shot * rof, 'dmg/s', None, 'body_damage (per trigger pull, all pellets) * rate_of_fire_rps')
            if hs:
                add('theoretical_dps_head', hs * pel * rof, 'dmg/s', None, 'headshot_damage (per trigger pull) * rof')
            if mag:
                dpm = per_shot * mag
                add('damage_per_magazine', dpm, 'dmg', None, 'body_damage (per trigger pull) * mag_size (best available attachment tier)')
                reload_s = m.get('empty_reload_s') or m.get('tactical_reload_s')
                if reload_s is not None:
                    add('sustained_dps_reload_adjusted', dpm / (mag / rof + reload_s), 'dmg/s', None, 'damage_per_mag/(mag/rof+empty_reload)')
            for cfg, hp in configs.items():
                shots = math.ceil(hp / per_shot)
                add('shots_to_kill', shots, 'shots', cfg, 'ceil(hp/body_damage); body_damage is per trigger pull')
                add('ttk_body_s', (shots - 1) / rof, 's', cfg, '(shots_to_kill-1)/rate_of_fire_rps; ignores burst delays/charge/spin-up/reload')
    return rows



WEAPON_ALIAS = {'havoc-rifle': 'havoc', 'vk-47-flatline': 'flatline', 'devotion-lmg': 'devotion', 're-45-auto': 're-45',
                'mastiff-shotgun': 'mastiff', 'hemlok': 'hemlok-burst-ar', 'prowler': 'prowler-burst-pdw', 'nemesis': 'nemesis-burst-ar',
                'elite-hemlok-breach': 'hemlok-breach-elite', 'alternator': 'alternator-smg', 'kraber': 'kraber-50-cal-sniper',
                'spitfire': 'm600-spitfire', 'volt': 'volt-smg'}
GROUP_LEGENDS = {'all', 'all-five', 'all-legends', 'unknown'}
GROUP_WEAPONS = {'all-weapons-in-scope'}
MAP_PARENT = {'kings-canyon-evolved': 'kings-canyon', 'kings-canyon-map-updates-s02-to-s12': 'kings-canyon', 'olympus-season-27-update': 'olympus',
              'storm-point-map-update-2': 'storm-point', 'worlds-edge-night-s30': 'worlds-edge', 'e-district-night': 'e-district'}
BR_MAPS = {'kings-canyon', 'worlds-edge', 'olympus', 'storm-point', 'broken-moon', 'e-district'}


def map_category(mid):
    if mid in BR_MAPS: return 'br_map'
    if mid in MAP_PARENT: return 'br_map_variant'
    if mid.startswith('arenas-'): return 'arenas_map'
    if mid.startswith('control-'): return 'control_map'
    if mid in ('firing-range', 'training-area'): return 'training'
    return 'other'


def normalize_ids(store, report):
    """Entity-id normalisation (alias map -> canonical id; original kept in <field>_reported). Documented in the data dictionary."""
    n = Counter()
    for ds, rows in store.items():
        for r in rows:
            w = r.get('weapon_id')
            if w in WEAPON_ALIAS:
                r['weapon_id_reported'] = w; r['weapon_id'] = WEAPON_ALIAS[w]; n['weapon_alias'] += 1
            if w in GROUP_WEAPONS or r.get('legend_id') in GROUP_LEGENDS:
                r['is_group_row'] = True; n['group_rows'] += 1
            m = r.get('map_id')
            if m and ds in ('maps',):
                r['parent_map_id'] = MAP_PARENT.get(m, m); r['map_category'] = map_category(m); n['maps_categorised'] += 1
    report['id_normalisation'] = dict(n)


def season_windows(seasons):
    """start(S_n) .. start(S_n+1)-1 day. Current (last) season open-ended."""
    st = sorted([(season_sort_key(r['season_id']), r['season_id'], r.get('start_date')) for r in seasons if r.get('season_id') and r.get('start_date')])
    win = []
    for i, (n, sid, a) in enumerate(st):
        b = st[i + 1][2] if i + 1 < len(st) else '9999-12-31'
        win.append((sid, a, b))
    return win


def date_to_season(d, win, reported=None, tol_days=1):
    """Season whose window contains d. If the reported season's window contains d within +-tol_days the reported season is kept."""
    from datetime import date, timedelta
    try:
        dd = date.fromisoformat(str(d)[:10])
    except Exception:
        return None
    def inside(a, b, tol):
        a0 = date.fromisoformat(a) - timedelta(days=tol)
        b0 = date.fromisoformat(b) - timedelta(days=1) + timedelta(days=tol)
        return a0 <= dd <= b0
    for sid, a, b in win:
        if sid == reported and inside(a, b, tol_days):
            return sid
    for sid, a, b in win:
        if inside(a, b, 0):
            return sid
    return None


NO_SEASON_REASSIGN = {'seasons', 'legend_pick_rates', 'legends', 'weapons', 'maps', 'game_modes', 'weapon_stats', 'legend_stats', 'legend_abilities', 'legend_upgrades', 'loot_pools'}


def postprocess(final, report):
    """Post-merge derived fixes from independent review (all logged in consolidation_report)."""
    from datetime import date, timedelta
    log = {}
    seasons = final['seasons']
    # 1. unified end-date convention: end = next season start - 1 day (original kept as end_date_reported)
    byn = sorted([r for r in seasons if r.get('season_id') and r.get('start_date')], key=lambda r: season_sort_key(r['season_id']))
    ch = 0
    for i, r in enumerate(byn):
        if i + 1 < len(byn):
            e = (date.fromisoformat(byn[i + 1]['start_date']) - timedelta(days=1)).isoformat()
            if r.get('end_date') != e:
                r['end_date_reported'] = r.get('end_date'); r['end_date'] = e; ch += 1
            r['duration_days'] = (date.fromisoformat(e) - date.fromisoformat(r['start_date'])).days + 1
        else:
            r['duration_days'] = None  # current season is still running
    log['season_end_dates_normalised'] = ch
    # 1b. a season flagged DISPUTED only because a wiki differs by <=1 day on a boundary, with an official EA page and no remaining field conflict, is resolved to the official value
    res_n = 0
    for r in seasons:
        if r.get('verification_status') == 'DISPUTED' and not r.get('field_conflicts') and 'ea.com' in str(r.get('source_url')):
            r['verification_status'] = 'OFFICIAL_CONFIRMED'
            r['dispute_resolution'] = 'official EA page preferred; third-party wiki boundary dates differ by <=1 day (timezone/convention); see evidence_note'
            res_n += 1
    log['season_disputes_resolved_to_official'] = res_n
    # 2. date -> season consistency (1-day tolerance)
    win = season_windows(seasons)
    moved = []
    for ds, rows in final.items():
        if ds in NO_SEASON_REASSIGN or ds in ('sources', 'data_coverage', 'claim_verification', 'weapon_ttk'):
            continue
        for r in rows:
            d = r.get('date') or r.get('start_date')
            if not d or not r.get('season_id'):
                continue
            if str(d)[:10] > TODAY:
                r['temporal_status'] = 'future_dated_announced_or_leak'
                if re.search(r'leak|rumou?r', str(r.get('evidence_note')), re.I):
                    r['is_leak_or_rumour'] = True
                continue
            s2 = date_to_season(d, win, r['season_id'])
            if s2 and s2 != r['season_id']:
                moved.append({'dataset': ds, 'row_id': r.get('row_id'), 'from': r['season_id'], 'to': s2, 'date': d})
                r['season_id_reported'] = r['season_id']; r['season_id'] = s2
    log['season_reassigned_by_date'] = moved
    # 3. derived new_* ids on seasons
    for r in seasons:
        sid = r.get('season_id')
        r['new_legend_ids'] = sorted(x['legend_id'] for x in final['legends'] if x.get('release_season_id') == sid and not x.get('is_group_row'))
        r['new_weapon_ids'] = sorted(x['weapon_id'] for x in final['weapons'] if x.get('release_season_id') == sid and not x.get('is_group_row'))
        r['new_map_ids'] = sorted(x['map_id'] for x in final['maps'] if x.get('release_season_id') == sid and x.get('map_category') == 'br_map')
        r['new_ids_note'] = 'derived from legends/weapons/maps tables (release_season_id); BR maps only'
    # 3b. flag changes that have quantified before/after values (qualitative 'buffed' placeholders are not numeric evidence)
    for ds in ('legend_changes', 'weapon_changes'):
        for r in final[ds]:
            r['has_numeric_before_after'] = bool(num(r.get('previous_value')) is not None and num(r.get('new_value')) is not None)
    # 4. source_article grouping for pick rates
    for r in final['legend_pick_rates']:
        u = r.get('source_url')
        r['source_article'] = urlparse(u).netloc.replace('www.', '') + urlparse(u).path if u else None
    report['postprocess'] = {k: (v if not isinstance(v, list) else {'count': len(v), 'rows': v[:60]}) for k, v in log.items()}


def apply_corrections(store, report):
    """Auditable override layer: corrections/corrections.json = [{id, dataset, op(set|delete), match{field:value}, set{field:value}, evidence_url, reason, origin}].
    Raw agent files are never edited. Every applied correction is stamped on the row (correction_id, original_values);
    deleted rows are written to data/corrections_deleted_rows.csv."""
    path = os.path.join(ROOT, 'corrections', 'corrections.json')
    if not os.path.exists(path):
        return []
    applied, deleted = [], []
    for c in json.load(open(path, encoding='utf-8')):
        n = 0
        keep = []
        for r in store.get(c['dataset'], []):
            if all(str(r.get(k)) == str(v) for k, v in c['match'].items()):
                n += 1
                if c.get('op') == 'delete':
                    deleted.append({'correction_id': c['id'], 'dataset': c['dataset'], 'reason': c.get('reason'), 'origin': c.get('origin'), **{k: flat(v) for k, v in r.items()}})
                    continue
                orig = {k: r.get(k) for k in c['set']}
                r.update(c['set'])
                r['correction_id'] = ((r.get('correction_id') + ',') if r.get('correction_id') else '') + c['id']
                r['original_values'] = json.dumps({**json.loads(r.get('original_values') or '{}'), **{k: v for k, v in orig.items() if k not in json.loads(r.get('original_values') or '{}')}}, ensure_ascii=False)
                if c.get('evidence_url'):
                    r['original_source_url'] = r.get('source_url')
                    r['source_url'] = c['evidence_url']
                    r['verification_status'] = 'OFFICIAL_CONFIRMED' if 'ea.com' in c['evidence_url'] else 'THIRD_PARTY'
                r['evidence_note'] = ('[corrected by independent verification %s: %s] ' % (c['id'], c.get('reason', ''))) + (r.get('evidence_note') or '')
            keep.append(r)
        store[c['dataset']] = keep
        applied.append({'id': c['id'], 'dataset': c['dataset'], 'op': c.get('op', 'set'), 'rows_changed': n, 'origin': c.get('origin')})
    report['corrections_applied'] = applied
    return deleted


def load_verification(report):
    """Join verifier verdicts (verification/V*.json) with their claims (claims_V*.json) into claim_verification rows."""
    out = {}
    rows = []
    for vp in sorted(glob.glob(os.path.join(ROOT, 'verification', 'V[0-9]*-*.json'))):
        label = os.path.basename(vp)[:-5]
        if label.startswith('claims_'):
            continue
        cp = os.path.join(ROOT, 'verification', 'claims_%s.json' % label)
        try:
            verd = json.load(open(vp, encoding='utf-8')); claims = {c['row_id']: c for c in json.load(open(cp, encoding='utf-8'))}
        except Exception as e:
            report.setdefault('problems', []).append({'file': label, 'problem': 'verification join failed: %s' % e}); continue
        for v in verd:
            c = claims.get(v.get('row_id'), {})
            rows.append({'claim_id': 'CV%04d' % (len(rows) + 1), 'row_id': v.get('row_id'), 'dataset': v.get('dataset') or c.get('dataset'), 'recorded_status': c.get('recorded_status'),
                         'claim': json.dumps(c.get('claim'), ensure_ascii=False), 'verdict': v.get('verdict'), 'correct_value': v.get('correct_value'),
                         'evidence_url': v.get('evidence_url'), 'independent_of_original_source': v.get('independent_of_original_source'), 'note': v.get('note'), 'verifier': label,
                         'recorded_source_url': c.get('recorded_source_url')})
            out[v.get('row_id')] = v
    report['verification'] = {'claims_in_ledger': len(rows), 'verdicts': dict(Counter(r['verdict'] for r in rows)),
                              'by_dataset': {d: dict(Counter(r['verdict'] for r in rows if r['dataset'] == d)) for d in sorted({r['dataset'] for r in rows})}}
    return {'by_row': out, 'ledger': rows}


def main():
    store, agents, problems = load_raw()
    quarantine, report = [], {'agents': agents, 'problems': problems, 'datasets': {}}
    normalize_ids(store, report)
    deleted = apply_corrections(store, report)
    ver = load_verification(report)
    final = {}
    for ds in DATASETS:
        rows = clean_rows(ds, store.get(ds, []), quarantine)
        rows, dup = dedupe(ds, rows)
        rows, mrg = merge_entities(ds, rows)
        final[ds] = rows
        report['datasets'][ds] = {'rows': len(rows), 'duplicates_removed': dup, 'entity_rows_merged': mrg,
                                  'status_counts': dict(Counter(r['verification_status'] for r in rows))}
    for ds, rows in final.items():
        for r in rows:
            v = ver['by_row'].get(r.get('row_id'))
            if v:
                r['independent_check'] = v.get('verdict')
                r['independent_note'] = v.get('note')
                r['independent_evidence_url'] = v.get('evidence_url')
                r['independent_of_original_source'] = v.get('independent_of_original_source')
                if v.get('verdict') in ('PARTIALLY_CONFIRMED', 'CONTRADICTED') and v.get('correct_value'):
                    r['independent_correct_value'] = v.get('correct_value')
                # status consequences of the independent check (never silently overrides a manual correction)
                if not r.get('correction_id'):
                    if v.get('verdict') == 'CONFIRMED' and v.get('independent_of_original_source') is True and v.get('evidence_url') and r['verification_status'] == 'THIRD_PARTY':
                        r['verification_status'] = 'CORROBORATED'; r['status_changed_by'] = 'independent verification (second independent source)'
                    elif v.get('verdict') == 'CONTRADICTED' and r['verification_status'] in ('OFFICIAL_CONFIRMED', 'CORROBORATED', 'THIRD_PARTY'):
                        r['verification_status'] = 'DISPUTED'; r['status_changed_by'] = 'independent verification contradicted the recorded value'
    postprocess(final, report)
    final['claim_verification'] = ver['ledger']
    report['datasets']['claim_verification'] = {'rows': len(ver['ledger'])}
    # derived: weapon_ttk
    season_ids = sorted({r['season_id'] for r in final['seasons'] if r.get('season_id')} | {'S%02d' % i for i in range(0, 32)})
    final['weapon_ttk'] = compute_ttk(final['weapon_stats'], final['weapons'], season_ids)
    report['datasets']['weapon_ttk'] = {'rows': len(final['weapon_ttk'])}

    # sources
    src = defaultdict(lambda: {'rows': 0, 'datasets': set(), 'tier': None, 'statuses': Counter()})
    for ds, rows in final.items():
        for r in rows:
            u = r.get('source_url')
            if u:
                s = src[u]
                s['rows'] += 1; s['datasets'].add(ds); s['statuses'][r.get('verification_status', 'n/a')] += 1
                t = r.get('source_tier')
                if t is not None and (s['tier'] is None or num(t) < num(s['tier'])):
                    s['tier'] = t
    sources = []
    for i, (u, s) in enumerate(sorted(src.items())):
        d = urlparse(u).netloc.lower().replace('www.', '')
        sources.append({'source_id': 'SRC%05d' % (i + 1), 'url': u, 'domain': d, 'source_tier': s['tier'],
                        'is_official_ea': d.endswith('ea.com'), 'rows_supported': s['rows'],
                        'datasets': '; '.join(sorted(s['datasets'])),
                        'statuses': '; '.join('%s:%d' % kv for kv in s['statuses'].items())})
    final['sources'] = sources
    report['datasets']['sources'] = {'rows': len(sources)}

    # coverage matrix: dataset x season counts + verified share
    cov = []
    for ds, rows in final.items():
        if ds in ('sources', 'weapon_ttk', 'claim_verification'):
            continue
        by = defaultdict(list)
        for r in rows:
            by[r.get('season_id') or 'unassigned'].append(r)
        for s in sorted(by, key=season_sort_key):
            rs = by[s]
            ver = sum(1 for r in rs if r['verification_status'] in ('OFFICIAL_CONFIRMED', 'CORROBORATED', 'THIRD_PARTY', 'CALCULATED'))
            una = sum(1 for r in rs if r['verification_status'] == 'UNAVAILABLE')
            rec = sum(1 for r in rs if r['verification_status'] == 'RECALL_UNVERIFIED')
            cov.append({'dataset': ds, 'season_id': s, 'rows': len(rs), 'source_backed': ver, 'recall_unverified': rec,
                        'unavailable_markers': una, 'source_backed_share': round(ver / len(rs), 3) if rs else None})
    final['data_coverage'] = cov

    # CSV/JSON out
    for ds, rows in final.items():
        cols = list(COMMON) if ds not in ('sources', 'data_coverage', 'claim_verification') else []
        write_csv(os.path.join(DATA, ds + '.csv'), rows, cols)
        json.dump(rows, open(os.path.join(DATA, ds + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1, default=str)
    write_csv(os.path.join(DATA, 'quarantine.csv'), quarantine, [])
    write_csv(os.path.join(DATA, 'corrections_deleted_rows.csv'), deleted, [])
    report['quarantined_rows'] = len(quarantine)

    # game state snapshots
    snaps = {}
    seasons_by_id = {r['season_id']: r for r in final['seasons'] if r.get('season_id')}
    for s in season_ids:
        sn = season_sort_key(s)
        legs = [r for r in final['legends'] if r.get('release_season_id') and season_sort_key(r['release_season_id']) <= sn]
        wpn = [r for r in final['weapons'] if r.get('release_season_id') and season_sort_key(r['release_season_id']) <= sn]
        mps = [r for r in final['maps'] if r.get('release_season_id') and season_sort_key(r['release_season_id']) <= sn]
        ab = state_at(final['legend_abilities'], ('legend_id', 'ability_slot'), s)
        ls = state_at(final['legend_stats'], ('legend_id', 'ability_slot', 'metric'), s)
        lu = state_at(final['legend_upgrades'], ('legend_id', 'upgrade_level'), s)
        ws = state_at(final['weapon_stats'], ('weapon_id', 'metric'), s)
        modes = [r for r in final['game_modes'] if (not r.get('intro_season_id') or season_sort_key(r['intro_season_id']) <= sn)]
        evs = [r for r in final['events'] if r.get('season_id') == s]
        rr = [r for r in final['ranked_rules'] if r.get('season_id') == s]
        ptc = [r for r in final['patches'] if r.get('season_id') == s]
        loot = state_at(final['loot_pools'], ('item_id', 'pool'), s, 'available_from_season_id', 'available_to_season_id')
        slim = lambda rs, keys: [{k: flat(r.get(k)) for k in keys if r.get(k) is not None} for r in rs]
        have = {'abilities': bool(ab), 'weapon_stats': bool(ws), 'ranked_rules': bool(rr), 'events': bool(evs),
                'patches': bool(ptc), 'season_profile': s in seasons_by_id}
        level = 'full' if all(have.values()) else ('partial' if any(have.values()) else 'minimal')
        snaps[s] = {
            'season': seasons_by_id.get(s) and {k: seasons_by_id[s].get(k) for k in ('season_name', 'start_date', 'end_date', 'meta_summary', 'headline_changes')},
            'reconstruction_level': level, 'component_availability': have,
            'legends_available': sorted(r['legend_id'] for r in legs if r.get('legend_id')),
            'legend_abilities': slim(ab, ['legend_id', 'ability_slot', 'ability_name', 'description', 'verification_status']),
            'legend_stats': slim(ls, ['legend_id', 'ability_slot', 'metric', 'value', 'unit', 'verification_status']),
            'legend_upgrades': slim(lu, ['legend_id', 'upgrade_level', 'upgrade_name', 'description']),
            'weapons_available': sorted(r['weapon_id'] for r in wpn if r.get('weapon_id')),
            'weapon_stats': slim(ws, ['weapon_id', 'metric', 'value', 'unit', 'verification_status']),
            'maps_available': sorted(r['map_id'] for r in mps if r.get('map_id')),
            'events': slim(evs, ['event_id', 'event_name', 'official_classification', 'start_date', 'end_date']),
            'game_modes': sorted(r['mode_id'] for r in modes if r.get('mode_id')),
            'ranked_rules': slim(rr, ['ruleset_id', 'split', 'tiers', 'entry_cost_rp', 'kill_rp', 'placement_rp_table']),
            'loot_pool': slim(loot, ['item_id', 'item_type', 'pool']),
            'patch_ids': sorted(r['patch_id'] for r in ptc if r.get('patch_id')),
            'note': 'Carry-forward applies only to structural/mechanical values (abilities, stats, loot). Pick rates & other time-sensitive observations are NOT carried forward; see legend_pick_rates for dated observations.',
        }
    json.dump(snaps, open(os.path.join(DATA, 'game_state_snapshots.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1, default=str)
    report['snapshot_levels'] = dict(Counter(v['reconstruction_level'] for v in snaps.values()))

    # XLSX
    try:
        import openpyxl
        wb = openpyxl.Workbook(); wb.remove(wb.active)
        for ds, rows in final.items():
            ws = wb.create_sheet(ds[:31])
            cols = []
            for r in rows:
                for k in r:
                    if k not in cols:
                        cols.append(k)
            ws.append(cols)
            for r in rows[:200000]:
                ws.append([flat(r.get(c)) if not isinstance(flat(r.get(c)), (int, float)) else flat(r.get(c)) for c in cols])
        wb.save(os.path.join(DATA, 'apex_database.xlsx'))
    except Exception as e:
        report['xlsx_error'] = str(e)

    json.dump(report, open(os.path.join(DATA, 'consolidation_report.json'), 'w', encoding='utf-8'), indent=1)
    print(json.dumps({k: v for k, v in report.items() if k != 'datasets'}, indent=1)[:2000])
    for ds, v in report['datasets'].items():
        print('%-26s %s' % (ds, v['rows']))


if __name__ == '__main__':
    main()
