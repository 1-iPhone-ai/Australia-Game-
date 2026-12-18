#!/usr/bin/env python3
"""Advanced statistical analysis over the canonical database (data/*.json).

Writes analysis/analysis_results.json (+ CSV tables). Every statistic reports n; where the data is too thin the
result is {"status": "insufficient_data", "reason": ...} rather than a guess. Formulas: see analysis/METHODS.md.
Reproduce:  python3 scripts/consolidate.py && python3 scripts/analysis.py
"""
import json, os, math, csv, statistics as st
from collections import Counter, defaultdict
from datetime import date

import numpy as np
from scipy import stats as sps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = lambda n: json.load(open(os.path.join(ROOT, 'data', n + '.json'), encoding='utf-8'))
OUT = os.path.join(ROOT, 'analysis'); os.makedirs(OUT, exist_ok=True)
BACKED = {'OFFICIAL_CONFIRMED', 'CORROBORATED', 'THIRD_PARTY'}
TODAY = date(2026, 12, 18)
res = {'as_of': TODAY.isoformat(), 'notes': []}


def num(v):
    try:
        return None if v is None or isinstance(v, bool) else float(v)
    except Exception:
        return None


def pdate(s):
    try:
        return date.fromisoformat(str(s)[:10])
    except Exception:
        return None


def sn(s):
    try:
        return int(str(s)[1:])
    except Exception:
        return None


def insufficient(reason, **kw):
    return {'status': 'insufficient_data', 'reason': reason, **kw}


def summarize(xs):
    xs = [x for x in xs if x is not None]
    if not xs:
        return insufficient('no numeric values')
    o = {'n': len(xs), 'mean': round(float(np.mean(xs)), 3), 'median': round(float(np.median(xs)), 3), 'min': min(xs), 'max': max(xs)}
    if len(xs) > 1:
        o['sd'] = round(float(np.std(xs, ddof=1)), 3)
        if len(xs) >= 5:
            rng = np.random.default_rng(12345)
            bs = [np.mean(rng.choice(xs, len(xs))) for _ in range(5000)]
            o['mean_ci95_bootstrap'] = [round(float(np.percentile(bs, 2.5)), 3), round(float(np.percentile(bs, 97.5)), 3)]
    return o


def write(name, rows):
    if not rows:
        return
    cols = []
    for r in rows:
        for k in r:
            if k not in cols: cols.append(k)
    with open(os.path.join(OUT, name), 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=cols); w.writeheader(); w.writerows(rows)


seasons = {r['season_id']: r for r in D('seasons') if r.get('season_id')}
legends = {r['legend_id'] for r in D('legends') if r.get('legend_id')}
sids = sorted(seasons, key=sn)

# ---------- 1. Balance adjustment counts ----------
def count_changes(rows, ent):
    valid = [r for r in rows if r['verification_status'] != 'UNAVAILABLE' and r.get(ent) and r.get('classification') and not r.get('is_group_row')]
    out = {'rows_total_incl_placeholders': len(rows), 'rows_counted': len(valid)}
    cls = Counter(r['classification'] for r in valid)
    out['by_classification_all_counted'] = dict(cls)
    backed = [r for r in valid if r['verification_status'] in BACKED]
    out['by_classification_source_backed'] = dict(Counter(r['classification'] for r in backed))
    out['by_entity_buff_nerf_source_backed'] = {e: dict(Counter(r['classification'] for r in backed if r[ent] == e)) for e in sorted({r[ent] for r in backed})}
    byseason = defaultdict(Counter)
    for r in valid:
        byseason[r.get('season_id') or 'unassigned'][r['classification']] += 1
    out['by_season'] = {s: dict(c) for s, c in sorted(byseason.items(), key=lambda kv: (sn(kv[0]) if sn(kv[0]) is not None else 99))}
    return out
