// <imports> written by `npm run imports`: do not edit this block
import { type AtlasField, type AtlasPage, type AtlasPagePart, type AtlasRow } from '../../atlas/types';
import { type KernelState } from '../../kernel/state';
import { kernelFare } from '../../kernel/play';
import { type KernelChronicle } from '../../kernel/chronicle';
import { type Delegation, type Mandate, mandateLands } from '../../mind/mandate';
import { atlasCash, atlasMany, atlasStakes } from '../play/atlas-quotes';
import { atlasRegionName } from '../play/atlas-view';
import { type AtlasAim, atlasWantsLand } from '../play/atlas-aim';
import { pilotCaps, type PilotDraft, pilotEnding, pilotLog, pilotMandate, pilotRegions } from '../play/atlas-pilot';
import { type Known } from '../play/atlas-known';
// </imports>
// The Co-Pilot's window: what it should do, until when, its limits, what ends it early, and what it would do first. The Adviser's tab has the
// short form of the same thing ("Play for me"); both fill in one draft and make one mandate (atlas-pilot.ts).

export interface PilotPageScene {
  readonly s: KernelState;
  readonly past: KernelChronicle;
  readonly rival: string;
  /** Why nothing can be handed over now, '' = it can. */
  readonly wait: string;
  /** The stake that was chosen on the map. */
  readonly stake: number | null;
  readonly aim: AtlasAim | null;
  readonly told: Delegation;
  readonly known: Known | null;
  /** Something of the older play page would act by itself there. */
  readonly rests: boolean;
  /** What it would do first under a mandate, in the words of the map's buttons. */
  readonly preview: (mandate: Mandate) => readonly AtlasRow[];
}

const PILOT_CHANCES: readonly (readonly [number, string])[] = [[0.05, '5 points'], [0.1, '10 points'], [0.2, '20 points'], [0, 'Never']];
const PILOT_FLOORS: readonly (readonly [number, string])[] = [[0.5, 'Half of today’s'], [0.25, 'A quarter'], [0, 'Never']];
const pilotPicked = <K extends number>(key: string, label: string, value: K, options: readonly (readonly [K, string])[], text?: string): AtlasField => ({ kind: 'segments', key, label, value: String(value), options: options.map(([n, says]) => ({ value: String(n), label: says })), ...(text ? { text } : {}) });

