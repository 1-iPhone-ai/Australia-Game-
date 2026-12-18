#!/usr/bin/env python3
"""Generate static figures (PNG @200dpi + SVG) strictly from data/*.json. Writes figures/ + figures/manifest.json.
A figure whose data does not exist is NOT drawn; the manifest records why (so gaps are visible, not hidden)."""
import json, os, math
from collections import Counter, defaultdict
from datetime import date
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.dates as mdates
from matplotlib.patches import Patch

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = lambda n: json.load(open(os.path.join(ROOT, 'data', n + '.json'), encoding='utf-8'))
AN = json.load(open(os.path.join(ROOT, 'analysis', 'analysis_results.json')))
FIG = os.path.join(ROOT, 'figures'); os.makedirs(FIG, exist_ok=True)
BACKED = {'OFFICIAL_CONFIRMED', 'CORROBORATED', 'THIRD_PARTY'}
# validated reference palette (light mode)
C = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647']
INK, INK2, GRID, AX = '#191919', '#666666', '#e7e7e7', '#c2c2c2'
plt.rcParams.update({'font.family': 'DejaVu Sans', 'font.size': 9, 'axes.edgecolor': AX, 'axes.labelcolor': INK2, 'xtick.color': INK2, 'ytick.color': INK2,
                     'axes.titlesize': 12, 'axes.titleweight': 'bold', 'axes.titlecolor': INK, 'axes.spines.top': False, 'axes.spines.right': False,
                     'axes.grid': True, 'grid.color': GRID, 'grid.linewidth': .8, 'axes.axisbelow': True, 'figure.facecolor': 'white', 'axes.facecolor': 'white'})
manifest = []
sn = lambda s: int(s[1:]) if s and s[0] == 'S' and s[1:].isdigit() else None
pdt = lambda s: date.fromisoformat(str(s)[:10]) if s and len(str(s)) >= 10 else None
SRC = 'Source: Apex Legends Intelligence Database (research as of 2026-12-18)'


def save(fig, name, title, caption, data_note=''):
    fig.text(0.01, -0.45 / fig.get_figheight(), SRC + (' · ' + data_note if data_note else ''), fontsize=7, color=INK2, ha='left', va='bottom')
    for ext in ('png', 'svg'):
        fig.savefig(os.path.join(FIG, name + '.' + ext), dpi=200, bbox_inches='tight', facecolor='white')
    plt.close(fig)
    manifest.append({'file': name, 'title': title, 'caption': caption, 'status': 'generated'})


def skip(name, title, reason):
    manifest.append({'file': name, 'title': title, 'status': 'not_generated', 'reason': reason})


seasons = sorted([r for r in D('seasons') if r.get('season_id')], key=lambda r: sn(r['season_id']))
sid = [s['season_id'] for s in seasons]
legends = D('legends'); weapons = D('weapons'); events = [e for e in D('events') if e['verification_status'] != 'UNAVAILABLE']

# F01 timeline
fig, ax = plt.subplots(figsize=(11, 3.6))
for i, s in enumerate(seasons):
    a, b = pdt(s.get('start_date')), pdt(s.get('end_date')) or date(2026, 12, 18)
    if a:
        ax.barh(1, (b - a).days, left=mdates.date2num(a), height=.5, color=C[i % 8], edgecolor='white')
        if (b - a).days > 40: ax.text(mdates.date2num(a) + (b - a).days / 2, 1, s['season_id'], ha='center', va='center', color='white', fontsize=7, fontweight='bold')
