// <imports> written by `npm run imports`: do not edit this block
// </imports>
// The door to the self-tests. They live in tests/selftest and are joined to the game only for development and testing.
// The developer screens call them here by name; in the delivered game every call answers with one line that says so.
const GAME_SELF_TESTS = new Map<string, (...args: any[]) => any>();
export const GAME_TESTS_LEFT_OUT = 'The self-tests are not part of the delivered game. In the source folder, run: npm test';

export function registerSelfTests(tests: Record<string, (...args: any[]) => any>): void {
  for (const [name, run] of Object.entries(tests)) GAME_SELF_TESTS.set(name, run);
}

export const gameSelfTests: Record<string, (...args: any[]) => any> = new Proxy({}, {
  get: (_target, name) => (...args: any[]) => {
    const run = GAME_SELF_TESTS.get(String(name));
    if (run) return run(...args);
    const row = { id: String(name), name: GAME_TESTS_LEFT_OUT, passed: false, status: 'skipped', skipped: true, detail: String(name) };
    return Object.assign([row], { results: [row], tests: [row], categories: [], success: false, summary: GAME_TESTS_LEFT_OUT, overallStatus: 'skipped', passedCount: 0, failedCount: 0, totalTests: 0, executionTimeMs: 0 });
  }
});

