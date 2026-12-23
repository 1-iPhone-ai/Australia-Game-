// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { type AiMemoriesByActor, type AiRelationship } from '../rival/memory';
import { MINIMUM_WAGER, REGIONS, SEASON_EFFECTS, WEATHER_EFFECTS } from '../data/regions-challenges-goods';
import { computeChallengeRewardCore } from '../data/types';
import { getActorStats } from './economy-and-teams';
import { type CoPilotActionCandidate } from '../assistants/co-pilot';
import { type GameIntelligenceAnswer, type GameIntelligenceEvidence, nextIntelligenceAnswerId } from '../screens/play-experience';
import { type ContentTheme } from './scenarios-and-dilemmas';
import { challengeBoardRotationIndex, type ChallengeContentSettingsLike, computeChallengeBoard, isChallengeBoardActive } from './challenge-expansion';
import { v101WagerStep } from '../screens/play-screen-v101';
import { kernelCharacter, type KernelTalents, kernelTalentsOf } from '../../kernel/state';
// </imports>
// ============================================================================
// SECTION 20AH: V9.6 CHALLENGE DECISION SYSTEM — A CHALLENGE IS A DECISION, NOT A DICE ROLL
// ----------------------------------------------------------------------------
// With `challengeApproachesEnabled` on, every challenge offers 2–3 APPROACHES. Each approach
// names the stat it tests, shifts the difficulty, pays its own reward multiplier, costs its own
// failure share (and sometimes an up-front fee) and carries SIDE EFFECTS: regional reputation,
// an item, an unlocked follow-up challenge, a change in how the rival AI sees you, or a debuff.
//
//   • ChallengeDefinition replaces the inline {name, difficulty, reward, type} shape. The 32
//     V9.5 challenges are converted (toChallengeDefinition / toLegacyChallenge) and keep their
//     names, so completion logs, mastery and Grand Tour progress are untouched.
//   • Regional REPUTATION (0–100, missing = 50) lives on each actor. It moves challenge odds
//     (±10%), shop prices (±10%) and how strongly regional events affect you in that region.
//   • CHALLENGE CHAINS: ten multi-step chains rooted in the existing 32 challenges, five of them
//     crossing regions. Hidden follow-ups appear once the previous steps are done.
//   • The rival AI picks approaches from its own stats, personality, mood and remembered rivalry;
//     every approach choice is committed to AI memory so opponent belief models learn your style.
//   • Co-Pilot proposes the best approach (canonical `challenge_approach` action) and Ask-the-Game
//     answers "which approach / what chains / my reputation" questions.
//
// With the flag OFF nothing here runs: challenges, odds and payouts are exactly V9.5.
// All randomness is the existing named RNG stream system ('Combat' for the human roll, the AI's
// stream for the AI, 'Challenges' inside the canonical reducer). No Math.random.
// ============================================================================

export type ChallengeStat = 'strength' | 'charisma' | 'luck' | 'intelligence';
export const CHALLENGE_STAT_LABEL: Readonly<Record<ChallengeStat, string>> = { strength: 'Strength', charisma: 'Charisma', luck: 'Luck', intelligence: 'Intelligence' };
export const CHALLENGE_STAT_ICON: Readonly<Record<ChallengeStat, string>> = { strength: '💪', charisma: '🗣️', luck: '🍀', intelligence: '🧠' };

export type ChallengeRegionCode = 'NSW' | 'VIC' | 'QLD' | 'WA' | 'SA' | 'TAS' | 'NT' | 'ACT';
export const CHALLENGE_REGION_CODES: readonly ChallengeRegionCode[] = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'NT', 'ACT'];
export function isChallengeRegionCode(value: unknown): value is ChallengeRegionCode {
  return typeof value === 'string' && (CHALLENGE_REGION_CODES as readonly string[]).includes(value);
}

export type ChallengeTypeTag = 'physical' | 'social' | 'educational' | 'wildlife' | 'cultural' | 'culinary' | 'adventure';
export const CHALLENGE_TYPE_TAGS: readonly ChallengeTypeTag[] = ['physical', 'social', 'educational', 'wildlife', 'cultural', 'culinary', 'adventure'];
/** The four V9.5 types the legacy odds formula and the weather / season / event modifiers understand. */
export type LegacyChallengeType = 'physical' | 'social' | 'educational' | 'wildlife';
export const LEGACY_TYPE_FOR_TAG: Readonly<Record<ChallengeTypeTag, LegacyChallengeType>> = {
  physical: 'physical', social: 'social', educational: 'educational', wildlife: 'wildlife',
  cultural: 'educational', culinary: 'social', adventure: 'physical'
};
export function isChallengeTypeTag(value: unknown): value is ChallengeTypeTag {
  return typeof value === 'string' && (CHALLENGE_TYPE_TAGS as readonly string[]).includes(value);
}
/** The stat the V9.5 formula reads for a challenge type (physical→STR, social→CHA, wildlife→LCK, anything else→INT). */
export function legacyStatForType(type: string): ChallengeStat {
  return type === 'physical' ? 'strength' : type === 'social' ? 'charisma' : type === 'wildlife' ? 'luck' : 'intelligence';
}

export type ChallengeApproachStyle = 'bold' | 'steady' | 'social' | 'clever';
export const APPROACH_STYLE_LABEL: Readonly<Record<ChallengeApproachStyle, string>> = { bold: 'Bold', steady: 'Steady', social: 'Social', clever: 'Clever' };
export const APPROACH_STYLE_ICON: Readonly<Record<ChallengeApproachStyle, string>> = { bold: '🔥', steady: '🛡️', social: '🤝', clever: '🎲' };
export type ChallengeEffectTrigger = 'success' | 'failure' | 'always';
export type ChallengeDebuffId = 'injury' | 'exhaustion' | 'bad_press';
export const CHALLENGE_DEBUFFS: Readonly<Record<ChallengeDebuffId, { label: string; icon: string; description: string; penalty: number; stat: ChallengeStat | null }>> = {
  injury: { label: 'Injured', icon: '🩹', description: '−10% on Strength approaches while it lasts.', penalty: 0.10, stat: 'strength' },
  exhaustion: { label: 'Exhausted', icon: '😮‍💨', description: '−5% on every approach while it lasts.', penalty: 0.05, stat: null },
  bad_press: { label: 'Bad press', icon: '📰', description: '−8% on Charisma approaches while it lasts.', penalty: 0.08, stat: 'charisma' }
};
export function isChallengeDebuffId(value: unknown): value is ChallengeDebuffId {
  return value === 'injury' || value === 'exhaustion' || value === 'bad_press';
}
export type ApproachRelationshipField = 'trust' | 'respect' | 'rivalry' | 'grievance' | 'gratitude';

export type ChallengeSideEffect =
  | { readonly kind: 'reputation'; readonly region: ChallengeRegionCode; readonly delta: number; readonly on: ChallengeEffectTrigger }
  | { readonly kind: 'item'; readonly item: string; readonly on: ChallengeEffectTrigger }
  | { readonly kind: 'unlock'; readonly challengeId: string; readonly on: ChallengeEffectTrigger }
  | { readonly kind: 'relationship'; readonly field: ApproachRelationshipField; readonly delta: number; readonly on: ChallengeEffectTrigger }
  | { readonly kind: 'debuff'; readonly debuff: ChallengeDebuffId; readonly days: number; readonly on: ChallengeEffectTrigger };

export interface ChallengeApproach {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly stat: ChallengeStat;
  readonly style: ChallengeApproachStyle;
  /** Added to the challenge difficulty for this approach's odds (−1 easier … +1 harder). */
  readonly difficultyShift: number;
  readonly rewardMultiplier: number;
  /** Money paid whatever the outcome (guide fees, gear hire, permits). */
  readonly upfrontCost: number;
  /** Share of the wager lost on failure (1 = the whole wager). */
  readonly failureWagerShare: number;
  readonly sideEffects: readonly ChallengeSideEffect[];
}

export type ChallengeDefinitionSource = 'legacy' | 'chain' | 'authored' | 'generated';

export interface ChallengeDefinition {
  readonly id: string;
  readonly name: string;
  readonly region: ChallengeRegionCode;
  readonly difficulty: 1 | 2 | 3;
  /** The V9.5 reward multiplier (used whenever approaches are off). */
  readonly reward: number;
  readonly type: ChallengeTypeTag;
  readonly approaches: readonly ChallengeApproach[];
  readonly source: ChallengeDefinitionSource;
  /** Follow-ups stay off the board until a chain step or an approach side effect unlocks them. */
  readonly hiddenUntilUnlocked: boolean;
  readonly blurb?: string;
  readonly tags?: readonly string[];
}

/** The inline shape V9.5 code passes around ({name, difficulty, reward, type}). */
export interface LegacyChallengeShape {
  name: string;
  difficulty: number;
  reward: number;
  type: string;
  challengeId?: string;
  tag?: ChallengeTypeTag;
}

