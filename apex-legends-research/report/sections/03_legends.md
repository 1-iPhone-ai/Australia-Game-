# 3. Legend Evolution

This chapter follows the 28 playable Legends from the launch roster to Season 31 "Cipher": when each arrived, how the class system changed, which Legends had the biggest documented kit changes, what the buff/nerf counts show, and what the data holds on the Legend Upgrade (perk) system. Every statement comes from a project row and carries the row's evidence label: (official), (corroborated), (3rd-party), (estimate), (inference) or (DISPUTED); figures derived by arithmetic from rows are marked (calculated).

Three limits apply to the whole chapter:

- **Counts are lower bounds.** The database holds 380 `legend_changes` rows. The research used web-search summaries under a search budget, so every count below measures what was retrieved, not how many changes Respawn actually shipped. A Legend with few rows may simply have been searched less (Sparrow has two rows, both UNAVAILABLE placeholders; see 3.4). Rankings of these counts are rankings of retrieval depth.
- **Ability and stat rows are thin.** Of 112 `legend_abilities` rows, 71 are RECALL_UNVERIFIED (written from memory with no retrieved source) and only 10 are official or corroborated. Of 184 `legend_stats` rows, 114 are UNAVAILABLE placeholders and 16 are official or corroborated. This chapter does not describe launch-era kits from the recall-only rows, and it says so wherever a kit description would otherwise be expected.
- **No balance-to-popularity claims.** The analysis found zero eligible pre/post pairs (no Legend has pick-rate observations from the same source, scope and tier on both sides of a dated, source-backed change), so nothing here says a buff or nerf changed a Legend's popularity. Pick-rate coverage is covered in the pick-rate chapter.

## 3.1 Roster and release cadence

The roster is 28 Legends (the analysis `legend_release_cadence` and `data/legends.json` agree). Eight were present in the launch period (S00, 2019-02-04), and 20 were added later. The rows give a launch date of 2019-02-04 for all eight launch Legends; no row separates them by an in-season date. EA's help pages disagree on the headcount (26, 27 or 28), according to the perks dossier; 28 is the figure that matches the Legend table (per `dossiers/gapfill2-legend-perks-current.md`).

| # | Legend | Released | Season | Days since previous release | Current class (see 3.2) | Row evidence | Independent date check |
|---|---|---|---|---:|---|---|---|
| 1 | Bloodhound | 2019-02-04 | S00 | - | Recon | official | not checked (search budget) |
| 2 | Gibraltar | 2019-02-04 | S00 | 0 | Support | official | not checked (search budget) |
| 3 | Lifeline | 2019-02-04 | S00 | 0 | Support | corroborated | not checked (search budget) |
| 4 | Pathfinder | 2019-02-04 | S00 | 0 | Skirmisher | corroborated | not checked (search budget) |
| 5 | Wraith | 2019-02-04 | S00 | 0 | Skirmisher | corroborated | not checked (search budget) |
| 6 | Bangalore | 2019-02-04 | S00 | 0 | Assault | corroborated | not checked (search budget) |
| 7 | Caustic | 2019-02-04 | S00 | 0 | Controller | corroborated | not checked (search budget) |
| 8 | Mirage | 2019-02-04 | S00 | 0 | Support | official | not checked (search budget) |
| 9 | Octane | 2019-03-19 | S01 | 43 | Skirmisher | corroborated | confirmed |
| 10 | Wattson | 2019-07-02 | S02 | 105 | Controller | official | confirmed |
| 11 | Crypto | 2019-10-01 | S03 | 91 | Recon | official | confirmed |
| 12 | Revenant | 2020-02-04 | S04 | 126 | Skirmisher | official | confirmed |
| 13 | Loba | 2020-05-12 | S05 | 98 | Support | official | confirmed |
| 14 | Rampart | 2020-08-18 | S06 | 98 | Controller | corroborated | confirmed |
| 15 | Horizon | 2020-11-04 | S07 | 78 | Skirmisher | DISPUTED | partly confirmed |
| 16 | Fuse | 2021-02-02 | S08 | 90 | Assault | official | partly confirmed |
| 17 | Valkyrie | 2021-05-04 | S09 | 91 | Skirmisher | DISPUTED | confirmed |
| 18 | Seer | 2021-08-03 | S10 | 91 | Recon | corroborated | confirmed |
| 19 | Ash | 2021-11-02 | S11 | 91 | Assault | corroborated | confirmed |
| 20 | Mad Maggie | 2022-02-08 | S12 | 98 | Assault | corroborated | confirmed |
| 21 | Newcastle | 2022-05-10 | S13 | 91 | Support | official | partly confirmed |
| 22 | Vantage | 2022-08-09 | S14 | 91 | Recon | official | unverifiable |
| 23 | Catalyst | 2022-11-01 | S15 | 84 | Controller | corroborated | confirmed |
| 24 | Ballistic | 2023-05-09 | S17 | 189 | Assault | official | partly confirmed |
| 25 | Conduit | 2023-10-31 | S19 | 175 | Support | official | unverifiable |
| 26 | Alter | 2024-05-07 | S21 | 189 | Skirmisher | official | partly confirmed |
| 27 | Sparrow | 2025-05-06 | S25 | 364 | Recon | official | confirmed |
| 28 | Axle | 2026-05-05 | S29 | 364 | Skirmisher | official | confirmed |

