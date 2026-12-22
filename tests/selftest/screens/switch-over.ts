// <imports> written by `npm run imports`: do not edit this block
// </imports>
//   classicLayoutV101  boolean, false  NEW (UX-6), profile setting: on = the four V11.0 layout switches read as off (their stored values
//                                      are kept) and the game looks and works as V10.1 did. Off = each switch decides for itself.
export type V116BooleanSettingKey = 'classicLayoutV101';

export const V116_SETTING_KEYS: readonly V116BooleanSettingKey[] = ['classicLayoutV101'];

export const V116_SUITE_IDS: readonly string[] = ['v116so'];

/** True for the classic switch's key. */
export function isV116SettingKeyName(key: unknown): boolean {
  return typeof key === 'string' && V116_SETTING_KEYS.some(k => k === key);
}