lc = D('legend_changes'); wc = D('weapon_changes')
res['legend_balance'] = count_changes(lc, 'legend_id')
res['weapon_balance'] = count_changes(wc, 'weapon_id')
res['notes'].append('Balance counts reflect only changes retrieved by the research run, NOT the complete official history; they are lower bounds. See coverage matrix.')
rows = []
for s in sids:
    L = res['legend_balance']['by_season'].get(s, {}); W = res['weapon_balance']['by_season'].get(s, {})
    rows.append({'season_id': s, 'season_name': seasons[s].get('season_name'), 'legend_changes_documented': sum(L.values()), 'weapon_changes_documented': sum(W.values()),
                 'legend_buff': L.get('buff', 0), 'legend_nerf': L.get('nerf', 0), 'weapon_buff': W.get('buff', 0), 'weapon_nerf': W.get('nerf', 0)})
write('balance_by_season.csv', rows)

# ---------- 2. Patch cadence ----------
all_patch_rows = D('patches')
patches = [r for r in all_patch_rows if r['verification_status'] != 'UNAVAILABLE' and r.get('patch_type') != 'announcement' and not r.get('temporal_status')]
dts = sorted({pdate(r.get('date')) for r in patches if pdate(r.get('date'))})
gaps = [(b - a).days for a, b in zip(dts, dts[1:])]
res['patch_cadence'] = {'patches_in_registry': len(patches), 'distinct_dated_patches': len(dts),
                        'gap_days': summarize(gaps), 'first': str(dts[0]) if dts else None, 'last': str(dts[-1]) if dts else None,
                        'by_type': dict(Counter(r.get('patch_type') for r in patches)),
                        'excluded_announcements_or_future': len(all_patch_rows) - len(patches),
                        'caveat': 'Registry is the set of patches the research could retrieve, not every hotfix; cadence is an upper bound on gaps. Pre-season announcements, future-dated rows and UNAVAILABLE placeholders are excluded.'}
bys = Counter(r.get('season_id') for r in patches)
write('patches_per_season.csv', [{'season_id': s, 'patches_documented': bys.get(s, 0)} for s in sids])

# ---------- 3. Season durations ----------
dur = [(s, seasons[s].get('duration_days')) for s in sids if s != 'S00' and num(seasons[s].get('duration_days')) is not None]
first = [d for s, d in dur if sn(s) <= 15]; second = [d for s, d in dur if sn(s) >= 16]
mw = sps.mannwhitneyu(first, second, alternative='two-sided') if len(first) >= 5 and len(second) >= 5 else None
res['season_duration_days'] = {
    'convention': 'duration = days from season start to the day before the next season start (inclusive count); S00 (launch period) and the running season are excluded',
    'overall': summarize([d for _, d in dur]), 'first_half_S01_S15': summarize(first), 'second_half_S16_S30': summarize(second),
    'first_vs_second_half_mann_whitney': ({'U': float(mw.statistic), 'p': round(float(mw.pvalue), 4), 'interpretation': 'two-sided test; descriptive, no causal reading'} if mw else insufficient('too few seasons')),
    'by_season': {s: d for s, d in dur},
    'disputed_season_dates': [s for s in sids if seasons[s].get('verification_status') == 'DISPUTED' or seasons[s].get('field_conflicts')]}
write('season_durations.csv', [{'season_id': s, 'duration_days': d} for s, d in dur])

# ---------- 4. Events ----------
ev = [r for r in D('events') if r['verification_status'] != 'UNAVAILABLE' and r.get('event_name')]
def evdur(r):
    a, b = pdate(r.get('start_date')), pdate(r.get('end_date'))
    return (b - a).days if a and b and b >= a else None
for r in ev: r['_dur'] = evdur(r)
cls_ct = Counter((r.get('official_classification') or 'unspecified') for r in ev)
res['events'] = {'events_registered': len(ev), 'with_both_dates': sum(1 for r in ev if r['_dur'] is not None),
                 'by_official_classification_verbatim': dict(cls_ct.most_common()),
                 'duration_days_all': summarize([r['_dur'] for r in ev]),
                 'per_season_count': dict(sorted(Counter(r.get('season_id') for r in ev).items(), key=lambda kv: sn(kv[0]) or 99)),
                 'note': 'Classification kept verbatim as published at the time; not retro-labelled.'}
