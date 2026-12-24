// <imports> written by `npm run imports`: do not edit this block
// </imports>
// What the Atlas screen shows, as plain data. The screen never works out a rule, a price or a chance itself: the host hands it
// finished values and gets back the key of the button that was pressed. Looking at anything therefore cannot change a match.

export type AtlasRegionId = 'ACT' | 'NSW' | 'NT' | 'QLD' | 'SA' | 'TAS' | 'VIC' | 'WA';
export type AtlasLayer = 'hold' | 'value' | 'rival';
export type AtlasTab = 'region' | 'adviser' | 'plan';
export type AtlasTone = 'you' | 'foe';
/** The drawing on a visitor's marker. The player always drives the van; the others show who they are. */
export type AtlasBadge = 'van' | 'flask' | 'briefcase' | 'compass' | 'camera';

/** One thing the player can do. `key` names the exact action, amount included, so what runs is what was shown. */
export interface AtlasMove {
  readonly key: string;
  readonly title: string;
  readonly detail?: string;
  /** Why it cannot be done now. The button stays visible and switched off. */
  readonly blocked?: string;
  /** What a screen reader hears when the title alone is not enough. */
  readonly spoken?: string;
}

export interface AtlasSite {
  readonly key: string;
  readonly name: string;
  readonly region: AtlasRegionId;
  readonly at: readonly [number, number];
  readonly state: 'open' | 'you' | 'foe' | 'shut';
  /** Chance of success for the player right now, 0 to 1. */
  readonly chance: number | null;
  readonly win?: string;
  readonly lose?: string;
  /** Shown instead of the odds once the site is closed, for example "You won it, day 11". */
  readonly closed?: string;
  readonly note?: string;
  readonly move?: AtlasMove;
}

export interface AtlasMapRegion {
  readonly id: AtlasRegionId;
  readonly holder: AtlasTone | null;
  /** 0 to 4: how good the best opportunity there is, compared with the rest of the country. */
  readonly worth: number;
  readonly worthText: string;
  /** Chance that the rival is there next, 0 to 1. */
  readonly rival: number;
  /** The rival says that it is going there. Drawn on its own layer, as a dashed line: it was said, not seen. */
  readonly claimed?: boolean;
  /** The region that pays most in this part of a contested match. */
  readonly star?: boolean;
  /** One line for the screen reader, for example "Queensland, you hold it, 3 open sites". */
  readonly spoken: string;
}

export interface AtlasVisitor {
  readonly key: string;
  readonly name: string;
  readonly tone: AtlasTone;
  readonly badge: AtlasBadge;
  readonly region: AtlasRegionId;
  /** The person at this screen. Team mates share the tone and are drawn smaller. */
  readonly me?: boolean;
}

export interface AtlasArrow { readonly to: AtlasRegionId; readonly from: AtlasRegionId; readonly chance: number }

export interface AtlasMapView {
  readonly regions: readonly AtlasMapRegion[];
  readonly sites: readonly AtlasSite[];
  readonly visitors: readonly AtlasVisitor[];
  readonly arrows: readonly AtlasArrow[];
}

export interface AtlasScore { readonly name: string; readonly tone: AtlasTone; readonly text: string }
export interface AtlasSummary {
  readonly day: number;
  readonly days: number;
  readonly season: string;
  readonly scores: readonly AtlasScore[];
  readonly outlook: { readonly label: string; readonly text: string; readonly share: number | null };
}

export interface AtlasSegments { readonly key: string; readonly label: string; readonly value: string; readonly options: readonly { readonly value: string; readonly label: string }[] }

export interface AtlasRegionPanel {
  readonly id: AtlasRegionId;
  readonly name: string;
  readonly sign: string;
  /** Who leads here, and by how much. Left out when the rules of the match know no such thing. */
  readonly standing?: { readonly title: string; readonly you: number; readonly foe: number; readonly note: string };
  readonly sitesTitle: string;
  readonly stake?: AtlasSegments;
  readonly sites: readonly AtlasSite[];
  readonly moves: readonly AtlasMove[];
  /** Less common moves and tools, folded away behind one button. */
  readonly more: readonly { readonly key: string; readonly title: string; readonly note?: string; readonly rows: readonly AtlasRow[]; readonly rest?: { readonly title: string; readonly rows: readonly AtlasRow[] } }[];
}
export interface AtlasRow { readonly key: string; readonly label: string; readonly text?: string; readonly move?: AtlasMove }

/** The parts an answer is made of. Every number in one comes from the match record or from the forecast. */
export type AtlasBlock =
  | { readonly kind: 'title'; readonly text: string }
  | { readonly kind: 'text'; readonly text: string }
  | { readonly kind: 'bars'; readonly rows: readonly { readonly label: string; readonly value: number; readonly text: string }[] }
  | { readonly kind: 'odds'; readonly rows: readonly { readonly label: string; readonly share: number; readonly text: string }[] }
  | { readonly kind: 'plans'; readonly rows: readonly AtlasPlanRow[] }
  | { readonly kind: 'log'; readonly rows: readonly string[] }
  | { readonly kind: 'facts'; readonly rows: readonly AtlasRow[] }
  | { readonly kind: 'choices'; readonly rows: readonly AtlasSegments[] }
  | { readonly kind: 'moves'; readonly rows: readonly (AtlasMove & { readonly style?: 'main' | 'plain' })[] };
