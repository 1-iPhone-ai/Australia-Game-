// <imports> written by `npm run imports`: do not edit this block
import { CHARACTERS } from '../data/regions-challenges-goods';
import { type V110FindEntry, v110LooksLikeQuestion, v110Normalize, v110PrepareQuery } from '../screens/find-anything';
import { v113ScoreEntry } from '../screens/find-anything-words';
import { atlasRegionKnown } from '../../atlas/panels';
import { type KernelState } from '../../kernel/state';
import { atlasRegionName } from '../play/atlas-view';
import { ATLAS_EXTRA_LAYERS } from '../play/atlas-layers';
import { PLAYER_SETTING_GROUPS, PLAYER_SETTINGS, playerSetting, type PlayerSettingGroup } from '../settings/player-settings';
import { SETUP_KINDS } from '../setup/match-setup';
// </imports>
// ============================================================================
// FIND ANYTHING, ON THE MAP (V12.0)
// ============================================================================
// One field for everything somebody may look for: a region, a site, a good, a tab, a row of the menu, a setting. What earlier
// versions had under another name says where it went, and what only the older pages have says that. Every text can be asked, too.
// The words of a query are matched the way the older search does it (v113ScoreEntry); only the places are new.
// ============================================================================

/** What a result leads to: `go:<region>` or `go:<region>:<site>`, `here:<group>` in the tab of the player's own region, `tab:`, `layer:`, `menu:`, `set:<setting>`,
 *  `ask:<question>`, `end-day`, or `old:<entry>` = opened the way the older search opens it. */
export interface FindSpot { readonly key: string; readonly title: string; readonly where: string; /** Other words for it. */ readonly words?: string; /** Counts for this much more than an equal match elsewhere. */ readonly weight: number; readonly blocked?: string; /** Only shown when nothing else goes by the name. */ readonly spare?: boolean }
export interface FindWorld {
  /** The match on the map, or null on the start page. */
  readonly s: KernelState | null;
  /** The rows the menu has now. */
  readonly menu: readonly { readonly key: string; readonly title: string; readonly detail?: string }[];
  /** The scenarios that can be started. */
  readonly scenarios: readonly { readonly id: string; readonly title: string; readonly difficulty?: unknown }[];
  /** The older play page can show this match. */
  readonly older: boolean;
}

const FIND_MENU_WORDS: Readonly<Record<string, string>> = {
  market: 'resource market shop purchase goods', layers: 'layers filters colours overlay odds prices fares events show hide legend', invest: 'investments business income property', shop: 'equipment gear items', sabotage: 'harm attack debuff slow down',
  loans: 'loan credit borrow debt money interest', contracts: 'contract deliver mission job', negotiate: 'negotiations negotiation center proposals offers trade diplomacy', copilot: 'co pilot autopilot auto mode automatic play for me console mandate proposal how much help hand over delegate delegation limits standing order take over control',
  history: 'messages notifications log history ledger diary journal', save: 'load file export import replay studio backup preview', settings: 'options preferences configuration filters search action confirmations questions', help: 'how to play rules keys keyboard shortcuts manual tutorial news version changelog',
  'old-page': 'classic play page intelligence lab docked panel earlier version', lessons: 'tutorial guided first match', leave: 'main menu quit exit restart new match start page stop', results: 'result screen statistics summary end', 'main-menu': 'main menu new match',
  first: 'tutorial lessons learn beginner guide', past: 'journal history results record best personal daily match of the day seed play again statistics streak', campaign: 'long rivalry chapters story series'
};
const FIND_KINDS: Readonly<Record<string, string>> = { physical: 'Active site', social: 'Social site', wildlife: 'Wildlife site', educational: 'Learning site' };

