// <imports> written by `npm run imports`: do not edit this block
import React, { useState } from 'react';
import { isTeamModeSelection } from '../rules/actions-and-reducer';
import { type DynamicRegionalState, type LivingRegionsState, type LRInputs } from './living-regions';
import { type RegionalFactionsState, type RFInputs } from './factions';
import { v99SwitchedOff } from '../advice/trustworthy-advice';
import { isV100Match } from '../data/foundations-v100';
import { isV101Match } from '../data/foundations-v101';
// </imports>
// ============================================================================
// SECTION 20BI: V10.1 WORLD LAYER HONESTY — ADVICE AND OFF-SWITCHES THAT AGREE WITH THE MATCH
// ============================================================================
// <<V101-SLOT WORLD begin>>
// V10.1 (SECTION 20BI): the v101wl rendered-markup tests use a static renderer that the test runner (tools/selftest/node-run.mjs, tools/selftest/entry.tsx) puts on globalThis.__v101RenderStatic.
// V10.1 (SECTION 20BI): work package WORLD. What a V10.1 match's world layer says and does, in one place.)
// V10.1 (SECTION 20BI): the W1 to W5 notes that follow describe this package's changes.
// W1 Dead-end advice (every match). regionalContractsEnabled and stateInfrastructureEnabled default to OFF, yet the world
//    state is still seeded with 11 contracts and 32 projects (the seeding is left alone: other systems read them), so a
//    default match told the player "Infrastructure gap: X", "Suggested development: X", "New opportunity: infrastructure -
//    View projects" and faction requests to fund or finish things the match switched off. The advice and the faction
//    requests are filtered at the PRESENTATION layer (the views the screens read), never in the simulation: Living Regions
//    and Factions compute exactly what they computed. Text only, so it applies to every match.
// W2 Off-switches that hold (V10.1 matches only). The region panel's Invest / Contracts buttons, the faction "Fund now",
//    Ask-AI's fund_project / accept_contract and both modals now answer "switched off" in a V10.1 match, and the canonical
//    reducer refuses the invest / start / accept actions when the match switched the system off (the rival already did).
//    A V10.0 or older match, and a match started with the classic rules, keep every entry point as it was.
// W3 Fund now (V10.1 matches). "Fund now" put ALL the player's cash into the project with no amount, no confirmation and
//    no refund. It now offers one funding step, a quarter of what is still needed, or the most the player can afford, and
//    asks for a confirmation that states the dollars and what remains. Nothing is pre-chosen as "all cash". A faction no
//    longer asks for a project the player could not pay for even with twice the cash in hand.
// W4 One project list (V10.1 matches). World Reaction saw the first 16 projects, Living Regions (and Factions) the first
//    24, National Systems all 32. All three now read the same list, in the same order, with one generous cap.
// W5 Honest rewards and labels. A request's reward says what it does (relationship with that group, nothing else); a V10.1
//    match's Contracts list also gives a small, bounded lift to contracts from a group that likes you. In a V10.0+ one-on-one
//    match the world systems count in days, so their text says "day", as the HUD does.
// Nothing here draws a random number or reads a clock. Suite v101wl (runV101WorldSelfTests).

// V10.1 (SECTION 20BI): ---- W1/W2: which world systems the match switched off -----------------------------------------------------------------
export type V101WorldSystem = 'infra' | 'contracts';
export interface V101WorldOff { infra: boolean; contracts: boolean }
const V101_WORLD_SETTING_KEY: Record<V101WorldSystem, string> = { infra: 'stateInfrastructureEnabled', contracts: 'regionalContractsEnabled' };
export const V101_NOT_OFF: V101WorldOff = { infra: false, contracts: false };

/** True only when the match has this system switched off (a setting that is missing, as in a sparse fixture, is not "off"). */
export function worldSystemOff(settings: unknown, system: V101WorldSystem): boolean {
  return v99SwitchedOff(settings, V101_WORLD_SETTING_KEY[system]);
}
export function v101WorldOff(settings: unknown): V101WorldOff {
  return { infra: worldSystemOff(settings, 'infra'), contracts: worldSystemOff(settings, 'contracts') };
}

