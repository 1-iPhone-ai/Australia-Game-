#!/usr/bin/env python3
"""Generate the Markdown encyclopedias from the canonical datasets:
report/encyclopedia/{seasons,maps,events,patches,game_modes,ranked_competitive,population,technical,equipment,game_states}.md
report/legends/<id>.md  report/weapons/<id>.md  (+ index.md files). Every statement is generated from data rows with their evidence status."""
import json, os, re
from collections import defaultdict, Counter
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = lambda n: json.load(open(os.path.join(ROOT, 'data', n + '.json'), encoding='utf-8'))
OUT = os.path.join(ROOT, 'report')
for sub in ('encyclopedia', 'legends', 'weapons'):
    os.makedirs(os.path.join(OUT, sub), exist_ok=True)
BACKED = {'OFFICIAL_CONFIRMED', 'CORROBORATED', 'THIRD_PARTY'}
SHORT = {'OFFICIAL_CONFIRMED': 'official', 'CORROBORATED': 'corroborated', 'THIRD_PARTY': '3rd-party', 'CALCULATED': 'calc', 'ESTIMATE': 'estimate', 'INFERENCE': 'inference',
         'DISPUTED': 'DISPUTED', 'RECALL_UNVERIFIED': 'recall-unverified', 'UNAVAILABLE': 'UNAVAILABLE'}
sn = lambda s: int(s[1:]) if s and str(s)[:1] == 'S' and str(s)[1:].isdigit() else None


def cell(v, n=220):
    if v is None: return ''
    if isinstance(v, (list, dict)): v = json.dumps(v, ensure_ascii=False)
    v = re.sub(r'\s+', ' ', str(v)).replace('|', '\\|')
    return v if len(v) <= n else v[:n - 1] + '…'


def table(rows, cols, n=220):
    """cols: list of (header, key|callable)"""
    if not rows: return '_none retrieved_\n'
    out = ['| ' + ' | '.join(h for h, _ in cols) + ' |', '|' + '|'.join('---' for _ in cols) + '|']
    for r in rows:
        out.append('| ' + ' | '.join(cell((k(r) if callable(k) else r.get(k)), n) for _, k in cols) + ' |')
    return '\n'.join(out) + '\n'


ev = lambda r: '[%s](%s)' % (SHORT.get(r.get('verification_status'), r.get('verification_status')), r['source_url']) if r.get('source_url') else SHORT.get(r.get('verification_status'), r.get('verification_status') or '')
EV = ('Evidence', ev)
real = lambda rows: [r for r in rows if r.get('verification_status') != 'UNAVAILABLE']
gaps = lambda rows: [r for r in rows if r.get('verification_status') == 'UNAVAILABLE']
def write(path, text):
    open(os.path.join(OUT, path), 'w', encoding='utf-8').write(text)

seasons = sorted([r for r in D('seasons') if r.get('season_id')], key=lambda r: sn(r['season_id']))
S = {s['season_id']: s for s in seasons}
legends = {r['legend_id']: r for r in D('legends') if r.get('legend_id')}
weapons = {r['weapon_id']: r for r in D('weapons') if r.get('weapon_id')}
L = defaultdict(lambda: defaultdict(list)); W = defaultdict(lambda: defaultdict(list))
for ds in ('legend_changes', 'legend_abilities', 'legend_stats', 'legend_upgrades', 'legend_pick_rates', 'legend_performance'):
    for r in D(ds):
        if r.get('legend_id'): L[r['legend_id']][ds].append(r)
for ds in ('weapon_changes', 'weapon_stats', 'weapon_usage', 'loot_pools'):
    for r in D(ds):
        k = r.get('weapon_id') or r.get('item_id')
        if k: W[k][ds].append(r)
TTK = defaultdict(list)
for r in D('weapon_ttk'): TTK[r['weapon_id']].append(r)
ds_ = lambda n: D(n)