rel = [pdt(l.get('release_date')) for l in legends if pdt(l.get('release_date'))]
ax.scatter([mdates.date2num(d) for d in rel], [1.55] * len(rel), marker='D', s=26, color=C[1], zorder=3, label='Legend release')
ev = [pdt(e.get('start_date')) for e in events if pdt(e.get('start_date'))]
ax.scatter([mdates.date2num(d) for d in ev], [0.55] * len(ev), marker='|', s=130, color=C[2], zorder=3, label='Event start')
ax.set_yticks([]); ax.xaxis_date(); ax.xaxis.set_major_locator(mdates.YearLocator()); ax.grid(axis='y', visible=False); ax.set_ylim(.3, 1.8)
ax.set_title('Apex Legends timeline: seasons, Legend releases and events, 2019–2026')
ax.legend(loc='upper left', frameon=False, ncol=2, fontsize=8, bbox_to_anchor=(0, 1.0))
save(fig, 'F01_timeline', 'Complete timeline', 'Every season bar (S00 launch period to S31), Legend release dates and event start dates from the canonical datasets.')

# F02 patches / balance per season
bal = {r['season_id']: r for r in AN['season_rankings']['all']}
fig, axs = plt.subplots(2, 1, figsize=(11, 6.2), sharex=True)
x = range(len(sid))
axs[0].bar(x, [bal[s]['patches_documented'] for s in sid], color=C[0]); axs[0].set_title('Patch registry rows documented per season'); axs[0].set_ylabel('patches')
axs[1].bar(x, [bal[s]['legend_changes'] for s in sid], color=C[1], label='Legend changes'); axs[1].bar(x, [bal[s]['weapon_changes'] for s in sid], bottom=[bal[s]['legend_changes'] for s in sid], color=C[6], label='Weapon changes', edgecolor='white', linewidth=.6)
axs[1].set_title('Documented legend and weapon balance rows per season (lower bound of the true record)'); axs[1].legend(frameon=False); axs[1].set_ylabel('rows')
axs[1].set_xticks(list(x)); axs[1].set_xticklabels(sid, rotation=60, fontsize=7)
save(fig, 'F02_patches_and_balance_per_season', 'Patch frequency and balance adjustments per season', 'Counts reflect what the research run could retrieve; they measure documentation density and are not the complete official change volume.')

# F03 legend balance classification by legend
lb = AN['legend_balance']['by_entity_buff_nerf_source_backed']
items = sorted(((k, v) for k, v in lb.items() if k in {l['legend_id'] for l in legends}), key=lambda kv: -sum(kv[1].values()))[:18]
if items:
    fig, ax = plt.subplots(figsize=(9, 5.2)); cls = ['buff', 'nerf', 'rework', 'mixed', 'bugfix', 'revert', 'new', 'other']; cols = dict(zip(cls, [C[5], C[7], C[6], C[3], C[2], C[4], C[0], AX]))
    left = [0] * len(items)
    for c in cls:
        vals = [v.get(c, 0) for _, v in items]
        if sum(vals): ax.barh(range(len(items)), vals, left=left, color=cols[c], label=c, edgecolor='white', linewidth=.6); left = [a + b for a, b in zip(left, vals)]
    ax.set_yticks(range(len(items))); ax.set_yticklabels([k for k, _ in items]); ax.invert_yaxis(); ax.legend(frameon=False, ncol=4, fontsize=8, loc='lower right'); ax.set_title('Documented source-backed balance rows by Legend (top 18)')
    save(fig, 'F03_legend_balance_by_legend', 'Legend buff/nerf/rework history', 'Counts of retrieved, source-backed change rows by classification; Legends with sparse retrieval are under-counted.')
else:
    skip('F03_legend_balance_by_legend', 'Legend balance', 'no source-backed legend change rows')

# F04 events
by_s = Counter(e.get('season_id') for e in events)
cl = Counter((e.get('official_classification') or 'unspecified') for e in events)
fig, axs = plt.subplots(1, 2, figsize=(11, 4.4), gridspec_kw={'width_ratios': [1.5, 1]})
axs[0].bar(range(len(sid)), [by_s.get(s, 0) for s in sid], color=C[2]); axs[0].set_xticks(range(len(sid))); axs[0].set_xticklabels(sid, rotation=60, fontsize=7); axs[0].set_title('Events catalogued per season')
top = cl.most_common(10); axs[1].barh(range(len(top)), [n for _, n in top], color=C[0]); axs[1].set_yticks(range(len(top))); axs[1].set_yticklabels([k[:34] for k, _ in top], fontsize=7); axs[1].invert_yaxis(); axs[1].set_title('Classification (verbatim, as published)')
save(fig, 'F04_events', 'Event frequency and classification', 'Classifications are kept as published at the time; nothing is retro-labelled.')