export function challengeSlug(text: string): string {
  return String(text || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
}
export function challengeIdFor(region: string, name: string): string {
  return `${String(region || '').toLowerCase()}_${challengeSlug(name)}`;
}

// ---- Authoring helpers --------------------------------------------------------------------------------
export const fxRep = (region: ChallengeRegionCode, delta: number, on: ChallengeEffectTrigger = 'success'): ChallengeSideEffect => ({ kind: 'reputation', region, delta, on });
export const fxItem = (item: string, on: ChallengeEffectTrigger = 'success'): ChallengeSideEffect => ({ kind: 'item', item, on });
const fxUnlock = (challengeId: string, on: ChallengeEffectTrigger = 'success'): ChallengeSideEffect => ({ kind: 'unlock', challengeId, on });
const fxRel = (field: ApproachRelationshipField, delta: number, on: ChallengeEffectTrigger = 'success'): ChallengeSideEffect => ({ kind: 'relationship', field, delta, on });
export const fxDebuff = (debuff: ChallengeDebuffId, days: number, on: ChallengeEffectTrigger = 'failure'): ChallengeSideEffect => ({ kind: 'debuff', debuff, days, on });
/** Positional approach factory: id, label, stat, style, difficultyShift, reward, upfrontCost, failureShare, sideEffects, description. */
export function apx(id: string, label: string, stat: ChallengeStat, style: ChallengeApproachStyle, shift: number, reward: number, cost: number, fail: number, fx: readonly ChallengeSideEffect[], text: string): ChallengeApproach {
  return { id, label, description: text, stat, style, difficultyShift: shift, rewardMultiplier: reward, upfrontCost: cost, failureWagerShare: fail, sideEffects: fx };
}

// ---- Hand-written approaches for the 32 V9.5 challenges (keyed by their unchanged names) ---------------
export const LEGACY_CHALLENGE_APPROACHES: Readonly<Record<string, readonly ChallengeApproach[]>> = {
  // QLD
  'Surf at Gold Coast': [
    apx('snapper', 'Paddle out at Snapper Rocks', 'strength', 'bold', 0.5, 2.2, 0, 1, [fxRep('QLD', 2), fxDebuff('exhaustion', 1)], 'Take on the Superbank in front of the pros. Big payout if you hold your own.'),
    apx('school', 'Take a surf-school lesson', 'intelligence', 'steady', -0.6, 1.4, 60, 0.5, [fxRep('QLD', 1)], 'Soft boards, a patient instructor and gentle Currumbin whitewash.'),
    apx('locals', "Join the locals' dawn session", 'charisma', 'social', 0, 1.8, 0, 1, [fxRep('QLD', 4), fxRep('QLD', -1, 'failure'), fxUnlock("qld_drive_the_kgari_fraser_island_beach_highway")], 'Earn a wave with good manners — and maybe hear about K\'gari.')
  ],
  'Feed kangaroos': [
    apx('paddock', 'Wander into the paddock', 'luck', 'bold', 0.3, 1.8, 0, 1, [fxDebuff('injury', 1)], 'No keeper, no rules — a big buck might not appreciate it.'),
    apx('keeper', 'Book a keeper session', 'intelligence', 'steady', -0.6, 1.2, 40, 0.5, [fxRep('QLD', 1)], 'Learn what to feed, where to stand and how to read a mob.'),
    apx('volunteer', 'Help the sanctuary volunteers', 'charisma', 'social', 0, 1.5, 0, 0.8, [fxRep('QLD', 3), fxRel('respect', 2)], 'Morning feed rounds at a wildlife rescue — word gets around.')
  ],
  'Tour Great Barrier Reef': [
    apx('freedive', 'Free-dive the outer reef', 'strength', 'bold', 0.6, 3.0, 0, 1, [fxItem('Coral'), fxDebuff('injury', 2)], 'No tank, no guide — just you, the drop-off and your lungs.'),
    apx('biologist', 'Go with a marine biologist', 'intelligence', 'steady', -0.5, 2.0, 120, 0.6, [fxRep('QLD', 2), fxItem('Coral')], 'A citizen-science trip logging coral health on Agincourt Reef.'),
    apx('glassboat', 'Glass-bottom boat with a tour group', 'charisma', 'social', -0.2, 2.2, 0, 0.8, [fxRep('QLD', 3)], 'Chat your way onto the best seat and the skipper\'s favourite bommie.')
  ],
  'Explore Daintree Rainforest': [
    apx('bushbash', 'Bush-bash off the boardwalk', 'strength', 'bold', 0.5, 3.5, 0, 1, [fxRel('respect', 2), fxDebuff('injury', 2)], 'Push into the oldest rainforest on Earth without a track.'),
    apx('kukuyalanji', 'Walk with a Kuku Yalanji guide', 'intelligence', 'steady', -0.7, 2.4, 150, 0.5, [fxRep('QLD', 5)], 'Bush tucker, healing plants and Dreaming stories of Mossman Gorge.'),
    apx('spotlight', 'Night spotlighting for cassowaries', 'luck', 'clever', 0, 3.0, 0, 0.8, [fxRep('QLD', 2)], 'Wait quietly by the creek and hope the rarest bird shows up.')
  ],
  // NSW
  'Visit Sydney Opera House': [
    apx('backstage', 'Bluff your way backstage', 'charisma', 'bold', 0.6, 2.0, 0, 1, [fxDebuff('bad_press', 2), fxRep('NSW', -3, 'failure')], 'Talk your way past security for a look at the Joan Sutherland stage.'),
    apx('architecture', 'Take the architecture tour', 'intelligence', 'steady', -0.6, 1.2, 45, 0.5, [fxRep('NSW', 1)], 'Utzon\'s sails, the ribbed ceilings and the story of the design.'),
    apx('busk', 'Busk on the forecourt', 'charisma', 'social', 0, 1.6, 0, 0.8, [fxRep('NSW', 3), fxRel('respect', 1)], 'Win over the harbour-side crowd with a song.')
  ],
  'Make a rock carving': [
    apx('improvise', 'Improvise on a sandstone slab', 'luck', 'bold', 0.4, 2.5, 0, 1, [fxRep('NSW', -2, 'failure')], 'Carve without guidance and hope it turns out respectful and right.'),
    apx('workshop', 'Book a Dharug cultural workshop', 'intelligence', 'steady', -0.6, 1.6, 80, 0.5, [fxRep('NSW', 4)], 'Learn engraving techniques and protocol from a Dharug artist.'),
    apx('artgroup', 'Carve alongside the community art group', 'charisma', 'social', -0.1, 1.9, 0, 0.8, [fxRep('NSW', 3)], 'A Saturday session with locals — share tools and stories.')
  ],
  'Tour the Blue Mountains': [
    apx('hike', 'Hike it', 'strength', 'bold', 0.3, 2.8, 0, 1, [fxDebuff('injury', 2)], 'Take the Giant Stairway on foot. High reward, but a slip leaves you injured.'),
    apx('guide', 'Hire a guide', 'intelligence', 'steady', -0.8, 1.8, 100, 0.4, [fxUnlock('nsw_walk_the_grand_canyon_track')], 'Safe, paid and informative — and guides know the trails tourists miss.'),
    apx('tourgroup', 'Join a tour group', 'charisma', 'social', -0.3, 2.1, 0, 0.8, [fxRep('NSW', 4)], 'A moderate reward, good company and a better name in New South Wales.')
  ],
  'Surf at Bondi Beach': [
    apx('rip', "Charge the Backpackers' Express rip", 'strength', 'bold', 0.6, 2.1, 0, 1, [fxDebuff('injury', 1), fxRep('NSW', -1, 'failure')], 'The fastest way out the back — if the lifeguards don\'t have to fetch you.'),
    apx('flags', 'Surf between the flags', 'intelligence', 'steady', -0.6, 1.3, 0, 0.5, [fxRep('NSW', 1)], 'Patrolled, predictable and perfectly respectable.'),
    apx('crew', 'Paddle out with the Bondi crew', 'charisma', 'social', 0, 1.6, 0, 0.8, [fxRep('NSW', 3)], 'Share the North Bondi peak with the regulars.')
  ],
  // VIC
  'Tour Great Ocean Road': [
    apx('overnight', 'Drive it overnight in one go', 'luck', 'bold', 0.5, 2.6, 0, 1, [fxDebuff('exhaustion', 2)], 'Torquay to Warrnambool before breakfast — tiring and risky.'),
    apx('heritage', 'Hire a heritage guide', 'intelligence', 'steady', -0.7, 1.6, 90, 0.5, [fxRep('VIC', 2)], 'Learn how returned soldiers built the road by hand.'),
    apx('coach', 'Ride the coach with backpackers', 'charisma', 'social', -0.2, 1.9, 0, 0.8, [fxRep('VIC', 3)], 'Cheap, cheerful and full of new friends.')
  ],
  'Visit Melbourne Museum': [
    apx('sprint', 'Sprint every gallery before close', 'luck', 'bold', 0.4, 1.9, 0, 1, [fxDebuff('exhaustion', 1)], 'Phar Lap, the dinosaurs and the forest gallery in one frantic hour.'),
    apx('curator', 'Attend the curator talk', 'intelligence', 'steady', -0.6, 1.2, 30, 0.5, [fxRep('VIC', 1)], 'Hear the stories behind the Bunjilaka Aboriginal Cultural Centre.'),
    apx('members', "Join the members' night", 'charisma', 'social', 0, 1.5, 0, 0.8, [fxRep('VIC', 3)], 'Mingle with Melbourne\'s museum regulars after hours.')
  ],
  'Wine tasting tour': [
    apx('blind', 'Taste blind and call the vintages', 'luck', 'bold', 0.5, 2.3, 0, 1, [fxDebuff('bad_press', 1)], 'Name the Yarra Valley pinot by nose alone — or look silly.'),
    apx('sommelier', 'Hire a sommelier', 'intelligence', 'steady', -0.5, 1.4, 70, 0.5, [fxItem('Wine')], 'Structured tasting notes and a case to take home.'),
    apx('cellardoor', 'Charm the cellar door', 'charisma', 'social', 0, 1.7, 0, 0.8, [fxRep('VIC', 3)], 'Friendly questions open the back-vintage bottles.')
  ],
  'Explore Grampians National Park': [
    apx('freeclimb', 'Free-climb the Pinnacle route', 'strength', 'bold', 0.5, 3.4, 0, 1, [fxRel('respect', 2), fxDebuff('injury', 3)], 'Gariwerd\'s sandstone at its steepest. Glory or a long recovery.'),
    apx('instructor', 'Book a climbing instructor', 'intelligence', 'steady', -0.7, 2.2, 140, 0.5, [fxRep('VIC', 2)], 'Ropes, a belay and a route matched to your skill.'),
    apx('club', 'Hike with the bushwalking club', 'charisma', 'social', -0.2, 2.6, 0, 0.8, [fxRep('VIC', 4)], 'Mackenzie Falls and the Balconies with experienced locals.')
  ],
  // TAS
  'Hike Cradle Mountain': [
    apx('onepush', 'Summit in one push', 'strength', 'bold', 0.4, 3.3, 0, 1, [fxDebuff('injury', 2), fxDebuff('exhaustion', 1)], 'Dove Lake to the summit boulders and back before the weather turns.'),
    apx('parksguide', 'Hire a Tasmania Parks guide', 'intelligence', 'steady', -0.7, 2.1, 130, 0.5, [fxRep('TAS', 3)], 'Wombats, pencil pines and a guide who reads the clouds.'),
    apx('window', 'Wait for a weather window', 'luck', 'clever', -0.2, 2.6, 0, 0.8, [fxRep('TAS', 1)], 'Patience — and luck — decide Cradle Mountain.')
  ],
  'Visit Port Arthur': [
    apx('ghost', 'Take the midnight ghost tour', 'luck', 'bold', 0.4, 2.0, 0, 1, [fxDebuff('exhaustion', 1)], 'Lantern-lit ruins and the convict stories that never left.'),
    apx('archive', 'Study the convict archive', 'intelligence', 'steady', -0.5, 1.2, 0, 0.5, [fxRep('TAS', 2)], 'Trace a single convict\'s life through the records.'),
    apx('heritage', 'Volunteer at the heritage site', 'charisma', 'social', 0, 1.4, 0, 0.8, [fxRep('TAS', 4)], 'Help with conservation work and meet the historians.')
  ],
  'Spot Tasmanian Devils': [
    apx('stakeout', 'Stake out the forest alone at night', 'luck', 'bold', 0.5, 2.8, 0, 1, [fxDebuff('exhaustion', 2)], 'Cold, dark and very quiet — until the screeching starts.'),
    apx('survey', 'Join a conservation spotlight survey', 'intelligence', 'steady', -0.6, 1.7, 60, 0.5, [fxRep('TAS', 3), fxRel('respect', 2)], 'Help count devils for the Save the Tasmanian Devil Program.'),
    apx('farmers', 'Ask the farmers where they roam', 'charisma', 'social', 0, 2.1, 0, 0.8, [fxRep('TAS', 2)], 'Locals know which paddock the devils raid.')
  ],
  'Tour MONA Art Museum': [
    apx('partydeck', "Ride the ferry's party deck", 'charisma', 'bold', 0.5, 2.0, 0, 1, [fxDebuff('bad_press', 1)], 'Arrive loud, leave legendary — or leave a bad impression.'),
    apx('odevice', 'Use the O device for every work', 'intelligence', 'steady', -0.5, 1.3, 0, 0.5, [fxRep('TAS', 1)], 'Read every artist interview in David Walsh\'s underground maze.'),
    apx('festival', 'Join the Mona Foma crowd', 'charisma', 'social', 0, 1.6, 0, 0.8, [fxRep('TAS', 3)], 'Experimental music, art and a very Hobart night out.')
  ],
  // SA
  'Wine tour in Barossa Valley': [
    apx('cycle', 'Cycle the cellar doors', 'strength', 'bold', 0.4, 2.2, 0, 1, [fxDebuff('exhaustion', 1)], 'The Barossa Trail by bike — scenic, hilly and warm.'),
    apx('masterclass', "Book a winemaker's masterclass", 'intelligence', 'steady', -0.6, 1.4, 80, 0.5, [fxItem('Wine')], 'Old-vine shiraz from barrel to bottle.'),
    apx('vintage', 'Join the vintage festival crowd', 'charisma', 'social', 0, 1.7, 0, 0.8, [fxRep('SA', 3)], 'Grape stomping and long tables in Tanunda.')
  ],
  'Explore Adelaide Central Market': [
    apx('haggle', 'Haggle every stall', 'charisma', 'bold', 0.5, 1.9, 0, 1, [fxDebuff('bad_press', 1), fxRep('SA', -2, 'failure')], 'Great deals — if the stallholders find it charming.'),
    apx('foodmap', "Follow a food-writer's map", 'intelligence', 'steady', -0.6, 1.1, 0, 0.5, [fxRep('SA', 1)], 'Fritz, yiros and the best bienenstich in town.'),
    apx('stallholders', 'Chat with the stallholders', 'charisma', 'social', -0.2, 1.4, 0, 0.8, [fxRep('SA', 3), fxUnlock('sa_trace_the_ochre_pits_of_the_flinders_ranges')], 'They\'ll tell you about the Flinders Ranges if you ask nicely.')
  ],
  'Visit Kangaroo Island': [
    apx('selfdrive', 'Self-drive the gravel roads', 'luck', 'bold', 0.5, 2.6, 0, 1, [fxDebuff('exhaustion', 1)], 'Remarkable Rocks to Seal Bay on unsealed roads.'),
    apx('naturalist', 'Book a naturalist tour', 'intelligence', 'steady', -0.6, 1.7, 90, 0.5, [fxRep('SA', 2)], 'Sea lions, echidnas and the island\'s bushfire recovery story.'),
    apx('farmstay', 'Stay with a farming family', 'charisma', 'social', 0, 2.0, 0, 0.8, [fxRep('SA', 4)], 'Ligurian bees, sheep and island hospitality.')
  ],
  'Dive with Great White Sharks': [
    apx('cageless', 'Go cageless with the operators', 'strength', 'bold', 0.6, 3.8, 0, 1, [fxRel('rivalry', 3), fxRel('respect', 3), fxDebuff('injury', 3)], 'Neptune Islands, no bars. The rival will hear about this either way.'),
    apx('cage', 'Cage dive with a licensed crew', 'intelligence', 'steady', -0.7, 2.5, 160, 0.5, [fxRep('SA', 2)], 'Port Lincoln\'s licensed operators keep you safe and the sharks wild.'),
    apx('documentary', 'Film it for the documentary team', 'luck', 'clever', 0, 3.1, 0, 0.8, [fxRep('SA', 2), fxRel('rivalry', 2)], 'Get the shot of the season — luck decides whether the shark cooperates.')
  ],
  // WA
  'Explore Pinnacles Desert': [
    apx('midday', 'Trek out at midday', 'strength', 'bold', 0.5, 2.6, 0, 1, [fxDebuff('exhaustion', 2)], 'Limestone spires in 40°C heat — no shade, big story.'),
    apx('stargazing', 'Join a stargazing tour', 'intelligence', 'steady', -0.6, 1.6, 70, 0.5, [fxRep('WA', 2)], 'The Milky Way above Nambung National Park with an astronomer.'),
    apx('cameraclub', 'Photograph it with the camera club', 'charisma', 'social', -0.2, 1.9, 0, 0.8, [fxRep('WA', 3)], 'Golden-hour shots and swapped lenses with Perth photographers.')
  ],
  'Swim with whale sharks': [
    apx('ahead', 'Jump in ahead of the spotter', 'strength', 'bold', 0.5, 3.5, 0, 1, [fxDebuff('injury', 2)], 'Beat the group to the biggest fish in the sea at Ningaloo.'),
    apx('briefing', 'Follow the spotter-plane briefing', 'intelligence', 'steady', -0.7, 2.3, 150, 0.5, [fxRep('WA', 2)], 'Licensed operators, strict distances and a near-certain encounter.'),
    apx('luck', "Trust the reef's luck", 'luck', 'clever', 0, 3.0, 0, 0.8, [fxRep('WA', 1)], 'Cheaper boat, no plane — sometimes the whale shark finds you.')
  ],
  'Tour Margaret River': [
    apx('surferspoint', "Surf Surfers Point after the tour", 'strength', 'bold', 0.5, 2.1, 0, 1, [fxDebuff('injury', 1)], 'Big Indian Ocean swell straight after lunch.'),
    apx('caves', 'Take the caves and coast guided tour', 'intelligence', 'steady', -0.5, 1.3, 50, 0.5, [fxRep('WA', 1)], 'Lake Cave, Cape Leeuwin and the region\'s geology.'),
    apx('longlunch', 'Join a long lunch at a winery', 'charisma', 'social', 0, 1.6, 0, 0.8, [fxRep('WA', 3), fxItem('Wine')], 'Chardonnay, marron and new friends.')
  ],
  'Visit the pink Lake Hillier': [
    apx('roughflight', 'Charter a light plane in rough weather', 'luck', 'bold', 0.5, 2.9, 0, 1, [fxDebuff('exhaustion', 1)], 'The pink lake from above — if the Recherche winds allow.'),
    apx('science', 'Join the science cruise', 'intelligence', 'steady', -0.6, 1.8, 120, 0.5, [fxRep('WA', 2)], 'Learn why salt-loving algae turn Middle Island\'s lake bubble-gum pink.'),
    apx('sharecharter', 'Share the charter with other travellers', 'charisma', 'social', -0.2, 2.1, 0, 0.8, [fxRep('WA', 3)], 'Split the cost from Esperance and swap window seats.')
  ],
  // NT
  'Visit Uluru': [
    apx('sunrise', 'Race the sunrise on foot', 'strength', 'bold', 0.4, 2.7, 0, 1, [fxDebuff('exhaustion', 2)], 'Run the 10 km base walk to catch first light on the eastern face.'),
    apx('anangu', 'Walk the base with an Anangu guide', 'intelligence', 'steady', -0.7, 1.8, 90, 0.5, [fxRep('NT', 5)], 'Tjukurpa stories from the traditional owners of Uluṟu-Kata Tjuṯa.'),
    apx('fieldoflight', 'Join the Field of Light crowd', 'charisma', 'social', -0.2, 2.1, 0, 0.8, [fxRep('NT', 3)], 'Fifty thousand lights in the desert and a night of conversation.')
  ],
  'Crocodile spotting': [
    apx('wade', 'Wade in for a closer look', 'luck', 'bold', 0.6, 2.7, 0, 1, [fxDebuff('injury', 3), fxRep('NT', -2, 'failure')], 'Never smile at a crocodile — and never wade at Cahill\'s Crossing.'),
    apx('jumpingcroc', 'Book a jumping-croc cruise', 'intelligence', 'steady', -0.6, 1.6, 70, 0.5, [fxRep('NT', 2)], 'The Adelaide River, a safe boat and a five-metre saltie.'),
    apx('rangers', 'Ask the rangers where they bask', 'charisma', 'social', -0.1, 1.9, 0, 0.8, [fxRep('NT', 3)], 'Local knowledge finds the big ones without the danger.')
  ],
  'Explore Kakadu National Park': [
    apx('jimjim', 'Hike to Jim Jim Falls in the dry heat', 'strength', 'bold', 0.5, 2.7, 0, 1, [fxDebuff('exhaustion', 2)], 'Boulder-hopping to a 200-metre plunge pool.'),
    apx('rockart', 'Tour the rock-art galleries with a ranger', 'intelligence', 'steady', -0.6, 1.7, 80, 0.5, [fxRep('NT', 3)], 'Ubirr and Nourlangie, explained by the people who care for them.'),
    apx('yellowwater', 'Camp with the Yellow Water birdwatchers', 'charisma', 'social', 0, 2.0, 0, 0.8, [fxRep('NT', 2)], 'Jabirus, sea eagles and dawn on the billabong.')
  ],
  'Swim at Florence Falls': [
    apx('ledge', 'Dive from the top ledge', 'strength', 'bold', 0.6, 2.3, 0, 1, [fxDebuff('injury', 2)], 'A thrilling plunge into Litchfield\'s twin falls.'),
    apx('plungepool', 'Swim the marked plunge pool', 'intelligence', 'steady', -0.5, 1.3, 0, 0.5, [fxRep('NT', 1)], 'Croc-safe, signposted and beautiful.'),
    apx('picnic', 'Picnic with the Batchelor locals', 'charisma', 'social', 0, 1.6, 0, 0.8, [fxRep('NT', 3)], 'Mango season, swimming holes and good company.')
  ],
  // ACT
  'Tour Parliament House': [
    apx('gatecrash', 'Gatecrash a committee hearing', 'charisma', 'bold', 0.6, 1.9, 0, 1, [fxDebuff('bad_press', 2), fxRep('ACT', -3, 'failure')], 'Ask a question from the gallery and see what happens.'),
    apx('official', 'Take the official guided tour', 'intelligence', 'steady', -0.6, 1.1, 0, 0.5, [fxRep('ACT', 2)], 'Both chambers, the Magna Carta and the marble foyer.'),
    apx('localmp', 'Meet your local MP', 'charisma', 'social', 0, 1.4, 0, 0.8, [fxRep('ACT', 3), fxItem('Government Grants')], 'A handshake, a photo and a grant application form.')
  ],
  'Visit Australian War Memorial': [
    apx('servicerecord', 'Research a family service record', 'intelligence', 'clever', -0.2, 1.6, 0, 0.6, [fxRep('ACT', 3)], 'Find a name in the archives and on the Roll of Honour.'),
    apx('lastpost', 'Attend the Last Post Ceremony', 'charisma', 'social', -0.4, 1.3, 0, 0.5, [fxRep('ACT', 4)], 'A quiet, moving tribute held every evening at the Pool of Reflection.')
  ],
  'Explore Tidbinbilla Nature Reserve': [
    apx('dusk', 'Track platypus at dusk alone', 'luck', 'bold', 0.5, 2.4, 0, 1, [fxDebuff('exhaustion', 1)], 'Sit still by the Sanctuary ponds and wait for ripples.'),
    apx('rangerwalk', 'Join a ranger-led platypus walk', 'intelligence', 'steady', -0.6, 1.5, 40, 0.5, [fxRep('ACT', 2)], 'Rangers know exactly where the burrows are.'),
    apx('deepspace', 'Help at the Deep Space tracking open day', 'intelligence', 'clever', 0, 1.9, 0, 0.8, [fxItem('Research Funds'), fxRel('trust', 2)], 'Volunteer next door at the NASA dish complex — and share what you learn.')
  ],
  'Hot air ballooning over Canberra': [
    apx('marginal', 'Fly in marginal winds', 'luck', 'bold', 0.6, 2.7, 0, 1, [fxDebuff('injury', 1), fxDebuff('exhaustion', 1)], 'Lake Burley Griffin at dawn — unless the wind picks up.'),
    apx('calmslot', "Book the licensed pilot's calm-morning slot", 'intelligence', 'steady', -0.6, 1.6, 110, 0.5, [fxRep('ACT', 2)], 'Wait for still air and a textbook flight.'),
    apx('spectacular', 'Share a basket at the Balloon Spectacular', 'charisma', 'social', -0.2, 2.0, 0, 0.8, [fxRep('ACT', 3)], 'Fly with the Enlighten festival crowd.')
  ]
};

// ---- Follow-up challenges (hidden until a chain step or an approach unlocks them) ----------------------
function followUp(region: ChallengeRegionCode, name: string, difficulty: 1 | 2 | 3, reward: number, type: ChallengeTypeTag, approaches: readonly ChallengeApproach[], blurb: string): ChallengeDefinition {
  return { id: challengeIdFor(region, name), name, region, difficulty, reward, type, approaches, source: 'chain', hiddenUntilUnlocked: true, blurb };
}

export const CHALLENGE_FOLLOW_UPS: readonly ChallengeDefinition[] = [
  followUp('QLD', 'Night snorkel at Lady Elliot Island', 2, 2.4, 'wildlife', [
    apx('manta', 'Chase the manta rays', 'strength', 'bold', 0.5, 3.0, 0, 1, [fxDebuff('exhaustion', 1)], 'Swim hard after the mantas beyond the lagoon.'),
    apx('naturalist', 'Snorkel with the resort naturalist', 'intelligence', 'steady', -0.6, 1.9, 90, 0.5, [fxRep('QLD', 2)], 'A torch-lit lagoon tour with someone who knows every turtle.'),
    apx('drift', 'Drift and hope for turtles', 'luck', 'clever', 0, 2.4, 0, 0.8, [fxItem('Coral')], 'Float quietly over the bommies and let the reef come to you.')
  ], 'The southern tip of the Great Barrier Reef at night.'),
  followUp('VIC', 'Ride the Bells Beach Easter swell', 3, 2.9, 'physical', [
    apx('charge', 'Charge the biggest set', 'strength', 'bold', 0.5, 3.6, 0, 1, [fxRel('respect', 3), fxDebuff('injury', 2)], 'Drop in on the set of the day in front of the Easter crowd.'),
    apx('read', 'Read the break from the cliffs first', 'intelligence', 'steady', -0.6, 2.3, 0, 0.5, [fxRep('VIC', 1)], 'Watch the swell lines all morning before paddling out.'),
    apx('torquay', 'Paddle out with the Torquay crew', 'charisma', 'social', -0.1, 2.8, 0, 0.8, [fxRep('VIC', 4)], 'Earn a spot in the lineup by being polite and patient.')
  ], 'The finale of the Coastal Surf Circuit.'),
  followUp('NT', 'Kings Canyon Rim Walk', 2, 2.3, 'physical', [
    apx('midday', 'Walk the rim at midday', 'strength', 'bold', 0.5, 2.9, 0, 1, [fxDebuff('exhaustion', 2)], 'Beat the crowds by walking when everyone else rests.'),
    apx('dawnranger', 'Start at dawn with a ranger', 'intelligence', 'steady', -0.7, 1.9, 60, 0.5, [fxRep('NT', 3)], 'Cool air, the Garden of Eden waterhole and stories of Watarrka.'),
    apx('resortgroup', 'Join the resort walking group', 'charisma', 'social', -0.2, 2.2, 0, 0.8, [fxRep('NT', 2)], 'Safety in numbers on the steep first climb.')
  ], 'Watarrka National Park, three hours from Uluru.'),
  followUp('SA', 'Cross the Lake Eyre salt flats', 3, 2.8, 'adventure', [
    apx('oodnadatta', 'Drive the Oodnadatta Track solo', 'luck', 'bold', 0.5, 3.4, 0, 1, [fxDebuff('exhaustion', 2)], 'Hundreds of kilometres of gravel to the edge of Kati Thanda.'),
    apx('scenicflight', 'Take a scenic flight over the lake', 'intelligence', 'steady', -0.8, 2.2, 180, 0.4, [fxRep('SA', 2)], 'See the salt crust and pink algae from above.'),
    apx('convoy', 'Join a 4WD convoy', 'charisma', 'social', -0.2, 2.7, 0, 0.8, [fxRep('SA', 3)], 'Share recovery gear and campfire stories.')
  ], 'Kati Thanda–Lake Eyre, Australia\'s lowest point.'),
  followUp('VIC', 'Volunteer at Healesville Sanctuary', 1, 1.8, 'wildlife', [
    apx('keeper', 'Shadow a platypus keeper', 'intelligence', 'steady', -0.5, 1.5, 0, 0.5, [fxRep('VIC', 3)], 'Learn the feeding rounds from a decades-long keeper.'),
    apx('hospital', 'Work a wildlife-hospital shift', 'strength', 'bold', 0.3, 2.2, 0, 1, [fxRel('respect', 2), fxDebuff('exhaustion', 1)], 'Long hours caring for injured animals.'),
    apx('appeal', 'Run the visitor fundraising appeal', 'charisma', 'social', 0, 1.8, 0, 0.8, [fxRep('VIC', 4), fxRel('trust', 2)], 'Charm visitors into adopting a koala.')
  ], 'The final step of the Wildlife Rescue Trail.'),
  followUp('WA', 'Blend a vintage at Margaret River', 2, 2.2, 'culinary', [
    apx('palate', 'Trust your palate', 'luck', 'bold', 0.4, 2.8, 0, 1, [fxDebuff('bad_press', 1)], 'Blend by instinct and hope the critics agree.'),
    apx('headwinemaker', 'Work under the head winemaker', 'intelligence', 'steady', -0.6, 1.8, 80, 0.5, [fxItem('Wine')], 'Measure, taste, adjust — the methodical way.'),
    apx('host', 'Host the cellar-door tasting', 'charisma', 'social', -0.1, 2.2, 0, 0.8, [fxRep('WA', 4)], 'Pour your blend for visitors and win them over.')
  ], 'The final step of the Wine Country Grand Tour.'),
  followUp('SA', 'Whale-watch at the Head of Bight', 2, 2.3, 'wildlife', [
    apx('cliffs', 'Clamber down the cliffs for a closer view', 'strength', 'bold', 0.5, 2.9, 0, 1, [fxDebuff('injury', 2)], 'Get closer than the platform allows.'),
    apx('platform', 'Wait patiently on the platform', 'intelligence', 'steady', -0.6, 1.8, 0, 0.5, [fxRep('SA', 2)], 'Southern right whales calve right below the Nullarbor cliffs.'),
    apx('mirning', 'Learn the whale stories from Mirning elders', 'charisma', 'social', -0.3, 2.2, 40, 0.6, [fxRep('SA', 4)], 'Why the whales return to the Bight every winter.')
  ], 'The final step of Ocean Giants.'),
  followUp('ACT', 'Earn a press gallery pass for Question Time', 2, 2.0, 'social', [
    apx('scoop', 'Chase a scoop in the corridors', 'charisma', 'bold', 0.5, 2.7, 0, 1, [fxRel('rivalry', 2), fxDebuff('bad_press', 2)], 'Doorstop ministers and hope for a headline.'),
    apx('brief', 'Prepare a policy brief', 'intelligence', 'steady', -0.6, 1.7, 0, 0.5, [fxRep('ACT', 3)], 'Impress the gallery with homework rather than noise.'),
    apx('bar', 'Work the press-gallery bar', 'charisma', 'social', -0.1, 2.1, 50, 0.8, [fxRep('ACT', 2), fxItem('Research Funds')], 'Befriend the veterans who decide who gets a pass.')
  ], 'The final step of Capital Stories.'),
  followUp('TAS', 'Overland Track to Lake St Clair', 3, 2.9, 'physical', [
    apx('fastpack', 'Fastpack it in three days', 'strength', 'bold', 0.5, 3.5, 0, 1, [fxDebuff('injury', 2)], '65 kilometres of alpine track at a run.'),
    apx('huts', 'Walk hut to hut with a guided party', 'intelligence', 'steady', -0.7, 2.3, 200, 0.5, [fxRep('TAS', 3)], 'Six days, a guide and dry boots every night.'),
    apx('forecast', 'Wait for a clear forecast window', 'luck', 'clever', -0.2, 2.8, 0, 0.8, [fxRep('TAS', 1)], 'Tasmanian weather decides everything — pick your moment.')
  ], 'Step two of Wild Tasmania.'),
  followUp('TAS', 'Kayak the Franklin River', 3, 3.0, 'adventure', [
    apx('ravine', 'Run the Great Ravine rapids', 'strength', 'bold', 0.6, 3.7, 0, 1, [fxRel('respect', 3), fxDebuff('injury', 3)], 'The most famous whitewater in Australia, unportaged.'),
    apx('expedition', 'Join a ten-day rafting expedition', 'intelligence', 'steady', -0.8, 2.4, 250, 0.4, [fxRep('TAS', 4)], 'Guides, safety kayaks and portages around the worst drops.'),
    apx('blockade', 'Paddle in the footsteps of the 1983 blockade', 'charisma', 'social', -0.2, 2.8, 0, 0.8, [fxRep('TAS', 5)], 'Retrace the Franklin Dam campaign with a local storyteller.')
  ], 'The final step of Wild Tasmania.'),
  followUp('VIC', 'Twelve Apostles helicopter at dawn', 2, 2.4, 'educational', [
    apx('doorsoff', 'Fly doors-off in the sea wind', 'luck', 'bold', 0.5, 3.0, 0, 1, [fxDebuff('exhaustion', 1)], 'The best photos — if the gusts cooperate.'),
    apx('calm', "Book the pilot's calm-morning slot", 'intelligence', 'steady', -0.6, 1.9, 150, 0.5, [fxRep('VIC', 2)], 'Glassy conditions and a perfect sunrise.'),
    apx('photoclass', 'Share the flight with a photography class', 'charisma', 'social', -0.2, 2.3, 60, 0.7, [fxRep('VIC', 3)], 'Split the cost, swap tips and the window seat.')
  ], 'Step two of the Great Ocean Odyssey.'),
  followUp('NT', 'Arnhem Land rock-art walk with a ranger', 2, 2.5, 'cultural', [
    apx('alone', 'Arrange your own permit and go alone', 'luck', 'bold', 0.5, 3.0, 0, 1, [fxRep('NT', -3, 'failure')], 'Fewer people, more risk of breaking protocol.'),
    apx('ranger', 'Walk with an Indigenous ranger', 'intelligence', 'steady', -0.6, 2.0, 120, 0.5, [fxRep('NT', 5)], 'Learn which galleries may be visited, and why.'),
    apx('artcentre', 'Join the community art-centre visit', 'charisma', 'social', -0.3, 2.4, 0, 0.8, [fxRep('NT', 4), fxItem('Aboriginal Art')], 'Meet artists continuing a tradition tens of thousands of years old.')
  ], 'The final step of the Top End Adventure.'),
  followUp('NSW', 'Walk the Grand Canyon Track', 2, 2.4, 'physical', [
    apx('loop', 'Run the full loop', 'strength', 'bold', 0.4, 3.0, 0, 1, [fxDebuff('exhaustion', 1)], 'Down into the canyon and back up the stairs at pace.'),
    apx('notes', "Take your time with the guide's notes", 'intelligence', 'steady', -0.6, 2.0, 0, 0.5, [fxRep('NSW', 2)], 'Your guide\'s tips make the slippery steps easy.')
  ], 'A Blackheath secret your Blue Mountains guide told you about.'),
  followUp('QLD', "Drive the K'gari (Fraser Island) beach highway", 2, 2.3, 'adventure', [
    apx('tide', 'Beat the incoming tide', 'luck', 'bold', 0.5, 2.9, 0, 1, [fxDebuff('exhaustion', 1)], 'Seventy-Five Mile Beach is a highway — until the tide comes in.'),
    apx('tour', 'Ride with a licensed 4WD tour', 'intelligence', 'steady', -0.7, 1.8, 110, 0.5, [fxRep('QLD', 2)], 'Eli Creek, the Maheno wreck and the coloured sands, safely.'),
    apx('fishing', 'Camp with the local fishing crew', 'charisma', 'social', -0.1, 2.3, 0, 0.8, [fxRep('QLD', 3), fxItem('Seafood')], 'They know where the tailor are biting.')
  ], 'The Gold Coast locals told you about the world\'s largest sand island.'),
  followUp('SA', 'Trace the ochre pits of the Flinders Ranges', 2, 2.2, 'cultural', [
    apx('stmary', "Hike Wilpena Pound's rim", 'strength', 'bold', 0.4, 2.8, 0, 1, [fxDebuff('exhaustion', 1)], 'A long, hot climb to St Mary Peak.'),
    apx('adnyamathanha', 'Walk with an Adnyamathanha guide', 'intelligence', 'steady', -0.6, 1.9, 90, 0.5, [fxRep('SA', 5)], 'Creation stories of Ikara and ochre traded across the continent.')
  ], 'The market stallholders told you where the ochre came from.')
];

// ---- Chains --------------------------------------------------------------------------------------------
export interface ChallengeChainDefinition {
  readonly id: string;
  readonly title: string;
  readonly icon: string;
  readonly description: string;
  /** Challenge ids in order. Step 1 is always one of the 32 V9.5 challenges. */
  readonly steps: readonly string[];
  readonly completionReward: { readonly money: number; readonly reputation: Partial<Record<ChallengeRegionCode, number>>; readonly item?: string };
}

export const CHALLENGE_CHAINS: readonly ChallengeChainDefinition[] = [
  { id: 'reef_to_rainforest', title: 'Reef to Rainforest', icon: '🐠', description: 'From the outer reef to the oldest rainforest on Earth.', steps: ['qld_tour_great_barrier_reef', 'qld_night_snorkel_at_lady_elliot_island', 'qld_explore_daintree_rainforest'], completionReward: { money: 600, reputation: { QLD: 6 }, item: 'Tropical Fruit' } },
  { id: 'coastal_surf_circuit', title: 'Coastal Surf Circuit', icon: '🏄', description: 'Bondi, the Gold Coast and finally Bells Beach.', steps: ['nsw_surf_at_bondi_beach', 'qld_surf_at_gold_coast', 'vic_ride_the_bells_beach_easter_swell'], completionReward: { money: 700, reputation: { NSW: 3, QLD: 3, VIC: 4 } } },
  { id: 'red_centre_odyssey', title: 'Red Centre Odyssey', icon: '🏜️', description: 'Uluru, Kings Canyon and across the salt to Kati Thanda.', steps: ['nt_visit_uluru', 'nt_kings_canyon_rim_walk', 'sa_cross_the_lake_eyre_salt_flats'], completionReward: { money: 800, reputation: { NT: 5, SA: 4 } } },
  { id: 'wildlife_rescue_trail', title: 'Wildlife Rescue Trail', icon: '🦘', description: 'Kangaroos, devils and a sanctuary shift.', steps: ['qld_feed_kangaroos', 'tas_spot_tasmanian_devils', 'vic_volunteer_at_healesville_sanctuary'], completionReward: { money: 500, reputation: { QLD: 2, TAS: 3, VIC: 4 } } },
  { id: 'wine_country_grand_tour', title: 'Wine Country Grand Tour', icon: '🍷', description: 'Barossa, the Yarra and your own Margaret River blend.', steps: ['sa_wine_tour_in_barossa_valley', 'vic_wine_tasting_tour', 'wa_blend_a_vintage_at_margaret_river'], completionReward: { money: 650, reputation: { SA: 3, VIC: 3, WA: 4 }, item: 'Wine' } },
  { id: 'ocean_giants', title: 'Ocean Giants', icon: '🐋', description: 'Whale sharks, great whites and southern right whales.', steps: ['wa_swim_with_whale_sharks', 'sa_dive_with_great_white_sharks', 'sa_whale_watch_at_the_head_of_bight'], completionReward: { money: 900, reputation: { WA: 4, SA: 4 } } },
  { id: 'capital_stories', title: 'Capital Stories', icon: '🏛️', description: 'Parliament, the Memorial and the press gallery.', steps: ['act_tour_parliament_house', 'act_visit_australian_war_memorial', 'act_earn_a_press_gallery_pass_for_question_time'], completionReward: { money: 450, reputation: { ACT: 6 }, item: 'Government Grants' } },
  { id: 'wild_tasmania', title: 'Wild Tasmania', icon: '⛰️', description: 'Cradle Mountain, the Overland Track and the Franklin.', steps: ['tas_hike_cradle_mountain', 'tas_overland_track_to_lake_st_clair', 'tas_kayak_the_franklin_river'], completionReward: { money: 900, reputation: { TAS: 7 }, item: 'Timber' } },
  { id: 'great_ocean_odyssey', title: 'Great Ocean Odyssey', icon: '🌊', description: 'The road, the Apostles from the air, then the Grampians.', steps: ['vic_tour_great_ocean_road', 'vic_twelve_apostles_helicopter_at_dawn', 'vic_explore_grampians_national_park'], completionReward: { money: 650, reputation: { VIC: 6 } } },
  { id: 'top_end_adventure', title: 'Top End Adventure', icon: '🐊', description: 'Crocodiles, Kakadu and the rock art of Arnhem Land.', steps: ['nt_crocodile_spotting', 'nt_explore_kakadu_national_park', 'nt_arnhem_land_rock_art_walk_with_a_ranger'], completionReward: { money: 700, reputation: { NT: 6 }, item: 'Aboriginal Art' } }
];
export const CHALLENGE_CHAIN_BY_ID: Readonly<Record<string, ChallengeChainDefinition>> = CHALLENGE_CHAINS.reduce((acc, c) => { acc[c.id] = c; return acc; }, {} as Record<string, ChallengeChainDefinition>);

// ---- Converter + registry ------------------------------------------------------------------------------
/** Generic approaches for a challenge nobody has hand-written yet (also used by the template generator). */
export function synthesizeDefaultApproaches(region: ChallengeRegionCode, type: ChallengeTypeTag, difficulty: number, reward: number): ChallengeApproach[] {
  const primary = legacyStatForType(LEGACY_TYPE_FOR_TAG[type]);
  const r2 = (n: number) => Math.round(n * 10) / 10;
  return [
    apx('direct', 'Take it on directly', primary, 'bold', 0.3, r2(reward * 1.2), 0, 1, [], 'Go hard at it with your strongest skill for the biggest payout.'),
    apx('prepared', 'Prepare and play it safe', 'intelligence', 'steady', -0.6, r2(Math.max(1.1, reward * 0.8)), 30 * Math.max(1, Math.round(difficulty)), 0.5, [], 'Pay for preparation, lower the stakes, lose less if it goes wrong.'),
    apx('locals', 'Go with the locals', 'charisma', 'social', -0.1, r2(reward), 0, 0.8, [fxRep(region, 3)], 'Do it the local way and earn some standing in the region.')
  ];
}

/** V9.5 inline challenge → ChallengeDefinition (hand-written approaches when they exist). */
export function toChallengeDefinition(region: string, legacy: LegacyChallengeShape): ChallengeDefinition {
  const code: ChallengeRegionCode = isChallengeRegionCode(region) ? region : 'NSW';
  const tag: ChallengeTypeTag = legacy.tag && isChallengeTypeTag(legacy.tag) ? legacy.tag : isChallengeTypeTag(legacy.type) ? legacy.type : 'educational';
  const difficulty: 1 | 2 | 3 = legacy.difficulty >= 3 ? 3 : legacy.difficulty <= 1 ? 1 : 2;
  const reward = Number.isFinite(legacy.reward) && legacy.reward > 0 ? legacy.reward : 1.5;
  const authored = LEGACY_CHALLENGE_APPROACHES[legacy.name];
  return {
    id: legacy.challengeId || challengeIdFor(code, legacy.name),
    name: legacy.name, region: code, difficulty, reward, type: tag,
    approaches: authored && authored.length ? authored : synthesizeDefaultApproaches(code, tag, difficulty, reward),
    source: 'legacy', hiddenUntilUnlocked: false
  };
}

/** ChallengeDefinition → the inline shape every V9.5 code path accepts (type mapped to one the odds formula knows). */
export function toLegacyChallenge(def: ChallengeDefinition): LegacyChallengeShape {
  return { name: def.name, difficulty: def.difficulty, reward: def.reward, type: LEGACY_TYPE_FOR_TAG[def.type], challengeId: def.id, tag: def.type };
}

export function readLegacyRegionChallenges(code: ChallengeRegionCode): LegacyChallengeShape[] {
  const regionRecord: { challenges?: unknown } | undefined = REGIONS[code];
  const raw = regionRecord && Array.isArray(regionRecord.challenges) ? regionRecord.challenges : [];
  const out: LegacyChallengeShape[] = [];
  raw.forEach((c: unknown) => {
    if (!c || typeof c !== 'object') return;
    const o = c as { name?: unknown; difficulty?: unknown; reward?: unknown; type?: unknown };
    if (typeof o.name !== 'string') return;
    out.push({ name: o.name, difficulty: Number(o.difficulty) || 1, reward: Number(o.reward) || 1.5, type: typeof o.type === 'string' ? o.type : 'educational' });
  });
  return out;
}

export const LEGACY_CHALLENGE_DEFINITIONS: readonly ChallengeDefinition[] = CHALLENGE_REGION_CODES.flatMap(code => readLegacyRegionChallenges(code).map(c => toChallengeDefinition(code, c)));

/** Extra definitions registered by later sections (WP3 authored content). */
const challengeDefinitionExtensions: ChallengeDefinition[] = [];
let challengeRegistryCache: { size: number; byId: Map<string, ChallengeDefinition>; byName: Map<string, ChallengeDefinition> } | null = null;
export function registerChallengeDefinitions(defs: readonly ChallengeDefinition[]): void {
  defs.forEach(d => { if (!challengeDefinitionExtensions.some(x => x.id === d.id)) challengeDefinitionExtensions.push(d); });
  challengeRegistryCache = null;
}
function challengeRegistry(): { byId: Map<string, ChallengeDefinition>; byName: Map<string, ChallengeDefinition> } {
  const all = [...LEGACY_CHALLENGE_DEFINITIONS, ...CHALLENGE_FOLLOW_UPS, ...challengeDefinitionExtensions];
  if (challengeRegistryCache && challengeRegistryCache.size === all.length) return challengeRegistryCache;
  const byId = new Map<string, ChallengeDefinition>();
  const byName = new Map<string, ChallengeDefinition>();
  all.forEach(d => { if (!byId.has(d.id)) byId.set(d.id, d); if (!byName.has(d.name)) byName.set(d.name, d); });
  challengeRegistryCache = { size: all.length, byId, byName };
  return challengeRegistryCache;
}
export function allRegisteredChallengeDefinitions(): ChallengeDefinition[] { return Array.from(challengeRegistry().byId.values()); }
export function getChallengeDefinition(id: string): ChallengeDefinition | null { return challengeRegistry().byId.get(String(id || '')) || null; }
export function getChallengeDefinitionByName(name: string): ChallengeDefinition | null { return challengeRegistry().byName.get(String(name || '')) || null; }
/** Resolve whatever a code path holds (definition id, legacy object or name) to a definition. */
export function resolveChallengeDefinition(input: { challengeId?: unknown; name?: unknown } | string | null | undefined, region?: string): ChallengeDefinition | null {
  if (!input) return null;
  if (typeof input === 'string') return getChallengeDefinition(input) || getChallengeDefinitionByName(input);
  if (typeof input.challengeId === 'string') { const d = getChallengeDefinition(input.challengeId); if (d) return d; }
  if (typeof input.name === 'string') {
    const d = getChallengeDefinitionByName(input.name);
    if (d) return d;
    if (region && isChallengeRegionCode(region)) return toChallengeDefinition(region, { name: input.name, difficulty: 1, reward: 1.5, type: 'educational' });
  }
  return null;
}

// ---- Regional reputation -------------------------------------------------------------------------------
export const DEFAULT_REGIONAL_REPUTATION = 50;
export type RegionalReputationMap = Partial<Record<ChallengeRegionCode, number>>;
const repClamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
export function sanitizeRegionalReputation(raw: unknown): RegionalReputationMap {
  const out: RegionalReputationMap = {};
  if (!raw || typeof raw !== 'object') return out;
  Object.entries(raw as Record<string, unknown>).forEach(([k, v]) => {
    if (isChallengeRegionCode(k) && typeof v === 'number' && Number.isFinite(v)) out[k] = repClamp(v);
  });
  return out;
}
export function getActorRegionalReputation(actor: { regionalReputation?: unknown } | null | undefined, region: string): number {
  if (!actor || !isChallengeRegionCode(region)) return DEFAULT_REGIONAL_REPUTATION;
  const map = actor.regionalReputation;
  if (!map || typeof map !== 'object') return DEFAULT_REGIONAL_REPUTATION;
  const v = (map as Record<string, unknown>)[region];
  return typeof v === 'number' && Number.isFinite(v) ? repClamp(v) : DEFAULT_REGIONAL_REPUTATION;
}
export function applyReputationDeltas(current: unknown, deltas: RegionalReputationMap): RegionalReputationMap {
  const out = sanitizeRegionalReputation(current);
  (Object.keys(deltas) as ChallengeRegionCode[]).forEach(r => {
    const d = deltas[r];
    if (typeof d !== 'number' || !Number.isFinite(d) || d === 0) return;
    out[r] = repClamp((out[r] ?? DEFAULT_REGIONAL_REPUTATION) + d);
  });
  return out;
}
export function reputationBand(rep: number): { label: string; tone: 'bad' | 'warn' | 'info' | 'good' } {
  if (rep >= 80) return { label: 'Local legend', tone: 'good' };
  if (rep >= 60) return { label: 'Welcome', tone: 'good' };
  if (rep >= 40) return { label: 'Neutral', tone: 'info' };
  if (rep >= 20) return { label: 'Wary', tone: 'warn' };
  return { label: 'Unwelcome', tone: 'bad' };
}
/** Challenge odds: rep 0 → −10%, 50 → 0, 100 → +10%. */
export function reputationOddsBonus(rep: number): number { return (repClamp(rep) - 50) / 500; }
/** Shop prices: rep 100 → 10% cheaper, rep 0 → 10% dearer. */
export function reputationPriceMultiplier(rep: number): number { return 1 - (repClamp(rep) - 50) / 500; }
/** Helpful regional-event effects scale 0.5× … 1.5× with reputation (exactly 1× at 50). */
export function reputationFavourableEventFactor(rep: number): number { return 0.5 + repClamp(rep) / 100; }
/** Harmful regional-event effects scale 1.5× … 0.5× with reputation (exactly 1× at 50). */
export function reputationAdverseEventFactor(rep: number): number { return 1.5 - repClamp(rep) / 100; }
export function scaleFavourableEventMultiplier(multiplier: number, rep: number): number { return 1 + (multiplier - 1) * reputationFavourableEventFactor(rep); }
export function scaleAdverseEventMultiplier(multiplier: number, rep: number): number { return 1 + (multiplier - 1) * reputationAdverseEventFactor(rep); }
/** Shop price with reputation applied — unchanged unless approaches are on. */
export function applyReputationToShopPrice(cost: number, actor: { regionalReputation?: unknown } | null | undefined, region: string, settings: { challengeApproachesEnabled?: boolean } | null | undefined): number {
  if (!settings || settings.challengeApproachesEnabled !== true || !(cost > 0)) return cost;
  return Math.max(0, Math.round(cost * reputationPriceMultiplier(getActorRegionalReputation(actor, region))));
}
/** Sum of active regional-event challenge bonuses for a type in a region (the V9.5 eventBonus term). */
export function regionalEventChallengeBonus(activeEvents: unknown, region: string, type: string): number {
  if (!Array.isArray(activeEvents)) return 0;
  let sum = 0;
  activeEvents.forEach((e: unknown) => {
    if (!e || typeof e !== 'object') return;
    const ev = e as { region?: unknown; effect?: { challengeBonus?: Record<string, unknown> } };
    const b = ev.region === region ? ev.effect?.challengeBonus?.[type] : undefined;
    if (typeof b === 'number' && Number.isFinite(b)) sum += b;
  });
  return sum;
}

// ---- Odds ------------------------------------------------------------------------------------------------
export interface ApproachDebuffLike { type: string; remainingDays: number }
export function approachDebuffPenalty(debuffs: readonly ApproachDebuffLike[] | null | undefined, stat: ChallengeStat): number {
  if (!Array.isArray(debuffs)) return 0;
  let p = 0;
  (Object.keys(CHALLENGE_DEBUFFS) as ChallengeDebuffId[]).forEach(id => {
    const active = debuffs.some(d => d && d.type === id && d.remainingDays > 0);
    const def = CHALLENGE_DEBUFFS[id];
    if (active && (def.stat === null || def.stat === stat)) p += def.penalty;
  });
  return p;
}

export interface ApproachOddsInput {
  difficulty: number;
  stat: ChallengeStat;
  stats: { strength: number; charisma: number; luck: number; intelligence: number };
  difficultyShift?: number;
  characterName?: string | null;
  /** The strengths of a match since V11.5 (absent = the ones the name stands for). */
  talents?: KernelTalents;
  level?: number;
  /** Weather + season + event + equipment + underdog − leader − fatigue − sabotage, from the live pipeline. */
  situational?: number;
  /** The event part of `situational`; reputation rescales it. */
  eventBonus?: number;
  reputation?: number;
  debuffs?: readonly ApproachDebuffLike[] | null;
  /** Upper clamp (human 0.95, AI 0.98 — the V9.5 caps). */
  cap?: number;
}
export interface ApproachOddsBreakdown {
  statValue: number;
  statContribution: number;
  difficultyContribution: number;
  characterContribution: number;
  levelContribution: number;
  situationalContribution: number;
  reputationContribution: number;
  debuffContribution: number;
  raw: number;
  final: number;
  clamped: 'floor' | 'ceiling' | null;
  lines: string[];
}
const pct = (n: number) => `${n >= 0 ? '+' : '−'}${Math.round(Math.abs(n) * 100)}%`;

/** The V9.5 formula (0.5 + stat×5% − difficulty×10% + Tourist 10% + level×2% + situational), on the approach's stat. */
export function computeApproachOdds(i: ApproachOddsInput): ApproachOddsBreakdown {
  const statValue = (i.stats && typeof i.stats[i.stat] === 'number' ? i.stats[i.stat] : 3) || 3;
  const difficulty = Math.max(0, (Number(i.difficulty) || 1) + (i.difficultyShift || 0));
  const rep = typeof i.reputation === 'number' ? i.reputation : DEFAULT_REGIONAL_REPUTATION;
  const statContribution = statValue * 0.05;
  const difficultyContribution = -difficulty * 0.1;
  const characterContribution = (i.talents ?? kernelCharacter(i.characterName).talents).chance;
  const levelContribution = (i.level || 0) * 0.02;
  const eventBonus = i.eventBonus || 0;
  const situationalContribution = (i.situational || 0) + eventBonus * (reputationFavourableEventFactor(rep) - 1);
  const reputationContribution = reputationOddsBonus(rep);
  const debuffContribution = -approachDebuffPenalty(i.debuffs, i.stat);
  const raw = 0.5 + statContribution + difficultyContribution + characterContribution + levelContribution + situationalContribution + reputationContribution + debuffContribution;
  const cap = typeof i.cap === 'number' ? i.cap : 0.95;
  const final = Math.min(cap, Math.max(0.1, raw));
  const lines = [
    `Base chance 50%`,
    `${CHALLENGE_STAT_ICON[i.stat]} ${CHALLENGE_STAT_LABEL[i.stat]} ${statValue} → ${pct(statContribution)}`,
    `Difficulty ${difficulty.toFixed(1)}${i.difficultyShift ? ` (approach ${i.difficultyShift > 0 ? '+' : ''}${i.difficultyShift})` : ''} → ${pct(difficultyContribution)}`
  ];
  if (characterContribution) lines.push(`Tourist perk → ${pct(characterContribution)}`);
  if (levelContribution) lines.push(`Level ${i.level} → ${pct(levelContribution)}`);
  if (Math.abs(situationalContribution) >= 0.005) lines.push(`Weather, season, events, gear & standing → ${pct(situationalContribution)}`);
  if (reputationContribution) lines.push(`Regional reputation ${repClamp(rep)} → ${pct(reputationContribution)}`);
  if (debuffContribution) lines.push(`Conditions → ${pct(debuffContribution)}`);
  const clamped = raw > cap ? 'ceiling' : raw < 0.1 ? 'floor' : null;
  if (clamped) lines.push(clamped === 'ceiling' ? `Capped at ${Math.round(cap * 100)}%` : 'Never below 10%');
  return { statValue, statContribution, difficultyContribution, characterContribution, levelContribution, situationalContribution, reputationContribution, debuffContribution, raw, final, clamped, lines };
}

// ---- Plans -----------------------------------------------------------------------------------------------
export interface ApproachPlanContext {
  stats: { strength: number; charisma: number; luck: number; intelligence: number };
  characterName?: string | null;
  talents?: KernelTalents;
  level?: number;
  situational?: number;
  eventBonus?: number;
  reputation?: number;
  debuffs?: readonly ApproachDebuffLike[] | null;
  wager: number;
  cap?: number;
}
export interface ChallengeApproachPlan {
  challengeId: string;
  challengeName: string;
  region: ChallengeRegionCode;
  approachId: string;
  label: string;
  description: string;
  stat: ChallengeStat;
  style: ChallengeApproachStyle;
  successChance: number;
  odds: ApproachOddsBreakdown;
  rewardMultiplier: number;
  upfrontCost: number;
  wager: number;
  failureLoss: number;
  /** Gross money on success before streak / mastery bonuses (floor(wager × multiplier)). */
  basePayout: number;
  expectedValue: number;
  /** Spread of the money outcome (√(p(1−p)) × (payout + loss)). */
  volatility: number;
  sideEffects: readonly ChallengeSideEffect[];
  effectLines: string[];
}

export function describeSideEffect(fx: ChallengeSideEffect): string {
  const when = fx.on === 'success' ? 'On success' : fx.on === 'failure' ? 'On failure' : 'Always';
  switch (fx.kind) {
    case 'reputation': return `${when}: ${fx.delta >= 0 ? '+' : ''}${fx.delta} reputation in ${fx.region}`;
    case 'item': return `${when}: receive ${fx.item}`;
    case 'unlock': { const d = getChallengeDefinition(fx.challengeId); return `${when}: unlocks “${d ? d.name : fx.challengeId}”${d ? ` (${d.region})` : ''}`; }
    case 'relationship': return `${when}: rival ${fx.field} ${fx.delta >= 0 ? '+' : ''}${fx.delta}`;
    case 'debuff': return `${when}: ${CHALLENGE_DEBUFFS[fx.debuff].icon} ${CHALLENGE_DEBUFFS[fx.debuff].label} for ${fx.days} day${fx.days === 1 ? '' : 's'}`;
    default: return when;
  }
}

export function buildChallengeApproachPlan(def: ChallengeDefinition, approach: ChallengeApproach, ctx: ApproachPlanContext): ChallengeApproachPlan {
  const odds = computeApproachOdds({ difficulty: def.difficulty, stat: approach.stat, stats: ctx.stats, difficultyShift: approach.difficultyShift, characterName: ctx.characterName, talents: ctx.talents, level: ctx.level, situational: ctx.situational, eventBonus: ctx.eventBonus, reputation: ctx.reputation, debuffs: ctx.debuffs, cap: ctx.cap });
  const wager = Math.max(0, Math.floor(Number(ctx.wager) || 0));
  const p = odds.final;
  const basePayout = Math.floor(wager * approach.rewardMultiplier);
  const failureLoss = Math.round(wager * Math.max(0, Math.min(1, approach.failureWagerShare)));
  const expectedValue = p * basePayout - (1 - p) * failureLoss - approach.upfrontCost;
  const volatility = Math.sqrt(Math.max(0, p * (1 - p))) * (basePayout + failureLoss);
  const effectLines = [
    `Reward ×${approach.rewardMultiplier} (wins $${basePayout} on $${wager})`,
    `Failure costs $${failureLoss}${approach.failureWagerShare < 1 ? ` (${Math.round(approach.failureWagerShare * 100)}% of the wager)` : ''}`,
    ...(approach.upfrontCost > 0 ? [`Up-front fee $${approach.upfrontCost}`] : []),
    `On success: +2 reputation in ${def.region}`,
    ...approach.sideEffects.map(describeSideEffect)
  ];
  return { challengeId: def.id, challengeName: def.name, region: def.region, approachId: approach.id, label: approach.label, description: approach.description, stat: approach.stat, style: approach.style, successChance: p, odds, rewardMultiplier: approach.rewardMultiplier, upfrontCost: approach.upfrontCost, wager, failureLoss, basePayout, expectedValue, volatility, sideEffects: approach.sideEffects, effectLines };
}
export function buildAllApproachPlans(def: ChallengeDefinition, ctx: ApproachPlanContext): ChallengeApproachPlan[] {
  return def.approaches.map(a => buildChallengeApproachPlan(def, a, ctx));
}

// ---- Outcome --------------------------------------------------------------------------------------------
export interface ApproachEffectResolution {
  success: boolean;
  reputation: RegionalReputationMap;
  items: string[];
  unlocks: string[];
  relationship: Array<{ field: ApproachRelationshipField; delta: number }>;
  debuffs: Array<{ debuff: ChallengeDebuffId; days: number }>;
  lines: string[];
}
/** Which side effects fire for this outcome (+2 reputation in the challenge's region on every success). */
export function resolveApproachSideEffects(plan: { region: ChallengeRegionCode; sideEffects: readonly ChallengeSideEffect[] }, success: boolean): ApproachEffectResolution {
  const out: ApproachEffectResolution = { success, reputation: {}, items: [], unlocks: [], relationship: [], debuffs: [], lines: [] };
  const fires = (on: ChallengeEffectTrigger) => on === 'always' || (on === 'success' && success) || (on === 'failure' && !success);
  if (success) out.reputation[plan.region] = 2;
  plan.sideEffects.forEach(fx => {
    if (!fires(fx.on)) return;
    switch (fx.kind) {
      case 'reputation': out.reputation[fx.region] = (out.reputation[fx.region] || 0) + fx.delta; break;
      case 'item': out.items.push(fx.item); break;
      case 'unlock': if (!out.unlocks.includes(fx.challengeId)) out.unlocks.push(fx.challengeId); break;
      case 'relationship': out.relationship.push({ field: fx.field, delta: fx.delta }); break;
      case 'debuff': out.debuffs.push({ debuff: fx.debuff, days: Math.max(1, Math.round(fx.days)) }); break;
    }
  });
  (Object.keys(out.reputation) as ChallengeRegionCode[]).forEach(r => { const d = out.reputation[r] || 0; if (d) out.lines.push(`${d > 0 ? '⭐' : '⚠️'} Reputation in ${r} ${d > 0 ? '+' : ''}${d}`); });
  out.items.forEach(i => out.lines.push(`🎁 Received ${i}`));
  out.unlocks.forEach(id => { const d = getChallengeDefinition(id); out.lines.push(`🔓 Unlocked “${d ? d.name : id}”${d ? ` in ${d.region}` : ''}`); });
  out.debuffs.forEach(d => out.lines.push(`${CHALLENGE_DEBUFFS[d.debuff].icon} ${CHALLENGE_DEBUFFS[d.debuff].label} for ${d.days} day${d.days === 1 ? '' : 's'}`));
  return out;
}

export interface ApproachActorLike {
  money?: number;
  stats?: { strength?: number; charisma?: number; luck?: number; intelligence?: number } | null;
  startingStats?: { strength?: number; charisma?: number; luck?: number; intelligence?: number } | null;
  level?: number;
  xp?: number;
  character?: { name?: string } | null;
  currentRegion?: string;
  challengesCompleted?: string[];
  completedThisSeason?: string[];
  challengeMastery?: Record<string, number>;
  consecutiveWins?: number;
  regionalReputation?: unknown;
  debuffs?: ApproachDebuffLike[];
  inventory?: string[];
  unlockedChallengeIds?: unknown;
  masteryUnlocks?: string[];
}
export interface ApproachActorPatch {
  regionalReputation: RegionalReputationMap;
  unlockedChallengeIds: string[];
  debuffs: ApproachDebuffLike[];
  inventory: string[];
}
export function sanitizeUnlockedChallengeIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  raw.forEach(v => { if (typeof v === 'string' && v && !out.includes(v)) out.push(v); });
  return out.slice(-200);
}
/** The non-money part of an outcome as a state patch (reputation, unlocks, debuffs, items). */
export function applyApproachResolutionToActor(actor: ApproachActorLike, res: ApproachEffectResolution, extraReputation: RegionalReputationMap = {}, extraItems: readonly string[] = []): ApproachActorPatch {
  let rep = applyReputationDeltas(actor.regionalReputation, res.reputation);
  rep = applyReputationDeltas(rep, extraReputation);
  const unlocked = sanitizeUnlockedChallengeIds(actor.unlockedChallengeIds);
  res.unlocks.forEach(id => { if (!unlocked.includes(id)) unlocked.push(id); });
  let debuffs: ApproachDebuffLike[] = Array.isArray(actor.debuffs) ? actor.debuffs.filter(d => d && d.remainingDays > 0).map(d => ({ type: d.type, remainingDays: d.remainingDays })) : [];
  res.debuffs.forEach(d => {
    const existing = debuffs.find(x => x.type === d.debuff);
    debuffs = existing ? debuffs.map(x => x.type === d.debuff ? { ...x, remainingDays: Math.max(x.remainingDays, d.days) } : x) : [...debuffs, { type: d.debuff, remainingDays: d.days }];
  });
  const inventory = [...(Array.isArray(actor.inventory) ? actor.inventory : []), ...res.items, ...extraItems];
  return { regionalReputation: rep, unlockedChallengeIds: unlocked, debuffs, inventory };
}

