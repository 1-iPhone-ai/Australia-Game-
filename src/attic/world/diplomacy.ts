// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.

export interface DiplomaticReputation { actorId: string; labels: string[]; reliability: DiplomaticReliability }


/** Bounded, derived reputation (never a stored score). */
export function deriveDiplomaticReputation(state: DiplomacyState, actorId: string, observerId: string | null, rel: DNRelationship | null): DiplomaticReputation {
  const reliability = deriveDiplomaticReliability(state, actorId, observerId);
  const labels: string[] = [];
  if (reliability.band === 'high') labels.push('reliable'); else if (reliability.band === 'low') labels.push('unreliable');
  if (rel) { if (rel.cooperation >= 62) labels.push('cooperative'); else if (rel.rivalry >= 40 || rel.grievance >= 30) labels.push('hostile'); }
  const paid = state.events.filter(e => e.kind === 'payment' && e.actorId === actorId).length;
  if (paid >= 2) labels.push('generous');
  const opportunistic = dnKnownDeals(state, observerId).filter(d => d.status === 'violated' && d.violatedBy === actorId && d.history.some(h => h.kind === 'violation' && /contest|deposit|invest/.test(h.text))).length;
  if (opportunistic) labels.push('opportunistic'); else if (reliability.honored >= 2) labels.push('predictable');
  return { actorId, labels: labels.slice(0, 4), reliability };
}

