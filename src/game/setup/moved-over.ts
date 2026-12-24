// <imports> written by `npm run imports`: do not edit this block
import { type GameSettingsState } from '../saves/save-load-replay';
import { PROFILE_SETTINGS_STORAGE_KEY } from '../saves/session-safety';
import { v116ClassicOn, type V116Storage } from '../screens/switch-over';
// </imports>
// ============================================================================
// ONE MOVE, ONE NOTE (V12.0)
// ============================================================================
// From V12.0 on the map is the start page and the play screen. Somebody who played an earlier version in this browser is
// told so once, on the first visit. Somebody who had chosen the classic layout of V10.1 keeps the older pages: that was a
// choice. After this one time only the player's own setting counts.
// ============================================================================

export const MAP_SCREEN_STORAGE_KEY = 'aussie-adventure.v120.map-screen';
export interface MapScreenBoot { readonly settings: GameSettingsState; readonly news: boolean }

/** What the visit starts from. `returning` = an earlier version was played here. Storage that is blocked or full never stops the game: then nothing is announced. */
export function mapScreenBoot(settings: GameSettingsState, storage: V116Storage | null, returning: boolean): MapScreenBoot {
  let known = true, kept = '';
  try { known = !storage || storage.getItem(MAP_SCREEN_STORAGE_KEY) !== null; kept = storage?.getItem(PROFILE_SETTINGS_STORAGE_KEY) ?? ''; if (!known) storage!.setItem(MAP_SCREEN_STORAGE_KEY, JSON.stringify({ version: 1 })); } catch { return { settings, news: false }; }
  if (known || !returning) return { settings, news: false };
  if (v116ClassicOn(settings)) return { settings: { ...settings, atlasPlayScreen: false }, news: false };
  return { settings, news: settings.atlasPlayScreen === true && !/"atlasPlayScreen":\s*true/.test(kept) }; // who had switched the map on already knows it
}
