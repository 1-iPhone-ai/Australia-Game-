# Dossier: stats-weapon-usage (weapon usage statistics)

Date of research: 2026-12-18. Status: **INCOMPLETE - no sources retrieved.**

## Findings

- Every WebSearch call in this session was refused: the shared 200-call budget was already used by other agents. No query returned results. Direct fetches are blocked by the sandbox. No source was retrieved, so this agent has no weapon usage, pick rate or kill-share figure to report.
- The contract does not allow usage, pick-rate or kill-share numbers from recall, so none are given. The dataset has nine `UNAVAILABLE` rows that record which tracker/scope/metric combinations still need searching. All have `value = null`.
- The current-season question (Season 31 "Cipher", began 2026-11-03) was **not confirmed**. No EA page was retrieved.
- Qualitative, unsourced recollection of weapon eras is listed below. It is **RECALL_UNVERIFIED / INFERENCE** and is not in the data file. Treat it as hypotheses for later searches, not findings:
  - Early seasons: the R-301, Wingman and Peacekeeper are widely remembered as strong. This is not verified here.
  - Several balance eras are commonly said to have centred on a small set of dominant guns, with attachment and hop-up effects (for example the Hammerpoint and Skullpiercer hop-ups, and shotgun bolts). This is not verified here.
  - Usage vs. theoretical strength: pick rate depends on loot availability, ammo type, skill floor and input device. It is not a clean measure of strength.

## Quantitative data

None. See `/home/user/Australia-Game-/apex-legends-research/raw/stats-weapon-usage.json` (dataset `weapon_usage`, 9 rows, all `UNAVAILABLE`).

## Source references (URLs)

None retrieved.

Sources to try when search budget returns:
- apexlegendsstatus.com weapon pages
- apex.tracker.gg
- Liquipedia ALGS pages
- Reddit ALGS loadout analyses
- EA/Respawn patch notes and dev blogs that mention usage or kill share

## Evidence quality

No evidence gathered. Nothing in this deliverable is `OFFICIAL_CONFIRMED`, `CORROBORATED` or `THIRD_PARTY`.

## Contradictions

None identified, because there were no sources to compare.

## Historical coverage gaps

All eras (S00-S31), all scopes (pubs, ranked by tier, ALGS) and all metrics (pick_rate, kill_share, usage_rate) are uncovered.

## Limitations (expected limits of tracker data, for the follow-up run)

- Trackers cover only players who looked up or linked their profiles, so they are not the whole player base.
- Per-weapon stats are typically per-account lifetime or seasonal totals. They are not match-level global pick rates.
- Kill share is not pick rate and not win rate. Weapon definitions change across patches.
- Platform, input device and mode mixing can distort results.
- Weapon stat availability in the official API has changed over time.
- ALGS samples are small and dominated by team loadout choices.

## Unresolved questions

1. Do any public trackers expose aggregate weapon kill share by season?
2. Do ALGS official stats or Liquipedia list weapon usage per event?
3. Did Respawn cite weapon usage numbers in any patch note or dev post?
4. Is Season 31 "Cipher" confirmed by EA's season page?

Re-run this label once the search budget is available.
