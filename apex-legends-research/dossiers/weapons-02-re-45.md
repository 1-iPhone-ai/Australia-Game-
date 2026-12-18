# Weapon Intelligence Dossier: weapons-02-re-45

Weapons: RE-45 Auto, Wingman, Mozambique, Peacekeeper, EVA-8 Auto, Mastiff Shotgun, R-99, Alternator SMG, Prowler Burst PDW, Longbow DMR.
Date of research: 2026-12-18.

**This dossier is largely incomplete.** The shared WebSearch budget ran out after two successful searches. Five more searches were refused, and one further retry was refused too. I did not work around the limit. Only the RE-45 Auto has retrieved stats, and the other nine weapons have gap rows only. Data completeness is poor, so a follow-up pass is required.

## Findings

### Season confirmation
- Season 31 "Cipher" went live on 2026-11-03 as patch 3.23 / 1.000.138 (mp1st: https://mp1st.com/title-updates-and-patches/apex-legends-cipher-update-now-live-via-patch-3-23-1-000-138).
- The official EA patch-note slug `cipher-patch-notes` appeared in results (https://www.ea.com/games/apex-legends/news/cipher-patch-notes and the forums.ea.com mirror). Its content was not readable here, so this is partly confirmed.
- One summary claimed the notes were scheduled for 2026-11-02, the day before launch. One older article gave a Nov 5 date based on leaks. I treat that as outdated and did not verify it.
- patch_id used: `P-20261103-cipher-launch`.

### Season 31 weapon headlines (third-party summaries only)
- The Prowler and the Nemesis were nerfed. No numbers were retrieved.
- The Hemlok (Burst AR) returns to the rotation. This is outside my weapon set.
- An "Akimbo Wingman" variant is reported as new. Attribution is uncertain: the summary mixed sources, and one source described it as a leak. Stats and loot details are not retrieved.

### RE-45 Auto
- Current-build stats per MetaBot: 14 body, 18 head (x1.29), 13 leg, 780 RPM (13 rps). Gfinity and the wiki agree on the rate of fire.
- Reload per the wiki: tactical 1.5 s, empty 1.95 s.
- Magazine size is DISPUTED. The wiki gives 16/19/22/25. MetaBot gives 20/21/23/26. An older Dot Esports list gives a base of 18. These may be different season snapshots. This is unresolved.
- A patch-note record (via gamepur) says damage was buffed from 12 to 14, which is +16.7%. The season and date are not identified.

### Not retrieved
All stats, change histories, and loot-pool histories for the Wingman, Mozambique, Peacekeeper, EVA-8, Mastiff, R-99, Alternator, Prowler and Longbow. These rows exist with `value = null` and status UNAVAILABLE.
- I deliberately did not fill them from memory.
- Many of these weapons have changed repeatedly across seasons, and my recall of current values is unreliable.

## Quantitative data
- Row counts in `/home/user/Australia-Game-/apex-legends-research/raw/weapons-02-re-45.json`:
  - weapons: 10
  - weapon_stats: 80
  - weapon_changes: 3
  - loot_pools: 10
- RE-45 stat rows (S31, with null valid_from because the exact season was not stated):
  - body, head, leg damage
  - headshot multiplier
  - rate of fire (13 rps)
  - reloads
  - mag rows (disputed pairs)
  - historical 12 body damage
- The RE-45's damage, rate of fire, magazine and reload are present for DPS/TTK/damage-per-mag. Magazine is disputed, and the head multiplier is derived by MetaBot.
- Rate of fire unit is rps (780 RPM / 60).
- The other nine weapons have null placeholder rows for body_damage, headshot_multiplier, rate_of_fire_rps, mag_base, tactical_reload_s and empty_reload_s. Shotguns also have pellets. The Peacekeeper has charge_time_s. The Prowler has burst_count and burst_delay_s. The Longbow has projectile_speed.

## Meta eras (theoretical vs practical)
No meta-era evidence was retrieved for any of the ten weapons. No ALGS, pick-rate or usage data was gathered. I make no claims about when any of these weapons dominated.

## Attachments and hop-ups
Not retrieved for any weapon. I have no verified compatible-attachment or hop-up data.

## Source references
- https://metabot.gg/en/apex-legends/weapons/re-45
- https://apexlegends.wiki.gg/wiki/RE-45
- https://www.gfinityesports.com/apex-legends/re-45-pistol-stats-dps-how-to-use-skins/
- https://dotesports.com/apex-legends/news/apex-legends-weapon-damage-stats-list
- https://gamepur.com/?p=429845
- https://forums.ea.com/discussions/apex-legends-feedback-en/re-45-and-alternator-buffs/8536716
- https://www.ea.com/games/apex-legends/news/cipher-patch-notes
- https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends%E2%84%A2-cipher-patch-notes/13845884
- https://mp1st.com/title-updates-and-patches/apex-legends-cipher-update-now-live-via-patch-3-23-1-000-138
- https://www.theclick.gg/?p=97607
- https://esports.gg/news/apex-legends/apex-legends-cipher-patch-notes-all-buffs-and-nerfs-in-season-31/

## Evidence quality
- No row is OFFICIAL_CONFIRMED. EA pages were only seen as URLs, not their text.
- Most retrieved rows are THIRD_PARTY (tier 8 or 9) from a single search summary.
- The `weapons` rows are RECALL_UNVERIFIED for structural facts (names, categories, ammo types, S00 as assigned by the brief). The seven launch-floor `loot_pools` rows are also recall; the other three are UNAVAILABLE.
- The "gamepur" URL attribution for the 12 to 14 buff was inferred from the result list. The summary did not state which page carried the claim.

## Contradictions
- RE-45 magazine sizes: wiki 16/19/22/25 vs MetaBot 20/21/23/26 vs older 18 base. Rows are kept as DISPUTED.
- Cipher release dates: Nov 2 notes / Nov 3 launch vs an older Nov 5 leak article. Nov 3 is used.

## Historical coverage gaps
- The full change history (S00 to S31) for all ten weapons.
- Loot-pool history (floor, care package, crafting, removal) for all ten.
- The exact season of the RE-45 12 to 14 buff.
- Launch (S00) stat states for every weapon.

## Limitations
- Only two web searches succeeded. Direct page fetches are blocked.
- Summaries are not full pages.
- I did not use remembered numbers for stats. Weapon values are allowed as RECALL_UNVERIFIED by the contract, but I judged my recall too unreliable to be useful.

## Unresolved questions
- What are the true current RE-45 magazine sizes?
- What are the exact Prowler and Nemesis nerf numbers in Cipher?
- What are the Akimbo Wingman's stats and loot source?
- What are the current stats and the change timelines for the other nine weapons?
- What is the current loot status of the Peacekeeper, Mastiff and Prowler?
