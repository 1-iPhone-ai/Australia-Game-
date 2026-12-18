# 2. Season-by-Season History (S00-S31) and the Most Transformative Updates

## 2.1 Scope, conventions and how to read the profiles

This chapter profiles every season in the database, S00 to S31, and then ranks seasons and individual updates by *documented structural change*. It is built from the `seasons` table (32 rows; the season rows themselves are 26 official, 5 corroborated and 1 3rd-party), cross-checked against the patch registry, legend and weapon change rows, gameplay, equipment, ranked, map, mode and technical rows, the independent-verification notes, and corrections C080-C082.

Conventions that matter when reading the profiles:

- **S00 is a project label, not an EA season.** It covers the launch period (2019-02-04 to the day before Season 1). EA's own URL slugs call launch-era updates "preseason" updates.
- **Season boundaries differ by about a day between sources.** The calendar below uses the consolidated rule: a season ends the day before the next one starts, and duration is the number of days between starts. EA's help page and the wiki disagree by about a day at several boundaries (flagged in the profiles); the wiki end date for S27 is six days earlier than EA's. The S01 end date is an inference: EA's help page and one outlet give 18 June 2019 (others give 17 June or 4 June), the independent check found the end was never officially announced, and S02 began on 2019-07-02, so 2019-07-01 follows from the consolidation rule.
- **Labels.** A season's label (official / corroborated / 3rd-party) describes the *season row* (identity and dates). Headline items inherit that label only where stated; where a specific row backs a fact, its own label is given. Key facts link to the row's source.
- **"New content"** is derived from the Legends, weapons and maps tables (`release_season_id`) and covers Battle Royale maps only; Arenas and Control maps are not listed as new maps.
- **No popularity claims.** The database holds no source-backed pick-rate, win-rate or ALGS series by season for S00-S31 in the form needed to describe a "meta" statistically, and the analysis found zero eligible pre/post pairs, so nothing here says a balance change caused a popularity change. "Meta" lines report what outlets or developers said, labelled as opinion where applicable.
- **Documentation depth is not change volume.** Counts of patches or balance rows measure what the research run retrieved (see 2.4).

## 2.2 Calendar at a glance

![Complete timeline: every season bar (S00 to S31), Legend release dates and event start dates from the canonical datasets.](../figures/F01_timeline.png)

![Season durations: days from season start to the day before the next season starts (S00 and the running season excluded).](../figures/F16_season_duration.png)

| Season | Name | Start | End | Days | Season-row label | New Legends | New weapons | New BR maps | Flag |
|---|---|---|---|---:|---|---|---|---|---|
| S00 | Launch period (pre-season) | 2019-02-04 | 2019-03-18 | 43 | corroborated | 8 launch Legends | 20 catalogued (see S00) | Kings Canyon | yes |
| S01 | Wild Frontier | 2019-03-19 | 2019-07-01 | 105 | official | Octane | - | - | yes |
| S02 | Battle Charge | 2019-07-02 | 2019-09-30 | 91 | official | Wattson | L-STAR EMG | - | yes |
| S03 | Meltdown | 2019-10-01 | 2020-02-03 | 126 | official | Crypto | Charge Rifle | World's Edge | yes |
| S04 | Assimilation | 2020-02-04 | 2020-05-11 | 98 | official | Revenant | Sentinel | - | no |
| S05 | Fortune's Favor | 2020-05-12 | 2020-08-17 | 98 | official | Loba | - | - | no |
| S06 | Boosted | 2020-08-18 | 2020-11-03 | 78 | official | Rampart | Sheila (Rampart mounted LMG), Volt SMG | - | no |
| S07 | Ascension | 2020-11-04 | 2021-02-01 | 90 | official | Horizon | - | Olympus | yes |
| S08 | Mayhem | 2021-02-02 | 2021-05-03 | 91 | official | Fuse | 30-30 Repeater | - | no |
| S09 | Legacy | 2021-05-04 | 2021-08-02 | 91 | official | Valkyrie | Bocek Compound Bow | - | yes |
| S10 | Emergence | 2021-08-03 | 2021-11-01 | 91 | official | Seer | Rampage LMG | - | no |
| S11 | Escape | 2021-11-02 | 2022-02-07 | 98 | official | Ash | C.A.R. SMG | Storm Point | yes |
| S12 | Defiance | 2022-02-08 | 2022-05-09 | 91 | official | Mad Maggie | - | - | no |
| S13 | Saviors | 2022-05-10 | 2022-08-08 | 91 | corroborated | Newcastle | - | - | yes |
| S14 | Hunted | 2022-08-09 | 2022-10-31 | 84 | corroborated | Vantage | Throwing Knife (Gun Run LTM only) | - | yes |
| S15 | Eclipse | 2022-11-01 | 2023-02-13 | 105 | official | Catalyst | - | Broken Moon | yes |
| S16 | Revelry | 2023-02-14 | 2023-05-08 | 84 | corroborated | - | Nemesis Burst AR | - | yes |
| S17 | Arsenal | 2023-05-09 | 2023-08-07 | 91 | corroborated | Ballistic | - | - | no |
| S18 | Resurrection | 2023-08-08 | 2023-10-30 | 84 | official | - | - | - | no |
| S19 | Ignite | 2023-10-31 | 2024-02-12 | 105 | official | Conduit | - | - | no |
| S20 | Breakout | 2024-02-13 | 2024-05-06 | 84 | official | - | - | - | yes |
| S21 | Upheaval | 2024-05-07 | 2024-08-05 | 91 | official | Alter | - | - | no |
| S22 | Shockwave | 2024-08-06 | 2024-11-04 | 91 | official | - | Akimbo Mozambique, Akimbo P2020 | E-District | yes |
| S23 | From the Rift | 2024-11-05 | 2025-02-10 | 98 | official | - | EPG-1 | - | no |
| S24 | Takeover | 2025-02-11 | 2025-05-05 | 84 | 3rd-party | - | - | - | yes |
| S25 | Prodigy | 2025-05-06 | 2025-08-04 | 91 | official | Sparrow | - | - | no |
| S26 | Showdown | 2025-08-05 | 2025-11-03 | 91 | official | - | RE-45 Burst (Elite Weapon) | - | yes |
| S27 | Amped | 2025-11-04 | 2026-02-09 | 98 | official | - | - | - | no |
| S28 | Breach | 2026-02-10 | 2026-05-04 | 84 | official | - | Hemlok Breach AR (Elite Weapon) | - | yes |
| S29 | Overclocked | 2026-05-05 | 2026-08-03 | 91 | official | Axle | - | - | yes |
| S30 | Marked | 2026-08-04 | 2026-11-02 | 91 | official | - | - | - | no |
| S31 | Cipher | 2026-11-03 | ongoing | - | official | - | Akimbo Wingman | - | not assessed |

