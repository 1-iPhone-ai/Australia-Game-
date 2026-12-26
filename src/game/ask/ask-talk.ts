// <imports> written by `npm run imports`: do not edit this block
import { type GameIntelligenceAnswer, type GameIntelligenceButton } from '../screens/play-experience';
import { type AtlasBlock, type AtlasMove } from '../../atlas/types';
import { atlasRegionKnown } from '../../atlas/panels';
import { type KernelPlay } from '../play/kernel-play';
import { atlasDeal, atlasMoves } from '../play/atlas-quotes';
import { atlasHeading, atlasMoveOf, type AtlasScene } from '../play/atlas-view';
import { Thoughts } from '../play/thoughts';
import { atlasFinalAdvised } from '../play/atlas-aim';
import { askNamesIn } from './ask-words';
import { askIsQuestion, type AskKind, type AskRequest, askUnderstand } from './ask-request';
import { askAnswer } from './ask-answers';
// </imports>
// ============================================================================
// ASK ON THE OLD PLAY PAGE
// ============================================================================
// The Intelligence tab shows the same answers as the Atlas, as cards with lines and buttons. It answers questions about
// the match itself. Instructions ("hold Queensland and avoid Tasmania") and the tab's own systems (strategies, watching,
// deals, contracts) stay with the older engine until the Co-Pilot's mandates replace them.
// ============================================================================

const ASK_OLD_PAGE: ReadonlySet<AskKind> = new Set<AskKind>(['move', 'standing', 'why', 'money', 'rival', 'region', 'site', 'goods', 'loan', 'whatif', 'compare', 'plan', 'recover', 'facts', 'last', 'others', 'pick', 'because']);
/** Said about a strategy the player set up in this tab: the older engine keeps it, so it also reports on it. */
const ASK_OWN_STRATEGY = /\b(my|our|the|current|active) (plan|strategy|mission|phase)\b|\bon track\b/i;
/** These belong to the page itself: its own help and settings answer them. */
const ASK_OF_THE_PAGE = ['save', 'load', 'undo', 'settings', 'difficulty', 'new', 'help', 'history', 'records'];
const ASK_OLD_TOPICS = ['streak', 'mastery', 'loan', 'luck', 'ability', 'regions', 'stake', 'travel', 'prices', 'chance', 'sites', 'networth', 'odds', 'character', 'actions', 'game', 'turns', 'order', 'worth', 'night', 'meet'];

/** An answer as lines of text, each block under its own heading. */
export function askPlain(blocks: readonly AtlasBlock[]): string[] {
  return blocks.flatMap(block => {
    switch (block.kind) {
      case 'title': return [`${block.text}:`];
      case 'text': return [block.text];
      case 'log': return [...block.rows];
      case 'facts': return block.rows.map(row => `${row.label}: ${row.text ?? ''}`);
      case 'bars': case 'odds': return block.rows.map(row => `${row.label}: ${row.text}`);
      case 'plans': return block.rows.map(row => `${row.label}: ${row.text}. ${row.note}`);
      default: return [];
    }
  });
}

/** One conversation about one match: what was asked last and which moves that answer offered. */
export class AskTalk {
  private request: AskRequest | null = null;
  private offers: readonly AtlasMove[] = [];
  private count = 0;
  constructor(private readonly game: KernelPlay) {}
  clear(): void { this.request = null; this.offers = []; }

  /** Null = the older engine should answer. `wait` = why the player cannot play now, or ''; `planned` = a strategy of the player's own is running. */
  answer(text: string, wait: string, planned: boolean): GameIntelligenceAnswer | null {
    if (!this.game.on || planned && ASK_OWN_STRATEGY.test(text)) return null;
    const s = this.game.look(), rival = this.game.opponent(s), request = askUnderstand(text, askNamesIn(s, rival), this.request);
    const mine = ASK_OLD_PAGE.has(request.kind) ? !(request.kind === 'region' && request.about === 'safe') && request.about !== 'problem' && !(request.kind === 'facts' && ASK_OF_THE_PAGE.includes(request.about)) : request.kind === 'explain' && ASK_OLD_TOPICS.includes(request.about);
    if (!mine || !askIsQuestion(text) && !['pick', 'others'].includes(request.kind) && !(request.kind === 'because' && request.about === '')) return null; // "go for Victoria but not Tasmania" is a strategy, "because?" is not
    const best = wait === '' && !s.over ? this.game.advice() : null, region = s.rules.tables.regions[s.sides[0].region];
    const { foresee, long } = new Thoughts((state, style, anew) => this.game.foresee(state, style, anew));
    const scene: AtlasScene = {
      s, past: this.game.past(), ui: { region: atlasRegionKnown(region) ? region : 'QLD', tab: 'adviser', layer: 'hold', question: null }, stake: null, rival, level: this.game.level, wait, status: '', heading: rival === '' || s.over ? [] : atlasHeading(s, this.game.level, this.game.words()), that: null,
      ahead: s.over ? this.game.foresee(s) : this.game.outlook(), foresee, long, aim: this.game.aim()
    };
    const said = askAnswer(scene, request, best, this.offers.length > 0 ? this.offers : [atlasFinalAdvised(scene, best) ?? (best ? atlasMoveOf(s, best, wait) : null)].filter(move => move !== null), true), id = `ask_${++this.count}`;
    this.request = request; this.offers = said.offers;
    return {
      id, query: text, kind: 'next_step', title: said.title, lines: askPlain(said.blocks), evidence: [], sourceSystems: ['Rules', 'Match record', 'Forecast'], grounded: true,
      buttons: [
        ...said.offers.filter(move => !move.blocked && (atlasMoves(s, move.key) ?? []).length > 0).slice(0, 3).map((move, i): GameIntelligenceButton => ({ id: `${id}_${i}`, kind: 'play', label: move.detail ? `${move.title}, ${move.detail}` : move.title, play: { key: move.key, deal: atlasDeal(s, move.key) }, tone: i === 0 ? 'primary' : 'secondary' })),
        ...said.next.map((query, i): GameIntelligenceButton => ({ id: `fu_${id}_${i}`, kind: 'ask', label: query, query }))
      ]
    };
  }
}
