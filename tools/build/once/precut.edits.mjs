// The small edits that turn V11.1's single file into V11.2 before it is cut into modules. None of them changes a rule or a match.
export const edits = [
  { name: 'version', find: `  // V11.1 (SECTION 20BX): bumped from 11.0.0. The schema versions stay; V11.1 adds no save fields. New matches are stamped 1110.
  GAME_VERSION: "11.1.0",`, put: `  // V11.2 (SECTION 20BX): bumped from 11.1.0. Nothing in a match or a save changes: V11.2 is the same game, built from many files.
  GAME_VERSION: "11.2.0",` },
  { name: 'pin', find: `export const PINNED_BUILD = '11.1.0';
export const PINNED_BUILD_LABEL = 'V11.1';`, put: `export const PINNED_BUILD = '11.2.0';
export const PINNED_BUILD_LABEL = 'V11.2';` },
  // A module cannot assign to a name it imports. These three did.
  { name: 'mount counter', find: `export let diag2MountCounter = 0;
`, put: `export let diag2MountCounter = 0;
export function diag2CountMount(): void { diag2MountCounter++; }
` },
  { name: 'mount counter use', find: `    diag2MountCounter++;
    recordDiag2Event('APP_MOUNT'`, put: `    diag2CountMount();
    recordDiag2Event('APP_MOUNT'` },
  { name: 'query number', find: `let queryIdCounter = 0;
`, put: `let queryIdCounter = 0;
export function nextQueryNumber(): number { return queryIdCounter++; }
` },
  { name: 'query number use', find: "requestId: `ap_req_${Date.now()}_${(queryIdCounter++).toString(36)}`,", put: "requestId: `ap_req_${Date.now()}_${nextQueryNumber().toString(36)}`," },
  { name: 'final region', find: `GRAND_TOUR_FINAL_REGION = 'ACT';
const createDefaultGrandTourProgress`, put: `const createDefaultGrandTourProgress` },
  // The styles ship inside the game.
  { name: 'styles', find: `// src/main.tsx and the tools it is the same \`<AustraliaGame />\` as before (the inner component keeps its name).
function AustraliaGameRoot() {`, put: `// src/main.tsx and the tools it is the same \`<AustraliaGame />\` as before (the inner component keeps its name).

/** The game's stylesheet (V11.2): the classes its own text uses, compiled by tools/build/styles.mjs and put here when the files are joined. Nothing is loaded from the network. */
export const GAME_STYLES = '';

function AustraliaGameRoot() {` },
  { name: 'styles drawn', find: `    <>
      <V99RootErrorBoundary>
        <AustraliaGame />`, put: `    <>
      <style data-game-styles="">{GAME_STYLES}</style>
      <V99RootErrorBoundary>
        <AustraliaGame />` },
  { name: 'release check without tests', find: "    try { setResult(await runV95ReleaseCheck(mode, (label, done, total) => setProgress(`${label} (${done}/${total})`))); }", put: "    try { const found = await runV95ReleaseCheck(mode, (label: string, done: number, total: number) => setProgress(`${label} (${done}/${total})`)); if (!found.report) throw new Error('the self-tests are not part of the delivered game (npm test in the source folder)'); setResult(found); }" },
  { name: 'banner text', find: `export const V101_STYLE_BANNER_TEXT = "The game's styles did not load, so it looks plain. Check your connection or ad blocker, then reload.";`, put: `export const V101_STYLE_BANNER_TEXT = "The game's styles did not load, so it looks plain. Check your connection or ad blocker, then reload."; // V11.2: the styles ship inside the game, so this can only come from an extension that removes them` },
  { name: 'whats new', find: `                <div className="mb-3 pb-3 border-b border-current border-opacity-10" data-testid="v111-whats-new">
                  <div className="text-sm font-semibold mb-1">{V111_CHANGELOG[0]} <span className="text-xs font-normal opacity-60">· v{VERSION_CONSTANTS.GAME_VERSION}</span></div>`, put: `                <div className="mb-3 pb-3 border-b border-current border-opacity-10" data-testid="v112-whats-new">
                  <div className="text-sm font-semibold mb-1">{V112_CHANGELOG[0]} <span className="text-xs font-normal opacity-60">· v{VERSION_CONSTANTS.GAME_VERSION}</span></div>
                  <div className="text-xs opacity-80">{V112_CHANGELOG.slice(1).map(item => <div key={item}>- {item}</div>)}</div>
                </div>
                <div className="mb-3 pb-3 border-b border-current border-opacity-10" data-testid="v111-whats-new">
                  <div className="text-sm font-semibold mb-1">{V111_CHANGELOG[0]} <span className="text-xs font-normal opacity-60">· v11.1.0</span></div>` },
  { name: 'changelog', find: `/** What's New: the current release's entry. */
export const V111_CHANGELOG: readonly string[] = [`, put: `/** What's New: the current release's entry. */
export const V112_CHANGELOG: readonly string[] = [
  'V11.2 - The same game, lighter and offline',
  'The game no longer needs the internet: its styles are built in',
  'The download is smaller, because the 3,216 built-in tests now live beside the game instead of inside it',
  'Nothing in a match changed: the same seed and the same moves give the same result as in V11.1'
];
/** V11.1's entry. */
export const V111_CHANGELOG: readonly string[] = [` },
  // The developer screens receive test results through a door that is not typed.
  { name: 'typed rows 1', find: "failures: res.results.filter(r => !r.passed).map(r => `${r.id}: ${r.detail}`)\n            });", put: "failures: res.results.filter((r: V9SelfTestResult) => !r.passed).map((r: V9SelfTestResult) => `${r.id}: ${r.detail}`)\n            });" },
  { name: 'typed rows 2', find: `              {testReport.results
                .filter(r => !r.passed)
                .map(r => (
                  <div key={r.id}>
                    ✗ {r.id} {r.name}: {r.detail}`, put: `              {testReport.results
                .filter((r: V9SelfTestResult) => !r.passed)
                .map((r: V9SelfTestResult) => (
                  <div key={r.id}>
                    ✗ {r.id} {r.name}: {r.detail}` },
];
