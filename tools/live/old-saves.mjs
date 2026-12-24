// Older saves: every version since V11.0 saves a match in the middle, and this version has to finish it by the rules it
// was started with. The save file goes in through the file window, like a player's own.
//
//   node tools/live/old-saves.mjs                      load the stored saves here, play on, compare every day with the old version
//   node tools/live/old-saves.mjs --record             make the saves again and store what the old versions do with them
// Options: --only name,name  --jobs 3  --file "<game .tsx>"  --verbose
//
// tests/saves/<name>.json.gz holds the save file and the days that the version which made it plays from there. The same
// inputs are used here, so cash, places, levels, bags, weather, prices, events and dice have to agree on every day.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { ROOT, currentGameFile } from '../current-file.mjs';
import { fingerprint, playDay } from './golden.mjs';

const self = fileURLToPath(import.meta.url), args = process.argv.slice(2), STORE = path.join(ROOT, 'tests', 'saves');
const opt = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 && args[i + 1] ? args[i + 1] : d; };

/** What is saved: the version, the match (`who` = the character, 0 to 3), the day of the save and how many days follow. */
export const SAVES = {
  'v110-explorer': { by: 'V11.0', experience: 'explorer', seed: 4242, day: 7, days: 23 },
  'v110-full': { by: 'V11.0', experience: 'full', difficulty: 'hard', seed: 902, day: 9, days: 8 },
  'v110-team': { by: 'V11.0', mode: 'team_human_ai_vs_ai_ai', experience: 'explorer', seed: 6103, day: 4, days: 4 },
  'v110-tour': { by: 'V11.0', mode: 'grand_tour', experience: 'explorer', seed: 6104, day: 5, days: 7 },
  'v110-classic': { by: 'V11.0', experience: 'nation', seed: 6105, settings: { classicRulesV100: true }, day: 6, days: 8 },
  'v110-commodity': { by: 'V11.0', scenario: 'v93_commodity_boom', experience: 'nation', day: 6, days: 8 },
  'v111-explorer': { by: 'V11.1', experience: 'explorer', difficulty: 'easy', seed: 6106, day: 5, days: 25 },
  'v112-nation': { by: 'V11.2', experience: 'nation', seed: 6107, day: 8, days: 10 },
  'v113-full': { by: 'V11.3', who: 2, experience: 'full', seed: 6118, day: 9, days: 8 },
  'v114-points': { by: 'V11.4', experience: 'explorer', difficulty: 'easy', seed: 6119, settings: { winCondition: 'challenges' }, day: 6, days: 24 },
  'v115-nation': { by: 'V11.5', who: 1, experience: 'nation', difficulty: 'easy', seed: 6140, day: 8, days: 10 },
  'v115-contested': { by: 'V11.5', experience: 'explorer', difficulty: 'hard', seed: 6111, settings: { contestedRules: true }, play: 'map', day: 9, days: 21 },
};

const readStore = name => JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(STORE, `${name}.json.gz`))).toString('utf8'));
const core = t => { const { day, core: c } = fingerprint(t); return { day, ...c }; };

/** The button that loads the save in the preview: the older window's, or the one of the start and play page with the map (V12.0). */
const loadButton = () => document.querySelector('[data-testid="v99-load-confirm"], [data-testid="atlas-save-file"] [data-move=load]');
/** Puts a save file into the game the way a player does: the hidden file input, then the preview's button. */
export async function loadFile(t, text, name = 'save.json') {
  const input = [...document.querySelectorAll('input[type=file]')].find(x => /application\/json,\s*\.json/.test(x.accept) && x.className.includes('hidden'));
  if (!input) throw new Error('the file input for saves is gone');
  Object.defineProperty(input, 'files', { configurable: true, value: [{ name, text: async () => text }] });
  await t.act(() => { input.dispatchEvent(new window.Event('change', { bubbles: true })); }, 40);
  if (!await t.waitFor(loadButton, 30000)) throw new Error(`no preview of the save: ${t.messages.at(-1)?.text ?? ''}`);
  await t.act(() => { loadButton().click(); }, 60);
  if (!await t.waitFor(() => t.L().gameState.gameMode === 'game' && !loadButton(), 30000)) throw new Error('the save was not loaded');
  await t.settle(60);
}

async function playOn(t, spec, days) {
  const out = [core(t)], last = t.L().gameState.day + days;
  while (!t.over() && t.L().gameState.day < last) { await playDay(t, { play: 'mixed', ...spec }); if (!await t.endDay(60000)) throw new Error(`stuck on day ${t.L().gameState.day}`); out.push(core(t)); }
  return out;
}

async function worker(what, name, file, out) {
  const { boot } = await import('./boot.mjs'), spec = SAVES[name], t = await boot({ file, clock: 'virtual' });
  let result;
  if (what === 'make') {
    if (spec.who) await t.act(l => l.updateUiState({ selectedCharacter: spec.who }));
    await t.start({ mode: spec.mode, difficulty: spec.difficulty, seed: spec.seed, experience: spec.experience, settings: spec.settings, scenario: spec.scenario });
    await playOn(t, spec, spec.day - 1);
    result = { by: spec.by, save: JSON.stringify(t.L().buildSaveData('An older match')) };
  } else {
    const { save } = what === 'here' ? readStore(name) : JSON.parse(fs.readFileSync(out, 'utf8'));
    await loadFile(t, save);
    const days = await playOn(t, spec, spec.days), gs = t.L().gameState;
    result = { by: spec.by, ...(what === 'here' ? {} : { save }), days, end: gs.gameMode, rules: gs.rulesVersion ?? null, journal: Boolean(gs.journal) };
  }
  fs.writeFileSync(out, JSON.stringify({ ...result, errors: t.errors, ms: Math.round(process.uptime() * 1000) }));
  process.exit(0);
}