/** The screens and actions that lead into a switched-off system, and the system each belongs to. */
export type V101WorldEntry = 'region_invest' | 'region_contracts' | 'faction_fund' | 'infrastructure_modal' | 'contracts_modal' | 'ask_fund_project' | 'ask_accept_contract';
export const V101_WORLD_ENTRY_SYSTEM: Record<V101WorldEntry, V101WorldSystem> = {
  region_invest: 'infra', faction_fund: 'infra', infrastructure_modal: 'infra', ask_fund_project: 'infra',
  region_contracts: 'contracts', contracts_modal: 'contracts', ask_accept_contract: 'contracts'
};

/** One line the screens show where a switched-off system's entry point would have been. */
export function v101WorldOffReason(system: V101WorldSystem): string {
  return `${system === 'infra' ? 'State infrastructure projects are' : 'Regional contracts are'} switched off in this match. Turn them on in Settings > Competition to use them.`;
}

/**
 * The one gate every player-facing entry point asks. A V10.1 match (rules stamp 1010+) whose settings switched the system
 * off gets { allowed: false, reason }; a V10.0 or older match, and one started with the classic rules, is always allowed
 * (it keeps playing move for move as it did).
 */
export function v101WorldEntryGate(gameState: unknown, settings: unknown, entry: V101WorldEntry): { allowed: boolean; reason: string | null } {
  const system = V101_WORLD_ENTRY_SYSTEM[entry];
  if (!system || !isV101Match(gameState) || !worldSystemOff(settings, system)) return { allowed: true, reason: null };
  return { allowed: false, reason: v101WorldOffReason(system) };
}

/**
 * The reducer-side check, for the canonical actions that spend on or enter a switched-off system: start / build a project,
 * invest in one, accept a contract. Only a V10.1 match refuses (the canonical state carries the live match as .gameState, a
 * live state carries its own stamp), so an old save and its replay run exactly as before. Fulfilling a contract already
 * accepted is never refused. Returns the reason, or null when the action may go on.
 */
export function v101WorldReducerBlock(state: unknown, settings: unknown, caseLabel: string): string | null {
  const nested = state && typeof state === 'object' ? (state as { gameState?: unknown }).gameState : null;
  if (!isV101Match(state) && !isV101Match(nested)) return null;
  if (caseLabel === 'invest_infrastructure_project' || caseLabel === 'investInfrastructure' || caseLabel === 'start_infrastructure_project' || caseLabel === 'build_infrastructure') return worldSystemOff(settings, 'infra') ? v101WorldOffReason('infra') : null;
  if (caseLabel === 'accept_regional_contract' || caseLabel === 'acceptContract') return worldSystemOff(settings, 'contracts') ? v101WorldOffReason('contracts') : null;
  return null;
}

/** Faction request kinds that need a system: building or avoiding a project needs infrastructure, contract work needs contracts. */
const V101_REQUEST_SYSTEM: Record<string, V101WorldSystem> = { fund_project: 'infra', avoid_project: 'infra', complete_contract: 'contracts', assist_crisis: 'contracts' };
export const V101_OPPORTUNITY_SYSTEM: Record<string, V101WorldSystem> = { infrastructure_gap: 'infra', contract_wave: 'contracts' };

/**
 * Living Regions as the screens should read it: the opportunities that point at a switched-off system ("Infrastructure
 * gap: X", "Relevant contracts") are left out. Needs, momentum and every number stay; the stored state is never touched.
 * Nothing switched off: the very same object comes back.
 */
