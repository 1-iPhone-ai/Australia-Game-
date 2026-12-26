// <imports> written by `npm run imports`: do not edit this block
// </imports>
// What the Atlas screen shows, as plain data. The screen never works out a rule, a price or a chance itself: the host hands it
// finished values and gets back the key of the button that was pressed. Looking at anything therefore cannot change a match.

export type AtlasRegionId = 'ACT' | 'NSW' | 'NT' | 'QLD' | 'SA' | 'TAS' | 'VIC' | 'WA';
/** The first three have a button above the map. The others are chosen in the menu, and say above the map what they show. */
export type AtlasLayer = 'hold' | 'value' | 'rival' | 'odds' | 'goods' | 'fares' | 'events';
export type AtlasTab = 'region' | 'adviser' | 'plan';
export type AtlasTone = 'you' | 'foe';
/** The drawing on a visitor's marker. The player always drives the van; the others show who they are. */
export type AtlasBadge = 'van' | 'flask' | 'briefcase' | 'compass' | 'camera' | 'guess';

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
  /** 0 to 4: how good the best opportunity there is, compared with the rest of the country. On a layer of the menu: what that one shows. */
  readonly worth: number;
  readonly worthText: string;
  /** Chance that the rival is there next, 0 to 1. */
  readonly rival: number;
  /** The rival says that it is going there. Drawn on its own layer, as a dashed line: it was said, not seen. */
  readonly claimed?: boolean;
  /** The region that pays most in this part of a contested match, or the one where the final of a tour waits. */
  readonly star?: boolean;
  /** Both sides have what the first layer shows, as with the stamps of a tour: the region is drawn in both colours. */
  readonly both?: boolean;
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
  /** What a layer of the menu shows, in one sentence. */
  readonly legend?: { readonly title: string; readonly text: string };
  /** The trips of the plan, place after place, beginning where the player stands. Drawn while the plan is open. */
  readonly route?: readonly AtlasRegionId[];
  /** The last trip of the rival, drawn on its own layer. */
  readonly trail?: { readonly from: AtlasRegionId; readonly to: AtlasRegionId };
}

export interface AtlasScore { readonly name: string; readonly tone: AtlasTone; readonly text: string }
export interface AtlasSummary {
  readonly day: number;
  readonly days: number;
  readonly season: string;
  readonly scores: readonly AtlasScore[];
  readonly outlook: { readonly label: string; readonly text: string; readonly share: number | null };
}

/** One of several values, as a control names it. */
export interface AtlasOption { readonly value: string; readonly label: string }
export interface AtlasSegments { readonly key: string; readonly label: string; readonly value: string; readonly options: readonly AtlasOption[] }