"Flag" is the database's `transformative_flag`, a research judgement (see 2.5), not a published classification. Across the 30 completed seasons S01-S30, duration averages 92.9 days (median 91; range 78 days for S06 to 126 days for S03; bootstrap 95% CI of the mean 89.8-96.3). The first half (S01-S15) averages 95.2 days and the second half (S16-S30) 90.5; a two-sided Mann-Whitney test gives p = 0.21, so the difference is descriptive only. S31 began 2026-11-03 and had run 45 days at the 2026-12-18 as-of date (CALCULATED); its end is not retrieved.

## 2.3 Season profiles

### 2.3.1 S00-S03: launch to the first map swap

**S00 - Launch period (pre-season)** | 2019-02-04 to 2019-03-18 (43 d; end CALCULATED) | season row (corroborated) [Game Informer](https://gameinformer.com/2019/02/04/respawn-reveals-and-releases-apex-legends-a-battle-royale-game-set-in-titanfalls)
- *New:* eight launch Legends (Bangalore, Bloodhound, Caustic, Gibraltar, Lifeline, Mirage, Pathfinder, Wraith); Kings Canyon (3rd-party); 20 catalogued weapons, of which only 11 carry a source-backed label (10 3rd-party, plus Havoc, corroborated, added 2019-02-20) and 9 are RECALL_UNVERIFIED (Triple Take, G7 Scout, Kraber, Wingman, P2020, RE-45, Mozambique, EVA-8, Mastiff).
- *Key changes:* Respawn reported more than 25 million players in the first week and "well over" 2 million concurrent players across platforms (both corroborated; [Engadget](https://www.engadget.com/2019-02-11-apex-legends-25-million-players.html)); 50 million reported by 2019-03-04 (corroborated, counts anyone who launched the game at least once). First live balance update 2019-03-06 (official; [notes](https://ea.com/games/apex-legends/news/live-balance-update-march-2019)): Wingman rate of fire 3.1 to 2.6 rps and Skullpiercer multiplier 2.5 to 2.25, Peacekeeper rechamber and floor availability reduced, Caustic tactical cooldown 30 to 25 s.
- *Meta and gaps:* the only meta evidence is one pro's tier list rating Wingman, Mastiff and Kraber S-tier (3rd-party opinion); no pick or win data. Launch armour and healing values are RECALL_UNVERIFIED. S00 has the weakest row-level sourcing of any season (see 2.4).

**S01 - Wild Frontier** | 2019-03-19 to 2019-07-01 (105 d) | official [patch notes](https://ea.com/games/apex-legends/news/preseason-update-march-wild-frontier-update)
- *New:* Octane (corroborated). No new weapon or BR map.
- *Key changes:* first Battle Pass (950 Apex Coins; patch-note coverage; the launch-patch row is DISPUTED on its version label only); hitbox adjustments for Gibraltar, Caustic and Pathfinder; the 2019-04-16 balance patch gave Gibraltar and Caustic a 10% damage-taken reduction perk (official rows) and nerfed Wingman and Spitfire (magnitudes UNAVAILABLE); first limited-time event, Legendary Hunt, 2019-06-04 to 06-18 (event row corroborated; the independent date check was UNVERIFIABLE, and the 06-18 end is the challenge-window end in an official patch row).
- *Meta and gaps:* only third-party commentary (a "stale" Pathfinder/Wraith/R-301/Wingman meta); no season-1 pick or win data. Four of the season's patch rows are DISPUTED. The database flags S01 transformative, yet its own significance note calls the changes incremental rather than structural.

**S02 - Battle Charge** | 2019-07-02 to 2019-09-30 (91 d) | official [patch notes](https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends-season-2-patch-notes---722019/9458102)
- *New:* Wattson; L-STAR EMG (both official).
- *Key changes:* Ranked Leagues Series 1 launched 2019-07-02 (official; Bronze to Apex Predator with RP entry costs; kill/placement scoring UNAVAILABLE); large Kings Canyon changes (official map row); Iron Crown (2019-08-13 to 08-27) and Voidwalker events.
- *Meta and gaps:* no retrievable pick, win or ALGS data. Start date independently confirmed. A claim that server tick rate rose in this season was searched and is unsupported (UNAVAILABLE row).

**S03 - Meltdown** | 2019-10-01 to 2020-02-03 (126 d, the longest) | official [patch notes](https://forums.ea.com/blog/apex-legends-game-info-hub-en/season-3-meltdown-patch-notes/9458756)
- *New:* Crypto, Charge Rifle, World's Edge (all official).
- *Key changes:* World's Edge became the only playable BR map at launch and Kings Canyon left the playlists (official map row); Charge Rifle nerfed twice in weeks (17 Oct corroborated; 25 Oct DISPUTED); Ranked Series 2 counted assists toward kills with a combined cap of 5 and a placement multiplier (official; [EA](https://www.ea.com/en-au/games/apex-legends/news/ranked-league-series-2)); Duos LTM from 2019-11-05.
- *Meta and gaps:* commentary called the Charge Rifle overpowered (3rd-party); no rate data. No independent check was run on this row. The Holo-Day Bash event row is RECALL_UNVERIFIED.

### 2.3.2 S04-S08: Evo, crafting and the first map reshuffles

**S04 - Assimilation** | 2020-02-04 to 2020-05-11 (98 d) | official [patch notes](https://forums.ea.com/blog/apex-legends-game-info-hub-en/season-4-assimilation-patch-notes/9460998)
- *New:* Revenant; Sentinel (both official).
- *Key changes:* World's Edge reworked with the Planet Harvester at its centre (official); Evo Shield appeared as a limited item in March 2020 (the System Override event began 2020-03-03; the corroborated row's date is month-level only) and was then kept in the main modes (corroborated; [Dexerto](https://dexerto.com/apex-legends/evo-shields-made-permanent-in-apex-legends-following-system-override-event-1342389)); base inventory 8 to 10 slots on 2020-03-03 (official); Kings Canyon returned to permanent rotation from 2020-04-07 (official); the official launch-patch and Old Ways patch rows list Ranked Series 3 with two splits and a Master tier, and Duos made permanent (the S04 ranked-rules rows are UNAVAILABLE).
- *Meta and gaps:* PC Gamer judged Revenant's kit insufficient to displace the Wraith/Pathfinder meta, followed by Revenant buffs on 2020-04-07 (3rd-party). Evo damage thresholds are DISPUTED (0/100/300/500 vs 50/125/250/500). Not independently checked. The database flag is "no", although the season's significance note calls it the most system-heavy of its comparison group.

**S05 - Fortune's Favor** | 2020-05-12 to 2020-08-17 (98 d) | official [patch notes](https://forums.ea.com/blog/apex-legends-game-info-hub-en/season-5-patch-notes/9461374)
- *New:* Loba (official).
- *Key changes:* first season-long Quest, "The Broken Ghost" (headline); Mobile Respawn Beacon first seen in a limited-time event, later in all modes (corroborated; the equipment row is DISPUTED over whether that event was Lost Treasures, 2020-06-23 to 07-07, or its Armed & Dangerous Evolved LTM); Pathfinder tactical cooldown 15 to 35 s (3rd-party; sourcing DISPUTED); hit-registration hotfixes 2020-05-14 and 05-20.
- *Meta and gaps:* only opinion rankings (outlets expected Loba to displace Pathfinder). Ranked rules for S05-S09 are UNAVAILABLE (S10 has no ranked-rules row; S11 has one 3rd-party row). Two legend-change rows and no weapon-change rows were retrieved.

**S06 - Boosted** | 2020-08-18 to 2020-11-03 (78 d, the shortest) | official [patch notes](https://www.ea.com/games/apex-legends/news/season-6-patch-notes)
- *New:* Rampart; Sheila (Rampart's mounted weapon) and Volt SMG (corroborated).
- *Key changes:* all body armor became Evo Armor; an initial 25 HP cut per tier was reported reverted about a month into the season while the all-Evo structure stayed (official row, from a search summary of EA's statement that armor health would revert; the patch-registry revert row is DISPUTED and undated; [EA](https://ea.com/games/apex-legends/news/season-6-armor-changes)); crafting and Replicators introduced (official); Pathfinder's tactical cooldown became distance-based, 10-35 s (official); cross-play entered beta with the October 2020 Aftermarket event (official).
- *Meta and gaps:* no tier list retrieved. The only candidate meta signal is that Devotion damage was cut in the 20 Aug hotfix, two days after launch (official patch row; no developer rationale was retrieved, so reading it as meta pressure is an INFERENCE).

**S07 - Ascension** | 2020-11-04 to 2021-02-01 (90 d) | official [patch notes](https://ea.com/games/apex-legends/news/ascension-patch-notes)
- *New:* Horizon (row DISPUTED only over her original class label); Olympus (corroborated).
- *Key changes:* Olympus added and Kings Canyon vaulted from the BR rotation (official map row); the Trident, the first drivable vehicle, on Olympus only (headline); Replicator weapon crafting removed in favour of shield batteries and Evo upgrade thresholds raised (official launch-patch row); the weekly-challenge format reverted on 2020-11-18 (corroborated).
- *Meta and gaps:* tier lists conflict (3rd-party opinion). No legend or weapon change rows were retrieved for this season.

**S08 - Mayhem** | 2021-02-02 to 2021-05-03 (91 d) | official [patch notes](https://ea.com/games/apex-legends/news/season-8-patch-notes)
- *New:* Fuse; 30-30 Repeater (weapon row DISPUTED over ammo type; the release season is not disputed).
- *Key changes:* Kings Canyon overhauled (official map row); the Chaos Theory event (from 2021-03-09) added a no-fill queue option (corroborated patch row); Wraith hitbox enlarged (corroborated); Caustic ultimate cooldown 150 to 210 s (3rd-party); Nintendo Switch version launched in March 2021 (3rd-party).
- *Meta and gaps:* tier lists disagree; the developer rationale for the Wraith change (reduce her win rate) is reported without a number. Ranked rules UNAVAILABLE.

### 2.3.3 S09-S15: Arenas, Storm Point and Broken Moon

**S09 - Legacy** | 2021-05-04 to 2021-08-02 (91 d) | official [patch notes](https://www.ea.com/games/apex-legends/news/legacy-update-patch-notes?cid=68491&ts=1620169830356)
- *New:* Valkyrie (row DISPUTED over class labels); Bocek Compound Bow (corroborated).
- *Key changes:* Arenas, a permanent 3v3 mode, from 2021-05-04 (corroborated; [source](https://charlieintel.com/will-arenas-return-to-apex-legends/228801)); eight Legends rebalanced including Lifeline's biggest rework; Low Profile removed from Wraith (3rd-party); Olympus updated.
- *Meta and gaps:* coverage describes a close-range-leaning loot pool; one ALGS legend-pick snapshot was retrieved but its tournament, date and sample are unidentified, so it is not used. Several patch rows are DISPUTED.

**S10 - Emergence** | 2021-08-03 to 2021-11-01 (91 d) | official [patch notes](https://www.ea.com/games/apex-legends/news/emergence-patch-notes?isLocalized=true)
- *New:* Seer (corroborated); Rampage LMG (official).
- *Key changes:* "Talos Reborn" World's Edge update (official map row); limited tuning (Horizon buffs, Caustic gas buff, Revenant nerfs). The season headline credits Ranked Arenas to S10, but the mode registry (after correction C022) dates it to 2021-05-04, S09 (3rd-party); this conflict is unresolved.
- *Meta and gaps:* only one patch documented; midseason and event patches not retrieved. The database judges it incremental (INFERENCE).

**S11 - Escape** | 2021-11-02 to 2022-02-07 (98 d) | official [patch notes](https://www.ea.com/able/news/escape-patch-notes)
- *New:* Ash; C.A.R. SMG (3rd-party); Storm Point (corroborated).
- *Key changes:* Storm Point added, with the rotation reportedly reduced to two maps (single source); Ranked BR overhaul in which kill RP accounts for the rank gap between killer and victim and kill points are uncapped (corroborated; [Upcomer](https://upcomer.com/heres-how-escape-is-changing-apex-legends-ranked/); the "uncapped" wording conflicts with the S12 row that cuts the per-match kill cap from 175 to 125 and with a 3rd-party forum row citing a 175 RP cap in Escape, unresolved); Wattson buffed and L-STAR nerfed.
- *Meta and gaps:* no rate data. Only two patches and no legend or weapon change rows were retrieved; the independent check confirmed the launch date only.

**S12 - Defiance** | 2022-02-08 to 2022-05-09 (91 d) | official [patch notes](https://www.ea.com/able/news/defiance-patch-notes)
- *New:* Mad Maggie (corroborated).
- *Key changes:* Control, a 9v9 limited-time mode, introduced (official; [EA](https://forums.ea.com/blog/apex-legends-game-info-hub-en/new-ltm-control/9464598)); Crypto drone rework and a Caustic trap nerf (corroborated); ranked kill/assist RP cap 175 to 125 (corroborated); Volt damage per bullet 15 to 17 (3rd-party; baseline uncertain); native PS5 and Xbox Series versions on 2022-03-29 (corroborated).
- *Meta and gaps:* described as a roster-light balance patch; no rates. The independent check was UNVERIFIABLE (searches returned nothing on Defiance); midseason patches were not retrieved.

**S13 - Saviors** | 2022-05-10 to 2022-08-08 (91 d) | corroborated [patch notes](https://www.ea.com/games/apex-legends/news/saviors-patch-notes)
- *New:* Newcastle (official).
- *Key changes:* Fortified headshot-damage reduction removed (corroborated); a 21-row weapon pass including Kraber headshot multiplier 3.0 to 2.0 and body damage 145 to 140 (corroborated, but the independent verifier could not find those figures); ranked points reworked and the kill-point cap removed (official; [EA](https://www.ea.com/games/apex-legends/news/saviors-ranked-update)); Apex Legends Mobile launched 2022-05-17 (corroborated).
- *Meta and gaps:* launch tier lists are opinion; pick-rate articles exist but their figures were not retrieved. An alternative 11 May start remains unresolved; the 13.1 midseason row is announced-stage and 3rd-party.

**S14 - Hunted** | 2022-08-09 to 2022-10-31 (84 d) | corroborated [patch notes](https://www.ea.com/games/apex-legends/news/hunted-patch-notes)
- *New:* Vantage (official); Throwing Knife (Gun Run LTM only, 2022-09-20, corroborated).
- *Key changes:* Kings Canyon reforged (headline; independently confirmed); gold knockdown shield no longer grants self-revive (row DISPUTED over the replacement mechanic; removal independently confirmed); Valkyrie VTOL acceleration -8% and fuel use +33% (corroborated); level cap raised.
- *Meta and gaps:* outlets framed Valkyrie down and Newcastle up; no rates. One patch documented. An earlier row dating cross-play to this season is contradicted by an official row placing the cross-play beta in S06.

**S15 - Eclipse** | 2022-11-01 to 2023-02-13 (105 d) | official [patch notes](https://www.ea.com/ea-originals/news/eclipse-patch-notes)
- *New:* Catalyst and Broken Moon (both corroborated; the independent check confirmed Catalyst but did not see Broken Moon, and one conflicting date reading is unresolved).
- *Key changes:* Broken Moon added as a BR map; ranked entry level 10 to 20 (headline; official launch-patch row); RE-45 damage raised (official launch-patch row; the 12 to 14 values come from an earlier 3rd-party row that was not re-verified); Hammerpoint Rounds removed from floor loot (equipment row DISPUTED); press recorded no balance changes to existing Legends (corroborated); Apex Legends Mobile shutdown announced 2023-01-31 (corroborated).
- *Meta and gaps:* pick-rate headlines for this season (single articles) are not used. One patch documented; the end date (02-13 vs 02-14) is a convention difference.

### 2.3.4 S16-S21: classes, Weapon Mastery and Legend Upgrades

**S16 - Revelry** | 2023-02-14 to 2023-05-08 (84 d) | corroborated [patch notes](https://www.ea.com/able/news/revelry-patch-notes)
- *New:* Nemesis Burst AR (corroborated); no new Legend per retrieved sources.
- *Key changes:* the five-class system (Assault, Skirmisher, Recon, Controller, Support) replaced Offensive/Defensive/Support/Recon, with class perks (corroborated; [esports.gg](https://esports.gg/news/apex-legends/apex-legends-season-16-unveils-class-rework-no-new-legend-added/)); Arenas retired 2023-02-14 (corroborated; sources differ on whether it ended with S15 or at the S16 launch) and the Mixtape playlist (3rd-party) with Team Deathmatch (corroborated) added; seven Legends rebalanced; R-301 14 to 13 (corroborated), R-99 11 to 12 (3rd-party); Apex Legends Mobile service ended 2023-05-01 (corroborated).
- *Meta and gaps:* one outlet's one-week pick analysis said Pathfinder led (figures not retained). 29 legend-change rows were retrieved, the most of any season (S31 has 28), which reflects documentation density only. Season label raised to corroborated by independent verification.

**S17 - Arsenal** | 2023-05-09 to 2023-08-07 (91 d) | corroborated [patch notes](https://www.ea.com/ea-play/news/arsenal-patch-notes)
- *New:* Ballistic (official); Weapon Mastery system (independently confirmed).
- *Key changes:* ranked overhaul, with LP replacing RP and a season-long ladder (3rd-party); Mirage moved from Skirmisher to Support (corroborated); L-STAR and Triple Take buffed and Charge Rifle nerfed, magnitudes not retrieved (corroborated); midseason 2023-06-20 cut Seer's passive range 75 to 50 m (corroborated and independently confirmed patch row; the Seer legend-change row is 3rd-party).
- *Meta and gaps:* GameSpot and SI headlines were reported to say support picks rose under the new ranked rules (outlet claim; no figures). No events retrieved. Many change rows carry "values not retrieved".

**S18 - Resurrection** | 2023-08-08 to 2023-10-30 (84 d) | official [patch notes](https://www.ea.com/news/resurrection-patch-notes)
- *New:* none (no new Legend, weapon or BR map).
- *Key changes:* Revenant reworked from Assault to Skirmisher and free to all that season (corroborated); Charge Rifle reworked to a projectile weapon (corroborated; independently confirmed); ring 2 damage per tick 3 to 4 (official; independently confirmed) and ring 4 20 to 15 (official), ring 1 about 20% larger (headline and official patch row; not independently verified); White-to-Blue Evo requirement 150 to 200 (independently confirmed); SMG ADS strafe 0.85 to 0.75 and headshot multiplier 1.25 (3rd-party rows; the 1.25 value could not be confirmed by the independent check); cross-progression announced 2023-10-26 (official).
- *Meta and gaps:* patch-note-driven only; usage UNAVAILABLE. The ring 1 size, armor spawn-rate and SMG numbers were not independently verified.

**S19 - Ignite** | 2023-10-31 to 2024-02-12 (105 d) | official [patch notes](https://www.ea.com/news/ignite-patch-notes)
- *New:* Conduit (official).
- *Key changes:* Ranked Promotional Trials introduced (corroborated) and removed again in S20; Storm Point "Energized" rework affecting about 40% of the map (corroborated); Wingman moved from the floor to the Care Package (official row) and Hemlok damage went 22 to 21 (3rd-party); Catalyst Piercing Spikes nerfed; midseason patch on 2024-01-09 (official; date corrected by C001).
- *Meta and gaps:* no usage data. The C.A.R. damage figure is DISPUTED.

**S20 - Breakout** | 2024-02-13 to 2024-05-06 (84 d) | official [patch notes](https://www.ea.com/en/games/apex-legends/apex-legends/news/breakout-patch-notes)
- *New:* none (no new Legend, weapon or BR map).
- *Key changes:* Legend Upgrades: Evo shields removed from floor loot and replaced by Legend Armor levelled with Evo points (corroborated; [GameSpot](https://www.gamespot.com/articles/apex-legends-season-20-removes-evo-shields-adds-legend-upgrades-ranked-changes-and-120-fps-for-console/1100-6520837/)); ranked overhaul with RP replacing LP and Promotional Trials removed (corroborated); 120 fps on PS5 and Xbox Series (3rd-party); nerfs to the 30-30, Conduit and Horizon. A mid-March 2024 ALGS hacking incident, in which cheats were activated on pro players' clients, is recorded (corroborated; exact day not retrieved and root cause DISPUTED).
- *Meta and gaps:* the season-row independent check was UNVERIFIABLE (indirect only), although the launch-patch row was independently confirmed. Dominant Legends and weapons UNAVAILABLE.

**S21 - Upheaval** | 2024-05-07 to 2024-08-05 (91 d) | official [patch notes](https://www.ea.com/games/apex-legends/news/upheaval-patch-notes)
- *New:* Alter (official).
- *Key changes:* Wingman returned to the floor with damage 50 to 45 (3rd-party; the independent check of the loot-pool row was only partial because the direction of the move was ambiguous, and the damage row was not checked); 1x Digital Threat removed from the loot pool (official); Solos returned as a limited playlist; Catalyst Spikes cooldown 25 to 20 s (3rd-party); midseason 2024-06-25 (3rd-party).
- *Meta and gaps:* patch-note summaries only. A later PCGamesN piece calls Alter "struggling" (3rd-party).

### 2.3.5 S22-S31: perks, armour, respawns and ranked bans

**S22 - Shockwave** | 2024-08-06 to 2024-11-04 (91 d) | official [patch notes](https://www.ea.com/games/apex-legends/news/shockwave-patch-notes)
- *New:* E-District (corroborated); Akimbo Mozambique and Akimbo P2020 (corroborated).
- *Key changes:* aim flinch removed from all weapons and most abilities, and aim assist cut by 18% for console players in PC lobbies and 22% for console performance mode (official; [EA](https://www.ea.com/en-gb/games/apex-legends/news/shockwave-patch-notes)); class perks extended to Controller (+25 shield in zone) and Recon (threat vision) (3rd-party); each season split into two battle-pass halves (corroborated); 22.1 on 2024-09-17 (official) with the Knockout LTM (3rd-party) and Space Hunt event (official); Linux blocked 2024-10-31 for anti-cheat reasons (corroborated).
- *Meta and gaps:* the end date is disputed (EA help 11-04, wiki 11-05). Aim-assist figures vary by source (one reports 0.4 to 0.3). The season-row independent check could not find the aim-flinch, shield or E-District items, but separate rows for aim flinch (EA notes) and E-District were independently confirmed; the +25 shield row is 3rd-party and unchecked.

**S23 - From the Rift** | 2024-11-05 to 2025-02-10 (98 d) | official (weak: the recorded source is a forum post) [patch notes](https://forums.ea.com/discussions/apex-legends-general-discussion-en/season-23-from-the-rift-updates--patch-notes/5737011)
- *New:* EPG-1 (corroborated).
- *Key changes:* Lifeline rework and Support class perks (official launch-patch row, whose recorded source is a forum post; the specific legend rows are 3rd-party); Launch Royale, an LTM using the 2019 ruleset (3rd-party mode row); Gibraltar Dome cooldown 30 to 17 s (3rd-party legend row; the launch-patch row's independent check cites Dotesports); midseason about 2025-01-07 buffed Mirage, Loba and Alter (patch row DISPUTED; the independent check found an EA event listing dated 2025-01-06).
- *Meta and gaps:* the Support class was the evident beneficiary of the launch patch (INFERENCE from patch notes). The season-row independent check covered only the start and end dates, not the content claims.

**S24 - Takeover** | 2025-02-11 to 2025-05-05 (84 d) | 3rd-party (the only season row at this level) [patch notes](https://www.ea.com/games/apex-legends/news/takeover-patch-notes)
- *New:* none (no new Legend, weapon or BR map).
- *Key changes:* Evo armor capped at Level 3 (100 shields), with red (125) only via a Mythic Armor Upgrade Helmet; helmet headshot-damage reduction removed; most weapons' damage increased; Arsenals added at POIs (all official); Ash rework (corroborated).
- *Meta and gaps:* esports.gg reported Ash's pick rate rising from about 4.5% to 26.2% (tracker, population and window not stated; not entered as a pick-rate row, so do not compare it with other figures). Its co-timing with the rework is not evidence of cause. Community backlash over time-to-kill is recorded (3rd-party). The flag was corrected to "yes" (C080).

**S25 - Prodigy** | 2025-05-06 to 2025-08-04 (91 d) | official [patch notes](https://www.ea.com/games/apex-legends/apex-legends/news/prodigy-patch-notes)
- *New:* Sparrow (official).
- *Key changes:* Arenas returned as an LTM, 2025-05-06 to 05-19 (3rd-party); Bocek rework (damage rows DISPUTED); Havoc moved from Care Package to floor (corroborated); Arsenal ammo per pickup went from one block to two (official); ranked matchmaking now uses skill values (headline); midseason 2025-06-24 Wattson buff (3rd-party).
- *Meta and gaps:* dates conflict (EA May 6 to Aug 4; wiki May 6/7 to Aug 5) and the launch patch row is DISPUTED. The season-row independent check did not cover the headline changes or the Arenas LTM; the Sparrow legend row was independently confirmed separately.

**S26 - Showdown** | 2025-08-05 to 2025-11-03 (91 d) | official [patch notes](https://www.ea.com/en/games/apex-legends/apex-legends/news/showdown-patch-notes)
- *New:* RE-45 Burst (Elite Weapon) (corroborated).
- *Key changes:* Wildcard added as a permanent mode (official; [EA](https://www.ea.com/en/games/apex-legends/apex-legends/news/game-update-wildcard); the independent note says sources disagree on permanence); ranked drop ship removed in favour of Drop Zones (corroborated; [esports.gg](https://esports.gg/news/apex-legends/apex-ranked-changes-season-26/)); midseason 2025-09-16 (corroborated) raised Ash's dash cooldown 8 to 12 s (3rd-party); a Switch 2 version launched in August 2025 (3rd-party).
- *Meta and gaps:* esports.gg reported Ash in about 20% of matches vs 10.8% for the next Legend (tracker unspecified; not comparable). One outlet's name "Rivalry" is rejected in favour of EA's "Showdown". Source-backed share of season-tagged rows is among the lowest (48%).

**S27 - Amped** | 2025-11-04 to 2026-02-09 (98 d) | official [patch notes](https://www.ea.com/games/apex-legends/apex-legends/news/amped-patch-notes)
- *New:* none (no new Legend, weapon or BR map).
- *Key changes:* Olympus rebuilt with four new POIs per EA (official; [EA](https://www.ea.com/games/apex-legends/news/amped-game-updates)); legend work focused on Valkyrie, Rampart and Horizon (official); midseason 27.1 on 2026-01-06 (official) lifted R-301 body damage 14 to 15 and Flatline 19 to 20 (corroborated); Merry Mayhem and Winter Wipeout events (official). The Designer's Notes define pick rate as selections divided by availability, so developer "pick rate" is a selection rate conditional on availability and should not be assumed comparable with third-party tracker figures (official; [notes](https://www.ea.com/games/apex-legends/apex-legends/news/27-1-designers-notes)).
- *Meta and gaps:* armor, healing and time-to-kill changes UNAVAILABLE. Dates conflict (EA Nov 4 to Feb 9; wiki Nov 5 to Feb 3).

**S28 - Breach** | 2026-02-10 to 2026-05-04 (84 d) | official [patch notes](https://www.ea.com/games/apex-legends/apex-legends/news/breach-patch-notes)
- *New:* Hemlok Breach AR (Elite Weapon) (official for its existence only; whether it arrived at launch or at the 28.1 midseason is unclear, the midseason notes are dated 2026-03-23 as an announcement while the Aftershock event began 2026-03-31, and the midseason date was not independently verified).
- *Key changes:* Hardlight Mesh destructible windows (headline); Fuse ultimate rework with new upgrades (official); Bloodhound and Catalyst buffs; ranked Drop Zone removed and the Dropship returned (independently confirmed); knockdown shields now scale with Legend Level (3rd-party); developers acknowledged time-to-kill drifting upward (3rd-party); Aftershock event 2026-03-31 to 04-21 (official).
- *Meta and gaps:* a search summary of EA's S29 notes says Catalyst's pick rate rose only slightly after the S28 buffs, which the database reads as the buff not holding (INFERENCE from a search summary, not a stated developer conclusion). End date conflicts (May 4 vs May 5; one summary read "April 4", judged a transcription error).

**S29 - Overclocked** | 2026-05-05 to 2026-08-03 (91 d) | official [patch notes](https://www.ea.com/en/games/apex-legends/apex-legends/news/overclocked-patch-notes)
- *New:* Axle (official).
- *Key changes:* Deathbox Respawns and Chained Healing (official); Tridents and rotational Ziprails removed (official launch-patch summary) and the light-ammo stack cut 72 to 60 (3rd-party); midseason 29.1 (notes dated 2026-06-22, live 2026-06-23; official) buffed Ballistic, Pathfinder and Seer and nerfed Axle, Conduit, Mad Maggie and Valkyrie; a Diamond+ solo-queue ranked test ran 2026-06-30 to about 07-13, alongside a premade-restriction test (corroborated); an aim-assist-exploit anti-cheat update on 2026-07-09 (official).
- *Meta and gaps:* the designers' notes (as summarised) say Conduit spiked to the top of pick rates and Ballistic sat near the bottom; no ALGS data. The independent check noted patch notes dated 2026-05-04. Flag set to "yes" with medium-low confidence (C081).

**S30 - Marked** | 2026-08-04 to 2026-11-02 (91 d; end INFERENCE) | official [patch notes](https://www.ea.com/games/apex-legends/apex-legends/news/marked-patch-notes)
- *New:* none (no new Legend, weapon or BR map).
- *Key changes:* Bloodhound full rework (headline; corroborated launch-patch row); Corrupted Attachments added, gold-tier attachments removed except 4x-10x, and gold backpacks removed (official; [EA](https://www.ea.com/games/apex-legends/news/marked-patch-notes)); World's Edge changes with three new POIs (map row DISPUTED); 30.1 on 2026-09-15 (official); EA Javelin anti-cheat from 2026-09-29 (official); Switch 1 service ended on 2026-08-04 (official).
- *Meta and gaps:* no tracker data. Axle was nerfed at launch, in 30.1 and in a 1 October hotfix; the database infers continued dominance from this (INFERENCE, untested against usage). Ranked changes were deliberately minor, with EA deferring larger ones to S31/S32. The 30.1 notes refer to "last season's big loot change" while launch coverage ties the loot overhaul to S30, so its season attribution is not fully settled. The flag is "no" at moderate confidence.

**S31 - Cipher (ongoing)** | 2026-11-03 to date (45 days at the as-of date; CALCULATED) | official [patch notes](https://www.ea.com/games/apex-legends/apex-legends/news/cipher-game-updates)
- *New:* Akimbo Wingman (official); no new Legend (Crypto reworked).
- *Key changes:* ranked requires Level 20, entry cost scales with squad tier versus the lobby median, and Legend Banning arrives for Diamond+ (official; [EA](https://www.ea.com/games/apex-legends/apex-legends/news/cipher-patch-notes)); rows describe the ban draw differently (weighted random from requests vs voting; DISPUTED) and the number of bans is DISPUTED (one third-party guide says two; the EA roadmap post reportedly does not state a count); Strongholds, a new air-drop type (official); Crypto's drone moved to a battery model (corroborated; numbers DISPUTED in one row); lighting and fog reworked on all maps (corroborated map row; official gameplay row); Akimbo Wingman moved to heavy ammo with base damage 50 to 45 (official label from a search summary; the row says it is unclear whether the damage figure applies to the akimbo or the single Wingman, and the same 50 to 45 figure appears in an S21 row). The 2026-12-09 update cut C.A.R. damage 14 to 13 and Nemesis magazines by 4 (corroborated); a 12-10 hotfix made Crypto's EMP deal 50 shield damage instead of removing a full shield (3rd-party; independent check partial); one Nemesis magazine row is DISPUTED.
- *Meta and gaps:* no pick, win or ALGS figures (UNAVAILABLE); the nerfs are tied to usage only in coverage of the designers' notes (3rd-party; no usage figures retrieved). S31 has the highest documentation density (96 rows: 10 patches, 28 legend and 58 weapon changes), a figure that reflects retrieval depth; 849 season-tagged rows are only 47% source-backed, with 309 UNAVAILABLE markers. A midseason update announced for 2027-01-05 is future-dated and excluded, as is a map row tagged S32 (Kings Canyon Evolved).

## 2.4 Documentation depth by season

These counts show what the research run retrieved, not how much changed. A season with few rows is not a quiet season.

| Season | Patches documented | Legend change rows | Weapon change rows | Season-tagged rows (all datasets) | Source-backed share | RECALL_UNVERIFIED rows | UNAVAILABLE markers |
|---|---:|---:|---:|---:|---:|---:|---:|
| S00 | 9 | 1 | 7 | 121 | 35% | 70 | 7 |
| S01 | 8 | 2 | 0 | 31 | 55% | 5 | 4 |
| S02 | 6 | 0 | 1 | 31 | 68% | 3 | 5 |
| S03 | 11 | 0 | 2 | 45 | 64% | 12 | 3 |
| S04 | 6 | 0 | 3 | 41 | 71% | 0 | 7 |
| S05 | 9 | 2 | 0 | 29 | 62% | 1 | 5 |
| S06 | 5 | 5 | 3 | 45 | 76% | 0 | 6 |
| S07 | 7 | 0 | 0 | 24 | 67% | 0 | 4 |
| S08 | 6 | 6 | 1 | 44 | 59% | 3 | 11 |
| S09 | 7 | 6 | 1 | 68 | 62% | 4 | 11 |
| S10 | 1 | 3 | 3 | 37 | 65% | 3 | 8 |
| S11 | 2 | 0 | 0 | 35 | 63% | 5 | 8 |
| S12 | 3 | 5 | 9 | 63 | 60% | 5 | 12 |
| S13 | 2 | 4 | 21 | 57 | 82% | 0 | 7 |
| S14 | 1 | 13 | 7 | 63 | 60% | 2 | 18 |
| S15 | 1 | 1 | 2 | 34 | 65% | 4 | 3 |
| S16 | 1 | 29 | 11 | 101 | 70% | 5 | 16 |
| S17 | 3 | 11 | 9 | 37 | 78% | 4 | 2 |
| S18 | 4 | 15 | 12 | 71 | 76% | 0 | 4 |
| S19 | 2 | 13 | 16 | 63 | 81% | 2 | 4 |
| S20 | 3 | 17 | 15 | 86 | 90% | 0 | 3 |
| S21 | 2 | 6 | 7 | 70 | 63% | 0 | 16 |
| S22 | 3 | 2 | 13 | 101 | 69% | 0 | 21 |
| S23 | 2 | 22 | 3 | 79 | 62% | 2 | 16 |
| S24 | 4 | 10 | 8 | 64 | 88% | 1 | 4 |
| S25 | 3 | 5 | 11 | 117 | 73% | 0 | 5 |
| S26 | 3 | 14 | 3 | 80 | 48% | 2 | 20 |
| S27 | 4 | 18 | 10 | 89 | 84% | 0 | 4 |
| S28 | 4 | 6 | 3 | 51 | 61% | 1 | 13 |
| S29 | 5 | 21 | 12 | 80 | 81% | 2 | 3 |
| S30 | 5 | 21 | 15 | 118 | 81% | 5 | 6 |
| S31 | 10 | 28 | 58 | 849 | 47% | 5 | 309 |

Reading the table: S00 has the weakest sourcing (121 tagged rows, 35% source-backed, 70 RECALL_UNVERIFIED rows); S20 (90%), S24 (88%) and S27 (84%) have the strongest. S10, S11, S14, S15 and S16 each have only 1-2 documented patches although they contain major content, probably because midseason and hotfix patches were not retrieved (the database does not state the cause). Ranked rules for S04-S09 are UNAVAILABLE placeholders, S10 has no ranked-rules row and S11 has a single 3rd-party row (S02 and S03 have official ranked-rules rows), so ranked comparisons across seasons are not possible from this database (ranked systems are not comparable across seasons in any case).

## 2.5 Most transformative seasons and updates (INFERENCE)

**Everything in this section is INFERENCE.** "Transformative" is not a published classification, and the data contains no retention, revenue or sentiment series from which impact could be measured. The ranking below counts documented structural changes only.

### 2.5.1 Criteria

A season scores one point for each of four domains in which a documented change qualifies:

1. **Modes:** a persistent mode or playlist is introduced or retired (ranked BR, Arenas, Mixtape/TDM, Wildcard, permanent Duos). Limited-time modes (Control, Solos, Knockout) are excluded.
2. **Maps:** a new BR map is added, or the set of maps in the permanent playlist changes.
3. **Ranked:** a restructuring of the ladder, scoring model, entry model or rules (not parameter tuning such as a small entry-cost shift).
4. **Core systems for all players:** class, upgrade, Evo/armor, crafting, respawn, loot-structure, input/aim, healing or inventory systems, or queue policy.

Excluded by design: new Legends, single-Legend reworks, weapon number changes, event content, documentation counts, pick-rate movements and reported player reaction. The "Official-backed" column counts the domains backed by at least one row labelled OFFICIAL_CONFIRMED; this includes launch-patch rows built from search summaries, so it measures label level, not whether an EA page was read in full. Because the domains are coarse, a season can change several systems inside one domain (S06, S24) and still score 1.

### 2.5.2 Season ranking by domains touched

| Rank tier | Season | Domains and documented changes | Domains | Official-backed | DB flag |
|---|---|---|---:|---:|---|
| 1 | S04 Assimilation | Modes: Duos permanent (official Old Ways patch row; the mode row is 3rd-party); Maps: Kings Canyon back in permanent rotation (official); Ranked: two splits and a Master tier (headline; official launch-patch row); Systems: inventory 8 to 10 slots (official), Evo Shield kept in main modes (corroborated) | 4 | 4 | no |
| 2 | S03 Meltdown | Maps: World's Edge sole map, Kings Canyon off playlists (official); Ranked: Series 2 scoring with assists (official) | 2 | 2 | yes |
| 2 | S31 Cipher (provisional) | Ranked: Level 20 gate, tier-relative entry cost, Legend Banning (official); Systems: Strongholds air drop (official) | 2 | 2 | not assessed |
| 2 | S22 Shockwave | Maps: E-District (corroborated map row; also in the official launch-patch row); Systems: aim flinch removed, aim assist cut (official) | 2 | 2 | yes |
| 2 | S07 Ascension | Maps: Olympus added, Kings Canyon vaulted (official); Systems: crafting removal and Evo thresholds (official launch-patch row) | 2 | 2 | yes |
| 2 | S20 Breakout | Ranked: RP back, trials removed (corroborated; also in the official patch row p-006); Systems: Legend Upgrades and Legend Armor (corroborated; also in the official patch row p-006) | 2 | 2 | yes |
| 2 | S28 Breach | Ranked: Dropship returns (independently confirmed; also in the official launch-patch row); Systems: destructible Hardlight Mesh (official launch-patch row), Legend-Level knockdown shields (3rd-party) | 2 | 2 | yes |
| 2 | S26 Showdown | Modes: Wildcard permanent (official); Ranked: Drop Zones ruleset (corroborated) | 2 | 1 | yes |
| 2 | S11 Escape | Maps: Storm Point (corroborated; also in the official launch-patch row); Ranked: kill RP rework (corroborated; the kill-cap chronology across S11-S13 is unresolved) | 2 | 1 | yes |
| 2 | S17 Arsenal | Ranked: LP season ladder (the LP ladder itself is 3rd-party; the official Arsenal ranked row rr-009 records a flat entry cost and a placement table); Systems: Weapon Mastery (independently confirmed) | 2 | 1 | no |
| 2 | S16 Revelry | Modes: Arenas retired, Mixtape/TDM (corroborated, 3rd-party; sources differ on the removal date); Systems: five-class system (corroborated) | 2 | 0 | yes |
| 3 | S02, S05, S06, S09, S10, S13, S15, S18, S19, S23, S24, S29, S30 | One domain each, each with an official-labelled row: S02 Ranked Leagues introduced; S05 Mobile Respawn Beacon (official Lost Treasures patch row mentions it); S06 all-Evo armor and crafting; S09 Arenas (official launch-patch row lists it); S10 Ranked Arenas (official launch row lists it; the season attribution conflict remains); S13 ranked points rework; S15 Broken Moon (official launch-patch row); S18 ring and Evo-threshold changes; S19 Promotional Trials (official launch-patch row p-004); S23 Support perks (official launch-patch row); S24 armor cap, helmets and damage increases; S29 Deathbox Respawns and Chained Healing; S30 Corrupted Attachments and gold-item removals | 1 | 1 | mixed |
| 3 | S08, S14, S25 | One domain each, no official-labelled row: S08 no-fill queue (corroborated patch row); S14 self-revive removal (corroborated launch patch; the replacement is DISPUTED); S25 skill-based ranked matchmaking (headline only) | 1 | 0 | mixed |
| 4 | S01, S12, S21, S27 | No qualifying domain documented (S01 Battle Pass and first event; S12 Control LTM; S21 Solos LTM; S27 Olympus rework of an existing map) | 0 | 0 | S01 yes; others no |

S00 is excluded as the baseline (creation of the game). Within a tier, order carries no meaning beyond the official-backed column. The tiers are consistent with the database's "yes" flag for S03, S16, S20 and S22, but they put S04 first by breadth, the opposite of the database's flag for that season.

### 2.5.3 Individual updates, ordered by scope and documented afterlife (INFERENCE)

Ordering key: (a) applies to every player regardless of mode, (b) number of distinct systems changed in one update, (c) what later rows show about whether the change stayed.

| Update | Season | Why it qualifies | Documented afterlife | Evidence |
|---|---|---|---|---|
| Five-class system and class perks | S16 | Replaced the four labels for all Legends and added class-wide perks | Perks extended to Controller and Recon (S22), Support (S23), Assault and, at midseason, Skirmisher (S24); the Legends table still holds all 28 Legends in the five classes | corroborated |
| Legend Upgrades, Legend Armor, ranked reset | S20 | Replaced floor-loot Evo shields and rebuilt ranked entry and RP rules | Upgrade sets still being added in S28 (Fuse) and S30 (Bloodhound); the Promotional Trials introduced in S19 were removed | corroborated / official (launch-patch row) |
| Evo shield, inventory, splits, map return | S04 | Four domains in one update | Evo became universal armor in S06 (EA: all-Evo permanent), was replaced by Legend Armor in S20, and capped at Level 3 in S24 | corroborated / official |
| All-Evo armor and crafting | S06 | Every armor tier changed; crafting added | HP cut reported reverted about a month in (exact date not retrieved); Replicator weapon crafting removed in S07 (official launch-patch row) | official |
| Ranked Leagues | S02 | First ranked ladder | Still a permanent mode; the ranked ruleset was restructured repeatedly (S03, S04, S11, S13, S17, S19, S20, S26, S28, S31) | official |
| World's Edge as sole map | S03 | First primary-map swap | Kings Canyon returned to permanent rotation 189 days later (2020-04-07) | official |
| Arenas | S09 | First permanent non-BR mode | Removed 2023-02-14 after 651 days; returned as an LTM in S25 (3rd-party); removal date: sources differ | corroborated |
| Aim flinch removal, aim assist cuts | S22 | Input/gunfight change for all weapons and abilities | Aim-assist exploit countermeasures followed in S29 (official); effects on play not measured | official |
| Armor cap, helmets, damage increase | S24 | Changed the armor ceiling and nearly all weapon damage | Time-to-kill drift later acknowledged by developers (S28, 3rd-party) | official |
| Wildcard | S26 | New permanent mode | Still listed as permanent at the as-of date (sources disagree on permanence) | official |
| Deathbox Respawns, Chained Healing | S29 | Changed the death and healing loop | Too recent for later rows | official |

Drop Zones in Ranked (S26, corroborated) were reversed to a Dropship start by S28, and Promotional Trials lasted one season; both are counter-examples to assuming a structural change persists.

### 2.5.4 The database's transformative flag

The `transformative_flag` marks 17 of the 31 assessed seasons "yes": S00, S01, S02, S03, S07, S09, S11, S13, S14, S15, S16, S20, S22, S24, S26, S28 and S29. It marks 14 "no" (S04, S05, S06, S08, S10, S12, S17, S18, S19, S21, S23, S25, S27, S30), and S31 is not assessed (correction C082). It is a research judgement recorded with a short rationale, not a published or measured classification. Three points limit its use. First, it flags a majority of seasons, which reduces its discriminating power. Second, the flag and its own reasoning have disagreed (S24, S29 and S31 were corrected by C080-C082, and S29 is "medium-low confidence"). Third, it differs from the domain count above for S01 (flag yes, no qualifying domain), S04 (flag no, four domains) and S17 (flag no, two domains). S30 is explicitly a moderate-confidence "no", and the database notes counter-considerations (Corrupted Attachments, the energy-weapon overhaul and streamlined looting touch every match).

### 2.5.5 Limits of this ranking

- Reception, retention and engagement were not measured; "transformative" here means structurally broad, not popular or beneficial.
- LTMs, event content, and single-Legend or single-weapon reworks (Lifeline S09/S23, Revenant S18, Ash S24, Bloodhound S30, Crypto S31) are outside the criteria even where outlets treated them as major.
- Only S25 matchmaking is headline-level only; S08 (queue) and S14 rest on corroborated rows, and the official-backed column shows which seasons have no official-labelled row. The official label itself often rests on search summaries of launch-patch notes.
- S31 is 45 days old and its midseason update has not shipped; its placement is provisional.
