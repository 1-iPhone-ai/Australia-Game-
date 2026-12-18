# Dossier: gap-weapons-other (S31 stats for shotguns, snipers, marksman, pistols)

Date of research: 2026-12-18. Searches used: 12 of 12 (none refused). Data: `/home/user/Australia-Game-/apex-legends-research/raw/gap-weapons-other.json` (weapons 19, weapon_stats 143, weapon_changes 13).

## Findings
- Only five weapons got genuine Season 31 numbers, all from MetaBot per-weapon pages (game-file data) as relayed by search summaries: Kraber, Longbow DMR, Wingman, P2020 (magazine only), Mastiff.
  - Kraber: 150 body / 210 head (x1.4) / 120 leg.
  - Longbow DMR: 60 body / 108 head (x1.8) / 48 leg; magazine 6 base, 12 at best extended mag.
  - Wingman: 45 body / 68 head (x1.51) / 41 leg; magazine 5 base, 8 best; reload 1.75s tactical, 2.1s empty.
  - Mastiff: 95 per shot, 3 shots to down, 1.82s TTK, 475 damage per magazine (so 5 rounds).
  - P2020: magazine 9/10/11/12 by level. Other sites say 14 base, so this is DISPUTED.
- MetaBot's weapons index says its S31 pool has 29 weapons. Its FAQ says the C.A.R. SMG is top with 22% of weapon kills, and Devotion players won 16.7% of games where they got kills. These are out of scope here but relevant to the weapon-usage dataset.
- Everything else (Peacekeeper, EVA-8, Mozambique, Triple Take, 30-30, G7, Bocek, Sentinel, Charge Rifle, RE-45) rests on S25 (May 2025) Dotesports tables or undated Liquipedia / TheSpike.gg tables. These may be stale for S31. GameRiv's S31 patch-note headings list Peacekeeper, EVA-8 Auto and Akimbo Mozambique under S31 weapon changes, but the values were not in the snippets.
- S31 official (EA Cipher patch notes, via search snippets): Akimbo Wingman joins the roster in ground loot or Heavy Arsenals. Akimbo Mozambique enters the Care Package. A headshot multiplier of 1.25x was mentioned; I could not confirm which weapon it applies to, so I recorded it as INFERENCE on the Akimbo Wingman.
- S30 Split 2 (Marked midseason, about 2026-09-15; EA notes about 09-14) buffs, per AllThings.how:
  - Triple Take: blue magazine 8 -> 9, plus faster ADS fire rate.
  - Bocek: arrow stockpile 40 -> 60; explosive arrows per energize 7 -> 10.
  - Charge Rifle: max-distance damage 99 -> 110; selectfire penalty 40% -> 25%.
- S30 loot changes (AllThings.how): G7 Scout back on the floor; 30-30 Repeater is Care Package exclusive. S31 status was not verified.
- Sheila: per-bullet damage and magazine were not found (UNAVAILABLE). Only a S31 snippet saying the Ramped Up upgrade improves Mobile Sheila handling and spin-up by 20%.
- The Dec 9-10 2026 patch (C.A.R., Nemesis, Crypto EMP) is outside this weapon set. I did not check whether it touched the weapons here.

## Quantitative data
See the JSON. Key conflicts recorded as DISPUTED rows:
| Weapon / metric | Values and sources |
|---|---|
| Wingman body/head/leg | MetaBot S31 45/68/41; Dotesports S25 48/72/43 |
| Wingman base magazine | 5 (MetaBot, Dotesports) vs 6 (old listings, GameSkinny) |
| P2020 base magazine | 9 (MetaBot S31) vs 14 (unnamed other sites) |
| Mastiff body | 95 (MetaBot S31) vs 90 (Dotesports S25) vs 88 (Liquipedia) |
| Mozambique headshot | 57 (Liquipedia), 54 (Dotesports, Hammerpoint), 60 (TheSpike) |
| Mozambique magazine | 6 (Liquipedia, TheSpike) vs 5 (Dotesports); GameSkinny (old) 3 |
| Mozambique rate of fire | 138 RPM (2.3 rps) vs 132 RPM (2.2 rps) |
| Triple Take | 69/111/63 with 12 rounds vs 63/111/57 with 6 rounds (two Dotesports versions; 12 is likely a mis-parse) |
| G7 Scout | 35/56/26 (S25) vs 32/56/24 (older) |
| Charge Rifle | 90/115 (Liquipedia) vs 75-110 body, 135-198 head distance-based vs 110 max (S30 Split 2) |

## Source references
- MetaBot: https://metabot.gg/en/apex-legends/weapons/kraber, /longbow, /wingman, /p2020, /mastiff, https://metabot.gg/en/apex-legends/weapons (index), https://metabot.gg/en/apex-legends/legends/rampart
- Dotesports table (May 2025, S25): https://dotesports.com/apex-legends/news/apex-legends-weapon-damage-stats-list
- Liquipedia: https://liquipedia.net/apexlegends/Weapons
- TheSpike.gg: https://www.thespike.gg/apex-legends/weapons
- AllThings.how (S30 Split 2): https://allthings.how/apex-legends-season-30-split-2-every-weapon-change-explained/
- EA Cipher patch notes: https://www.ea.com/games/apex-legends/news/cipher-patch-notes (forum mirror https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends%E2%84%A2-cipher-patch-notes/13845884)
- GameRiv S31 notes: https://gameriv.com/apex-legends-season-31-patch-notes/
- Others: Gfinity Mozambique (S18), GameSkinny (outdated), Sportskeeda S22 weapon changes, Fandom Sentinel / Charge Rifle pages (low-confidence attribution), Dexerto Kraber wiki.

## Evidence quality
Moderate to low. All numbers come through search-engine summaries, not direct page fetches, so transcription errors are possible. Summaries sometimes mixed sources. Only MetaBot rows are S31-specific. Tracker-derived (tier 6) data carries "no helmet, no perks" assumptions. No official numeric weapon table was retrievable. No OFFICIAL_CONFIRMED numeric stats.

## Contradictions
See the table above. Several look like patch-era differences (S25 vs S31) rather than errors, and I could not confirm this. Date conflict: S30 Split 2 on 2026-09-14 (EA) vs 2026-09-15 (most sources). I used 09-15; the patch_id slug is my construction.

## Coverage gaps
- No S31 numbers for Peacekeeper, EVA-8, Mozambique, Triple Take, 30-30, G7 Scout, Bocek, Sentinel, Charge Rifle, RE-45, Sheila, or Akimbo variants (UNAVAILABLE rows written for body damage and others).
- Pellet counts for shotguns, Akimbo stats, charge times, ADS times, projectile speeds, and the attachment-level magazine tables are mostly missing.
- Release seasons for Mastiff, EVA-8, Bocek, Sentinel, and Charge Rifle are null or low-confidence. Current loot-pool status is mostly unknown.
- The Dec 9-10 patch effect on these weapons is unchecked.

## Limitations
The 12-search budget was fully used. Direct fetches are blocked, so no page could be read in full. The "S31" label on MetaBot data rests on the search summary stating it is the current season.

## Unresolved questions
- What exactly changed for Peacekeeper, EVA-8 Auto and Akimbo Mozambique in the Cipher patch?
- Is the P2020 magazine really 9, or did the summary misread?
- What are the real current Triple Take stats and magazine?
- Which weapon does the 1.25x headshot multiplier in the Cipher notes apply to?
- Did the Wingman values change between S25 and S31 (48/72/43 -> 45/68/41)?
