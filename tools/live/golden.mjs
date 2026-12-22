// Golden matches: whole matches played through the real component, with a fingerprint of every day.
//   node tools/live/golden.mjs --record                       play every match and store tests/golden/golden.json
//   node tools/live/golden.mjs                                play again and compare with the stored fingerprints
//   node tools/live/golden.mjs --against "<other game .tsx>"  play both files now and name every state key and day that differs
// Options: --only name,name  --jobs 4  --file "<game .tsx>"  --verbose
// A day's fingerprint has a readable core (cash, places, levels, weather, prices, dice drawn) and one hash per top-level state key,
// so a difference can be traced to the system that caused it. Clock times are left out, and the rules stamp is reported apart; nothing else is left out. The matches run on the
// harness's virtual clock (clock.mjs), so a busy computer cannot change the order in which the actors' pauses end.
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, currentGameFile } from '../current-file.mjs';

const self = fileURLToPath(import.meta.url), args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
export const STORE = path.join(ROOT, 'tests', 'golden', 'golden.json');

/** The matches. `play` is the human's policy: "idle" ends every day at once; "mixed" uses many of the player's own actions. */
export const MATCHES = {
  explorer: { experience: 'explorer', seed: 4242, play: 'mixed' },
  nation: { experience: 'nation', seed: 4242, play: 'mixed' },
  full: { experience: 'full', seed: 4242, play: 'mixed' },
  idle: { experience: 'explorer', seed: 77, play: 'idle' },
  easy: { experience: 'explorer', difficulty: 'easy', seed: 901, play: 'mixed' },
  hard: { experience: 'explorer', difficulty: 'hard', seed: 902, play: 'mixed' },
  networth: { experience: 'nation', seed: 903, settings: { winCondition: 'netWorth' }, play: 'mixed' },
  regions: { experience: 'nation', seed: 904, settings: { winCondition: 'regions' }, play: 'mixed' },
  challenges: { experience: 'explorer', seed: 905, settings: { winCondition: 'challenges' }, play: 'mixed' },
  team: { mode: 'team_human_ai_vs_ai_ai', experience: 'explorer', seed: 906, play: 'mixed', days: 12 },
  spectator: { mode: 'team_ai_vs_ai', experience: 'explorer', seed: 907, play: 'idle', days: 12 },
  commodity: { scenario: 'v93_commodity_boom', experience: 'nation', play: 'mixed' },
  export: { scenario: 'v93_export_economy', experience: 'nation', play: 'mixed' },
  classic: { experience: 'explorer', seed: 908, settings: { classicRulesV100: true }, play: 'mixed' },
};

const CLOCK = /^(timestamp|timestampMs|createdAt|updatedAt|at|lastUpdated|lastUpdatedAt|startedAt|endedAt|capturedAt|generatedAt|completedAt|recordedAt|exportedAt|savedAt|createdAtMs|updatedAtMs|expiresAt|matchStartedAt|time|lastSavedAt|computeMs|lastMs|ms|matchId)$/; // the last five: save clock, three stopwatch readings, and a random label for the memory file
export const hash = v => crypto.createHash('sha1').update(JSON.stringify(v, (k, x) => (CLOCK.test(k) ? undefined : typeof x === 'function' ? undefined : x)) ?? 'undefined').digest('hex').slice(0, 10);

export function fingerprint(t, s = t.L()) {
  const gs = s.gameState, who = a => (a ? [a.money, a.currentRegion, a.level, a.xp, (a.inventory || []).length, hash(a.inventory)] : null);
  const keys = {};
  const inside = (name, set) => Object.entries(set || {}).map(([id, v]) => [`${name}.${id}`, v]);
  for (const [name, obj] of [['match', gs], ['you', s.player], ['rival', s.aiPlayer], ...inside('team', s.teamsById), ...inside('other', s.additionalActors)]) for (const k of Object.keys(obj || {}).sort()) if (!CLOCK.test(k) && k !== 'rulesVersion') keys[`${name}.${k}`] = hash(obj[k]);
  return { day: gs.day, core: { you: who(s.player), rival: who(s.aiPlayer), weather: gs.weather, season: gs.season, prices: hash(gs.resourcePrices), events: hash((gs.activeEvents || []).map(e => e.id ?? e.name)), draws: t.draws() }, keys };
}