def season_of_date(d):
    d = str(d or '')[:10]
    for s in seasons:
        a, b = (s.get('start_date') or '')[:10], (s.get('end_date') or '9999')[:10]
        if a and a <= d <= b: return s['season_id']
    return None

# ------------------------------------------------------------------ seasons
patches, events, modes, maps = D('patches'), D('events'), D('game_modes'), D('maps')
parts = ['# Season-by-season encyclopedia\n', 'One standardized profile per season (S00 = launch period before Season 1). Rows carry evidence labels: **official**, **corroborated**, **3rd-party**, **DISPUTED**, **recall-unverified**, **UNAVAILABLE** (searched, not found). Empty sections mean nothing was retrieved — not that nothing happened.\n']
lc_all, wc_all = D('legend_changes'), D('weapon_changes')
for s in seasons:
    sid = s['season_id']; a, b = s.get('start_date'), s.get('end_date')
    dur = s.get('duration_days') if s.get('duration_days') is not None else ''
    tf = {'True': 'yes', 'true': 'yes', 'False': 'no', 'false': 'no'}.get(str(s.get('transformative_flag')), 'not assessed')
    p = [f"\n## {sid} — {s.get('season_name') or ''}\n", f"**Dates:** {a or '?'} → {b or ('ongoing (as of 2026-12-18)' if sid == 'S31' else '?')}{' (%s days)' % dur if dur != '' else ''} · **Identity evidence:** {ev(s)} · **Transformative (research judgment, INFERENCE, not a published classification):** {tf}\n"]
    if s.get('field_conflicts'): p.append(f"> **Source conflict:** {cell(s['field_conflicts'], 500)}\n")
    def blk(label, v):
        if not v: return
        if isinstance(v, str) and v.strip().startswith('['):
            try: v = json.loads(v)
            except Exception: pass
        if isinstance(v, list):
            p.append(f"**{label}:**\n\n" + '\n'.join('- ' + cell(x, 600) for x in v) + '\n')
        else:
            p.append(f"**{label}:** {cell(v, 1200)}\n")
    blk('Headline changes', s.get('headline_changes')); blk('Meta', s.get('meta_summary')); blk('Historical significance', s.get('historical_significance'))
    nl = [l for l in legends.values() if l.get('release_season_id') == sid]
    if nl: p.append('**Legends released:** ' + ', '.join('%s (%s)' % (l.get('name') or l['legend_id'], l.get('class_current') or l.get('class_original') or '?') for l in nl) + '\n')
    nw = [w['name'] or w['weapon_id'] for w in weapons.values() if w.get('release_season_id') == sid]
    if nw: p.append('**Weapons added (catalogue):** ' + ', '.join(nw) + '\n')
    nm = [m.get('name') for m in maps if m.get('release_season_id') == sid and m.get('name')]
    if nm: p.append('**Map releases / variants:** ' + ', '.join(nm) + '\n')
    lcs = [r for r in real(lc_all) if r.get('season_id') == sid]; wcs = [r for r in real(wc_all) if r.get('season_id') == sid]
    if lcs: p.append('\n**Legend balance changes**\n\n' + table(lcs, [('Legend', 'legend_id'), ('Ability', 'ability'), ('Metric', 'metric'), ('From', 'previous_value'), ('To', 'new_value'), ('Unit', 'unit'), ('%', 'pct_change'), ('Class', 'classification'), EV], 90))
    if wcs: p.append('\n**Weapon balance changes**\n\n' + table(wcs, [('Weapon', 'weapon_id'), ('Metric', 'metric'), ('From', 'previous_value'), ('To', 'new_value'), ('%', 'pct_change'), ('Class', 'classification'), EV], 90))
    es = [e for e in real(events) if e.get('season_id') == sid]
    if es: p.append('\n**Events**\n\n' + table(es, [('Event', 'event_name'), ('Classification (as published)', 'official_classification'), ('Start', 'start_date'), ('End', 'end_date'), EV], 100))
    ms = [m for m in real(modes) if m.get('intro_season_id') == sid]
    if ms: p.append('\n**Game modes introduced**\n\n' + table(ms, [('Mode', 'name'), ('Status', 'status'), ('Intro', 'intro_date'), ('Removed', 'removed_date'), EV], 90))
    rr = [r for r in real(D('ranked_rules')) if r.get('season_id') == sid]
    if rr: p.append('\n**Ranked rules**\n\n' + table(rr, [('Split', 'split'), ('Tiers', 'tiers'), ('Entry RP', 'entry_cost_rp'), ('Kill RP', 'kill_rp'), ('Placement RP', 'placement_rp_table'), ('Notes', 'scoring_notes'), EV], 140))
    ps = sorted([r for r in real(patches) if r.get('season_id') == sid], key=lambda r: str(r.get('date')))
    if ps: p.append('\n**Patch registry**\n\n' + table(ps, [('Date', 'date'), ('Patch', 'patch_name'), ('Type', 'patch_type'), ('Summary', 'summary'), EV], 160))
    gc = [r for r in real(D('gameplay_changes')) if r.get('season_id') == sid]
    if gc: p.append('\n**Core gameplay changes**\n\n' + table(gc, [('System', 'system'), ('Change', 'description'), ('From', 'previous_value'), ('To', 'new_value'), EV], 160))
    tc = [r for r in real(D('technical_changes')) if r.get('season_id') == sid]
    if tc: p.append('\n**Technical changes**\n\n' + table(tc, [('Category', 'category'), ('Change', 'description'), ('Nature', 'verified_or_reported'), EV], 160))
    pr = [r for r in D('legend_pick_rates') if r['verification_status'] in BACKED and r.get('value') is not None and season_of_date(r.get('observation_end') or r.get('observation_start')) == sid]
    if pr:
        top = sorted(pr, key=lambda r: -float(r['value']))[:8]
        p.append('\n**Pick-rate observations dated in this season** (tracker populations only; one scope per row)\n\n' + table(top, [('Legend', 'legend_id'), ('Scope', 'mode_scope'), ('Tier', 'ranked_tier'), ('Value %', 'value'), ('Metric', 'metric'), ('Window', lambda r: '%s → %s' % (r.get('observation_start'), r.get('observation_end'))), ('Tracker', 'tracker_name'), EV], 60))
    else:
        p.append('_Statistics: no source-backed pick/win-rate observation dated in this season was retrieved._\n')
    parts.append('\n'.join(p))