# F05 event durations
dur = []
for e in events:
    a, b = pdt(e.get('start_date')), pdt(e.get('end_date'))
    if a and b and b >= a: dur.append((a, e['event_name'], (b - a).days))
if len(dur) >= 5:
    dur.sort(); fig, ax = plt.subplots(figsize=(9, max(4, .22 * len(dur))))
    ax.barh(range(len(dur)), [d for _, _, d in dur], color=C[2]); ax.set_yticks(range(len(dur))); ax.set_yticklabels([n[:38] for _, n, _ in dur], fontsize=6.5); ax.invert_yaxis(); ax.set_xlabel('duration (days)'); ax.set_title('Event durations (events with both dates documented)')
    save(fig, 'F05_event_durations', 'Event duration comparison', 'Only events with documented start and end dates.')
else:
    skip('F05_event_durations', 'Event durations', 'fewer than 5 events with both dates')

# F06 game modes
modes = [m for m in D('game_modes') if m['verification_status'] != 'UNAVAILABLE']
rows = []
for m in modes:
    a = pdt(m.get('intro_date')); b = pdt(m.get('removed_date')) or (date(2026, 12, 18) if m.get('status') in ('permanent', 'returning') else None)
    if a and b and b >= a: rows.append((a, b, m.get('name') or m['mode_id'], m.get('status')))
if len(rows) >= 4:
    rows.sort(); fig, ax = plt.subplots(figsize=(10, max(3.5, .24 * len(rows))))
    colr = {'permanent': C[0], 'ltm': C[3], 'discontinued': C[7], 'returning': C[2]}
    for i, (a, b, n, st) in enumerate(rows): ax.barh(i, (b - a).days, left=mdates.date2num(a), color=colr.get(st, AX), height=.6)
    ax.set_yticks(range(len(rows))); ax.set_yticklabels([r[2][:34] for r in rows], fontsize=7); ax.invert_yaxis(); ax.xaxis_date(); ax.set_title('Game-mode lifespans (intro to removal or today)')
    ax.legend(handles=[Patch(color=v, label=k) for k, v in colr.items()], frameon=False, fontsize=8, loc='lower left')
    save(fig, 'F06_game_mode_timeline', 'Game-mode introduction and removal timeline', 'Modes with documented introduction and removal/continuing status.')
else:
    skip('F06_game_mode_timeline', 'Game-mode timeline', 'fewer than 4 modes with dates')

# F07 legend release cadence + class mix
rc = AN['legend_release_cadence']['by_release_season']; cc = AN['legend_classes']
fig, axs = plt.subplots(1, 2, figsize=(11, 3.8), gridspec_kw={'width_ratios': [2, 1]})
ks = [s for s in sid]; axs[0].bar(range(len(ks)), [rc.get(s, 0) for s in ks], color=C[1]); axs[0].set_xticks(range(len(ks))); axs[0].set_xticklabels(ks, rotation=60, fontsize=7); axs[0].set_title('Legends released per season')
axs[1].barh(list(cc.keys()), list(cc.values()), color=C[6]); axs[1].set_title('Current class representation'); axs[1].invert_yaxis()
save(fig, 'F07_legend_release_and_classes', 'Legend releases and class representation', 'From legends.csv (class_current falls back to class_original).')

