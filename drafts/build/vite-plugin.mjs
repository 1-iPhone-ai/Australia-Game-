// Lets Vite serve the joined game: joins the source files before start, and again after every edit (the page then reloads).
import path from 'node:path';
import { ROOT, ORDER } from './modules.mjs';
import { OUT, writeJoined } from './join.mjs';

/** The file src/main.tsx mounts: with the self-tests while developing, without them in a build. */
export const joinedFile = tests => path.join(OUT, tests ? 'game.tsx' : 'game.delivery.tsx');

export function australiaGame({ tests }) {
  const folders = Object.values(ORDER).map(f => path.join(ROOT, path.dirname(f)) + path.sep);
  return {
    name: 'australia-game',
    async buildStart() { await writeJoined({ tests }); },
    configureServer(server) {
      let timer = null;
      server.watcher.add(folders);
      server.watcher.on('all', (_event, file) => {
        if (!folders.some(f => file.startsWith(f)) || /[\\/]atlas[\\/]own/.test(file)) return;
        clearTimeout(timer);
        timer = setTimeout(() => writeJoined({ tests }).catch(err => server.config.logger.error(`the game could not be joined: ${err.message}`)), 80);
      });
    },
    handleHotUpdate({ file, server }) {
      if (file !== joinedFile(tests)) return undefined;
      server.ws.send({ type: 'full-reload' });
      return [];
    },
  };
}
