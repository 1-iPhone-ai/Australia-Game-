# Dossier: legends-01-bloodhound (Bloodhound, Gibraltar, Lifeline, Pathfinder, Wraith)

Status: INCOMPLETE. Only 1 WebSearch call returned results. The other 7 calls were refused because the web-search budget shared across agents was exhausted. Do not treat this dossier as a full balance history. Most per-Legend balance history, stats and upgrade data are recorded as UNAVAILABLE rather than filled from memory.

## Findings

1. **Season 30 is "Marked".** The official EA URL slugs `30-0-designers-notes` and `marked-patch-notes` appeared in results, which supports the numbering. A third-party summary gives the launch date as 2026-08-04. This is consistent with Season 31 starting 2026-11-03, but **Season 31 "Cipher" was NOT confirmed** (no result retrieved; UNAVAILABLE).
2. **Bloodhound was reworked in Season 30 (per third-party summaries only).** Official pages exist but their content was not retrieved.
   - Tracker passive: now shown as a clearer glowing trail left by enemies, with a red trail near fresh clues.
   - Eye of the Allfather: scans enemies for 3 s, and a scan that hits a White Raven refreshes the ability when no enemies are nearby.
   - White Ravens: activated by glancing at them; they can travel about 400 m toward the nearest enemy.
   - A new ultimate, called "Allfather's Cloak" in the summary, whose description is garbled. The name and effect are unverified.
   - The same summary lists other S30 changes outside this label: Loba and Rampart buffed, Valkyrie, Axle and Seer nerfed.
3. **Earlier Bloodhound Eye of the Allfather changes (third-party, unverified).**
   - A Season 6 buff article summary says Eye's cooldown during Beast of the Hunt fell from 25 s to 6 s, and its use time from 1.8 s to 0.9 s.
   - A separate GameSpot article summary ("Update Makes Bloodhound Play As Intended", labelled "Update 4.1" in the summary) says Eye's range was tripled and the scan lasted 1 s longer. To offset this, activation time doubled. Carlos Pineda is quoted as saying the aim was to let players scan a town after spotting markers.
   - The season for the GameSpot change is unknown. It is a mixed package: a range/duration buff paired with an activation nerf.
4. **Classes (recall only, flagged RECALL_UNVERIFIED).** The launch labels were Offensive, Defensive, Support and Recon. Season 9 "Legacy" (2021-11-02) introduced Assault, Skirmisher, Recon, Support and Controller. The mapping was recorded as Wraith Offensive -> Skirmisher and Gibraltar Defensive -> Support. Bloodhound, Pathfinder and Lifeline carry Recon, Recon and Support. Confidence is low to moderate; verify.
5. **Launch.** All five Legends were launch-roster Legends in the 2019-02-04 launch (structural recall; the S00 release date is not source-verified).

## Quantitative data
Details are in `raw/legends-01-bloodhound.json`: 5 legends, 18 abilities, 30 stats, 5 upgrades and 19 changes rows. Only these numeric rows have any source:

| Legend | Metric | Previous | New | Change | Status |
|---|---|---|---|---|---|
| Bloodhound | Eye cooldown during Beast of the Hunt (S06) | 25 s | 6 s | -76.0% | THIRD_PARTY |
| Bloodhound | Eye activation time (S06) | 1.8 s | 0.9 s | -50.0% | THIRD_PARTY |
| Bloodhound | Eye range (season unknown) | base | 3x base | +200% | THIRD_PARTY |
| Bloodhound | Eye activation time (season unknown) | base | 2x base | +100% | THIRD_PARTY |
| Bloodhound | Eye scan duration (season unknown) | not given | +1 s | not given | THIRD_PARTY |
| Bloodhound | Eye scan duration on enemies (S30) | not given | 3 s | not given | THIRD_PARTY |
| Bloodhound | White Raven travel distance (S30) | n/a | about 400 m | n/a | ESTIMATE |

Percent changes are computed from the stated values or multipliers. There are no pick-rate, win-rate or population figures for any of the five Legends (UNAVAILABLE).

## Source references
- https://www.ea.com/games/apex-legends/apex-legends/news/30-0-designers-notes (official URL, S30 Designer's Notes; content not retrieved)
- https://www.ea.com/cs/games/apex-legends/apex-legends/news/marked-patch-notes (official URL, S30 patch notes; content not retrieved)
- https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends%e2%84%a2-marked-patch-notes/13609393 and https://forums.ea.com/blog/apex-legends-game-info-hub-en/marked-designer%E2%80%99s-notes/13607666 (official forums; not retrieved)
- https://www.ea.com/cs/games/apex-legends/apex-legends/characters-hub/bloodhound (official Bloodhound page; not retrieved)
- https://esports.gg/guides/apex-legends/apex-legends-season-30-patch-notes-bloodhound-rework-and-all-legend-balance-changes/
- https://games.gg/apex-legends/guides/apex-legends-bloodhound-rework-all-changes-explained/
- https://dotesports.com/apex-legends/news/apex-legends-season-30-bloodhound-rework-loba-rampart-changes
- https://www.shacknews.com/article/150155/apex-legends-marked-season-30-preview
- https://www.gamespot.com/articles/apex-legends-update-makes-bloodhound-play-as-they-/1100-6474318/
- https://wegotthiscovered.com/gaming/apex-legends-season-6-update-major-buffs-characters

## Evidence quality
Low. Only one search call returned results, and it was an AI-written summary that merges several articles without a clear per-claim source. No official page text was retrieved. Official URLs appeared, but they cannot be marked OFFICIAL_CONFIRMED because the snippets do not state the facts. All Bloodhound figures are THIRD_PARTY single-source. The other four Legends' ability names and classes are structural recall.

## Contradictions
- The summary says "Update 4.1" for the Eye range change and describes Season 30 as Bloodhound's biggest overhaul. The season attribution of the GameSpot change is unresolved.
- "Eye cooldown during Beast of the Hunt 25 s -> 6 s" may confuse the base Eye cooldown with the ultimate-state cooldown.
- The new ultimate name and effect, "Allfather's Cloak" cloaking "squadmates and enemies", is internally odd and likely garbled.

## Historical coverage gaps
- Everything for Gibraltar, Lifeline, Pathfinder and Wraith beyond the structural launch facts: no patch-by-patch buffs and nerfs, hitbox changes, cooldown and duration values, and no popularity or competitive history.
- The Legend Upgrade system (Season 14-era per the brief), its removal or rework, and current perks as of S31 for all five Legends.
- Bloodhound's balance history between Season 6 and Season 30, and the exact S30 numbers.
- Confirmation of S31 "Cipher" and its start date (2026-11-03).
- Temporary changes and reversals, counterplay, notable interactions and synergies (not researched).

## Limitations
The search budget was exhausted. Numeric values were not filled from memory because confidence was insufficient. The first query ran in standard mode only. Pending the budget refill, the next pass should run targeted searches per Legend: "<Legend> Balance changes" on apexlegends.fandom.com / apexlegends.wiki.gg, plus EA patch notes for S6, S9, S14, S20-S22, S30 and S31.

## Unresolved questions
1. Is Season 31 "Cipher" the current season, and did it begin 2026-11-03?
2. What exactly did the S30 Bloodhound rework change, from the EA Designer's Notes?
3. In which season did the Eye range-tripled, activation-doubled change happen?
4. What are the current perks and upgrades for each of the five Legends as of S31?
5. What are the current hitbox, health and ability values for each Legend, and what is the competitive and pick-rate history?
