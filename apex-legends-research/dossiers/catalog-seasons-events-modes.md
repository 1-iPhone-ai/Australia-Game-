# Catalog: Seasons, Events, Game Modes (as of 2026-12-18)

Data file: `/home/user/Australia-Game-/apex-legends-research/raw/catalog-seasons-events-modes.json` (32 season rows S00-S31, 45 event rows, 30 mode rows).

## Findings
- Current season confirmed: **Season 31 "Cipher"**, launched 2026-11-03 (EA help page "launches on November 3, 2026"; EA ranked roadmap slug `ranked-roadmap-31-32`). One search summary called Cipher "Season 29" - rejected as a mislabel (Overclocked = S29 per EA, Axle new legend).
- Official numbered order: S1 Wild Frontier ... S25 Prodigy, S26 Showdown, S27 Amped, S28 Breach, S29 Overclocked, S30 Marked, S31 Cipher. S00 is the contract's launch period (2019-02-04 to 2019-03-18); no official "Season 0" label was found.
- EA's help page uses an end date equal to the day before the next start for most rows, but some rows (S3, S4-S8) use end = next start. Wiki tables differ by 1 day in many places.
- Events: collection/themed/milestone events catalogued from Fandom/wiki.gg/EA posts; classification terms changed over time (Collection Event, Themed Event, later "Milestone Collection Event" / "Major event" on wiki.gg).
- Modes: core (Trios, Duos, Ranked, Mixtape, Wildcard, Bot Royale) plus ~20 LTMs.

## Quantitative data
Season lengths computed inclusively in the JSON (CALCULATED). Typical length ~84-98 days. See JSON for rows.

## Source references
- https://help.ea.com/en/articles/apex-legends/seasons-and-updates/ (official season list; retrieved only via search summaries)
- https://apexlegends.wiki.gg/wiki/Season ; https://apexlegends.fandom.com/wiki/Event ; https://apexlegends.wiki.gg/wiki/Game_mode
- EA patch-note pages: showdown, amped, breach, overclocked, marked, prodigy, shockwave, breakout, revelry; https://www.ea.com/games/apex-legends/apex-legends/news/cipher-game-updates
- https://apexdb.gg/seasons/ ; https://apexseasons.online/seasons/ ; https://dotesports.com/apex-legends/news/start-end-dates-apex-legends-seasons

## Evidence quality
Only search summaries were available (no page fetches), so "OFFICIAL_CONFIRMED" means a search result attributed the fact to the EA help page text. Early-season (S1-S12) EA dates were stated consistently by multiple summaries.

## Contradictions (DISPUTED rows)
- S13 start/end (May 10 vs 11; Aug 8 vs 9), S14 end (Oct 31 vs Nov 1), S15 end (Feb 13 vs 14), S18, S19 ends (1 day), S22 end (Nov 4 vs 5), S23 start (Nov 5 vs 6), S25 (May 6/7 start; Aug 4 vs 5 end), S27 (EA Nov 4-Feb 9 vs wiki Nov 5-Feb 3), S28 end (May 4 vs 5; one summary read "April 4"), S29 end (Aug 3 vs 4), S30 end (Nov 2 vs 3).
- S26 name: EA "Showdown" vs dotesports "Rivalry" - EA URL slug wins.
- Arenas removal: end of S15 vs S16 launch.
- Winter's Haunt end: Jan 6 vs Jan 7, 2025. Techno Terror season placement conflicted between summaries (EA post exists; wiki table says S22).

## Historical coverage gaps
- Event dates missing (UNAVAILABLE): Fight or Fright 2020/2022, Holo-Day Bash 2020, 2nd/3rd Anniversary, Techno Terror, Temporal Chaos, Void Mercenaries, Beast Mode, Death by Design, Future Icons, Haute Shot, Wild Iron, Overdrive. Also no events found for S30 or S31 other than Winter Express; 2026 Halloween event unconfirmed (leak only).
- Other events surfaced only as wiki page names, not catalogued: Spellbound, Warriors, Raiders, Veiled, Doppelgangers, Dressed to Kill, Whispers of the Void, Shadow Society, Spooky Surprise, Thunder Rising, Soul Silver, Festive Frenzy Sale, Nessie Cup.
- Mode intro/removal dates mostly missing; Bounty Hunt and a Wild Frontier LTM not found. Mixtape-era Gun Run/Lockdown intro dates not retrieved.
- Season new_weapon_ids/new_map_ids largely null (weapon/map agents own those); map entries marked RECALL.
- Holo-Day Bash 2019 dates and S00 launch roster are recall-only.

## Limitations
Search-only environment, summaries may paraphrase wrongly. No patch-note URLs retrieved for S2-S15, S17-S19, S21, S24 (null). Cipher's official patch-note URL not retrieved (pre-season update post used).

## Unresolved questions
Exact EA end-date convention per season; whether Cipher gained a second split date; whether Arenas LTM returned after S25; official classification names used in 2026 events.