write('encyclopedia/seasons.md', '\n'.join(parts))

# ------------------------------------------------------------------ legends
idx = ['# Legend dossiers\n', 'One dossier per playable Legend. Numbers are shown only with their evidence status; UNAVAILABLE markers list what was searched but not found.\n', table(sorted(legends.values(), key=lambda l: (sn(l.get('release_season_id')) or 0, l.get('release_date') or '')), [('Legend', lambda l: '[%s](%s.md)' % (l.get('name') or l['legend_id'], l['legend_id'])), ('Class', lambda l: l.get('class_current') or l.get('class_original')), ('Released', 'release_date'), ('Season', 'release_season_id'), ('Documented changes', lambda l: len(real(L[l['legend_id']]['legend_changes']))), EV])]
for lid, l in legends.items():
    d = L[lid]; p = [f"# {l.get('name') or lid}\n", f"**Class:** {l.get('class_current') or '?'}{(' (originally ' + l['class_original'] + ')') if l.get('class_original') and l.get('class_original') != l.get('class_current') else ''} · **Released:** {l.get('release_date') or '?'} ({l.get('release_season_id') or '?'}) · **Identity evidence:** {ev(l)}\n"]
    if l.get('notes'): p.append(cell(l['notes'], 600) + '\n')
    p.append('\n## Abilities\n\n' + table(real(d['legend_abilities']), [('Slot', 'ability_slot'), ('Name', 'ability_name'), ('Description', 'description'), ('From', 'valid_from_season_id'), ('To', 'valid_to_season_id'), EV], 200))
    p.append('\n## Numeric statistics\n\n' + table(real(d['legend_stats']), [('Slot', 'ability_slot'), ('Metric', 'metric'), ('Value', 'value'), ('Unit', 'unit'), ('From', 'valid_from_season_id'), ('To', 'valid_to_season_id'), EV], 120))
    p.append('\n## Upgrades / perks\n\n' + table(real(d['legend_upgrades']), [('Level', 'upgrade_level'), ('Name', 'upgrade_name'), ('Description', 'description'), ('Status', 'status'), EV], 180))
    ch = sorted(real(d['legend_changes']), key=lambda r: (sn(r.get('season_id')) or 99, str(r.get('date'))))
    cc = Counter(r.get('classification') for r in ch)
    p.append(f"\n## Balance history ({len(ch)} documented rows: {', '.join('%s %d' % kv for kv in cc.most_common()) or 'none'})\n\n" + table(ch, [('Season', 'season_id'), ('Date', 'date'), ('Ability', 'ability'), ('Metric', 'metric'), ('From', 'previous_value'), ('To', 'new_value'), ('Unit', 'unit'), ('%', 'pct_change'), ('Class', 'classification'), ('Rationale', 'developer_rationale'), EV], 150))
    pr = sorted([r for r in d['legend_pick_rates'] if r['verification_status'] != 'UNAVAILABLE' and r.get('value') is not None], key=lambda r: str(r.get('observation_end')))
    p.append('\n## Pick-rate observations\n\n' + (table(pr, [('Scope', 'mode_scope'), ('Tier', 'ranked_tier'), ('Value', 'value'), ('Unit', 'unit'), ('Metric', 'metric'), ('Window', lambda r: '%s → %s' % (r.get('observation_start'), r.get('observation_end'))), ('Tracker', 'tracker_name'), EV], 80) if pr else '_No source-backed pick-rate observation retrieved for this Legend._\n'))
    pf = [r for r in d['legend_performance'] if r['verification_status'] != 'UNAVAILABLE' and r.get('value') is not None]
    if pf: p.append('\n## Performance observations\n\n' + table(pf, [('Metric', 'metric'), ('Value', 'value'), ('Scope', 'mode_scope'), ('Tier', 'ranked_tier'), ('Window', lambda r: '%s → %s' % (r.get('observation_start'), r.get('observation_end'))), ('Tracker', 'tracker_name'), EV], 80))
    gp = gaps(d['legend_changes']) + gaps(d['legend_stats']) + gaps(d['legend_pick_rates']) + gaps(d['legend_abilities']) + gaps(d['legend_upgrades'])
    if gp: p.append('\n## Searched but not found\n\n' + '\n'.join('- ' + cell(r.get('evidence_note') or r.get('metric') or r.get('ability'), 260) for r in gp[:12]) + '\n')
    write(f'legends/{lid}.md', '\n'.join(p))
