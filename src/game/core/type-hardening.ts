// <imports> written by `npm run imports`: do not edit this block
import { type CrisisChainState, type PublicStabilityState } from '../data/types';
// </imports>
// ============================================================================
// SECTION 20AO: V9.7 CORRECTNESS SWEEP & TYPE HARDENING
// ----------------------------------------------------------------------------
// WP-A of "One game, one loop, one voice". Fixes defects without changing how a V9.6 replay plays back.
//
// • reduceGameAction carried three duplicate case labels — 'start_infrastructure_project', 'start_expedition' and
//   'mitigate_crisis'. A switch takes the first match, so the later, richer handlers were unreachable for those
//   types. The dead labels are gone (a pure cleanup: they could never match). With canonicalActionRoutingV97 on
//   (default OFF), a payload in the shape a richer handler understands is routed to it through that handler's
//   alias label:
//     start_infrastructure_project + parameters.projectId → startInfrastructureProject (unlock / start a project)
//     start_expedition + parameters.targetId naming an expeditionTargets entry → startExpedition (prep cost,
//       territory rules, duration, departure log)
//     mitigate_crisis + parameters.crisisId / crisisChainId → mitigateCrisis (national stability, crisis chain)
//   Any other payload keeps its V9.6 handler, so nothing that worked before stops working. With the flag on, two
//   more things change: the legacy infrastructure handler names a new project from the region, day, turn and project
//   count (V9.6 stamped it with the current time, so the project could not be replayed exactly), and the reducer's
//   working copy keeps the crisis-chain and public-stability slices. canonicalStateFromLiveRuntime never copied them,
//   so the crisis handlers started from a default stability of 80 and found no chain; a routed crisis payload would
//   otherwise have written that default back over the live value.
// • gameSettings.fogOfWar → fogOfWarEnabled at its three sites; 'Debug' joins SettingsHubTag; the memory domain gets
//   its default manual weight (50, the neutral weight the fallback already used); the theme gains buttonPrimary;
//   the workforce panels get real chip colours (they read .bg/.text/.border off a bare hex string); six keys the
//   main component read with no default are declared with the value those reads already assumed.
// • strict: true — the type errors are gone, and every existing loose type was left exactly as it was. Those fixes
//   are type-only.
// Suite v97cs (runV97CorrectnessSweepSelfTests).
// ============================================================================


export interface V97RoutingStateView { expeditionTargets?: Record<string, unknown> | null }
export interface V97RoutingActionView { type: string; parameters?: Record<string, unknown> | null }
export interface V97RoutingSettingsView { canonicalActionRoutingV97?: boolean }

export function isCanonicalActionRoutingV97(settings: V97RoutingSettingsView | null | undefined): boolean {
  return settings?.canonicalActionRoutingV97 === true;
}

function v97NonEmptyString(v: unknown): v is string {
  return typeof v === 'string' && v.length > 0;
}

/**
 * The case label reduceGameAction switches on. With the flag off this is the action type itself, always (V9.6
 * routing). With it on, a formerly shadowed type moves to its richer handler only when the payload carries what
 * that handler needs. Self-contained (no module constants), so it is safe however early a reducer call happens.
 */
export function resolveV97ReducerCaseLabel(
  state: V97RoutingStateView | null | undefined,
  action: V97RoutingActionView,
  settings: V97RoutingSettingsView | null | undefined
): string {
  const type = action.type;
  if (settings?.canonicalActionRoutingV97 !== true) return type;
  const p = action.parameters || {};
  switch (type) {
    case 'start_infrastructure_project':
      return v97NonEmptyString(p.projectId) ? 'startInfrastructureProject' : type;
    case 'start_expedition':
      return v97NonEmptyString(p.targetId) && Boolean(state?.expeditionTargets?.[p.targetId]) ? 'startExpedition' : type;
    case 'mitigate_crisis':
      return v97NonEmptyString(p.crisisId) || v97NonEmptyString(p.crisisChainId) ? 'mitigateCrisis' : type;
    default:
      return type;
  }
}

/** Flag on: copy the crisis-chain and public-stability slices from the reducer's input into its working copy. */
export function v97CarryCrisisSlices(
  source: unknown,
  target: { gameSettings?: V97RoutingSettingsView | null; crisisChainState?: CrisisChainState; publicStabilityState?: PublicStabilityState }
): void {
  if (!isCanonicalActionRoutingV97(target.gameSettings)) return;
  const src = v97Rec(source);
  const nested = v97Rec(src.gameState);
  const crisis = src.crisisChainState ?? nested.crisisChainState;
  const stability = src.publicStabilityState ?? nested.publicStabilityState;
  if (target.crisisChainState === undefined && crisis && typeof crisis === 'object') target.crisisChainState = JSON.parse(JSON.stringify(crisis)) as CrisisChainState;
  if (target.publicStabilityState === undefined && stability && typeof stability === 'object') target.publicStabilityState = JSON.parse(JSON.stringify(stability)) as PublicStabilityState;
}

/** Flag on: a new legacy-path project id from the region, day, turn and project count — never the clock. */
export function v97DeterministicInfraProjectId(
  state: { day?: number; turn?: number; infrastructureProjects?: Record<string, unknown> | null },
  regionId: string
): string {
  const projects = state.infrastructureProjects || {};
  const stem = `infra_${regionId}_d${Number(state.day) || 1}_t${Number(state.turn) || 0}`;
  let n = Object.keys(projects).length + 1;
  while (Object.prototype.hasOwnProperty.call(projects, `${stem}_${n}`)) n += 1;
  return `${stem}_${n}`;
}

// ---- Source scanners used by the suite ----------------------------------------------------------------------------

// ---- Routing replay script (certified against the untouched V9.6 file) --------------------------------------------

export function v97Rec(v: unknown): Record<string, unknown> {
  return v && typeof v === 'object' ? v as Record<string, unknown> : {};
}

