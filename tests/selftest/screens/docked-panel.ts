// <imports> written by `npm run imports`: do not edit this block
import { V115_DOCK_MIN_WIDTH } from '../../../src/game/screens/docked-panel';
// </imports>
//   dockedPanelEnabled  boolean, false  NEW (UX-5), profile setting. Off = every window as V11.0 delivered it after UX-4.
export type V115BooleanSettingKey = 'dockedPanelEnabled';

export const V115_SETTING_KEYS: readonly V115BooleanSettingKey[] = ['dockedPanelEnabled'];

/** The V11.0 suites added by UX-5. */
export const V115_SUITE_IDS: readonly string[] = ['v115dp'];

export function isV115SettingKeyName(key: unknown): boolean {
  return typeof key === 'string' && (V115_SETTING_KEYS as readonly string[]).includes(key);
}

export function v115WideEnough(width: unknown): boolean {
  return typeof width === 'number' && Number.isFinite(width) && width >= V115_DOCK_MIN_WIDTH;
}