write('legends/index.md', '\n'.join(idx))

# ------------------------------------------------------------------ weapons
widx = ['# Weapon dossiers\n', 'Theoretical metrics are calculated from stat rows (formulas in `data/DATA_DICTIONARY.md`); they ignore recoil, accuracy, burst/charge delays and headshots.\n', table(sorted(weapons.values(), key=lambda w: (sn(w.get('release_season_id')) or 0, w.get('name') or '')), [('Weapon', lambda w: '[%s](%s.md)' % (w.get('name') or w['weapon_id'], w['weapon_id'])), ('Category', 'category'), ('Ammo', 'ammo_type'), ('Season', 'release_season_id'), ('Status', 'current_status'), ('Documented changes', lambda w: len(real(W[w['weapon_id']]['weapon_changes']))), EV])]
for wid, w in weapons.items():
    d = W[wid]; p = [f"# {w.get('name') or wid}\n", f"**Category:** {w.get('category') or '?'} · **Ammo:** {w.get('ammo_type') or '?'} · **Released:** {w.get('release_season_id') or '?'} {w.get('release_date') or ''} · **Status:** {w.get('current_status') or '?'} · **Loot:** {w.get('loot_source') or '?'} · **Identity evidence:** {ev(w)}\n"]
    p.append('\n## Statistics by period\n\n' + table(sorted(real(d['weapon_stats']), key=lambda r: (str(r.get('metric')), sn(r.get('valid_from_season_id')) or 0)), [('Metric', 'metric'), ('Value', 'value'), ('Unit', 'unit'), ('From', 'valid_from_season_id'), ('To', 'valid_to_season_id'), ('Note', 'attachments_note'), EV], 100))
    t31 = [r for r in TTK[wid] if r['season_id'] == 'S31']
    if t31:
        piv = {}
        for r in t31: piv.setdefault(r['metric'] + (' / ' + r['health_config'] if r.get('health_config') else ''), r)
        p.append('\n## Calculated lethality (Season 31, body shots)\n\n' + table(list(piv.items()), [('Metric', lambda kv: kv[0]), ('Value', lambda kv: kv[1]['value']), ('Unit', lambda kv: kv[1]['unit']), ('Inputs', lambda kv: kv[1]['input_provenance']), ('Oldest input age (seasons)', lambda kv: kv[1].get('oldest_input_age_seasons'))], 100))
    else:
        p.append('\n## Calculated lethality\n\n_Not computed: damage and rate-of-fire inputs were not both retrieved for this weapon._\n')
    ch = sorted(real(d['weapon_changes']), key=lambda r: (sn(r.get('season_id')) or 99, str(r.get('date'))))
    p.append(f"\n## Balance history ({len(ch)} documented rows)\n\n" + table(ch, [('Season', 'season_id'), ('Date', 'date'), ('Metric', 'metric'), ('From', 'previous_value'), ('To', 'new_value'), ('%', 'pct_change'), ('Class', 'classification'), ('Rationale', 'developer_rationale'), EV], 140))
    p.append('\n## Loot-pool history\n\n' + table(real(d['loot_pools']), [('Pool', 'pool'), ('From', 'available_from_season_id'), ('To', 'available_to_season_id'), ('Notes', 'notes'), EV], 160))
    us = [r for r in d['weapon_usage'] if r.get('value') is not None]
    if us: p.append('\n## Usage observations\n\n' + table(us, [('Metric', 'metric'), ('Value', 'value'), ('Scope', 'scope'), ('Window', lambda r: '%s → %s' % (r.get('observation_start'), r.get('observation_end'))), ('Tracker', 'tracker_name'), EV], 80))
    write(f'weapons/{wid}.md', '\n'.join(p))
