// <imports> written by `npm run imports`: do not edit this block
import { type SaveGameData } from './save-load-replay';
import { publicFinanceMark } from '../world/public-finance';
// </imports>
// ============================================================================
// SECTION 20BY: V12.0, A SAVE HOLDS FACTS
// ----------------------------------------------------------------------------
// On the last day of a Full match a save had 690 KB of text. A third of it were summaries the game works out anew on every drawing, and much of the
// rest was one and the same value, written hundreds of times. savedFacts() makes the short form right before a save becomes text (the file and the
// autosave), savedWhole() undoes it right after the text was read, before anything looks at it. A save without the mark `metadata.facts` comes from an
// earlier version and is left alone.
// ============================================================================

/** Summaries of the national systems. The component works them out from the match and puts its own back as soon as a match was loaded. */
export const SAVED_SUMMARIES = ['economicGeographyState', 'stateCapacityState', 'publicFinanceState', 'householdEconomyState'] as const;

type SavedEntry = Record<string, unknown>;
type SavedList = 'events' | 'intents';

/** Every value of an entry of the world's memory, in the order in which it stands in the match. */
const SAVED_ORDER: Record<SavedList, string> = {
  events: 'id,turn,day,sourceSystem,sourceEventId,actorId,teamId,kind,subjectType,subjectId,magnitude,significance,visibility,observers,evidence,before,after,delta,strategicMeaning,affectedDomains,tags,layer,confidence,claimKind,causedByEventId,contributingCauses,rootEventId,reactionDepth,expiresTurn,dedupeKey',
  intents: 'id,sourceEventId,rootEventId,targetSystem,targetActorId,targetTeamId,priority,reason,requestedEvaluation,subjectId,context,timing,expiresTurn,dedupeKey,depth,status,turn,note'
};

/** What nearly every entry says. One that says the same is written without it. */
const SAVED_USUAL: Record<SavedList, (entry: SavedEntry) => SavedEntry> = {
  events: entry => ({
    day: entry.turn, sourceSystem: 'state_delta', sourceEventId: null, actorId: null, teamId: null, visibility: 'public', observers: ['player', 'ai'], before: {}, after: {}, delta: {}, tags: [],
    layer: 'strategic', confidence: 'high', claimKind: 'fact', causedByEventId: null, contributingCauses: [], rootEventId: entry.id, reactionDepth: 0, expiresTurn: null
  }),
  intents: entry => ({ rootEventId: entry.sourceEventId, targetActorId: null, targetTeamId: null, timing: 'immediate', depth: 0, status: 'delivered', note: null })
};

const savedSame = (a: unknown, b: unknown): boolean => a === b || (typeof a === 'object' && typeof b === 'object' && JSON.stringify(a) === JSON.stringify(b));

const savedThin = (list: SavedList, entry: SavedEntry): SavedEntry => {
  const usual = SAVED_USUAL[list](entry);
  return Object.fromEntries(Object.entries(entry).filter(([key, value]) => !(key in usual) || !savedSame(value, usual[key])));
};

const savedFull = (list: SavedList, entry: SavedEntry): SavedEntry => {
  const all = { ...SAVED_USUAL[list](entry), ...entry };
  return Object.fromEntries(SAVED_ORDER[list].split(',').map(key => [key, all[key]]));
};

/** The short form of a save, for the text only. What it holds is not changed: the match goes on with its own. */
export function savedFacts(save: SaveGameData): SaveGameData {
  const match = save.gameState as unknown as Record<string, any> | null | undefined;
  if (!match || !save.metadata) return save;
  const short: Record<string, any> = { ...match }, world = match.worldReaction, finance = match.publicFinance;
  for (const key of SAVED_SUMMARIES) delete short[key];
  if (finance && typeof finance.lastInputHash === 'string') short.publicFinance = { ...finance, lastInputHash: publicFinanceMark(finance.lastInputHash) };
  // Only lists whose every entry has all its values: nothing may come back that was not there.
  const thin = (['events', 'intents'] as const).filter(list => Array.isArray(world?.[list]) && world[list].every((entry: SavedEntry) => Object.keys(entry).join(',') === SAVED_ORDER[list]));
  if (thin.length > 0) short.worldReaction = { ...world, ...Object.fromEntries(thin.map(list => [list, world[list].map((entry: SavedEntry) => savedThin(list, entry))])) };
  // A message that is loaded counts as unread and passing unless it says otherwise, and none of them pops up again.
  const messages = Array.isArray(save.notifications) ? save.notifications.map(message => {
    const { read, persistent, toastHidden: _hidden, ...rest } = message as unknown as Record<string, unknown>;
    return { ...rest, ...(read ? { read } : {}), ...(persistent ? { persistent } : {}) };
  }) : save.notifications;
  return { ...save, metadata: { ...save.metadata, facts: { version: 1, thin } }, gameState: short, notifications: messages } as unknown as SaveGameData;
}

/** A save that was read, with everything back that savedFacts() left out of the world's memory. */
export function savedWhole<T>(raw: T): T {
  const save = raw as Record<string, any> | null, world = save?.gameState?.worldReaction, thin = save?.metadata?.facts?.thin;
  if (!world || !Array.isArray(thin)) return raw;
  const lists = (['events', 'intents'] as const).filter(list => thin.includes(list) && Array.isArray(world[list]));
  if (lists.length === 0) return raw;
  const whole = Object.fromEntries(lists.map(list => [list, world[list].filter((entry: unknown) => entry && typeof entry === 'object').map((entry: SavedEntry) => savedFull(list, entry))]));
  return { ...save, gameState: { ...save!.gameState, worldReaction: { ...world, ...whole } } } as unknown as T;
}
