// <imports> written by `npm run imports`: do not edit this block
import React, { useEffect, useMemo } from 'react';
import { type GameSettingsState } from '../saves/save-load-replay';
import { type AtlasFieldValue, type AtlasRegionId } from '../../atlas/types';
import { type AtlasReader } from '../../atlas/frame';
import { AtlasSetup } from '../../atlas/setup';
import { type AtlasMenuEntry } from '../play/atlas-host';
import { playerSetting, playerSettingKept } from '../settings/player-settings';
import { SETUP_START, setupChange, type SetupDraft, setupMap, type SetupRules, type SetupScenario, setupUsual, setupView, type SetupWaiting } from './match-setup';
// </imports>
// ============================================================================
// THE SETUP IN THE GAME (V12.0)
// ============================================================================
// SetupDesk keeps the answers for as long as the page is open, so a match that was left, a window or a turned phone does
// not lose them. SetupPlay draws them. The rules live in the game's settings and are changed there; the map is worked out
// anew only when something on it can have changed.
// ============================================================================

/** What the rest of the game does for the setup. Read anew at every press. */
export interface SetupHands {
  start(draft: SetupDraft): void;
  resume(): void;
  drop(): void;
  /** The note about what is new has been read. */
  seen(): void;
  /** Changes one of the game's settings. */
  set(key: string, value: AtlasFieldValue): void;
  /** What the player wants to be called. */
  call(name: string): void;
  open(window: 'load' | 'settings' | 'help'): void;
  menu(): readonly AtlasMenuEntry[];
}
/** The rows behind the setup's menu button. `past` and `campaign` are null while their setting is off. */
export function setupMenuEntries(p: { find: (() => void) | null; first: () => void; past: (() => void) | null; campaign: { readonly line: string; readonly open: () => void } | null; oldPage: () => void }): AtlasMenuEntry[] {
  return [
    { key: 'first', title: 'Guided first match', detail: 'An easy rival, and one idea a day', run: p.first },
    ...(p.past ? [{ key: 'past', title: 'Past matches', detail: 'Results, your best, the match of the day', run: p.past }] : []),
    ...(p.campaign ? [{ key: 'campaign', title: 'Campaign', detail: p.campaign.line, run: p.campaign.open }] : []),
    ...(p.find ? [{ key: 'find', title: 'Find anything', detail: 'Matches, scenarios, settings, windows', run: p.find }] : []),
    { key: 'old-page', title: 'Old start page', detail: 'The menu and the play page of earlier versions', run: p.oldPage }
  ];
}
interface SetupDeskState { readonly draft: SetupDraft; readonly menu: boolean; /** The question the search has led to: its answer takes the focus. */ readonly led?: { readonly to: string } }

export class SetupDesk {
  private state: SetupDeskState = { draft: SETUP_START, menu: false };
  private readonly listeners = new Set<() => void>();
  readonly subscribe = (listener: () => void): (() => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  readonly read = (): SetupDeskState => this.state;
  private put(change: Partial<SetupDeskState>): void { this.state = { ...this.state, ...change }; this.listeners.forEach(listener => { listener(); }); }
  change(draft: Partial<SetupDraft>): void { this.put({ draft: { ...this.state.draft, ...draft } }); }
  /** Goes to a place that the search found. False = it is none of the setup's. */
  visit(spot: string): boolean {
    const [to = '', ...rest] = spot.split(':'), value = rest.join(':');
    if (!['kind', 'who', 'scenario'].includes(to)) return false;
    const draft = setupChange(to === 'scenario' ? { ...this.state.draft, kind: 'scenario' } : this.state.draft, to, value);
    if (draft) this.put({ draft: { ...draft, tab: to }, led: { to } });
    return true;
  }

  set(key: string, value: AtlasFieldValue, hands: SetupHands): void {
    if (key === 'name') { hands.call(String(value)); return; }
    if (key === 'contested') { hands.set('contestedRules', value === 'yes'); return; }
    if (key.startsWith('set:')) { const one = playerSetting(key.slice(4)); if (one) hands.set(one.key, playerSettingKept(one, value)); return; }
    const draft = setupChange(this.state.draft, key, value);
    if (draft) this.put({ draft });
  }
  press(key: string, hands: SetupHands): void {
    if (key === 'menu' || key === 'menu-close') { this.put({ menu: key === 'menu' }); return; }
    if (key.startsWith('menu:')) { const entry = hands.menu().find(one => `menu:${one.key}` === key); this.put({ menu: false }); if (entry) setTimeout(entry.run, 0); return; }
    if (key === 'start') hands.start(this.state.draft);
    else if (key === 'resume') hands.resume();
    else if (key === 'drop') hands.drop();
    else if (key === 'news') hands.seen();
    else if (key === 'usual') { for (const [name, value] of setupUsual()) this.set(`set:${name}`, value, hands); this.change({ deal: '' }); }
    else if (key === 'load' || key === 'settings' || key === 'help') hands.open(key);
  }
}

export interface SetupPlayProps extends AtlasReader {
  readonly desk: SetupDesk;
  readonly settings: GameSettingsState;
  readonly contested: boolean;
  readonly version: string;
  readonly scenarios: readonly SetupScenario[];
  readonly waiting: SetupWaiting | null;
  /** The note for somebody who comes from an earlier version. */
  readonly news: boolean;
  readonly name: string;
  readonly hands: () => SetupHands;
}
export const SetupPlay = React.memo(function SetupPlay({ desk, settings, contested, version, scenarios, waiting, news, name, hands, calm, textSize }: SetupPlayProps) {
  const { draft, menu, led } = React.useSyncExternalStore(desk.subscribe, desk.read, desk.read), rules = useMemo((): SetupRules => ({ settings, contested }), [settings, contested]);
  useEffect(() => { if (led) document.querySelector<HTMLElement>(`.atlas-setup [data-setting="${led.to}"] input:checked`)?.focus(); }, [led]);
  const map = useMemo(() => setupMap(draft, rules), [draft.kind, draft.who, draft.rival, rules]); // eslint-disable-line react-hooks/exhaustive-deps
  const view = useMemo(() => setupView({
    draft, rules, version, scenarios, waiting, news, name, map,
    menu: menu ? { title: 'Menu', close: 'Back to the setup', rows: hands().menu().map(entry => ({ key: `menu:${entry.key}`, title: entry.title, ...(entry.detail ? { detail: entry.detail } : {}) })) } : null
  }), [draft, rules, version, scenarios, waiting, news, name, map, menu, hands]);
  const on = useMemo(() => ({
    set: (key: string, value: AtlasFieldValue) => { desk.set(key, value, hands()); }, press: (key: string) => { desk.press(key, hands()); }, select: (region: AtlasRegionId) => { desk.change({ region }); }
  }), [desk, hands]);
  return <AtlasSetup view={view} on={on} calm={calm} textSize={textSize} />;
});