write('events_duration.csv', [{'event': r['event_name'], 'classification': r.get('official_classification'), 'season_id': r.get('season_id'), 'start': r.get('start_date'), 'end': r.get('end_date'), 'duration_days': r['_dur'], 'status': r['verification_status']} for r in ev])

# ---------- 5. Game modes ----------
modes = [r for r in D('game_modes') if r['verification_status'] != 'UNAVAILABLE']
life = []
for r in modes:
    a = pdate(r.get('intro_date')); b = pdate(r.get('removed_date')) or (TODAY if r.get('status') in ('permanent', 'returning') else None)
    if a and b: life.append({'mode': r.get('name') or r.get('mode_id'), 'status': r.get('status'), 'intro': str(a), 'end': str(b), 'days': (b - a).days})
res['game_modes'] = {'registered': len(modes), 'by_status': dict(Counter(r.get('status') for r in modes)), 'longevity_days': summarize([x['days'] for x in life]),
                     'note': 'Longevity uses removed_date, or today for permanent/returning modes; LTM modes with unknown end excluded.'}
write('mode_longevity.csv', life)

# ---------- 6. Pick-rate analytics ----------
pr_all = D('legend_pick_rates')
pr = [r for r in pr_all if r['verification_status'] in BACKED and num(r.get('value')) is not None and r.get('legend_id') and not r.get('is_group_row')]
groups = defaultdict(list)
for r in pr:   # one set = one article (source_url) x scope x tier x window x metric; tracker_name strings are free text and NOT used for grouping
    groups[(r.get('source_url'), r.get('mode_scope'), r.get('ranked_tier'), r.get('observation_start'), r.get('observation_end'), r.get('metric'))].append(r)
conc, excluded_sets = [], []
for k, g in groups.items():
    vals = {}
    for r in g: vals.setdefault(r['legend_id'], num(r['value']))
    tot = sum(vals.values())
    if len(vals) < 8:
        excluded_sets.append({'source': k[0], 'metric': k[5], 'legends_n': len(vals), 'why': 'fewer than 8 unique legends'}); continue
    if k[5] != 'pick_rate' or not (85 <= tot <= 115):
        excluded_sets.append({'source': k[0], 'metric': k[5], 'legends_n': len(vals), 'sum': round(tot, 1), 'why': 'not a share-of-players distribution summing to ~100% (HHI would be meaningless)'}); continue
    shares = [v / tot for v in vals.values()]
    hhi = sum(x * x for x in shares) * 10000; H = -sum(x * math.log(x) for x in shares if x > 0)
    conc.append({'source': k[0], 'scope': k[1], 'tier': k[2], 'start': k[3], 'end': k[4], 'metric': k[5], 'legends_n': len(vals), 'sum_of_values': round(tot, 2),
                 'top3': sorted(vals, key=vals.get, reverse=True)[:3], 'top1_share_pct_of_listed': round(max(shares) * 100, 1),
                 'hhi_0_10000': round(hhi, 0), 'effective_n_legends_exp_shannon': round(math.exp(H), 2),
                 'tracker_labels': sorted({str(r.get('tracker_name')) for r in g})})
res['pick_rates'] = {'source_backed_observations': len(pr), 'distinct_observation_sets': len(groups), 'sets_with_8plus_legends': len(conc),
                     'concentration_by_set': conc, 'sets_excluded_from_concentration': excluded_sets,
                     'method_note': 'A set = one source article x scope x tier x window x metric. Concentration requires >=8 unique legends and a pick-rate sum of 85-115 (a share-of-players distribution). Values are comparable ONLY within a set; different trackers have different, unknown, selection-biased populations.'}