export function v101WorldPresentLr<T extends LivingRegionsState | null | undefined>(state: T, off: V101WorldOff): T {
  if (!state || !state.regions || (!off.infra && !off.contracts)) return state;
  const regions: Record<string, DynamicRegionalState> = {};
  Object.keys(state.regions).forEach(code => {
    const reg = state.regions[code];
    if (!reg || !Array.isArray(reg.opportunities)) { regions[code] = reg; return; }
    const kept = reg.opportunities.filter(o => { const sys = V101_OPPORTUNITY_SYSTEM[o.kind]; return !(sys && off[sys]); });
    regions[code] = kept.length === reg.opportunities.length ? reg : { ...reg, opportunities: kept };
  });
  return { ...state, regions } as T;
}
/** The inputs behind that view: no project (or contract) to suggest when the system is off. The simulation keeps its own. */
export function v101WorldPresentLrInputs<T extends LRInputs | null | undefined>(inputs: T, off: V101WorldOff): T {
  if (!inputs || (!off.infra && !off.contracts)) return inputs;
  return { ...inputs, projects: off.infra ? [] : inputs.projects, contracts: off.contracts ? [] : inputs.contracts } as T;
}
/** Regional Factions as the screens should read it: requests that ask for a switched-off system's work are not shown. */
export function v101WorldPresentRf<T extends RegionalFactionsState | null | undefined>(state: T, off: V101WorldOff): T {
  if (!state || !Array.isArray(state.requests) || (!off.infra && !off.contracts)) return state;
  const requests = state.requests.filter(r => { const sys = V101_REQUEST_SYSTEM[r.type]; return !(sys && off[sys]); });
  return requests.length === state.requests.length ? state : { ...state, requests } as T;
}
export function v101WorldPresentRfInputs<T extends RFInputs | null | undefined>(inputs: T, off: V101WorldOff): T {
  if (!inputs || (!off.infra && !off.contracts)) return inputs;
  return { ...inputs, lr: v101WorldPresentLrInputs(inputs.lr, off), regions: v101WorldPresentLr(inputs.regions, off) } as T;
}

/** True when the Guided Learning "Infrastructure" lesson may be taught: the region has a suggestion AND the match has infrastructure switched on. */
export function v101InfrastructureAdviceOn(settings: unknown, suggestion: unknown): boolean {
  return !worldSystemOff(settings, 'infra') && Boolean(suggestion);
}

/** What a modal shows instead of its screen when its system is switched off in a V10.1 match. */
export const V101WorldSwitchedOffCard: React.FC<{ title: string; reason: string; zIndex?: number; onClose: () => void }> = ({ title, reason, zIndex, onClose }) => (
  <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4" style={zIndex !== undefined ? { zIndex } : undefined} onClick={onClose} data-testid="v101-world-off-card">
    <div className="bg-gray-900 border border-slate-500/50 rounded-xl p-6 max-w-md w-full shadow-2xl text-white space-y-3" role="dialog" aria-label={`${title} is switched off`} onClick={e => e.stopPropagation()}>
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="text-sm">{reason}</p>
      <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded text-white text-xs font-semibold">Close</button>
    </div>
  </div>
);

// V10.1 (SECTION 20BI): ---- W4: one project list --------------------------------------------------------------------------------------------------
/** Generous cap on the projects the world systems read (a fresh match holds 32; players can add more). */
export const V101_WORLD_PROJECT_CAP = 96;
/**
 * The projects a world system reads. A V10.1 match: every project, in the order the match holds them, up to the shared cap
 * (the same list for World Reaction, Living Regions and National Systems). Any older match: its old fixed slice
 * (`legacyCap`; 16 for World Reaction, 24 for Living Regions), which changes those systems' hashes and outcomes if altered.
 */
export function v101WorldProjects(gameState: unknown, rawProjects: unknown, legacyCap: number): unknown[] {
  const all = (Array.isArray(rawProjects) ? rawProjects : rawProjects && typeof rawProjects === 'object' ? Object.values(rawProjects as Record<string, unknown>) : []).filter(Boolean);
  return all.slice(0, isV101Match(gameState) ? V101_WORLD_PROJECT_CAP : legacyCap);
}

// V10.1 (SECTION 20BI): ---- W3: "Fund now" ---------------------------------------------------------------------------------------------------------
/** One funding step: the same $50,000 increment Ask-AI and the Infrastructure screen use. */
export const V101_FUND_STEP = 50000;
/** A faction asks for a project only while what is still needed is within this many times the human's cash. */
export const V101_FUND_REACH_FACTOR = 2;
export interface V101FundOption { id: 'step' | 'quarter' | 'max'; label: string; amount: number; affordable: boolean }
export interface V101FundPlan { projectId: string; title: string; remaining: number; cash: number; options: V101FundOption[]; defaultAmount: number | null }