// ---- Chains: progress, visibility, completion -------------------------------------------------------------
export interface ChallengeChainProgress {
  chainId: string;
  /** Leading steps completed at least once (prefix). Hidden step k is visible once this is ≥ k. */
  stepsDone: number;
  total: number;
  completed: boolean;
  nextChallengeId: string | null;
}
function challengeNameForId(id: string): string | null { const d = getChallengeDefinition(id); return d ? d.name : null; }
export function computeChainProgress(chain: ChallengeChainDefinition, completedNames: readonly string[]): ChallengeChainProgress {
  const done = new Set(completedNames || []);
  let stepsDone = 0;
  for (const id of chain.steps) { const n = challengeNameForId(id); if (n && done.has(n)) stepsDone += 1; else break; }
  const allDone = chain.steps.every(id => { const n = challengeNameForId(id); return Boolean(n && done.has(n)); });
  return { chainId: chain.id, stepsDone, total: chain.steps.length, completed: allDone, nextChallengeId: allDone ? null : chain.steps[stepsDone] || null };
}
export function chainsForChallenge(challengeId: string): ChallengeChainDefinition[] { return CHALLENGE_CHAINS.filter(c => c.steps.includes(challengeId)); }
export function newlyCompletedChains(before: readonly string[], after: readonly string[]): ChallengeChainDefinition[] {
  return CHALLENGE_CHAINS.filter(c => !computeChainProgress(c, before).completed && computeChainProgress(c, after).completed);
}
/** A definition is on the board when it is not hidden, was unlocked by a side effect, or its chain reached it. */
export function isChallengeDefinitionVisible(def: ChallengeDefinition, completedNames: readonly string[], unlockedIds: readonly string[]): boolean {
  if (!def.hiddenUntilUnlocked) return true;
  if ((unlockedIds || []).includes(def.id)) return true;
  return chainsForChallenge(def.id).some(c => computeChainProgress(c, completedNames).stepsDone >= c.steps.indexOf(def.id));
}
export function visibleFollowUpsForRegion(region: string, completedNames: readonly string[], unlockedIds: readonly string[]): ChallengeDefinition[] {
  return allRegisteredChallengeDefinitions().filter(d => d.hiddenUntilUnlocked && d.region === region && isChallengeDefinitionVisible(d, completedNames, unlockedIds));
}
export function chainStepNote(def: ChallengeDefinition, completedNames: readonly string[]): string | null {
  const chain = chainsForChallenge(def.id)[0];
  if (!chain) return null;
  const prog = computeChainProgress(chain, completedNames);
  const idx = chain.steps.indexOf(def.id);
  const nextId = chain.steps[idx + 1];
  const next = nextId ? getChallengeDefinition(nextId) : null;
  return `${chain.icon} ${chain.title} — step ${idx + 1} of ${chain.steps.length}${prog.completed ? ' (chain complete)' : ''}${next ? `; next: ${next.name} (${next.region})` : `; completes the chain (+$${chain.completionReward.money})`}`;
}
export function describeChainCompletion(chain: ChallengeChainDefinition): string {
  const reps = (Object.keys(chain.completionReward.reputation) as ChallengeRegionCode[]).map(r => `+${chain.completionReward.reputation[r]} ${r}`).join(', ');
  return `${chain.icon} Chain complete: ${chain.title}! +$${chain.completionReward.money}${reps ? `, reputation ${reps}` : ''}${chain.completionReward.item ? `, ${chain.completionReward.item}` : ''}`;
}

