// Every setting of the new window does something: it is changed with its own control, a match is started from the setup, and the screen, the clock or the sound is different.
import assert from 'node:assert/strict';
import test, { after } from 'node:test';
process.env.LIVE_EXTRA = 'setupDesk navigateToSettings';
/** What the game would play: every sound that was started, with its volume. */
const heard = [];
class FakeParam { constructor() { this.value = 1; } setValueAtTime(v) { this.value = v; return this; } linearRampToValueAtTime(v) { this.peak = Math.max(this.peak ?? 0, v); return this; } exponentialRampToValueAtTime(v) { this.peak = Math.max(this.peak ?? 0, v); return this; } cancelScheduledValues() { return this; } setTargetAtTime(v) { this.peak = Math.max(this.peak ?? 0, v); return this; } }
class FakeNode { constructor(ctx) { this.ctx = ctx; this.gain = new FakeParam(); this.frequency = new FakeParam(); this.detune = new FakeParam(); this.Q = new FakeParam(); this.playbackRate = new FakeParam(); this.pan = new FakeParam(); } connect(to) { this.to = to; return to; } disconnect() {} start() { heard.push(this); } stop() {} addEventListener() {} }
class FakeAudio { constructor() { this.state = 'running'; this.currentTime = 0; this.sampleRate = 8000; this.destination = new FakeNode(this); } createOscillator() { return new FakeNode(this); } createGain() { return new FakeNode(this); } createBiquadFilter() { return new FakeNode(this); } createStereoPanner() { return new FakeNode(this); } createDynamicsCompressor() { return new FakeNode(this); } createBufferSource() { return new FakeNode(this); } createBuffer(_, n) { return { getChannelData: () => new Float32Array(n) }; } resume() { return Promise.resolve(); } suspend() { return Promise.resolve(); } close() { return Promise.resolve(); } }
const { boot } = await import('../../tools/live/boot.mjs'), { agree, atlas, click, tidy, toMenu } = await import('./atlas.mjs');