write('weapons/index.md', '\n'.join(widx))

# ------------------------------------------------------------------ other encyclopedias
write('encyclopedia/maps.md', '# Map evolution encyclopedia\n\n## Maps and variants\n\n' + table(real(maps), [('Map', 'name'), ('Type', 'mode_type'), ('Released', 'release_date'), ('Season', 'release_season_id'), ('Status', 'current_status'), ('Size', 'size_note'), ('Conflicts', 'field_conflicts'), EV], 140) +
      '\n## Redesigns and changes (permanent vs temporary event versions)\n\n' + table(sorted(real(D('map_changes')), key=lambda r: str(r.get('start_date'))), [('Map', 'map_id'), ('Kind', 'change_type'), ('From', 'start_date'), ('To', 'end_date'), ('What changed', 'description'), ('Gameplay implication', 'gameplay_implication'), EV], 200) +
      '\n## Point-of-interest registry\n\n' + table(real(D('map_pois')), [('Map', 'map_id'), ('POI', 'poi_name'), ('Change', 'change_type'), ('Description', 'change_description'), ('Implication', 'gameplay_implication'), ('Season', 'season_id'), EV], 200) +
      '\n## Rotations\n\n' + table(sorted(real(D('map_rotations')), key=lambda r: str(r.get('start_date'))), [('Map', 'map_id'), ('Playlist', 'playlist'), ('From', 'start_date'), ('To', 'end_date'), ('Note', 'rotation_note'), EV], 160))
