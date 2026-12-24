// Builds the game once for the live tests and keeps the result until the game or this file changes.
// The two hooks the tests need are added HERE, while bundling, so the shipped game contains neither:
//   globalThis.__live    the component's own values, refreshed on every render
//   export __all         every top-level name of the game, exported or not
import { build } from 'esbuild';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, currentGameFile } from '../current-file.mjs';

const CACHE = path.join(ROOT, 'node_modules', '.cache', 'aussie-live');
/** The component values a live test may read. A name the game does not have simply reads as undefined. */
export const LIVE_NAMES = `gameState player aiPlayer gameSettings teamsById additionalActors actorsById uiState notifications
 initializeGameMode startScenario handleEndTurn travelToRegion takeChallenge sellResource buyResourceFromMarket craftItem buyEquipment
 setGameSettings updateUiState dispatchGameState dispatchPlayer addNotification buildSaveData applyLoadedState handleSaveGame
 handleAcceptContract handleDeliverContract handleFulfillContract handleFundInfrastructure handleLaunchExpedition handleEquipRelic
 handleResolveExpeditionNode handleResolveExpeditionBeatChoice handleMegaprojectCommand handlePlayerRegionDeposit handlePlayerCashOutRegion
 handleV9Button v9PlayHandlers v9ActionSet v9ActionSetView intentLayerComputed intentRecCandidates requestCoPilotStart setPlayerControlMode
 takeoverSession coPilotViewState coPilotRuntimeContext executeCoPilotRecommendationAsHuman executeIntentRecommendation
 calculateSuccessChance calculateTravelCost calculateAiTravelCost calculateAiSuccessChance calculateAiSalePrice calculateActorTravelCost
 executeTeamAiAction submitIntelligenceQuery askAI playerControlState bgStateRef gi3StateRef swrState lrState gameStateLiveRef aiPlayerRef playerRef
 handleDilemmaChoice resolveDilemma guardianSnapshot replayRecordingRef loadedReplayFile startBranchFromReplay seekIsolatedReplay
 handleReturnToMenu requestManualAction handleTakeControl handleResumeCoPilot persistBackgroundAI experienceLayer setExperienceLayer
 depositInRegion buyInvestment activateSpecialAbility useSabotage retryFailedChallenge takeAdvancedLoan repayAdvancedLoan chooseContentDilemma
 confirmationDialog handleConfirm closeConfirmation kernelGame atlasDesk setAiPlayer createProposal evaluateGrandTourOutcome
 canCraftRecipe handlePlayerResourceMarketPurchase getActorDisplayName handleExecuteUiRescue wp8State advanceDay failedChallengeData regionDeposits teamOsView v9IntelFeed v9Cohesion
 ${process.env.LIVE_EXTRA || ''}`.split(/\s+/).filter(Boolean);

export function hookGameSource(source) {
  const component = source.search(/^export default function AustraliaGame\b|^function AustraliaGame\b|^export function AustraliaGame\b/m);
  if (component < 0) return null;
  const mark = source.indexOf('if (coPilotHandoffUi)', component);
  if (mark < 0) throw new Error('live bundle: the marker "if (coPilotHandoffUi)" is gone from AustraliaGame; choose another place just before the component returns');
  const hook = `{const __g=globalThis as any;__g.__renders=(__g.__renders||0)+1;__g.__live={${LIVE_NAMES.map(n => `${n}:typeof ${n}==='undefined'?undefined:${n}`).join(',')}};__g.__onLive?.(__g.__live);}\n  `;
  // A test can let new matches begin with older rules: globalThis.__newestRules = 1110.
  // (Since V11.5 the version is worked out once, before the match is made; older game files name it where the match is stored.)
  const stamp = /(const newRules = |rulesVersion: )(v\d+RulesVersionForNewMatch\([^()]*\))/, hooked = source.slice(0, mark) + hook + source.slice(mark);
  if (!stamp.test(hooked)) throw new Error('live bundle: the place that stamps a new match with its rules is gone from AustraliaGame');
  // And with the numbers an earlier version gave a new match: globalThis.__oldTerms = (stamp, player, rival) => terms, or undefined for today's.
  const terms = /(const newTerms = )(v\d+TermsForNewMatch\(([^()]*)\))/;
  // A test that presses the start and play pages of earlier versions begins with them, first launch included: globalThis.__olderPages = true before the game is loaded.
  return hooked.replace(/\batlasPlayScreen: true,/, 'atlasPlayScreen: !(globalThis as any).__olderPages,').replace(stamp, (_, head, call) => `${head}Math.min(${call}, (globalThis as any).__newestRules ?? Infinity)`).replace(terms, (_, head, call, args) => `${head}(globalThis as any).__oldTerms?.(${args}) ?? ${call}`);
}

