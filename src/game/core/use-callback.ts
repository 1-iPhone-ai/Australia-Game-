// <imports> written by `npm run imports`: do not edit this block
import { useRef } from 'react';
// </imports>

// ============================================================================
// SECTION 1B: CALLBACKS THAT FORGET
// ============================================================================
// React's own useCallback keeps every version of a callback for as long as anything points to it, and a version keeps the whole drawing it was made in:
// that moment's match and players, and its callbacks, which keep still older ones. In a component of this size the chain never ended: after a match in
// Full mode it held three quarters of the memory. Here all versions of one callback share a cell with the newest one in it, so an old drawing can be let go.
// A new version is still a new function: effects and memos that depend on a callback run again exactly when they would with React's own.
//
// Matches under V11.2's rules and older are the exception. A turn of several steps, a team's above all, goes on there with the callbacks it began with and
// with what those knew at that moment, and how the match goes hangs on it. While such a match is on, every version stays what it was, as with React's own.

type CallbackOfAnyKind = (...args: any[]) => any;
interface CallbackCell { run: CallbackOfAnyKind; deps: readonly unknown[]; face: CallbackOfAnyKind }
/** The function that is handed on. It knows the cell and nothing of the drawing. */
const callbackFace = (cell: CallbackCell): CallbackOfAnyKind => function (this: unknown, ...args: any[]) { return cell.run.apply(this, args); };

let callbackStays = false;
/** The game says with every drawing, before its callbacks are made, whether old versions have to stay what they were. */
export function callbacksStay(stay: boolean): void { callbackStays = stay; }

export function useCallback<T extends CallbackOfAnyKind>(callback: T, deps: readonly unknown[]): T {
  const kept = useRef<CallbackCell | null>(null), cell = kept.current;
  if (cell !== null && cell.deps.length === deps.length && cell.deps.every((x, i) => Object.is(x, deps[i]))) return cell.face as T;
  if (callbackStays) { kept.current = { run: callback, deps, face: callback }; return callback; }
  const made: CallbackCell = cell ?? { run: callback, deps, face: callback };
  made.run = callback; made.deps = deps; made.face = callbackFace(made); kept.current = made; return made.face as T;
}