write('pick_rate_concentration.csv', [{**c, 'top3': ' / '.join(c['top3']), 'tracker_labels': ' | '.join(c['tracker_labels'])} for c in conc])
# correlation between tiers/scopes WITHIN the same article only (same tracker, same metric, same window), >=8 common legends
corrs = []
keys = list(groups)
for i in range(len(keys)):
    for j in range(i + 1, len(keys)):
        a, b = keys[i], keys[j]
        if a[0] != b[0] or a[5] != b[5] or a[3:5] != b[3:5] or a[1:3] == b[1:3]:
            continue
        A = {r['legend_id']: num(r['value']) for r in groups[a]}; B = {r['legend_id']: num(r['value']) for r in groups[b]}
        common = sorted(set(A) & set(B))
        if len(common) >= 8:
            x = [A[c] for c in common]; y = [B[c] for c in common]
            if len(set(x)) > 1 and len(set(y)) > 1:
                pr_, pp = sps.pearsonr(x, y); sr, sp = sps.spearmanr(x, y)
                corrs.append({'source': a[0], 'set_a': '%s|%s' % a[1:3], 'set_b': '%s|%s' % b[1:3], 'n_common_legends': len(common),
                              'pearson_r': round(float(pr_), 3), 'pearson_p': round(float(pp), 4), 'spearman_rho': round(float(sr), 3), 'spearman_p': round(float(sp), 4)})
res['pick_rate_cross_set_correlations'] = corrs if corrs else insufficient('no article gives two scopes/tiers of the same metric and window with >=8 common legends')
write('pick_rate_correlations.csv', corrs)

# pre/post balance-change pick-rate analysis (eligible pairs only)
elig = []
chg = [r for r in lc if r.get('classification') in ('buff', 'nerf', 'rework') and r['verification_status'] in BACKED and r.get('date')]
for c in chg:
    d0 = pdate(c['date'])
    before = [r for r in pr if r['legend_id'] == c['legend_id'] and pdate(r.get('observation_end')) and pdate(r['observation_end']) < d0]
    after = [r for r in pr if r['legend_id'] == c['legend_id'] and pdate(r.get('observation_start')) and pdate(r['observation_start']) >= d0]
    for b in before:
        for a in after:
            if (a.get('source_url'), a.get('mode_scope'), a.get('ranked_tier'), a.get('metric')) == (b.get('source_url'), b.get('mode_scope'), b.get('ranked_tier'), b.get('metric')):
                elig.append({'legend_id': c['legend_id'], 'change_date': c['date'], 'classification': c['classification'], 'metric_changed': c.get('metric'), 'before': num(b['value']), 'after': num(a['value']),
                             'pp_change': round(num(a['value']) - num(b['value']), 2), 'tracker': a.get('tracker_name'), 'scope': a.get('mode_scope'), 'tier': a.get('ranked_tier')})
res['pre_post_balance_effect'] = {'eligible_pairs': len(elig), 'pairs': elig} if elig else insufficient(
    'no legend has pick-rate observations from the same source/scope/tier on both sides of a dated source-backed balance change (pre/post effects cannot be estimated; no causal claim about balance changes and popularity is made)', eligible_pairs=0)
write('pre_post_pairs.csv', elig)

# ---------- 7. Weapon lethality ----------
ttk = D('weapon_ttk')
def tab(season, metric, cfg=None, backed_only=True):
    out = {}
    for r in ttk:
        if r['season_id'] == season and r['metric'] == metric and (cfg is None or r.get('health_config') == cfg):
            if backed_only and r.get('input_provenance') != 'all_inputs_source_backed':
                continue
            out[r['weapon_id']] = r['value']
    return out
cur = 'S31'
res['weapon_lethality'] = {
    'season': cur,
    'theoretical_dps_body_source_backed_inputs': dict(sorted(tab(cur, 'theoretical_dps_body').items(), key=lambda kv: -kv[1])),
    'ttk_body_s_vs_purple_200hp_source_backed_inputs': dict(sorted(tab(cur, 'ttk_body_s', 'purple_gold_200').items(), key=lambda kv: kv[1])),
    'damage_per_magazine_source_backed_inputs': dict(sorted(tab(cur, 'damage_per_magazine').items(), key=lambda kv: -kv[1])),
    'weapons_with_complete_current_inputs': len(tab(cur, 'theoretical_dps_body')),
    'weapons_registered': len(D('weapons')),
    'inputs_carried_forward': {r['weapon_id']: r.get('oldest_input_age_seasons') for r in ttk if r['season_id'] == cur and r['metric'] == 'theoretical_dps_body'},
    'inputs_carried_forward_note': 'value = number of seasons between the oldest input stat valid-from and S31; >0 means at least one input was carried forward from an earlier season and not re-verified for S31',
    'caveat': 'Theoretical body-shot values: ignore recoil, accuracy, burst delays, charge/spin-up, reloads (except sustained metric) and headshots. Practical effectiveness differs.'}