write('encyclopedia/events.md', '# Event encyclopedia\n\nClassifications are shown exactly as published at the time; no retroactive relabelling.\n\n## Events\n\n' + table(sorted(real(events), key=lambda r: str(r.get('start_date'))), [('Event', 'event_name'), ('Classification (as published)', 'official_classification'), ('Start', 'start_date'), ('End', 'end_date'), ('Season', 'season_id'), ('Heirloom / Mythic', 'heirloom_or_mythic_release'), ('Pricing', 'pricing_note'), ('Significance', 'historical_significance'), EV], 160) +
      '\n## Reward structures\n\n' + table(real(D('event_rewards')), [('Event', 'event_id'), ('Type', 'reward_type'), ('Reward', 'reward_name'), ('Acquisition', 'acquisition'), ('Tier', 'tier'), ('Cost', 'cost_note'), EV], 120) +
      '\n## Event gameplay changes\n\n' + table(real(D('event_gameplay_changes')), [('Event', 'event_id'), ('System', 'system'), ('Description', 'description'), ('From', 'previous_value'), ('To', 'new_value'), EV], 160) +
      '\n## Searched but not found (dates/classification gaps)\n\n' + '\n'.join('- ' + cell(r.get('event_name') or r.get('evidence_note'), 200) for r in gaps(events)[:40]) + '\n')
write('encyclopedia/patches.md', '# Patch archive\n\nSearchable registry of gameplay updates retrieved by the research run (not guaranteed complete). Summaries are paraphrased; see the official URL for the authoritative text.\n\n' + table(sorted(real(patches), key=lambda r: str(r.get('date'))), [('Date', 'date'), ('Patch', 'patch_name'), ('Version', 'version'), ('Season', 'season_id'), ('Type', 'patch_type'), ('Affected legends', 'affected_legends'), ('Affected weapons', 'affected_weapons'), ('Summary', 'summary'), ('Rationale', 'developer_rationale'), ('Announced/Live', 'announced_or_live'), EV], 200))
write('encyclopedia/game_modes.md', '# Game mode encyclopedia\n\n' + table(real(modes), [('Mode', 'name'), ('Status', 'status'), ('Introduced', 'intro_date'), ('Removed', 'removed_date'), ('Team', 'team_size'), ('Lobby', 'lobby_size'), ('Scoring', 'scoring_summary'), ('Rules', 'rules_summary'), ('Developer rationale', 'developer_rationale'), ('Popularity', 'popularity_note'), EV], 200) + '\n## Mode changes\n\n' + table(real(D('game_mode_changes')), [('Mode', 'mode_id'), ('Change', 'change_description'), ('From', 'previous_value'), ('To', 'new_value'), ('Rationale', 'developer_rationale'), EV], 200))
write('encyclopedia/ranked_competitive.md', '# Ranked and competitive intelligence\n\n## Ranked rules\n\n' + table(real(D('ranked_rules')), [('Season', 'season_id'), ('Split', 'split'), ('Tiers', 'tiers'), ('Entry RP', 'entry_cost_rp'), ('Kill RP', 'kill_rp'), ('Assist RP', 'assist_rp'), ('Placement RP', 'placement_rp_table'), ('Demotion', 'demotion_rules'), ('Reset', 'reset_rules'), ('Notes', 'scoring_notes'), EV], 160) +
      '\n## Rank distribution\n\n' + table(real(D('ranked_distribution')), [('Split', 'split'), ('Tier', 'tier'), ('% of players', 'share_pct'), ('Tracker', 'tracker_name'), ('Date', 'observation_date'), ('Comparability', 'comparability_note'), EV], 140) +
      '\n## Matchmaking changes\n\n' + table(real(D('matchmaking_changes')), [('Date', 'date'), ('Season', 'season_id'), ('Change', 'description'), ('Before', 'previous_rule'), ('After', 'new_rule'), ('Rationale', 'developer_rationale'), ('Behaviour impact', 'behaviour_impact_note'), EV], 160) +
      '\n## ALGS / professional statistics\n\n' + table(real(D('competitive_meta')), [('Date', 'event_date'), ('Tournament', 'tournament_name'), ('Subject', 'subject_type'), ('Who/what', 'subject_id'), ('Metric', 'metric'), ('Value', 'value'), ('Unit', 'unit'), ('n', 'sample_size'), EV], 120) +
      '\n## Team compositions\n\n' + table(real(D('legend_compositions')), [('Composition', 'composition'), ('Metric', 'metric'), ('Value', 'value'), ('Scope', 'scope'), ('Event', 'event_name'), EV], 120))
