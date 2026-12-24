// The setup: which questions each kind of match asks, what its map and its texts promise, and what a press changes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';

const g = await game(), ODD = /NaN|undefined|Infinity|\[object|null|  |\.\.|\$-|, ,|, \.|\p{Extended_Pictographic}/u, tidy = said => String(said).replace(/\u2060/g, '');
const settings = change => ({ ...g.DEFAULT_GAME_SETTINGS, ...change }), KINDS = ['rival', 'alone', 'tour', 'scenario', 'partner', 'watch'];
const scenarios = g.getUnifiedPlayableScenarios([]).map(one => ({ id: one.id, title: one.title, difficulty: one.difficulty, goals: one.objectives.map(goal => goal.description) }));
const draft = change => ({ ...g.SETUP_START, ...change });
const view = (d, { on = {}, contested = false, ...change } = {}) => { const rules = { settings: settings(on), contested }; return g.setupView({ draft: d, rules, version: 'Version 12.0', scenarios, waiting: null, news: false, name: '', map: g.setupMap(d, rules), menu: null, ...change }); };
const question = (v, key) => v.questions.find(one => one.key === key), field = (v, key) => [...v.questions.flatMap(one => one.fields), ...(v.adjust?.fields ?? [])].find(one => one.key === key);
const words = value => (value === null || value === undefined ? [] : typeof value === 'string' ? [value] : Array.isArray(value) ? value.flatMap(words) : typeof value === 'object' ? Object.entries(value).flatMap(([key, one]) => (['key', 'kind', 'region', 'id', 'badge', 'map'].includes(key) ? [] : words(one))) : []);

test('every kind of match asks only what it needs, one question to a tab', () => {
  const tabs = { rival: ['kind', 'who', 'rival'], alone: ['kind', 'who'], tour: ['kind', 'who', 'rival'], scenario: ['kind', 'scenario', 'who'], partner: ['kind', 'who', 'rival'], watch: ['kind', 'rival'] };
  for (const kind of KINDS) for (const contested of [false, true]) for (const adjusting of [false, true]) {
    const v = view(draft({ kind, adjusting, rival: 2 }), { contested, on: { contestedRules: contested } }), why = `${kind} ${contested} ${adjusting}`;
    assert.deepEqual(v.questions.map(one => one.key), tabs[kind], why); assert.equal(v.adjust === null, kind === 'scenario', why); assert.equal((v.adjust?.fields.length ?? 0) > 0, adjusting && kind !== 'scenario', why);
    const fields = [...v.questions.flatMap(one => one.fields), ...(v.adjust?.fields ?? [])]; assert.equal(new Set(fields.map(one => one.key)).size, fields.length, `${why}: every control has a name of its own`);
    for (const one of fields.filter(one => one.kind === 'picks' || one.kind === 'list' || one.kind === 'segments')) assert.ok(one.options.some(option => option.value === one.value), `${why}: ${one.key} stands at ${one.value}`);
    for (const said of words(v)) assert.doesNotMatch(tidy(said), ODD, `${why}: ${said}`);
    assert.equal(field(v, 'contested') !== undefined, kind === 'rival', why); assert.equal(field(v, 'rival') !== undefined, kind === 'rival' || kind === 'tour', why); assert.equal(field(v, 'name') !== undefined, kind !== 'watch', why);
  }
  for (const [contested, level, told] of [[true, 'medium', true], [true, 'expert', true], [true, 'easy', false], [false, 'hard', false]]) for (const option of field(view(draft({ level }), { contested, on: { contestedRules: contested } }), 'rival').options) assert.equal(option.text !== undefined, told, `${option.title}, ${level}: what a rival likes is told where it plays by it`);
  assert.match(view(draft({ who: 3, rival: 2, level: 'hard' })).start.detail, /^Scientist against the Explorer, hard$/); assert.match(view(draft({ kind: 'alone' })).start.detail, /^Tourist on your own$/);
  assert.match(view(draft({ kind: 'scenario', scenario: 'outback_siege' })).start.detail, /^Tourist in “Outback Siege”$/); assert.match(view(draft({ kind: 'watch' })).start.detail, /^Two teams, medium$/);
});

test('a press changes the draft, and the draft stays sensible', () => {
  const press = (d, key, value) => g.setupChange(d, key, value);
  assert.equal(press(draft({ who: 0, rival: 2 }), 'who', '2').rival, null, 'nobody plays against themselves'); assert.equal(press(draft({ who: 0, rival: 2 }), 'who', '1').rival, 2); assert.equal(press(draft({ who: 1 }), 'rival', '1').rival, null); assert.equal(press(draft({}), 'rival', '').rival, null);
  assert.equal(press(draft({}), 'deal', 'a 12-34x').deal, '1234'); assert.equal(press(draft({}), 'deal', '123456789012345').deal, '1234567890');
  for (const [key, value] of [['kind', 'chess'], ['who', '9'], ['who', '-1'], ['level', 'godlike']]) assert.deepEqual(press(draft({}), key, value), draft({}), `${key} ${value}`);
  for (const key of ['set:totalDays', 'name', 'contested', 'usual', 'start', 'load']) assert.equal(press(draft({}), key, true), null, `${key} is not the draft's`);
  assert.equal(press(draft({ tab: 'rival' }), 'kind', 'alone').tab, 'kind');
});

test('the map shows the first morning of the match that would start', () => {
  for (const kind of ['rival', 'alone', 'tour']) for (const contested of kind === 'rival' ? [false, true] : [false]) for (let who = 0; who < 4; who++) {
    const d = draft({ kind, who, rival: (who + 1) % 4 }), rules = { settings: settings({ contestedRules: contested }), contested }, s = g.setupPreview(d, rules), t = s.rules.tables, why = `${kind} ${who} ${contested}`;
    assert.equal(s.day, 1, why); assert.equal(s.sides[0].who.name, g.CHARACTERS[who].name, why); assert.equal(s.sides[0].cash, g.CHARACTERS[who].startingMoney, why); assert.equal(s.rules.version, g.setupStamp(d, rules), why); assert.equal(Boolean(s.rules.contest), contested, why);
    assert.equal(t.regions[s.sides[0].region], 'QLD', why); if (kind === 'rival') assert.equal(t.regions[s.sides[1].region], 'NSW', why); assert.equal(t.weathers[s.weather], 'Sunny', why);
    const map = g.setupMap(d, rules); for (const site of map.sites) assert.equal(site.chance, g.atlasOffer(s, Number(site.key), g.atlasStakes(s, null).bet).chance, `${why}: ${site.key}`); assert.equal(map.sites.length, 32, why);
  }
});

test('what is said about a character is what the rulebook does', () => {
  for (const contested of [false, true]) {
    const at = who => g.setupPreview(draft({ who, rival: (who + 1) % 4 }), { settings: settings({ contestedRules: contested }), contested }), stamp = at(0).rules.version, plain = at(3), t = plain.rules.tables, far = t.regionOf.WA, site = t.siteOf['Visit Uluru'] ?? 0;
    for (let who = 0; who < 4; who++) {
      const s = at(who), text = tidy(g.setupCharacter(who, stamp)), side = s.sides[0], why = `${g.CHARACTERS[who].name}, ${contested}: ${text}`; assert.doesNotMatch(text, ODD, why);
      const fare = Math.round((1 - g.kernelFare(s, 0, far) / g.kernelFare(plain, 0, far)) * 100); assert.equal(Number(/Every trip costs (\d+)% less/.exec(text)?.[1] ?? 0), fare, why);
      assert.equal(/first trip of a day takes no action/.test(text), g.kernelMoveActions(s, 0, { t: 'travel', to: far }) === 0, why);
      const prize = Math.round((side.who.talents.prize - 1) * 100); assert.equal(Number(/Earns (\d+)% more from every win/.exec(text)?.[1] ?? 0), prize, why); assert.equal(Number(/Learns (\d+)% faster/.exec(text)?.[1] ?? 0), Math.round((side.who.talents.xp - 1) * 100), why);
      assert.equal(/a failed try gets a second one/.test(text), side.who.talents.second >= 0, why); assert.equal(/is a sure win/.test(text), side.who.talents.sure > 0, why); assert.equal(/Backs regions for free/.test(text), side.who.talents.claim === 0, why);
      assert.match(text, new RegExp(`Starts with \\$${side.cash.toLocaleString('en-US').replace(/\$/g, '')}\\.$`), why);
      const best = ['strength', 'charisma', 'luck', 'intelligence'].map((name, i) => [Number(g.CHARACTERS[who].startingStats[name]), ['sport', 'talking', 'wildlife', 'puzzles'][i]]).sort((a, b) => b[0] - a[0])[0]; assert.match(text, new RegExp(`Good at [^.]*${best[1]}`), why);
    }
    assert.ok(site >= 0);
  }
});

test('the rules that can be adjusted: every rule of the settings list, blocked or left out where it has no place, and put back by one press', () => {
  const listed = g.SETUP_RULES.map(one => one.key); for (const one of g.PLAYER_SETTINGS.filter(one => one.rule && one.key !== 'contestedRules')) assert.ok(listed.includes(one.key), `${one.key} can be chosen in the setup`);
  for (const [key, usual] of g.setupUsual()) assert.deepEqual(g.playerSettingKept(g.playerSetting(key), usual), key.split('.').reduce((bag, name) => bag[name], g.DEFAULT_GAME_SETTINGS), key);
  const classic = view(draft({ adjusting: true }), { on: { investmentsEnabled: true, sabotageEnabled: true } }), contested = view(draft({ adjusting: true }), { contested: true, on: { contestedRules: true, investmentsEnabled: true, dynamicWagerEnabled: true, negotiationMode: true } });
  assert.match(classic.adjust.note, /^Most money, 29 days, with businesses and sabotage$/); assert.match(contested.adjust.note, /^Most money, 29 days$/, 'what has no place there is not announced');
  for (const key of ['investmentsEnabled', 'dynamicWagerEnabled']) { assert.equal(field(classic, `set:${key}`).blocked, undefined); assert.ok(field(contested, `set:${key}`).blocked.length > 10); assert.equal(field(contested, `set:${key}`).on, false); }
  for (const key of ['negotiationMode', 'regionalContractsEnabled', 'doubleOrNothingEnabled', 'experienceMode']) { assert.ok(field(classic, `set:${key}`), key); assert.equal(field(contested, `set:${key}`), undefined, key); }
  assert.equal(field(view(draft({ kind: 'alone', adjusting: true })), 'set:sabotageEnabled'), undefined, 'nobody to sabotage'); assert.equal(field(view(draft({ kind: 'tour', adjusting: true })), 'set:winCondition'), undefined, 'a tour is won by its final');
});

test('a rule that only the older page knows is told before the match starts', () => {
  const note = (on, kind = 'rival', contested = false) => question(view(draft({ kind }), { on, contested }), 'kind').note ?? '';
  assert.equal(note({}), '');
  for (const on of [{ externalTerritoriesEnabled: true }, { expandedChallengeContentEnabled: true }, { challengeApproachesEnabled: true }, { matchShapeEnabled: true }, { classicRulesV100: true }]) {
    assert.match(note(on), /This match will be played there\./, JSON.stringify(on)); assert.equal(note({ ...on, contestedRules: true }, 'rival', true), '', 'a contested match is always played on the map');
  }
  assert.equal(note({ matchShapeEnabled: true }, 'alone'), '', 'that rule needs a rival');
});

test('a waiting match can be resumed or discarded, and the note about the map stands only once', () => {
  const waiting = { title: 'Day 6 is waiting', text: '$4,000, against a rival. Saved 2 minutes ago.', usable: true, day: 6 }, v = view(draft({}), { waiting }), broken = view(draft({}), { waiting: { ...waiting, usable: false, day: null } });
  assert.equal(v.resume.title, 'Resume day 6'); assert.equal(v.start.title, 'New match'); assert.equal(broken.resume, null); assert.equal(broken.start.title, 'Start match'); assert.equal(broken.waiting.drop.key, 'drop'); assert.equal(view(draft({})).waiting, null);
  assert.equal(view(draft({}), { news: true }).news.close.key, 'news'); assert.equal(view(draft({})).news, null);
});

test('who comes from an earlier version gets the map and one note about it; who had chosen the classic layout keeps it', () => {
  const storage = (kept = {}) => { const data = new Map(Object.entries(kept)); return { data, getItem: key => data.get(key) ?? null, setItem: (key, value) => { data.set(key, value); }, removeItem: key => { data.delete(key); } }; }, on = settings({ atlasPlayScreen: true });
  const first = storage(); assert.equal(g.mapScreenBoot(on, first, false).news, false, 'a new player needs no note'); assert.ok(first.data.has(g.MAP_SCREEN_STORAGE_KEY));
  const back = storage(); assert.equal(g.mapScreenBoot(on, back, true).news, true); assert.equal(g.mapScreenBoot(on, back, true).news, false, 'once');
  assert.equal(g.mapScreenBoot(settings({ classicLayoutV101: true }), storage(), true).settings.atlasPlayScreen, false); assert.equal(g.mapScreenBoot(settings({ classicLayoutV101: true }), storage({ [g.MAP_SCREEN_STORAGE_KEY]: '{}' }), true).settings.atlasPlayScreen, true, 'after that only the own setting counts');
  assert.equal(g.mapScreenBoot(on, storage({ [g.PROFILE_SETTINGS_STORAGE_KEY]: '{"version":1,"settings":{"atlasPlayScreen": true}}' }), true).news, false, 'who had switched the map on knows it');
  const closed = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); }, removeItem() {} }; assert.equal(g.mapScreenBoot(on, closed, true).news, false); assert.equal(g.mapScreenBoot(on, null, true).news, false);
});
