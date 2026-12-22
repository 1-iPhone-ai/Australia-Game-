// The game that the tools test. It is always joined from the source files in src/ first, so no tool can test an older version by mistake.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** The joined game: as it is delivered, or with the self-tests. */
export function currentGameFile({ tests = false } = {}) {
  const run = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'build', 'join.mjs'), ...(tests ? [] : ['--no-tests'])], { encoding: 'utf8' });
  if (run.status !== 0) throw new Error(`the source files could not be joined:\n${run.stderr}`);
  return run.stdout.trim().split('\n').at(-1);
}

// `node tools/current-file.mjs` prints the file and the version it reports, so anyone can check what dev, build and tests load.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const file = currentGameFile();
  console.log(`${path.relative(ROOT, file)}  GAME_VERSION ${/GAME_VERSION:\s*["']([^"']+)["']/.exec(fs.readFileSync(file, 'utf8'))?.[1] ?? 'unknown'}`);
}