"Row evidence" is the Legend row's `verification_status`. Horizon and Valkyrie are marked DISPUTED because their pre-S16 class label conflicts across sources, not because of their release dates. Current-class evidence is separate: 21 Legends are (corroborated) and 7 are (official) (Bloodhound, Gibraltar, Mirage, Fuse, Ballistic, Alter, Axle). "Independent date check" is the verifier's verdict on the release date when the row was sampled (claim ledger, `legends` dataset). "Not checked (search budget)" means the verifier logged the claim as NOT_CHECKED, so no verdict exists; it does not mean the date is wrong. Some "confirmed" verdicts are weaker than they look: for Wattson, Crypto, Revenant, Loba and Sparrow the verifier re-read the same EA seasons page as the recorded source, so that is a re-check rather than independent corroboration; Rampart's start day was inferred from the end of S05, and the Seer and Valkyrie years were implied by the season. Horizon's exact day (2020-11-04) was not shown in the retrieved text, and Ballistic's and Fuse's exact days were not retrieved. Newcastle's date was confirmed; its partial verdict reflects the class (sources call him Defensive, not Support, before S16).

Date discrepancies recorded in the rows: Wattson's S2 start is 2019-07-02 (official, [EA seasons page](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/); the verifier re-read the same page), and one third-party source gave 13 August 2019, which the row treats as likely wrong. Alter's date is 2024-05-07 although EA's patch notes are dated 2024-05-06 (published a day earlier); the verifier found outlets disagreeing on May 6, 7 and 8 and judged May 7 (10 AM PT) the most specific, and the row keeps 05-07 (partly confirmed). Mad Maggie's date is 2022-02-08, with some outlets giving 02-09 (time zone).

**Cadence.** The figures below are derived from the release dates in the table (calculation, not a sourced statement).

