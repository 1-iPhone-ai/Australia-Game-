# 6. Maps, Events and Game Modes

## 6.1 Scope, sources and how to read this chapter

This chapter covers three linked parts of the live service: the six Battle Royale maps and their later versions, the limited-time events, and the game modes. It draws on these tables in the canonical database: `maps` (32 rows), `map_changes` (40), `map_pois` (61), `map_rotations` (61), `events` (51), `event_rewards` (62), `event_gameplay_changes` (37), `game_modes` (36) and `game_mode_changes` (7). It also uses `analysis/events_duration.csv` and `analysis/mode_longevity.csv`.

Evidence labels follow each row's `verification_status`: official, corroborated, 3rd-party, estimate, inference, (DISPUTED). Two further states appear because the database keeps them visible: *recall-unverified* (written from memory, no retrieved source) and *UNAVAILABLE* (searched, nothing found). Recall-unverified rows are never used here as the basis of a claim. They are listed only to show where the record is thin.

Four limits apply throughout.

- **Documentation depth is not change volume.** The number of map, event or mode rows for a season measures what the research run retrieved. It does not measure how much the game changed.
- **No engagement claims.** The database holds no source-backed event or mode participation figures (all 30 populated `popularity_note` values for modes read UNAVAILABLE and the other 6 are blank, so 0 of 36 hold a figure). No sentence in this chapter says an event, a map change or a mode change raised or lowered player numbers or engagement. The analysis found zero eligible pre/post pairs for balance changes and popularity, and no analysis of map or event changes against population or engagement was run.
- **Design effects only where a row says so.** Where a row records a developer-stated goal, this chapter quotes it as a goal. Where the row's `gameplay_implication` is marked inference, it is repeated as inference. Anything else is reported as *not retrieved*.
- **Future-dated and leak rows are excluded from history.** Two `map_changes` rows (Season 32, Kings Canyon Evolved and a leak list) carry `temporal_status = future_dated_announced_or_leak`. They appear in section 6.3 only as announcements.

## 6.2 The six Battle Royale maps

The registry separates Battle Royale maps from their later versions, from Arenas and Control cut-outs, and from training areas. The `maps` table holds 6 BR maps, 6 BR variants, 12 Arenas maps, 6 Control maps and 2 training areas. The variant rows are not counted as additional maps (adversarial item AF-18 in Appendix I; the registry was corrected so that only 6 BR maps count).

