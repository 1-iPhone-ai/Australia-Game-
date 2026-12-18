# Dossier: maps-kings-canyon-worlds-edge (Kings Canyon and World's Edge map intelligence)

Prepared 2026-12-18. Owned datasets: `maps`, `map_changes`, `map_pois`, `map_rotations`. Data file: `/home/user/Australia-Game-/apex-legends-research/raw/maps-kings-canyon-worlds-edge.json`.

**Critical limitation.** The shared WebSearch budget (200 calls across all agents) was already exhausted when this agent made its first call. **All five of my searches were refused and zero pages or snippets were retrieved by this agent.** No direct fetches are possible in the sandbox, and I did not work around the limit. Every sourced row is therefore **relayed from sibling agents' files** (`seasons-S00-S02`, `seasons-S03-S05`, `seasons-S06-S08`, `seasons-S09-S11`, `seasons-S12-S14`, `seasons-S18-S20`, `seasons-S21-S23`, `catalog-weapons-maps`), each of which saw only search-tool summaries. Each relayed row says so in `evidence_note`. Statuses are those the sibling assigned. They have not been re-verified. The remaining rows are `RECALL_UNVERIFIED` (names only) or `UNAVAILABLE`. A follow-up run is needed once the search budget refills.

## Findings

### Current-season check
- Season 31 "Cipher" began 2026-11-03 (relayed OFFICIAL_CONFIRMED from `seasons-S30-S31`: EA season page, patch notes published 2026-10-30, designer's-notes slug `31-0-designers-notes`). I did not verify this myself.

### Kings Canyon (KC)
- Launch map (2019-02-04). Sole BR map until Season 3. `RECALL_UNVERIFIED` (structural); the launch POI list in `map_pois` is memory only.
- Season 2 (2019-07-02): "large Kings Canyon changes" are confirmed on EA's patch-note page. The wiki says the leviathan/EMP-damaged areas were changed and Shattered Forest was replaced by Nesting Grounds. The specific POI swap is wiki-only (THIRD_PARTY).
- Season 3 (2019-10-01): KC was pulled and World's Edge became the only map. KC came back only as a Fight or Fright twilight event map (2019-10-15) and as the After Dark variant in the Grand Soiree arcade LTMs (2020-01-14).
- Season 4: practice weekend 2020-03-20 to 03-23, then ranked split 2 on the Season 2 version (2020-03-24 to 05-05, third-party dates). The Old Ways event (2020-04-07) made a permanent WE/KC rotation, with After Dark in the mix.
- Season 5: Ranked Series 4 split 1 on KC (from 2020-05-12). Lost Treasures (2020-06-23 to 07-07) had Crypto's Map Room takeover on KC (temporary event).
- Season 6: ranked split 2 on KC. Shadow Royale ran on KC After Dark (2020-10-22 to 11-03). The sibling marked this DISPUTED because outlets disagree on the game-update version number.
- Season 7 (2020-11-04): Olympus added and KC vaulted.
- Season 8 "Mayhem" (2021-02-02): permanent overhaul. A ship crash site was added in the north, flooding turned Slum Lakes into Spotted Lakes, and observation towers and explosive holds were added. A 2021-02-10 hotfix fixed players getting stuck underground at explosive holds. Ranked split 1 ran on the new KC until 2021-03-23.
- Season 12 (2022-02-08): Olympus was the only queue for the first week, then Storm Point and KC were added. Ranked split 2 on KC (reported April 2022). No layout change is evidenced.
- Season 18 (2023-08-08): rotation reported as Broken Moon, KC, Olympus. Season 21 (2024-05-07): Broken Moon, KC, World's Edge.
- Season 31: KC is out of the standard rotation per one source. **Kings Canyon Evolved** is announced for Season 32 (reported window Feb-Apr 2027; not live). Leaked returning POIs are unconfirmed.
- The task brief names layout changes at Seasons 4, 5, 9, 10 and 12. None are confirmed by retrieved evidence, except that Season 4 and 5 involved rotations and events, not new layouts.

### World's Edge (WE)
- Introduced 2019-10-01 with Season 3 Meltdown as the only map (EA help page).
- Season 4 (2020-02-04): Planet Harvester placed at the map centre, and Capitol City split into Fragment West and East by a lava fissure. The sibling lists this as OFFICIAL_CONFIRMED headline content. **This conflicts with the task brief's "Season 6 Harvester & Skyhook"**, and I recorded Season 4. Skyhook timing is not established.
- Season 6 (2020-08-18): WE "redesigned" with Replicators (third-party coverage). A 2020-08-20 hotfix cut Devotion, Turbocharger and gold-gear spawns on WE (EA forum).
- Season 10 (2021-08-03): "Talos Reborn" WE update (name and existence only).
- Season 11: rotation reported as Storm Point plus WE only (single source).
- Season 30 (2026-08-04): night-time WE rework. Three new POIs (names conflict between sources), Sorting Factory returns, Big Maude merged with Landslide. DISPUTED.
- Season 31: current pubs status DISPUTED. One tracker post (2026-12-15) lists WE in Split 2 rotation, and another source says it is excluded.
- **Not found at all:** the task brief's "Season 3 Mirage Voyage", "Season 13 Trident" and takeover items for WE. Evidence is silent. Trident is evidenced only as the Season 7 Olympus hover car, so any WE Trident addition is unverified.

### Gameplay analysis (all INFERENCE or memory, nothing retrieved)
- I retrieved no sources on ring mechanics, hazards, transportation, map size, combat ranges or legend-mobility interactions. I wrote no analysis rows and recorded `size_note` as null (UNAVAILABLE). Season 18's "ring 1 about 20% larger in surface area" (relayed) is the only ring-related datum, and it applies to all maps.

## Quantitative data
Row counts in the JSON: `maps` 8, `map_changes` 17 (permanent 12, temporary_event 5), `map_pois` 41, `map_rotations` 26.

- Of the 41 POI rows, 27 are RECALL_UNVERIFIED name-only rows (16 KC launch, 11 early WE). The other 14 are 8 relayed OFFICIAL_CONFIRMED (Season 4 Harvester/Fragment/Capitol City, Season 8 Kings Canyon, Map Room), 2 THIRD_PARTY (Season 2 Shattered Forest/Nesting Grounds) and 4 DISPUTED (Season 30 World's Edge).
- Dates and durations are the only numbers: KC practice weekend 2020-03-20 to 03-23, KC ranked split 2020-03-24 to 05-05, Lost Treasures 2020-06-23 to 07-07, Shadow Royale 2020-10-22 to 11-03.
- No map size, distance, POI count, loot-density or ALGS figures were retrieved.

## Source references
Real URLs relayed from sibling files (none retrieved by this agent):
- https://help.ea.com/en/articles/apex-legends/seasons-and-updates/
- https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends-season-2-patch-notes---722019/9458102
- https://forums.ea.com/blog/apex-legends-game-info-hub-en/season-3-meltdown-patch-notes/9458756
- https://ea.com/games/apex-legends/news/fight-or-fright-collection-event
- https://forums.ea.com/blog/apex-legends-game-info-hub-en/grand-soir%C3%A9e-patch-notes/9460557
- https://forums.ea.com/blog/apex-legends-game-info-hub-en/season-4-assimilation-patch-notes/9460998
- https://www.gamespot.com/articles/apex-legends-kings-canyon-is-back-again-again/1100-6474979/
- https://ea.com/games/apex-legends/news/ranked-series-3-details
- https://forums.ea.com/blog/apex-legends-game-info-hub-en/the-old-ways-event-patch-notes/9461213
- https://forums.ea.com/blog/apex-legends-game-info-hub-en/season-5-patch-notes/9461374
- https://forums.ea.com/blog/apex-legends-game-info-hub-en/lost-treasures-patch-notes/9461841
- https://ea.com/games/apex-legends/news/ranked-series-4-details
- https://www.ea.com/games/apex-legends/news/season-6-patch-notes
- https://forums.ea.com/blog/apex-legends-game-info-hub-en/season-6-game-update-patch---aug-20/9462154
- https://ea.com/games/apex-legends/news/season-6-ranked
- https://ea.com/games/apex-legends/news/season-6-fight-or-fright
- https://ea.com/games/apex-legends/news/ascension-patch-notes
- https://ea.com/games/apex-legends/news/season-7-ranked
- https://www.ea.com/en-au/news/season-8-map-updates
- https://www.ea.com/games/apex-legends/news/season-8-ranked
- https://mp1st.com/news/apex-legends-update-1-58-february-10-flies-out-for-fixes
- https://www.ea.com/games/apex-legends/news/emergence-patch-notes?isLocalized=true
- https://www.ea.com/able/news/escape-patch-notes
- https://www.ea.com/able/news/defiance-patch-notes
- https://www.ea.com/ea-play/news/resurrection-patch-notes
- https://www.ea.com/games/apex-legends/news/upheaval-patch-notes
- https://insider-gaming.com/apex-legends-season-30-marked-update-early-patch-notes-bloodhound-loba-rampart-buffs-worlds-edge-map-changed/
- https://www.ea.com/games/apex-legends/apex-legends/news/cipher-game-updates
- https://www.ea.com/games/apex-legends/apex-legends/seasons/cipher
- https://apexlegends.fandom.com/wiki/Control
- https://www.techradar.com/news/apex-legends-is-taking-players-to-the-worlds-edge-in-season-3

## Evidence quality
- Weak and entirely second-hand. Sibling agents themselves only saw search summaries. No page body was read by anyone.
- Relayed OFFICIAL_CONFIRMED means "the sibling's search summary pointed at an official EA page that supports this", not "I read it".
- Summary-level facts (names, rotations, dates) are more reliable than any gameplay implication. I filled no `gameplay_implication` from memory, so most are null or labelled INFERENCE.
- The 27 recall POI rows are names only and could contain wrong version attributions.

## Contradictions
- Harvester/Fragment: task brief says Season 6, sibling evidence says Season 4 (2020-02-04). Recorded as Season 4, noted in the row.
- Season 30 WE POI names: East Village / Tree Settlement / War Camp / Climatizer differ by source (DISPUTED).
- Season 31 WE rotation status: listed in Split 2 per one tracker, excluded per another (DISPUTED).
- Shadow Royale / Fight or Fright event: DISPUTED (version-number conflict, not the dates).
- Whether KC appeared in public playlists in Feb 2020: unresolved (one summary said through Feb 24).
- Slum Lakes "replaced by" versus "renamed" Spotted Lakes: wording unresolved.

## Historical coverage gaps
- Per-version Kings Canyon changes for Seasons 4, 5, 9, 10, 12 (task brief), and any Season 11 KC change.
- World's Edge versions between Season 10 and Season 30. Season 13 Trident, Season 3 Mirage Voyage and WE Skyhook timing. WE takeovers (for example Winter Express and any collection-event takeovers) are not covered.
- Complete POI add/remove/rename lists for each version. Map dimensions, ring behaviour, hazards (train, lava, leviathans), zip lines and other transport.
- Full per-playlist rotation history, including pubs windows when KC and WE were in the pool from Season 12 to Season 30, ranked splits after Season 12, and all ALGS map usage.
- Season 31 mid-season rotation changes and the actual Season 32 KC Evolved date.

## Limitations
- Zero searches succeeded for this agent. No evidence was retrieved in this agent's session.
- Control maps (Caustic Treatment, Lava Siphon, Thunderdome) are included only as relayed catalog rows. The Arenas, Olympus, Storm Point, Broken Moon and E-District catalog maps were outside this label's scope and were not populated.
- A few map_rotations start/end dates are null where sources gave no date, and one (Season 12 ranked split 2) is an ESTIMATE ("April 2022", month start used as an approximation).

## Unresolved questions
1. Which Kings Canyon layout versions exist and what changed in each (Seasons 4, 5, 9, 10, 12 in particular)?
2. When and what did Skyhook, Mirage Voyage and Trident add on World's Edge, and was the Trident ever on WE?
3. What is the true list of three new WE POIs at Season 30, and does World's Edge appear in the current Season 31 pubs rotation?
4. When exactly does Kings Canyon Evolved go live in Season 32, and what POIs does it contain?
5. What map and rotation history do ALGS Years 1-5 show for these two maps?