export interface AtlasPlanRow { readonly label: string; readonly text: string; readonly low: number; readonly mid: number; readonly high: number; readonly note: string; readonly move?: AtlasMove }

/** `asked` = the question in the reader's own words, `next` = questions that can follow it. The answers behind the buttons have neither. */
export interface AtlasAnswer { readonly title: string; readonly blocks: readonly AtlasBlock[]; readonly asked?: string; readonly next?: readonly string[] }
export interface AtlasAdviser {
  readonly title: string;
  readonly reason: string;
  readonly move?: AtlasMove;
  /** Other ways to go on, after the match: the full results, the main menu. */
  readonly others?: readonly AtlasMove[];
  /** Something that waits for an answer today, between the recommendation and the questions. */
  readonly today?: readonly AtlasBlock[];
  /** What the rival said today, in its own words. */
  readonly quote?: string;
  readonly questions: readonly { readonly key: string; readonly label: string }[];
  /** The hint in the field for questions of one's own. Without it there is no field. */
  readonly ask?: string;
  readonly answer: AtlasAnswer | null;
}

export interface AtlasStep { readonly key: string; readonly when: string; readonly title: string; readonly detail: string }
export interface AtlasChart {
  readonly days: number;
  /** Lead at the end of each day played, day 0 first. */
  readonly past: readonly number[];
  /** Low, middle and high lead for each day still to come. Empty when nothing is forecast. */
  readonly ahead: readonly (readonly [number, number, number])[];
  readonly label: string;
  /** One sentence for each day, in the same order as the days. */
  readonly notes: readonly string[];
  /** What is counted: dollars unless it says something else. */
  readonly unit?: 'count';
  /** The word at the zero line, "Level" unless it says something else. */
  readonly zero?: string;
}
/** `about` is one text on the steps, drawn right under them; the blocks follow the chart, and `fold` is folded away behind its title at the end. */
export interface AtlasPlan { readonly title: string; readonly steps: readonly AtlasStep[]; readonly empty: string; readonly about?: string; readonly blocks: readonly AtlasBlock[]; readonly chartTitle: string; readonly chart: AtlasChart | null; readonly fold?: { readonly title: string; readonly blocks: readonly AtlasBlock[] } }

export interface AtlasDock {
  /** Actions left and actions a day. A total of 0 = the match has no limit, and no dots are drawn. */
  readonly left: number;
  readonly total: number;
  readonly move: AtlasMove | null;
  /** Shown in place of the move, for example "No actions left today." */
  readonly status: string;
  /** Small buttons before the last one: the day before and the day after, while somebody looks back. */
  readonly others?: readonly AtlasMove[];
  readonly end: AtlasMove;
}

export interface AtlasBriefing { readonly title: string; readonly lines: readonly string[]; readonly close: string }
/** The result of a site, as something to watch: a bar split at the odds and a marker that stops where the dice fell. */
export interface AtlasReveal { readonly key: string; readonly title: string; readonly chance: number; readonly roll: number; readonly won: boolean; readonly text: string }

export interface AtlasNotice { readonly key: string; readonly text: string; readonly tone: 'good' | 'plain' | 'bad' }
export interface AtlasMenuList { readonly title: string; readonly rows: readonly AtlasMove[]; readonly close: string }

export interface AtlasView {
  readonly summary: AtlasSummary;
  /** Empty when the player is alone: the map then has no filter for a rival. */
  readonly rivalName: string;
  readonly map: AtlasMapView;
  readonly region: AtlasRegionPanel;
  readonly adviser: AtlasAdviser;
  readonly plan: AtlasPlan;
  readonly dock: AtlasDock;
  readonly briefing: AtlasBriefing | null;
  readonly reveal: AtlasReveal | null;
  /** What a move did, when it needs no card of its own: "Found Wool." It leaves by itself. */
  readonly notice: AtlasNotice | null;
  /** The list behind the menu button, while it is open. */
  readonly menu: AtlasMenuList | null;
  /** The match is finished. The map stays, nothing can be played. */
  readonly over: boolean;
}

/** What is open on the screen. It belongs to the reader, not to the match, and survives turning the phone. */
export interface AtlasUi { readonly region: AtlasRegionId; readonly tab: AtlasTab; readonly layer: AtlasLayer; readonly question: string | null }

export interface AtlasCommands {
  /** Play the action with this key. */
  readonly play: (key: string) => void;
  readonly endDay: () => void;
  readonly select: (region: AtlasRegionId) => void;
  readonly openTab: (tab: AtlasTab) => void;
  readonly showLayer: (layer: AtlasLayer) => void;
  readonly ask: (question: string | null) => void;
  /** A question in the reader's own words. */
  readonly askOwn?: (text: string) => void;
  /** Somebody is about to type a question. */
  readonly askSoon?: () => void;
  readonly choose: (key: string, value: string) => void;
  readonly closeBriefing: () => void;
  readonly closeReveal: () => void;
  readonly closeNotice?: () => void;
  readonly openMenu?: () => void;
  readonly closeMenu?: () => void;
}
