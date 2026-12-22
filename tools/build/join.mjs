// Joins the source files into the one text that everything runs: the dev server, the tests and the delivered file.
//   node tools/build/join.mjs [--no-tests] [--out <file>]     prints the path of the written file
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, readModules } from './modules.mjs';
import { gameStyles } from './styles.mjs';

export const OUT = path.join(ROOT, '.build');
/** The whole game as one text. `tests` = with the self-tests (development) or without them (delivery). */
export async function joinGame({ tests = true } = {}) {
  const game = readModules('game');
  let text = game.map(m => m.body).join('');
  const css = await gameStyles(game.map(m => m.body)), mark = "export const GAME_STYLES = '';";
  if (text.split(mark).length !== 2) throw new Error('the place for the styles is missing');
  text = text.replace(mark, () => `export const GAME_STYLES = ${JSON.stringify(css).replace(/<\//g, '<\\/')};`);
  return tests ? `${text.replace(/\n*$/, '\n\n')}${readModules('tests').map(m => m.body).join('')}` : text;
}

/** Writes the joined text only when it changed, so nothing downstream runs for nothing. */
export async function writeJoined({ tests = true, out = path.join(OUT, tests ? 'game.tsx' : 'game.delivery.tsx') } = {}) {
  const text = await joinGame({ tests });
  if (!fs.existsSync(out) || fs.readFileSync(out, 'utf8') !== text) { fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(`${out}.${process.pid}`, text); fs.renameSync(`${out}.${process.pid}`, out); }
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf('--out');
  console.log(await writeJoined({ tests: !process.argv.includes('--no-tests'), ...(i > 0 ? { out: path.resolve(process.argv[i + 1]) } : {}) }));
}