| Map | Release season and date | Parent / variant rows | Row label | Status in the registry (as of 2026-12-18) |
|---|---|---|---|---|
| Kings Canyon | S00, 2019-02-04 (launch) | Variants: "post-launch map updates" (historical, count and seasons not established; recall-unverified) and Kings Canyon Evolved (announced S32, not live) | 3rd-party ([EA maps page](https://ea.com/games/apex-legends/maps)); independent check NOT_CHECKED | Out of the S31 standard pubs/ranked rotation; "Wildcard/other only" per one source |
| World's Edge | S03, 2019-10-01 | Variant: Season 30 reworked/"Night" version (2026-08-04) | official ([EA help page](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/)), but the row says the S03 fact was relayed from another agent's search, not re-retrieved | (DISPUTED): one Dec 2026 tracker post lists it in S31 Split 2; another source says it is excluded from S31 standard pubs |
| Olympus | S07, 2020-11-04 | Variant: Season 27 rework (2025-11-04, "live variant") | corroborated (date from memory / season start; not independently dated) | Out of the S31 standard rotation; Wildcard rotation/limited (one source) |
| Storm Point | S11, 2021-11-02 | Variant: "Map Update 2" version (2023-10-31; contents not retrieved) | corroborated; independent check CONFIRMED | In the S31 rotation |
| Broken Moon | S15, 2022-11-01 | None registered | corroborated; independent check PARTIALLY_CONFIRMED (one outlet's "Nov 2023" was judged wrong) | In the S31 rotation |
| E-District | S22, 2024-08-06 (year inferred from the season window) | Variants: E-District Night (S31, 2026-11-03; 3rd-party) | corroborated; independent check CONFIRMED | In the S31 rotation (Night and day versions) |

**Release cadence (calculated from the dates above, not a design statement).** The gaps between consecutive BR map releases are 239 days (Kings Canyon to World's Edge), 400 (to Olympus), 363 (to Storm Point), 364 (to Broken Moon) and 644 (to E-District). As of 2026-12-18 it has been 864 days since E-District, and the database holds no later new BR map. Kings Canyon Evolved, announced for Season 32, is a major update to an existing map. A third-party review described E-District as the first new BR map since Broken Moon (3rd-party, Dot Esports, via the maps row).

**Registry conflicts to keep in mind.**

- *Storm Point "Map Update 2."* This variant row has the same date as the Season 19 Storm Point rework (2023-10-31). The registry does not say they are the same change. The row records only that an interactive-map key for "Map Update 2" exists (3rd-party).
- *Encore (Arenas).* The `maps` row places Encore in S11 (recall-unverified, "season uncertain"). The `events` row for Monsters Within (S10) says Encore reportedly launched with that event (3rd-party). The two are inconsistent and unresolved.
- *Kings Canyon post-launch updates.* The variant row says only the existence of an EA "season-8-map-updates" URL was retrieved. The `map_changes` and `map_pois` tables carry specific Season 8 changes labelled official from that same URL (section 6.3). Treat those specifics as official-labelled but thinly evidenced.

## 6.3 Map updates and point-of-interest changes

### 6.3.1 Update history

The table lists the dated map changes retrieved, oldest first. Each row is a retrieved change, not a complete list. The S00-S02 and S09-S26 stretches are sparse (within them rows exist only for S02, S10-S13 and S19), which reflects retrieval and not necessarily stability. Most S02-S12 rows and the S30 row were relayed from other research agents' search summaries and not re-retrieved, so "official" there means an official URL surfaced, not that the full text was read. Rows labelled "inference" are the database's own reading.

| Date (season) | Map | Change as recorded | Evidence |
|---|---|---|---|
| 2019-07-02 (S02) | Kings Canyon | Areas damaged by leviathans and EMP; Shattered Forest replaced by Nesting Grounds ("per wiki") | official for the Kings Canyon changes ([patch notes](https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends-season-2-patch-notes---722019/9458102)); the specific POI swap is 3rd-party (wiki) |
| 2019-10-01 (S03) | World's Edge / Kings Canyon | World's Edge becomes the only playable BR map; Kings Canyon removed from playlists | official ([patch notes](https://forums.ea.com/blog/apex-legends-game-info-hub-en/season-3-meltdown-patch-notes/9458756)) |
| 2019-10-15 (S03) | Kings Canyon | Twilight "creepy" version appears as an event map while the map is otherwise off the playlists | corroborated |
| 2020-01-14 (S03) | Kings Canyon | "After Dark" night variant in the Grand Soiree arcade LTM rotation | official |
| 2020-02-04 (S04) | World's Edge | Planet Harvester placed at the map centre; Capitol City split into Fragment West and East by a lava fissure; stuck-spot fixes | official ([EA help page](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/)) |
| 2020-03-20 to 03-23 (S04) | Kings Canyon | Season 2 version returns for a practice weekend before ranked split 2 | 3rd-party |
| 2020-04-07 (S04) | Kings Canyon / World's Edge | Permanent rotation between the two begins with the Old Ways event; Duos becomes permanent | official ([patch notes](https://forums.ea.com/blog/apex-legends-game-info-hub-en/the-old-ways-event-patch-notes/9461213)) |
| 2020-06-23 to 07-07 (S05) | Kings Canyon | Lost Treasures event: Crypto's Map Room takeover | official |
| 2020-08-18 (S06) | World's Edge | Redesigned alongside the Replicator crafting system (update 1.43 coverage); an Aug 20 hotfix cut Devotion, Turbocharger and gold helmet/backpack/knockdown-shield spawn counts on this map. Which POIs were redesigned was not retrieved | 3rd-party |
| 2020-10-22 to 11-03 (S06) | Kings Canyon | Shadow Royale trios LTM played on Kings Canyon After Dark | (DISPUTED); the row's note describes the dispute as a version-number conflict across outlets, not a date conflict |
| 2020-11-04 (S07) | Olympus / Kings Canyon | Olympus added; Kings Canyon vaulted from BR rotation; World's Edge kept | official ([patch notes](https://ea.com/games/apex-legends/news/ascension-patch-notes)) |
| 2021-02-02 (S08) | Kings Canyon | "Mayhem" overhaul: ship crash site in the north; flooding turns Slum Lakes into Spotted Lakes; observation towers and explosive holds added. A Feb 10 hotfix fixed explosive-hold errors that left players stuck underground | official ([EA map-update post](https://www.ea.com/en-au/news/season-8-map-updates)) |
| 2021-08-03 (S10) | World's Edge | "Talos Reborn" update (no detail retrieved) | official |
| 2021-11-02 (S11) | Storm Point / World's Edge | Storm Point added; BR rotation reported reduced to Storm Point and World's Edge (single source) | 3rd-party |
| 2022-02-08 (S12) | Olympus, Storm Point, Kings Canyon | Olympus only for the first regular-queue week, then Storm Point and Kings Canyon added; ranked split 2 on Kings Canyon (April 2022) | 3rd-party |
| S12 (no date) | Olympus | An Olympus map-update article exists under a Defiance slug; contents not retrieved | recall-unverified |
| S13 (no date) | Storm Point | New POIs and IMC Armories; details not retrieved | 3rd-party |
| 2023-10-31 (S19) | Storm Point | "Energized" rework: about 40% of the map adjusted; overall footprint reduced, mainly north and coasts | corroborated ([coverage](https://videogames.si.com/guides/apex-legends-ignite-storm-point-changes)) |
| 2025-11-04 (S27) | Olympus | Rework: four new POIs per EA, updated lore, extra ziplines, Trident barrier removals (details in 6.3.2) | official for the headline ([EA](https://www.ea.com/games/apex-legends/news/amped-game-updates)); 3rd-party for the specifics |
| 2026-04-03 (S28) | Storm Point | Pulled from all rotations for crash issues, then restored (from the maps row's evidence note; no separate rotation row) | corroborated (row label) |
| 2026-08-04 (S30) | World's Edge | Night-time rework: three new POIs (names differ by source), Sorting Factory returns, Big Maude merged with Landslide | (DISPUTED) ([source](https://insider-gaming.com/apex-legends-season-30-marked-update-early-patch-notes-bloodhound-loba-rampart-buffs-worlds-edge-map-changed/)) |
| 2026-11-03 (S31) | All maps | Lighting pass: updated lighting and materials, standardised world lighting, reworked fog, slower auto-exposure adaptation | corroborated |
| 2026-11-03 (S31) | E-District Night | Lighting pass lifting deep shadows, adding localised fixtures and cutting visual noise | corroborated |
| 2026-11-06 to 11-25 (S31) | E-District | Night version reported removed from all rotations and replaced by the day version; an improved Night reportedly returned 2026-11-25. Reason not retrieved | (DISPUTED) |
| 2026-11-03 (S31) | Not stated (map-wide mechanic) | Strongholds added: a structure that airdrops near mid-game alongside Care Packages and Replicators | official ([Cipher patch notes](https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends%e2%84%a2-cipher-patch-notes/13845884)) |
| Announced for S32 (about 2027-02-10, unconfirmed) | Kings Canyon | "Kings Canyon Evolved": new, redesigned and updated POIs. Skull Town and Thunderdome returning is a leak only | 3rd-party; future-dated, not history |

**Two statements that pull against each other.** A `map_changes` row marked UNAVAILABLE says there is no evidence of an official or live World's Edge night version, and that a 2020 leak was debunked by dataminers (only Kings Canyon had night variant files). The Season 30 "night" rework above comes from third-party coverage, and the EA "Marked" patch-notes URL surfaced but was not read. The database cannot say whether the Season 30 description is accurate, so it stays (DISPUTED). Earlier World's Edge versions between S03 and S30 are not enumerated.

### 6.3.2 POI changes

![Point-of-interest changes by map: rows in map_pois.csv.](../figures/F15_map_poi_changes.png)

The 61 POI rows break down by retrieval quality. Of them, 27 are recall-unverified (16 Kings Canyon and 11 World's Edge launch-layout names, "believed present"), 10 are 3rd-party, 10 corroborated, 8 official, 4 (DISPUTED) and 2 UNAVAILABLE. **Most of the visible POI volume in the figure is therefore launch-layout names written from memory, not documented changes.** The counts per map in the figure should not be read as how often each map changed.

| Map | POI rows | What the sourced rows record | Evidence |
|---|---:|---|---|
| Kings Canyon | 22 | Season 2: Shattered Forest removed, Nesting Grounds added. Season 5: Map Room (Crypto takeover). Season 8: Slum Lakes flooded and renamed Spotted Lakes; ship crash site added in the north | official (Season 5, Season 8); 3rd-party (Season 2 POI rows) |
| World's Edge | 19 | Season 4: Capitol City split into Fragment West and East; Planet Harvester added at the centre. Season 30: Sorting Factory returns, Big Maude and Landslide merged, three new POIs with unresolved names (candidates: East Village, Tree Settlement, War Camp, Climatizer) | official (Season 4); (DISPUTED) (Season 30) |
| Olympus (Season 27) | 8 | Somers University added on the map edge, replacing Orbital Cannon; Elysium relocated; Gravity Engine replaces Energy Depot; Hammond Labs loot cooldown 45 s to 90 s; extra ziplines around Bonsai Plaza; a new unnamed camp between Hammond Labs and Somers University; several Trident barriers removed | 3rd-party (Sportskeeda) on every POI row; the matching Bonsai Plaza zipline row in `map_changes` is corroborated by EA |
| Storm Point (Season 19) | 10 | Antenna rebuilt as Wattson's Pylon (a town takeover); ZEUS Station replaces High Point; CETO Station added as a new central hot drop; Devastated Coast and Echo HQ added (details not retrieved); Lightning Rod reduced in size and absorbs Thunderwatch; Forbidden Zone added in the central area with prowlers fully removed | corroborated |
| Broken Moon | 1 | Placeholder "POIs (unenumerated)"; no POI change retrieved | UNAVAILABLE |
| E-District | 1 | Placeholder "POIs (unenumerated)"; no POI change retrieved | UNAVAILABLE |

Two count conflicts are on record. EA's Olympus announcement says four new POIs, but only three named POIs were found (Somers University, Gravity Engine, the unnamed camp). The Season 30 World's Edge POI names differ by outlet.

## 6.4 Rotations

Rotation rows are episodic. The 61 rows break down by playlist as pubs 26, ranked 16, ALGS 14, Mixtape 4 and LTM 1; by label they are 3rd-party 26, UNAVAILABLE 12, official 9, (DISPUTED) 7, corroborated 6 and estimate 1. They do not form a continuous season-by-season record, and nothing in the database gives per-map playtime shares or how long each map stayed live between S12 and S31.

| Period | Pubs or ranked map availability as recorded | Evidence |
|---|---|---|
| 2019-02-04 to 2019-10-01 | Kings Canyon as the only BR map (structural inference from "Season 3: World's Edge only") | 3rd-party |
| 2019-10-01 to 2020-04-07 | World's Edge the only BR map for much of S03-S04, apart from event/LTM appearances and a 2020-03-20 to 03-23 practice weekend. Whether Kings Canyon was in pubs in February 2020 is unresolved | official |
| 2020-04-07 to 2020-11-04 | Permanent World's Edge / Kings Canyon rotation | official |
| 2020-11-04 to 2021-02-02 | Kings Canyon vaulted; World's Edge and Olympus | official |
| S11 launch (2021-11-02) | Reported as Storm Point and World's Edge only (one source) | 3rd-party |
| S12 launch (2022-02-08) | Olympus only for week 1, then Storm Point and Kings Canyon added; exact add date not retrieved | 3rd-party |
| S18 (2023-08-08) | Broken Moon, Kings Canyon, Olympus (World's Edge absent) | 3rd-party |
| S21 (2024-05-07) | Broken Moon, Kings Canyon, World's Edge | 3rd-party |
| S31 (2026-11-03) | Broken Moon, Storm Point, E-District (Night) in both pubs and ranked. A tracker describes a fixed cycle of Broken Moon, Storm Point, E-District, about 1 h 30 min per map in pubs and about 4 h 30 min in ranked. Kings Canyon, World's Edge and Olympus are out of rotation (World's Edge status (DISPUTED), see 6.2) | corroborated (launch pool); 3rd-party (cycle and durations, [tracker](https://metabot.gg/en/apex-legends/map-rotation)) |

Ranked map assignments are retrieved for only part of the early record: World's Edge only for Ranked Series 2 (S03; 3rd-party); Kings Canyon for Series 3 split 2 (3rd-party); S05 split 1 Kings Canyon (official) and split 2 World's Edge (3rd-party); S06 split 1 World's Edge and split 2 Kings Canyon; S07 split 1 Olympus and split 2 World's Edge; S08 split 1 Kings Canyon then Olympus (the S06-S08 rows are official, but the S06 and S07 split-change dates were not retrieved); and S12 split 2 on Kings Canyon (estimate, April 2022). Those rows say nothing about ranked populations, and ranked systems are not comparable across seasons.

**Competitive map pools (ALGS) are a separate concept.** The Year 5 Championship (Sapporo, 2026-01-15 to 01-18) pool is recorded as World's Edge, Storm Point, E-District and Olympus. Olympus replaced Broken Moon, announced 2025-11-23, and pros were reported unhappy (corroborated; independent check CONFIRMED for the replacement). One row records the map count as (DISPUTED), with older sources saying three and newer sources four. The deciding game of that Championship was on Storm Point (3rd-party; independent check PARTIALLY_CONFIRMED). Broken Moon did not feature in the ALGS 2025 season after the PLQ (3rd-party). **No Year 6 map pool and no per-split ALGS map-use history were retrieved** (UNAVAILABLE). The competitive chapter covers the ALGS data in full.

**Not retrieved:** the S31 Split 2 (about 2026-12-15) ranked map rotation (UNAVAILABLE); the S31 Mixtape map rotation (UNAVAILABLE); pubs and ranked map order after the launch cycle (trackers disagree on which map is live, but agree on the three-map pool); and rotation start/end dates before S31 for Broken Moon, Storm Point and Olympus.

## 6.5 Arenas, Control and training maps (not Battle Royale)

These are kept separate because they are modes' cut-out arenas, not BR maps, and many have no verified season.

| Group | Maps in the registry | Season placement | Evidence |
|---|---|---|---|
| Arenas (12 rows) | Party Crasher, Phase Runner, Artillery (Kings Canyon cut), Thermal Station (World's Edge cut), Golden Gardens (Olympus cut) | S09 (Arenas launch rotation) | corroborated ([Dot Esports](https://dotesports.com/apex-legends/news/here-are-all-the-playable-maps-for-apexs-arenas)) |
| | Hillside Outpost (Kings Canyon cut), Dome (World's Edge cut), Oasis (Olympus cut) | S10 | corroborated |
| | Overflow | S10, "season uncertain" | estimate |
| | Encore, Drop Off, Habitat 4 | S11, S11, S12; "season uncertain" | recall-unverified |
| Control (6 rows) | Hammond Labs (Olympus), Barometer (Storm Point) | S12 (Control LTM debut); sources contradict whether two or three-plus maps debuted | 3rd-party |
| | Caustic Treatment (Kings Canyon), Lava Siphon (World's Edge), Production Yard (Broken Moon), Thunderdome | No season retrieved; some listed through collection events or the S31 Mixtape table (single source); the Production Yard row's S31 Mixtape listing sits uneasily with the `game_modes` note that Production Yard left Control in the Feb 2025 patch, and the database does not reconcile them | 3rd-party |
| Training (2 rows) | Firing Range; training area (tutorial) | Firing Range: release season not established; training area: S00 (2019-02-04) | recall-unverified |

The `game_modes` Arenas row also lists a "drill-site" map that has no `maps` row. Arenas as a permanent mode ended on 2023-02-14 (section 6.9). The maps rows say Arenas was revived as an LTM in May 2025 (Overflow, Drop Off, Encore), and that none of the Arenas maps is in the S31 Mixtape per one source.

## 6.6 What the data says about map design and play

Design impact is reported here only where a row states it. Nothing in the database links a map to pick rates, win rates, kill rates, drop distribution or engagement: those fields are not populated for maps. The `gameplay_implication` column is filled for 30 of the 40 map-change rows, but some of those statements are explicitly marked inference by the database's own researchers, and the rest are developer-stated goals or plain descriptions.

| Map and change | What the row says | Who said it / label |
|---|---|---|
| Olympus, S27 | Goal: to ease chokes caused by limited traversal and steep elevation, with updated lore and four new POIs | Developer-stated intent; official ([EA](https://www.ea.com/games/apex-legends/news/amped-game-updates)) |
| Storm Point, S19 | Goal: a smaller map and more active casual play without hurting competitive balance (developer intent per coverage). Footprint reduced mainly north and coasts; no area figure retrieved | Corroborated (coverage of developer intent) |
| Storm Point, ZEUS Station | Symmetrical POI intended to make dropping on the high side more viable | Developer intent per coverage; corroborated |
| Storm Point, Forbidden Zone | Prowlers fully removed to make it a more appealing landing spot | Developer intent per coverage; corroborated |
| S31 Strongholds (map-wide mechanic; the row names no specific map) | Reported rationale from the BR Systems Lead: address recent loot inflation by consolidating mid-game map clutter into one contested spot | 3rd-party, secondhand ([Mixed News](https://mixed-news.com/en/apex-legends-season-31-akimbo-wingman-strongholds-lifeline/)) |
| S31 lighting pass | Intent stated for E-District Night: make night-map fights readable and make silhouettes stand out | Corroborated for the change; the effect on engagements is the database's inference |
| World's Edge, S04 | Central Harvester and split Fragment create a contested centre and fewer single large drops | inference, "not sourced" |
| Kings Canyon, S08 | Explosive holds create destructible terrain; towers add elevated sightlines | inference, "not sourced" |

Stronghold mechanics as retrieved: a single high-tier loot spot, locked until a team captures it by controlling the zone around it; contested progress when multiple teams are in the zone; capture grants a level up; landing crushes players and objects beneath it and drops up to 4 indestructible barriers and 2 Hardlight frames when space allows (3rd-party; the existence and mid-game airdrop timing are official).

What is **not retrieved**: how any map's size, verticality, traversal or POI layout affected fights, drop patterns, rotations or legend selection; map-level pick or win rates; and developer rationale for the World's Edge Season 6 and Season 30 reworks, the Kings Canyon Season 8 overhaul and the Broken Moon and E-District designs. A reader who wants "which map suits which Legend" will not find a sourced answer in this database.

## 6.7 Events

### 6.7.1 Registry and taxonomy

The `events` table holds 51 rows. The analysis registry used for statistics holds 42, with 36 having both a start and end date. The analysis identifies 21 seasons with at least one event, from S01 to S31. Events in the table exclude season launches and season names: correction C030 removed "Overdrive" (Season 29's name, "Overclocked" on EA) and C031 removed the Season 31 launch row. The nine-row difference matches the nine UNAVAILABLE placeholder rows that the analysis excludes (`evidence_quality`: 51 rows, 9 placeholders, 42 assessable); the analysis files do not list them by name. The table does contain placeholder, candidate and duplicate rows kept so gaps stay visible. For example, the Street Fighter 6 crossover and the 3rd Anniversary each appear under two ids.

![Event frequency and classification. Classifications are kept as published at the time; nothing is retro-labelled.](../figures/F04_events.png)

The `official_classification` field is meant to carry the wording used at the time. In practice the note on each row shows where the wording came from: an EA URL slug or page title (strongest), a third-party headline, or a wiki/Fandom category (weakest). The table groups the verbatim labels for readability. The grouping is the database's own and is inference, not an official taxonomy.

| Label as recorded (verbatim family) | Events carrying it | Source of the wording |
|---|---|---|
| "Limited-time event" | Legendary Hunt (S01, 2019) | EA URL slug `legendary-hunt-event-june-2019`; coverage calls it the first limited-time event; "LTE" in a PC Gamer headline; event CORROBORATED, with an independent check UNVERIFIABLE |
| "Collection Event" | Iron Crown (EA slug "iron-crown-collection-event"), Fight or Fright 2019, Lost Treasures, Raise Hell ("Halloween collection event" in the recorded label, EA title "Rev your shells in the Raise Hell Event"), Genesis, Evolution, Awakening, Celestial Sunrise, 4th Anniversary, Imperial Guard, Techno Terror, Temporal Chaos (EA page title), Fight Force (EA title is "Fight Force Event"; "collection event" is in a Sportskeeda URL), 5th Anniversary (GameSpot headline) | Mixed: EA slug or title for Iron Crown and Temporal Chaos; wiki or headline for most others |
| "Milestone Collection Event" | Space Hunt, Galactic Games | The Space Hunt note says the official wording was not visible in the retrieved text, and the label equals the unverified draft label. Treat it as unconfirmed wording; the dates and heirloom for Space Hunt are official |
| "Themed Event" / "Themed event" | Grand Soiree, The Old Ways, Holo-Day Bash 2019 and 2020, Fight or Fright 2020 and 2022, Monsters Within, Post Malone ("Themed Event (crossover)") | Fandom category or draft label |
| "Event" | Winter's Haunt (EA title "Face the Frost in the Winter's Haunt Event"), Haute Shot, Merry Mayhem, Winter Wipeout; "Event (+ midseason patch)" for Aftershock; "Event / LTM return" for Winter Express 2026 | EA titles or the recorded label |
| "Anniversary event" | 6th (EA title "Celebrate 6 Years of Apex"), 7th (EA slug `7-year-anniversary`; the name "Seven Legendary Years" is unconfirmed), 3rd; the 2nd (2021) is unconfirmed | EA title or slug for the 6th and 7th; label unverified for the 2nd and 3rd |
| "Crossover event" | Apex Legends VS Street Fighter 6; Final Fantasy VII event ("unverified label") | Recorded label |
| "Store sale" | End of Year Sale 2023; Fight or Fright Sale 2025 | Not events in the collection sense; kept so sales are not mistaken for events |
| "Mid-season update event" / "Season event / progression event (UNVERIFIED wording)" | Future Icons (S25 midseason); Death By Design (49 days, S25) | Summary wording; the independent check found nothing for Death By Design |
| "unknown (wiki major event)" / "Major event (wiki)" / "unknown (listed as Season 2 event on wiki)" | Void Mercenaries, Beast Mode, Wild Iron; Voidwalker | Names come from an unverified draft catalog or a wiki list; no retrieved source for the first three |
| No label | Candidate rows (Holo-Day Bash 2021/22, Fight or Fright 2023, Halloween 2026) | Existence unverified |

By evidence label the 51 event rows are 3rd-party 18, corroborated 9, official 9, UNAVAILABLE 9, recall-unverified 5 and (DISPUTED) 1. The data does not show a single classification scheme: the word "Event" appears on its own only in recent seasons, and "Collection Event" is the most common formal label. A Fandom-based label is not evidence that EA used the word.

### 6.7.2 Evolution of event formats (as the rows record it)

The rows support a descriptive sequence, not a causal account. Each item below is what a row says. The reading that the format "evolved" is the database's descriptive grouping (inference).

1. **2019 (S01-S03): the template.** Legendary Hunt (2019-06-04 to 06-18, corroborated) is described as the first limited-time event, with event-exclusive challenge loot and a closed Apex Elite Queue for top-5 squad finishers that ran past the event end (3rd-party). Its Season 1 Battle Pass reward ("Honored Prey" R-301 skin) came with the Season 1 Battle Pass (official). Iron Crown (2019-08-13 to 08-27; the month is confirmed by the EA slug, the exact dates were not directly retrieved) is recorded as the first Collection Event and first heirloom (Bloodhound), with 24 collection items from 700-Apex-Coin packs (about $7 each, 3rd-party; the registry's own calculation of 24 x 700 = 16,800 coins is a consistency check, not a sourced total). Headlines emphasised its price and monetisation (3rd-party headlines only; the EA forum thread's content was not read).
2. **2019-2020: themed events with LTMs and map takeovers.** Grand Soiree (2020-01-14 to 01-28) carried the Gold Rush Duos LTM (2020-01-14 to 01-16). The Old Ways (2020-04-07 to 04-21) coincides with the permanent World's Edge / Kings Canyon rotation and Duos becoming permanent (official, map_changes). Lost Treasures (2020-06-23 to 07-07) carried the Crypto Map Room takeover on Kings Canyon (official) and a Mirage heirloom (3rd-party).
3. **2021-2023: heirloom collection events.** Genesis (Revenant), Evolution (Rampart), Awakening (Valkyrie) and Imperial Guard (Wraith) are recorded with heirloom sets (3rd-party, wiki). Monsters Within (2021-10-12 to 11-02) is recorded as having no heirloom but 40 event-exclusive items, including four new Legendary skins (corroborated). Celestial Sunrise (2023-01-24 to 02-07) is recorded as using a Peacekeeper skin set as its full-collection reward in place of a Mythic or heirloom. One outlet reported the full-collection cost at about USD 170 and another a USD 160 skin, so the price is unresolved (the reward row is (DISPUTED); the event row itself is 3rd-party); a GameSpot headline says "Players Are Furious" (headline only).
4. **2024: universal and Mythic rewards.** Space Hunt (2024-09-17 to 10-08) introduced a universal (non-Legend-specific) Mythic melee heirloom, Serpent's Sting (official), and the Knockout LTM. Temporal Chaos carried a Bangalore heirloom and 24 items purchasable with Apex Coins or Crafting Metals (official). Winter's Haunt carried a Bloodhound heirloom and the Winter Express LTM, with a 150 Heirloom Shard milestone (official). Techno Terror offered a Mythic Pathfinder Prestige skin as its final reward (3rd-party).
5. **2025: free-reward and Prestige-skin variants, event-branded midseason updates.** The 6th Anniversary (event row corroborated) offered 36 items at Legendary or above with a Mythic R-301 skin (both official) and free daily-challenge rewards (3rd-party). Fight Force's top reward is a Prestige skin for unlocking all items (official), and Raise Hell's is a Prestige skin as well (official). Galactic Games added a second universal melee heirloom (Grand Slam Bat; official) and, per a headline-level source, new movement abilities including wall running during the event (3rd-party). Future Icons is recorded as an S25 midseason update event and Haute Shot as a following S25 event; they carried Arenas: Duels LTMs (3rd-party). The Street Fighter 6 crossover (2025-09-22 to 10-13) is recorded with 8 Iconic skins and an Olympus Remix map (3rd-party; both details sit on the (DISPUTED) row, the Olympus Remix on a Gfinity headline only). The registry holds this event twice, and the (DISPUTED) row exists because a search summary printed the year 2026. The 2025 reading rests on ordering inference.
6. **Late 2025-2026: a free-to-all event, a community tracker and an all-Legends ability.** Merry Mayhem (2025-12-16 to 2026-01-06) is recorded as free for all players, with a Winter Olympus Wildcard mode and three new Wild Cards (official dates; "free" is one outlet, 3rd-party). The 7th Anniversary (2026-02-10 to 03-10) lets up to four Legends be unlocked permanently through a community-made reward tracker (corroborated; the named Legends come from one outlet). Aftershock (2026-03-31 to 04-21) is recorded as granting all Legends a new ability, with a Hemlok Breach elite weapon and a Fuse Prestige skin (official dates; the gameplay and reward details are 3rd-party). Winter Express returned 2026-12-08 to 2027-01-05 (corroborated, with the end date still in the future at the as-of date).

**Limits of the reward rows.** By the `acquisition` field the 62 reward rows are 13 pack, 10 free, 9 other, 5 paid, 5 craft, 5 prize-track and 15 blank (UNAVAILABLE placeholders for events without retrieved rewards). The reward table therefore cannot support a statement of the share of events that were free, paid or craftable. Pricing rows are sparse: the only crafting-cost row marked official is the standard cost list (common 30, rare 60, epic 400, legendary 1,200 Crafting Metals; EA help centre). A third-party guide's higher event-item costs conflict with it and are (DISPUTED). The only retrieved universal-heirloom total (29,500 Apex Coins) belongs to the older Shadow Society event and is not a modern figure.

### 6.7.3 Event-linked LTMs and gameplay changes

`event_gameplay_changes` holds 37 rows. Seventeen are UNAVAILABLE placeholders and 20 carry content, with 5 official, 1 corroborated and 14 3rd-party. The retrieved content is mostly LTMs attached to events:

| Event | Linked mode or change | Evidence |
|---|---|---|
| Legendary Hunt (S01) | Apex Elite Queue (closed queue for top-5 finishers) | 3rd-party |
| Iron Crown (S02) | Solos LTM | 3rd-party |
| Monsters Within (S10) | Shadow Royale; Encore Arenas map | 3rd-party |
| Celestial Sunrise (S15) | Hardcore LTM announced alongside (rules unspecified) | 3rd-party |
| Space Hunt (S22) | Knockout: 60 players, 20 squads, squads capture zones and collect Evo for points; the five lowest-scoring squads are eliminated after each round; universal heirloom with an in-match kill counter (max 5) | corroborated; 3rd-party |
| Temporal Chaos (S22) | Straight Shot Revival; an Akimbo TDM variant | official |
| Winter's Haunt (S23) | Winter Express returns | official |
| Raise Hell (S26) | Wildcard Trios | official |
| Other 2024-2026 events | Trick & Treat Trios Revival (Techno Terror); Mythic Mayhem Royale (6th Anniversary); EPG Extreme (Fight Force); Arenas: Duels; wall-running movement (Galactic Games); Winter Olympus Wildcard (Merry Mayhem); all-Legends ability (Aftershock) | 3rd-party |

Events are the first appearance of several LTMs in the registry. That is a fact about where the rows place them, not a statement about why events exist.

## 6.8 Event durations

![Event duration comparison: only events with documented start and end dates.](../figures/F05_event_durations.png)

The analysis computes duration as end date minus start date for the 36 events with both dates: mean 19.6 days (bootstrap 95% interval 17.5 to 22.0), median 21, minimum 14, maximum 49, standard deviation 6.9. The distribution is highly clustered: 15 events at 14 days, 15 at 21, 4 at 28, one at 20 and one at 49.

Four caveats apply and the headline figures should be read with them.

- **The 36 rows are not 36 clean events.** They include two store sales (End of Year Sale 2023; Fight or Fright Sale 2025), the Street Fighter 6 crossover counted twice (two rows with identical dates, one (DISPUTED)), and Holo-Day Bash 2019, whose 28-day window rests on dates "from memory only" (recall-unverified). Removing those four rows gives n=32, mean 19.2, median 21, with the same range (the chapter's own calculation from the rows).
- **Some windows are weakly supported.** Winter's Haunt and Techno Terror carry end dates in the table, but their evidence notes say the exact start/end or end date was not confirmed or was unavailable. Death By Design (49 days, 2025-05-06 to 06-24) has unverified wording, and the independent check found nothing. Winter Express 2026 ends in the future (2027-01-05), so its 28 days is a scheduled window.
- **Fifteen event rows (51 minus 36) have no start/end pair:** among them Temporal Chaos, Void Mercenaries, Beast Mode, Wild Iron, the 5th Anniversary, the 2nd and 3rd Anniversaries, Fight or Fright 2020 and 2022, Holo-Day Bash 2020 and Halloween 2026 (leak only), plus candidate rows. Events recorded for S06-S08, S11-S12 and S14 have no dates, and 2022 has a single dated event, so those years are under-represented.
- **Event windows are not engagement windows.** The data records when something was announced to run, not how many people played it.

Descriptively, and only for the 32 events that have documented windows after the four removals above, the 15 dated events from 2019 to 2023 are mostly 14-day windows (13 of 15, the other two being 21 days), while the 17 dated events from 2024 to 2026 are mostly 21-day windows (12 of 17, with one 14-day, one 20-day, two 28-day and one 49-day window). This is the chapter's own tabulation of the documented windows (inference). It may reflect real scheduling, retrieval bias or the different quality of sources, and the data cannot separate these. It is not evidence that longer windows changed anything.

Event counts per season in the analysis (S26 has six, S03, S19, S22, S24 and S25 have three each) reflect the research run's retrieval, and S26's six include a store sale, a recall-unverified name and the Street Fighter 6 crossover counted twice. They should not be read as event cadence.

## 6.9 Game modes

### 6.9.1 Registry and timeline

![Game-mode introduction and removal timeline: modes with documented introduction and removal or continuing status.](../figures/F06_game_mode_timeline.png)

The `game_modes` table has 36 rows: 18 LTM, 8 permanent, 5 returning, 4 discontinued and 1 with no status. By label they are 3rd-party 20, UNAVAILABLE 5, corroborated 4, recall-unverified 3, official 3 and (DISPUTED) 1. The analysis registry counts 31 modes (8 permanent, 16 LTM, 2 discontinued, 5 returning), excluding the 5 UNAVAILABLE rows. **No mode has a populated popularity or engagement note** (all 30 notes read UNAVAILABLE), and only 4 modes carry any developer rationale at all (Arenas, Mixtape, Control, Team Deathmatch). Seven rows in `game_mode_changes` exist. Four are recall-unverified or inference, three are UNAVAILABLE, none has a source URL, and **all seven record the developer rationale as UNAVAILABLE**.

### 6.9.2 Core and playlist modes

| Mode | Introduction and removal as recorded | Rules as recorded | Evidence and caveats |
|---|---|---|---|
| Battle Royale Trios | 2019-02-04 (S00), still permanent | 3 per squad; 60 players, 20 squads (lobby size from memory) | recall-unverified |
| Duos | Date not retrieved; became permanent 2020-04-07 per the Old Ways map-change row | 2 per squad | official for "became permanent" (map_changes); the mode row is 3rd-party; change row on Duos/Solos moves is UNAVAILABLE |
| Solos | 2019-08-13 (S02), Iron Crown LTM | Individual play | 3rd-party; independent check NOT_CHECKED |
| Ranked Leagues (BR) | 2019-07-02 (S02) | Rules vary by season (see the ranked chapter); from S31, matches with Diamond+ players run a Legend ban phase and Drop Zone deployment, and a 2-ban count is third-party and unconfirmed by EA; Split 2 began 2026-12-16 per the row's note (elsewhere in the database the reset is given as about 2026-12-15, unverified) | official (EA help page). Correction C020 fixed an erroneous 2026-11-03 intro date |
| Arenas | 2021-05-04 (S09) to 2023-02-14 (S16 launch) | 3v3 round-based | corroborated; independent check PARTIALLY_CONFIRMED (the S09 launch was confirmed only at month level) |
| Team Deathmatch | 2023-02-14 (S16); a 3-week standalone run, then Mixtape | Not retrieved in detail | corroborated; independent check CONFIRMED |
| Mixtape | 2023-03-07 (S16) | Rotating playlist cycling Control, Gun Run and TDM; no ranked mode at launch | 3rd-party. The separate change row for Mixtape says the intro season was not recalled with confidence |
| Control | 2022-02-08 (S12) as an LTM, later a Mixtape member | The row's note calls it a 9v9 respawn mode | official; independent check CONFIRMED. Maps changed in the Feb 2025 midseason patch (Lava Siphon and Caustic Treatment in; Hammond Labs and Production Yard out). The row's `status` field says LTM while its rules note places it in the Mixtape rotation, and the database does not reconcile the two |
| Gun Run | Intro date not retrieved | Kill-based weapon progression; Feb 2025 patch changed its maps (The Core, Estates and Wattson's Pylon removed) | 3rd-party |
| Wildcard | 2025-08-05 (S26) | Auto-looting, reduced loot pool, about 15-minute matches, no RP or stat impact | official ([EA](https://www.ea.com/en/games/apex-legends/apex-legends/news/game-update-wildcard)). The `rules_summary` field still carries the boilerplate "Catalog-draft LTM name; existence and rules not verified"; this chapter uses the evidence note instead |
| Training / Firing Range | 2019-02-04 (S00) | Solo practice area with target dummies, weapon swapping and Legend tryouts | recall-unverified; non-competitive |

### 6.9.3 Limited-time and event modes

| Mode | What the registry holds | Evidence |
|---|---|---|
| Shadowfall | 2019-10-15 (S03), Fight or Fright 2019 | corroborated |
| Gold Rush Duos | 2020-01-14 to 01-16 (Grand Soiree) | 3rd-party |
| Shadow Royale | The row's intro date (2021-10-12) is the Monsters Within event start, not the mode's. The independent check says the mode first appeared in 2020 and the 2021 run was 2021-10-26 to 11-02 | (DISPUTED); independent check CONTRADICTED |
| Straight Shot | S20-linked ("faster BR LTM tied to Breakout"); a Revival version appears at S22 via Temporal Chaos | corroborated; official for the S22 Revival |
| Knockout | 2024-09-17 to 10-08, the Space Hunt window; no Knockout-only dates found | 3rd-party; independent check PARTIALLY_CONFIRMED |
| Bot Royale | Named in an S22 season-context row (official); XP cap removed in S28 | 3rd-party (mode row) |
| Launch Royale | S23 throwback LTM (From the Rift) | 3rd-party |
| EPG Extreme | 2025-04-15 to 04-28 (wiki), inside Fight Force | 3rd-party |
| Arenas: Duels | 1v1 LTM from 2025-06-24 (Future Icons); "with abilities" 2025-07-15 to 08-05 (Haute Shot) | 3rd-party |
| Arenas (LTM return) | 2025-05-06 to 05-19 (a 13-day window); the S25 season id is inferred | 3rd-party |
| Winter Express | Returned with Winter's Haunt (official), again 2026-12-08 to 2027-01-05; three squads, train control (lobby of 9) | official; 3rd-party for the rules |
| Name and one-line wiki description only | Lockdown, Armed and Dangerous, Flashpoint, Three Strikes, Hardcore Royale, Deja Loot (listed twice under two ids, one recall-unverified) | 3rd-party or recall-unverified; the rows themselves say existence and rules were not verified, and dates and maps were not retrieved |
| Searched, not found | Bounty Hunt, "Wild Frontier" LTM, Diamond Goliath Match (named in one hotfix list), the 2026 Arenas status and a developer rationale for the 2025-2026 Control/Mixtape changes | UNAVAILABLE |

### 6.9.4 Developer rationale: what is on record

Only four modes have anything labelled as rationale, and all of it is secondhand or thin.

- **Arenas.** The design director was reportedly quoted as saying Arenas was not achieving its goal as a place to practise the combat loop with less pressure than BR, and that Season 16 was refocused on evolving core gameplay. The primary quote was not retrieved. Developers were quoted on a return only as "We're looking at it" (3rd-party, [Charlie Intel](https://charlieintel.com/will-arenas-return-to-apex-legends/228801); [PCGamesN](https://www.pcgamesn.com/apex-legends/season-16-tdm-arenas) also covers the sunset).
- **Team Deathmatch and Mixtape.** TDM is recorded as the replacement for Arenas as a combat-practice mode, and Mixtape as introduced alongside the Arenas sunset with Respawn saying it was refocusing S16 on core gameplay (3rd-party).
- **Control.** Respawn disabled it once for spawn issues and later restored it, then it was removed from matchmaking after the Warriors Collection event (GamesRadar noted puzzlement). No rationale for the 2025 and 2026 changes was retrieved (3rd-party; the `mixtape-removal-rationale-2026` row is UNAVAILABLE).
- **Everything else** (Duos and Solos movement between LTM and regular status, Wildcard's introduction, event LTM choices, Ranked Arenas' removal, Arenas' move from permanent to rotating) has no developer statement. Direction-of-change entries for Arenas and Ranked Arenas are inference.

### 6.9.5 Longevity figures and why they are weak

The analysis computed longevity for 11 modes: mean 1,304 days, median 1,382, range 2 to 2,874 days, bootstrap 95% interval for the mean 675 to 1,964. These numbers are not a lifespan statistic. Permanent and returning modes are measured to the as-of date 2026-12-18, so they are right-censored. LTM windows are mostly event windows. Knockout's 21 days is the Space Hunt event window, and Shadow Royale's 1,893 days comes from a contradicted intro date, so it is wrong. The dated rows include Arenas 651 days (2021-05-04 to 2023-02-14), Mixtape 1,382 and Team Deathmatch 1,403 days to the as-of date, Wildcard 500 days, Gold Rush Duos 2 days and the Arenas LTM return 13 days; the remaining three (Battle Royale Trios, Ranked Leagues and Training / Firing Range, 2,726 to 2,874 days) are also measured to the as-of date. Use the figures to see what is documented, not to rank modes. They say nothing about popularity.

## 6.10 Evidence gaps and open questions

| Area | Status in the database |
|---|---|
| Per-map pick, win, drop or engagement data | Not retrieved; nothing is source-backed |
| Developer rationale for map reworks (World's Edge S06 and S30, Kings Canyon S08, Broken Moon, E-District design) | Not retrieved, except the stated goals listed in 6.6 |
| World's Edge between S03 and S30 | Versions not enumerated; Season 30 rework (DISPUTED) |
| Kings Canyon post-launch version count | Not established |
| Broken Moon and E-District POI changes | Placeholder rows only (UNAVAILABLE) |
| Rotation history S12-S31 | Episodic (S12, S18, S19, S21, S31 only); Split 2 and Mixtape rotations UNAVAILABLE |
| ALGS map-use history and the Year 6 pool | UNAVAILABLE |
| Exact start/end dates for undated events (S06, S07, S08, S12, S14, S20 and others) and the draft-only events | Not retrieved; draft dates not promoted |
| Event participation, reception beyond headlines, event effect on engagement | Not available; no engagement claim is made |
| Mode popularity, per-mode developer rationale, Mixtape S31 contents, Duos/Solos availability timeline | UNAVAILABLE or not retrieved |
| Pre-S32 status of Kings Canyon Evolved, Kings Canyon's S31 rotation and S32 date | Announced or leaked only (future-dated) |

## 6.11 Where to find the tables

The full season reference table is in Appendix A, the coverage matrix in Appendix E, evidence quality by dataset in Appendix F, the verification ledger summary in Appendix G, the corrections (C020-C023, C030-C033, C090 are the ones touching modes and events) in Appendix H, and the adversarial review items (AF-18, AF-20 to AF-27, AF-35, M16 and M17) in Appendix I. Chapter 2 gives season dates; the ranked and competitive chapters cover the ranked rules and ALGS data referred to above.
