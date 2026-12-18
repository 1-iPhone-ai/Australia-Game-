# Adversarial factual-consistency review (2026-12-18)

Machine-readable corrections: `adversarial_factual.json` (37 items: 15 high, 13 medium, 9 low). Each item has an `evidence_type`: `external_search` means a WebSearch result supports it; `internal_data` means the contradiction is provable from the datasets alone; `none` means needs_check. WebSearch budget used: 9 of 9. All search evidence is from result summaries, not fetched pages, because fetches to ea.com and the trackers are blocked. Nothing here is marked OFFICIAL_CONFIRMED on that basis alone.

## Audit items from internal_consistency_issues.json

| Audit item | Verdict |
|---|---|
| S01 end 2019-06-18 vs S02 start 2019-07-02 (14-day gap) | Real error (AF-01, medium). S02 launched 2019-07-02, confirmed by several outlets. The 06-18 end date is the Legendary Hunt event end. Proposed S01 end is 2019-07-01 and duration 105. No retrieved source states the S01 end explicitly, so this is an inference. |
| "June 20 PC Client Update" outside S01 | Artefact of the wrong S01 end (AF-02). It resolves itself once AF-01 is applied. |
| "Ignite midseason" dated 2023-09-12 in S19 | Real error (AF-03, high). The row's own note calls the date an estimate. Search says the patch went live 2024-01-09, together with the Final Fantasy VII Rebirth crossover (Jan 9-30). The same patch is stored twice, once undated and official and once mis-dated (AF-04). |
| Takeover pre-season announcement dated 2025-02-10 | Classification artefact (AF-05, low). A pre-season announcement legitimately precedes the season. Exempt it from the in-window check. |
| mad-maggie `fire_damage_taken` 100 to 50 labelled buff | False positive (AF-06). Damage taken halved is a buff. The same logic clears caustic lc:040 and gibraltar lc:041. |
| charge-rifle `selectfire_damage_penalty_pct` 40 to 25 labelled buff | False positive (AF-07). A smaller penalty is a buff. |

## Additional findings, most consequential first

1. **Season boundary convention is inconsistent (AF-22, high).**
   - For S02-S15, S17, S18, S21 and S24 the end date equals the next season's start date. The other seasons use end = start - 1. `duration_days` mixes exclusive and inclusive counts.
   - 27 of 30 durations are off by one against `end - start`. The `season_duration_days` summary in `analysis_results.json` (mean 92.0) inherits this, plus S01's wrong 92.
   - About 15 legends have a `release_date` that falls on the previous season's end date, so a date-to-season lookup gives the wrong season.
   - The field_conflicts on S14, S15 and S24 end dates are the same one-day ambiguity, not real conflicts.
2. **Class system dated to the wrong season (AF-19, high).** Five legend_changes class rows put the Offensive/Defensive to Skirmisher/Support remap in S09 on 2021-11-02. That date is S11's start, and the rows rest on recall. Retrieved coverage places the remastered five-class system with perks in Season 16 (2023-02-14). `class_original` for fuse (Assault) and newcastle (Support) also uses the post-S16 taxonomy (AF-28, AF-29).
3. **seasons.new_*_ids disagree with maps and weapons (AF-08 to AF-14).**
   - E-District is a Season 22 map (confirmed), but `S22.new_map_ids` is empty.
   - Sentinel (S04), Rampage (S10), Bocek (S09), C.A.R. (S11) and the S22 Akimbo Mozambique/P2020 are all missing from `new_weapon_ids`. Only havoc, l-star-emg, charge-rifle and epg-1 are listed. Volt, 30-30, Nemesis and the other seasons are covered in the low-confidence AF-14 because their seasons were not confirmed this run.
4. **Variant ids inflate counts (AF-17, AF-18).**
   - Weapons: 46 rows describe 37 distinct weapons (nine duplicate clusters, for example nemesis vs nemesis-burst-ar and hemlok vs hemlok-burst-ar). This splits weapon_changes and weapon_stats histories. weapon_changes also has orphan ids (kraber, volt, alternator, spitfire), as do patches.affected_weapons.
   - Maps: 12 rows have `mode_type` "br" for 6 real BR maps. A source calls E-District "the sixth map".
   - Hemlok is stamped as released in S31, which is only its return season (AF-16, low).
5. **Events table (AF-24 to AF-27).**
   - "Overdrive" (two rows) is Season 29 "Overclocked", not an event. Its dates equal the season window. `season-31-cipher-launch` is likewise a season launch.
   - Eight event ids are duplicated, plus a techno-terror alternate row. Contradictory statuses exist for winter-express-2026.
   - Galactic Games is wrongly DISPUTED (AF-25). The wiki's 2025-11-04 end is Raise Hell's end date. Search confirms Aug 19 to Sep 9, 2025, from the EA page and other outlets.
   - The Final Fantasy VII event row is an undated placeholder. It should be S19, 2024-01-09 to 2024-01-30 (AF-26).
6. **Dates and seasons disagree in other datasets (AF-20, AF-21, AF-33, AF-34, AF-35).**
   - Ranked BR is dated 2026-11-03 although it was introduced in S02 (2019-07-02).
   - Arenas pairs its S09 introduction with its removal date.
   - Eight player_population rows have a season_id that disagrees with their date.
   - One matchmaking row (S26, 2025-11-26) should be S27.
7. **Seasons S12-S31 have an empty `meta_summary` (AF-23, high).** That is 20 seasons. Only S00-S11 are populated.
8. **Legend change classification (AF-31, AF-32, low).**
   - The newcastle "25 to 75 penalty, buff, +200%" row is internally impossible. Its source text said a reduction.
   - revenant lc:008 (cooldown 25 to 12) is classed "new" but is a buff.
   - A Revenant class change to Skirmisher at S18 in legend_changes contradicts legends.json (Assault).
   - Ballistic is stored as Assault, which is unverified (AF-30).
9. **DISPUTED rows with field_conflicts (AF-36).** Three of the four patch field_conflicts hold only title or URL variants of the same EA page, so they are merge artefacts. They still push those rows to DISPUTED. The Eclipse row folds several distinct changes under one name.

## Not resolved

- Whether S01 officially ended 06-18 (EA help-page claim) or at the S02 handoff. AF-01 is medium for that reason.
- Volt, 30-30 Repeater and Nemesis introduction seasons. They are corroborated in weapons.json, but no search retrieved them.
- Original Hemlok release season. It is probably S00, but the search did not return the launch roster.
- Season-to-date fixes for the Steam peak 465,266 row (2 Mar or 3 Feb 2024).
- Techno Terror end date (11-04 vs 11-05).
- Future items (S29-S31 events, Sparrow and Axle, Season 32 leaks) cannot be checked against sources dated before the assistant's knowledge cutoff. Treat them as unverified.
