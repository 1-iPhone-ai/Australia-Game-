// A page of its own: another process with a memory of its own, the way a browser tab has one. Only what it stored outlives it.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { boot } from '../../tools/live/boot.mjs';

/** True in the process that plays one page for a test. */
export const inPage = !!process.env.LIVE_PAGE;

/** Opens the page `name` of the test file `file` with what the browser has stored. `atlas` and `clock` = as in boot(): `atlas: true` for the game as a player finds it. Gives back what the page returned and what it left in the storage. */
export function openPage(file, name, { storage = {}, given = {}, atlas = false, clock } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'page-')), from = join(dir, 'in.json'), to = join(dir, 'out.json');
  writeFileSync(from, JSON.stringify({ storage, given, atlas, clock }));
  const { NODE_TEST_CONTEXT, ...env } = process.env;
  return new Promise((done, fail) => {
    const page = spawn(process.execPath, [fileURLToPath(file)], { env: { ...env, LIVE_PAGE: name, LIVE_PAGE_IN: from, LIVE_PAGE_OUT: to }, stdio: ['ignore', 'pipe', 'pipe'] });
    let said = '';
    page.stdout.on('data', d => { said += d; }); page.stderr.on('data', d => { said += d; });
    page.on('close', code => {
      try { if (code !== 0) throw new Error(`the page "${name}" stopped with ${code}: ${said.slice(-1500)}`); done(JSON.parse(readFileSync(to, 'utf8'))); }
      catch (error) { fail(error); } finally { rmSync(dir, { recursive: true, force: true }); }
    });
  });
}

/** In the page's own process: boots the game with the stored values, plays, and closes without a word (no "the page is hidden", no goodbye), as a crash does. */
export async function playPage(pages) {
  const { storage, given, atlas, clock } = JSON.parse(readFileSync(process.env.LIVE_PAGE_IN, 'utf8')), t = await boot({ storage, atlas, clock });
  const result = await pages[process.env.LIVE_PAGE](t, given);
  writeFileSync(process.env.LIVE_PAGE_OUT, JSON.stringify({ result: result ?? null, storage: Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)])), errors: t.errors }));
  process.exit(0);
}
