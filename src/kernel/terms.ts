// <imports> written by `npm run imports`: do not edit this block
import { kernelNumber, kernelRecord } from './tables';
import { KERNEL_NO_TALENTS, type KernelBoard, type KernelContest, type KernelPlot, type KernelTalents, type KernelTerms } from './state';
import { KERNEL_DECISIONS } from './decisions';
import { CONTEST_AUSTRALIA, CONTEST_RACES, CONTEST_SITES } from './contest';
// </imports>
// What a new match starts with, as data. The match keeps these numbers until it ends (`gameState.matchTerms`), so a later
// version can change them for new matches without touching one that is running.

/**
 * The characters of a one-player match since V11.5: four strengths that weigh about the same. Found with
 * tools/lab/balance.mjs; until V11.4 the Tourist won every match-up and earned twice what the Businessman did.
 */
export const KERNEL_BALANCE: Readonly<Record<string, KernelTalents>> = {
  Tourist: { ...KERNEL_NO_TALENTS, second: 0 },
  Businessman: { ...KERNEL_NO_TALENTS, prize: 1.3, sale: 1.3 },
  Explorer: { ...KERNEL_NO_TALENTS, stride: true, fare: 0.5, find: 1 },
  Scientist: { ...KERNEL_NO_TALENTS, xp: 1.15, sure: 2 }
};
/** The same four where regions are contested: businesses, influence and rising stakes shift what a strength is worth. */
export const KERNEL_CONTEST_BALANCE: Readonly<Record<string, KernelTalents>> = {
  Tourist: { ...KERNEL_BALANCE.Tourist, second: 0.15 },
  Businessman: { ...KERNEL_BALANCE.Businessman, prize: 1.65, sale: 1.65, trade: 0.5, claim: 0 },
  Explorer: { ...KERNEL_BALANCE.Explorer, fare: 0.75, find: 0.5 },
  Scientist: { ...KERNEL_BALANCE.Scientist, xp: 1.2, sure: 1 }
};
/** Days of weather and events both sides see ahead. */
export const KERNEL_DAYS_AHEAD = 3;

/** A character's strengths in a new match, Classic or contested. */
export const kernelNewTalents = (name: string, contested: boolean): KernelTalents => (contested ? KERNEL_CONTEST_BALANCE : KERNEL_BALANCE)[name] ?? KERNEL_NO_TALENTS;
/** The terms of a new one-player match between two characters. */
export function kernelNewTerms(player: string, rival: string, contest: KernelContest | null): KernelTerms {
  return { talents: { player: kernelNewTalents(player, contest !== null), ai: kernelNewTalents(rival, contest !== null) }, forecast: KERNEL_DAYS_AHEAD, ...(contest ? { contest } : {}) };
}

/** `raw` where every value has the kind the model has (a list of numbers is a list of numbers of any length above 0); the model's own value everywhere else. */
function kernelLike<T extends object>(raw: unknown, model: T): T {
  const given = kernelRecord(raw), out: Record<string, unknown> = {};
  const numbers = (value: unknown): value is number[] => Array.isArray(value) && value.length > 0 && value.every(x => typeof x === 'number' && Number.isFinite(x));
  for (const [key, usual] of Object.entries(model)) {
    const value = given[key], list = Array.isArray(usual) || usual === null;
    const fits = list ? numbers(value) || (key === 'extra' && value === null) : typeof value === typeof usual && (typeof value !== 'number' || Number.isFinite(value));
    out[key] = fits ? value : usual;
  }
  return out as T;
}
/** The terms a save brings along: a damaged value becomes the usual one. Undefined = the save has none. */
export function kernelCleanTerms(raw: unknown): KernelTerms | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const given = kernelRecord(raw), talents = kernelRecord(given.talents), contest = kernelRecord(given.contest);
  const known = [CONTEST_AUSTRALIA, CONTEST_SITES, CONTEST_RACES].find(one => one.name === contest.name) ?? CONTEST_AUSTRALIA;
  return {
    talents: { player: kernelLike(talents.player, KERNEL_NO_TALENTS), ai: kernelLike(talents.ai, KERNEL_NO_TALENTS) },
    forecast: Math.max(0, Math.min(7, Math.floor(kernelNumber(given.forecast)))),
    ...(given.contest !== undefined ? { contest: kernelLike(contest, known) } : {})
  };
}
/** The decision a save brings along, when it is one the rulebook knows. */
function kernelCleanAsked(raw: unknown): KernelBoard['asked'] {
  const { kind, region, other, day, seen, player, ai } = kernelRecord(raw);
  if (!KERNEL_DECISIONS.some(one => one.id === kind) || typeof region !== 'string' || typeof day !== 'number') return undefined;
  const answer = (value: unknown): number | undefined => (typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : undefined);
  return { kind: String(kind), region, ...(typeof other === 'string' ? { other } : {}), day, seen: Array.isArray(seen) ? seen.map(String) : [], player: answer(player), ai: answer(ai) };
}
/** The board a save brings along, without entries that are no objects. */
export function kernelCleanBoard(raw: unknown): KernelBoard | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const given = kernelRecord(raw), objects = (list: unknown): Record<string, unknown>[] => (Array.isArray(list) ? list.filter(one => one && typeof one === 'object' && !Array.isArray(one)) : []) as Record<string, unknown>[];
  return {
    skies: objects(given.skies).map(sky => ({ weather: String(sky.weather ?? ''), event: sky.event && typeof sky.event === 'object' ? kernelRecord(sky.event) : null })),
    ...(typeof given.star === 'string' ? { star: given.star } : {}),
    ...(kernelCleanAsked(given.asked) ? { asked: kernelCleanAsked(given.asked) } : {}),
    ...(given.regions !== undefined ? { regions: Object.fromEntries(Object.entries(kernelRecord(given.regions)).filter(([, plot]) => plot && typeof plot === 'object')) as Record<string, KernelPlot> } : {})
  };
}