export function pageOfPilot(scene: PilotPageScene, draft: PilotDraft): AtlasPage {
  const { s, rival, wait, told, aim } = scene, close = { key: 'close', title: 'Close', style: 'plain' as const };
  if (told.run && !told.run.over) return {
    name: 'pilot', title: 'Co-Pilot', parts: [{ key: 'log', title: `It is playing for you, day ${s.day}`, blocks: pilotLog(scene, told.run, 30) }],
    actions: [{ key: 'take-over', title: 'Take back control', style: 'main', first: true }, close]
  };
  const cash = Math.max(0, Math.floor(s.sides[0].cash / 50) * 50), regions = pilotRegions(s, aim), left = s.rules.totalDays - s.day, ended = told.run?.over && told.run.over.day >= s.day - 1 ? told.run : null;
  const task = draft.task === 'region' && regions.length === 0 ? 'play' : draft.task, mandate = pilotMandate(scene, { ...draft, task }), days = [1, 2, 3, 7].filter(n => n < left), money = task === 'money', blocked = s.over ? 'The match is over' : wait !== '' ? wait : undefined;
  const lands = mandateLands(s) || atlasWantsLand(aim), first = blocked === undefined ? scene.preview(mandate) : [], { options } = atlasStakes(s, scene.stake), kept = Math.min(cash, mandate.keep), most = s.rules.extraAllowed && s.rules.limited ? s.rules.extraMax : 0;
  const parts: AtlasPagePart[] = [
    ...(ended ? [{ key: 'ended', title: pilotEnding(scene, ended), blocks: pilotLog(scene, ended, 12) }] : []),
    ...(told.order ? [{ key: 'order', blocks: [{ kind: 'text' as const, text: pilotOrderText(s, told.order) }] }] : []),
    { key: 'task', fields: [
      { kind: 'picks', key: 'task', label: 'What it should do', value: task, options: [
        { value: 'play', title: 'Play my days', text: 'Every action, as the Adviser would.' },
        { value: 'region', title: 'Win a region', text: 'That region comes first. With what is left it plays as the Adviser would.', ...(regions.length > 0 ? {} : { blocked: lands ? 'There is no region to win for it now.' : 'Holding regions brings nothing in this match.' }) },
        { value: 'money', title: 'Look after my money', text: 'You play. At the end of each of your days it sells what you carry, pays back loans and works with actions you left.' }
      ] },
      ...(task === 'region' ? [{ kind: 'list' as const, key: 'region', label: 'Region', value: String(mandate.region), options: regions.map(r => ({ value: String(r), label: `${atlasRegionName(s, r)}${r === s.sides[0].region ? ', where you are' : `, ${atlasFare(s, r)}`}` })) }] : []),
      pilotPicked('days', money ? 'For' : 'Play for', days.includes(draft.days) ? draft.days : 0, [...days.map((n): readonly [number, string] => [n, atlasMany(n, 'day')]), [0, left === 1 ? 'Today' : 'To the end']])
    ] },
    { key: 'limits', title: 'Its limits', fields: [
      ...(money ? [] : [{ kind: 'segments' as const, key: 'stake', label: 'Stake at most', value: String(mandate.stake), options: pilotCaps(options) }]),
      ...(task === 'region' && cash >= 200 ? [{ kind: 'range' as const, key: 'budget', label: 'Spend on it at most', text: 'What its moves bring in between is counted against it.', value: Math.min(cash, mandate.budget), min: 100, max: Math.max(200, Math.ceil(cash / 100) * 100), step: 100, shown: atlasCash(mandate.budget) }] : []),
      ...(cash >= 100 ? [{ kind: 'range' as const, key: 'keep', label: 'Always keep', text: `It cannot use this much of your cash.${draft.keep === null && kept > 0 ? ' That is what you usually leave alone.' : ''}`, value: kept, min: 0, max: cash, step: 50, shown: atlasCash(kept) }] : []),
      ...(money ? (s.rules.limited ? [pilotPicked('spare', 'Actions for wages', Math.min(s.rules.actions[0], draft.spare), Array.from({ length: s.rules.actions[0] + 1 }, (_, n): readonly [number, string] => [n, n === 0 ? 'None' : String(n)]), 'At most this many of the actions you left, each day.')] : [])
        : most > 0 ? [pilotPicked('extra', 'Extra actions', Math.min(most, draft.extra), Array.from({ length: most + 1 }, (_, n): readonly [number, string] => [n, n === 0 ? 'None' : String(n)]), 'It may buy up to this many a day.')] : []),
      ...(money ? [] : [{ kind: 'switch' as const, key: 'borrow', label: 'It may borrow', text: 'Only when the cash is not enough for any attempt.', on: draft.borrow }])
    ] },
    ...(money ? [] : [{ key: 'stops', title: 'It hands back early', fields: [
      pilotPicked('floor', 'When your cash falls below', draft.floor, PILOT_FLOORS),
      ...(s.rules.duel ? [pilotPicked('chance', 'When your win chance falls by', draft.chance, PILOT_CHANCES)] : []),
      ...(mandateLands(s) && s.rules.duel ? [{ kind: 'switch' as const, key: 'land', label: `When ${rival} takes a region from you`, on: draft.land }] : [])
    ] }]),
    ...(scene.rests ? [{ key: 'rests', blocks: [{ kind: 'text' as const, text: 'The automation you set up on the older play page rests here. On the map nothing plays for you except what you hand over in this window.' }] }] : []),
    ...(blocked === undefined ? [{ key: 'first', title: money ? 'What it would do tonight' : 'What it would do first', blocks: [first.length > 0 ? { kind: 'facts' as const, rows: first } : { kind: 'text' as const, text: money ? 'Nothing tonight.' : 'Nothing today: it would end the day.' }, ...(money ? [] : [{ kind: 'text' as const, text: 'Each move is worked out again right before it is made.' }])] }] : [])
  ];
  return { name: 'pilot', title: 'Co-Pilot', wide: true, parts, actions: [
    { key: 'go', title: money ? told.order ? 'Change the order' : 'Give the order' : 'Hand over', style: 'main', ...(blocked === undefined ? {} : { blocked }) },
    ...(told.order ? [{ key: 'order-off', title: 'End the order' }] : []), close
  ] };
}
const atlasFare = (s: KernelState, region: number): string => { const fare = kernelFare(s, 0, region); return fare > 0 ? `${atlasCash(fare)} fare` : 'free trip'; };
/** The standing order in one sentence. */
export const pilotOrderText = (s: KernelState, order: Mandate): string => `Standing order until day ${Math.min(order.until, s.rules.totalDays - 1)}: at the end of each of your days it sells what you carry${order.actions > 0 ? `, pays back loans and works with up to ${atlasMany(order.actions, 'action')} you left` : ' and pays back loans'}.`;