/** Can the human plausibly meet a request to finish a project that still needs `remaining`? Used when a faction issues one. */
export function v101FundRequestReachable(remaining: number, humanCash: number): boolean {
  return Number.isFinite(remaining) && remaining > 0 && remaining <= Math.max(0, Number.isFinite(humanCash) ? humanCash : 0) * V101_FUND_REACH_FACTOR;
}

/**
 * What "Fund now" offers: one funding step, a quarter of what is still needed, or the most the player can afford. Amounts are
 * whole dollars, never more than the cash or the remaining cost, and the pre-selected one (defaultAmount) is never all of the
 * player's cash: when only "most I can afford" is within reach nothing is pre-selected.
 */
/** V10.1 (SECTION 20BI): a typed read of one project out of the infrastructure map (no `any`). */
export type V101FundProjectShape = { id?: unknown; title?: unknown; totalCost?: unknown; totalInvestedMoney?: unknown };
export function v101ProjectLookup(projects: unknown, projectId: string): V101FundProjectShape | null {
  if (!projects || typeof projects !== 'object') return null;
  const found = (projects as Record<string, V101FundProjectShape | undefined>)[projectId];
  return found && typeof found === 'object' ? found : null;
}
export function v101FundPlan(project: { id?: unknown; title?: unknown; totalCost?: unknown; totalInvestedMoney?: unknown } | null | undefined, cashIn: unknown): V101FundPlan | null {
  if (!project || !project.id) return null;
  const cash = Math.max(0, Math.floor(Number(cashIn) || 0));
  const remaining = Math.max(0, Math.floor((Number(project.totalCost) || 0) - (Number(project.totalInvestedMoney) || 0)));
  const money = (n: number) => `$${n.toLocaleString('en-AU')}`;
  const raw: Array<{ id: V101FundOption['id']; label: string; amount: number }> = [
    { id: 'step', label: 'One funding step', amount: Math.min(V101_FUND_STEP, remaining) },
    { id: 'quarter', label: 'A quarter of what is left', amount: Math.min(remaining, Math.ceil(remaining * 0.25)) },
    { id: 'max', label: cash >= remaining ? 'Finish it' : 'Most I can afford', amount: Math.min(cash, remaining) }
  ];
  const seen = new Set<number>();
  const options: V101FundOption[] = [];
  raw.forEach(o => { if (o.amount > 0 && !seen.has(o.amount)) { seen.add(o.amount); options.push({ ...o, label: `${o.label} (${money(o.amount)})`, affordable: o.amount <= cash }); } });
  const preselect = options.find(o => o.id !== 'max' && o.affordable && o.amount < cash);
  return { projectId: String(project.id), title: String(project.title || project.id), remaining, cash, options, defaultAmount: preselect ? preselect.amount : null };
}
/** True when `amount` is a whole-dollar sum the player holds and the project still needs. */
export function v101FundAmountValid(plan: V101FundPlan, amount: number): boolean {
  return Number.isInteger(amount) && amount > 0 && amount <= plan.cash && amount <= plan.remaining;
}
/** The sentence the confirm step shows: the dollars, what is left of the player's cash and what the project still needs afterwards. */
export function v101FundConfirmText(plan: V101FundPlan, amount: number): string {
  const money = (n: number) => `$${n.toLocaleString('en-AU')}`;
  return `Put ${money(amount)} into ${plan.title}${amount >= plan.cash ? ' (all of your cash)' : ''}? You would keep ${money(Math.max(0, plan.cash - amount))}, and ${money(Math.max(0, plan.remaining - amount))} would still be needed. Money put in is not refunded.`;
}
/** The "Fund now" control: one button that opens the amounts, then a confirm step. Nothing is spent until "Confirm". */
export const V101FundNowChooser: React.FC<{ plan: V101FundPlan; onConfirm: (amount: number) => void; initialOpen?: boolean; initialPicked?: number | null }> = ({ plan, onConfirm, initialOpen, initialPicked }) => {
  const [open, setOpen] = useState(Boolean(initialOpen));
  const [picked, setPicked] = useState<number | null>(initialPicked === undefined ? plan.defaultAmount : initialPicked);
  if (!open) return <button type="button" className="underline ml-2" onClick={() => setOpen(true)} data-testid="v101-fund-open">Fund now</button>;
  return (
    <div className="mt-1 rounded border border-amber-400/50 p-1 space-y-1" data-testid="v101-fund-chooser">
      <div>You have ${plan.cash.toLocaleString('en-AU')}. ${plan.remaining.toLocaleString('en-AU')} is still needed for {plan.title}. Choose an amount:</div>
      <div className="flex flex-wrap gap-1">
        {plan.options.map(o => <button key={o.id} type="button" disabled={!o.affordable} className={`px-2 py-0.5 rounded border ${picked === o.amount ? 'border-amber-300 font-bold' : 'border-slate-500/60'} ${o.affordable ? '' : 'opacity-50'}`} aria-pressed={picked === o.amount} onClick={() => setPicked(o.amount)} data-testid={`v101-fund-${o.id}`}>{o.label}{o.affordable ? '' : ' - not enough cash'}</button>)}
        {plan.options.length === 0 && <span className="opacity-80">Nothing left to fund.</span>}
      </div>
      {picked !== null && v101FundAmountValid(plan, picked) && (
        <div data-testid="v101-fund-confirm">
          <div>{v101FundConfirmText(plan, picked)}</div>
          <button type="button" className="underline" onClick={() => { onConfirm(picked); setOpen(false); }} data-testid="v101-fund-confirm-button">Confirm</button>
          <button type="button" className="underline ml-2" onClick={() => setPicked(null)}>Change amount</button>
        </div>
      )}
      <button type="button" className="underline opacity-80" onClick={() => { setOpen(false); setPicked(plan.defaultAmount); }}>Cancel</button>
    </div>
  );
};