/** Names of earlier versions and where they went. */
const FIND_MOVED: Readonly<Record<string, readonly [key: string, where: string]>> = {
  'screen:strategy_planner': ['tab:plan', 'Now the tab "Plan": the next steps, the outlook, other good moves'],
  'screen:intent_goal_planner': ['tab:plan', 'Now the tab "Plan"'],
  'screen:intent_path': ['tab:plan', 'Now the tab "Plan"'],
  'screen:intel_whatif': ['tab:plan', 'Now "Other good moves" in the tab "Plan", and questions that begin with "What if"'],
  'screen:what_if_timelines_modal': ['tab:plan', 'Now "Other good moves" in the tab "Plan", and questions that begin with "What if"'],
  'screen:ai_command_center_modal': ['tab:adviser', 'Now the tab "Adviser"'],
  'screen:copilot_recommendations': ['tab:adviser', 'Now the tab "Adviser"'],
  'screen:layer_intelligence': ['tab:adviser', 'Now the tab "Adviser": ask in your own words'],
  'screen:intel_ask': ['tab:adviser', 'Now the tab "Adviser": ask in your own words'],
  'screen:intel_strategy': ['tab:adviser', 'Now the tab "Adviser"'],
  'screen:intel_learn': ['menu:help', 'Now "How the game works" in the help'],
  'screen:intel_situation': ['tab:adviser', 'Now the tab "Adviser"'],
  'screen:intel_situations': ['tab:adviser', 'Now the tab "Adviser"'],
  'screen:intel_world': ['layer:events', 'Now one of the map\'s layers'],
  'screen:intel_rivals': ['ask:What is my opponent planning?', 'Now a question for the Adviser'],
  'screen:intent_all_actions': ['here:region', 'Now in the tab of every region'],
  'screen:intent_change_goal': ['set:winCondition', 'Chosen before a match'],
  'screen:guardian_status_panel': ['set:moveCheck', 'Now a question before a risky move: how often is one of the settings'],
  'screen:intent_why_these': ['ask:Why this move?', 'Now a question for the Adviser'],
  'screen:ai_stats': ['ask:Am I winning?', 'Now a question for the Adviser'],
  'screen:progress_dashboard': ['ask:What level am I?', 'Now a question for the Adviser'],
  'screen:activity_ledger': ['menu:history', 'Now "What happened" in the menu'],
  'screen:guardian_ai_center': ['set:moveCheck', 'Now a question before a risky move: how often is one of the settings'],
  'screen:challenges_modal': ['here:region', 'In the tab of every region'],
  'screen:travel_modal': ['here:map', 'Choose a region on the map: its tab has the trip'],
  'screen:market_modal': ['here:bag', 'In the tab of the region where you are'],
  'screen:workshop_modal': ['here:workshop', 'In the tab of the region where you are']
};
/** Older entries that the map's own places already cover, or that say nothing here. */
const FIND_COVERED = /^screen:(notification_(drawer|toasts)|layer_play|game_hud|quick_actions(_reopen_handle)?|resource_market_modal|shop_modal|investments_modal|sabotage_modal|advanced_loans_modal|negotiation_center|regional_contracts_modal|help_shortcuts_modal|(save_load|load_preview)_modal|settings_(hub|simple_view|view_filters)|guardian_floating_button|ai_command_center_widget|copilot_(console|proposal)|campaign_select_modal|main_menu|game_over_screen|confirmation_dialog|day_transition_overlay|narrative_decision_modal)$/;
/** Presses that have no button on the map. */
const FIND_PRESSES: Readonly<Record<string, string>> = { 'action:save_game': 'Writes a file, as Ctrl+S does', 'action:ui_rescue': 'When a window is stuck, as Shift+Escape does' };
/** Older windows that stand on their own and open over the map as well. */
const FIND_STANDS = new Set(['screen:replay_viewer', 'screen:settings_preset_manager', 'screen:settings_import_export', 'screen:settings_experience_view']);

