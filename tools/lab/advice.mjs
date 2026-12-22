// Whole matches in the mounted game against the live rival, move by move with the player's own buttons. It answers two questions: does
// the advice win the match that is played, and (with --out) what did every match look like, so that a forecast can be judged on it later.
//   node tools/lab/advice.mjs [--goal money,netWorth,regions,challenges] [--player adviser,card,fast,step,casual] [--difficulty easy,medium,hard,expert]
//     [--who 0,1,2,3] [--seeds 8] [--from 1] [--jobs 3] [--out matches.jsonl] [--verbose]
// --player: adviser = the Atlas's advice, card = the recommended action of the old play page, the others are the players of match.mjs.
// --out keeps one line per match with its journal as soon as it is played; the same command again plays only what is missing in it.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chooser, flag, mean, median, option, PEOPLE, share } from './match.mjs';

const several = (name, usual) => option(name, usual).split(',');
const nameOf = x => [x.player, x.goal, x.difficulty, x.who, x.seed].join(' ');

/** The old card's move: its main button, pressed as the player presses it. False = the card says that the turn is over. */
async function pressCard(t) {
  const l = () => t.L(), card = l().v9Cohesion?.recommended, candidate = (l().v9ActionSetView?.ranked ?? []).find(c => c.id === card?.candidateId);
  if (!card || !candidate || candidate.execution?.kind === 'end_turn') return false;
  await t.act(x => x.handleV9Button({ kind: 'do', candidateId: card.candidateId, label: card.label }), 5);
  return true;
}

async function follow(t, { who, seed, goal, difficulty, player }) {
  const g = t.g, l = () => t.L(), choose = player === 'card' ? null : chooser(g, player, { seed });
  await t.act(x => x.handleReturnToMenu()); await t.waitFor(() => l().gameState.gameMode === 'menu', 2000);
  await t.act(x => x.updateUiState({ selectedCharacter: who }));
  await t.start({ seed, difficulty, experience: 'explorer', settings: { atlasPlayScreen: player !== 'card', winCondition: goal } });
  const kinds = {}, length = () => l().kernelGame.journal()?.entries.length ?? 0, spare = l().kernelGame.secondChance;
  let refused = 0;
  while (!t.over()) {
    for (let n = 0; n < 40 && !t.over(); n++) {
      const before = length(); let move = null;
      if (player === 'card') { if (!await pressCard(t)) break; }
      else {
        const s = l().kernelGame.look(), again = player === 'adviser' ? null : spare.call(l().kernelGame); // the other players use the second chance whenever it is there
        move = again ? { t: 'challenge', site: s.rules.tables.siteOf[again.name], stake: Math.min(again.stake, Math.floor(s.sides[0].cash)), retry: true } : null;
        if (!move || g.kernelRefusal(s, 0, move) !== null) move = choose(s, 0);
        if (!move) break;
        await t.act(x => { x.kernelGame.press(move); });
      }
      for (let k = 0; k < 3 && l().confirmationDialog?.isOpen; k++) await t.act(x => x.handleConfirm());
      if (length() === before) { refused++; break; }
      const made = move ?? l().kernelGame.journal().entries.at(-1)[3]; kinds[made?.t] = (kinds[made?.t] ?? 0) + 1;
    }
    if (!t.over() && !await t.endDay(60000)) throw new Error(`stuck on day ${l().gameState.day}`);
  }
  const s = l().kernelGame.look();
  return { player, goal, difficulty, who, foe: PEOPLE.indexOf(s.sides[1].who.name), seed, won: s.over?.winner === 0 ? 1 : 0, value: [0, 1].map(seat => g.kernelGoalValue(s, seat, goal)), cash: s.sides.map(side => side.cash), day: s.day, reason: s.over?.reason, kinds, refused, errors: t.errors.length, journal: l().kernelGame.journal() };
}

if (option('worker')) {
  const { boot } = await import('../live/boot.mjs'), t = await boot({ clock: 'virtual' });
  for (const job of JSON.parse(option('worker'))) fs.writeSync(1, `${JSON.stringify(await follow(t, job))}\n`);
  process.exit(0);
}

const seeds = Number(option('seeds', '8')), from = Number(option('from', '1')), out = option('out'), list = [];
for (const player of several('player', 'adviser')) for (const goal of several('goal', 'money')) for (const difficulty of several('difficulty', 'medium')) for (const who of several('who', '0,1,2,3').map(Number))
  for (let i = 0; i < seeds; i++) list.push({ player, goal, difficulty, who, seed: 30000 + 1000 * who + from + i });
const wanted = new Set(list.map(nameOf)), rows = out && fs.existsSync(out) ? fs.readFileSync(out, 'utf8').split('\n').filter(line => line.startsWith('{')).map(line => JSON.parse(line)).filter(x => wanted.has(nameOf(x))) : [];
const played = new Set(rows.map(nameOf)), open = list.filter(x => !played.has(nameOf(x))), parts = [], started = Date.now();
while (open.length) parts.push(open.splice(0, 12)); // a page keeps some memory of every match, so a process makes room after twelve
const { liveBundle } = await import('../live/bundle.mjs'); await liveBundle({});
const run = part => new Promise(resolve => {
  const child = spawn(process.execPath, [fileURLToPath(import.meta.url), '--worker', JSON.stringify(part)], { stdio: ['ignore', 'pipe', 'pipe'] }); let text = '', err = '';
  child.stdout.on('data', data => {
    text += data; const lines = text.split('\n'); text = lines.pop();
    for (const line of lines) if (line.startsWith('{')) { const row = JSON.parse(line); rows.push(row); if (out) fs.appendFileSync(out, `${line}\n`); if (flag('verbose')) console.log(JSON.stringify({ ...row, journal: undefined })); }
  });
  child.stderr.on('data', data => { err = (err + data).slice(-2000); });
  child.on('close', code => { if (code) console.log(`a worker stopped: ${err.trim().split('\n').slice(0, 5).join(' / ')}`); resolve(); });
});
await Promise.all(Array.from({ length: Number(option('jobs', '3')) }, async () => { while (parts.length) await run(parts.shift()); }));

for (const player of new Set(rows.map(r => r.player))) for (const goal of new Set(rows.map(r => r.goal))) for (const difficulty of new Set(rows.map(r => r.difficulty))) {
  const here = rows.filter(r => r.player === player && r.goal === goal && r.difficulty === difficulty); if (here.length === 0) continue;
  console.log(`${player}, goal ${goal}, rival ${difficulty}: ${here.length} matches`);
  for (const who of [...new Set(here.map(r => r.who))].sort()) {
    const mine = here.filter(r => r.who === who), of = k => Math.round(median(mine.map(r => r.value[k])));
    console.log(`  ${PEOPLE[who].padEnd(12)} wins ${share(mine.map(r => r.won))}   ${of(0)} : ${of(1)} (median)   last day ${Math.round(mean(mine.map(r => r.day)))}   refused ${mean(mine.map(r => r.refused)).toFixed(2)}   errors ${mean(mine.map(r => r.errors))}`);
  }
  const kinds = {}; for (const r of here) for (const k in r.kinds) kinds[k] = (kinds[k] ?? 0) + r.kinds[k] / here.length;
  console.log('  moves per match:', Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(', '));
}
console.log(`${rows.length} of ${list.length} matches, ${Math.round((Date.now() - started) / 1000)} s`);
process.exit(rows.length === list.length ? 0 : 1);