res['ttk_trend'] = insufficient('weapon set and stat coverage differ per season, so a cross-season mean TTK is not like-for-like; per-weapon calculated series are in weapon_ttk.csv')
write('weapon_current_lethality.csv', [{'weapon_id': w, 'dps_body': v, 'ttk_purple_s': tab(cur, 'ttk_body_s', 'purple_gold_200').get(w), 'dmg_per_mag': tab(cur, 'damage_per_magazine').get(w)} for w, v in tab(cur, 'theoretical_dps_body').items()])
wchg_pct = [(r['weapon_id'], r.get('pct_change'), r.get('metric'), r.get('classification')) for r in wc if num(r.get('pct_change')) is not None and r['verification_status'] in BACKED]
res['weapon_largest_numeric_changes'] = sorted([{'weapon_id': w, 'pct_change': p, 'metric': m, 'classification': c} for w, p, m, c in wchg_pct], key=lambda x: -abs(float(x['pct_change'])))[:15]
lchg_pct = [(r['legend_id'], r.get('pct_change'), r.get('metric'), r.get('classification'), r.get('season_id')) for r in lc if num(r.get('pct_change')) is not None and r['verification_status'] in BACKED]
res['legend_largest_numeric_changes'] = sorted([{'legend_id': a, 'pct_change': b, 'metric': c, 'classification': d, 'season_id': e} for a, b, c, d, e in lchg_pct], key=lambda x: -abs(float(x['pct_change'])))[:15]

# ---------- 8. Population ----------
pop = [r for r in D('player_population') if r['verification_status'] != 'UNAVAILABLE' and num(r.get('value')) is not None]
bym = defaultdict(list)
for r in pop: bym[r.get('metric')].append(r)
popout = {}
for m, g in bym.items():
    g = sorted(g, key=lambda r: str(r.get('observation_start') or r.get('date')))
    popout[m] = {'n': len(g), 'series': [{'start': r.get('observation_start'), 'end': r.get('observation_end'), 'value': num(r['value']), 'unit': r.get('unit'), 'scope': r.get('platform_scope'), 'status': r['verification_status'], 'src': r.get('source_url')} for r in g]}
    vals = [num(r['value']) for r in g]
res['player_population'] = {'metrics': popout, 'coverage_note': 'Steam CCU and EA-reported counts are different metrics and are never combined; no cross-platform extrapolation attempted.'} if popout else insufficient('no numeric population observations')
write('population_series.csv', [dict(metric=m, **x) for m, v in popout.items() for x in v['series']])

# ---------- 9. Season rankings (explicit methodology) ----------
ranks = []
for s in sids:
    L = sum(res['legend_balance']['by_season'].get(s, {}).values()); W = sum(res['weapon_balance']['by_season'].get(s, {}).values())
    ranks.append({'season_id': s, 'name': seasons[s].get('season_name'), 'patches_documented': bys.get(s, 0), 'legend_changes': L, 'weapon_changes': W,
                  'events': res['events']['per_season_count'].get(s, 0), 'total_documented_changes': bys.get(s, 0) + L + W,
                  'transformative_flag_by_research': str(seasons[s].get('transformative_flag')).lower() in ('true', '1', 'yes')})
ranks.sort(key=lambda r: -r['total_documented_changes'])
res['season_rankings'] = {'label': 'DOCUMENTATION DENSITY (rows retrieved per season), not volume of real change', 'all': sorted(ranks, key=lambda r: sn(r['season_id']) or 0), 'method': 'rank by (patch registry rows + documented legend-change rows + documented weapon-change rows); documentation-density measure, biased toward better-covered seasons — not a measure of true change volume.', 'top10': ranks[:10]}
write('season_rankings.csv', ranks)