const findGroup = (key: PlayerSettingGroup): string => PLAYER_SETTING_GROUPS.find(group => group.key === key)!.spoken;
/** The places that exist now, apart from what only the older pages have. */
export function findPlaces({ s, menu, scenarios }: Omit<FindWorld, 'older'>): FindSpot[] {
  const out: FindSpot[] = [];
  if (s) {
    const t = s.rules.tables, side = s.sides[0], known = (r: number): boolean => atlasRegionKnown(t.regions[r]);
    if (s.over === null) out.push({ key: 'end-day', title: 'End the day', where: 'Below the map', words: 'end turn finish next day skip', weight: 60 }, { key: 'ask:Play for me', title: 'Play for me', where: 'The Co-Pilot plays days, wins a region or looks after your money', words: 'co pilot autopilot automatic hand over delegate let it play', weight: 55 });
    out.push(
      { key: 'tab:adviser', title: 'Adviser', where: 'The best next move, and answers to your questions', words: 'advice advisor recommendation recommended best move hint tip what next ask question intelligence game ai drawer', weight: 60 },
      { key: 'tab:plan', title: 'Plan', where: 'The next steps, the outlook, other good moves and the days so far', words: 'planner strategy steps outlook forecast chart graph alternatives look back', weight: 60 },
      { key: 'ask:What do you know about me?', title: 'What the Co-Pilot knows about you', where: 'Your habits, and the way to make it forget them', words: 'co pilot memory habits style learned profile privacy data forget delete', weight: 40 }
    );
    t.regions.forEach((id, r) => { if (known(r)) out.push({ key: `go:${id}`, title: r === 0 ? 'Canberra (ACT)' : `${atlasRegionName(s, r)} (${id})`, where: r === side.region ? 'You are here' : 'On the map', words: 'region state travel', weight: 70 }); });
    t.sites.forEach((site, k) => { if (known(site.region)) out.push({ key: `go:${t.regions[site.region]}:${k}`, title: site.name, where: `${FIND_KINDS[site.type] ?? 'Site'} in ${atlasRegionName(s, site.region)}${side.closed[k] ? ', closed for now' : ''}`, words: 'site challenge', weight: 50 }); });
    t.goods.forEach((name, good) => { out.push({ key: `ask:Where can I sell ${name} best?`, title: name, where: side.goods[good] > 0 ? `You carry ${side.goods[good]}: where they bring most` : t.crafted[good] ? 'Made in the workshop: what it brings, region by region' : 'What it brings, region by region', words: 'good goods price sell resource', weight: 30 }); });
    if (s.over === null) for (const [layer, title, detail] of [['hold', 'Who holds it', 'Both sides on the map'], ['value', 'Best value', 'Where a day brings most'], ...ATLAS_EXTRA_LAYERS] as const) out.push({ key: `layer:${layer}`, title, where: `${detail}. Colours the map`, words: 'map filter layer overlay', weight: 40 });
  }
  // What a match is made of is chosen on the start page.
  const later = s ? { blocked: 'On the start page, before a match' } : {};
  for (const one of SETUP_KINDS) out.push({ key: `kind:${one.kind}`, title: one.title, where: `Kind of match. ${one.text}`, words: 'mode match type new game picker', weight: 40, ...later });
  for (const one of scenarios) out.push({ key: `scenario:${one.id}`, title: one.title, where: `Scenario, ${String(one.difficulty ?? 'Medium').toLowerCase()}`, words: 'scenario challenge', weight: 30, ...later });
  if (!s) out.push({ key: 'page:load', title: 'Load a match', where: 'From a file', words: `${FIND_MENU_WORDS.save} resume continue`, weight: 60 }, { key: 'page:settings', title: 'Settings', where: 'Sound, text size, assistants, rules', words: FIND_MENU_WORDS.settings, weight: 60 }, { key: 'page:help', title: 'Help', where: 'Keys, and how the game works', words: FIND_MENU_WORDS.help, weight: 60 });
  if (!s) CHARACTERS.forEach((one, i) => { out.push({ key: `who:${i}`, title: one.name, where: 'Character', words: 'character play as who', weight: 40 }); });
  for (const row of menu) if (row.key !== 'find') out.push({ key: `menu:${row.key}`, title: row.title, where: row.detail ? `${row.detail}. In the menu` : 'In the menu', words: FIND_MENU_WORDS[row.key] ?? '', weight: row.key === 'first' ? 70 : 60 });
  for (const one of PLAYER_SETTINGS) out.push({ key: `set:${one.key}`, title: one.label, where: `${one.text ? `${one.text} ` : ''}Settings, ${findGroup(one.group)}`, words: `setting option ${one.words ?? ''}`, weight: 25 });
  return out;
}