/** A human who tries many things. Its choices come from its own small generator, never from the game's dice. */
export async function playDay(t, spec) {
  if (spec.play !== 'mixed') return;
  const { L } = t, day = L().gameState.day;
  let v = (spec.seed || 1) * 7919 + day * 104729; const rnd = () => { v = (v + 0x6D2B79F5) | 0; let x = Math.imul(v ^ (v >>> 15), 1 | v); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const near = ['QLD', 'NSW', 'VIC', 'SA', 'NT', 'WA', 'TAS', 'ACT'];
  const odds = c => Number(L().calculateSuccessChance(c)) || 0, edge = c => odds(c) * (Number(c.rewardMultiplier ?? c.reward ?? 1.5)) - (1 - odds(c)), free = (p, r) => t.challenges(r).filter(c => !(p.completedThisSeason || []).includes(c.name) && !(p.challengesCompleted || []).includes(c.name));
  for (let step = 0; step < 7 && !t.over() && t.myTurn(); step++) {
    const p = L().player, roll = rnd(), bag = p.inventory || [];
    const open = free(p).map(c => [edge(c), c]).filter(([e]) => e > 0.05).sort((a, b) => b[0] - a[0]);
    if (roll < 0.5 && open.length && p.money > 120) await t.act(l => l.takeChallenge(open[0][1], Math.max(50, Math.min(500, Math.floor(p.money * 0.3 / 10) * 10))));
    else if (roll < 0.62 && bag.length) await t.act(l => l.sellResource(bag[Math.floor(rnd() * bag.length)], undefined, { confirmed: true }));
    else if (roll < 0.78 || !open.length) { const to = near.filter(r => r !== p.currentRegion).map(r => [free(p, r).length * 60 - L().calculateTravelCost(r) * 0.4 + rnd() * 60, r]).sort((a, b) => b[0] - a[0])[0][1]; if (L().calculateTravelCost(to) < p.money * 0.5) await t.act(l => l.travelToRegion(to, { confirmed: true })); }
    else if (roll < 0.84 && p.money > 1500) await t.act(l => l.depositInRegion(p.currentRegion, 200));
    else if (roll < 0.88 && p.money > 1200) await t.act(l => l.buyResourceFromMarket('Gold', 1));
    else if (roll < 0.93) { const r = t.g.CRAFTING_RECIPES.find(x => L().canCraftRecipe?.(x, bag)); if (r) await t.act(l => l.craftItem(r.id)); }
    else if (roll < 0.965 && p.money > 2500) await t.act(l => l.buyInvestment(p.currentRegion));
    else await t.act(l => l.activateSpecialAbility());
  }
}

async function worker(name, file, out) {
  const { boot } = await import('./boot.mjs');
  const spec = MATCHES[name], started = Date.now(), t = await boot({ file, clock: process.env.LIVE_CLOCK || 'virtual' }), days = [], watching = spec.mode === 'team_ai_vs_ai';
  if (watching) { // nobody to press a button: each day is read on the first screen that shows it
    const next = globalThis.__onLive;
    globalThis.__onLive = l => { next(l); const day = l.gameState.day; if (l.gameState.gameMode === 'game' && day > (days.at(-1)?.day || 0) && day <= spec.days) days.push(fingerprint(t, l)); };
  }
  await t.start({ mode: spec.mode, difficulty: spec.difficulty, seed: spec.seed, experience: spec.experience, settings: spec.settings, scenario: spec.scenario });
  if (watching) {
    if (!await t.waitFor(() => days.length >= spec.days || t.over(), 90000)) throw new Error(`stuck on day ${t.L().gameState.day}`);
  } else {
    days.push(fingerprint(t));
    while (!t.over() && t.L().gameState.day < (spec.days || 99)) { await playDay(t, spec); if (!await t.endDay(60000)) throw new Error(`stuck on day ${t.L().gameState.day}`); days.push(fingerprint(t)); }
  }
  fs.writeFileSync(out, JSON.stringify({ name, ms: Math.round(process.uptime() * 1000), errors: t.errors, end: t.L().gameState.gameMode, rules: t.L().gameState.rulesVersion ?? null, messages: hash(t.messages.map(m => m.text)), days }));
  process.exit(0);
}

export async function playAll(file, names, jobs) {
  const { liveBundle } = await import('./bundle.mjs'); await liveBundle({ file });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aussie-golden-')), queue = [...names], done = {};
  const one = name => new Promise(resolve => {
    const out = path.join(tmp, `${name}.json`), child = spawn(process.execPath, [self, '--worker', name, file, out], { stdio: ['ignore', 'ignore', 'pipe'] }); let err = '';
    child.stderr.on('data', d => { err = (err + d).slice(-3000); });
    child.on('close', () => { done[name] = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : { name, failed: err.trim().split('\n').slice(0, 6).join(' / ') || 'no result', days: [] }; resolve(); });
  });
  await Promise.all(Array.from({ length: jobs }, async () => { while (queue.length) await one(queue.shift()); }));
  fs.rmSync(tmp, { recursive: true, force: true });
  return done;
}

/** One stored line per day: the readable core, and one hash over all state keys. One hash per key covers the whole match. */
const compact = r => ({ end: r.end, rules: r.rules, messages: r.messages, days: r.days.map(d => [d.day, d.core.you, d.core.rival, d.core.weather, d.core.prices, d.core.draws, hash(d.keys)]), keys: Object.fromEntries([...new Set(r.days.flatMap(d => Object.keys(d.keys)))].sort().map(k => [k, hash(r.days.map(d => d.keys[k] ?? null))])) });

/** Every state key that differs between two plays of one match, with the first day it differs. */
export function differences(a, b) {
  const out = new Map(), n = Math.max(a.days.length, b.days.length);
  for (let i = 0; i < n; i++) {
    const x = a.days[i], y = b.days[i];
    if (!x || !y) { out.set('length of the match', `day ${(x || y).day}`); break; }
    for (const k of new Set([...Object.keys(x.keys), ...Object.keys(y.keys)])) if (x.keys[k] !== y.keys[k] && !out.has(k)) out.set(k, `day ${x.day}`);
    for (const k of Object.keys(x.core)) if (JSON.stringify(x.core[k]) !== JSON.stringify(y.core[k]) && !out.has(`core.${k}`)) out.set(`core.${k}`, `day ${x.day}`);
  }
  if (a.messages !== b.messages) out.set('messages', 'whole match');
  return out;
}

if (args[0] === '--worker') await worker(args[1], args[2], args[3]);
else if (process.argv[1] && path.resolve(process.argv[1]) === self) {
  const file = path.resolve(opt('file', currentGameFile())), jobs = Number(opt('jobs', Math.min(4, os.cpus().length))), t0 = Date.now();
  const names = opt('only', '') ? opt('only').split(',') : Object.keys(MATCHES), against = opt('against', '');
  const seconds = () => `${((Date.now() - t0) / 1000).toFixed(0)} s`;
  const plays = await playAll(file, names, jobs); let bad = 0;
  for (const n of names) if (plays[n].failed || plays[n].errors?.length) { bad++; console.log(`${n}: ${plays[n].failed ? 'FAILED ' + plays[n].failed : `${plays[n].errors.length} errors, first: ${plays[n].errors[0].slice(0, 300)}`}`); }
  if (args.includes('--verbose')) for (const n of names) console.log(n.padEnd(11), `${plays[n].days.length} days`, `${(plays[n].ms / 1000).toFixed(1)} s`, plays[n].end, 'rules', plays[n].rules, 'final', JSON.stringify(plays[n].days.at(-1)?.core.you?.slice(0, 2)), JSON.stringify(plays[n].days.at(-1)?.core.rival?.slice(0, 2)));
  if (against) {
    const other = await playAll(path.resolve(against), names, jobs), total = new Map();
    for (const n of names) { const d = differences(plays[n], other[n]); for (const [k, v] of d) total.set(k, [...(total.get(k) || []), `${n} ${v}`]); }
    console.log(`${path.basename(file)} against ${path.basename(against)}: ${names.length} matches, ${total.size} differing keys, ${seconds()}`);
    for (const [k, v] of total) console.log(`  ${k}: ${v.join(', ')}`);
    process.exit(bad ? 1 : 0);
  }
  if (args.includes('--record')) {
    fs.mkdirSync(path.dirname(STORE), { recursive: true });
    const old = fs.existsSync(STORE) ? JSON.parse(fs.readFileSync(STORE, 'utf8')) : { matches: {} };
    fs.writeFileSync(STORE, JSON.stringify({ file: path.basename(file), matches: { ...old.matches, ...Object.fromEntries(names.map(n => [n, compact(plays[n])])) } }).replace(/\],\[/g, '],\n['));
    console.log(`recorded ${names.length} matches of ${path.basename(file)} in ${seconds()}`); process.exit(bad ? 1 : 0);
  }
  const stored = JSON.parse(fs.readFileSync(STORE, 'utf8')), stamps = new Set(); let wrong = 0;
  for (const n of names) {
    const want = stored.matches[n], got = compact(plays[n]); if (!want) { console.log(`${n}: nothing stored`); wrong++; continue; }
    if (want.rules !== got.rules) { stamps.add(`${want.rules} -> ${got.rules}`); got.rules = want.rules; } // a new version stamps its new matches; the comparison is about everything else
    if (JSON.stringify(want) === JSON.stringify(got)) continue;
    wrong++; const day = got.days.findIndex((d, i) => JSON.stringify(d) !== JSON.stringify(want.days[i]));
    console.log(`${n}: differs${day >= 0 ? ` from day ${got.days[day][0]}` : ''}; keys: ${[...new Set([...Object.keys(want.keys), ...Object.keys(got.keys)])].filter(k => want.keys[k] !== got.keys[k]).slice(0, 25).join(', ') || 'none'}${want.messages !== got.messages ? '; messages' : ''}`);
  }
  console.log(`${path.basename(file)} against the stored fingerprints of ${stored.file}: ${names.length - wrong} of ${names.length} matches identical${stamps.size ? ` apart from the rules stamp (${[...stamps].join(', ')})` : ''}, ${seconds()}`);
  process.exit(wrong || bad ? 1 : 0);
}