# ---------- 10. Class representation (legends) ----------
cl = Counter((r.get('class_current') or r.get('class_original') or 'unknown') for r in D('legends'))
res['legend_classes'] = dict(cl)
rel = Counter(r.get('release_season_id') for r in D('legends'))
res['legend_release_cadence'] = {'legends': sum(rel.values()), 'by_release_season': dict(sorted(rel.items(), key=lambda kv: sn(kv[0]) if sn(kv[0]) is not None else 99))}

# ---------- 11. Evidence quality ----------
q = {}
for ds in ['seasons', 'patches', 'legends', 'legend_changes', 'legend_stats', 'legend_pick_rates', 'legend_performance', 'weapons', 'weapon_stats', 'weapon_changes', 'events', 'game_modes', 'ranked_rules', 'ranked_distribution', 'competitive_meta', 'player_population', 'gameplay_changes', 'technical_changes', 'equipment', 'maps']:
    try: rows = D(ds)
    except Exception: continue
    c = Counter(r['verification_status'] for r in rows); assess = len(rows) - c['UNAVAILABLE']
    f = lambda n: round(n / assess, 3) if assess else None
    q[ds] = {'rows': len(rows), 'unavailable_placeholder_rows': c['UNAVAILABLE'], 'assessable_rows': assess, **dict(c),
             'official_share_of_assessable': f(c['OFFICIAL_CONFIRMED']),
             'corroborated_by_2plus_sources_share': f(c['CORROBORATED']),
             'any_citation_share': f(c['OFFICIAL_CONFIRMED'] + c['CORROBORATED'] + c['THIRD_PARTY'] + c['DISPUTED']),
             'disputed_share': f(c['DISPUTED']), 'no_citation_or_estimate_share': f(c['RECALL_UNVERIFIED'] + c['ESTIMATE'] + c['INFERENCE'])}
res['evidence_quality'] = q
res['evidence_quality_note'] = 'any_citation_share counts rows that cite a source (single-source rows included); only OFFICIAL_CONFIRMED and CORROBORATED rows meet a verification standard. Shares are over assessable rows (UNAVAILABLE placeholders excluded).'


# ---------- 12. Explicit-method rankings (brief section 18) ----------
rk = {'method_note': 'Every ranking states its metric, population and evidence filter. Rankings of documentation counts measure what was RETRIEVED, not true change volume. No subjective strength ranking is made.'}
lcx = [r for r in D('legend_changes') if r['verification_status'] in BACKED and r.get('legend_id') in legends and not r.get('is_group_row')]
def topn(counter, n=10): return [{'id': k, 'count': v} for k, v in counter.most_common(n)]
rk['legend_most_documented_buffs'] = topn(Counter(r['legend_id'] for r in lcx if r.get('classification') == 'buff'))
rk['legend_most_documented_nerfs'] = topn(Counter(r['legend_id'] for r in lcx if r.get('classification') == 'nerf'))
rk['legend_most_reworks'] = topn(Counter(r['legend_id'] for r in lcx if r.get('classification') == 'rework' or r.get('ability') == 'class'))
rk['legend_most_documented_changes_any'] = topn(Counter(r['legend_id'] for r in lcx if r.get('classification') in ('buff', 'nerf', 'rework', 'mixed')))
rk['legend_ranking_basis'] = 'source-backed legend_changes rows (OFFICIAL/CORROBORATED/THIRD_PARTY), non-group; counts are documented rows retrieved, a lower bound.'
# pick rates: per article, never merged
pk = []
for k, g in groups.items():
    vals = {}
    for r in g: vals.setdefault(r['legend_id'], num(r['value']))
    if len(vals) >= 6 and k[5] == 'pick_rate':
        o = sorted(vals.items(), key=lambda kv: -kv[1])
        pk.append({'source': k[0], 'scope': k[1], 'tier': k[2], 'start': k[3], 'end': k[4], 'legends_listed': len(o), 'highest': o[:5], 'lowest': o[-3:]})