/** The region's challenge list for the given flags. Flags off → exactly the V9.5 four; WP3 content flags → the rotating board (SECTION 20AI). */
export function listRegionChallengeDefinitions(region: string, ctx: { settings: ChallengeContentSettingsLike | null | undefined; completedNames: readonly string[]; unlockedIds: readonly string[]; day?: number; seed?: number; seasonNames?: readonly string[]; themes?: readonly ContentTheme[] }): ChallengeDefinition[] {
  if (isChallengeBoardActive(ctx.settings)) {
    const board = computeChallengeBoard(region, challengeBoardRotationIndex(ctx.day ?? 1), { settings: ctx.settings, seed: Number(ctx.seed) || 1, seasonNames: ctx.seasonNames || [], completedNames: ctx.completedNames, unlockedIds: ctx.unlockedIds, themesOverride: ctx.themes });
    return [...board.slots, ...board.pinned];
  }
  const base = LEGACY_CHALLENGE_DEFINITIONS.filter(d => d.region === region);
  if (!ctx.settings || ctx.settings.challengeApproachesEnabled !== true) return base;
  return [...base, ...visibleFollowUpsForRegion(region, ctx.completedNames, ctx.unlockedIds)];
}

// ---- Rival AI: choosing an approach ----------------------------------------------------------------------
export interface ApproachAppetiteInput {
  personality?: string | null;
  aiStrategy?: string | null;
  mood?: string | null;
  /** Remembered rivalry toward the human (0–100) from AI memory. */
  rivalry?: number | null;
  /** AI net worth ÷ opponent net worth. */
  wealthRatio?: number | null;
}
const APPROACH_PERSONALITY_RISK: Readonly<Record<string, number>> = { balanced: 1.0, aggressive: 1.35, saver: 0.65, investor: 0.95, resource_trader: 0.9, challenge_hunter: 1.15, saboteur: 1.15, support_teammate: 0.85 };
const APPROACH_MOOD_RISK: Readonly<Record<string, number>> = { confident: 1.2, neutral: 1.0, desperate: 0.7, aggressive: 1.4 };
/** −1 (only safe approaches) … +1 (only high-variance approaches). Aggressive personalities and moods push up; savers and money-focused characters push down. */
export function deriveApproachRiskAppetite(i: ApproachAppetiteInput): number {
  let a = ((APPROACH_PERSONALITY_RISK[String(i.personality || 'balanced')] ?? 1) - 1) * 1.5;
  const strat = String(i.aiStrategy || '');
  if (strat === 'money-focused') a -= 0.3;
  else if (strat === 'challenge-focused') a += 0.2;
  else if (strat === 'exploration-focused') a += 0.1;
  a += ((APPROACH_MOOD_RISK[String(i.mood || 'neutral')] ?? 1) - 1) * 0.75;
  if (typeof i.rivalry === 'number' && Number.isFinite(i.rivalry)) a += Math.max(0, Math.min(100, i.rivalry)) / 250;
  if (typeof i.wealthRatio === 'number' && Number.isFinite(i.wealthRatio)) { if (i.wealthRatio < 0.9) a += 0.15; else if (i.wealthRatio > 1.2) a -= 0.15; }
  return Math.max(-1, Math.min(1, Math.round(a * 1000) / 1000));
}
/** Money expectation, plus or minus a volatility term by appetite, plus the value of side effects. */
export function scoreApproachPlanForAi(plan: ChallengeApproachPlan, appetite: number): number {
  const p = plan.successChance;
  let fxValue = 0;
  plan.sideEffects.forEach(fx => {
    const w = fx.on === 'success' ? p : fx.on === 'failure' ? 1 - p : 1;
    if (fx.kind === 'reputation') fxValue += w * fx.delta * 6;
    else if (fx.kind === 'item') fxValue += w * 40;
    else if (fx.kind === 'unlock') fxValue += w * 60;
    else if (fx.kind === 'debuff') fxValue -= w * fx.days * 30;
  });
  return Math.round((plan.expectedValue + appetite * 0.6 * plan.volatility + fxValue + p * 12) * 100) / 100;
}
export function chooseAiApproach(plans: readonly ChallengeApproachPlan[], appetite: number): { plan: ChallengeApproachPlan; score: number; scores: Array<{ approachId: string; score: number }> } | null {
  if (!plans.length) return null;
  const scores = plans.map(p => ({ approachId: p.approachId, score: scoreApproachPlanForAi(p, appetite) }));
  let best = 0;
  scores.forEach((s, i) => { if (s.score > scores[best].score || (s.score === scores[best].score && s.approachId.localeCompare(scores[best].approachId) < 0)) best = i; });
  return { plan: plans[best], score: scores[best].score, scores };
}