const t = await boot({ clock: 'virtual', atlas: true }); after(() => t.unmount()); window.AudioContext = FakeAudio; globalThis.AudioContext = FakeAudio;
const g = t.m.__all, at = (selector, within = document) => within.querySelector(selector), win = () => at('[data-testid="atlas-settings"]'), kept = key => (key === 'theme' ? t.L().uiState.theme : key.split('.').reduce((bag, name) => bag?.[name], t.L().gameSettings));
const type = (field, value, event) => { const proto = field.tagName === 'SELECT' ? window.HTMLSelectElement : window.HTMLInputElement; Object.getOwnPropertyDescriptor(proto.prototype, 'value').set.call(field, String(value)); field.dispatchEvent(new window.Event(event, { bubbles: true })); };
/** Changes one setting with its own control in the window. */
async function put(key, value) {
  const one = g.playerSetting(key); await t.act(l => l.navigateToSettings('home', undefined, { fieldKey: key })); await t.waitFor(() => win() !== null, 2000); assert.ok(win(), `the settings open for ${key}`); const row = at(`[data-setting="${key}"]`, win()); assert.ok(row, `${key} is shown`);
  if (one.kind === 'switch') { const box = at('input', row); assert.ok(!box.disabled, `${key} can be changed`); if (box.checked !== value) await click(t, box, 10); }
  else if (one.kind === 'segments') { const button = [...row.querySelectorAll('button')].find(b => tidy(b.textContent) === one.options.find(o => o.value === value).label); await click(t, button, 10); }
  else { const field = at('input,select', row); assert.ok(!field.disabled, `${key} can be changed`); await t.act(() => { type(field, value, one.kind === 'list' ? 'change' : 'input'); }, 10); }
  assert.deepEqual(kept(key), g.playerSettingKept(one, value), `${key} is kept as ${value}`); await click(t, at('[aria-label^="Close"]', win()), 10); await t.waitFor(() => win() === null, 2000); assert.equal(win(), null);
}
const usual = key => g.playerSettingUsual(g.playerSetting(key));
/** Starts a match with its number from the setup, as a player does. */
async function begin(draft = {}) {
  await t.act(l => l.setupDesk.change({ kind: 'rival', who: 1, rival: 3, level: 'medium', deal: '4242', ...draft }), 10); await click(t, at('.atlas-setup [data-move="start"]'), 40); await agree(t); assert.ok(await t.waitFor(() => t.L().gameState.gameMode === 'game' && t.myTurn(), 20000), 'the match begins');
  await t.settle(20);
}
/** Everything the Atlas says: the panel's three tabs with their folds open, and the menu. */
async function everything() {
  const texts = [];
  for (const n of [0, 1, 2]) { await click(t, atlas.root().querySelectorAll('[role=tab]')[n], 6); texts.push(tidy(atlas.root().textContent)); }
  await click(t, at('.atlas-strip .atlas-menu'), 6); texts.push(tidy(at('.atlas-menu-card').textContent)); await click(t, [...document.querySelectorAll('.atlas-menu-card > button')].at(-1), 6); return texts;
}
const look = () => t.L().kernelGame.look();
/** The match with one rule changed, and the same match without. */
let plain = null;
async function compare(key, value, draft) {
  if (!plain || draft) { await toMenu(t); await begin(draft); const first = await everything(), rules = look().rules; await t.endDay(60000); await t.settle(20); const base = { first, rules, second: await everything() }; if (draft) compare.base = base; else plain = base; }
  const base = draft ? compare.base : plain; await toMenu(t); await put(key, value); await begin(draft); const first = await everything(), rules = look().rules, screens = { first }; await t.endDay(60000); await t.settle(20); screens.second = await everything();
  const now = { ...screens, rules, base: base.rules, text: [...first, ...screens.second].join(' '), before: [...base.first, ...base.second].join(' ') };
  assert.notDeepEqual([now.first, now.second], [base.first, base.second], `${key} = ${value} changes what stands on the screen within a day`); await toMenu(t); await put(key, usual(key)); return now;
}
const proofs = {
  // ---- The rules of a match
  contestedRules: async () => { const now = await compare('contestedRules', true); assert.ok(now.rules.contest); assert.ok(!now.base.contest); },
  winCondition: async () => { for (const goal of ['netWorth', 'regions', 'challenges']) { const now = await compare('winCondition', goal); assert.equal(now.rules.goal, goal); assert.equal(now.base.goal, 'money'); } },
  totalDays: async () => { const now = await compare('totalDays', 45); assert.equal(now.rules.totalDays, 45); assert.match(now.first[0], /Day 1 ?of 44/); },
  playerActionsPerDay: async () => { const now = await compare('playerActionsPerDay', 5); assert.equal(now.rules.actions[0], 5); assert.match(now.text, /5 actions/); },
  aiActionsPerDay: async () => { const now = await compare('aiActionsPerDay', 6); assert.equal(now.rules.actions[1], 6); assert.equal(now.base.actions[1], 3); },
  allowActionOverride: async () => { const now = await compare('allowActionOverride', false); assert.equal(now.rules.extraAllowed, false); assert.equal(now.base.extraAllowed, true); },
  dynamicWagerEnabled: async () => { const now = await compare('dynamicWagerEnabled', true); assert.equal(now.rules.stakeCap, null); assert.equal(now.base.stakeCap, 500); },
  allowCashOut: async () => {
    const back = async on => { await toMenu(t); await put('allowCashOut', on); await begin(); await t.act(l => l.kernelGame.press({ t: 'stake', region: look().sides[0].region, amount: 300 }, true, 'you'), 20); await agree(t); const text = (await everything()).join(' '); await toMenu(t); await put('allowCashOut', usual('allowCashOut')); return /Give up \w+.*Half of your stake comes back/.test(text); };
    assert.equal(await back(true), !(await back(false)), 'a stake can be taken back only with this rule');
  },
  investmentsEnabled: async () => { const now = await compare('investmentsEnabled', true); assert.ok(now.rules.assets); assert.match(now.text, /Businesses/); assert.doesNotMatch(now.before, /Businesses/); },
  equipmentShopEnabled: async () => { const now = await compare('equipmentShopEnabled', true, { who: 1 }); assert.match(now.text, /Equipment/); assert.doesNotMatch(now.before, /Equipment/); },
  sabotageEnabled: async () => { const now = await compare('sabotageEnabled', true); assert.match(now.text, /Sabotage/); assert.doesNotMatch(now.before, /Sabotage/); },
  doubleOrNothingEnabled: async () => {
    const risk = async on => { await toMenu(t); await put('doubleOrNothingEnabled', on); await begin(); let offered = false; for (let day = 0; day < 3 && !offered; day++) { for (let n = 0; n < 3 && !offered; n++) { const move = t.L().kernelGame.advice(); if (!move) break; await t.act(l => l.kernelGame.press(move, true, 'you'), 20); await agree(t); await click(t, atlas.root().querySelectorAll('[role=tab]')[1], 6); offered = at('[data-move="double"]') !== null; } if (!offered) await t.endDay(60000); } return offered; };
    assert.equal(await risk(true), true); assert.equal(await risk(false), false);
  },
  advancedLoansEnabled: async () => { const now = await compare('advancedLoansEnabled', true); assert.match(now.text, /bank/i); },
  regionalContractsEnabled: async () => { const now = await compare('regionalContractsEnabled', true); assert.match(now.text, /[Cc]ontracts/); assert.doesNotMatch(now.before, /[Cc]ontracts/); },
  negotiationMode: async () => { const now = await compare('negotiationMode', true); assert.equal(now.rules.talks, true); assert.match(now.text, /Deals with the rival/); assert.doesNotMatch(now.before, /Deals with the rival/); },
  'smartSettingsProfile.aiFairness': async () => { const now = await compareHelp(); assert.ok(now, 'whoever is far behind gets better odds'); },
  experienceMode: async () => { const nation = async mode => { await toMenu(t); await put('experienceMode', mode); await begin(); await t.endDay(60000); const { gameState } = t.L(); return Boolean(gameState.nationalSystems) && Boolean(gameState.publicFinance); }; assert.equal(await nation('explorer'), false); assert.equal(await nation('full'), true); },
  // ---- What stands around a match
  rivalryCampaignEnabled: async () => { const row = async () => { await click(t, at('.atlas-setup .atlas-menu'), 10); const there = at('[data-move="menu:campaign"]') !== null; await click(t, [...document.querySelectorAll('.atlas-menu-card > button')].at(-1), 10); return there; }; assert.equal(await row(), false); await put('rivalryCampaignEnabled', true); assert.equal(await row(), true); await put('rivalryCampaignEnabled', false); },
  rivalTurnPace: async () => { const times = {}; for (const pace of ['normal', 'fast', 'instant']) { await toMenu(t); await put('rivalTurnPace', pace); await begin(); const from = Date.now(); await t.endDay(60000); times[pace] = Date.now() - from; } assert.ok(times.normal > times.fast * 1.5 && times.fast > times.instant * 1.5, JSON.stringify(times)); await toMenu(t); await put('rivalTurnPace', 'instant'); },
  opponentPersonalityEnabled: async () => { assert.ok(await says('opponentPersonalityEnabled')); },
  adaptiveAiTauntsEnabled: async () => { assert.ok(await says('adaptiveAiTauntsEnabled')); },
  moveCheck: async () => { // a trip to Tasmania that leaves nothing in hand
    const asks = async care => {
      await toMenu(t); await put('moveCheck', care); await begin(); await t.act(l => l.dispatchPlayer({ type: 'MERGE_STATE', payload: { money: 900, inventory: [] } }), 30); await click(t, at('[data-place="TAS"]'), 30); await click(t, at('.atlas-body [data-move^="travel:"]'), 40);
      const question = at('[data-testid="atlas-question"]') !== null; assert.equal(t.L().playerRef.current.currentRegion === 'TAS', !question); if (question) await click(t, at('[data-testid="atlas-question"] header button'), 40); return question;
    };
    assert.equal(await asks('off'), false); assert.equal(await asks('quiet'), true); await toMenu(t); await put('moveCheck', usual('moveCheck'));
  },
  // ---- Display
  'accessibilitySettings.textScaleMultiplier': async () => { await put('accessibilitySettings.textScaleMultiplier', 1.3); assert.match(at('.atlas-frame, .atlas-setup').closest('[style*="1.3"]')?.getAttribute('style') ?? at('[data-v101-text-scale]')?.getAttribute('data-v101-text-scale') ?? '', /1\.3/); await put('accessibilitySettings.textScaleMultiplier', 1); },
  reducedMotion: async () => { const calm = () => at('.atlas-setup')?.closest('.atlas-frame')?.dataset.calm === 'true' || at('.atlas-frame[data-calm="true"]') !== null; await put('reducedMotion', 'on'); assert.equal(calm(), true); await put('reducedMotion', 'off'); assert.equal(calm(), false); await put('reducedMotion', 'system'); },
  aiCommunicationProactiveEnabled: async () => { // the warning of a morning goes with it, and comes back
    await toMenu(t); await put('contestedRules', true); await put('moveCheck', 'off'); await begin({ who: 2, deal: '7303' }); const hint = () => at('.atlas-hint') !== null;
    for (let day = 1; day <= 15 && !hint() && !t.over(); day++) { for (let n = 0; n < 6; n++) { const move = t.L().kernelGame.advice(); if (!move || move.t === 'extra') break; await t.act(l => l.kernelGame.press(move, true, 'you'), 10); await agree(t); } await t.endDay(60000); }
    assert.ok(hint(), 'a morning with a hint'); await put('aiCommunicationProactiveEnabled', false); assert.equal(hint(), false); await put('aiCommunicationProactiveEnabled', true); assert.equal(hint(), true); await toMenu(t); for (const key of ['contestedRules', 'moveCheck']) await put(key, usual(key));
  },
  'accessibilitySettings.highContrastFocusRings': async () => { await put('accessibilitySettings.highContrastFocusRings', true); assert.equal(at('[data-v94]').dataset.focus, 'strong'); await put('accessibilitySettings.highContrastFocusRings', false); assert.equal(at('[data-v94]').dataset.focus, 'normal'); },
  atlasPlayScreen: async () => { await t.act(l => l.navigateToSettings('home', undefined, { fieldKey: 'atlasPlayScreen' })); await t.waitFor(() => win() !== null, 2000); await click(t, at('[data-setting="atlasPlayScreen"] input', win()), 30); assert.equal(at('.atlas-setup'), null); assert.match(tidy(document.body.textContent), /Enter your adventurer name|Your Name/); await t.act(l => l.updateUiState({ showSettings: false })); await click(t, at('[data-testid="to-the-map"]'), 30); assert.ok(at('.atlas-setup')); },
  theme: async () => { for (const theme of ['light', 'retro', 'dark']) { await put('theme', theme); assert.equal(t.L().uiState.theme, theme); } },
  // ---- Sound
  soundEnabled: async () => { assert.equal(await noise(false, 0.5), 0); assert.ok(await noise(true, 0.5) > 0); },
  soundVolume: async () => { const quiet = await noise(true, 0.1), loud = await noise(true, 1); assert.ok(loud > quiet * 2, `${quiet} and ${loud}`); await put('soundEnabled', usual('soundEnabled')); },
  // ---- Saves
  matchRecoveryEnabled: async () => { const copy = () => ['a', 'b'].map(slot => localStorage.getItem(`aussie-adventure.v99.recovery.${slot}`) ?? '').join(''), after = async on => { await toMenu(t); await put('matchRecoveryEnabled', on); const was = copy(); await begin(); await t.endDay(60000); await t.settle(2500); return copy() !== was; }; assert.equal(await after(false), false); assert.equal(await after(true), true); },
  warnBeforeUnloadEnabled: async () => { const asks = async on => { await toMenu(t); await put('warnBeforeUnloadEnabled', on); await begin(); await t.endDay(60000); const event = new window.Event('beforeunload', { cancelable: true }); window.dispatchEvent(event); return event.defaultPrevented; }; const autosave = kept('matchRecoveryEnabled'); await toMenu(t); await put('matchRecoveryEnabled', false); assert.equal(await asks(true), true); assert.equal(await asks(false), false); await toMenu(t); await put('warnBeforeUnloadEnabled', usual('warnBeforeUnloadEnabled')); await put('matchRecoveryEnabled', autosave); },
  matchJournalEnabled: async () => { const row = async () => { await click(t, at('.atlas-setup .atlas-menu'), 10); const there = at('[data-move="menu:past"]') !== null; await click(t, [...document.querySelectorAll('.atlas-menu-card > button')].at(-1), 10); return there; }; assert.equal(await row(), false); await put('matchJournalEnabled', true); assert.equal(await row(), true); },
  dailyFixedRulesEnabled: async () => { const day = async () => { await t.act(l => l.updateUiState({ startWindow: 'past' }), 20); const text = tidy(at('[data-testid="atlas-past-matches"]').textContent); await click(t, at('[data-testid="atlas-past-matches"] [aria-label^="Close"]'), 10); return text; }; const own = await day(); await put('dailyFixedRulesEnabled', true); const set = await day(); assert.notEqual(own, set); assert.match(set, /Your own rules come back afterwards/); assert.doesNotMatch(own, /Your own rules/); await put('dailyFixedRulesEnabled', false); await put('matchJournalEnabled', false); }
};
/** The older help for whoever is behind: with it, a player who has almost nothing gets better odds than the same player without. */
async function compareHelp() { const odds = async on => { await toMenu(t); await put('smartSettingsProfile.aiFairness', on); await begin(); const s = look(); return { on: s.rules.handicap, chance: g.kernelChance({ ...s, sides: [{ ...s.sides[0], cash: 100 }, { ...s.sides[1], cash: 5000 }] }, 0, 1) }; }; const with_ = await odds(true), without = await odds(false); return with_.on && !without.on && with_.chance > without.chance; }
/** Whether the rival says something in a Classic match, in the Adviser tab, within two weeks; without the setting it is silent. */
async function says(key) {
  const lines = async on => { await toMenu(t); await put(key, on); await begin({ deal: '91' }); let n = 0; for (let day = 0; day < 14 && !t.over(); day++) { await t.endDay(60000); await click(t, atlas.root().querySelectorAll('[role=tab]')[1], 4); const quote = atlas.text('.atlas-quote'); if (quote !== '') { n++; assert.match(quote, /^(Tourist|Businessman|Explorer|Scientist): “.+”$/); } } return n; };
  const talk = await lines(true), silence = await lines(false); assert.equal(silence, 0); return talk >= 2;
}
/** How loud the first day is. */
async function noise(on, volume) { await toMenu(t); await put('soundEnabled', on); if (on) await put('soundVolume', volume); await begin(); await t.act(() => { window.dispatchEvent(new window.Event('pointerdown')); }); heard.length = 0; for (let n = 0; n < 2; n++) { const move = t.L().kernelGame.advice(); if (move) await t.act(l => l.kernelGame.press(move, true, 'you'), 30); await agree(t); } await t.endDay(60000); return heard.reduce((sum, node) => sum + Math.max(node.to?.gain?.peak ?? 0, node.to?.gain?.value ?? 0) * (node.to?.to?.gain?.value ?? 1), 0); }

test('every setting of the list has a proof', async () => { await toMenu(t); await put('rivalTurnPace', 'instant'); assert.deepEqual(Object.keys(proofs).sort(), g.PLAYER_SETTINGS.map(one => one.key).sort()); });
const only = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
for (const [key, proof] of Object.entries(proofs)) if (!only || only.test(key)) test(`${g.playerSetting(key).group}: ${g.playerSetting(key).label}`, async () => { await toMenu(t); await proof(); assert.deepEqual(t.errors, []); });