rk['legend_pick_rate_rankings_per_source_set'] = pk if pk else insufficient('no source set lists >=6 legends with the pick_rate metric')
# popularity changes: same source domain+scope+tier+metric, two different windows
from urllib.parse import urlparse as _up
chg = []
by_key = defaultdict(list)
for r in pr:
    if r.get('observation_start'): by_key[(r['legend_id'], _up(r['source_url']).netloc, r.get('mode_scope'), r.get('ranked_tier'), r.get('metric'))].append(r)
for k, rs in by_key.items():
    rs = sorted({(r['observation_start'], r.get('observation_end')): r for r in rs}.values(), key=lambda r: r['observation_start'])
    if len(rs) >= 2:
        a, b = rs[0], rs[-1]
        chg.append({'legend_id': k[0], 'source_domain': k[1], 'scope': k[2], 'tier': k[3], 'from_window': a['observation_start'], 'to_window': b['observation_start'], 'from': num(a['value']), 'to': num(b['value']), 'pp_change': round(num(b['value']) - num(a['value']), 2), 'caveat': 'two articles of the same domain may use different populations'})
chg.sort(key=lambda x: -x['pp_change'])
rk['legend_popularity_changes_same_domain_scope_tier'] = {'pairs': len(chg), 'largest_increases': chg[:5], 'largest_decreases': chg[::-1][:5]} if chg else insufficient('no legend has two windows from the same source domain, scope, tier and metric')
cur_pr = [r for r in pr_all if r.get('verification_status') != 'UNAVAILABLE' and num(r.get('value')) is not None and str(r.get('observation_end') or '') >= '2026-08-04']
rk['current_pick_rate_observations_S30_S31'] = {'rows': len(cur_pr), 'by_scope_tier': dict(Counter((r.get('mode_scope'), r.get('ranked_tier')) for r in cur_pr).most_common()) if False else {str(k): v for k, v in Counter((r.get('mode_scope'), r.get('ranked_tier')) for r in cur_pr).most_common()}}
tier_rows = [r for r in pr_all if r.get('mode_scope') == 'ranked_tier' and num(r.get('value')) is not None]
rk['pick_rates_by_ranked_tier'] = {'observations': len(tier_rows), 'tiers_with_data': sorted({str(r.get('ranked_tier')) for r in tier_rows}), 'status': 'tier-level coverage is sparse; see pick_rates.sets_excluded_from_concentration'} if tier_rows else insufficient('no numeric ranked-tier pick-rate observation was retrieved')
# weapons
cat = {r['weapon_id']: r.get('category') for r in D('weapons')}
def lethal(season, backed):
    out = []
    ws_ = {r['weapon_id'] for r in ttk if r['season_id'] == season}
    for w in sorted(ws_):
        row = {'weapon_id': w, 'category': cat.get(w)}
        ok = False
        for m, cfg, key in (('theoretical_dps_body', None, 'dps_body'), ('damage_per_magazine', None, 'dmg_per_mag'), ('ttk_body_s', 'purple_gold_200', 'ttk_purple_s'), ('shots_to_kill', 'purple_gold_200', 'shots_purple')):
            for r in ttk:
                if r['season_id'] == season and r['weapon_id'] == w and r['metric'] == m and (cfg is None or r.get('health_config') == cfg):
                    row[key] = r['value']; row['input_provenance'] = r.get('input_provenance'); row['oldest_input_age_seasons'] = r.get('oldest_input_age_seasons'); ok = True
        if ok and (not backed or row.get('input_provenance') == 'all_inputs_source_backed'): out.append(row)
    return out
allw = lethal(cur, False)
rk['weapon_lethality_S31_all_computable'] = {'rows': allw, 'n_computable': len(allw), 'n_all_inputs_source_backed': sum(1 for r in allw if r.get('input_provenance') == 'all_inputs_source_backed'),
    'note': 'Rank by dps_body (desc), dmg_per_mag (desc), ttk_purple_s (asc). Rows with input_provenance != all_inputs_source_backed include DISPUTED/unverified inputs. Theoretical body-shot values only.'}
