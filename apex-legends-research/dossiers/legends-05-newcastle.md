# Legend Intelligence Dossier: Newcastle (S13), Vantage (S14), Catalyst (S15), Ballistic (S17), Conduit (S19)

Label: `legends-05-newcastle` | Data: `/home/user/Australia-Game-/apex-legends-research/raw/legends-05-newcastle.json` | Prepared 2026-12-18

## Read this first: the research was cut short

Only two WebSearch calls ran: one for Newcastle and one for Vantage. The WebSearch budget is shared across all agents and was used up, so every later query was refused. That covered Catalyst, Ballistic, Conduit and the Season 31 "Cipher" check. I did not work around the limit.

What this means:
- **Newcastle and Vantage** have partial, summary-level change histories. Most rows rest on a search summary that cites a wiki or EA page. I never saw the full text of any page.
- **Catalyst, Ballistic and Conduit** have no balance-change data. Their rows are launch season/date, ability names and short descriptions from model memory, flagged `RECALL_UNVERIFIED`. Catalyst and Ballistic ability names are marked "name unverified". Where I could not recall a name, it is `null`. Conduit's ultimate name, Energy Barricade, is the exception: a Newcastle search summary names it.
- **Season 31 "Cipher" (began 2026-11-03) was NOT confirmed.** No retrieved result mentions it.
- No pick rate, win rate, population or ALGS figures were retrieved or invented.

## Findings

### Newcastle (Season 13 "Saviors", launched 2022-05-10)

- **Launch:** The EA Saviors patch notes and the wiki's "May 10, 2022 Patch" page surfaced. The Saviors page says Newcastle arrived with Storm Point.
- **Kit (names confirmed):** Retrieve the Wounded (passive), Mobile Shield (tactical), Castle Wall (ultimate). The summary also names three upgrades: Hero's Hustle, Swift Shield and Stronghold.
- **Change timeline.** This comes from one wiki-based summary, so treat every row as `THIRD_PARTY`.
  - **August 2022 (probably S14):**
    - Retrieve the Wounded: move speed while reviving +25%, turn slow while reviving -50%.
    - Mobile Shield: health 350 to 500 (+42.9%), and maximum movement speed doubled.
    - No exact day or patch was given.
  - **2023-10-31 (S19):** Castle Wall landing recovery was cut and its maximum leap height raised. No numbers.
  - **"January 2024" (day unknown):**
    - Castle Wall impacts destroy Conduit's Energy Barricade mines.
    - Mobile Shield can be destroyed by Crypto's Drone EMP.
    - The summary also says delayed S19.0 balance adjustments were fully integrated.
  - **2024-05-07:** Castle Wall energized duration went from 30s to 60s (+100%), and it now destroys certain incoming projectiles. I inferred S21 from the three-month season cadence.
  - **2024-11-05 (S23):** Mobile Shield stopped taking damage, revive shield HP rose 50%, and Stronghold was updated.
  - **2024-12-09:**
    - Mobile Shield lost its invulnerability and was set to 750 HP with a 20s cooldown. This is a partial reversal of the November change.
    - Revive shield HP was lowered to 250/400/600. I assumed these map to shield tiers 1 to 3.
  - **2026-01-06 ("Winter Wipeout" in the summary):**
    - Hero's Hustle and Swift Shield were folded into the base kit.
    - Stronghold moved into the upgrade pool to replace Hero's Hustle.
    - The summary's figure for the move-speed penalty is garbled ("reduced from 25% to 75%"). I stored it as `DISPUTED` and it should not be used numerically.
- **Biggest transformations:**
  - Mobile Shield went from a 350 HP shield, to 500 HP, to an undamageable one, and then to a damageable 750 HP shield with a 20s cooldown.
  - Castle Wall gained an energized state with projectile destruction.
  - Upgrades were pulled into the base kit in 2026.

### Vantage (Season 14 "Hunted", launched 2022-08-09)

