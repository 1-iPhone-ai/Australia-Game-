# 5. Weapons and Equipment

This chapter covers the weapon roster and release timeline, the documented weapon balance history, the Season 31 theoretical lethality picture, the question of how weapon lethality and time-to-kill (TTK) have evolved, and the history of armor, healing, grenades, attachments, hop-ups and loot pools. Per-weapon dossiers are in [report/weapons/index.md](../weapons/index.md); the reference tables are Appendix C (S31 theoretical lethality), D (rankings), F (evidence quality) and G (verification ledger).

Four limits apply throughout:

- **Counts are lower bounds.** Every count below measures what the research run retrieved, not how many changes Respawn shipped. Several rows are repeats of one change reported by different outlets (see 5.3).
- **Theoretical numbers are not in-game effectiveness.** DPS and TTK ignore recoil, accuracy, burst/charge/spin-up delay and headshots (5.5).
- **No balance-to-outcome claims.** The analysis found zero eligible pre/post pairs for popularity effects of balance changes, and the weapon usage dataset holds no values (5.10). Nothing here says a buff or nerf changed how often a weapon was used or won.
- **Much of the equipment record is recall-only.** 33 of 65 `equipment` rows and 25 of 103 `loot_pools` rows are RECALL_UNVERIFIED (written from memory, no retrieved source). Their values are not used here as facts.

## 5.1 Evidence base

| Dataset | Rows | Official + corroborated + 3rd-party | Other statuses in the dataset |
|---|---:|---:|---|
| `weapons` | 37 | 27 | 9 recall-unverified, 1 DISPUTED |
| `weapon_changes` | 298 | 259 (50 official, 50 corroborated, 159 3rd-party) | 15 DISPUTED, 5 estimate, 5 recall-unverified, 3 inference, 1 calculated, 10 UNAVAILABLE placeholders (one row is a group row) |
| `weapon_stats` | 775 | 292 | 285 UNAVAILABLE placeholders, 138 DISPUTED, 25 estimate, 20 calculated, 8 recall-unverified, 7 inference |
| `weapon_ttk` | 1,442 | derived (CALCULATED) | 105 rows flagged all inputs source-backed; 1,337 flagged mixed |
| `weapon_usage` | 9 | 0 | all 9 UNAVAILABLE |
| `equipment` | 65 | 25 | 33 recall-unverified, 7 DISPUTED |
| `equipment_changes` | 135 | 71 | 38 UNAVAILABLE, 13 recall-unverified, 11 DISPUTED, 2 estimate |
| `loot_pools` | 103 | 45 | 25 recall-unverified, 25 UNAVAILABLE, 5 DISPUTED, 3 inference |
| `gameplay_changes` | 145 | 92 | 34 UNAVAILABLE, 10 DISPUTED, 6 recall-unverified, 2 inference, 1 calculated (all systems, not only armor/TTK) |

Of 60 sampled `weapon_changes` rows, the independent check confirmed 22, partially confirmed 20, could not verify 11, contradicted 1 and did not check 6. The contradicted row is an estimated Hemlok base-magazine buff (18 to 21), which the verifier found unsupported (the 21 figure was a white-magazine value).

## 5.2 Weapon roster and release timeline

The registry holds 37 weapon rows (merged from 46 rows by the alias map, review item AF-17). They include variants, an ability weapon and a mode-only weapon, so 37 is not a count of floor-loot guns. By class: 6 AR, 6 pistol, 5 SMG, 5 LMG, 5 marksman, 5 shotgun, 3 sniper, 2 other.