write('weapon_lethality_S31.csv', allw)
wcx = [r for r in wc if r['verification_status'] in BACKED and r.get('weapon_id') and not r.get('is_group_row')]
rk['weapon_most_frequently_adjusted'] = topn(Counter(r['weapon_id'] for r in wcx if r.get('classification') in ('buff', 'nerf', 'rework', 'mixed')))
rk['weapon_most_documented_nerfs'] = topn(Counter(r['weapon_id'] for r in wcx if r.get('classification') == 'nerf'))
rk['weapon_most_documented_buffs'] = topn(Counter(r['weapon_id'] for r in wcx if r.get('classification') == 'buff'))
# seasons
sr = []
for s_ in sids:
    L = res['legend_balance']['by_season'].get(s_, {}); W = res['weapon_balance']['by_season'].get(s_, {})
    sr.append({'season_id': s_, 'legend_adjustments': sum(L.get(k, 0) for k in ('buff', 'nerf', 'rework', 'mixed')), 'weapon_adjustments': sum(W.get(k, 0) for k in ('buff', 'nerf', 'rework', 'mixed')), 'patches_documented': bys.get(s_, 0), 'transformative_flag_inference': seasons[s_].get('transformative_flag')})
rk['season_rankings_by_documented_adjustments'] = {'legend': sorted(sr, key=lambda x: -x['legend_adjustments'])[:8], 'weapon': sorted(sr, key=lambda x: -x['weapon_adjustments'])[:8],
    'transformative_flagged_seasons_INFERENCE': [x['season_id'] for x in sr if str(x['transformative_flag_inference']).lower() == 'true'], 'caveat': 'counts reflect retrieval depth (documentation density); S12-S31 profiles were retrieved with fewer sources per season than S00-S11.'}
pp = sorted([(str(r.get('observation_start') or r.get('observation_end') or r.get('date')), num(r['value']), r.get('source_url'), r['verification_status']) for r in pop if r.get('metric') == 'steam_peak_ccu' and r['verification_status'] in BACKED and 'Steam' in str(r.get('platform_scope')) and not any(w in str(r.get('platform_scope')) for w in ('monthly', '24h', 'threshold', 'lower bound', 'ambiguous', 'window unclear', 'unidentified'))], key=lambda x: x[0])
jumps = [{'from_date': a[0], 'to_date': b[0], 'from': a[1], 'to': b[1], 'change': b[1] - a[1], 'src_to': b[2]} for a, b in zip(pp, pp[1:])]
rk['population_largest_observed_steam_peak_changes_between_consecutive_observations'] = {'n_observations': len(pp), 'largest_increases': sorted(jumps, key=lambda x: -x['change'])[:4], 'largest_decreases': sorted(jumps, key=lambda x: x['change'])[:4], 'caveat': 'Steam peak CCU only (not cross-platform); consecutive observations are irregularly spaced; the numbers describe observation-to-observation differences, not season totals.'} if len(pp) >= 3 else insufficient('fewer than 3 Steam peak observations')
res['rankings'] = rk

json.dump(res, open(os.path.join(OUT, 'analysis_results.json'), 'w'), indent=1, default=str)
print(json.dumps({k: (v if not isinstance(v, (dict, list)) else '...') for k, v in res.items()}, indent=1)[:600])
for k in ('legend_balance', 'weapon_balance'):
    print(k, res[k]['by_classification_all_counted'], res[k]['by_classification_source_backed'])
print('patch cadence', res['patch_cadence']['gap_days'])
print('pre/post', res['pre_post_balance_effect'] if isinstance(res['pre_post_balance_effect'], dict) and res['pre_post_balance_effect'].get('status') else len(elig))
print('pick sets', res['pick_rates']['distinct_observation_sets'], res['pick_rates']['sets_with_8plus_legends'])
print('weapons w/ complete', res['weapon_lethality']['weapons_with_complete_current_inputs'])
