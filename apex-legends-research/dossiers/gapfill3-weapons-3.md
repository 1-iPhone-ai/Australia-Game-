# gapfill3-weapons-3 dossier: C.A.R. SMG, R-99, Alternator, Volt (Season 31 base stats)

## Findings
- 11 WebSearch calls used (budget 11). WebFetch of metabot.gg failed (host not in the session's allowed network domains), so all numbers come from search-result summaries only.
- C.A.R. SMG: a Dec 9, 2026 balance update cut damage per bullet 14 -> 13 (patched.gg, games.gg, pley.gg agree; no EA URL retrieved). Reload times were slightly lengthened, hipfire spread increased, and first draw time lengthened; none of those three are quantified in any retrieved text. MetaBot's S31 C.A.R. page (14 body, 0.82s/1.7s reload, 0.4s draw) therefore likely predates the patch.
- R-99: MetaBot S31 table gives 12 body / 15 head / 1080 RPM (18 rps) / 18-round mag, conflicting with Liquipedia (11 body / 17 head / 20 mag). Patch history from coverage: S16 11->12, MS19 12->11, S17 mag -1 per tier. No S30/S31 R-99 patch note found.
- Alternator: MetaBot S31 table gives 18 body / 23 head / 600 RPM (10 rps) / 18 mag. Fills prior UNAVAILABLE body and headshot rows. No S31 Alternator change found.
- Volt: MetaBot S31 page gives 16 body / 20 head / 13 leg / 720 RPM (12 rps) / mags 20/22/24/27 / reload 1s, 2s empty. Dexerto (published 2026-04-20) says 15/23/12, mag 19. MetaBot treated as more current; no patch note found for the 15->16 change.
- No release-season rows emitted: no result gave release data differing from data/weapons.json.

## Quantitative data (S31 unless stated; rps = RPM/60)
| Weapon | Body | Head | Leg | RPS | Mag base/1/2/3 | Tac reload | Empty reload | Source |
|---|---|---|---|---|---|---|---|---|
| car-smg (post Dec 9) | 13 | n/a | n/a | 15.5 (930 RPM, MetaBot) | 20/23/-/30 (existing rows) | 0.82 (MetaBot, pre-patch, longer now) | 1.7 (MetaBot) vs 2.13 wiki.gg | patched.gg, metabot |
| r-99 | 12 (MetaBot) vs 11 (Liquipedia) | 15 vs 17 | n/a | 18 | 18 (MetaBot) vs 20/22/25/28 (Liquipedia) | n/a | 2.45 (Liquipedia, existing) | metabot, liquipedia |
| alternator-smg | 18 | 23 | n/a | 10 | 18 (MetaBot) vs 19 (existing) | n/a | 2.01 (Gfinity, undated) | metabot |
| volt-smg | 16 (vs 15) | 20 (vs 23) | 13 (vs 12) | 12 | 20/22/24/27 (vs 19) | 1.0 (vs 1.44 S25) | 2.0 (vs 2.03) | metabot volt |

Weapon_changes emitted (7): C.A.R. 14->13 (-7.1%), C.A.R. reload/hipfire/draw qualitative nerfs, R-99 S16 buff, MS19 nerf, S17 mag nerf (last three from secondary news, no dates).

## Source references
- https://patched.gg/games/apex-legends/apex-legends-latest-update-12092026
- https://games.gg/apex-legends/guides/apex-legends-car-nemesis-nerf-patch-notes/
- https://pley.gg/apex-legends/respawn-cut-c-a-r-damage-and-nemesis-magazines-in-apex-legends/
- https://metabot.gg/en/apex-legends/weapons (weapons table: R-99, Alternator, Volt)
- https://metabot.gg/en/apex-legends/weapons/volt ; https://metabot.gg/en/apex-legends/weapons/car-smg
- https://liquipedia.net/apexlegends/R-99
- https://www.dexerto.com/wikis/apex-legends/weapons/smg/volt-smg/ (Apr 2026)
- https://videogames.si.com/news/apex-legends-patch-notes-season-16 ; https://www.si.com/esports/apex-legends/ignite-mid-season-19-patch-notes ; https://gamingbolt.com/?p=552160
- https://www.gfinityesports.com/article/alternator-smg-stats-dps-how-to-use-skins

## Evidence quality
No OFFICIAL_CONFIRMED rows: EA patch-note URLs (e.g. the Cipher patch notes at forums.ea.com .../apex-legends-cipher-patch-notes/13845884) were returned but their weapon sections were not visible. Most rows are THIRD_PARTY from MetaBot (tier 6) via search summaries.

## Contradictions
- R-99: 12 vs 11 body, 15 vs 17 head, 18 vs 20 mag (MetaBot S31 vs Liquipedia undated).
- Volt: 16/20/13/mag 20 (MetaBot S31) vs 15/23/12/mag 19 (Dexerto Apr 2026, dotesports S25).
- Alternator mag 18 (MetaBot) vs 19 (existing).
- C.A.R.: MetaBot 14 body vs post-patch 13; MetaBot reload 0.82/1.7 vs wiki.gg 1.7/2.13 (wiki.gg's "tactical" 1.7 likely equals MetaBot's empty).
- One search result described R-99 care-package damage fall-off (14 close to 10 at 11+ m, "Shockwave"); ambiguous attribution, not recorded as a row.

## Historical coverage gaps
Headshot multipliers for R-99/Alternator/Volt (derived ratios inconsistent), ADS times for all four, tactical/empty reloads for R-99 and Alternator in S31, projectile speeds (except old Alternator), post-patch C.A.R. headshot damage and reload values, release dates for R-99/Alternator (existing null).

## Limitations
metabot.gg not fetchable; all figures from search snippets. MetaBot snippets sometimes rounded (Volt reload).

## Unresolved questions
Exact Dec 9 2026 C.A.R. reload/draw/spread values; whether MetaBot refreshed after Dec 9; origin of Volt 15->16 and R-99 11->12 post-MS19 changes.