const findPlain = (text: string): string => text.replace(/[\p{Extended_Pictographic}\u{FE0F}]+\s*/gu, '');
const FIND_OLD_PAGE = 'On the old play page: Menu, then "Old play page"', FIND_NOT_HERE = 'Not part of a contested match', FIND_NO_MATCH = 'In a match, on the old play page';
/** What earlier versions had under another name, and what only they have. */
export function findOlder({ s, older }: FindWorld, index: readonly V110FindEntry[]): FindSpot[] {
  const out: FindSpot[] = [];
  for (const entry of index) {
    const title = findPlain(entry.title);
    const kept = playerSetting((entry.kind === 'essential' && entry.route.kind === 'settings' ? entry.route.field : entry.settingKey) ?? '');
    if (kept) { if (title !== kept.label) out.push({ key: `set:${kept.key}`, title: kept.label, where: `Earlier "${title}". Settings, ${findGroup(kept.group)}`, words: `${v110Normalize(title)} ${entry.keywords}`, weight: 0 }); continue; }
    if (entry.kind === 'shortcut') { out.push({ key: s ? 'menu:help' : 'page:help', title: 'Help', where: 'All keys, and how the game works', words: `${v110Normalize(title)} ${entry.keywords}`, weight: 0, spare: true }); continue; }
    if (entry.kind === 'setting' || entry.kind === 'section') {
      out.push({ key: `old:${entry.id}`, title, where: `Older settings page${entry.note ? `. ${findPlain(entry.note)}` : ''}`, words: entry.keywords, weight: entry.kind === 'section' ? -1000 : -1010 });
      continue;
    }
    const press = FIND_PRESSES[entry.id];
    if (press) { if (s || entry.id !== 'action:save_game') out.push({ key: `old:${entry.id}`, title, where: press, words: entry.keywords, weight: 40 }); continue; }
    if ((entry.kind !== 'screen' && entry.kind !== 'lab') || FIND_COVERED.test(entry.id)) continue;
    const moved = FIND_MOVED[entry.id];
    if (moved) {
      if (!s) out.push({ key: `old:${entry.id}`, title, where: moved[1], words: entry.keywords, weight: 0, blocked: `In a match. ${moved[1]}` });
      else if (s.over === null || !moved[0].startsWith('here:')) out.push({ key: moved[0], title, where: moved[1], words: entry.keywords, weight: 45 });
      continue;
    }
    out.push({ key: `old:${entry.id}`, title, where: 'An older window', words: entry.keywords, weight: -1000, ...(FIND_STANDS.has(entry.id) ? {} : { blocked: !s ? FIND_NO_MATCH : older ? FIND_OLD_PAGE : FIND_NOT_HERE }) });
  }
  return out;
}

const FIND_MOST = 24, FIND_MOST_OLD = 10;
const FIND_FIRST = ['menu:first', 'kind:rival', 'kind:tour', 'kind:scenario', 'page:load', 'page:settings', 'page:help', 'end-day', 'tab:adviser', 'tab:plan', 'menu:layers', 'menu:market', 'menu:history', 'menu:copilot', 'menu:save', 'menu:settings', 'menu:help', 'set:accessibilitySettings.textScaleMultiplier', 'set:soundEnabled', 'set:matchRecoveryEnabled'];
/** The results, best first. An empty field shows the places used most. */
export function findResults(query: string, world: FindWorld, index: readonly V110FindEntry[]): FindSpot[] {
  const text = query.trim(), places = findPlaces(world);
  if (v110Normalize(text) === '') return FIND_FIRST.flatMap(key => places.filter(one => one.key === key && !one.blocked));
  const { q, tokens, compact } = v110PrepareQuery(text), found: Array<{ spot: FindSpot; score: number; order: number }> = [], taken = new Set<string>();
  const look = (spots: readonly FindSpot[], most: number): void => {
    const hits = spots.map((spot, order) => ({ spot, order, score: v113ScoreEntry({ id: spot.key, kind: 'screen', title: spot.title, where: spot.where, route: { kind: 'none' }, keywords: v110Normalize(spot.words ?? ''), order }, q, tokens, compact) })).filter(hit => hit.score > 0).map(hit => ({ ...hit, score: hit.score + hit.spot.weight })); // whatever exists now stands before what only the older pages have
    for (const hit of hits.sort((a, b) => b.score - a.score || a.order - b.order)) { if (most <= 0) break; found.push(hit); most--; }
  };
  look(places, FIND_MOST);
  look(findOlder(world, index), FIND_MOST_OLD);
  // A place that several names lead to stands once, under the name that fits best.
  if (found.some(hit => !hit.spot.spare)) found.splice(0, found.length, ...found.filter(hit => !hit.spot.spare));
  const spots = found.sort((a, b) => Number(!!a.spot.blocked) - Number(!!b.spot.blocked) || b.score - a.score).map(hit => hit.spot).filter(spot => !taken.has(spot.key) && taken.add(spot.key)).slice(0, FIND_MOST);
  if (!world.s || text.length < 2) return spots;
  const ask: FindSpot = { key: `ask:${text}`, title: `Ask: ${text}`, where: 'The Adviser answers', weight: 0 };
  return v110LooksLikeQuestion(text) && v110Normalize(spots[0]?.title ?? '') !== q ? [ask, ...spots] : [...spots, ask];
}
export const findStatus = (spots: readonly FindSpot[], query: string): string => {
  const n = spots.filter(one => !one.title.startsWith('Ask: ')).length;
  return query.trim() === '' ? `${n} places. Type to search.` : n === 0 ? (spots.length > 0 ? 'No place goes by that name. The Adviser can answer it.' : 'Nothing goes by that name.') : n === 1 ? '1 result.' : `${n} results.`;
};
