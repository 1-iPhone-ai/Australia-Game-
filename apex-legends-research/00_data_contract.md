# Apex Legends Research — Shared Data Contract (v1)

All research agents write rows that follow this contract so datasets can be merged mechanically.

## 1. Evidence & verification rules (NON-NEGOTIABLE)

`verification_status` must be exactly one of:

| Value | Meaning |
|---|---|
| `OFFICIAL_CONFIRMED` | A retrieved search result/snippet points to an official EA/Respawn/ALGS page (ea.com, forums.ea.com, help.ea.com, x.com/PlayApex, official ALGS) and states the fact. |
| `CORROBORATED` | ≥2 independent non-official sources retrieved this session state the same fact. |
| `THIRD_PARTY` | One third-party source (wiki, tracker, news site) retrieved this session. |
| `CALCULATED` | Derived by formula from other rows (state the formula in `evidence_note`). |
| `ESTIMATE` | A source gives an approximate/rounded figure or you interpolated. |
| `INFERENCE` | Analytical inference, not a stated fact. |
| `DISPUTED` | Sources conflict (describe both in `evidence_note`, keep both rows). |
| `RECALL_UNVERIFIED` | From model memory only, no retrieved source. **Allowed only for structural facts (names, rough dates, ordering) and ability/weapon numeric values. NEVER allowed for pick rates, win rates, population counts, ALGS statistics, rank distributions — those need a retrieved source or must be recorded as `UNAVAILABLE`.** |
| `UNAVAILABLE` | You searched and could not find it. Write the row with `value = null` so the gap is recorded. |

* Never invent a number. A missing value is `null`, never a guess.
* Third-party search summaries are sometimes wrong (e.g. mis-numbered seasons). Cross-check season numbers/dates against EA's official season list and the official patch-note URL slug. If they conflict → `DISPUTED`.
* `source_tier` (1–9) follows this priority: 1 official EA/Respawn announcement; 2 official patch notes; 3 official season/event publications; 4 developer interview/Designer's Notes; 5 official ALGS stats/broadcast; 6 established stats tracker; 7 archived snapshot; 8 community wiki/database; 9 independent analysis/news. Use `null` for recall.
* `source_url`: the real URL returned by WebSearch for that fact. Never fabricate a URL. If several, pick the best; list others in `evidence_note`.
* Summarise patch notes in your own words. Do not paste long copyrighted passages.
* Distinguish *announced* (pre-release notes) from *live-confirmed* changes where you can see it.
* Do not confuse pick rate (share of players choosing a legend) with team presence rate, win rate, or usage rate. Always record the `metric` precisely, the tracker's tracked population and observation window in `evidence_note`/`sample_size`. A tracker's population is NOT the whole player base.

## 2. Identifier & format conventions

* Dates: ISO `YYYY-MM-DD`. Missing → `null`.
* `season_id`: `S00` = launch period (2019-02-04 → Season 1 start); `S01`…`S31` for numbered seasons. If a season/split label is ambiguous, still use the official season number and note the split in `evidence_note` (e.g. `S12`, split in `ranked_rules.split`).
* `patch_id`: `P-YYYYMMDD-<slug>` using the date of release, e.g. `P-20261103-cipher-launch`. Reference patches in other datasets via this id. If a patch id for a change is unknown, use `null` and put the date in `date`.
* `legend_id`, `weapon_id`, `map_id`, `event_id`, `mode_id`, `equipment_id`, `poi_id`: lowercase ASCII slugs with hyphens, e.g. `wraith`, `r-301-carbine`, `kings-canyon`, `poi:kings-canyon:skull-town` (POI ids use that colon form).
* Numbers: plain numbers in `value`, `previous_value`, `new_value` (no units in the field; units in `unit`: `s`, `m`, `hp`, `dmg`, `rps`, `rounds`, `%`, `pct_points`, `count`, `players`). If a value is non-numeric (e.g. "removed") put it as a string and set `unit = "text"`.
* `pct_change` = (new − previous) / previous × 100, rounded to 1 decimal, only when both are numeric.
* `classification` ∈ `buff`, `nerf`, `mixed`, `bugfix`, `rework`, `revert`, `new`, `removal`, `other`.
* `game_mode` ∈ `br_trios`, `br_duos`, `br_solos`, `br_any`, `ranked_br`, `arenas`, `ranked_arenas`, `mixtape`, `control`, `ltm`, `algs`, `all`, `n/a`.
* `ranked_tier` ∈ `rookie`, `bronze`, `silver`, `gold`, `platinum`, `diamond`, `master`, `predator`, `master_predator_combined`, `all_tiers`, `unranked`, `n/a`, or a historical tier name verbatim (note in evidence_note).
* `platform` ∈ `all`, `pc`, `console`, `ps`, `xbox`, `switch`, `mobile`, `mnk`, `controller`, `unknown`. `region` free text (`global` default).