/** Every value declared at the top level of one source file (declarations start in the first column in this code base). */
export function topLevelNames(source) {
  const names = new Set();
  for (const m of source.matchAll(/^(?:export\s+)?(?:default\s+)?(?:async\s+)?(?:function\*?|class|const|let|var|enum)\s+([A-Za-z_$][\w$]*)/gm)) names.add(m[1]);
  return [...names];
}

export async function liveBundle({ file = currentGameFile(), env = 'production' } = {}) {
  file = path.resolve(ROOT, file);
  const source = fs.readFileSync(file, 'utf8');
  const key = crypto.createHash('sha1').update(source).update(fs.readFileSync(fileURLToPath(import.meta.url))).update(env).update(LIVE_NAMES.join(' ')).digest('hex').slice(0, 16);
  const out = path.join(CACHE, `${key}.mjs`);
  if (fs.existsSync(out)) return out;
  fs.mkdirSync(CACHE, { recursive: true });
  const tmp = path.join(CACHE, `${key}.${process.pid}.tmp.mjs`);
  await build({
    stdin: { contents: `import * as React from 'react';\nimport { createRoot } from 'react-dom/client';\nimport { flushSync } from 'react-dom';\nimport Game, { __all } from ${JSON.stringify(file)};\nexport { React, createRoot, flushSync, Game, __all };\n`, resolveDir: ROOT, sourcefile: 'live-entry.js', loader: 'js' },
    bundle: true, platform: 'node', format: 'esm', outfile: tmp, jsx: 'automatic', jsxDev: env !== 'production', logLevel: 'error', charset: 'utf8',
    nodePaths: [path.join(ROOT, 'node_modules')], absWorkingDir: ROOT, define: { 'process.env.NODE_ENV': JSON.stringify(env) },
    banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" },
    plugins: [{
      name: 'live-hooks',
      setup(b) {
        b.onLoad({ filter: /\.tsx?$/ }, args => {
          if (args.path !== file) return undefined;
          const hooked = hookGameSource(source);
          if (!hooked) throw new Error(`live bundle: AustraliaGame was not found in ${path.basename(file)}`);
          const names = topLevelNames(source);
          return { contents: `${hooked}\nexport const __all: Record<string, any> = {${names.map(n => `get ${n}(){return ${n} as any}`).join(',')}};\n`, loader: 'tsx', resolveDir: path.dirname(args.path) };
        });
      },
    }],
  });
  fs.renameSync(tmp, out);
  const old = fs.readdirSync(CACHE).filter(f => f.endsWith('.mjs') && !f.includes('.tmp.')).map(f => ({ f, t: fs.statSync(path.join(CACHE, f)).mtimeMs })).sort((a, b) => b.t - a.t).slice(24);
  for (const o of old) fs.rmSync(path.join(CACHE, o.f), { force: true });
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const i = process.argv.indexOf('--file');
  console.log(await liveBundle({ file: i >= 0 ? path.resolve(process.argv[i + 1]) : currentGameFile() }));
}