// V10.1 (SECTION 20BI): ---- W5: honest rewards and labels --------------------------------------------------------------------------------------------
/** What a fulfilled request really gives: the group's view of you rises by 12 (no cash, no standing, no unlock). */
export const V101_REWARD_RELATIONSHIP = 'Relationship +12 with this group (no cash). Rival diplomacy weighs it when valuing this region';
export const V101_REWARD_AVOID = 'Relationship +8 with this group if you commit and keep your word (others may disagree)';
/** Reward strings older saves hold, and the true sentence each is shown as. */
const V101_LEGACY_REWARDS: Record<string, string> = {
  'Relationship ↑ · future contract relevance ↑': V101_REWARD_RELATIONSHIP,
  'Relationship ↑↑ · standing opportunities ↑ · future contract relevance ↑': V101_REWARD_RELATIONSHIP,
  'Relationship ↑↑ · regional goodwill ↑': V101_REWARD_RELATIONSHIP,
  'Relationship ↑ with this group (others may disagree)': V101_REWARD_AVOID
};
/** The reward line to show for a request: a stored promise that no rule keeps is shown as what the rules really give. */
export function v101RewardText(stored: unknown): string {
  const text = typeof stored === 'string' ? stored : '';
  return V101_LEGACY_REWARDS[text] || text;
}
/** The word the world systems' round numbers are shown in: "day" in a V10.0+ one-on-one match (the number IS the day), else "round". */
export function v101TimeWord(gameState: unknown): 'day' | 'round' {
  if (!isV100Match(gameState)) return 'round';
  const mode = gameState && typeof gameState === 'object' && typeof (gameState as { selectedMode?: unknown }).selectedMode === 'string' ? (gameState as { selectedMode: string }).selectedMode : null;
  return isTeamModeSelection(mode) ? 'round' : 'day';
}
/** "day" / "round" in a sentence, or "Day" / "Round" at the start of one. */
export function v101TimeWordCap(word: string | null | undefined): string {
  const w = word === 'day' ? 'day' : 'round';
  return w.charAt(0).toUpperCase() + w.slice(1);
}
/** Largest bound on how far a group's regard for the player moves its contracts up or down in the Contracts list. */
export const V101_RELATIONSHIP_RELEVANCE_BOUND = 5;
// <<V101-SLOT WORLD end>>