// ---- Memory: approach choices feed the opponent belief model -------------------------------------------
/** The CommittedMemoryAction type an approach choice is recorded as (classified bold→aggressive, steady/clever→economic, social→cooperative). */
export function approachMemoryActionType(style: ChallengeApproachStyle): string { return `challenge_approach_${style}`; }
/** Apply approach relationship side effects to every AI observer's view of the actor (bounded 0–100). */
export function applyApproachRelationshipDeltas(memories: AiMemoriesByActor, actorId: string, observerIds: readonly string[], deltas: ReadonlyArray<{ field: ApproachRelationshipField; delta: number }>, turn: number): AiMemoriesByActor {
  if (!deltas.length) return memories;
  const out: AiMemoriesByActor = { ...memories };
  observerIds.forEach(ownerId => {
    if (!ownerId || ownerId === actorId) return;
    const mem = out[ownerId];
    if (!mem) return;
    const prev = mem.relationships[actorId] || { actorId, trust: 50, respect: 50, rivalry: 0, reliability: 50, cooperation: 50, threat: 0, grievance: 0, gratitude: 0, lastUpdatedTurn: turn };
    const rel: AiRelationship = { ...prev, lastUpdatedTurn: turn };
    deltas.forEach(d => { rel[d.field] = Math.max(0, Math.min(100, Math.round((rel[d.field] + d.delta) * 100) / 100)); });
    out[ownerId] = { ...mem, relationships: { ...mem.relationships, [actorId]: rel } };
  });
  return out;
}