# F08 weapons release timeline + current DPS
wr = Counter(w.get('release_season_id') for w in weapons); wc = Counter((w.get('category') or '?') for w in weapons)
fig, axs = plt.subplots(1, 2, figsize=(11, 3.8), gridspec_kw={'width_ratios': [2, 1]})
axs[0].bar(range(len(sid)), [wr.get(s, 0) for s in sid], color=C[0]); axs[0].set_xticks(range(len(sid))); axs[0].set_xticklabels(sid, rotation=60, fontsize=7); axs[0].set_title('Weapons added per season (catalogue)')
axs[1].barh(list(wc.keys()), list(wc.values()), color=C[6]); axs[1].invert_yaxis(); axs[1].set_title('Weapons by category')
save(fig, 'F08_weapon_release_timeline', 'Weapon release timeline', 'From weapons.csv; includes variants and removed weapons.')
tt = D('weapon_ttk')
def cur(metric, cfg=None):
    return {r['weapon_id']: r for r in tt if r['season_id'] == 'S31' and r['metric'] == metric and (cfg is None or r.get('health_config') == cfg)}
dpsr = cur('theoretical_dps_body')
if len(dpsr) >= 4:
    ttkr = cur('ttk_body_s', 'purple_gold_200'); dpmr = cur('damage_per_magazine')
    order = sorted(dpsr, key=lambda w: -dpsr[w]['value'])
    fig, axs = plt.subplots(1, 3, figsize=(12.5, max(3.6, .34 * len(order))), sharey=True)
    for ax, (d, t_, unit) in zip(axs, [(dpsr, 'Theoretical body-shot DPS', 'dmg/s'), (ttkr, 'TTK vs 200 HP (body shots)', 's'), (dpmr, 'Damage per magazine', 'dmg')]):
        ys = [i for i, w in enumerate(order) if w in d]
        ax.barh(ys, [d[order[i]]['value'] for i in ys], color=[C[0] if d[order[i]]['input_provenance'] == 'all_inputs_source_backed' else C[3] for i in ys])
        ax.set_yticks(range(len(order))); ax.set_yticklabels(order, fontsize=7.5); ax.invert_yaxis(); ax.set_title(t_ + ' (' + unit + ')', fontsize=9)
    fig.legend(handles=[Patch(color=C[0], label='all inputs source-backed'), Patch(color=C[3], label='includes disputed / unverified inputs (treat as indicative)')], frameon=False, loc='lower center', ncol=2, fontsize=8, bbox_to_anchor=(.5, -.03))
    fig.suptitle('Season 31 theoretical weapon lethality: body shots only, no recoil, accuracy, burst/charge delays or headshots', fontsize=10, fontweight='bold')
    save(fig, 'F09_weapon_current_lethality', 'Current weapon lethality (theoretical)', 'Only weapons with complete damage + rate-of-fire inputs appear (%d of %d weapons).' % (len(order), len(weapons)))
else:
    skip('F09_weapon_current_lethality', 'Weapon DPS/TTK/damage per magazine', 'fewer than 4 weapons have complete damage + rate-of-fire inputs for S31 (%d)' % len(dpsr))

# F10 coverage heatmap
cov = D('data_coverage'); dsn = sorted({c['dataset'] for c in cov if c['dataset'] not in ('sources',)})
import numpy as np
M = np.zeros((len(dsn), len(sid)))
for c in cov:
    if c['dataset'] in dsn and c['season_id'] in sid: M[dsn.index(c['dataset']), sid.index(c['season_id'])] = c['source_backed']
fig, ax = plt.subplots(figsize=(11, 8)); im = ax.imshow(np.where(M == 0, np.nan, M), cmap='Blues', aspect='auto', vmin=0)
ax.set_xticks(range(len(sid))); ax.set_xticklabels(sid, rotation=60, fontsize=7); ax.set_yticks(range(len(dsn))); ax.set_yticklabels(dsn, fontsize=7); ax.grid(False); ax.set_facecolor('#f4f4f4')
for i in range(len(dsn)):
    for j in range(len(sid)):
        if M[i, j]: ax.text(j, i, int(M[i, j]), ha='center', va='center', fontsize=5.5, color='white' if M[i, j] > M.max() * .5 else INK)
ax.set_title('Statistical coverage matrix: source-backed rows per dataset × season (grey = none retrieved)'); fig.colorbar(im, ax=ax, fraction=.02)
save(fig, 'F10_coverage_matrix', 'Statistical coverage matrix', 'Shows where reliable evidence exists. Grey cells mean no source-backed row.')

