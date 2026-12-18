# gapfill3-weapons-6 dossier: Wingman, P2020, RE-45, RE-45 Burst (Elite), Season 31 base stats

Retrieved 2026-12-18. 9 of 11 WebSearch calls used. All values come from search-result summaries, not direct page fetches.

## Findings
- **Wingman (S31)**
  - The official Cipher patch notes (EA, dated 2026-11-02), as summarised by search, say base damage went from 50 to 45. They also say ammo moved from Sniper to Heavy.
  - The same summary says the Akimbo Wingman headshot multiplier is 1.25x, which gives 56 headshot damage. Looting a second Wingman enters Akimbo mode with a doubled magazine, burst fire and higher reload time and recoil. No akimbo numbers beyond damage were found.
  - MetaBot (current-season game-file data) gives 45 body / 68 headshot (1.51x), magazines 5/6/7/8, DPS 126 and a 5-body-shot kill on purple armour.
  - Rate of fire was not stated. It is calculated as 126 / 45 = 2.8 rps (168 RPM). The same method reproduces the stated RPM for the P2020 and RE-45.
- **P2020 (S31, MetaBot)**
  - Body 24, headshot 30 (1.25x), leg 22, DPS 168, 420 RPM = 7 rps.
  - Reload 1.0 s, empty reload 1.25 s, magazine 9 base and 12 at level 3.
  - The Cipher patch notes mention no P2020 or RE-45 change.
- **RE-45 Auto (S31, MetaBot)**
  - Body 14, headshot 18, leg 13, 780 RPM = 13 rps, DPS 182.
  - The 780 RPM figure matches Gfinity, the Dotesports S25 table and wiki.gg, so it is CORROBORATED.
  - Magazine is still disputed: wiki.gg and Gfinity say 16/19/22/25, MetaBot says 20/21/23/26. These rows already exist in the dataset, so none were added.
- **RE-45 Burst (Elite)**
  - It is a 3-round-burst energy pistol with a spin-up mechanic, and it is the first Elite weapon (S26 Showdown, 2025-08-05).
  - It replaced the base RE-45 across the game, and a later nerf is reported (PCGamesN).
  - No numeric stats were found in any retrieved result, so UNAVAILABLE rows are recorded.

## Quantitative data

| weapon | metric | value | status | season |
|---|---|---|---|---|
| wingman | body_damage | 45 dmg | OFFICIAL_CONFIRMED (50 to 45) | S31 |
| wingman | headshot_damage / multiplier (akimbo) | 56 dmg / 1.25x | OFFICIAL_CONFIRMED | S31 |
| wingman | mag lvl1 / lvl2 | 6 / 7 | THIRD_PARTY | S31 |
| wingman | rate_of_fire_rps | 2.8 (calculated from DPS 126 / 45) | CALCULATED | S31 |
| wingman | rate_of_fire_rps (2022 Gfinity, 156 RPM) | 2.6 | DISPUTED (old) | to S25 |
| p2020 | body / head / leg | 24 / 30 / 22 dmg | THIRD_PARTY | S31 |
| p2020 | headshot_multiplier | 1.25 | THIRD_PARTY | S31 |
| p2020 | rate_of_fire_rps | 7 (420 RPM / 60) | THIRD_PARTY | S31 |
| p2020 | tactical / empty reload | 1.0 / 1.25 s | THIRD_PARTY | S31 |
| p2020 | mag_base (2022 Gfinity) | 14 | DISPUTED (old) | to S25 |
| re-45 | body / head / leg | 14 / 18 / 13 dmg | THIRD_PARTY | S31 |
| re-45 | rate_of_fire_rps | 13 (780 RPM / 60) | CORROBORATED | S31 |
| re-45-burst-elite | burst_count | 3 | THIRD_PARTY | S26 |
| re-45-burst-elite | body_damage, rps, mag_base, burst_delay_s, spin_up_s | null | UNAVAILABLE | S26 |

weapon_changes: 4 rows from the Cipher patch notes (Wingman damage 50 to 45, a -10.0% nerf; headshot multiplier to 1.25x; ammo sniper to heavy; akimbo doubled magazine).
weapons: 1 row fills the release date of the RE-45 Burst (Elite) as 2025-08-05 (S26).

## Source references
- https://www.ea.com/games/apex-legends/apex-legends/news/cipher-patch-notes (official; Cipher patch notes, via search summary)
- https://metabot.gg/en/apex-legends/weapons/wingman, https://metabot.gg/en/apex-legends/weapons/p2020, https://metabot.gg/en/apex-legends/weapons/re-45
- https://www.gfinityesports.com/article/wingman-pistol-stats-dps-how-to-use-skins and https://www.gfinityesports.com/article/p2020-stats-dps-how-to-use-skins (about 2022)
- https://esports.gg/news/apex-legends/apex-elite-weapons-re45/
- Not used for rows: patched.gg Cipher notes, gameleap.com, lfcarry.com (45/56 akimbo), pcgamesn.com RE-45 nerf, dtgre.com.

## Evidence quality
- The only official row set is the Wingman. It comes from a search summary of the EA URL, not a page read.
- MetaBot is the only S31-dated source for the P2020 and RE-45 numbers. Fandom, Liquipedia and wiki.gg stat tables were not returned with values.

## Contradictions
- Wingman headshot: 68 (1.51x, MetaBot, standard) against 56 (1.25x, official, akimbo). They may describe different modes, or MetaBot may be stale.
- The patch-note summary places the 50 to 45 damage change under the Akimbo Wingman section. It is unclear whether single-wield was also cut, but MetaBot's current 45 agrees.
- Wingman magazine 5/6/7/8 (MetaBot) against 6/7/8/9 (Gfinity, 2022).
- P2020 magazine 9 to 12 (MetaBot) against 14 to 21 (Gfinity, 2022).
- RE-45 magazine 20/21/23/26 against 16/19/22/25 (existing rows).
- The Wingman's older headshot multiplier history (Upcomer: 2.15 to 2.1) is undated, so it was not recorded.

## Gaps and limitations
- Not found: any RE-45 Burst Elite numbers (damage, magazine, burst delay, spin-up) and its post-nerf values.
- Not found: ADS times, projectile speed and Wingman or P2020 reload values from official sources.
- Not found: Akimbo Wingman magazine size, burst timing and reload time.
- Not found: first-added dates and seasons for the launch weapons. They remain S00, and no search result gave a date.
- The hotfix of 2026-11-12 (reported by LFCarry only) may have changed akimbo numbers.
