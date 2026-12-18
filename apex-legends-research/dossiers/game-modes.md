# Dossier: game-modes (Game Mode Intelligence)

STATUS: INCOMPLETE. Every WebSearch call returned "budget used up" (the 200-call limit is shared by all agents), so no source was retrieved. All rows are `RECALL_UNVERIFIED` or `UNAVAILABLE`. Nothing here should be treated as evidence-backed until a follow-up pass with working search is done.

## Findings
- Structural facts recalled with reasonable confidence:
  - Battle Royale Trios and Firing Range were in the 2019-02-04 launch.
  - Ranked Leagues arrived in Season 2.
  - Arenas (3v3 round-based) arrived with Season 9 Legacy on 2021-05-04 and had a ranked variant.
  - Mixtape, Control, Team Deathmatch and Gun Run came later as rotating small-scale modes.
- Not established: Mixtape's introduction season, Duos/Solos availability history, Arenas' removal from permanent rotation, and the status of the 17 catalog-draft LTMs (Lockdown through Winter Express).
- Bounty Hunt and Wild Frontier LTM are recorded as `UNAVAILABLE`, as the draft flagged them "not found".
- Season 31 "Cipher" (began 2026-11-03) is NOT confirmed. Neither EA's season list nor patch-note slugs could be checked.
- Developer explanations (why Arenas was added then removed, why Mixtape and Control changed, why Duos/Solos came and went) were not retrieved. No rationale is asserted.

## Quantitative data
- `game_modes`: 30 rows. Lobby/team sizes appear only for BR Trios (3 x 20 teams = 60), Duos (2, 60), Ranked BR (3, 60), Arenas (3, 6) and Firing Range. All are recall. Most other fields are null.
- `game_mode_changes`: 7 rows. Most are direction-only (`INFERENCE`) or `UNAVAILABLE`. There are no numeric before/after values.
- Popularity/engagement: `UNAVAILABLE` for every mode. No sourced data and none from memory.

## Source references
None retrieved. Recommended targets for a follow-up:
- ea.com/games/apex-legends/news and the official patch-note URLs
- forums.ea.com
- apexlegends.fandom.com and apexlegends.wiki.gg mode pages

## Evidence quality
Very low. All structural recall. No `OFFICIAL_CONFIRMED` or `CORROBORATED` rows. `source_url` and `source_tier` are null throughout.

## Contradictions
- The draft's season framing (S31 Cipher) is unverified.
- Seasons after 26 may be renumbered in third-party coverage, so check against EA's slugs.
- `game_mode_changes` rows with mode_ids `duos-solos` and `season-31-cipher` are placeholders that do not map to a `game_modes` row.

## Historical coverage gaps
- Dates for every LTM.
- Rules, scoring, maps and legend/weapon availability per LTM.
- Permanent-vs-discontinued reasoning.
- Community reception.
- Skills each mode develops. This is analytical and could be added as `INFERENCE` in a later pass, but it is not asserted here.

## Limitations
No web evidence this session. Do not merge these rows as verified. Treat them as a skeleton to fill.

## Unresolved questions
- When did Mixtape launch, and which modes did it contain at each stage?
- When and why did Arenas leave permanent rotation, and when did Ranked Arenas end?
- What is the exact Duos/Solos availability timeline?
- Do the draft LTM names match official EA names and dates?
- Is the current season Season 31 "Cipher"?