## 3. Common fields (put on every row where applicable)

`row_id` (unique within your file; prefix with your label), `season_id`, `patch_id`, `date`, `game_mode`, `platform`, `region`, `source_url`, `source_tier`, `verification_status`, `evidence_note`.

## 4. Dataset-specific fields (in addition to the common fields)

| Dataset | Owner | Fields |
|---|---|---|
| `seasons` | season agents | season_number, season_name, start_date, end_date, duration_days, new_legend_ids, new_weapon_ids, new_map_ids, headline_changes, meta_summary, historical_significance, transformative_flag (true/false), patchnotes_url |
| `patches` | season agents | patch_name, version, patch_type (`launch`,`midseason`,`event`,`hotfix`,`server_side`,`ranked`,`mode`,`revert`,`other`), event_id, affected_legends, affected_weapons, affected_maps, affected_systems, summary, developer_rationale, announced_or_live (`announced`,`live_confirmed`), immediate_impact_note |
| `legends` | legend agents | legend_id, name, class_original, class_current, release_season_id, release_date, current_status (`active`,`unreleased`,`reworked`), notes |
| `legend_changes` | legend agents | legend_id, ability (`passive`,`tactical`,`ultimate`,`upgrade`,`class`,`hitbox`,`general`), ability_name, metric, previous_value, new_value, unit, pct_change, classification, developer_rationale |
| `legend_abilities` | legend agents | legend_id, ability_slot, ability_name, description, valid_from_season_id, valid_to_season_id (`null` = current) |
| `legend_stats` | legend agents | legend_id, ability_slot, metric (cooldown, duration, damage, healing, range, activation_time, health, speed, charges…), value, unit, valid_from_season_id, valid_to_season_id |
| `legend_upgrades` | legend agents | legend_id, upgrade_level, upgrade_name, description, valid_from_season_id, valid_to_season_id, status (`current`,`removed`,`reworked`) |
| `legend_pick_rates` | stats / competitive agents | legend_id, metric (`pick_rate`), value, unit (`%`), mode_scope (`general_br`,`ranked_overall`,`ranked_tier`,`algs`,`arenas`), ranked_tier, observation_start, observation_end, sample_size, denominator, tracker_name, population_note |
| `legend_performance` | stats agents | legend_id, metric (`win_rate`,`avg_kills`,`avg_damage`,`avg_placement`,`kd`,`team_presence`,`knockdowns`,`assists`…), value, unit, mode_scope, ranked_tier, observation_start, observation_end, sample_size, tracker_name, population_note |
| `legend_compositions` | competitive agents | composition (legend_ids joined with `+`, alphabetical), metric (`presence_rate`,`win_rate`,`count`,`avg_placement`), value, unit, scope (`algs`,`ranked`,`pubs`), event_name, sample_size |
| `weapons` | weapon agents | weapon_id, name, category (AR, SMG, LMG, Marksman, Sniper, Shotgun, Pistol, Other), ammo_type, release_season_id, release_date, current_status (`in_pool`,`care_package_only`,`crafting_only`,`removed`,`vaulted`), loot_source (`floor`,`care_package`,`crafting`,`mixed`) |
| `weapon_stats` | weapon agents | weapon_id, metric (`body_damage`,`headshot_damage`,`leg_damage`,`headshot_multiplier`,`rate_of_fire_rps`,`mag_base`,`mag_lvl1`,`mag_lvl2`,`mag_lvl3`,`tactical_reload_s`,`empty_reload_s`,`projectile_speed`,`pellets`,`burst_count`,`burst_delay_s`,`charge_time_s`,`spin_up_s`,`ads_time_s`…), value, unit, valid_from_season_id, valid_to_season_id, attachments_note |
| `weapon_changes` | weapon agents | weapon_id, metric, previous_value, new_value, unit, pct_change, classification, developer_rationale |
| `weapon_usage` | stats agents | weapon_id, metric (`pick_rate`,`kill_share`,`usage_rate`), value, unit, scope, observation_start, observation_end, sample_size, tracker_name |
| `equipment` | equipment agents | equipment_id, name, type (`attachment`,`hop_up`,`armor`,`helmet`,`knockdown_shield`,`backpack`,`healing`,`grenade`,`survival`,`crafting`,`other`), introduced_season_id, removed_season_id, returned_season_id, description, current_status |
| `equipment_changes` | equipment agents | equipment_id, metric, previous_value, new_value, unit, pct_change, classification, developer_rationale |
| `loot_pools` | weapon + equipment agents | item_id, item_type (`weapon`,`equipment`), pool (`floor`,`care_package`,`crafting`,`mode_specific`,`removed`), available_from_season_id, available_to_season_id, notes |
| `maps` | map agents | map_id, name, mode_type (`br`,`arenas`,`control`,`ltm`,`other`), release_date, release_season_id, current_status, size_note, description |
| `map_changes` | map agents | map_id, change_type (`permanent`,`temporary_event`), description, poi_ids, gameplay_implication, start_date, end_date |
| `map_pois` | map agents | poi_id, map_id, poi_name, change_type (`added`,`removed`,`modified`,`renamed`,`takeover`), change_description, gameplay_implication |
| `map_rotations` | map agents | map_id, playlist (`pubs`,`ranked`,`algs`,`mixtape`,`ltm`), start_date, end_date, rotation_note |
| `events` | event agents | event_id, event_name, official_classification (as called at the time, verbatim), start_date, end_date, ltm_modes, takeover_or_map_changes, heirloom_or_mythic_release, pricing_note, reception_note, historical_significance |
| `event_rewards` | event agents | event_id, reward_type, reward_name, acquisition (`paid`,`free`,`prize_track`,`craft`,`pack`,`other`), tier, cost_note |
| `event_gameplay_changes` | event agents | event_id, system, description, previous_value, new_value |
| `game_modes` | mode agent | mode_id, name, team_size, lobby_size, intro_date, intro_season_id, removed_date, status (`permanent`,`ltm`,`discontinued`,`returning`), scoring_summary, rules_summary, maps, developer_rationale, popularity_note |
| `game_mode_changes` | mode agent | mode_id, change_description, previous_value, new_value, developer_rationale |
| `ranked_rules` | ranked agents | ruleset_id, split, tiers, entry_cost_rp, kill_rp, assist_rp, placement_rp_table, demotion_rules, reset_rules, ranked_maps, party_restrictions, scoring_notes |
| `ranked_distribution` | ranked agents | split, tier, share_pct, sample_size, tracker_name, observation_date, comparability_note |
| `matchmaking_changes` | ranked agents | description, previous_rule, new_rule, developer_rationale, behaviour_impact_note |
| `competitive_meta` | competitive agents | tournament_name, event_date, region, subject_type (`legend`,`weapon`,`composition`,`class`,`map`,`team`,`rule`), subject_id, metric (`pick_rate`,`team_presence`,`win_rate`,`placement`,`rule_change`…), value, unit, sample_size, map_id |
| `player_population` | population agent | metric (`steam_peak_ccu`,`steam_avg_ccu`,`mau`,`dau`,`registered_players`,`reported_players`,`concurrent_all_platforms`), value, unit, observation_start, observation_end, platform_scope, source_note |
| `gameplay_changes` | gameplay agent | system (`movement`,`armor`,`healing`,`revive`,`respawn`,`knockdown`,`ring`,`inventory`,`aim_assist`,`evo`,`progression`,`ttk`,`class`,`other`), description, previous_value, new_value, intentional_or_bug (`intentional`,`bug`,`exploit_fix`,`unclear`), developer_rationale |
| `technical_changes` | technical agent | category (`server`,`tickrate`,`netcode`,`hitreg`,`audio`,`performance`,`crossplay`,`crossprogression`,`anticheat`,`platform`,`input`,`graphics`,`other`), description, verified_or_reported (`verified_engineering`,`player_reported`,`speculation`), developer_source |

(`sources`, `claim_verification`, `data_coverage`, `weapon_ttk`, `game_state_snapshots` are built by the consolidation step, not by research agents.)

## 5. File outputs per agent

1. **Data file**: `/home/user/Australia-Game-/apex-legends-research/raw/<label>.json` — a single JSON object `{"agent": "<label>", "datasets": {"<dataset_name>": [ {row}, … ], …}}`. Only include the datasets you own. Use the Write tool; make sure the JSON is valid (double quotes, no trailing commas, `null` for missing).
2. **Dossier**: `/home/user/Australia-Game-/apex-legends-research/dossiers/<label>.md` — structured specialist dossier with sections: *Findings*, *Quantitative data*, *Source references* (URLs), *Evidence quality*, *Contradictions*, *Historical coverage gaps*, *Limitations*, *Unresolved questions*.
3. Return the small structured summary requested by the caller (counts, key findings, gaps, contradictions).

Every row needs `source_url` (or `null` + `RECALL_UNVERIFIED`/`UNAVAILABLE`) and a `verification_status`. Prefer many precise, atomic rows (one metric change per row) over prose.