# F11 evidence composition
q = AN['evidence_quality']; order = ['OFFICIAL_CONFIRMED', 'CORROBORATED', 'THIRD_PARTY', 'DISPUTED', 'ESTIMATE', 'RECALL_UNVERIFIED', 'UNAVAILABLE']
cmap = dict(zip(order, [C[5], C[0], C[2], C[3], C[6], C[1], '#c2c2c2']))
dn = list(q.keys()); fig, ax = plt.subplots(figsize=(10, 6)); left = np.zeros(len(dn))
for st in order:
    v = np.array([q[d].get(st, 0) / max(q[d]['rows'], 1) * 100 for d in dn]); ax.barh(range(len(dn)), v, left=left, color=cmap[st], label=st.replace('_', ' ').lower(), edgecolor='white', linewidth=.5); left += v
ax.set_yticks(range(len(dn))); ax.set_yticklabels(dn, fontsize=8); ax.invert_yaxis(); ax.set_xlim(0, 100); ax.legend(frameon=False, ncol=4, fontsize=7, loc='upper center', bbox_to_anchor=(.5, -.05)); ax.set_xlabel('% of rows'); ax.set_title('Evidence quality by dataset')
save(fig, 'F11_evidence_quality', 'Evidence composition by dataset', 'Share of rows per verification status.')

# F12 pick rates (best available single article/set)
from urllib.parse import urlparse
pr = [r for r in D('legend_pick_rates') if r['verification_status'] in BACKED and r.get('value') is not None and not r.get('is_group_row') and r.get('metric') == 'pick_rate']
sets = defaultdict(list)
for r in pr: sets[(r.get('source_url'), r.get('mode_scope'), r.get('ranked_tier'), r.get('observation_start'), r.get('observation_end'))].append(r)
best = sorted(sets.items(), key=lambda kv: -len({r['legend_id'] for r in kv[1]}))
if best and len({r['legend_id'] for r in best[0][1]}) >= 6:
    k, g = best[0]; vals = {}
    for r in g: vals.setdefault(r['legend_id'], float(r['value']))
    it = sorted(vals.items(), key=lambda kv: -kv[1]); fig, ax = plt.subplots(figsize=(8, max(3.5, .26 * len(it))))
    ax.barh(range(len(it)), [v for _, v in it], color=C[0]); ax.set_yticks(range(len(it))); ax.set_yticklabels([n for n, _ in it], fontsize=8); ax.invert_yaxis(); ax.set_xlabel('% (as reported by the cited article)')
    dom = urlparse(k[0]).netloc.replace('www.', '')
    ax.set_title('Legend pick rates as reported by %s' % dom, fontsize=11); ax.text(0.99, 0.02, 'scope %s · window %s → %s · %d legends listed' % (k[1], k[3], k[4], len(it)), transform=ax.transAxes, ha='right', fontsize=7, color=INK2)
    save(fig, 'F12_pick_rates_best_set', 'Legend pick rates (best-covered single source set)', 'One article, one scope and window only. The tracker population is a self-selected subset of players, not the whole player base; values are not comparable with other trackers or periods. Source: ' + k[0])
else:
    skip('F12_pick_rates_best_set', 'Legend pick rates', 'no single source-backed pick-rate article lists >=6 legends for the pick_rate metric')
tiers = ['rookie', 'bronze', 'silver', 'gold', 'platinum', 'diamond', 'master', 'predator']
tp = defaultdict(dict)
for r in pr:
    if r.get('mode_scope') == 'ranked_tier' and r.get('ranked_tier') in tiers: tp[r['legend_id']][r['ranked_tier']] = float(r['value'])
if len(tp) >= 5 and sum(len(v) for v in tp.values()) >= 20:
    L = sorted(tp); M = np.array([[tp[l].get(t, np.nan) for t in tiers] for l in L]); fig, ax = plt.subplots(figsize=(8, .3 * len(L) + 1.5)); im = ax.imshow(M, cmap='Blues', aspect='auto'); ax.grid(False)
    ax.set_xticks(range(len(tiers))); ax.set_xticklabels(tiers); ax.set_yticks(range(len(L))); ax.set_yticklabels(L, fontsize=8); ax.set_title('Pick rate by ranked tier (source-backed observations; blank = not observed)'); fig.colorbar(im, ax=ax, fraction=.03)
    save(fig, 'F13_pick_rate_by_tier_heatmap', 'Pick-rate heatmap by Ranked tier', 'Cells blank where no source-backed observation exists.')
