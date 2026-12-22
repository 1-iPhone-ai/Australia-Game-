// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.
export type FirstRunPatch =
  | { kind: 'init'; state: FirstRunState }
  | { kind: 'unlock'; concept: FirstRunConcept; day: number }
  | { kind: 'finish'; outcome: FirstRunOutcome; day: number }
  | { kind: 'clear' };