// ---- Canonical resolution (Co-Pilot / automation path through reduceGameAction) ----------------------------
export interface CanonicalApproachResult {
  ok: boolean;
  reason: string | null;
  success: boolean;
  plan: ChallengeApproachPlan | null;
  moneyDelta: number;
  xpGain: number;
  resolution: ApproachEffectResolution | null;
  chainsCompleted: string[];
}
/** Resolve `challenge_approach` for one actor. `draw` is only called once the request is valid. Mutates nothing. */
export function resolveCanonicalChallengeApproach(actor: ApproachActorLike, params: { challengeId?: unknown; approachId?: unknown; wager?: unknown } | null | undefined, draw: () => number, world?: { weather?: string; season?: string; activeEvents?: unknown }): CanonicalApproachResult {
  const fail = (reason: string): CanonicalApproachResult => ({ ok: false, reason, success: false, plan: null, moneyDelta: 0, xpGain: 0, resolution: null, chainsCompleted: [] });
  const def = typeof params?.challengeId === 'string' ? getChallengeDefinition(params.challengeId) : null;
  if (!def) return fail('Unknown challenge');
  const approach = def.approaches.find(a => a.id === params?.approachId);
  if (!approach) return fail('Unknown approach');
  if (actor.currentRegion && actor.currentRegion !== def.region) return fail(`You must be in ${def.region}`);
  const completed = Array.isArray(actor.challengesCompleted) ? actor.challengesCompleted : [];
  if (!isChallengeDefinitionVisible(def, completed, sanitizeUnlockedChallengeIds(actor.unlockedChallengeIds))) return fail('Challenge is still locked');
  if ((actor.completedThisSeason || []).includes(def.name)) return fail('Already completed this season');
  const wager = Math.max(MINIMUM_WAGER, Math.floor(Number(params?.wager) || MINIMUM_WAGER));
  const money = Number(actor.money) || 0;
  if (money < wager + approach.upfrontCost) return fail('Not enough money for the wager and fee');
  const legacyType = LEGACY_TYPE_FOR_TAG[def.type];
  const weatherMod = world?.weather ? Number(WEATHER_EFFECTS[world.weather]?.challengeModifier?.[legacyType]) || 0 : 0;
  const seasonMod = world?.season ? Number(SEASON_EFFECTS[world.season]?.challengeModifier?.[legacyType]) || 0 : 0;
  const eventBonus = regionalEventChallengeBonus(world?.activeEvents, def.region, legacyType);
  const plan = buildChallengeApproachPlan(def, approach, { stats: getActorStats(actor), talents: kernelTalentsOf(actor.character), level: actor.level || 0, situational: weatherMod + seasonMod + eventBonus, eventBonus, reputation: getActorRegionalReputation(actor, def.region), debuffs: actor.debuffs || [], wager });
  const success = draw() < plan.successChance;
  const resolution = resolveApproachSideEffects(plan, success);
  let moneyDelta = -approach.upfrontCost;
  let xpGain = 0;
  let chainsCompleted: string[] = [];
  if (success) {
    const mastery = (actor.challengeMastery?.[def.name] || 0) + 1;
    const core = computeChallengeRewardCore({ wager, rewardMultiplier: plan.rewardMultiplier, talents: kernelTalentsOf(actor.character), luckyStreak: Boolean(actor.masteryUnlocks?.includes('Lucky Streak')), consecutiveWins: actor.consecutiveWins || 0, masteryCount: mastery });
    moneyDelta += core.reward;
    xpGain = def.difficulty * 20;
    chainsCompleted = newlyCompletedChains(completed, [...completed, def.name]).map(c => c.id);
    chainsCompleted.forEach(id => { moneyDelta += CHALLENGE_CHAIN_BY_ID[id].completionReward.money; });
  } else {
    moneyDelta -= plan.failureLoss;
  }
  return { ok: true, reason: null, success, plan, moneyDelta, xpGain, resolution, chainsCompleted };
}

