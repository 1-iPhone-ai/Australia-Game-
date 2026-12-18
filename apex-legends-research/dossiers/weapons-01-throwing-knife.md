# Weapon Intelligence Dossier: weapons-01-throwing-knife

Scope: Throwing Knife (Gun Run LTM), R-301 Carbine, HAVOC Rifle, VK-47 Flatline, Hemlok Burst AR, M600 Spitfire, Devotion LMG, Triple Take, G7 Scout, P2020.

**STATUS: PARTIAL.** The WebSearch budget (200 calls, shared by all agents in the turn) was exhausted after 2 successful searches. Only the Throwing Knife and the Season 31 launch are evidenced. For the other nine weapons, per-season stats and the buff/nerf history are recorded as UNAVAILABLE. They are not guessed. A re-run once the budget refills is needed.

## Findings

- **Current season confirmed (search summary of EA pages):** Season 31 "Cipher" began 2026-11-03. The sources are the EA Cipher patch notes and the 31.0 Designer's Notes. The results include ea.com/forums.ea.com URLs, but I read only the search summary, not the page text.
- **Throwing Knife:**
  - It was the final-ladder weapon of the Gun Run LTM in the Season 14 Beast of Prey Collection Event, which ran 2022-09-20 to 2022-10-04. The sources are wiki.gg, GameSpot and The Loadout.
  - Teams of 3 progress through a weapon ladder on Skulltown and Fragment East (World's Edge). The first knife kill wins the match.
  - The knife was also available in the firing range during the event.
  - Lead designer Robert West said there were "no plans" to make it permanent. It was designed as the Gun Run finisher and is "tuned to be quite lethal". Even as an air-drop weapon it would probably need changes for BR. Gun Run matches were originally meant to end via melee, but that "didn't feel right".
  - It has no BR loot-pool history. Damage, projectile speed and range figures were not retrieved (UNAVAILABLE).
- **Hemlok Burst AR (Season 31):** A search summary of the Cipher notes says the Hemlok "returns to rotation, replacing the Elite Hemlok". Status THIRD_PARTY, because the exact meaning (floor versus care package, and what "Elite Hemlok" refers to) is unverified. The same summary mentions an Akimbo Wingman change (heavy ammo, 50 to 45 base damage) and removal of the Redline hop-up. Those belong to other agents' weapons and are not recorded here.
- No retrieved evidence on the other eight weapons' stats, changes or loot pools.

## Quantitative data

- Datasets are in `/home/user/Australia-Game-/apex-legends-research/raw/weapons-01-throwing-knife.json`. Row counts:

| Dataset | Rows |
|---|---|
| weapons | 10 |
| weapon_stats | 54 |
| weapon_changes | 4 |
| loot_pools | 11 |

- Most `weapon_stats` rows are `UNAVAILABLE` placeholders with a null value. They cover the Season 31 body damage, rate of fire, base mag and reload for each of the nine non-knife weapons, and the knife's damage, speed and rate of fire.
- Three structural recall rows are `RECALL_UNVERIFIED`:
  - R-301 launch-era body damage of 14.
  - Hemlok 3-round burst.
  - Triple Take 3 projectiles.
  - The R-301 value may have changed since launch and is unconfirmed for Season 31.
- The weapons table's ammo types come from recall (structural). R-301 and G7 Scout use light ammo, HAVOC and Devotion use energy, Flatline, Hemlok and Spitfire use heavy, and Triple Take uses sniper. P2020 uses light ammo.
- `release_season_id = S00` follows the task assignment and was not independently verified.
- Fields the calculation step needs for DPS/TTK/damage-per-mag (damage, rate of fire, mag size, reload, pellets, burst) are present as explicit null/UNAVAILABLE rows. Units are dmg, rps, rounds, s.

## Meta eras, theoretical vs practical effectiveness, attachments/hop-ups

- No meta-era evidence was retrieved. Per the contract, none is asserted from memory.
- Known structural mechanics from recall (not verified): HAVOC has a charge-up and Devotion has a spin-up, and both are associated with the Turbocharger hop-up. Hemlok fires in 3-round bursts. Triple Take fires 3 projectiles with a choke attachment.
- Throwing Knife: it has no attachments, and there is no BR-balanced version.

## Source references

- https://apexlegends.wiki.gg:443/wiki/Gun_Run
- https://gamespot.com/articles/apex-legends-throwing-knife-isnt-here-to-stay-but-more-ltms-are-on-the-way/1100-6507756/
- https://www.theloadout.com/apex-legends/gun-run-ltm-throwing-knife
- https://charlieintel.com/apex-legends-dev-responds-to-calls-to-make-throwing-knife-permanent/199677
- https://www.ea.com/games/apex-legends/apex-legends/news/cipher-patch-notes
- https://www.ea.com/games/apex-legends/apex-legends/news/31-0-designers-notes
- https://www.ea.com/news/beast-of-prey-collection-event

## Evidence quality

- Knife dates and designer quotes are corroborated: wiki.gg, GameSpot and The Loadout agree. The designer quote comes via a search-result summary.
- Season 31 name and date are consistent with the task premise. They come from search summaries of EA pages, not full page reads.
- Everything else is UNAVAILABLE or RECALL_UNVERIFIED.

## Contradictions

- The Season 31 search summary itself noted that sources differ on some Akimbo Wingman and Lifeline details. Nothing in my scope conflicted.
- The meaning of "replacing the Elite Hemlok" is unclear and recorded as THIRD_PARTY.

## Historical coverage gaps

- Weapon patch history for 2019 to 2026 for 9 weapons.
- All weapon_stats by season.
- Loot-pool history, including care-package moves, vaulting and crafting.
- ALGS and ranked weapon-meta eras.
- Knife damage numbers.

## Limitations

- The search budget was exhausted. No page text was read; only summaries.
- Direct fetch was blocked.
- No pick or win rates were collected, and none are claimed.

## Unresolved questions

- What are the exact Season 31 stats and loot-pool status of each weapon?
- What does the Cipher Hemlok change actually do?
- What were the knife's damage and projectile speed?
- Is the R-301 base damage of 14 still current?

Recommend a re-run for this label once the search budget refills.