| Weapon | Class | Ammo (as recorded) | Release | Status at S31 (as recorded) | Evidence (release row) |
|---|---|---|---|---|---|
| Alternator SMG | SMG | light | S00 2019-02-04 | in pool | 3rd-party |
| EVA-8 Auto | Shotgun | shotgun | S00 2019-02-04 | not stated | recall-unverified |
| VK-47 Flatline | AR | heavy | S00 2019-02-04 | in pool | 3rd-party |
| G7 Scout | Marksman | light | S00 2019-02-04 | in pool | recall-unverified |
| Hemlok Burst AR | AR | heavy | S00 2019-02-04 | in pool | 3rd-party (date corrected, C100) |
| Kraber .50-Cal Sniper | Sniper | sniper | S00 2019-02-04 | care package only | recall-unverified |
| Longbow DMR | Marksman | sniper | S00 2019-02-04 | in pool | 3rd-party |
| M600 Spitfire | LMG | light | S00 2019-02-04 | in pool | 3rd-party |
| Mastiff Shotgun | Shotgun | shotgun | S00 2019-02-04 | not stated | recall-unverified |
| Mozambique | Shotgun | shotgun | S00 2019-02-04 | not stated | recall-unverified |
| P2020 | Pistol | light | S00 2019-02-04 | in pool | recall-unverified |
| Peacekeeper | Shotgun | shotgun | S00 2019-02-04 | not stated | 3rd-party |
| Prowler Burst PDW | SMG | heavy | S00 2019-02-04 | in pool | 3rd-party |
| R-301 Carbine | AR | light | S00 2019-02-04 | in pool | 3rd-party |
| R-99 SMG | SMG | light | S00 2019-02-04 | in pool | 3rd-party |
| RE-45 Auto | Pistol | light (energy from S26/S28 per search summaries) | S00 2019-02-04 | in pool | recall-unverified |
| Triple Take | Marksman | sniper | S00 2019-02-04 | in pool | recall-unverified |
| Wingman | Pistol | sniper (heavy from S31) | S00 2019-02-04 | not stated | recall-unverified |
| Devotion LMG | LMG | energy | S00 (no date) | in pool | 3rd-party |
| HAVOC Rifle | AR | energy | S00 2019-02-20 | in pool | [corroborated](https://www.dexerto.com/apex-legends/first-new-apex-legends-weapon-officially-live-all-platforms-381010/) |
| L-STAR EMG | LMG | energy | S02 2019-07-02 | in pool | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| Charge Rifle | Sniper | sniper | S03 2019-10-01 | not stated | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| Sentinel | Sniper | sniper | S04 2020-02-04 | not stated | [official](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/) |
| Sheila (Rampart mounted LMG) | LMG | heavy | S06 2020-08-18 | not stated | corroborated |
| Volt SMG | SMG | energy | S06 2020-08-18 | in pool | corroborated |
| 30-30 Repeater | Marksman | sniper (DISPUTED: heavy per one source) | S08 2021-02-02 | care package only | [DISPUTED](https://ea.com/games/apex-legends/news/season-8-patch-notes) (ammo type) |
| Bocek Compound Bow | Marksman | arrows | S09 2021-05-04 | not stated | corroborated |
| Rampage LMG | LMG | heavy | S10 2021-08-03 | in pool | [official](https://www.ea.com/ea-play/news/emergence-patch-notes) |
| C.A.R. SMG | SMG | light/heavy | S11 2021-11-02 | in pool | 3rd-party |
| Throwing Knife (Gun Run LTM only) | Other | thrown melee | S14 2022-09-20 | removed | corroborated |
| Nemesis Burst AR | AR | energy | S16 2023-02-14 | in pool | corroborated |
| Akimbo Mozambique | Shotgun | shotgun | S22 2024-08-06 | in pool | corroborated |
| Akimbo P2020 | Pistol | light | S22 2024-08-06 | in pool | corroborated |
| EPG-1 | Other | none (rocket) | S23 2024-11-05 | in pool | corroborated |
| RE-45 Burst (Elite Weapon) | Pistol | energy | S26 2025-08-05 | in pool | corroborated |
| Hemlok Breach AR (Elite Weapon) | AR | heavy | S28 2026-03-23 | removed | [official](https://www.ea.com/en/games/apex-legends/apex-legends/news/28-1-designers-notes) |
| Akimbo Wingman | Pistol | heavy | S31 2026-11-03 | in pool | [official](https://www.ea.com/games/apex-legends/news/cipher-patch-notes) |

![Weapon release timeline: from weapons.csv, includes variants and removed weapons](../figures/F08_weapon_release_timeline.png)

What the roster supports:

- **The launch roster is a reconstruction, not a retrieved fact.** 20 rows sit in S00: 18 dated 2019-02-04, HAVOC on 2019-02-20 (correction C050, medium confidence; HAVOC is described as the first weapon added after launch (corroborated)) and Devotion with no date. Nine launch rows (EVA-8, G7 Scout, Kraber, Mastiff, Mozambique, P2020, RE-45, Triple Take, Wingman) are recall-unverified: no retrieved source gave a release season. For most "3rd-party" launch rows the source shows the gun exists in the S31 pool, while the S00 release season came from the catalog or recall. Among the launch rows, retrieved release evidence exists only for Peacekeeper (Liquipedia lists the 2019-02-04 launch), Hemlok (Liquipedia and MetaBot, via C100) and HAVOC.
- **Standalone additions after launch** are L-STAR (S02), Charge Rifle (S03), Sentinel (S04), Volt (S06), 30-30 Repeater (S08), Bocek (S09), Rampage (S10), C.A.R. (S11) and Nemesis (S16). L-STAR, Charge Rifle, Sentinel and Rampage carry official-labelled release evidence. C.A.R. rests on one wiki table (3rd-party).
- **After Nemesis (S16) the registry contains no further standalone weapon (inference from the roster).** Later additions are variants or special cases: Akimbo Mozambique and Akimbo P2020 (S22, second copy of the same gun picked up), EPG-1 (S23 Rift Relic, with sources conflicting on details), the Elite RE-45 Burst (S26) and Elite Hemlok Breach (S28), and Akimbo Wingman (S31). Sheila is a Legend-ability gun rather than loot, and the Throwing Knife existed only in the Gun Run LTM (2022-09-20 to 2022-10-04).
- **Seasons with no new-weapon row:** S01, S05, S07, S12, S13, S15, S17 to S21, S24, S25, S27, S29, S30. This is the registry state, not a claim that nothing else was added.
- **Status and loot fields are weak.** "In pool" and "floor" are mostly third-party or inference (the Longbow row states its in-pool status is an inference from a MetaBot page existing). Nine weapons have no status at all.
- **Ammo type changed in places.** Wingman is recorded as sniper ammo until the Cipher patch notes moved it to heavy (official); one source lists the 30-30 as heavy, so its ammo type is DISPUTED; RE-45 is recorded as energy from S26/S28 on search summaries only.

## 5.3 Weapon balance history

### 5.3.1 Counts

Among the 259 source-backed `weapon_changes` rows, the classifications are: nerf 103, buff 57, other 45 (mostly loot-pool and availability moves), new 30, removal 8, rework 7, revert 6, mixed 2, bugfix 1. Of all 298 rows, 219 carry a date, 275 a season, and 89 a numeric percent change (78 source-backed).

The 103-to-57 split is descriptive. It is not an estimate of how Respawn shifted weapon power, because retrieval depth varies by season and repeated rows inflate recent counts. Excluding S31 rows it is 77 nerfs to 48 buffs.

| Season | Source-backed weapon rows | Note |
|---|---:|---|
| S31 (Cipher) | 53 | Launch patch (2026-11-02/03) plus 2026-11-12 and 2026-12-09 updates; 20 percent of all source-backed rows |
| S13 (Saviors) | 21 | 19 rows dated 2022-05-10 (Kraber, Spitfire, Mastiff, loot-pool moves) and 2 dated 2022-06-21 (R-301 and Rampage crafting-to-floor, announced, not confirmed live) |
| S19, S20, S30 | 15 each | |
| S18 | 12 | |
| S16, S22, S29 | 11 each | |
| S01, S05, S07, S11 | 0 | No weapon rows retrieved; not evidence of stability |

Rows before S12 are sparse (S00 has 7; S02 to S10 have 1 to 3 each). Read the season profile as documentation density (Appendix D, figure F02), not volume of change.

### 5.3.2 Most adjusted weapons

By source-backed buff, nerf, rework and mixed rows, the leaders are C.A.R. (13), Wingman (10), Nemesis, Peacekeeper and R-99 (9 each), then Prowler, Mastiff, Charge Rifle, G7 Scout and 30-30 Repeater (8 each) (Appendix D). Two cautions:

- **Rows are not patches.** 10 of the 13 C.A.R. rows come from the single 2026-12-09 update (the 14 to 13 body-damage cut appears four times across outlets, alongside hip-fire, reload and draw-time rows). Counting distinct seasons with a dated-season source-backed adjustment (computed for this chapter, undated rows ignored) gives Peacekeeper 6, Wingman 5, Mastiff 5, Charge Rifle 5, HAVOC 5, Triple Take 5, then C.A.R., R-99 and Prowler 4 each.
- **Ids are split.** `weapon_changes` still holds alias ids (`l-star` alongside `l-star-emg`, `eva-8` alongside `eva-8-auto`, `longbow` alongside `longbow-dmr`, `rampage` alongside `rampage-lmg`) plus class-level pseudo-ids (`smg-class`, `lmg-class`, `all-assault-rifles`). Per-id counts for those weapons are under-counted. P2020, EPG-1 and the Elite RE-45 Burst have no source-backed change row.

### 5.3.3 Largest numeric changes

Source-backed rows with a percent change, by absolute size. The percent applies to the stat named, not to overall lethality; mixed units (damage, rounds, stockpile) are not comparable with each other.

| Weapon | Stat | Change | Season | Class | Evidence |
|---|---|---|---|---|---|
| Bocek | arrow stockpile | 40 to 60 (+50.0%) | S30, 2026-09-15 | buff | 3rd-party |
| L-STAR EMG | stockpile ammo | 168 to 88 rounds (-47.6%) | S31, 2026-11-03 | nerf | [official](https://www.ea.com/games/apex-legends/apex-legends/news/cipher-patch-notes) |
| Bocek | explosive arrows per energize | 7 to 10 (+42.9%) | S30 | buff | 3rd-party |
| Charge Rifle | select-fire damage penalty | 40% to 25% (-37.5%, a buff because a penalty shrank) | S30 | buff | 3rd-party |
| Kraber | headshot multiplier | 3.0 to 2.0 (-33.3%) | S13, 2022-05-10 | nerf | corroborated |
| Mastiff | ammo capacity | 6 to 4 rounds (-33.3%) | S13 | nerf | [official](https://www.ea.com/en-gb/news/saviors-patch-notes) |
| Hemlok Burst | burst spread delay | 0.21 to 0.28 s (+33.3%) | S20, 2024-02-13 | nerf | corroborated |
| HAVOC | beam shot damage | 53 to 70 (+32.1%) | S24 | buff | [official](https://www.ea.com/games/apex-legends/news/takeover-patch-notes) |
| Mastiff | damage per pellet | 11 to 14 (+27.3%) | S13 | buff | official |
| Mastiff | limb damage multiplier | 0.8 to 1.0 (+25.0%) | S13 | buff | 3rd-party |

The table is cut at ten rows; an undated 3rd-party Kraber headshot-damage row (280 to 210, -25.0%) ties the last entry.

The S13 Saviors patch shows that one patch can hold large moves in both directions for the same weapon (Mastiff: more damage per pellet and limb multiplier, fewer rounds, plus a floor-to-care-package move).

### 5.3.4 Documented damage chains

Body-damage rows chain cleanly for a few weapons. R-301: 14 to 13 (S16, corroborated), 13 to 14 (S24, official), 14 to 15 (S27, corroborated). Flatline: 18 to 19 (S24, official), 19 to 20 (S27, corroborated). HAVOC: 18 to 21 (S24, official), after which a 3rd-party S25 row records body damage 20. R-99: 11 to 12 (S16, 3rd-party) and back to 11 (S19, corroborated). These are not complete change logs: undated and duplicate rows exist for the same weapons.

### 5.3.5 Season 31 weapon changes

The launch notes (EA, official; the figures were retrieved through search summaries of the EA page, whose full text was not read) record for L-STAR a body-damage cut of 21 to 19, shots before overheat 28 to 22, stockpile 168 to 88 and a faster stockpile recharge (22 s to 18 s, a buff), removal of the Redline hop-up, and a return to floor loot. For Wingman they record body damage 50 to 45 (the row notes it is unclear whether this applies to the single or the akimbo gun), a 1.25x headshot multiplier in Akimbo mode, the move from sniper to heavy ammo and the Akimbo variant. They also record a Longbow rapid-sniper-stock fire-rate multiplier cut (1.2 to 1.1), Prowler recoil increase, Selectfire hop-up removal and tap-fire queuing, and a Peacekeeper shotgun-bolt change (all official). The Elite Hemlok Breach was removed from all modes (corroborated) and Hemlok Burst AR returned (3rd-party).

On 2026-12-09 the C.A.R. body damage was cut from 14 to 13 with slower reloads, wider hip-fire spread and a longer first draw (3rd-party), and Nemesis magazines were cut by 4 rounds with more recoil randomness (corroborated for the damage and magazine figures; handling and recoil magnitudes were not retrieved). One source says the Nemesis corrupted magazine still holds 32 rounds after the update, which conflicts with a flat 4-round reading, so that row is DISPUTED. The stated rationale for C.A.R. is that it was "dominating close-range fights" (as reported by [games.gg](https://games.gg/apex-legends/guides/apex-legends-car-nemesis-nerf-patch-notes/)). Separately, a GameRiv summary of the 31.0 designer's notes (3rd-party) frames the launch-notes Prowler and Nemesis nerfs as responses to rising usage and win rate; the generic Prowler launch row is DISPUTED (the official recoil and Selectfire rows above are separate) and the Nemesis launch row has no retrieved magnitude. No weapon usage or win-rate figures were retrieved, so neither rationale can be checked here.

### 5.3.6 Record-quality issues

- **Wingman 50 to 45 appears twice.** It is recorded at S21 (2024-05-07, 3rd-party, "confirm vs EA body" in the row) and at S31 (official). Both cannot be a first cut from 50. The S31 value is official; the S21 value is unresolved.
- **Mastiff's pellet maths conflicts.** The S13 official row has damage per pellet 11 to 14. A later independent check found sources listing 88 per shot (8 pellets x 11), while MetaBot lists 95 (DISPUTED). These do not reconcile.

## 5.4 Season 31 theoretical lethality (Appendix C)

Appendix C gives the full table. The calculation (data dictionary section 4) uses body damage per trigger pull (all pellets for shotguns) and rate of fire, with health configurations of 100, 150, 175 and 200 HP. TTK is (shots to kill minus 1) divided by rate of fire.

**Coverage.** 37 weapons are registered. 19 have both damage and rate-of-fire inputs for S31 and so can be computed. Only 3 of those 19 have all inputs source-backed: HAVOC, L-STAR EMG and Longbow DMR. The other 16 are flagged "includes disputed or unverified inputs" and should be read as indicative. The other 18 registered weapons (for example Charge Rifle, Sentinel, Sheila, 30-30, Bocek, Rampage, Devotion, Peacekeeper, Triple Take, the Akimbo, Elite and EPG-1 entries) have no S31 result because damage and rate of fire were not both retrieved for S31. M600 Spitfire, Peacekeeper, Sentinel and Triple Take have calculated rows only up to S30.

![Season 31 theoretical weapon lethality: blue bars have all inputs source-backed; amber bars include disputed or unverified inputs](../figures/F09_weapon_current_lethality.png)

| Weapon | Theoretical body DPS | Damage per magazine | Shots to kill (200 HP) | TTK vs 200 HP | Inputs carried forward |
|---|---:|---:|---:|---:|---|
| HAVOC (energy AR) | 224.0 | 580 | 10 | 0.804 s | none (age 0); body 20, rate 11.2 rps, max mag 29 (3rd-party, rate corroborated); an official S24 row gives body 21, so the body figure is an undated wiki snapshot |
| L-STAR EMG | 190.0 | not computed | 11 | 1.000 s | oldest input 6 seasons old (S25); body 19 is [official](https://www.ea.com/games/apex-legends/apex-legends/news/cipher-patch-notes), rate 10 rps is 3rd-party and undated |
| Longbow DMR | 78.0 | 720 | 4 | 2.308 s | none (age 0); body 60 (3rd-party), rate 1.3 rps (corroborated) |

Inputs carried forward from earlier seasons (the oldest input is N seasons older than S31): Kraber 14, L-STAR 6, Prowler Burst PDW 6. Flatline has undated inputs, so no age is recorded. All other computed weapons show age 0 for dated inputs.

Quality flags on the 16 mixed weapons (count of DISPUTED inputs, from `weapon_ttk`):

| Weapon | Disputed inputs | Specific issue |
|---|---:|---|
| R-301 Carbine | 5 | Body damage 15 (S31) is DISPUTED; rate 13.5 is an estimate and other sources give 13.6 or 11.2 |
| C.A.R. SMG | 4 | Result (201.5) uses the post-2026-12-09 damage of 13; MetaBot lists 217 (corroborated, in the C.A.R. dossier), which equals 14 x 15.5 |
| P2020, RE-45, Volt SMG | 4 each | Disputed inputs not itemised here; examples: Volt body damage 15 vs 16 across sources, RE-45 base magazine 20 (MetaBot) vs 18 (Dotesports) vs 16 (wiki.gg) |
| Mozambique | 3 | Body 51 and rate 2.8 are both DISPUTED (earlier sources give 45 and 2.2 to 2.3) |
| Kraber | 2 | Oldest input 14 seasons old; reload values conflict between sources |
| Mastiff | 2 | Uses 95 per shot (DISPUTED); an independent check found 88 (8 x 11) |
| Flatline | 1 | The 160 DPS implies 16 body damage, below the 19 and 20 recorded for S24 and S27 in `weapon_changes`, so this input looks stale |
| Hemlok Burst, Nemesis, Prowler | 0 to 1 | Burst weapons: rate of fire is an estimate or DISPUTED (Hemlok 7.35 estimate vs 6.77 disputed; Nemesis 9.25 calculated) |
| Alternator, EVA-8, R-99, Wingman | 0 to 1 | Flagged mixed; at most one disputed input each |

Across the 19 computed weapons, theoretical body DPS runs from 62.5 (Kraber) to 224.0 (HAVOC), and TTK against 200 HP from 0.804 s (HAVOC) to 2.400 s (Kraber, two shots). These are ordering facts about a formula, not rankings of effectiveness. Figure F09 shows the same data; the amber bars are indicative only.

## 5.5 Limits of theoretical TTK

- **Not modelled:** recoil, spread and accuracy, headshots and leg shots, range falloff, shotgun pellet spread, ADS and swap time, burst, charge and spin-up delay (the dataset holds burst-delay, charge-time and spin-up stat rows for some weapons, which the formula does not use), projectile travel, reloads (except the separate sustained metric), attachments and hop-ups, loot rarity, aim assist, movement and healing between shots (adversarial methodology review, item on theoretical TTK/DPS).
- **Health configurations are fixed constants.** The table uses 100, 150, 175 and 200 HP. They are not season-specific armor values. The "purple_gold_200" label merges purple and gold armor, and red 125-shield armor (see 5.7) is not modelled.
- **Carry-forward.** A value is carried until a newer row replaces it, so an unchanged number says only that no later row was retrieved.
- **A stale file exists.** `analysis/ttk_trend.csv` holds a single S31 row (13 weapons, mean 1.227 s). It was superseded: the analysis result for `ttk_trend` is "insufficient data" because the weapon set differs each season, and the mean would mix classes. Do not cite that row.

## 5.6 How have weapon lethality and time-to-kill evolved?

**Short answer.** The database can say, with source labels, which systemic changes were announced and which direction each was said to push TTK. It cannot supply a measured TTK series across seasons, so it cannot say how much lethality changed.

### 5.6.1 Why `weapon_ttk` cannot show a trend

- **Coverage is thin and changes by season.** The calculated series has 3 weapons in S00 to S02, 2 in S03 to S16, 3 in S17 to S24, 10 in S25, 9 in S26, 8 in S27 to S30 and 19 in S31. Different weapons enter at different seasons, so a cross-season average compares different guns.
- **The series are carry-forward flat lines.** Mastiff is 96.8 DPS from S00 to S24, 99.0 from S25 to S30 and 104.5 in S31. R-301 is 190.4 from S09 to S30, then 202.5 in S31. Kraber is 58.3 from S17 to S30, then 62.5. These steps appear where a stat row starts, not where a dated change happened. R-301's documented body-damage changes (S16, S24, S27) leave no trace in the flat 190.4 line.
- **Some derived rows precede the weapon's release.** `weapon_ttk` has Bocek rows for S00 to S08 and Charge Rifle rows for S00 to S02, but `weapons` records their releases in S09 and S03. They look like carry-forward artefacts of undated stat rows; disregard them.
- **Almost all rows are mixed quality.** Only 105 of 1,442 rows have all inputs source-backed. The adversarial review (M09) required the trend to be dropped for this reason. Only S31 values are reported (Appendix C).

### 5.6.2 What the dated systemic changes say

| When | Change | Documented direction | Evidence |
|---|---|---|---|
| S06, 2020-08-18 | All body armor became Evo armor; every tier cut by 25 HP (red 125 to 100, derived). EA reverted the HP values to pre-S6 levels within about a month and kept the all-Evo structure | Cut described as lowering TTK; later reversed | corroborated ([EA](https://ea.com/games/apex-legends/news/season-6-armor-changes)); revert official; 125 to 100 is calculated |
| S20, 2024-02-13 | Lootable Evo Shields replaced by Legend Armor that levels with Evo points; Shield Cores from death boxes; armor crafting upgrade removed | No stated TTK effect | corroborated |
| S22, 2024-08-06 | Controller aim assist cut about 25 percent for controller players in PC lobbies; aim flinch removed from weapons and most abilities | No TTK statement in the rows; not quantified | corroborated; flinch official |
| S24, 2025-02-11 | Armor from leveling capped at Level 3 (125 to 100); white, blue and purple helmets and helmet headshot reduction removed; broad weapon damage increases; healing faster to use | Shorter TTK (official row: damage increases "shortening time-to-kill alongside the armor cap") | [official](https://www.ea.com/games/apex-legends/news/takeover-patch-notes); healing speed and starting 4 cells and 4 syringes 3rd-party |
| S24 | A third-party report says Respawn deliberately shortened TTK toward earlier-season levels; community backlash and a revert request followed (not confirmed) | Intent and reaction as reported | 3rd-party |
| S28, 2026-02-10 | Designer's notes (3rd-party summary of EA's page) said TTK had drifted up through repeated weapon nerfs and deterministic armor sources; knockdown shields moved off floor loot and tied to Legend Level | Upward drift acknowledged | 3rd-party summary of [EA](https://www.ea.com/games/apex-legends/apex-legends/news/28-0-designers-notes) |
| S31, 2026-12-09 | C.A.R. 14 to 13 body damage; Nemesis magazines cut by 4 | Weapon nerfs described as a close-range meta correction (as reported); no TTK effect stated | corroborated |

The `gameplay_changes` dataset also holds one INFERENCE row giving the net trend: TTK lengthened through S23, was sharply shortened at S24, then partly pulled back by weapon nerfs from S25 to S31 (inference). That is a reading of the rows above, not a measurement; the row itself says the direction of net TTK change from S20 to S31 was not quantified. The S24 "nearly all weapons" damage increase is official, but only three weapons have numeric S24 rows in `weapon_changes` (R-301 13 to 14, Flatline 18 to 19, HAVOC 18 to 21 with beam damage 53 to 70), so the size of the S24 change is not in the data.

### 5.6.3 What can and cannot be concluded

- **Supported:** TTK-relevant systems changed at S06 (armor cut then reverted), S20 (armor source overhaul), S24 (armor cap, helmets, weapon damage) and S28 (acknowledged drift); the S24 changes were intended to shorten TTK (official row; intent as reported by 3rd-party). S25 to S31 contain source-backed weapon rows classed nerf (41, of which 26 are S31) alongside 26 classed buff (row counts, not patches).
- **Not supported:** any value of TTK in seconds for a given season before S31; any monotonic trend; a ranking of eras by lethality; any claim that these changes altered kill rates, match length or popularity (no usage, kill-rate or win-rate series was retrieved).
- **Searched, not found:** per-tier shield HP before and after S06, S20 and S24; Evo damage thresholds (reported as 0/100/300/500 for S04 and 50/125/250/500 for S06, DISPUTED); healing item values by season; armor changes in S27 and S31 ("no armor, healing or grenade changes found" for Cipher, unverifiable and limited by search depth); the Season 9, 11 and 22 armor-rework hypotheses (no armor rework found in the results retrieved; the rows state that absence is not evidence of absence, and several of these topics were never searched because the search budget ran out); bleed-through history; ring tuning for S27 to S31.

## 5.7 Armor, shields, healing, grenades and inventory

### 5.7.1 Armor and shields

| Season | Change | Evidence |
|---|---|---|
| S00 | Launch body shields (tiered white to gold, floor loot). The HP per tier is recorded from recall only | recall-unverified |
| S04 | Evo shield appeared as a limited-time item (Deja Loot event); Respawn announced in March 2020 it would stay in Ranked, Play Apex and LTMs. A recall row dated this to S05 and was contradicted by the verifier; one retrieved result says Evo shields were first added in S6 | DISPUTED in `equipment` (S04 reading from search-summary headlines, e.g. [Dexerto](https://dexerto.com/apex-legends/evo-shields-made-permanent-in-apex-legends-following-system-override-event-1342389)) |
| S06 | All body armor Evo; -25 HP per tier cut then reverted (see 5.6) | corroborated / official |
| S20 | Body shields off the ground; Legend Armor levels at 450, 1,350 and 2,000 Evo points for Levels 2 to 4; a higher Shield Core overcharges armor for 30 s; Evo Harvesters and Evo Caches added. Core transfer rules conflict between sources | corroborated (core change); 3rd-party (thresholds, overcharge, sources); transfer rules DISPUTED |
| S24 | Leveling capped at Level 3 (100 shield); red (125) only via the rare Mythic Armor Upgrade Helmet; ordinary helmets removed (the independent check was partial: sources conflict on whether the 100 figure refers to gold or Arsenal armor) | [official](https://www.ea.com/games/apex-legends/news/takeover-patch-notes); helmet item corroborated |
| S26 | Over Armor Amp: +25 shield capacity, capped at 125 total (the row says the source mentions it only in passing and its context is unclear) | 3rd-party ([EA Showdown notes](https://www.ea.com/games/apex-legends/news/showdown-patch-notes) cited) |
| S28 | Knockdown shields removed from floor loot; strength tied to Legend Level. Evo for revives reported as 100 for the first two revives, then 25 less per additional revive (Pley.gg only) | 3rd-party |
| S30 | Gold backpacks removed from the loot pool (snippet only; the independent check could not verify it) | [official](https://www.ea.com/games/apex-legends/apex-legends/news/marked-patch-notes) |

Knockdown shield tiers are reported as 200, 450 and 750 HP (DISPUTED). The gold knockdown shield self-revive was removed in S14 and replaced by a Guardian Angel ability, but which item carries it is DISPUTED.

### 5.7.2 Healing

The listed item values (Syringe 25 HP over 5 s, Med Kit 100 HP over 8 s, Phoenix Kit 100 HP plus 100 shield over 10 s, Shield Cell 25 over 3 s, Shield Battery 100 over 5 s) are corroborated across guides (the Phoenix shield figure is 3rd-party) but carry no season; an older-guide era is all the rows say. The same numbers were also entered from recall as S00 values, so they cannot be called launch values. No per-season change history for any heal item was retrieved (the `equipment_changes` rows for it are UNAVAILABLE placeholders). Dated healing rows:

- S12: Med Kit Replicator cost 20 to 15 (3rd-party).
- S23: Lifeline's Level 2 perk doubles small-med healing (3rd-party; a Legend perk, and no general healing-item rework was found).
- S24: healing faster to use (values not retrieved) and starting kit raised from 2 to 4 Cells and Syringes (3rd-party; the row is unclear whether this is battle-royale-wide or specific to the Takeover mode).
- S29: Chain Healing lets a second item queue automatically ([official](https://www.ea.com/games/apex-legends/news/overclocked-patch-notes)).

### 5.7.3 Grenades, inventory and other equipment

- **Inventory (S04, 2020-03-03, [official](https://ea.com/games/apex-legends/news/system-override-patch-notes)):** base slots 8 to 10 (+25.0%); common, rare and epic backpacks 12, 14 and 16; grenade stack size per slot 2 to 1 (-50.0%).
- **Grenades:** Thermite damages doors (S01, estimate); Arc Stars stopped sticking to a friendly Crypto drone (S08, official); Frag blast radii outer 320 to 350 units (+9.4%) and inner 96 to 125 (+30.2%) (S18, official). Undated third-party values: Thermite 8 s flame wall, Arc Star up to 75 explosion damage with a 5 s slow.
- **Crafting:** the Replicator and materials arrived in S06 (official). A S20 rework (one use per match, cut-down menu) is DISPUTED between sources.
- **Arsenals** (S24, official; ammo per pickup and respawn timer changed in S25, official) and the **Stronghold** (S31, corroborated; the independent check could not confirm Stronghold loot details; Akimbo Wingman in floor loot or Heavy Arsenals is 3rd-party).
- **Mobile Respawn Beacon:** first appeared in a limited-time event (sources disagree which), then entered standard modes in July 2020 (corroborated; intro event DISPUTED).

## 5.8 Attachments and hop-ups

**Attachments.** 18 of the 22 attachment rows are RECALL_UNVERIFIED names only (optics ladder, magazines by ammo type, stocks, barrel stabilizer, laser sight, shotgun bolt) with no season and no values. Magazine capacity by tier, recoil reduction by tier and similar numbers were not retrieved for the general attachments (UNAVAILABLE rows); magazine sizes exist only inside individual `weapon_stats` rows. Dated attachment facts:

- S13: the M600 Spitfire lost its barrel attachment slot (official; the check could not verify).
- S21: 1x Digital Threat removed from the loot pool and locked set weapons for a design hiatus ([official](https://www.ea.com/games/apex-legends/news/upheaval-patch-notes)); one source also lists Barrel Stabilizer removal (3rd-party, single source).
- S30: gold-tier attachments removed from the loot pool except the 4x-10x Threat Sight, and Corrupted Attachments introduced with significant trade-offs ([official](https://www.ea.com/games/apex-legends/news/marked-patch-notes)). They appear at low floor spawn, in Round 2 and 3 care packages and (S31) in Cipher Strongholds. The independent check partially confirmed the S30 row: the introduction was confirmed, the floor and care-package availability was not.

**Hop-ups.** The 15 hop-up rows are 6 third-party, 3 corroborated, 1 official, 4 DISPUTED and 1 recall-unverified. Selected histories:

| Hop-up | Recorded history | Evidence |
|---|---|---|
| Anvil Receiver (R-301, Flatline) | Added S03; removal at S05 (DISPUTED; check unverifiable); returned S08; vaulted S10; returned S15 | S10 official; others 3rd-party or DISPUTED |
| Disruptor Rounds | Vaulted at S03; RE-45-only care-package item from S15; back in the loot pool S18 (check partial). Pool state conflicts between an EA forum post and a wiki list | corroborated / 3rd-party / DISPUTED |
| Hammerpoint Rounds | Removed S09, returned S12, removed again S15 (DISPUTED); Nemesis and Mozambique with Hammerpoint entered the crafter in S18 | 3rd-party / DISPUTED |
| Quickdraw Holster (Wingman, RE-45) | Added S07; vaulted S10; no return found | corroborated / official |
| Deadeye's Tempo, Shatter Caps (Bocek) | Both added S09; Shatter Caps returned S12 (3rd-party) and removed S25 | official (S09) / 3rd-party |
| Skullpiercer Rifling | Removed S09; headshot bonus recorded as 35 percent (S14) and compatibility widened to L-STAR; removed from the loot pool S21 (the `equipment_changes` removal row is corroborated, but the `loot_pools` row is DISPUTED because a wiki still lists it) | 3rd-party / corroborated / DISPUTED |
| Kinetic Feeder (Triple Take, Peacekeeper) | Added S12, replacing Precision Choke; removed from the loot pool S15 (S15 vs S18 attribution of the removal list is uncertain), no return found | corroborated; `loot_pools` removal check confirmed |
| Boosted Loader | Overload ammo recorded for Hemlok (9 rounds) and Wingman (3) at S18; the intro and removal seasons are DISPUTED | corroborated / DISPUTED |
| Double Tap Trigger | Removal S18 (DISPUTED against a later listing); G7 loses it S30; EVA-8 loses it S31, replaced by Disruptor Rounds | DISPUTED / corroborated / 3rd-party |
| Turbocharger | Listed on Devotion and HAVOC; removal from HAVOC recorded at S04 and S22, both DISPUTED | 3rd-party / DISPUTED |
| Accelerator | Removed from C.A.R., G7 Scout and Nemesis at 24.1 (2025-03-25); single non-official source | 3rd-party |
| Selectfire Receiver, Redline | Selectfire removed from Prowler, Redline removed from L-STAR at the Cipher launch | official |
| Executioner | Shotgun hop-up added S29; added to Akimbo Mozambique S31 (restores 15 shields per second per esports.gg) | 3rd-party |
| Havoc hop-up (S29 patch) | Added to Flatline and Volt; removed from Longbow, Wingman and Mozambique | 3rd-party |

Gun Shield and Armor Swap were named in the research brief and could not be verified (recall-unverified). No numeric hop-up effects (Hammerpoint, Disruptor, Selectfire values) were retrieved except the few above.

## 5.9 Loot pools and crafting

The 103 `loot_pools` rows say where an item sat (floor, care package, crafting, mode-specific or removed). 25 are UNAVAILABLE and 25 recall-unverified, so the pool of weapons at any given season cannot be reconstructed. Dated pool moves that were retrieved:

| Season | Move | Evidence |
|---|---|---|
| S13 | Mastiff floor to care package; Flatline, Longbow (then R-301 and Rampage in June, announced and not confirmed live) crafting to floor; Dual Shell removed | official (Mastiff) / 3rd-party / corroborated (Dual Shell) |
| S15 | Mastiff back to floor; RE-45 floor to care package (wording ambiguous: it may mean the Disruptor Rounds hop-up) | 3rd-party |
| S17 | L-STAR floor to care package; RE-45 care package to floor | corroborated |
| S19 | Wingman floor to care package; L-STAR care package to floor; Hemlok and Alternator added to the crafter, R-301 and Volt removed | official / 3rd-party |
| S21 | Wingman care package to floor (3rd-party; check partial) | 3rd-party |
| S22 | R-99 floor to care package (EVA-8 move DISPUTED) | 3rd-party |
| S24 | Peacekeeper and R-99 returning to the floor (Takeover notes cited) | 3rd-party |
| S25 | HAVOC care package to floor | corroborated (check confirmed) |
| S27 | Triple Take care package to floor; C.A.R. into the care package (the registry records C.A.R.'s loot source as floor, and the weapons note says S27 coverage conflicts on its pool) | official |
| S30 | G7 Scout to floor; 30-30 floor to care package; energy ammo reported removed from the loot pool (Pley.gg says energy weapons use a regenerating stockpile) | 3rd-party |
| S31 | L-STAR back on the floor; Hemlok Burst returns while Elite Hemlok leaves; Akimbo Mozambique in the care package; Akimbo Wingman in floor loot and Heavy Arsenals | official / corroborated / 3rd-party |

Several rows disagree on pool placement (Volt at S12, EVA-8 at S22, Disruptor and Hammerpoint availability), and the Nemesis launch pool and move season are not confirmed.

## 5.10 Weapon usage evidence

All 9 `weapon_usage` rows are UNAVAILABLE: no tracker-wide pick, kill-share or usage rate was retrieved for any weapon in any season. The only usage-like data are ALGS (esports) kill counts, which cover a single tournament and are not pick rates, public-match usage, or win rates.

| Event | Metric | Rows |
|---|---|---|
| ALGS Year 5 Championship (Sapporo, 2026-01-18, Esports Insider reporting EA figures; 3rd-party, one source; an independent re-read of the same article placed Triple Take 4th, so list order is not asserted as rank) | Kills, top 10 | R-99 1,007; G7 Scout 494; Triple Take 266; RE-45 231; Volt 190; (6th place not captured); frag grenade 142; Bocek 132; Mozambique 85; C.A.R. 74 |
| ALGS Year 4 Championship (Sapporo, 2025-02-01; Sportskeeda, 3rd-party) | Mastiff kills in first three days | 637 kills; described as the most used shotgun. An independent check found neither the 637 figure nor a claim that it was nerfed shortly before the event |

These counts describe one competitive event each; they say nothing about public-match popularity and cannot be linked to the balance changes in 5.3.

## 5.11 Summary of conclusions and gaps

| Question | What the data supports | What it does not |
|---|---|---|
| How many weapons, and when did they arrive? | 37 rows; 20 in S00 (9 recall-unverified); standalone arrivals S02 to S16; variants after that | An independently verified launch roster; current pool membership |
| How often were weapons rebalanced? | 259 source-backed rows (103 nerf, 57 buff); S31 holds 53 | True change volume; per-patch counts (rows are duplicated across outlets); pre-S12 history |
| What is S31 theoretical lethality? | 19 weapons computable, 3 fully source-backed (HAVOC, L-STAR, Longbow); several inputs carried forward (Kraber 14 seasons) | Practical effectiveness; any ranking of strength |
| Has TTK risen or fallen over time? | Dated systemic changes at S06, S20, S24, S28 and S31, with a TTK direction stated only for S06, S24 and S28; an inferred net pattern | A measured series, magnitudes, or any effect on play |
| Armor, healing, equipment history? | Official or corroborated rows for S04, S06, S20, S24, S29, S30 | Item values by season, S27 and S31 armor changes, most attachments |
| Weapon popularity? | Two ALGS kill snapshots | Any tracker, public-lobby or win-rate figure |
