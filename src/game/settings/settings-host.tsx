// <imports> written by `npm run imports`: do not edit this block
import { useEffect, useState } from 'react';
import { type GameSettingsState } from '../saves/save-load-replay';
import { type AtlasFieldValue } from '../../atlas/types';
import { AtlasSettings } from '../../atlas/settings';
import { knownRead } from '../play/atlas-known';
import { PLAYER_SETTINGS, playerSetting, type PlayerSettingGroup, playerSettingKept, playerSettingsView } from './player-settings';
// </imports>
// ============================================================================
// THE SETTINGS WINDOW IN THE GAME (V12.0)
// ============================================================================
// Draws the player's settings (player-settings.ts) in a window of the Atlas and hands every change to the game, which
// keeps it where it always was. The older settings page stays one press away.
// ============================================================================

export interface SettingsHands {
  /** Changes a setting; the key is the one of the list, the value the one that is kept. */
  set(key: string, value: AtlasFieldValue): void;
  /** Puts every setting of the list back to how the game comes. */
  usual(): void;
  /** Asks again before moves whose question was switched off. */
  askAgain(): void;
  /** Forgets what the Co-Pilot has learned about the player. */
  forget(): void;
  older(query: string): void;
  close(): void;
}
/** Where the window opens: a group, a search, or one setting. */
export interface SettingsStart { readonly group?: PlayerSettingGroup; readonly query?: string; readonly key?: string }
/** The window's state when a change to the screens has just opened the settings: a link into one of the older page's tabs opens that page (`everything`), every other way the window of the new look. */
export const settingsOpened = <S extends { readonly showSettings?: unknown }>(was: S, next: S, everything: boolean): S => next.showSettings && !was.showSettings ? { ...next, settingsEverything: everything, settingsStart: null } : next;
/** The place of a setting that a link names, or null when only the older page has it. */
export function settingsStartFor(name: string | undefined): SettingsStart | null {
  const one = name === undefined ? undefined : PLAYER_SETTINGS.find(it => it.key === name || it.key.endsWith(`.${name}`));
  return one ? { group: one.group, key: one.key } : null;
}
export interface SettingsPlayProps {
  readonly settings: GameSettingsState;
  readonly theme: string;
  readonly running: boolean;
  /** The running match is a contested one, whatever was chosen for the next. */
  readonly contested: boolean;
  readonly quiet: number;
  readonly start?: SettingsStart | null;
  readonly hands: SettingsHands;
}
export function SettingsPlay({ settings, theme, running, contested, quiet, start, hands }: SettingsPlayProps) {
  const [group, setGroup] = useState<PlayerSettingGroup>(start?.group ?? 'match'), [query, setQuery] = useState(start?.query ?? ''), [known, setKnown] = useState(() => knownRead().known);
  const shown = running ? { ...settings, contestedRules: contested } : settings;
  useEffect(() => { // a setting that is fixed while the match runs has no control to press: then its row takes the focus
    const row = start?.key ? document.querySelector<HTMLElement>(`[data-testid="atlas-settings"] [data-setting="${start.key}"]`) : null, control = row?.querySelector<HTMLElement>(':is(input,select,button):enabled');
    if (!row) return;
    if (!control) row.tabIndex = -1;
    row.scrollIntoView?.({ block: 'nearest' }); (control ?? row).focus({ preventScroll: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <AtlasSettings view={playerSettingsView({ settings: shown, theme, running, group, query, quiet, known })} on={{
    open: next => { setGroup(next as PlayerSettingGroup); }, ask: setQuery, close: hands.close,
    set: (key, value) => { const one = playerSetting(key); if (one) hands.set(key, playerSettingKept(one, value)); },
    press: key => { if (key === 'older') hands.older(query.trim()); else if (key === 'usual') hands.usual(); else if (key === 'ask-again') hands.askAgain(); else if (key === 'forget-me') { hands.forget(); setKnown(null); } }
  }} />;
}