write('encyclopedia/population.md', '# Player population and engagement\n\nSteam concurrent players are not cross-platform active players; metrics are never combined.\n\n' + table(sorted(real(D('player_population')), key=lambda r: (str(r.get('metric')), str(r.get('observation_start')))), [('Metric', 'metric'), ('From', 'observation_start'), ('To', 'observation_end'), ('Value', 'value'), ('Unit', 'unit'), ('Scope', 'platform_scope'), ('Note', 'source_note'), EV], 160) + '\n## Not found\n\n' + '\n'.join('- ' + cell(r.get('source_note') or r.get('evidence_note'), 220) for r in gaps(D('player_population'))) + '\n')
write('encyclopedia/technical.md', '# Technical and performance evolution\n\n' + table(sorted(real(D('technical_changes')), key=lambda r: str(r.get('date'))), [('Date', 'date'), ('Season', 'season_id'), ('Category', 'category'), ('Change', 'description'), ('Nature', 'verified_or_reported'), ('Developer source', 'developer_source'), EV], 200))
write('encyclopedia/equipment.md', '# Equipment, items and loot evolution\n\n## Equipment registry\n\n' + table(real(D('equipment')), [('Item', 'name'), ('Type', 'type'), ('Introduced', 'introduced_season_id'), ('Removed', 'removed_season_id'), ('Returned', 'returned_season_id'), ('Description', 'description'), EV], 160) + '\n## Changes\n\n' + table(real(D('equipment_changes')), [('Item', 'equipment_id'), ('Season', 'season_id'), ('Metric', 'metric'), ('From', 'previous_value'), ('To', 'new_value'), ('Class', 'classification'), EV], 140) + '\n## Loot pools\n\n' + table(real(D('loot_pools')), [('Item', 'item_id'), ('Pool', 'pool'), ('From', 'available_from_season_id'), ('To', 'available_to_season_id'), ('Notes', 'notes'), EV], 140) + '\n## Core gameplay changes\n\n' + table(real(D('gameplay_changes')), [('System', 'system'), ('Season', 'season_id'), ('Date', 'date'), ('Change', 'description'), ('From', 'previous_value'), ('To', 'new_value'), ('Kind', 'intentional_or_bug'), EV], 180))
gs = json.load(open(os.path.join(ROOT, 'data', 'game_state_snapshots.json')))
write('encyclopedia/game_states.md', '# Reconstructed game states\n\nOne snapshot per season; full JSON in `data/game_state_snapshots.json`. `full` = every component (abilities, weapon stats, ranked rules, events, patches, season profile) has at least one source-backed row; `partial` = some components missing.\n\n' + table([dict(season=k, level=v['reconstruction_level'], legends=len(v['legends_available']), weapons=len(v['weapons_available']), maps=len(v['maps_available']), modes=len(v['game_modes']), events=len(v['events']), patches=len(v['patch_ids']), missing=', '.join(c for c, ok in v['component_availability'].items() if not ok)) for k, v in gs.items()], [('Season', 'season'), ('Level', 'level'), ('Legends', 'legends'), ('Weapons', 'weapons'), ('Maps', 'maps'), ('Modes', 'modes'), ('Events', 'events'), ('Patches', 'patches'), ('Missing components', 'missing')]))
print('encyclopedia written: %d legend files, %d weapon files' % (len(legends), len(weapons)))
