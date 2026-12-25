// The list of settings a player can explain: every row stands for something the game really keeps, survives being stored, and is found by its own words.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';

const g = await game(), at = (settings, key) => key.split('.').reduce((bag, name) => bag?.[name], settings), PAGE = 'theme';
/** Every value a control can be put to. */
const values = one => (one.kind === 'switch' ? [true, false] : one.kind === 'range' ? [one.min, one.max, Math.round((one.min + one.step) * 100) / 100] : one.options.map(option => option.value));

test('every row stands for a setting the game keeps, and the way it comes is one of its values', () => {
  assert.ok(g.PLAYER_SETTINGS.length >= 30 && g.PLAYER_SETTINGS.length <= 80); assert.equal(new Set(g.PLAYER_SETTINGS.map(one => one.key)).size, g.PLAYER_SETTINGS.length); assert.equal(new Set(g.PLAYER_SETTINGS.map(one => one.label)).size, g.PLAYER_SETTINGS.length);
  for (const one of g.PLAYER_SETTINGS) {
    const kept = one.key === PAGE ? 'dark' : at(g.DEFAULT_GAME_SETTINGS, one.key), usual = g.playerSettingUsual(one); assert.notEqual(kept, undefined, `${one.key} is a setting of the game`);
    assert.ok(g.PLAYER_SETTING_GROUPS.some(group => group.key === one.group), one.key); assert.doesNotMatch(`${one.label} ${one.text ?? ''}`, /\p{Extended_Pictographic}|undefined|  /u, one.key);
    if (one.kind === 'range') assert.ok(usual >= one.min && usual <= one.max && Math.abs((usual - one.min) / one.step - Math.round((usual - one.min) / one.step)) < 1e-9, `${one.key}: ${usual}`); else if (one.kind === 'switch') assert.equal(typeof usual, 'boolean'); else assert.ok(one.options.some(option => option.value === usual), `${one.key}: ${usual}`);
    assert.deepEqual(g.playerSettingKept(one, usual), kept, `${one.key} comes as the game has it`); if (one.needs) assert.equal(g.playerSetting(one.needs.key)?.kind, 'switch', one.key);
  }
});

test('a value that is chosen is kept, stored and read back, and nothing else changes', () => {
  for (const one of g.PLAYER_SETTINGS.filter(one => one.key !== PAGE)) for (const value of values(one)) {
    const next = g.playerSettingPut(g.DEFAULT_GAME_SETTINGS, one.key, g.playerSettingKept(one, value)); assert.deepEqual(g.playerSettingValue(one, next), value, `${one.key} = ${value}`);
    assert.deepEqual(g.playerSettingPut(next, one.key, at(g.DEFAULT_GAME_SETTINGS, one.key)), g.DEFAULT_GAME_SETTINGS, `${one.key}: only this one value changed`);
    const data = new Map(), storage = { getItem: key => data.get(key) ?? null, setItem: (key, text) => { data.set(key, text); }, removeItem: key => { data.delete(key); } };
    g.writeProfileSettings(storage, next); const back = g.applyStoredProfileSettings(g.DEFAULT_GAME_SETTINGS, g.readProfileSettings(storage)); assert.deepEqual(g.playerSettingValue(one, back), one.rule ? g.playerSettingUsual(one) : value, `${one.key} = ${value} after a reload`); // a match rule belongs to its match: a new visit begins with the usual ones
  }
});

test('the search finds every setting by its name and by its other words', () => {
  for (const one of g.PLAYER_SETTINGS) { assert.equal(g.playerSettingsFound(one.label)[0]?.key, one.key, one.label); for (const word of (one.words ?? '').split(' ').filter(Boolean)) assert.ok(g.playerSettingsFound(word).some(it => it.key === one.key), `${one.key} by "${word}"`); }
  assert.deepEqual(g.playerSettingsFound(''), []); assert.deepEqual(g.playerSettingsFound('zebra crossing'), []);
  const scene = { settings: g.DEFAULT_GAME_SETTINGS, theme: 'dark', running: false, group: 'match', query: 'zebra crossing', quiet: 0, known: null }; assert.match(g.playerSettingsView(scene).note, /Nothing here goes by that name/); assert.match(g.playerSettingsView({ ...scene, query: 'copilot' }).note, /^1 setting$/);
});

test('a match rule cannot be changed while a match runs, and what needs another setting says so', () => {
  const view = change => g.playerSettingsView({ settings: g.DEFAULT_GAME_SETTINGS, theme: 'dark', running: false, group: 'match', query: '', quiet: 0, known: null, ...change }), fields = v => v.sections.flatMap(section => section.fields);
  for (const group of g.PLAYER_SETTING_GROUPS) for (const running of [false, true]) for (const one of fields(view({ group: group.key, running })).filter(field => !['ask-again', 'forget-me'].includes(field.key))) {
    const setting = g.playerSetting(one.key), needs = setting.needs && g.playerSettingUsual(g.playerSetting(setting.needs.key)) !== true;
    assert.equal(one.blocked, setting.rule && running ? (group.key === 'match' ? '' : 'Part of this match. Choose it in the setup of the next one.') : needs ? setting.needs.why : undefined, `${one.key}, running ${running}`);
  }
  assert.match(view({ running: true }).note, /^The rules of this match stay as they are until it is over\. You choose those of the next one at its setup\.$/, 'said once above the rules'); assert.equal(fields(view({ running: true, query: 'Length' }))[0].blocked, 'Part of this match. Choose it in the setup of the next one.', 'and in the row the search finds');
  assert.deepEqual(new Set(g.PLAYER_SETTING_GROUPS.flatMap(group => fields(view({ group: group.key })).map(field => field.key))), new Set([...g.PLAYER_SETTINGS.map(one => one.key), 'ask-again', 'forget-me']), 'every setting stands in its group');
  assert.equal(fields(view({ group: 'sound', settings: { ...g.DEFAULT_GAME_SETTINGS, soundEnabled: true } })).find(field => field.key === 'soundVolume').blocked, undefined);
  const quiet = fields(view({ group: 'help', quiet: 2 })).find(field => field.key === 'ask-again'); assert.match(quiet.text, /^You switched 2 questions off\.$/); assert.equal(quiet.blocked, undefined);
  const learned = known => fields(view({ group: 'help', known })).find(field => field.key === 'forget-me'), habits = { version: 1, matches: 3, stake: -0.8, reserve: 450, likes: { sites: 0.7, trips: 0.3, goods: 0, regions: 0, wages: 0 }, asks: 2, handed: 0 };
  assert.equal(learned(null).blocked, '', 'nothing to forget'); assert.match(learned(null).text, /^Nothing yet/); assert.equal(learned(habits).blocked, undefined); assert.match(learned(habits).text, /^From 3 finished matches: You mostly stake less than usual/);
});
