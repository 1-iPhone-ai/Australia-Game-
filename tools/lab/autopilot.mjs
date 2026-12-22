// The autopilot against the same choices made by hand (V12.0 plan, P3).
//
//   node tools/lab/autopilot.mjs [--seeds 60] [--from 1] [--who 0,1,2,3] [--difficulty medium] [--jobs 3] [--verbose] [--out file]
//
// --out keeps one line per pair of matches as soon as it is played. The same command again plays only what is missing in it.
//
// Every match is played twice in the mounted game with the same seed. First the Co-Pilot plays it in Autonomous. Then the
// moves it made are read from the match journal and pressed one by one with the player's own buttons, and the days are
// ended by hand. The table compares wins and cash; the tool also says on which day a pair of matches first differed.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const self = fileURLToPath(import.meta.url), WHO = ['Tourist', 'Businessman', 'Explorer', 'Scientist'];
const args = process.argv.slice(2), option = (name, other) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : other; };

/** Plays one match and reads it after every night. `moves` = the choices of another match, by day; without them the Co-Pilot chooses. */
async function play(t, { who, seed, difficulty }, moves) {
  const { chooseControl } = await import('../../tests/live/control.mjs'), g = t.g, l = () => t.L();
  await t.act(x => x.handleReturnToMenu()); await t.waitFor(() => l().gameState.gameMode === 'menu', 2000);
  await t.act(x => x.updateUiState({ selectedCharacter: who }));
  await t.start({ seed, difficulty, experience: 'explorer', settings: { atlasPlayScreen: false } });
  const days = {}, stop = l().kernelGame.watch(news => { if (news.kind === 'night') days[news.after.day] = news.after.sides.map(side => side.cash); });
  let refused = 0;
  if (!moves) {
    await chooseControl(t, 'Autonomous');
    await t.press(/Start Co-Pilot/);
    await t.act(x => x.setGameSettings(now => ({ ...now, atlasPlayScreen: true }))); // the smaller screen draws faster; it plays no part in the match
    if (!await t.waitFor(() => t.over(), 240000)) throw new Error(`the Co-Pilot is stuck on day ${l().gameState.day}`);
  } else {
    await t.act(x => x.setGameSettings(now => ({ ...now, atlasPlayScreen: true })));
    while (!t.over()) {
      for (const move of moves[l().gameState.day] ?? []) {
        const before = l().kernelGame.journal()?.entries.length ?? 0;
        await t.act(x => { x.kernelGame.press(move); });
        for (let k = 0; k < 3 && l().confirmationDialog?.isOpen; k++) await t.act(x => x.handleConfirm());
        if ((l().kernelGame.journal()?.entries.length ?? 0) === before) refused++;
      }
      if (!await t.endDay(60000)) throw new Error(`stuck on day ${l().gameState.day}`);
    }
  }
  stop();
  const journal = l().gameStateLiveRef.current.journal, chosen = {};
  g.kernelReplay(journal, step => { if (step.entry[0] === 'm' && step.entry[2] === 0 && step.outcome?.ok) (chosen[step.state.day] ??= []).push(step.entry[3]); }, new g.GameplayRngRegistry(journal.seed));
  const s = l().kernelGame.look();
  return { days, chosen, refused, won: s.over?.winner === 0, cash: s.sides.map(side => side.cash), day: s.day, reason: s.over?.reason, moves: Object.values(chosen).reduce((sum, list) => sum + list.length, 0) };
}

async function worker(jobs) {
  const { boot } = await import('../live/boot.mjs'), t = await boot({ clock: 'virtual' });
  for (const job of jobs) {
    const auto = await play(t, job), hand = await play(t, job, auto.chosen);
    const first = Object.keys(auto.days).map(Number).find(day => auto.days[day].join() !== (hand.days[day] ?? []).join()) ?? null;
    fs.writeSync(1, `${JSON.stringify({ ...job, auto: { won: auto.won, cash: auto.cash, day: auto.day, reason: auto.reason, moves: auto.moves }, hand: { won: hand.won, cash: hand.cash, day: hand.day, moves: hand.moves, refused: hand.refused }, first, errors: t.errors.splice(0), at: Math.round(process.uptime()) })}\n`);
  }
  process.exit(0);
}

