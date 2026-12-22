// Which game file is current? Read from src/current-game.ts, so the tools can never test a different version than the one that ships.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function currentGameFile() {
  const text = fs.readFileSync(path.join(ROOT, 'src', 'current-game.ts'), 'utf8');
  const found = /export \{ default \} from "([^"]+)"/.exec(text);
  if (!found) throw new Error('src/current-game.ts names no game file');
  const file = path.resolve(ROOT, 'src', found[1]);
  if (!fs.existsSync(file)) throw new Error(`src/current-game.ts names a missing file: ${file}`);
  return file;
}

// `node tools/current-file.mjs` prints the file and the version it reports, so anyone can check what dev, build and tests load.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const file = currentGameFile();
  const version = /GAME_VERSION:\s*["']([^"']+)["']/.exec(fs.readFileSync(file, 'utf8'));
  console.log(`${path.basename(file)}  GAME_VERSION ${version ? version[1] : 'unknown'}`);
}
