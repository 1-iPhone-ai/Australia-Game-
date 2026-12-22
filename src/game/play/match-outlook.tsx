// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { type KernelPlay } from './kernel-play';
import { atlasStakes, atlasValue } from './atlas-quotes';
import { atlasAbout, atlasBest, atlasBetween, atlasChance, atlasFinish, atlasLead, atlasMoveOf, atlasOptions } from './atlas-view';
import { atlasRivalOf } from './atlas-host';
// </imports>
// ============================================================================
// THE FORECAST IN THE OLD WINDOWS
// ============================================================================
// The Command Center, the Live Control Center and the settings each had an estimate of their own of who will win. In a
// match on the shared rulebook they show the one forecast, in the same rounded numbers as the Atlas.
// ============================================================================

export interface MatchOutlook {
  /** "84%", or '' when nobody plays against you. */
  readonly chance: string;
  /** "You are $1,204 ahead of Scientist." */
  readonly standing: string;
  /** What each side has now and is likely to have at the end. */
  readonly sides: readonly { readonly name: string; readonly now: string; readonly end: string }[];
  /** "Likely finish +$49,000. 8 in 10 land between −$14,800 and +$114,000." */
  readonly finish: string;
  /** What the adviser recommends now and the other moves that pay, best first. Empty while nothing can be played. */
  readonly moves: readonly { readonly title: string; readonly text: string }[];
}

/** Null where the shared rulebook does not run: older matches and team matches. `stake` = the stake the player chose, or null. */
export function matchOutlook(game: KernelPlay, canPlay: boolean, stake: number | null = null): MatchOutlook | null {
  if (!game.on) return null;
  const s = game.look(), rival = atlasRivalOf(s), ahead = game.outlook(), alone = rival === '', lead = Math.round(atlasLead(s, rival)), last = ahead.ahead[ahead.ahead.length - 1];
  const bet = atlasStakes(s, stake).bet, best = canPlay && !s.over ? atlasBest(s, bet) : null, named = best ? atlasMoveOf(s, best, '') : null;
  const side = (name: string, i: 0 | 1) => ({ name, now: atlasValue(s, Math.floor(ahead.now[i])), end: atlasAbout(s, ahead.end[i]) });
  return {
    chance: alone || ahead.chance === null ? '' : atlasChance(ahead.chance),
    standing: alone ? `You have ${atlasValue(s, Math.floor(ahead.now[0]))}.` : lead === 0 ? `You and ${rival} are level.` : `You are ${atlasValue(s, Math.abs(lead))} ${lead > 0 ? 'ahead of' : 'behind'} ${rival}.`,
    sides: alone ? [side('You', 0)] : [side('You', 0), side(rival, 1)],
    finish: last ? `Likely finish ${atlasFinish(s, last[1], !alone)}. 8 in 10 land ${atlasBetween(s, last, !alone)}.` : 'The match is over.',
    moves: best && named ? [{ title: named.title, text: named.detail ?? '' }, ...atlasOptions(s, bet, best, '', rival).slice(0, 3).map(row => ({ title: row.label, text: row.text ?? '' }))] : []
  };
}

/** The forecast as a card; where there is none, whatever stood in its place before. */
export function MatchOutlookCard({ outlook, theme, children }: { outlook: MatchOutlook | null; theme: any; children?: React.ReactNode }): React.ReactElement {
  if (!outlook) return <>{children}</>;
  return (
    <section className={`${theme.card} ${theme.border} border rounded-xl p-4 space-y-2 text-sm`} aria-label="Forecast" data-testid="match-outlook">
      <h3 className="font-bold">{outlook.chance === '' ? 'Forecast' : `Win chance: ${outlook.chance}`}</h3>
      <p>{outlook.standing} {outlook.finish}</p>
      <ul>{outlook.sides.map(side => <li key={side.name}>{side.name}: {side.now} now, likely {side.end} at the end</li>)}</ul>
      <p className="text-xs opacity-80">The forecast plays both sides on to the last day, as well as they have played so far.</p>
    </section>
  );
}

/** The adviser's move and the runners-up, in the Command Center's colours. */
export function MatchAdviceCard({ outlook }: { outlook: MatchOutlook }): React.ReactElement {
  const [best, ...others] = outlook.moves;
  return (
    <div className="p-5 bg-slate-900/60 border border-slate-700 rounded-xl space-y-3 text-sm" data-testid="match-advice">
      <h3 className="text-lg font-bold">{best ? `The adviser recommends: ${best.title}` : 'Nothing to do right now'}</h3>
      <p>{best ? best.text : 'The adviser speaks up when it is your turn and you have an action left.'}</p>
      {others.length > 0 && <><h4 className="font-bold">Also worth it</h4><ul className="space-y-1">{others.map(move => <li key={move.title}><strong>{move.title}</strong>: {move.text}</li>)}</ul></>}
    </div>
  );
}