export interface AtlasRegionPanel {
  readonly id: AtlasRegionId;
  readonly name: string;
  readonly sign: string;
  /** Who leads here, and by how much. Left out when the rules of the match know no such thing. */
  readonly standing?: { readonly title: string; readonly you: number; readonly foe: number; readonly note: string };
  /** What the match wants from this region, in one or two sentences. */
  readonly note?: string;
  readonly sitesTitle: string;
  readonly stake?: AtlasSegments;
  readonly sites: readonly AtlasSite[];
  readonly moves: readonly AtlasMove[];
  /** Less common moves and tools, folded away behind one button. `moreTitle` = its text where the player does not stand. */
  readonly moreTitle?: string;
  readonly more: readonly { /** The keyboard leads to a group by this name. */ readonly key: string; readonly title: string; readonly note?: string; readonly rows: readonly AtlasRow[]; readonly rest?: { readonly title: string; readonly rows: readonly AtlasRow[] } }[];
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
  /** Things that happened, each with the marker of who did it. One with a `key` is a button that leads to its place. */
  | { readonly kind: 'events'; readonly rows: readonly { readonly id: string; readonly text: string; readonly tone: AtlasTone | null; readonly key?: string; readonly spoken?: string }[] }
  /** Keys of the keyboard and what they do. */
  | { readonly kind: 'keys'; readonly rows: readonly (readonly [key: string, text: string])[] }
  | { readonly kind: 'facts'; readonly rows: readonly AtlasRow[] }
  | { readonly kind: 'choices'; readonly rows: readonly AtlasSegments[] }
  | { readonly kind: 'moves'; readonly rows: readonly (AtlasMove & { readonly style?: 'main' | 'plain' })[] };
export interface AtlasPlanRow { readonly label: string; readonly text: string; readonly low: number; readonly mid: number; readonly high: number; readonly note: string; readonly move?: AtlasMove }

/** `asked` = the question in the reader's own words, `next` = questions that can follow it. The answers behind the buttons have neither. */
export interface AtlasAnswer { readonly title: string; readonly blocks: readonly AtlasBlock[]; readonly asked?: string; readonly next?: readonly string[]; /** The answer is still being worked out: this stands there until it comes. */ readonly thinks?: boolean }
export interface AtlasAdviser {
  readonly title: string;
  readonly reason: string;
  /** Somebody else is playing: what was done so far, and the way back. */
  readonly log?: readonly AtlasBlock[];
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
export interface AtlasPlan { /** Why today does not begin as the plan said yesterday. */ readonly news?: string; /** Approves today's steps, all in one. */ readonly act?: { readonly text: string; readonly move: AtlasMove }; /** Where its trips lead, beginning where the player stands. */ readonly route?: readonly AtlasRegionId[]; /** What the match is about, above the steps, when the score does not say it. */ readonly goals?: { readonly title: string; readonly blocks: readonly AtlasBlock[] }; readonly title: string; readonly steps: readonly AtlasStep[]; readonly empty: string; readonly about?: string; readonly blocks: readonly AtlasBlock[]; readonly chartTitle: string; readonly chart: AtlasChart | null; readonly fold?: { readonly title: string; readonly blocks: readonly AtlasBlock[] } }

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

/** `hint` = the one thing worth doing something about today, with the way there. */
export interface AtlasBriefing { readonly title: string; readonly lines: readonly string[]; readonly close: string; readonly hint?: { readonly text: string; readonly move: AtlasMove } }
/** The result of a site, as something to watch: a bar split at the odds and a marker that stops where the dice fell. */
export interface AtlasReveal { readonly key: string; readonly title: string; readonly chance: number; readonly roll: number; readonly won: boolean; readonly text: string }

/** `quiet` = the button had said it already: it is read out, not shown. */
export interface AtlasNotice { readonly key: string; readonly text: string; readonly tone: 'good' | 'plain' | 'bad'; readonly quiet?: boolean }
/** The idea of the day in a new player's first match, above the panel. `point` names the control that gets a ring. */
export interface AtlasLesson { readonly title?: string; readonly text?: string; readonly point?: 'try' | 'end' | 'rival' | 'go' | 'sell' | 'ask' | 'plan'; readonly goal?: { readonly text: string; readonly share: number } }
export interface AtlasMenuList { readonly title: string; readonly rows: readonly AtlasMove[]; readonly close: string }

export interface AtlasView {
  readonly summary: AtlasSummary;
  /** Empty when the player is alone: the map then has no filter for a rival. */
  readonly rivalName: string;
  /** What the first filter of the map is called when it shows something else than who holds a region. */
  readonly holdName?: string;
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
  /** Only in the first match of a new player. */
  readonly lesson?: AtlasLesson | null;
  /** The match is finished. The map stays, nothing can be played. */
  readonly over: boolean;
}

// ---- Forms: the setup of a match and the settings ------------------------------------------------------------------------

export type AtlasFieldValue = string | number | boolean;
/** One of several answers, drawn as a card. */
export interface AtlasPick { readonly value: string; readonly title: string; /** A word at the end of the title's line. */ readonly tag?: string; readonly text?: string; readonly badge?: AtlasBadge; readonly blocked?: string }
interface AtlasFieldBase { readonly key: string; readonly label: string; /** What it changes, in one line. */ readonly text?: string; /** Why it cannot be changed now ('' = there is nothing to say). The field stays visible and switched off. */ readonly blocked?: string }
export type AtlasField =
  /** Cards, one below the other or in pairs. `spoken` names the group when it has no label of its own. */
  | (AtlasFieldBase & { readonly kind: 'picks'; readonly value: string; readonly options: readonly AtlasPick[]; readonly pair?: boolean; readonly spoken?: string })
  | (AtlasFieldBase & { readonly kind: 'segments' | 'list'; readonly value: string; readonly options: readonly AtlasOption[] })
  | (AtlasFieldBase & { readonly kind: 'switch'; readonly on: boolean })
  | (AtlasFieldBase & { readonly kind: 'range'; readonly value: number; readonly min: number; readonly max: number; readonly step: number; readonly shown: string })
  | (AtlasFieldBase & { readonly kind: 'words'; readonly value: string; readonly hint?: string; readonly most: number })
  | (AtlasFieldBase & { readonly kind: 'press'; readonly title: string })
  | (AtlasFieldBase & { readonly kind: 'note' });

/** One question of the setup, with a tab of its own. */
export interface AtlasQuestion { readonly key: string; readonly tab: string; readonly title: string; readonly fields: readonly AtlasField[]; readonly note?: string }
export interface AtlasSetupView {
  readonly title: string;
  readonly line: string;
  readonly version: string;
  /** The name of the panel, for somebody who does not see it. */
  readonly panel: string;
  /** The open question. */
  readonly tab: string;
  readonly map: AtlasMapView;
  readonly mapName: string;
  readonly region: AtlasRegionId;
  /** A match that was left and can be continued. */
  readonly waiting: { readonly title: string; readonly text: string; readonly drop: AtlasMove } | null;
  /** Something new that is said once, with the button that closes it. */
  readonly news: { readonly title: string; readonly text: string; readonly close: AtlasMove } | null;
  readonly questions: readonly AtlasQuestion[];
  readonly adjust: { readonly title: string; readonly note: string; readonly fields: readonly AtlasField[]; readonly open: boolean } | null;
  readonly start: AtlasMove;
  readonly resume: AtlasMove | null;
  readonly links: readonly AtlasMove[];
  readonly menu: AtlasMenuList | null;
}

/** What is open on the screen. It belongs to the reader, not to the match, and survives turning the phone. */
export interface AtlasUi { readonly region: AtlasRegionId; readonly tab: AtlasTab; readonly layer: AtlasLayer; readonly question: string | null; /** The place a key, the menu or the search has led to (its `data-group`); `n` counts the times. */ readonly more?: { readonly group: string; readonly n: number } | null }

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
  /** Says why the button that was tapped is switched off. */
  readonly explain?: (why: string) => void;
  readonly closeBriefing: () => void;
  readonly closeReveal: () => void;
  readonly closeNotice?: () => void;
  readonly openMenu?: () => void;
  readonly closeMenu?: () => void;
}

// ---- Windows ---------------------------------------------------------------------------------------------------------------

/** A part of a window: a heading, then texts, lists and facts, then fields. `fold` = folded away behind its title, `alert` = read out at once. */
export interface AtlasPagePart { readonly key: string; readonly title?: string; readonly blocks?: readonly AtlasBlock[]; readonly fields?: readonly AtlasField[]; readonly fold?: boolean; readonly alert?: boolean }
/** A window of the game as plain data. */
export interface AtlasPage {
  /** Its name for tests and tools. */
  readonly name: string;
  readonly title: string;
  readonly wide?: boolean;
  /** It waits for an answer. */
  readonly asks?: boolean;
  readonly tabs?: { readonly label: string; readonly open: string; readonly all: readonly { readonly key: string; readonly title: string }[] };
  readonly parts: readonly AtlasPagePart[];
  /** The buttons at the foot. `first` = the keyboard starts there. */
  readonly actions: readonly (AtlasMove & { readonly style?: 'main' | 'plain'; readonly first?: boolean })[];
}

/** The settings window. */
export interface AtlasSettingsView {
  readonly title: string;
  readonly query: string;
  /** What the search field asks for. */
  readonly hint: string;
  readonly groups: readonly { readonly key: string; readonly title: string; readonly spoken: string }[];
  readonly open: string;
  readonly sections: readonly { readonly key: string; readonly title: string; readonly fields: readonly AtlasField[] }[];
  readonly note: string;
  readonly actions: readonly AtlasMove[];
}
