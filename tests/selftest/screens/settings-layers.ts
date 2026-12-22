// <imports> written by `npm run imports`: do not edit this block
// </imports>
//   settingsLayersEnabled  boolean, false  NEW (UX-3), profile setting. Off = Settings as V11.0 delivered it after UX-2.
export type V113BooleanSettingKey = 'settingsLayersEnabled';

export const V113_SETTING_KEYS: readonly V113BooleanSettingKey[] = ['settingsLayersEnabled'];

export function isV113SettingKeyName(key: unknown): boolean {
  return typeof key === 'string' && (V113_SETTING_KEYS as readonly string[]).includes(key);
}

/** The Guardian AI Center window's seven presentation switches (indexed under Co-Pilot; their control was only in that window). */
export const GUARDIAN_PRESENTATION_KEYS_V113: readonly string[] = ['defaultGuardianOpeningStyle', 'showGuardianFloatingButton', 'enableGuardianSidePanelAccess', 'hideGuardianFloatingButtonWhileCenterOpen',
  'hideGuardianFloatingButtonWhileAnotherBlockingModalOpen', 'allowGuardianFloatingButtonDragging', 'rememberGuardianFloatingPosition'];