const run = (what, name, file, out) => new Promise(resolve => {
  const child = spawn(process.execPath, [self, '--save-worker', what, name, file, out], { stdio: ['ignore', 'ignore', 'pipe'] }); let err = '';
  child.stderr.on('data', data => { err = (err + data).slice(-3000); });
  child.on('close', code => resolve(code === 0 ? '' : err.trim().split('\n').slice(0, 6).join(' / ') || 'no result'));
});

/** Loads the stored saves in `file` and returns, per save, what is not as the old version had it. */
export async function checkSaves(file = currentGameFile(), names = Object.keys(SAVES), jobs = Math.min(3, os.cpus().length)) {
  const { liveBundle } = await import('./bundle.mjs'); await liveBundle({ file });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aussie-saves-')), queue = [...names], done = {};
  await Promise.all(Array.from({ length: jobs }, async () => {
    while (queue.length) {
      const name = queue.shift(), out = path.join(tmp, `${name}.json`), failed = await run('here', name, file, out), want = readStore(name);
      if (failed) { done[name] = { wrong: [`could not be played: ${failed}`], days: 0 }; continue; }
      const got = JSON.parse(fs.readFileSync(out, 'utf8')), wrong = got.errors.slice(0, 2).map(e => `error: ${String(e).slice(0, 200)}`);
      const at = want.days.findIndex((day, i) => JSON.stringify(day) !== JSON.stringify(got.days[i]));
      if (at >= 0) wrong.push(`day ${want.days[at].day}: ${Object.keys(want.days[at]).filter(k => JSON.stringify(want.days[at][k]) !== JSON.stringify(got.days[at]?.[k])).map(k => `${k} ${JSON.stringify(got.days[at]?.[k])} instead of ${JSON.stringify(want.days[at][k])}`).join('; ')}`);
      if (got.days.length !== want.days.length) wrong.push(`${got.days.length} days instead of ${want.days.length}`);
      for (const k of ['end', 'rules']) if (got[k] !== want[k]) wrong.push(`${k} ${got[k]} instead of ${want[k]}`);
      if (got.journal !== (want.journal ?? false)) wrong.push(got.journal ? 'an older match must not be moved to the shared rulebook' : 'the match has lost its journal');
      done[name] = { by: want.by, wrong, days: got.days.length, rules: got.rules, ms: got.ms };
    }
  }));
  return done;
}

if (args[0] === '--save-worker') await worker(args[1], args[2], args[3], args[4]); // a name of its own: golden.mjs, imported above, has a --worker too
else if (process.argv[1] && path.resolve(process.argv[1]) === self) {
  const names = opt('only', '') ? opt('only').split(',') : Object.keys(SAVES), jobs = Number(opt('jobs', Math.min(3, os.cpus().length))), t0 = Date.now(); let bad = 0;
  if (args.includes('--record')) {
    const { liveBundle } = await import('./bundle.mjs'), fileOf = name => path.join(ROOT, `(${SAVES[name].by}) australia-game-with-ai.tsx`), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aussie-saves-')), queue = [...names];
    for (const file of new Set(names.map(fileOf))) await liveBundle({ file });
    fs.mkdirSync(STORE, { recursive: true });
    await Promise.all(Array.from({ length: jobs }, async () => {
      while (queue.length) {
        const name = queue.shift(), out = path.join(tmp, `${name}.json`), failed = await run('make', name, fileOf(name), out) || await run('there', name, fileOf(name), out);
        if (failed) { bad++; console.log(`${name}: ${failed}`); continue; }
        const { by, save, days, end, rules, journal, errors } = JSON.parse(fs.readFileSync(out, 'utf8')), packed = zlib.gzipSync(JSON.stringify({ by, save, days, end, rules, journal }), { level: 9 });
        fs.writeFileSync(path.join(STORE, `${name}.json.gz`), packed);
        console.log(`${name}: ${by}, rules ${rules}, saved on day ${days[0].day}, ${days.length - 1} more days, ${end}, ${errors.length} errors, ${Math.round(packed.length / 1024)} KB`);
      }
    }));
  } else {
    const done = await checkSaves(path.resolve(opt('file', currentGameFile())), names, jobs);
    for (const [name, r] of Object.entries(done)) { if (r.wrong.length) { bad++; console.log(`${name}: ${r.wrong.join(' | ')}`); } else if (args.includes('--verbose')) console.log(`${name}: ${r.by}, rules ${r.rules}, ${r.days} days the same, ${(r.ms / 1000).toFixed(1)} s`); }
    console.log(`${names.length - bad} of ${names.length} older saves play on exactly as in their own version, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  process.exit(bad ? 1 : 0);
}
