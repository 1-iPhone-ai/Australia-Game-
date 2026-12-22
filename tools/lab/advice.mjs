// Follows the Atlas's adviser, move by move, against the live rival in the mounted game: does its advice win the match that is played?
//   node tools/lab/advice.mjs [--goal money|netWorth|regions|challenges] [--seeds 8] [--from 1] [--who 0,1,2,3] [--difficulty medium] [--jobs 3] [--verbose]
import { inParts, mean, median, option, flag, PEOPLE, share } from './match.mjs';

const goal = option('goal', 'money'), seeds = Number(option('seeds', '8')), from = Number(option('from', '1')), difficulty = option('difficulty', 'medium');
const list = option('who', '0,1,2,3').split(',').map(Number).flatMap(who => Array.from({ length: seeds }, (_, i) => ({ who, seed: 30000 + 1000 * who + from + i })));

async function follow(t, { who, seed }) {
  const g = t.g, l = () => t.L();
  await t.act(x => x.handleReturnToMenu()); await t.waitFor(() => l().gameState.gameMode === 'menu', 2000);
  await t.act(x => x.updateUiState({ selectedCharacter: who }));
  await t.start({ seed, difficulty, experience: 'explorer', settings: { atlasPlayScreen: true, winCondition: goal } });
  const kinds = {}; let refused = 0, slowest = 0;
  while (!t.over()) {
    for (let n = 0; n < 40 && !t.over(); n++) {
      const s = l().kernelGame.look(), t0 = process.hrtime.bigint(), move = g.atlasBest(s, g.atlasStakes(s, null).bet); slowest = Math.max(slowest, Number(process.hrtime.bigint() - t0) / 1e6); // the page's own clock is virtual
      if (!move) break;
      const before = (l().kernelGame.journal()?.entries.length ?? 0);
      await t.act(x => { x.kernelGame.press(move); });
      for (let k = 0; k < 3 && l().confirmationDialog?.isOpen; k++) await t.act(x => x.handleConfirm());
      if ((l().kernelGame.journal()?.entries.length ?? 0) === before) { refused++; break; }
      kinds[move.t] = (kinds[move.t] ?? 0) + 1;
    }
    if (!t.over() && !await t.endDay(60000)) throw new Error(`stuck on day ${l().gameState.day}`);
  }
  const s = l().kernelGame.look();
  return { who, seed, won: s.over?.winner === 0 ? 1 : 0, value: [0, 1].map(seat => g.kernelGoalValue(s, seat, goal)), cash: s.sides.map(side => side.cash), day: s.day, reason: s.over?.reason, kinds, refused, slowest: Math.round(slowest * 10) / 10, errors: t.errors.length };
}

await inParts(import.meta.url, Number(option('jobs', '3')), async (part, parts) => {
  const { boot } = await import('../live/boot.mjs'), t = await boot({ clock: 'virtual' }), rows = [];
  for (let i = part; i < list.length; i += parts) { rows.push(await follow(t, list[i])); if (flag('verbose')) process.stderr.write(`${JSON.stringify(rows.at(-1))}\n`); }
  process.stdout.write(''); setTimeout(() => process.exit(0), 200).unref?.(); // the mounted page keeps timers
  return rows;
}, parts => {
  const rows = parts.flat();
  console.log(`following the adviser, goal ${goal}, rival ${difficulty}, ${rows.length} matches`);
  for (const who of [...new Set(rows.map(r => r.who))].sort()) {
    const mine = rows.filter(r => r.who === who), of = k => median(mine.map(r => r.value[k]));
    console.log(`${PEOPLE[who].padEnd(12)} wins ${share(mine.map(r => r.won))}   ${goal} ${Math.round(of(0))} : ${Math.round(of(1))} (median)   last day ${Math.round(mean(mine.map(r => r.day)))}   refused ${mean(mine.map(r => r.refused))}   errors ${mean(mine.map(r => r.errors))}   slowest advice ${Math.max(...mine.map(r => r.slowest))} ms`);
  }
  const kinds = {}; for (const r of rows) for (const k in r.kinds) kinds[k] = (kinds[k] ?? 0) + r.kinds[k] / rows.length;
  console.log('moves per match:', Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(', '));
  process.exit(0);
});
