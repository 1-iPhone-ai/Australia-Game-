// Writes docs/SETTINGS.md: every setting the game keeps, where a player finds it, and what became of the ones that change nothing.
//   node tools/settings-table.mjs           writes the table
//   node tools/settings-table.mjs --check   fails when the table in the docs is out of date
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './build/modules.mjs';
import { game } from './lab/game.mjs';

const g = await game(), out = join(ROOT, 'docs', 'SETTINGS.md'), usual = g.DEFAULT_GAME_SETTINGS, clean = text => String(text).replace(/\|/g, '/').replace(/\s+/g, ' ').trim();
/** Read by nothing but the pages that show them, found by reading every place where their name occurs (V11.0 audit, checked again for V12.0). */
const SILENT = {
  humanGovernanceVetoEnabled: 'its switch is shown, nothing asks for it', vaultProtectionMode: 'its choice is shown, nothing asks for it', friendlyTeamAiPreset: 'stored with the team set-up, nothing asks for it', teamTreasuryAllowPartialApproval: 'its switch is shown, nothing asks for it',
  v93RecentRare: 'a list of rare events that nothing fills or reads', economyRecoverySpendingCap: 'its slider is shown, nothing asks for it', aiTacticalIntelligence: 'kept in the file only', loanEventsEnabled: 'no loan event was ever built'
};
const show = value => { const text = typeof value === 'string' ? value : JSON.stringify(value) ?? ''; return text === '' ? '(empty)' : text.length > 44 ? `${typeof value === 'object' ? 'a group of values' : `${text.slice(0, 40)}…`}` : text; };
const home = key => { const at = Object.entries(g.V113_HOME_KEYS).find(([, keys]) => keys.includes(key))?.[0]; return at === undefined ? '' : g.SETTINGS_HUB_SECTION_INDEX.find(one => one.id === at)?.title ?? at; };
const plain = text => g.gameWords(clean(text)), label = key => plain(g.v113SettingLabel(key)), own = new Map(); for (const one of g.PLAYER_SETTINGS) { const [name] = one.key.split('.'); own.set(name, [...(own.get(name) ?? []), one]); }
const rows = { own: [], older: [], silent: [], inside: [] };
for (const key of Object.keys(usual)) {
  const mine = own.get(key), why = SILENT[key] ?? g.v99InertSettingReason(key) ?? (g.V113_INACTIVE_EXTRA.includes(key) ? 'nothing reads it' : null), place = plain(home(key));
  if (mine) for (const one of mine) rows.own.push([g.PLAYER_SETTING_GROUPS.find(group => group.key === one.group).title, one.label, `\`${one.key}\``, show(one.key === key ? usual[key] : one.key.split('.').reduce((bag, name) => bag?.[name], usual)), one.rule ? 'chosen before a match, fixed while it runs' : 'at any time']);
  else if (why) rows.silent.push([`\`${key}\``, label(key), show(usual[key]), plain(why)]);
  else if (g.SETTINGS_STATE_KEYS.includes(key) || /^Kept by the game|internal/i.test(place)) rows.inside.push([`\`${key}\``, label(key), show(usual[key])]);
  else rows.older.push([place || 'Not on a page', `\`${key}\``, label(key), show(usual[key])]);
}
const theme = g.playerSetting('theme'); rows.own.push(['Display', theme.label, '`theme` (kept beside the settings)', 'dark', 'at any time']);
rows.own.sort((a, b) => g.PLAYER_SETTING_GROUPS.findIndex(x => x.title === a[0]) - g.PLAYER_SETTING_GROUPS.findIndex(x => x.title === b[0])); rows.older.sort((a, b) => a[0].localeCompare(b[0]));
const table = (heads, lines) => [`| ${heads.join(' | ')} |`, `|${heads.map(() => ' --- ').join('|')}|`, ...lines.map(line => `| ${line.map(clean).join(' | ')} |`)].join('\n');
const text = `# Every setting of the game

Written by \`node tools/settings-table.mjs\` from the running game (${Object.keys(usual).length} names in \`DEFAULT_GAME_SETTINGS\`). Do not edit by hand.

A save keeps every one of these names. Loading reads them all, whatever became of their place on the screen, so a save made by any version loads and its match goes on by the rules it began with.

## 1. In the settings window and the setup (${rows.own.length})

Each of them is proven to change something by \`tests/live/a19-settings-work.test.mjs\` or by the tests of the Co-Pilot and the Guardian.

${table(['Group', 'Name', 'Kept as', 'As the game comes', 'Can change'], rows.own)}

## 2. Only on the older settings page (${rows.older.length})

Reached through Settings, "All older settings". They belong to the older play page, to team matches and to the systems of "Nation" and "Everything". They go together with the older page (planned for V12.1); until then nothing about them changes.

${table(['Section', 'Kept as', 'Name', 'As the game comes'], rows.older)}

## 3. Without any effect (${rows.silent.length})

The new window leaves them out. **What an old save says about them is read and changes nothing, as it did before.** Inside \`accessibilitySettings\`, \`focusRingStyle\`, \`screenReaderAnnouncements\`, \`announceVerbosity\`, \`keyboardNavigationHints\`, \`restoreFocusOnClose\`, \`cycleFocusWithTab\` and \`arrowKeyNavigationEnabled\` do nothing either: every window keeps the focus and gives it back, the arrow keys work on the map and results are read out, without a switch.

${table(['Kept as', 'Name', 'As the game comes', 'Why nothing happens'], rows.silent)}

## 4. Kept by the game itself (${rows.inside.length})

No choice of the player's: what the game remembers from one match to the next.

${table(['Kept as', 'What it is', 'As the game comes'], rows.inside)}
`;
if (process.argv.includes('--check')) { const same = readFileSync(out, 'utf8') === text; console.log(same ? 'docs/SETTINGS.md is up to date' : 'docs/SETTINGS.md is out of date: run node tools/settings-table.mjs'); process.exit(same ? 0 : 1); }
writeFileSync(out, text); console.log(`${rows.own.length} in the new window, ${rows.older.length} only on the older page, ${rows.silent.length} without effect, ${rows.inside.length} kept by the game`);
process.exit(0);