else:
    skip('F13_pick_rate_by_tier_heatmap', 'Pick-rate heatmap by Ranked tier', 'fewer than 5 legends with ≥1 tier observation / <20 tier observations in total')

# F14 population: scatter (no connecting lines), one panel per metric x scope, ESTIMATE/threshold rows excluded
def _isnum(v):
    try: float(v); return True
    except Exception: return False
pop = [r for r in D('player_population') if _isnum(r.get('value')) and r['verification_status'] in BACKED and pdt(r.get('observation_start') or r.get('observation_end') or r.get('date'))]
bym = defaultdict(list)
for r in pop: bym[(r['metric'], r.get('platform_scope') or r.get('platform') or 'unspecified')].append(r)
bm = {m: g for m, g in bym.items() if len(g) >= 3}
if bm:
    fig, axs = plt.subplots(len(bm), 1, figsize=(9, 2.8 * len(bm)), squeeze=False)
    for ax, ((m, sc), g) in zip(axs[:, 0], bm.items()):
        g = sorted(g, key=lambda r: pdt(r.get('observation_start') or r.get('observation_end') or r.get('date')))
        ax.scatter([pdt(r.get('observation_start') or r.get('observation_end') or r.get('date')) for r in g], [float(r['value']) for r in g], color=C[0], s=36, edgecolor='white', zorder=3)
        ax.set_title('%s · scope: %s · n=%d (points are separate observations, not a continuous series)' % (m, sc, len(g)), fontsize=9); ax.set_ylim(bottom=0)
    save(fig, 'F14_player_population', 'Player population observations', 'Isolated dated observations by metric and scope; no lines are drawn because intervals between observations are irregular and measurement definitions differ. Steam CCU and EA-reported counts are never combined.')
else:
    skip('F14_player_population', 'Player population', 'no (metric, scope) pair has >=3 dated, source-backed numeric observations (have: %s)' % {str(k): len(g) for k, g in bym.items()})

# F15 maps
maps = [m for m in D('map_pois')]; mc = Counter(r.get('map_id') for r in maps)
if mc:
    top = mc.most_common(12); fig, ax = plt.subplots(figsize=(8, 4)); ax.barh([k for k, _ in top], [n for _, n in top], color=C[2]); ax.invert_yaxis(); ax.set_title('Documented POI changes by map'); save(fig, 'F15_map_poi_changes', 'Point-of-interest changes by map', 'Rows in map_pois.csv.')
else:
    skip('F15_map_poi_changes', 'POI changes', 'no POI rows')

# F16 season duration
dd = []
for s in seasons:
    a, b = pdt(s.get('start_date')), pdt(s.get('end_date'))
    if s.get('duration_days') is not None and s['season_id'] != 'S00': dd.append((s['season_id'], int(s['duration_days']), s['verification_status']))
fig, ax = plt.subplots(figsize=(11, 3.4)); ax.bar([d[0] for d in dd], [d[1] for d in dd], color=[C[7] if d[2] == 'DISPUTED' else C[0] for d in dd]); ax.set_xticks(range(len(dd))); ax.set_xticklabels([d[0] for d in dd], rotation=60, fontsize=7); ax.set_ylabel('days'); ax.set_title('Season duration (red = start/end dates disputed between sources)')
save(fig, 'F16_season_duration', 'Season durations', 'Days from season start to the day before the next season starts (S00 and the running season excluded). Red = start/end dates disputed between sources.')

json.dump(manifest, open(os.path.join(FIG, 'manifest.json'), 'w'), indent=1)
for m in manifest: print(m['status'], m['file'], m.get('reason', ''))
