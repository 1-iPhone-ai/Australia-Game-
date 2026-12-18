# gapfill3-weapons-2 dossier: Nemesis Burst AR, G7 Scout, Devotion, Rampage LMG (S31 base stats)

Searches run: 11 of 11 (WebSearch). WebFetch to ea.com and metabot.gg failed (hosts not resolvable in this session), so no page was opened; everything comes from search-result summaries.

## Findings
- No source retrieved this session was dated to S31 for Devotion, Rampage or G7 Scout. Latest values are S25 (Dotesports, May 2025) plus S30 "Marked" changes for the G7 Scout.
- G7 Scout: Marked (S30) cut damage 37 -> 33, magazines were trimmed (base 10, 12/14/16 vs 15/18/20 for tiers 1-3), Double Tap hop-up and sniper optics were removed, and it returned to floor loot. This supersedes the older 35/32 body-damage rows (S25).
- Nemesis: MetaBot (reads S31 game files, per its page) 17 body / 22 head / 13 leg, 555 RPM = 9.25 rps (existing row 9.23 is a rounding estimate), 4-round bursts, 1.76s/2.7s reloads, 20/24/28/32 mags. Cipher (S31) launch coverage lists Nemesis among nerfed weapons but no numbers were returned; the Dec 9 patch is already covered by other agents.
- Devotion: fire rate ramps 300 -> 900 RPM (5 -> 15 rps) with Turbocharger (Gfinity, 2022). Headshot 24 (Gfinity) vs 20 (Dotesports S25).
- Rampage: 300 RPM (5 rps), 390 RPM (6.5 rps) when revved with a Thermite Grenade. Body damage has drifted across patches (S10 guide 28, S12/13 sheet 26, S25 30).
- MetaBot also reports Devotion kills had the best win rate this season (16.7%); not a weapon_stats metric (belongs in weapon_usage).

## Quantified stats table (new/conflicting rows only; units per contract)
| Weapon | Metric | Value | Season | Status |
|---|---|---|---|---|
| g7-scout | body_damage | 33 dmg | S30 on (assumed S31) | CORROBORATED |
| g7-scout | mag_base / lvl1 / lvl2 / lvl3 | 10 / 12 / 14 / 16 rounds | S30 on | CORROBORATED (base), THIRD_PARTY |
| nemesis-burst-ar | rate_of_fire_rps | 9.25 (=555/60) | S31 | CALCULATED |
| devotion | headshot_damage | 24 dmg | ~2022 | DISPUTED (vs 20, S25) |
| devotion | rate_of_fire_rps max / min | 15 / 5 (=900/60, 300/60) | ~2022 | ESTIMATE |
| devotion | mag_lvl1/2/3 | 40 / 44 / 48 | unknown | RECALL_UNVERIFIED |
| rampage-lmg | tactical / empty reload | 2.1 / 2.7 s | undated | DISPUTED (vs 3.2/4.0 estimates) |
| rampage-lmg | rate_of_fire_rps revved | 6.5 (=390/60) | unknown | THIRD_PARTY |
| rampage-lmg | body / leg damage | 26 / 22 | S12 (historical) | DISPUTED vs S25 30 / 26 |

weapon_changes rows (S30 Marked, patch P-20260804-marked-launch): G7 damage 37 -> 33 (-10.8%), mag tier 1 15 -> 12 (-20.0%), tier 2 18 -> 14 (-22.2%), tier 3 20 -> 16 (-20.0%), Double Tap removed, sniper optics removed.

UNAVAILABLE rows recorded: G7 headshot_damage post-nerf, G7 rate_of_fire_rps, Nemesis burst_delay_s and ads_time_s, Devotion spin_up_s, Rampage S31 body_damage. Not found at all: charge_time, projectile_speed, headshot multiplier (any of the four, other than existing G7 1.6 at 35 body), ADS times.

## Source references
- https://www.playnews.gg/en/guides/apex-legends-hunted-g7-scout-damage-cut-to-33-and-the-30-30-repeater-moves-to-the-support-pack-what-to-pick-up-in-season-30
- https://patched.gg/games/apex-legends/apex-legends-marked-patch-notes
- https://www.ea.com/games/apex-legends/news/marked-patch-notes (returned by search; text not retrieved)
- https://metabot.gg/en/apex-legends/weapons/nemesis ; https://metabot.gg/en/apex-legends/weapons
- https://www.gfinityesports.com/article/devotion-lmg-stats-dps-how-to-use-skins
- https://dotesports.com/apex-legends/news/apex-legends-weapon-damage-stats-list
- https://apexlegends.wiki.gg/wiki/Rampage_LMG ; https://rockpapershotgun25.pages.dev/posts/apex-legends-rampage-stats (mirror, low reliability) ; https://esports.gg/guides/apex-legends/apex-gun-stats-sheet-for-apex-legends-season-12/ ; https://ginx.tv/en/apex-legends/apex-legends-rampage-lmg-stats-tips-and-tricks-more
- Cipher patch notes pages returned (no weapon numbers retrieved): https://www.ea.com/games/apex-legends/news/cipher-patch-notes ; https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends%e2%84%a2-cipher-patch-notes/13845884

## Evidence quality
Mostly tier 8-9. No row is OFFICIAL_CONFIRMED because the EA pages were returned in results but the stated numbers came from third-party summaries. patched.gg may be a copy of EA text, so G7 "CORROBORATED" is weaker than two fully independent sources.

## Contradictions
- Season naming/date: playnews calls S30 "Hunted"/"Manhunt" and dates it Aug 4; EA calls it "Marked", notes dated Aug 3, 2026 (the 2022 "Hunted" was S14). Existing patch record uses 2026-08-04; kept for patch_id continuity. Same playnews guide uses a mismatched season name but the 37 -> 33 figure is also given by patched.gg.
- G7 pre-nerf value: patch notes say 37, S25 Dotesports table said 35 (and 32 elsewhere), implying an unseen buff between S25 and S30 or table error.
- Rampage introduction: a wiki.gg snippet said "introduced in Season 3"; other results (dbltap, ggrecon, EA) say Season 10 Emergence, 2021-08-03. Matches existing weapons.json (S10); no weapons row emitted.
- Devotion headshot 24 (2022) vs 20 (S25); Rampage reloads 2.1/2.7 (undated) vs 3.2/4.0 (existing estimates); a mobile wiki lists Rampage mags 30/34/36/42 and Devotion pages mix mobile data, so mobile figures were excluded.

## Historical coverage gaps
- Release season/date for Devotion (weapons.json says S00 with null date; results only confirm it existed before S10, was moved to crate-only in S4, and was discussed in the launch-era "Weapon Spotlight" forum thread). No weapons row emitted. Havoc, L-STAR, Charge Rifle, Sentinel, Bocek, 30-30, Nemesis release data not searched (outside these four weapons); Nemesis already S16 / 2023-02-14 in data.
- No Devotion/Rampage patch history rows retrieved beyond loot-pool moves (Rampage care package S14, floor loot S18 per esports.gg result; Devotion crate-only S4).

## Limitations
Search summaries are paraphrased by an intermediate model; numbers could be mis-transcribed. No page was opened.

## Unresolved questions
Exact S31 values for Devotion, Rampage and G7 headshot damage; what Cipher launch and Dec 9 patches changed for Nemesis (MetaBot mag 20 vs games.gg 16 remains an existing dispute); Devotion mag sizes by tier with a citable URL.