// ---- Co-Pilot -----------------------------------------------------------------------------------------------
/** Situational odds terms the module-level Co-Pilot can see (weather, season and regional events). */
export function approachSituationalFromWorld(world: { weather?: unknown; season?: unknown; activeEvents?: unknown } | null | undefined, region: string, legacyType: string): { situational: number; eventBonus: number } {
  const w = world && typeof world.weather === 'string' ? Number(WEATHER_EFFECTS[world.weather]?.challengeModifier?.[legacyType]) || 0 : 0;
  const s = world && typeof world.season === 'string' ? Number(SEASON_EFFECTS[world.season]?.challengeModifier?.[legacyType]) || 0 : 0;
  const e = regionalEventChallengeBonus(world?.activeEvents, region, legacyType);
  return { situational: w + s + e, eventBonus: e };
}
/** Up to two `challenge_approach` candidates: the best approach (by expected value) for the best challenges in the actor's region. */
export function buildCoPilotApproachCandidates(i: { actor: ApproachActorLike & { id?: string }; world: { weather?: unknown; season?: unknown; activeEvents?: unknown; day?: unknown } | null | undefined; cash: number; reserve: number; apRemaining: number; makeId: (catIdx: number, slug: string) => string; settings?: ChallengeContentSettingsLike | null; seed?: number; /** V9.9 (SECTION 20AR): the approach picker's own plans for a challenge at a wager (the play screen hands it in), so the candidate quotes the odds the roll will use. */ livePlans?: ((def: ChallengeDefinition, wager: number) => ChallengeApproachPlan[] | null) | null }): CoPilotActionCandidate[] {
  const region = String(i.actor.currentRegion || '');
  if (!isChallengeRegionCode(region)) return [];
  const completed = Array.isArray(i.actor.challengesCompleted) ? i.actor.challengesCompleted : [];
  const season = i.actor.completedThisSeason || [];
  const defs = listRegionChallengeDefinitions(region, { settings: { ...(i.settings || {}), challengeApproachesEnabled: true }, completedNames: completed, unlockedIds: sanitizeUnlockedChallengeIds(i.actor.unlockedChallengeIds), day: Number(i.world?.day) || 1, seed: i.seed, seasonNames: season }).filter(d => !season.includes(d.name));
  const spendable = Math.max(0, i.cash - i.reserve);
  const wager = Math.max(MINIMUM_WAGER, Math.min(300, Math.round(spendable * 0.15)));
  const options = defs.map(def => {
    const legacyType = LEGACY_TYPE_FOR_TAG[def.type];
    const world = approachSituationalFromWorld(i.world, region, legacyType);
    const plans = (i.livePlans ? i.livePlans(def, wager) : null) || buildAllApproachPlans(def, { stats: getActorStats(i.actor), talents: kernelTalentsOf(i.actor.character), level: i.actor.level || 0, situational: world.situational, eventBonus: world.eventBonus, reputation: getActorRegionalReputation(i.actor, region), debuffs: i.actor.debuffs || [], wager });
    const choice = chooseAiApproach(plans, 0);
    return choice ? { def, plan: choice.plan } : null;
  }).filter((x): x is { def: ChallengeDefinition; plan: ChallengeApproachPlan } => Boolean(x))
    .sort((a, b) => b.plan.expectedValue - a.plan.expectedValue || a.def.id.localeCompare(b.def.id))
    .slice(0, 2);
  return options.map(({ def, plan }) => {
    const chainNote = chainStepNote(def, completed);
    const blocker = spendable < wager + plan.upfrontCost ? 'Not enough spare cash above your reserve for the wager and fee' : i.apRemaining <= 0 ? 'No action points left this turn' : null;
    return {
      id: i.makeId(5, `approach_${def.id}_${plan.approachId}`),
      category: 'challenges',
      categoryIndex: 5,
      categoryName: 'Challenge / Quest Execution',
      title: `Attempt ${def.name} — ${plan.label} (${Math.round(plan.successChance * 100)}%)`,
      description: `${APPROACH_STYLE_ICON[plan.style]} ${APPROACH_STYLE_LABEL[plan.style]} approach using ${CHALLENGE_STAT_LABEL[plan.stat]}: ×${plan.rewardMultiplier}, failure costs $${plan.failureLoss}${plan.upfrontCost ? `, fee $${plan.upfrontCost}` : ''}.${chainNote ? ` ${chainNote}.` : ''}`,
      actionType: 'challenge_approach',
      apCost: 1,
      costEstimate: wager + plan.upfrontCost,
      expectedOutcome: `${Math.round(plan.successChance * 100)}% to win $${plan.basePayout}; ${plan.effectLines.slice(3).join('; ') || 'no side effects'}`,
      utilityScore: Math.max(40, Math.min(95, Math.round(60 + plan.expectedValue / 10 + (chainNote ? 8 : 0)))),
      riskFactor: Math.round((1 - plan.successChance) * 100),
      rewardScore: Math.max(10, Math.min(100, Math.round(plan.rewardMultiplier * 30))),
      longTermScore: chainNote ? 80 : 55,
      expectedStateDelta: { cashDelta: Math.round(plan.expectedValue), apDelta: -1, standingDelta: 2 },
      isValid: !blocker,
      invalidationReason: blocker || undefined,
      targetId: def.id,
      parameters: { challengeId: def.id, approachId: plan.approachId, wager, region }
    };
  });
}