const median = list => { const x = [...list].sort((a, b) => a - b); return x.length ? x[Math.floor(x.length / 2)] : 0; };
const share = (list, test) => `${list.filter(test).length} of ${list.length} (${Math.round(100 * list.filter(test).length / Math.max(1, list.length))}%)`;

if (args[0] === '--worker') await worker(JSON.parse(args[1]));
else if (path.resolve(process.argv[1] ?? '') === self) {
  const seeds = Number(option('seeds', 60)), from = Number(option('from', 1)), difficulty = option('difficulty', 'medium'), jobs = Number(option('jobs', Math.max(1, Math.min(3, os.cpus().length - 1))));
  const list = option('who', '0,1,2,3').split(',').map(Number).flatMap(who => Array.from({ length: seeds }, (_, i) => ({ who, seed: 7000 + 1000 * who + from + i, difficulty })));
  const out = option('out'), wanted = new Set(list.map(x => `${x.who} ${x.seed} ${x.difficulty}`)), nameOf = x => `${x.who} ${x.seed} ${x.difficulty}`;
  const done = out && fs.existsSync(out) ? fs.readFileSync(out, 'utf8').split('\n').filter(line => line.startsWith('{')).map(line => JSON.parse(line)).filter(x => wanted.has(nameOf(x))) : [], played = new Set(done.map(nameOf));
  const { liveBundle } = await import('../live/bundle.mjs'); await liveBundle({});
  // A page keeps some memory of every match, so a process plays four pairs and makes room for the next.
  const started = Date.now(), open = list.filter(x => !played.has(nameOf(x))), parts = []; while (open.length) parts.push(open.splice(0, 4));
  const run = part => new Promise(resolve => {
    const child = spawn(process.execPath, [self, '--worker', JSON.stringify(part)], { stdio: ['ignore', 'pipe', 'pipe'] }); let text = '', err = '';
    child.stdout.on('data', data => {
      text += data; const lines = text.split('\n'); text = lines.pop();
      for (const line of lines) if (line.startsWith('{')) { done.push(JSON.parse(line)); if (out) fs.appendFileSync(out, `${line}\n`); if (args.includes('--verbose')) console.log(line); }
    });
    child.stderr.on('data', data => { err = (err + data).slice(-2000); });
    child.on('close', code => { if (code) console.log(`a worker stopped: ${err.trim().split('\n').slice(0, 5).join(' / ')}`); resolve(); });
  });
  await Promise.all(Array.from({ length: jobs }, async () => { while (parts.length) await run(parts.shift()); }));
  for (const who of new Set(list.map(x => x.who))) {
    const rows = done.filter(r => r.who === who), points = 100 * (rows.filter(r => r.auto.won).length - rows.filter(r => r.hand.won).length) / Math.max(1, rows.length);
    console.log(`${WHO[who].padEnd(12)} ${difficulty}: autopilot wins ${share(rows, r => r.auto.won)}, median $${median(rows.map(r => r.auto.cash[0]))}; by hand ${share(rows, r => r.hand.won)}, median $${median(rows.map(r => r.hand.cash[0]))}; difference ${points.toFixed(1)} points; identical on every day ${share(rows, r => r.first === null)}; moves ${rows.reduce((sum, r) => sum + r.auto.moves, 0)}, refused by hand ${rows.reduce((sum, r) => sum + r.hand.refused, 0)}`);
  }
  const wrong = done.filter(r => r.errors.length || r.first !== null || r.hand.refused);
  for (const r of wrong.slice(0, 10)) console.log(`  ${WHO[r.who]} seed ${r.seed}: first difference on day ${r.first}, refused ${r.hand.refused}, errors ${r.errors.slice(0, 1).join('').slice(0, 200)}`);
  console.log(`${done.length} of ${list.length} pairs of matches in ${Math.round((Date.now() - started) / 1000)} s, ${wrong.length} not identical`);
  process.exit(done.length === list.length ? 0 : 1);
}
