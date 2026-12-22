// Gives a script every top-level name of the game (the rulebook, the planner, the Atlas's texts …) without mounting anything.
//   import { game } from '../lab/game.mjs'; const g = await game();       GAME_FILE=<file> reads another version
import { pathToFileURL } from 'node:url';
import { liveBundle } from '../live/bundle.mjs';

export async function game({ file = process.env.GAME_FILE, env = 'production' } = {}) {
  return (await import(pathToFileURL(await liveBundle({ file, env })).href)).__all;
}