- **Launch:** EA text in a search result says "Apex Legends: Hunted launches on August 9th".
- **Kit (names from summaries):** Sniper's Mark (ultimate) and Spotter's Lens (passive). The tactical name "Echo Relocation" is from memory.
- **Change timeline:**
  - **2023-10-31 (S19):** Sniper's Mark bullet count 5 to 6 (+20%).
  - **Shockwave patch (EA, undated here):**
    - The ultimate secures more damage on follow-up shots against weakened targets.
    - The tactical is more reliable for reaching Echo in complex areas.
    - The passive was extended to all optics.
  - **Prodigy patch (EA, undated here):** Energizing the sniper with an Ult Accelerant moved to "reload". This is a quality-of-life change.
  - **Marked patch (EA, undated here):** Bug fix for the ultimate sometimes not multiplying damage on successive shots.
  - **Overclocked (EA, S29 per the `29-0-designers-notes` URL slug):**
    - Tactical cooldown 20s to 17s (-15%).
    - Double-jump range increased.
    - Tracking a team with Spotter's Lens generates 70% of one ultimate bullet, with a 10s cooldown per team.
    - Pinging an enemy tracks the whole team ("Herd Tracker").
    - A canted 2x sight was added.
    - Rationale (summary of EA's notes): Vantage was underperforming in fights and so was seeing less play. This is the only developer rationale retrieved for any Legend.
- **Ordering caveat:** I could not date the Shockwave, Prodigy and Marked patches or place them in a season.
- **Biggest transformation:** The Shockwave-era kit rework, followed by the S29 shift of her passive into an ultimate-charge source.

### Catalyst (S15), Ballistic (S17), Conduit (S19)

- No sourced balance history for any of the three.
- **Launch seasons:** From memory for Catalyst (S15 "Eclipse", 2022-11-01) and Ballistic (S17 "Arsenal", 2023-05-09), both `RECALL_UNVERIFIED`. Conduit's date is `THIRD_PARTY`.
- **Conduit:** The only retrieved fact is his Energy Barricade mines, which Newcastle's Castle Wall can destroy.

## Interactions and counterplay (retrieved only)

- Castle Wall destroys Conduit's Energy Barricade mines.
- Crypto's Drone EMP destroys Newcastle's Mobile Shield.
- Newcastle's Castle Wall also gained the ability to destroy certain projectiles (May 2024).
- **Not retrieved, so no claims made:** class history, hitbox changes, synergies, pick rates and competitive relevance. This holds for all five Legends.

## Quantitative data

The data file holds 5 `legends`, 15 `legend_abilities`, 24 `legend_stats`, 7 `legend_upgrades` and 40 `legend_changes` rows.

| Dataset | Content |
|---|---|
| `legends` | One row per Legend. |
| `legend_abilities` | Passive, tactical and ultimate rows. |
| `legend_stats` | Retrieved values for Newcastle and Vantage, plus `UNAVAILABLE` placeholder rows. |
| `legend_upgrades` | Newcastle (3 rows) and `UNAVAILABLE` rows for the other four. |
| `legend_changes` | Atomic rows with classifications. |

Other points on the data:
- `valid_to_season_id = null` means "no later change found". It does not mean "verified current as of S31".
- `pct_change` was computed only where both values are numeric. The `DISPUTED` Newcastle penalty row has a mechanical `pct_change` that is not trustworthy.
- The Overclocked rows carry `patch_id = P-2026-overclocked` and `date = null`, because I never retrieved the release date.
- Several Newcastle `patch_id` slugs are my own constructions from dates (for example `P-20240507-season-patch`), not official slugs.

## Source references

- Newcastle wiki: https://apexlegends.fandom.com/wiki/Newcastle and https://apexlegends.wiki.gg/wiki/Newcastle
- Wiki patch pages: https://apexlegends.wiki.gg/wiki/October_31,_2023_Patch and https://apexlegends.wiki.gg/wiki/May_07,_2024_Patch
- EA Saviors patch notes: https://www.ea.com/able/news/saviors-patch-notes
- EA Hunted patch notes: https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends%E2%84%A2-hunted-patch-notes/9465063
- EA Overclocked patch notes: https://www.ea.com/en/games/apex-legends/apex-legends/news/overclocked-patch-notes
- EA Overclocked Designer's Notes: https://www.ea.com/en/games/apex-legends/apex-legends/news/29-0-designers-notes
- EA Shockwave patch notes: https://answers.ea.com/t5/News-Game-Updates/Apex-Legends-Shockwave-Patch-Notes/td-p/13933766
- EA Prodigy patch notes: https://www.ea.com/en/games/apex-legends/apex-legends/news/prodigy-patch-notes
- EA Marked patch notes: https://www.ea.com/games/apex-legends/apex-legends/news/marked-patch-notes

## Evidence quality

- **Single-query summaries, never full pages.** `OFFICIAL_CONFIRMED` rows mean only that a search summary cited an official EA URL for the fact. They are not page-verified.
- **Newcastle numbers** rest on one wiki-derived summary and are `THIRD_PARTY`.
- **Seasons I inferred** are noted in each row: S14 for the August 2022 changes, S21 for May 2024, and S23 for Dec 2024.
- **Mid-season patches:** A mid-season patch is not necessarily S23. I only assumed it from the date.

## Contradictions

- The Newcastle 2026-01-06 move-speed-penalty line is internally inconsistent ("reduced from 25% to 75%"). Stored as `DISPUTED`.
- The Nov 2024 "Mobile Shield no longer takes damage" and Dec 2024 "750 HP" entries look contradictory but are sequential, with the second a partial revert.
- The 350 to 500 HP Mobile Shield claim sits oddly beside the unrelated revive-speed changes in the same summary, so a conflation of patches is possible.
- Vantage's "Tactical Cooldown replaced with Herd Tracker" line is garbled, and I could not tell which kit slot Herd Tracker belongs to.
- Season numbering for Shockwave, Prodigy and Marked is unverified. The task notes that numbering has varied across third-party coverage.

## Historical coverage gaps

- Catalyst, Ballistic and Conduit: all balance changes, stats and upgrades.
- Newcastle: the full May 2022 launch kit values, 2022 to 2023 mid-season tuning, the Season 14 to 18 upgrade history, hitbox and class history, and current (S31) values.
- Vantage: launch values, all hitbox changes, every number in the Shockwave, Prodigy and Marked patches, and dates for those three. Whether Herd Tracker is an upgrade, and the perk list as of S31.
- Legend upgrades for all five, introduction through S31.
- Popularity and competitive relevance for all five: nothing was retrieved, and none is stated.

## Limitations

- Unconfirmed: Season 31 "Cipher" and whether any of these five were touched in S30 or S31.
- Current-state ability numbers are those from the latest change I found, not a verified S31 snapshot.

## Unresolved questions

1. Exact Newcastle launch values and the true August 2022 patch date.
2. Which patch introduced Newcastle's upgrades, and their exact effects.
3. The seasons and dates of the Shockwave, Prodigy and Marked patches, and the Vantage numbers in each.
4. Any S30 and S31 changes to these five.
5. All balance history for Catalyst, Ballistic and Conduit (rerun the searches when the budget refills).