| Period | What the rows show | Evidence |
|---|---|---|
| S00 | 8 Legends at launch (2019-02-04) | (official/corroborated rows) |
| S01 to S15 | One new Legend per season for 15 consecutive seasons. Gaps between consecutive releases run from 43 days (Octane, 2019-03-19) to 126 days (Revenant, 2020-02-04); most are 84 to 98 days | (calculated) |
| S16 | No new Legend; the season introduced the class remaster instead (3.2) | (corroborated, [esports.gg](https://esports.gg/news/apex-legends/apex-legends-season-16-unveils-class-rework-no-new-legend-added/)) |
| S17, S19, S21 | Ballistic (2023-05-09), Conduit (2023-10-31), Alter (2024-05-07); gaps of 189, 175 and 189 days | (calculated) |
| S25, S29 | Sparrow (2025-05-06) and Axle (2026-05-05); 364 days between each pair | (calculated) |
| S18, S20, S22 to S24, S26 to S28, S30, S31 | No new Legend in the release table. For S31 Cipher the perks dossier states explicitly that no new Legend launched | (derived from the cadence table; S31 per `dossiers/gapfill2-legend-perks-current.md`, summaries only) |

In total, 20 of the 31 numbered seasons (S01 to S31) brought a new Legend and 11 did not. Releases thinned from one per season (S01 to S15) to roughly one per two to four seasons (S17 onward). The rows give no developer reason for the change in cadence, so none is offered here.

![Legend releases per season and class representation, from legends.csv (class_current falls back to class_original).](../figures/F07_legend_release_and_classes.png)

## 3.2 Class systems

### 3.2.1 Original labels (S00 to S15)

Before Season 16 the rows use four labels: Offensive, Defensive, Support and Recon. These labels are weakly sourced. Of the 28 `class_original` fields (which also hold the post-S16 debut classes of Ballistic, Conduit, Sparrow and Axle; Alter's is empty because his debut class was not retrieved), 16 are (3rd-party), 4 (corroborated), 2 (DISPUTED), 2 (inference) and 4 UNAVAILABLE. Most of the pre-S16 mapping rests on a Gamerant-attributed roster seen only through a search summary (3rd-party, `dossiers/gapfill4-legend-classes.md`):

| Pre-S16 label | Legends per the dossier mapping |
|---|---|
| Offensive | Ash, Bangalore, Fuse, Horizon, Mad Maggie, Mirage, Octane, Revenant, Valkyrie, Wraith |
| Defensive | Caustic, Gibraltar, Newcastle, Rampart, Wattson |
| Support | Lifeline, Loba |
| Recon | Bloodhound, Crypto, Pathfinder, Seer |

Known conflicts: Horizon's and Valkyrie's pre-S16 label is (DISPUTED), Offensive per the Gamerant-attributed list versus Recon per S16 coverage (Valkyrie) or an earlier dataset row with no retrieved source (Horizon). Pathfinder is recorded as Recon, but a ProGameGuides summary says he was Support in the launch era; the Support-to-Recon change is undated (3rd-party). Vantage and Catalyst, who debuted before S16, have only inferred pre-S16 labels (inference). A Gibraltar class-change row originally dated to S09 was contradicted by the verifier, which places the Support reclassification in S16 instead; the row is RECALL_UNVERIFIED and its date was corrected by C012 (see Appendix H and I).

### 3.2.2 The S16 remaster (2023-02-14)

Season 16 "Revelry" (corroborated) replaced the four labels with five classes, each with a class perk: Assault, Controller, Recon, Skirmisher and Support. Respawn said Legends could change class later, according to the dossier ((corroborated), [esports.gg](https://esports.gg/news/apex-legends/apex-legends-season-16-unveils-class-rework-no-new-legend-added/); [VideoGamer](https://www.videogamer.com/guides/apex-legends-class-list-in-season-16)). An earlier unsourced guess that classes arrived around S6 was withdrawn in favour of this S16 date.

On the dossier mapping, the S16 moves were: five Offensive Legends to Skirmisher (Wraith, Octane, Mirage, Horizon, Valkyrie) and five to Assault (Bangalore, Fuse, Ash, Mad Maggie, Revenant); three Defensive Legends to Controller (Caustic, Wattson, Rampart) and two to Support (Gibraltar, Newcastle); Pathfinder from Recon to Skirmisher; Bloodhound, Crypto, Seer, Lifeline and Loba keep their group by name. Individual class-change rows are (corroborated), except Horizon and Valkyrie (DISPUTED). Five class rows in the Bloodhound dossier batch (Bloodhound, Gibraltar, Lifeline, Pathfinder, Wraith, all dated S16) are RECALL_UNVERIFIED and are not used.

After S16 the rows document two single-Legend reassignments and nothing else:

| Legend | Change | Date | Evidence |
|---|---|---|---|
| Mirage | Skirmisher to Support (S16 to S17); the first reassignment after the remaster | 2023-05-09, S17 Arsenal | (official), [EA Arsenal notes](https://ea.com/games/apex-legends/news/arsenal-patch-notes); a second row is (corroborated) |
| Revenant | Assault to Skirmisher, alongside his kit rework (3.3) | 2023-08-08, S18 Resurrection | (corroborated), [SI](https://www.si.com/esports/apex-legends/season-18-patch-notes-revenant-reborn) |

The dossier found no other post-S16 reassignment, but it lists whether any Legend changed class between S19 and S31 as unresolved and says S22 to S31 reassignments were not exhaustively checked, so absence of rows is not proof that no Legend changed class. Current class counts (analysis `legend_classes`): Skirmisher 8, Support 6, Recon 5, Assault 5, Controller 4, total 28. These are class counts of the roster, not of players. Appendix B lists the class of each Legend.

### 3.2.3 Class perks after launch

The perk text itself is the weakest part of this topic. Launch-era (S16) perk rows are mostly (3rd-party), the Skirmisher perk is UNAVAILABLE, and the current (S31) perks were not retrieved. The Legend upgrade rows flag the supply-bin compartment perk as (DISPUTED), because one source attributes it to Assault and another to Support.

| Season | Class | What the row says | Evidence |
|---|---|---|---|
| S16 | Assault | Carries extra ammo ("per slot" in one row, "per stack" in another) and, per one source, opens weapon supply bins | (3rd-party) in the change row, [Dot Esports](https://dotesports.com/apex-legends/news/all-new-class-perks-in-apex-legends); (DISPUTED) in the upgrade row, because one source attributes the supply-bin perk to Assault and another to Support |
| S16 | Controller | Interacts with Ring Consoles to see the next ring | (3rd-party), [Prima Games](https://primagames.com/tips/all-new-apex-legends-class-perks-and-changes-february-2023) |
| S16 | Recon | Scans a Survey Beacon to reveal enemy positions for 30 s (as summarised; the upgrade row says the exact trigger is unclear) | (3rd-party) |
| S16 | Support | Crafts ally banners; extended supply bins (bin attribution disputed with Assault). The independent check was PARTIALLY_CONFIRMED because EA's season update says banner crafting is not exclusive to Support | (3rd-party; (DISPUTED) in upgrade rows) |
| S16 | Skirmisher | A perk called "Charged Knock" is named but not described | UNAVAILABLE |
| S17 (2023-05-09) | Support | Banners can be crafted by any squad member when the squad holds a Support Legend | (3rd-party), [GameSpot](https://gamespot.com/articles/apex-legends-season-17-patch-notes-make-drastic-changes-to-legend-classes/1100-6513906/) |
| S17 | Assault | Smart-loot gains adjusted to reduce skipping an upgrade tier | (3rd-party; independent check UNVERIFIABLE) |
| S22 (2024-08-06) | Controller | +25 shield capacity while in the zone (value wording from a summary; the perk name was not retrieved) | (3rd-party), [EA Shockwave notes](https://www.ea.com/games/apex-legends/news/shockwave-patch-notes) |
| S22 | Recon | Enemy threat visibility when aiming down sights (Seer, Bloodhound, Crypto, Vantage named in the row) | (3rd-party). The check confirmed the perk itself against EA's S22 notes (same EA page as the recorded source); the named Legend list was not verified |
| S23 (2024-11-05) | Support | "Heal Expert": full walk speed while healing; small heals reported as twice as effective ("as reported"; the source is a Dexerto/esports.gg summary) | (3rd-party) |
| S24 (2025-02-11) | Assault | Class buffed; details not retrieved | (corroborated), [esports.gg](https://esports.gg/news/apex-legends/the-assault-class-is-getting-a-huge-buff-in-apex-season-24) |
| S24 (2025-02-11) | "Sentinel" class hitbox | Limb damage multiplier 90 to 70 (group row; "Sentinel" is the source's wording and is not one of the five class names above; the row does not say which Legends are affected and calls the headshot figure unclear) | (3rd-party). The check re-read the same Dot Esports preview and found no second source |
| S24 split 2 (2025-03-25) | Skirmisher | "Trailblazer": squadmates sprinting toward you from 20 m or more get a speed boost; Dot Esports reports a second new Skirmisher perk that was not retrieved | (3rd-party). The check re-read the same Sportskeeda source |

One row lists a "Fortified" group headshot-damage reduction (15%, value carried from an earlier row, not re-retrieved) being removed on 2022-05-10 (S13) (corroborated). The row does not say which Legends were Fortified, so it is not used further.

## 3.3 Legends with the greatest documented mechanical transformations

Selection basis: Legends whose `legend_changes` rows classed as rework, new or removal show an ability being replaced, added to or removed from the base kit, or a class move. This is an editorial selection from retrieved rows, not a measured ranking, and no strength or importance judgement is implied. Legends are ordered by season of the change. Where a Legend has several rework rows for one event, they are one event, not several.

| Legend | When | What the rows document | Evidence and caveats |
|---|---|---|---|
| Pathfinder | S05 (2020-05-12), then S06 | S05: Grappling Hook cooldown raised from 15 s to 35 s (+133.3%). S06: replaced with a distance-based cooldown, minimum 10 s, maximum 35 s. Later class moves: Recon to Skirmisher at S16 | S05 nerf (3rd-party, [GamesRadar](https://www.gamesradar.com/apex-legends-patch-notes)); S06 cooldown model (official, [EA Aftermarket notes](https://ea.com/games/apex-legends/news/aftermarket-patch-notes)). The row's exact release day is not shown in the search summary ("Aftermarket, Oct 2020") |
| Crypto | S12 (2022-02-08); S31 (2026-11-03) | S12: drone and Drone View HUD reworked (numbers not retrieved), and a separate row has the ultimate usable as a forward-thrown EMP; the outlets' stated aim was to make Crypto more active. S31: Surveillance Drone moves from a cooldown model to a 25 s battery with recall, with a 360-degree scan (3rd-party); the abilities row (corroborated) adds that enemies are auto-marked and door/loot-bin scans were removed, and says Drone EMP can be fired without piloting (the independent check did not verify that last point); Level 3 perk Hackathon replaced by Charged Up (+10 s battery, 35 s in one guide) | S12 drone/HUD rework (corroborated, [GameSpot](https://www.gamespot.com/articles/apex-legends-season-12-release-time-crypto-buff-and-everything-to-know/1100-6500354/)); thrown-EMP row (3rd-party, patch uncertain). S31 rework (corroborated, [GameRiv](https://gameriv.com/apex-legends-season-31-patch-notes/)); the rationale row is labelled (official, [EA forum](https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends%E2%84%A2-cipher-patch-notes/13845884)) but rests on a search snippet, not a page read, and records only a paraphrase: Crypto was often camping in his drone instead of fighting with his team. 8 of Crypto's 9 rework rows are this one S31 event. A later change dated 2026-12-10 is recorded as cutting Drone EMP's full-shield damage to 50 (3rd-party, single source); the independent check found 50 to be the no-line-of-sight damage at S31 launch and did not find the Dec 10 change, so that row is unconfirmed (partly confirmed). Mark duration is (DISPUTED): 8 s versus a "12-second marks" upgrade; one "unknown base-kit element removed" row is (DISPUTED) |
| Mirage | S16, then S17 (2023-05-09) | Class Offensive to Skirmisher to Support | (official) for S17; see 3.2 |
| Revenant | S18 (2023-08-08) | Kit swap: the Silence tactical and Death Totem ultimate removed, replaced by Shadow Pounce (tactical, base cooldown 25 s) and Forged Shadows (ultimate, 75 shield HP, 25 s, Shadow Pounce cooldown 25 to 12 s while active, overshield and Pounce recharge on a knock); class Assault to Skirmisher | Rework (corroborated, [SI](https://www.si.com/esports/apex-legends/season-18-patch-notes-revenant-reborn); independent check partly confirmed: old kit and exact date not read from page text). Pounce cooldown (corroborated; confirmed against a single wiki source). Forged Shadows numbers (3rd-party). For the S31 change, Bloxodes gives 20 s as the earlier Pounce cooldown, not 25 s (3.6); the discrepancy is unexplained and intermediate changes (S19 to S30) were not retrieved |
| Gibraltar and Conduit | S23 (2024-11-05) | Gibraltar upgrade Miracle Worker swapped for Battpack. Conduit upgrade Fresh Start removed, Revive Expert added, Savior's Speed extended to ally Death Boxes and crafting stations | (3rd-party), [esports.gg S23 notes](https://esports.gg/news/apex-legends/apex-season-23-patch-notes-all-changes). Gibraltar and Conduit entries are upgrade swaps, not base-kit changes |
| Lifeline | S23 (2024-11-05) | Described in a Dexerto headline cited by a row as a "massive Lifeline rework" in S23; an EA page summary shows a 10 s tactical-cooldown reduction that the independent check read as an upgrade. Mechanics otherwise not retrieved | (3rd-party; independent check partly confirmed). The metric label on the row is described by the verifier as misleading |
| Ash and Ballistic | S24 (2025-02-11) | Ash: a mid-air jump press dashes in any direction (5 s cooldown), Arc Snare made sturdier and easier to snag, and the Dual Breach upgrade gives Phase Breach two charges. Ballistic: the sling and the second Whistler charge, previously upgrades, moved into the base kit | Ash rework (corroborated, [Sportskeeda](https://www.sportskeeda.com/esports/all-legend-changes-apex-legends-season-24)); dash numbers (3rd-party). Ballistic (corroborated; independently confirmed, though EA dates the notes 02-10 and the row says 02-11) |
| Horizon | S27 (2025-11-04) | Aerial movement made more responsive (a further row describes a faster Gravity Lift with longer hover and lower cooldown, values not retrieved) | (3rd-party), single summaries |
| Newcastle | S23, and 2026-01-06 (falls in S27 by the season dates; the rows carry no season id) | On 2026-01-06 the Hero's Hustle and Swift Shield upgrades were incorporated into the base kit and Stronghold entered the upgrade pool in place of Hero's Hustle. Effects not retrieved | (3rd-party), [Newcastle wiki summary](https://apexlegends.fandom.com/wiki/Newcastle). Newcastle has 9 rows dated S23 (not broken out here) |
| Fuse | S28 (Breach, season start 2026-02-10) | A new version of The Motherlode and several new upgrades (a "partial rework"). Mechanics, numbers, names and the patch date were not retrieved | (official) via a search summary of EA's [Breach designer's notes](https://forums.ea.com/blog/apex-legends-game-info-hub-en/breach-designer%e2%80%99s-notes/13171471); the Legend row's status is "reworked". A separate row, dated 2026-02-10 and sourced to the EA Breach patch notes (page text not retrieved), says Fuse is no longer slowed by explosive damage (3rd-party) |
| Bloodhound | S30 (2026-08-04) | Tracker shown as a glowing enemy trail; Eye of the Allfather scans enemies for 3 s and refreshes if it hits a White Raven; a new ultimate (Allfather's Cloak, name per summary: 8 s cloak inside the area, 12 s after leaving, +20% speed) is described as replacing or adding to Beast of the Hunt; White Ravens activate by glancing and travel about 400 m toward the nearest enemy | All (3rd-party) summaries of [esports.gg](https://esports.gg/guides/apex-legends/apex-legends-season-30-patch-notes-bloodhound-rework-and-all-legend-balance-changes/) and [games.gg](https://games.gg/apex-legends/guides/apex-legends-bloodhound-rework-all-changes-explained/); the 400 m figure is an (estimate), and the independent check found no numeric distance in any retrieved source (partly confirmed; the glancing activation was confirmed from EA designer notes). The rows state that whether Beast of the Hunt was removed is not stated |

Eight Legends have rework rows with no content: for Rampart, Catalyst, Valkyrie, Bloodhound (earlier history), Seer, Sparrow, Vantage and Horizon, the rows labelled "Rework history" are UNAVAILABLE, meaning a search found nothing, not that nothing happened. Seer's Heart Seeker upgrade is marked "reworked" in a row with no retrieved description (UNAVAILABLE). A Cipher-notes row records that one summary listed Revenant's Silence as "buffed", although S18 sources say Silence was removed; that row is (DISPUTED), and the independent check found Silence reappearing in S31 as a Level 3 upgrade (an AOE pulse on tactical landing), and the independent check says the S18 removal was not independently confirmed, so the Silence history is unsettled.

A small set of earlier, undated kit adjustments to Revenant (Silence charges 1 to 2 and duration 10 s to 20 s, per a summary dated to April 2020) and Bloodhound (scan range tripled, scan activation time doubled, "Update 4.1", season unresolved) appear in 3.5.

## 3.4 Documented buff and nerf counts

Appendix B gives the full per-Legend table of buff, nerf and rework counts; this section summarises it. The analysis excludes group rows (for example whole-class changes), UNAVAILABLE placeholders and rows without a classification. That leaves 310 of the 380 rows counted; these include DISPUTED, ESTIMATE and RECALL_UNVERIFIED rows, and the per-season figures below use all 310. The per-Legend rankings and the classification totals use only the source-backed subset (official, corroborated or 3rd-party; 282 rows): 109 buff, 62 nerf, 45 rework, 25 new, 20 other, 9 bugfix, 6 mixed, 5 removal and 1 revert. These are lower bounds on a count of rows, not of distinct patches.

| Ranking (source-backed rows) | Top entries | Evidence |
|---|---|---|
| Most documented buff rows | Newcastle 14, Revenant 10, Vantage 10, Mad Maggie 7, Crypto 7, Bloodhound 6, Ash 5, Ballistic 4, Seer 4, Octane 3 (Octane ties with several other Legends at 3; the list is cut at ten) | (3rd-party to corroborated rows; counts are retrieval depth) |
| Most documented nerf rows | Conduit 7, Axle 6, Valkyrie 5, Seer 5, Crypto 4, Revenant 4, Ash 3, Caustic 3, Bangalore 3, Wraith 2 (Wraith ties with other Legends at 2; the list is cut at ten) | same |
| Most documented rework rows (rows classed rework plus class-reassignment rows) | Crypto 9, Revenant 5, Mirage 4, Pathfinder 4, Bloodhound 4, Ash 3, Fuse 3, Ballistic 2, Gibraltar 2, Newcastle 2 | same; the per-Legend table in Appendix B counts rows classed rework only, which gives Mirage 3 and Ballistic 1 |
| Most documented buff, nerf, rework and mixed rows combined | Crypto 20, Newcastle 20, Revenant 19, Bloodhound 12, Ash 11, Conduit 10, Vantage 10, Seer 9, Mad Maggie 9, Valkyrie 8 (ties with Octane and Fuse at 8; the list is cut at ten) | same; "any" total reconciled to the per-Legend table |

How to read these counts:

- **Rework rows are not rework events.** Crypto's 9 rework rows include 8 rows describing the single S31 rework plus the 1 row for S12. Mirage's 4 are class-move rows (S16, two for S17, and one undated). The ranking measures row granularity as much as change volume.
- **Buff counts concentrate where numbers were published.** Newcastle's 14 counted buff rows fall mostly in S14 and S23 (in the full file, 15 Newcastle buff rows, the extra one being an ESTIMATE row: 5 in S14, 4 in S23, 2 in S19, 2 in S21, 2 undated). The data does not say why those seasons dominate; one possibility is that tuning tables were found for some seasons and not others. Crypto and Newcastle (with Bloodhound, Bangalore, Fuse and Alter) each had a dedicated per-Legend research agent, which affects what was retrieved.
- **A Legend with a low count is not "stable" or "ignored".** Sparrow has 0 source-backed rows. Alter has 3 source-backed rows (2 new, 1 buff). The dossier-level counts on the Legend index (for example Revenant 32, Newcastle 27, Crypto 24) include placeholder and non-source-backed rows, so they are higher than the analysis counts (Revenant 27 source-backed, Newcastle 25, Crypto 22).
- **Do not compare across classes of change.** A buff row can be a single bug-adjacent tweak or a headline number; there is no weighting.
- **No causal reading.** Counts of nerfs do not mean a Legend was too strong, and counts of buffs do not mean a Legend was weak; the data holds no strength measure.

By season (all 310 counted rows), the largest cluster of rework rows is S16 (19 rework rows, mostly the class remaster; they include 3 DISPUTED class rows and 2 RECALL_UNVERIFIED class rows); S29 has 14 buff and 6 nerf rows and S31 has 11 buff, 8 rework and 6 nerf rows. Recent seasons appear better documented, and 24 counted rows carry no season at all (13 buff, 4 nerf, 2 rework, 3 other, 2 bugfix). The same documentation caveat applies as for the documentation-depth table (2.4) in the seasons chapter.

![Counts of retrieved, source-backed change rows by classification per Legend; Legends with sparse retrieval are under-counted.](../figures/F03_legend_balance_by_legend.png)

## 3.5 Largest numeric changes

These are the 15 largest percentage changes in `legend_changes` (analysis `legend_largest_numeric_changes`). Only 61 of the 380 rows carry a percentage, so this is a ranking among the quantified minority. Percent changes are computed as (new - previous) / previous, which exaggerates changes from small bases; a few (for example "tripled" or "twice as long") were calculated from a stated multiplier rather than from published before/after values. The 15 entries appear below as 13 table rows: the two Revenant entries (charges and duration) share one row, and Bloodhound's activation-time nerf is described within the scan-range row.

| Legend | Metric | Change | Season | Class | Evidence and caveats |
|---|---|---|---|---|---|
| Revenant | Revive health, Death Totem (ultimate) | 1 to 50 HP (+4,900%) | not dated | buff | (3rd-party), [GameSpot](https://gamespot.com/articles/apex-legends-the-old-ways-update-gives-revenant-so/1100-6475744/). The percentage is an artefact of a 1 HP base. The ability was removed in S18 |
| Bloodhound | Eye of the Allfather scan range | tripled (+200%, base unspecified) | not dated ("Update 4.1") | buff | (corroborated; independently confirmed), [GameSpot](https://www.gamespot.com/articles/apex-legends-update-makes-bloodhound-play-as-they-/1100-6474318/). Same article: activation time doubled (a +100% nerf row) and the scan lasts 1 s longer. Offsetting package, so the summary is "mixed" |
| Pathfinder | Grappling Hook cooldown | 15 to 35 s (+133.3%) | S05 | nerf | (3rd-party), two summaries agree |
| Ash | Phase Breach charges | 1 to 2 (+100%) | S24 | buff | (3rd-party). This is the Dual Breach upgrade, not a base-kit change; the previous value of 1 is inferred |
| Octane | Swift Mend base regeneration | 1.5 to 3.0 HP/s (+100%) | S27 (2026-01-05 on the row) | buff | (3rd-party), single table summary; EA designer's notes ([27.1](https://www.ea.com/games/apex-legends/apex-legends/news/27-1-designers-notes)) were not read |
| Gibraltar | Heal-item use-speed bonus inside Dome of Protection | 15% to 0 (-100%) | S08 (2021-03-09) | nerf | (3rd-party), [Dexerto](https://www.dexerto.com/apex-legends/apex-legends-chaos-theory-update-patch-notes-legend-buffs-and-nerfs-1526803/). A bonus was removed outright |
| Wattson | Passive shield regeneration rate | 1 to 2 per s (+100%) | S25 (2025-06-24) | buff | (3rd-party); the independent check CONTRADICTED the original metric label ("timer 1 s to 2 s") and found the passive regeneration doubled, so the row's direction is right, the label is not (the row text was corrected under C061; the verifier rated its own finding moderate confidence because the reports somewhat conflict) |
| Wattson | Pylon ultimate HP, heal rate and capacity | 1x to 2x multiplier (+100%) | S25 | buff | (3rd-party), [esports.gg](https://esports.gg/news/apex-legends/wattson-gets-huge-buff-in-apex-season-25-mid-season-patch-notes). Three stats doubled, folded into one row; base values not retrieved. The independent check re-read the same article and notes there is only one source for the doubling |
| Fuse | "Slowed by explosive damage" | true to false (shown as -100%) | S28 (2026-02-10) | buff | (3rd-party). A boolean encoded as a percentage; the slot is unclear |
| Revenant | Silence charges; Silence effect duration | 1 to 2 charges (+100%); 10 s to 20 s (+100%, unclear which duration) | undated, "Old Ways" (April 2020 per summary) | buff | charges (3rd-party); duration (corroborated; confirmed). The ability was removed in S18 |
| Newcastle | Castle Wall energized duration | 30 to 60 s (+100%) | S21 (2024-05-07) | buff | (3rd-party), [wiki.gg patch page](https://apexlegends.wiki.gg/wiki/May_07,_2024_Patch); season inferred from cadence, not confirmed |
| Loba | Black Market Boutique starting charge | 50% to 99% (+98%) | undated | buff | (3rd-party). Event-limited (the Astral Anomaly event), not a standing change |
| Bloodhound | Eye of the Allfather cooldown during Beast of the Hunt | 25 s to 6 s (-76%) | S06 (2020-08-18) | buff | (3rd-party), single summary; S06 date from recall, specific patch unknown |

Three of the 15 entries are classed as nerfs (Pathfinder S05, Gibraltar S08, Bloodhound's activation time, undated); six entries have no season at all, so the list says little about when large changes cluster. Large relative changes are also easier to compute for count-like metrics (charges, multipliers) and for new or removed abilities, and the same Legends (Revenant, Bloodhound, Wattson) recur; this is an observation about the retrieved rows, not an explanation. A percentage says nothing about impact on play.

## 3.6 Numeric values on file, with S31 Cipher cooldowns

The `legend_stats` dataset has 184 rows, of which 114 are UNAVAILABLE placeholders, and only 16 are official or corroborated. The best-covered recent values are the S31 Cipher cooldown changes from one Bloxodes table. A dossier caution applies: no search returned the full table with a second confirmation, so most rows are single-outlet.

| Legend | Item | Before | After (S31) | Evidence |
|---|---|---|---|---|
| Revenant | Ultimate cooldown | 180 s | 150 s | (corroborated; independently confirmed), [Bloxodes](https://bloxodes.com/articles/apex-legends-season-31-cipher-whats-new) |
| Revenant | Tactical cooldown | 20 s | 15 s | (3rd-party). Conflicts with the S18 row that gives 25 s for Shadow Pounce; intermediate changes (S19 to S30) were not retrieved. The independent check of the related change row was UNVERIFIABLE (no source showed 25 to 20 s and the 20 to 15 s base figures conflict) |
| Lifeline | Tactical cooldown | 25 s | 15 s | (corroborated; independently confirmed against esports.gg, though the stat row itself notes only one outlet gave the numbers). Lifeline's revive shield restored (corroborated, abilities row) |
| Loba | Tactical cooldown | 25 s | 30 s | (3rd-party stat row; the change row for Burglar's Best is (official)) |
| Loba | Ultimate cooldown | 120 s | 150 s | (3rd-party) |
| Axle | Ultimate drone chase time | 10 s | 8 s | (3rd-party; independent check UNVERIFIABLE). The stat row is valid from S30, and the dossier notes a 2026-10-01 hotfix, so it is not clearly an S31 change; the S31 Axle nerf row is (DISPUTED) |

Earlier values on file: Pathfinder's grapple cooldown range of 10 to 35 s from the Aftermarket update in October 2020, within S06 (official, [EA](https://ea.com/games/apex-legends/news/aftermarket-patch-notes); a later S25 row of 15 to 30 s is (DISPUTED) against it); Caustic's trap cooldown of 25 s from the March 2019 update, with later changes not retrieved (official, [EA March 2019](https://ea.com/games/apex-legends/news/live-balance-update-march-2019)); a 10% damage-taken reduction for Caustic and Gibraltar from S01 (official, [EA April 2019](https://www.ea.com/news/live-balance-update-april-2019)); Vantage's tactical cooldown of 20 s through S28 and 17 s from S29 (official label via a search summary of [EA Overclocked notes](https://www.ea.com/en/games/apex-legends/apex-legends/news/overclocked-patch-notes); the independent check could not retrieve the Vantage section, so it is UNVERIFIABLE); and Axle's maximum of 3 active Nitro Gates, which the row describes as restored by a midseason upgrade (base value 2 after a launch-era nerf) (official, [EA](https://www.ea.com/news/apex-legends-s29-meet-axle)). Rampart's Amped Cover cooldown is recorded as 20 s (corroborated, undated) after the verifier found two sources contradicting a 25 s value.

## 3.7 The Legend Upgrade (perk) system

**Introduction.** Legend Upgrades arrived in Season 20 "Breakout" on 2024-02-13 (official, [EA announcement](https://ea.com/games/apex-legends/news/breakout-season-game-updates); also (corroborated) by a second row citing multiple S20 guides, e.g. [SI](https://www.si.com/esports/apex-legends/every-apex-legend-upgrade-perk-in-season-20)). They are battle-royale only. Players earn EVO-style points and unlock ability upgrades at Legend armor Levels 2 and 3, choosing one of two perks at each step (official/3rd-party). Reported structure: 4 upgrades per Legend (2 at Level 2, 2 at Level 3), no upgrade on the purple-to-red step, and more than 100 options in total (3rd-party, [SI guide](https://www.si.com/esports/apex-legends/legend-upgrades-season-20-guide); "as reported"). Equipment rows list Evo thresholds of 450, 1,350 and 2,000 points for Levels 2, 3 and 4 (3rd-party, one GameSpot summary, [GameSpot](https://gamespot.com/articles/apex-legends-all-legend-upgrades-and-shield-cores-explained/1100-6521025/); not confirmed against EA text, and whether the thresholds changed after S20 was not found).

An earlier assumption that the system dates from Season 14 is not supported: no retrieved source states it, and the S14 label for upgrades appears only in UNAVAILABLE placeholder rows. The rows give no evidence that the system was removed. One INFERENCE row says it appears current as of S31 because S31 notes still discuss Level 3 perks (Crypto); a corroborated introduction row adds that S29 and S31 changed upgrades. In S26, coverage uses the terms "Legend Amps" and "Legend Updates"; whether the system was renamed or reworked is not established (DISPUTED).

**Documented upgrade changes.** Of 62 `legend_upgrades` rows, 28 are UNAVAILABLE placeholders, 5 are official, 1 corroborated, 23 3rd-party, 4 DISPUTED and 1 inference. The retrievable per-Legend history is short. The table below also draws on upgrade-related rows in `legend_changes` (Bangalore, Octane, Caustic) and `legend_stats` (Mad Maggie), because `legend_upgrades` holds only placeholders for those Legends:

| Legend | Season | Change | Evidence |
|---|---|---|---|
| Mad Maggie | S20 | Official breakout stat rows (`legend_stats`): big-drill depth/width upgrade +50%, Drillslinger active duration reduced 25% (the first row notes it may have been revised later) | (official), [EA Breakout notes](https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends™-breakout-patch-notes/9467127) |
| Alter | S21 | Four upgrades: Void Nexus cooldown -30 s (Level 2), Void Vision (Level 2, level uncertain), Eternal Nexus (Level 3) and Void Passage cooldown -10 s (Level 3) | (3rd-party), one search summary whose level placement is garbled |
| Horizon | S20, S23 | Full Coverage (placement uncertain) doubles scan duration, per Ginx; Battery Collection removed in S23 | (DISPUTED) / (3rd-party) |
| Conduit | S23 | Fresh Start removed; Revive Expert added; Savior's Speed reworked | (3rd-party) |
| Gibraltar | S23 | Miracle Worker replaced by Battpack | (3rd-party) |
| Ash, Ballistic | S24 | Ash gains Dual Breach; Ballistic's sling and second Whistler charge move into the base kit | (3rd-party) / (corroborated) |
| Bangalore | S20 | Big Bang (Level 2) removed | (3rd-party; independent check UNVERIFIABLE), [esports.gg](https://esports.gg/news/apex-legends/apex-season-20-patch-delivers-game-changing-bangalore-nerf/) |
| Sparrow | S25 | Hunt Target and Life Siphon exist; levels and effects not retrieved | (3rd-party) |
| Octane | S27 (2026-01-05 on the row; an independent check of a related Octane row found EA dating that update 2026-01-06) | New upgrade Thick Skin lowers Stim's health cost by 10 HP | (3rd-party), [allthings.how](https://allthings.how/apex-legends-season-27-split-2-legend-tuning-reshapes-octane-newcastle-and-crypto/) |
| Caustic | S26 | New "Field Research" perk (gain additional Legend Updates); the row notes that S26 coverage uses the terms "Legend Updates/Amps" (naming unresolved) | (3rd-party) |
| Axle | S29 | Super Slider (Level 2, second tactical charge, replaced at midseason by an upgrade cutting Nitro Gate cooldown and restoring a maximum of 3 gates), Automata (Level 2, second ultimate charge), Jump Gate (Level 3, double jump) | (official), [EA](https://www.ea.com/news/apex-legends-s29-meet-axle) |
| Ballistic | S29 midseason (2026-06-01 on the row; other S29 midseason rows are dated 2026-06-22, and for one of them the verifier found the patch went live 2026-06-23) | Killing Time (extends the ultimate by 15 s) moved to Level 3; the previous level was not retrieved | (3rd-party), search summary of the notes |
| Newcastle | 2026-01-06 | Hero's Hustle and Swift Shield folded into the base kit; Stronghold enters the pool | (3rd-party) |
| Crypto | S31 | Hackathon (Level 3) replaced by Charged Up (+10 s battery); a further upgrade is described as "12-second marks"; which two upgrades were replaced beyond Hackathon is not retrieved. A separate row attributing "extend ultimate per knock / silence after Shadow Pounce / refresh on marked enemy" effects to Crypto is (DISPUTED) and probably describes Revenant | (3rd-party) |
| Revenant | S31 | Three new upgrades, including options to refresh his tactical; names unavailable. The independent check of a related disputed row found Silence (an AOE after the pounce) and No Escape (refresh tactical on a marked low-health enemy) in the S31 coverage (partly confirmed) | (3rd-party) |

Note: the Cipher patch-note row on "Legend upgrade reshuffles for Lifeline and Revenant" is itself (DISPUTED), because the EA news-page version and the forum copy of the notes reportedly list different changes. The Ballistic S29 midseason claim of a "silence and slow" Whistler was contradicted by the verifier, which found EA's notes describe Overheat changes (Overheat no longer decays when not firing or swapping and applies to one weapon). The Whistler ability row remains (DISPUTED).

**Gaps.** Bloodhound, Lifeline, Pathfinder, Wraith, Mirage, Wattson, Valkyrie, Vantage and Catalyst, among others, have only UNAVAILABLE upgrade placeholder rows. A full per-Legend perk list for any season is not available from the database.

## 3.8 Where the detail lives

- **Per-Legend dossiers:** `report/legends/<id>.md`, one file per Legend, with abilities, numeric statistics, upgrades/perks, balance history, pick-rate observations and a "searched but not found" list; the index is `report/legends/index.md`. Ids use slugs, for example `mad-maggie.md`. Each dossier shows every row with its evidence label; the dossier count of "documented changes" includes placeholders, so it is larger than the analysis counts above.
- **Appendices:** Appendix B (Legend reference table with buff/nerf/rework counts), Appendix D (rankings), Appendix E (coverage matrix), G (verification ledger summary), H (corrections) and I (adversarial review resolution). The class-system correction history includes C041 (Newcastle's original class), C091 (Revenant's current class) and C101 and C102 (Ballistic's and Alter's classes).
- **Research dossiers:** `dossiers/gapfill4-legend-classes.md` (classes), `dossiers/gapfill2-legend-perks-current.md` (S31 kits and the perk system), `dossiers/gap-legend-balance-reworks.md` and `dossiers/gap-legend-balance-top-picked.md` (reworks and balance).
- **Verification:** of 72 sampled `legend_changes` claims, 27 were CONFIRMED, 12 PARTIALLY_CONFIRMED, 18 UNVERIFIABLE, 12 NOT_CHECKED and 3 CONTRADICTED (the Gibraltar class date, a Catalyst Piercing Spikes direction reversal, and the Wattson regeneration label). Of 28 sampled `legends` claims, 13 were CONFIRMED, 5 PARTIALLY_CONFIRMED, 2 UNVERIFIABLE and 8 NOT_CHECKED. One `legend_abilities` and one `legend_stats` claim were also contradicted (Ballistic's Whistler description; a Rampart cooldown value). A verdict applies to its sampled claim only.

## 3.9 Gaps

- No source-backed, per-season class-perk values after S16 beyond those in 3.2, and no S31 class table.
- No retrieved list of the per-Legend upgrade options for any season, only changes.
- No ability descriptions for launch-era kits that are not recall-only; the 71 recall rows are excluded.
- No pick rate, win rate or population statistics are used to judge any Legend's strength. Those rows, and why they cannot be joined to balance changes, are in the pick-rate chapter.
- Class and release rows from RECALL_UNVERIFIED or UNAVAILABLE statuses (Conduit, Sparrow and Axle original class; Alter's debut class, which is empty) are not used as facts.
