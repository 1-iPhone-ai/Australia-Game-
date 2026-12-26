// <imports> written by `npm run imports`: do not edit this block
import { mindNameOf } from '../../mind/news';
import { type AtlasForesight } from './atlas-view';
// </imports>
// ============================================================================
// SECTION 24P: LONG ANSWERS, A LITTLE AT A TIME (V12.0)
// ============================================================================
// "Is it lost?" weighs four or five ways to play against each other, and each of them is a forecast to the last evening. In one go such an answer kept
// the page from moving for up to a quarter of a second, and once more after every move while it stood open. So every forecast of a position is worked out
// once and kept, whoever asks for it, and an answer gets a little time and then lets the screen have its turn. The next go begins it again and finds what
// is there already. The answer is the same as in one go, however fast the computer is; only the moment it appears depends on that.

/** How long one go may last before it leaves the rest to the next one, in milliseconds. A forecast that was begun is finished first. */
const THOUGHTS_MS = 20;

/** What was thought about one position of the match. */
export class Thoughts {
  private readonly kept = new Map<string, unknown>();
  /** When this go is over: only an answer that can wait is ever interrupted. */
  private until = Infinity;
  /** Something new was worked out in this go, so that every go gets further than the one before. */
  private further = false;
  constructor(private readonly forecast: AtlasForesight, private readonly clock: () => number = () => performance.now()) {}

  /** Something that takes long: worked out once under its name, and not begun any more when the time of a go is over. */
  readonly long = <T,>(name: string, work: () => T): T => {
    if (this.kept.has(name)) return this.kept.get(name) as T;
    if (this.further && this.clock() > this.until) throw this;
    const made = work(); this.kept.set(name, made); this.further = true;
    return made;
  };
  /** The one forecast of the match (mind/forecast.ts), for another position or another way to play. */
  readonly foresee: AtlasForesight = (s, style, anew) => this.long(`${mindNameOf(s)} ${style ? JSON.stringify(style) : ''} ${anew === true}`, () => this.forecast(s, style, anew));

  /** One go at an answer that thinks with the help of this. Null = there was not enough time: the next go is due. With `begins` false it only takes what is there already: the screen has something else to do first. */
  go<T>(answer: () => T, begins = true): { readonly said: T } | null {
    this.until = begins ? this.clock() + THOUGHTS_MS : -Infinity; this.further = !begins;
    try { return { said: answer() }; } catch (stopped) { if (stopped !== this) throw stopped; return null; } finally { this.until = Infinity; }
  }
}
