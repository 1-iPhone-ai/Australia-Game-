// <imports> written by `npm run imports`: do not edit this block
import { type GameSettingsState } from '../../../src/game/saves/save-load-replay';
import { type CustomSettingsPreset, saveCustomSettingsPresetChecked } from '../../../src/game/screens/settings-hub';
// </imports>

export function saveCustomSettingsPreset(name: string, description: string, settings: GameSettingsState): CustomSettingsPreset {
  return saveCustomSettingsPresetChecked(name, description, settings).preset; // V10.1 (SECTION 20BG): same result as before; the checked version also says whether the browser really stored it
}

