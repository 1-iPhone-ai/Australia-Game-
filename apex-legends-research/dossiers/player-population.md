# Player Population and Engagement Dossier (label: player-population)

Status: INCOMPLETE. Only one WebSearch query returned results. All later queries were refused because the shared 200-call search budget for the turn was used up. No workaround was attempted. This dossier therefore holds very little data, and everything not retrieved is marked UNAVAILABLE rather than filled from memory.

## Findings

- Steam all-time peak concurrent users: 624,473 on 2023-02-18, reported by SteamDB (snapshot dated 2025-08-07) and matched by tracker.gg. Both URLs came back in the same search result. The peak may have been exceeded after that snapshot; this was not checked.
- An intermediate record of 610,433 was reported at about 06:00 PT on 15 February (year not stated in the snippet; 2023 is inferred). The snippet gave no source URL, so the PC Gamer article is only a best guess at the origin.
- Steam-only caveat: the retrieved summary states these figures exclude console players and PC players not on Steam. A Steam CCU is not the active player base.
- Headline-only signals (no numbers retrieved):
  - PC Gamer headline "198,235 concurrents": an earlier Steam record. The date is unknown.
  - GamesRadar: Apex is one of 8 games to exceed 500,000 concurrent on Steam. Only a lower bound can be recorded.
  - PC Gamer: new player records after the Season 14 drop.
  - GameSpot: Season 16 had the highest Steam peak since Season 14.
  - PCGamesN: a 20-month Steam high, with a URL slug indicating April 2026.
- Season 31 "Cipher" (2026-11-03) was NOT confirmed. It is taken from the task brief only.

## Quantitative data

| Row | Metric | Value | Date | Scope | Status |
|---|---|---|---|---|---|
| 001 | steam_peak_ccu | 624,473 | 2023-02-18 | Steam only | CORROBORATED |
| 002 | steam_peak_ccu | 610,433 | 2023-02-15 (year inferred) | Steam only | THIRD_PARTY (source attribution uncertain) |
| 003 | steam_peak_ccu | 198,235 | unknown | Steam only | THIRD_PARTY (title only) |
| 004 | steam_peak_ccu | 500,000 (lower bound) | unknown | Steam only | ESTIMATE |
| 005-007 | steam_peak_ccu | null | S14, S16, Apr 2026 | Steam only | UNAVAILABLE (headline exists, no value) |
| 008-011 | reported_players, mau, S31 CCU, console | null | n/a | various | UNAVAILABLE |

Full rows are in `/home/user/Australia-Game-/apex-legends-research/raw/player-population.json`.

## Growth and decline periods (association only, low confidence)

- Early 2023, Season 16: Steam concurrent records were set from mid-February 2023, peaking on 2023-02-18. Headlines tie the run to the Season 16 launch period. This is an association, not an established cause.
- Season 14: a headline reports new player records after the season drop. Magnitude unknown.
- 2024 to April 2026: a headline implies Steam counts were lower than the April 2026 level for about 20 months before it. No decline rows or dates were retrieved.
- Launch spike (2019), the 2020 Steam launch, the cheating crisis, outages and ranked redesigns: nothing was retrieved. No claims are made.

## Source references

- https://steamdb.info/app/1172470/charts
- https://tracker.gg/population/steam/1172470
- https://www.pcgamer.com/au/apex-legends-is-crushing-its-concurrent-playercount-record-on-steam
- https://www.pcgamer.com/apex-legends-hits-record-steam-player-count-with-198235-concurrents
- https://www.gamesradar.com/au/apex-legends-is-now-one-of-just-8-games-to-have-had-over-half-a-million-concurrent-players-on-steam/
- https://www.pcgamer.com/au/apex-legends-sets-new-player-records-in-wake-of-season-14-drop/
- https://gamespot.com/articles/apex-legends-season-16-sees-highest-peak-player-count-on-steam-since-season-14/1100-6511563/
- https://www.pcgamesn.com/apex-legends/steam-player-count-high-april-2026
- Other URLs returned but not used for values: esports.gg all-time Steam record article, GameSpot "biggest day ever on Steam", Dexerto "How many people play Apex Legends? 2025", Statista Steam players page, PCGamesN "legacy players record", Gfinity peak article.

## Evidence quality

- Row 001 is the strongest (tier 6 tracker, two trackers agree), but both appeared in one search summary rather than from pages I read.
- Everything else is headline-level, tier 9. No official EA source (ea.com, SEC filings, earnings calls) was retrieved.

## Contradictions

- None found. The 610,433 and 624,473 figures are consistent as successive records.
- Season-label caveat: season numbers in the headlines were not cross-checked against EA's official list, and the Season 31 name and date are unconfirmed.

## Historical coverage gaps

- Season coverage: no seasons S00 to S13 have any data. S14 and S16 have headlines but no values. S15, S17 to S31 have nothing, apart from the unconfirmed April 2026 headline.
- No monthly or per-season Steam average or peak series (SteamCharts, SteamDB monthly) was retrieved.
- No EA-reported milestones (launch-week and later player counts), no MAU or DAU, no registered players, and no earnings or SEC statements.
- No platform split (PlayStation, Xbox, Switch, mobile).

## Limitations

- The shared search budget was exhausted, so this is a minimal dossier. A rerun after the budget refills (roughly 100 calls per hour) should target: SteamCharts and SteamDB monthly data, EA launch-milestone press releases and earnings commentary, the Season 31 launch, and the April 2026 PCGamesN article.
- Steam CCU measures only Steam users online at one moment. It does not give active players, and nothing here is extrapolated to a total player base.

## Unresolved questions

- What were the Steam peak and average by month and by season?
- What did EA officially report for player counts at launch and since, and how did it define "players"?
- When were the 198,235 record and the Season 14 record, and what were the values?
- Did the 624,473 peak stand after August 2025?
- Is the current season actually Season 31 "Cipher", starting 2026-11-03?
- What are the platform-level and engagement figures, which are probably not public?
