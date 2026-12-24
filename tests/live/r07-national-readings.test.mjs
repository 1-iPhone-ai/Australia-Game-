// Row 7: Nation mode opened on day 1 with "Fiscal: STRAINED", "Domestic Demand CONTRACTING" and a drought that "requires immediate
// emergency response", because the four dormant crises every match carries were counted as active ones.
//   GAME_FILE="<game .tsx>" node --test tests/live/r07-national-readings.test.mjs
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
process.env.LIVE_EXTRA = 'pf12State sc11State hh13State egState';
const { boot } = await import('../../tools/live/boot.mjs'), { agree } = await import('./atlas.mjs');
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

const t = await boot({ file: process.env.GAME_FILE });
const CRISES = ['Murray-Darling Drought', 'Continental Supply Chain Collapse', 'Cyber-Grid Blackout', 'Housing & Banking Contagion'];
const ALARM = /Fiscal: (STRAINED|CRITICAL)|Prosperity:? (STRESSED|WEAK)|Domestic Demand (CONTRACTING|WEAK)|Employment: (SCARCE|WEAK)|Essential Access: (STRAINED|CRITICAL)|OVERLOADED|\((CRITICAL|STRAINED)\)|requires immediate emergency response/;
const chains = () => t.L().gameState.crisisChainState.activeCrisisChains;
const setChains = patch => t.act(l => l.dispatchGameState({ type: 'SET_CRISIS_CHAIN_STATE', payload: s => ({ ...s, activeCrisisChains: s.activeCrisisChains.map(patch) }) }), 40);
function quiet(where, names = CRISES) {
  const s = t.text();
  for (const name of names) assert.ok(!s.includes(name), `${where}: the screen names "${name}", which is dormant`);
  const word = s.match(ALARM); assert.equal(word && s.slice(Math.max(0, word.index - 60), word.index + 80), null, `${where}: an alarm word with nothing wrong`);
  const { pf12State: pf, sc11State: sc, hh13State: hh } = t.L();
  assert.equal(pf.fiscalPosition.emergencyLoad, 0, `${where}: emergency money`); assert.equal(pf.fundingConflicts.length, 0, `${where}: funding conflicts`);
  assert.equal(sc.implementationLoad.emergencyLoad, 0, `${where}: emergency load`); assert.equal(sc.activeBottlenecks.length, 0, `${where}: bottlenecks`);
  assert.ok(['strong', 'expanding', 'stable', 'moderate'].includes(hh.domesticDemand.level), `${where}: demand is ${hh.domesticDemand.level}`);
}

test('Nation mode, opened with its own buttons, starts calm', async () => {
  await t.act(l => l.handleReturnToMenu());
  await t.press(/Nation/); await t.press(/AI Opponent Mode/); await t.press(/^Medium/); await agree(t); // the first match is autosaved since V12.0: a second one asks before it takes its place
  assert.ok(await t.waitFor(() => t.L().gameState.gameMode === 'game')); await t.settle(60);
  assert.equal(t.L().gameSettings.experienceMode, 'nation'); assert.equal(t.L().gameState.day, 1);
  assert.deepEqual([...new Set(chains().map(c => c.status))], ['inactive'], 'the four chains exist and are dormant');
  quiet('Nation, day 1');
});

test('a first and a later match of one page, Nation and Full, start calm; a match with older rules keeps the numbers its rival plays by', async () => {
  for (const [experience, seed] of [['nation', 4242], ['full', 4243], ['nation', 4244]]) {
    await t.start({ experience, seed }); await t.settle(40); quiet(`${experience}, seed ${seed}`);
    await t.act(l => l.handleReturnToMenu());
  }
  await t.start({ experience: 'nation', seed: 4242, settings: { classicRulesV100: true } }); await t.settle(40);
  const { pf12State: pf, sc11State: sc } = t.L();
  assert.deepEqual([t.g.isV111Match(t.L().gameState), pf.fiscalPosition.emergencyLoad, sc.implementationLoad.emergencyLoad], [false, 44, 76], 'its rival multiplies the worth of a project by these');
  await t.act(l => { l.setGameSettings(x => ({ ...x, classicRulesV100: false })); l.handleReturnToMenu(); });
});

test('a region is told about the resources it has', async () => {
  await t.start({ experience: 'nation', seed: 4242 });
  const wa = t.L().egState.regions.WA.attractiveness.mainConstraints.join(', ');
  assert.ok(!/Mineral & resource base/.test(wa), `Western Australia digs iron ore, gold and gas, yet it reads: ${wa}`);
});

test('a real crisis is reported, once, where it is; a switched-off system is silent', async () => {
  await t.start({ experience: 'nation', seed: 4242, settings: { dynamicCrisisChainsEnabled: true } }); await t.settle(40);
  const before = t.L().pf12State.fiscalPosition.fiscalHeadroom;
  await setChains(c => (c.id === 'crisis_murray_darling_drought' ? { ...c, status: 'active' } : c)); await t.settle(60);
  const { pf12State: pf, sc11State: sc } = t.L(), regions = [...chains().find(c => c.id === 'crisis_murray_darling_drought').affectedRegions].sort();
  assert.ok(pf.fiscalPosition.fiscalHeadroom < before, 'the drought costs money');
  assert.deepEqual(pf.commitments.filter(c => c.category === 'emergency').map(c => [...c.regionIds].sort()), [regions], 'one emergency, in the regions of the drought');
  assert.deepEqual(sc.coordinationPressures.filter(p => p.domain === 'emergency_response').map(p => [...p.regionIds].sort()), [regions]);
  assert.ok(t.text().includes('Murray-Darling Drought'), 'the screen names it');
  await t.act(l => l.setGameSettings(s => ({ ...s, dynamicCrisisChainsEnabled: false })), 60);
  assert.equal(chains().find(c => c.id === 'crisis_murray_darling_drought').status, 'active', 'the chain itself stands still');
  quiet('after switching crises off', []); // the notice about the drought that did happen may stay until it is dismissed
  assert.deepEqual(t.errors, []);
});