// ---- Ask-the-Game ------------------------------------------------------------------------------------------------
export type ChallengeAdvisorTopic = 'approach' | 'chains' | 'reputation';
export function detectChallengeAdvisorQuery(raw: string): ChallengeAdvisorTopic | null {
  const q = ` ${String(raw || '').toLowerCase().replace(/[?!.,]/g, ' ').replace(/\s+/g, ' ').trim()} `;
  if (/\breputation\b|\bstanding with (the )?locals\b|\bhow do (the )?locals see me\b/.test(q)) return 'reputation';
  if (/\b(challenge )?chains?\b|\bfollow[- ]?ups?\b|\bunlock(s|ed)? (a |the |any )?(challenge|follow)/.test(q)) return 'chains';
  if (/\bapproach(es)?\b|\bbest way to\b|\bhow should i (do|tackle|attempt|take|approach)\b|\bwhich way should\b/.test(q)) return 'approach';
  if (/\bchallenge(s)?\b/.test(q) && /\b(best|which|should|safest|riskiest)\b/.test(q)) return 'approach';
  return null;
}
export interface ChallengeAdvisorContext {
  actor: ApproachActorLike;
  region: string;
  world?: { weather?: unknown; season?: unknown; activeEvents?: unknown } | null;
  wager: number;
  settings?: ChallengeContentSettingsLike | null;
  day?: number;
  seed?: number;
  themes?: readonly ContentTheme[];
}
export function buildChallengeAdvisorAnswer(query: string, topic: ChallengeAdvisorTopic, ctx: ChallengeAdvisorContext): GameIntelligenceAnswer {
  const completed = Array.isArray(ctx.actor.challengesCompleted) ? ctx.actor.challengesCompleted : [];
  const season = ctx.actor.completedThisSeason || [];
  const unlocked = sanitizeUnlockedChallengeIds(ctx.actor.unlockedChallengeIds);
  const lines: string[] = [];
  const evidence: GameIntelligenceEvidence[] = [];
  let title = '';
  if (topic === 'reputation') {
    title = 'Your regional reputation';
    CHALLENGE_REGION_CODES.forEach(r => {
      const rep = getActorRegionalReputation(ctx.actor, r);
      const band = reputationBand(rep);
      lines.push(`${r}: ${rep}/100 (${band.label}) — challenge odds ${pct(reputationOddsBonus(rep))}, shop prices ${pct(reputationPriceMultiplier(rep) - 1)}, regional events ×${reputationFavourableEventFactor(rep).toFixed(2)} when they help you.`);
    });
    lines.push('Reputation rises with successful challenges (+2 each) and with social approaches; reckless failures can cost it.');
    evidence.push({ source: 'Challenge Decision System', detail: 'Reputation stored on your character (missing regions count as 50).' });
  } else if (topic === 'chains') {
    title = 'Challenge chains';
    CHALLENGE_CHAINS.forEach(c => {
      const p = computeChainProgress(c, completed);
      const next = p.nextChallengeId ? getChallengeDefinition(p.nextChallengeId) : null;
      lines.push(`${c.icon} ${c.title}: ${p.completed ? 'complete ✅' : `${p.stepsDone}/${p.total}${next ? ` — next: ${next.name} (${next.region})` : ''}`} · reward $${c.completionReward.money}`);
    });
    const secrets = CHALLENGE_FOLLOW_UPS.filter(d => !chainsForChallenge(d.id).length);
    lines.push(`Some approaches unlock secret follow-ups too (${secrets.filter(d => unlocked.includes(d.id)).length}/${secrets.length} found).`);
    evidence.push({ source: 'Challenge Decision System', detail: 'Chain progress counts leading steps you have completed at least once.' });
  } else {
    const region = isChallengeRegionCode(ctx.region) ? ctx.region : null;
    title = region ? `Best approaches in ${region}` : 'Best approaches';
    const defs = region ? listRegionChallengeDefinitions(region, { settings: { ...(ctx.settings || {}), challengeApproachesEnabled: true }, completedNames: completed, unlockedIds: unlocked, day: ctx.day, seed: ctx.seed, seasonNames: season, themes: ctx.themes }).filter(d => !season.includes(d.name)) : [];
    if (!defs.length) lines.push('No open challenges here right now — travel to a region with challenges you have not completed this season.');
    defs.forEach(def => {
      const legacyType = LEGACY_TYPE_FOR_TAG[def.type];
      const w = approachSituationalFromWorld(ctx.world, def.region, legacyType);
      const plans = buildAllApproachPlans(def, { stats: getActorStats(ctx.actor), talents: kernelTalentsOf(ctx.actor.character), level: ctx.actor.level || 0, situational: w.situational, eventBonus: w.eventBonus, reputation: getActorRegionalReputation(ctx.actor, def.region), debuffs: ctx.actor.debuffs || [], wager: ctx.wager });
      const best = chooseAiApproach(plans, 0);
      if (!best) return;
      const others = plans.filter(p => p.approachId !== best.plan.approachId).map(p => `${p.label} ${Math.round(p.successChance * 100)}% ×${p.rewardMultiplier}`).join('; ');
      const note = chainStepNote(def, completed);
      lines.push(`${def.name}: best is “${best.plan.label}” (${CHALLENGE_STAT_LABEL[best.plan.stat]}, ${Math.round(best.plan.successChance * 100)}%, ×${best.plan.rewardMultiplier}${best.plan.upfrontCost ? `, fee $${best.plan.upfrontCost}` : ''}). Others: ${others}.${note ? ` ${note}.` : ''}`);
    });
    lines.push('Bold approaches pay most but risk debuffs; steady ones cost a fee and lose less; social ones build regional reputation.');
    evidence.push({ source: 'Challenge Decision System', detail: `Odds from your stats, level, reputation, conditions, weather, season and events at a $${ctx.wager} wager.` });
  }
  return { id: nextIntelligenceAnswerId('chal'), query, kind: 'next_step', title, lines: lines.slice(0, 14), evidence, buttons: [], sourceSystems: ['Challenge Decision System'], grounded: true };
}

// ---- UI ----------------------------------------------------------------------------------------------------------
export interface ChallengeApproachTheme { card: string; border: string; button: string; buttonSecondary: string }

export const RegionReputationBar = React.memo(function RegionReputationBar(props: { region: string; reputation: number; conditions?: readonly ApproachDebuffLike[] | null }) {
  const band = reputationBand(props.reputation);
  const color = band.tone === 'good' ? 'bg-emerald-500' : band.tone === 'info' ? 'bg-sky-500' : band.tone === 'warn' ? 'bg-amber-500' : 'bg-red-500';
  const active = (props.conditions || []).filter(d => isChallengeDebuffId(d.type) && d.remainingDays > 0);
  return (
    <div className="mb-4" data-testid="region-reputation" data-reputation={props.reputation}>
      <div className="flex items-center justify-between text-sm font-bold mb-1">
        <span>⭐ Reputation in {props.region}</span>
        <span className="text-xs opacity-80">{props.reputation}/100 · {band.label}</span>
      </div>
      <div className="w-full h-2 rounded bg-black/30 overflow-hidden" role="meter" aria-label={`Reputation in ${props.region}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={props.reputation}>
        <div className={`h-2 ${color}`} style={{ width: `${props.reputation}%` }} />
      </div>
      <div className="text-[11px] opacity-70 mt-1">Odds {pct(reputationOddsBonus(props.reputation))} · shop prices {pct(reputationPriceMultiplier(props.reputation) - 1)} · helpful events ×{reputationFavourableEventFactor(props.reputation).toFixed(2)}</div>
      {active.length > 0 && <div className="text-[11px] mt-1" data-testid="approach-conditions">{active.map(d => `${CHALLENGE_DEBUFFS[d.type as ChallengeDebuffId].icon} ${CHALLENGE_DEBUFFS[d.type as ChallengeDebuffId].label} (${d.remainingDays}d)`).join(' · ')}</div>}
    </div>
  );
});

export interface ChallengeApproachPickerProps {
  definition: ChallengeDefinition;
  plans: readonly ChallengeApproachPlan[];
  stats: { strength: number; charisma: number; luck: number; intelligence: number };
  wager: number;
  minWager: number;
  maxWager: number;
  money: number;
  canAct: boolean;
  chainNote: string | null;
  reputation: number;
  conditions?: readonly ApproachDebuffLike[] | null;
  theme: ChallengeApproachTheme;
  onWagerChange: (wager: number) => void;
  onChoose: (approachId: string) => void;
  onClose: () => void;
}
export const ChallengeApproachPicker = React.memo(function ChallengeApproachPicker(p: ChallengeApproachPickerProps) {
  const best = chooseAiApproach(p.plans, 0);
  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50" role="dialog" aria-modal="true" aria-label={`Choose how to attempt ${p.definition.name}`} data-testid="approach-picker" onClick={p.onClose}>
      <div className={`${p.theme.card} ${p.theme.border} border rounded-xl p-5 max-w-3xl w-full max-h-[calc(100dvh-2rem)] overflow-y-auto`} onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-start gap-3 mb-2">
          <div>
            <h3 className="text-xl font-bold">🎯 {p.definition.name}</h3>
            <div className="text-xs opacity-75">{p.definition.region} · {'⭐'.repeat(p.definition.difficulty)} · {p.definition.type}{p.definition.blurb ? ` · ${p.definition.blurb}` : ''}</div>
            {p.chainNote && <div className="text-xs mt-1 text-amber-300" data-testid="approach-chain-note">{p.chainNote}</div>}
          </div>
          <button type="button" onClick={p.onClose} className={`${p.theme.buttonSecondary} px-3 py-1 rounded`} aria-label="Close approach picker">✕</button>
        </div>
        <div className="flex items-center gap-2 text-sm mb-3">
          <label htmlFor="approach-wager" className="font-semibold">Wager</label>
          <input id="approach-wager" type="range" min={p.minWager} max={Math.max(p.minWager, p.maxWager)} step={v101WagerStep(p.maxWager)} value={Math.min(Math.max(p.wager, p.minWager), Math.max(p.minWager, p.maxWager))} onChange={e => p.onWagerChange(parseInt(e.target.value, 10) || p.minWager)} className="flex-1" aria-label="Wager amount" />
          <span className="font-bold w-16 text-right">${p.wager}</span>
          <span className="text-xs opacity-70">· reputation {p.reputation}/100</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {p.plans.map(plan => {
            const affordable = p.money >= plan.wager + plan.upfrontCost;
            const isBest = best?.plan.approachId === plan.approachId;
            return (
              <div key={plan.approachId} className={`${p.theme.border} border rounded-lg p-3 flex flex-col ${isBest ? 'ring-2 ring-emerald-400/60' : ''}`} data-testid={`approach-${plan.approachId}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold">{plan.label}</span>
                  <span className="text-[10px] uppercase tracking-wide opacity-80">{APPROACH_STYLE_ICON[plan.style]} {APPROACH_STYLE_LABEL[plan.style]}</span>
                </div>
                <div className="text-xs opacity-80 mt-1">{plan.description}</div>
                <div className="mt-2 inline-flex items-center gap-1 self-start rounded px-2 py-0.5 text-xs font-bold bg-sky-500/20 text-sky-200" data-testid="approach-stat">{CHALLENGE_STAT_ICON[plan.stat]} {CHALLENGE_STAT_LABEL[plan.stat]} {p.stats[plan.stat]}</div>
                <div className={`text-2xl font-black mt-2 ${plan.successChance >= 0.5 ? 'text-emerald-400' : 'text-amber-400'}`} data-testid="approach-odds">{Math.round(plan.successChance * 100)}%</div>
                <ul className="text-xs mt-1 space-y-0.5 list-disc list-inside">
                  {plan.effectLines.map((l, idx) => <li key={idx}>{l}</li>)}
                </ul>
                <details className="text-xs mt-2">
                  <summary className="cursor-pointer underline opacity-80">Why these odds?</summary>
                  <ul className="mt-1 space-y-0.5">{plan.odds.lines.map((l, idx) => <li key={idx}>{l}</li>)}</ul>
                </details>
                <div className="flex-1" />
                <button type="button" disabled={!p.canAct || !affordable} onClick={() => p.onChoose(plan.approachId)} className={`${p.theme.button} text-white px-3 py-2 rounded-lg mt-3 disabled:opacity-50`} data-testid={`approach-choose-${plan.approachId}`}>
                  {affordable ? `${plan.label} ($${plan.wager}${plan.upfrontCost ? ` + $${plan.upfrontCost} fee` : ''})` : 'Not enough money'}
                </button>
              </div>
            );
          })}
        </div>
        {(p.conditions || []).some(d => isChallengeDebuffId(d.type) && d.remainingDays > 0) && (
          <div className="text-xs mt-3 opacity-80" data-testid="approach-picker-conditions">Active conditions: {(p.conditions || []).filter(d => isChallengeDebuffId(d.type) && d.remainingDays > 0).map(d => `${CHALLENGE_DEBUFFS[d.type as ChallengeDebuffId].icon} ${CHALLENGE_DEBUFFS[d.type as ChallengeDebuffId].label} (${d.remainingDays}d) — ${CHALLENGE_DEBUFFS[d.type as ChallengeDebuffId].description}`).join(' · ')}</div>
        )}
      </div>
    </div>
  );
});

// ---- Self-tests (cd01–cd40) -----------------------------------------------------------------------------------

