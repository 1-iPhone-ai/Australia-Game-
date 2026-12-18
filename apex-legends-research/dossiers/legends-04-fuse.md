# Dossier legends-04-fuse: Fuse (S08), Valkyrie (S09), Seer (S10), Ash (S11), Mad Maggie (S12)

Status: INCOMPLETE. The shared WebSearch budget (200 calls across all agents) ran out after one successful search (Fuse). Five further queries were refused, one each for Valkyrie, Seer, Ash, Mad Maggie and the Season 31 check, plus one retry for Ash. No workaround was attempted. Nothing below was filled in from memory except structural facts, and those are flagged `RECALL_UNVERIFIED`. This dossier needs a re-run once search budget is available.

## Findings

### Fuse (S08, Assault)
- Release: Season 8 "Mayhem" (about 2021-02-02, from memory). EA's Season 8 patch-notes URL was returned by search, but its text was not.
- S10 Emergence (about 2021-08-03): Fuse was buffed. PC Gamer ("Fuse and Caustic will get major buffs in Apex Legends Season 10") and NME (Emergence patch coverage: Fuse, Horizon and Caustic buffed, Revenant slightly nerfed) both say so. Confidence is CORROBORATED, but the specific metrics were not retrieved, so no atomic values.
- S28 Breach (February 2026 per the search summary): EA's Breach designer's notes describe a partial rework of Fuse. It adds a new version of the ultimate, The Motherlode, and several new Upgrades. The stated goal was to raise Fuse's win rate across the board (per the summary of the official note; OFFICIAL_CONFIRMED on existence only, with no numbers).
- S30.1 Marked midseason: EA's 30.1 designer's notes list "Fuse Buff" among their topics (alongside Conduit Refresh and Catalyst Buff). The values were not retrieved.
- Unannounced change: Dexerto reported a "silent" nerf after the Harbingers Collection Event update. A Redditor said Fuse could previously zoom in while holding his tactical and grenades and no longer could. The season and date are unknown. It may be an unannounced change or a bug, so it is recorded as THIRD_PARTY with the classification flagged as uncertain.

### Valkyrie, Seer, Ash, Mad Maggie
No search results retrieved. The files carry `legends` and `legend_abilities` rows (names and classes from memory, RECALL_UNVERIFIED) and an UNAVAILABLE placeholder in `legend_changes`.

### Required topics not covered
Class history, hitbox changes, interactions with other Legends, counterplay, synergies, popularity and competitive relevance over time, temporary changes and reversals, and the biggest mechanical transformations were not researched. The one confirmed transformation is Fuse's S28 partial rework.

## Quantitative data
No numeric values were retrieved for any legend. All `legend_stats` rows (cooldown, damage and health values for the tactical, ultimate and passive slots) are `value: null` with `UNAVAILABLE`. All `pct_change` fields are null.

Row counts in `raw/legends-04-fuse.json`:

| Dataset | Rows |
|---|---|
| legends | 5 |
| legend_abilities | 16 |
| legend_stats | 20 (all null) |
| legend_upgrades | 5 (1 Fuse S28 official existence row, 4 UNAVAILABLE placeholders) |
| legend_changes | 10 (6 Fuse rows, 4 placeholders) |

## Source references
- https://forums.ea.com/blog/apex-legends-game-info-hub-en/breach-designer%e2%80%99s-notes/13171471 (EA Breach designer's notes, S28; also https://www.ea.com/zh-hans/games/apex-legends/apex-legends/news/breach-patch-notes and https://www.ea.com/games/apex-legends/apex-legends/news/28-0-designers-notes)
- https://www.ea.com/games/apex-legends/news/30-1-designers-notes (30.1 designer's notes; also https://www.ea.com/games/apex-legends/news/marked-midseason-patch-notes and https://forums.ea.com/blog/apex-legends-game-info-hub-en/marked-midseason-designer%E2%80%99s-notes/13701173)
- https://ea.com/games/apex-legends/news/season-8-patch-notes (retrieved as a URL only)
- https://www.ea.com/ea-play/news/emergence-patch-notes (retrieved as a URL only)
- https://pcgamer.com/fuse-and-caustic-will-get-major-buffs-in-apex-legends-season-10
- https://www.nme.com/news/apex-legends-emergence-patch-notes-reveal-new-skins-balance-changes-3009007
- https://dexerto.com/apex-legends/apex-legends-players-baffled-by-silent-nerf-in-harbingers-collection-event-update-2310121
- https://allthings.how/apex-legends-marked-midseason-patch-notes-catalyst-and-charge-rifle-buffs/ (secondary summary of the 30.1 notes; not used for any row)

## Evidence quality
- Strongest: the S28 Fuse partial rework and the S30.1 Fuse buff. Both rest on official EA URLs, but only as paraphrased by the search tool's summary, which is not the page text.
- Medium: the Fuse S10 buff, corroborated by two news outlets.
- Weak: everything else (names, classes, release dates, ability descriptions) is `RECALL_UNVERIFIED`.
- Season naming used here matches the EA URL slugs: `28-0` is Breach and `30-1` is the "Marked" midseason.
- The claim that Season 31 "Cipher" is current as of 2026-12-18 was NOT confirmed, because the search for it was refused.

## Contradictions
- None observed between retrieved sources.
- Conflicts for these five legends could not be checked, since no cross-source comparison was possible beyond Fuse S10.

## Historical coverage gaps
- Valkyrie, Seer, Ash and Mad Maggie have no retrieved balance changes at all.
- Fuse has no atomic values for S08 to S31. Missing items include Knuckle Cluster, Grenadier and Motherlode numbers, the Season 14-era Legend Upgrades history, the S28 upgrade names, and the specific S10 and S30.1 changes.
- Missing for every legend: hitbox history, class history, current perks and upgrades as of S31, and any popularity or competitive data.

## Limitations
- Search budget exhaustion is the sole cause of the gaps. No fetches were attempted, and per the instructions no workaround was tried.
- Dates for S10 (2021-08-03) and the legend release dates are from memory, so patch_id `P-20210803-emergence-launch` is a convention-derived identifier. The S28 and S30.1 rows have `patch_id` null because exact patch dates were not retrieved.
- The `current_status` values for Valkyrie, Seer, Ash and Mad Maggie ("active") are assumed, not verified for S31.

## Unresolved questions
1. What were the exact Fuse S10 and S30.1 changes, and what did the S28 Motherlode and Upgrades rework consist of (numbers, names)?
2. What is the full balance history for Valkyrie, Seer, Ash and Mad Maggie across S09 to S31? The wiki per-legend "Balance changes" pages and the official patch notes are the targets.
3. When were Legend Upgrades introduced, removed or reworked, and what are the current perks as of S31?
4. In which season was the Harbingers "silent" Fuse change, and was it intentional?
5. Is S31 "Cipher" (2026-11-03) confirmed on EA's own pages?
