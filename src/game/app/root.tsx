// <imports> written by `npm run imports`: do not edit this block
import { useEffect, useState } from 'react';
import { secondHomeReady } from '../core/second-home';
import { V99RootErrorBoundary } from '../saves/session-safety';
import { V101ErrorNet } from '../core/engine-integrity';
import { AustraliaGame } from './australia-game';
// </imports>
// ============================================================================
// SECTION 22: FINAL EXPORT
// ============================================================================
// V9.9 (SECTION 20AT): the default export is a thin wrapper — the game drawn inside the root error boundary, so one
// exception while drawing shows a recovery screen instead of a blank page. No props, no context: for src/main.tsx and
// the tools it is the same `<AustraliaGame />` as before (the inner component keeps its name). V12.0: the game is drawn
// once this browser's storage is whole (core/second-home.ts); that takes a few milliseconds.

/** The game's stylesheet (V11.2): the classes its own text uses, compiled by tools/build/styles.mjs and put here when the files are joined. Nothing is loaded from the network. */
export const GAME_STYLES = '';

function AustraliaGameRoot() {
  const [whole, setWhole] = useState(secondHomeReady === null);
  useEffect(() => { void secondHomeReady?.then(() => { setWhole(true); }); }, []);
  // V10.1 (SECTION 20BK): V101ErrorNet sits beside the boundary (not inside it): errors thrown outside rendering (click handlers, timers, promises) reach the
  // window, and the net shows a banner with a recovery download; it draws nothing until one is due.
  return (
    <>
      <style data-game-styles="">{GAME_STYLES}</style>
      {whole && <V99RootErrorBoundary>
        <AustraliaGame />
      </V99RootErrorBoundary>}
      <V101ErrorNet />
    </>
  );
}
export default AustraliaGameRoot;
