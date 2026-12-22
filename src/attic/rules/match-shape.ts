// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.
export type MatchShapePatch =
  | { kind: 'init'; state: MatchShapeState }
  | { kind: 'attempt'; actorId: string; region: string; challengeType: string; difficulty: number; finale: boolean; success: boolean; challengeTag?: string } // V10.1 (SECTION 20BJ): challengeTag = the challenge's own content tag (cultural, culinary, adventure), recorded in V10.1 matches
  | { kind: 'reroll'; actorId: string; turn: number; won: boolean }
  | { kind: 'day'; comeback: MatchShapeComeback; finale: MatchShapeFinale; beliefs: MatchShapeBeliefs; announced: MatchShapePair }
  | { kind: 'report'; report: MatchShapeFinalReport }
  | { kind: 'clear' };

