// <imports> written by `npm run imports`: do not edit this block
import React, { useMemo, useRef } from 'react';
// </imports>

// ============================================================================
// SECTION 1D: RESULTS THAT STAY (V12.0)
// ============================================================================
// React works something out again when what it was made from is a new object, even when the new object says exactly the same. With every move the match,
// the player and the settings are new objects, so more than half of all calculations of an End Turn came to the result they already had. Here a result is
// compared by what it says: when that has not changed, the old object stays, and everything that hangs on it stays, too.

/** How long something took to work out says nothing about the match. */
const STEADY_ASIDE = 'computeMs';

/** True when two values say the same: the same numbers and words in the same lists and plain objects, whatever objects those are. Anything else (a Map, a function) is only the same as itself. */
export function sameContent(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a)) {
    if (!Array.isArray(b) || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (!sameContent(a[i], b[i])) return false;
    return true;
  }
  const kind: unknown = Object.getPrototypeOf(a);
  if (kind !== Object.getPrototypeOf(b) || (kind !== Object.prototype && kind !== null)) return false;
  const one = a as Record<string, unknown>, other = b as Record<string, unknown>, keys = Object.keys(one);
  if (keys.length !== Object.keys(other).length) return false;
  for (const key of keys) if (!Object.hasOwn(other, key) || (key !== STEADY_ASIDE && !sameContent(one[key], other[key]))) return false;
  return true;
}

/** useMemo for something many others are made from: a new result that says the same as the last one is let go, and the last one stays. */
export function useSteadyMemo<T>(make: () => T, deps: React.DependencyList): T {
  const kept = useRef<{ readonly value: T } | null>(null);
  return useMemo(() => {
    const value = make();
    if (kept.current === null || !sameContent(kept.current.value, value)) kept.current = { value };
    return kept.current.value;
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
}

/** useMemo for something nobody looks at now and then: while it `rests`, the last result stays, whatever has changed. The first look afterwards works it out again. */
export function useRestingMemo<T>(rests: boolean, make: () => T, deps: React.DependencyList): T {
  const kept = useRef<{ readonly value: T; readonly deps: React.DependencyList } | null>(null), was = kept.current;
  if (was === null || (!rests && (was.deps.length !== deps.length || was.deps.some((x, i) => !Object.is(x, deps[i]))))) { kept.current = { value: make(), deps }; return kept.current.value; }
  return was.value;
}
