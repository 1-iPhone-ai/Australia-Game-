# Dossier: legends-03-crypto (Crypto S03, Revenant S04, Loba S05, Rampart S06, Horizon S07)

STATUS: PARTIAL. Only 2 of 7 WebSearch calls ran. The shared search budget (200 calls per turn, across all agents) was exhausted. A retry also failed. No fetch workarounds were attempted. This dossier must be re-run for Loba, Rampart and Horizon, and for most of the Crypto and Revenant history. The Season 31 "Cipher" start date was not confirmed.

## Findings

- Release data (season and date) is from memory only, so it is `RECALL_UNVERIFIED`. These are structural facts:
  - Crypto: S03, 2019-10-01.
  - Revenant: S04, 2020-02-04.
  - Loba: S05, 2020-04-07.
  - Rampart: S06, 2020-08-18.
  - Horizon: S07, 2020-11-04.
- Crypto, retrieved via search summaries:
  - A Season 12 buff (GameSpot headline, "Crypto finally good"). Designer John Larson said the aim was to make Crypto more active. A charged ultimate can act as a forward-thrown EMP grenade.
  - Season 12 patch notes included enemy Crypto EMP interactions. Mobile Shield can now be destroyed by an enemy EMP, and Amped Walls are no longer destroyed by a friendly EMP. The EA page returned was `amped-patch-notes`. The mapping of that page to a season was not verified.
  - A broad Crypto pass in EA's 27.1 Designer's Notes, dated 2026-01-06 per the summary. It covered Octane, Newcastle and Crypto. Reported details:
    - A drone-view HUD and quality-of-life update.
    - Ultimate charge from scan beacons and from scanning enemies with the drone, replacing Satellite Imagery.
    - EMP adds a short extra scan on affected enemies.
    - A fix so EMP no longer damages Crypto himself. A player says it still does.
  - A player forum post claims something was removed from Crypto's base kit "in season 31" without a patch-note mention. This is an anecdote, the element is unnamed, and the season label may be a typo.
- Revenant, retrieved via search summaries:
  - The Old Ways update. The search summary says April 2020, but the season is unresolved.
    - Silence went from 1 charge to 2. Its status effect duration went from 10 s to 20 s, per the summaries. Silence also disables Gibraltar's Gun Shield.
    - Death Totem revive health went from 1 HP to 50 HP, or to the player's health at touch if that was lower.
    - A low-confidence note says the Low Profile passive was lost.
  - A Silence duration cut from 10 s to 8 s appears in an excerpt of EA's Resurrection patch notes. It was not tied clearly to Revenant, so it is recorded as `DISPUTED`.
  - The Revenant Reborn rework, Season 18. A forum snippet says Death Totem was replaced by a shadow shroud that absorbs extra damage. An EA dev AMA exists (August 2023, `ea.com/news/august-2023-revenant-dev-ama`). I recall the new kit as Assassin's Instinct, Shadow Pounce and Forged Shadows. That is memory only.
- Loba, Rampart and Horizon: no balance history retrieved. The change rows are `UNAVAILABLE`.
- Class history, hitbox changes, notable interactions, counterplay, synergies, and popularity or competitive relevance: not retrieved. I do not write any from memory, because competitive and popularity data must not come from memory.
- Legend upgrades (the Season 14-era upgrades and removal/rework, and the current perks as of S31): not retrieved. The rows are `UNAVAILABLE`.

## Quantitative data

The file `/home/user/Australia-Game-/apex-legends-research/raw/legends-03-crypto.json` holds 62 rows.

| Dataset | Rows | Notes |
|---|---|---|
| legends | 5 | |
| legend_abilities | 18 | |
| legend_stats | 17 | 15 `UNAVAILABLE` placeholders, 2 `THIRD_PARTY` rows |
| legend_upgrades | 5 | All `UNAVAILABLE` |
| legend_changes | 17 | 14 with data, 3 `UNAVAILABLE` |

Of the 14 change rows with data:
- 12 are `THIRD_PARTY`, including 5 Revenant and 7 Crypto rows.
- 2 are `DISPUTED`.
- None are `OFFICIAL_CONFIRMED`. Two Crypto rows cite EA URLs, but only through search summaries, so they are tagged `THIRD_PARTY` with `source_tier` 2.

## Source references

- https://www.ea.com/games/apex-legends/apex-legends/news/27-1-designers-notes
- https://www.ea.com/games/apex-legends/apex-legends/news/amped-patch-notes
- https://forums.ea.com/discussions/apex-legends-feedback-en/crypto-changes--early-thoughts--feedback/13849181
- https://www.gamespot.com/articles/apex-legends-season-12-buffs-crypto-and-hes-finally-good/1100-6500170/
- https://gamespot.com/articles/apex-legends-the-old-ways-update-gives-revenant-so/1100-6475744/
- https://dotesports.com/?p=241424
- https://forums.ea.com/discussions/apex-legends-feedback-en/re-revenant-buff/8413525
- https://www.ea.com/ea-studios/motive/news/resurrection-patch-notes
- https://forums.ea.com/discussions/apex-legends-general-discussion-en/season-18-resurrection-and-revenant-rework/5712619
- https://www.ea.com/news/august-2023-revenant-dev-ama
- https://gameinformer.com/exclusive-feature/2024/01/30/the-truth-behind-apex-legends-revenant-rework

## Evidence quality

- All of the retrieved evidence is search-result summaries, not full pages. Nothing is `OFFICIAL_CONFIRMED`.
- Recall rows are limited to structural facts: ability names, slots, release season and date.
- Numeric ability stats are mostly `UNAVAILABLE`, to avoid guessing.

## Contradictions

- The "Season 31" claim in a forum post conflicts with the Season 27/28 context of the same discussion.
- The attribution of the Crypto enemy-EMP interactions is unclear. It could be the Season 12 launch patch or a midseason patch (the "Amped" label).
- The season of The Old Ways update is unresolved. The search summary says April 2020, which sits at the S04/S05 boundary.
- A Silence 10 s to 8 s reduction appears in the Resurrection patch notes excerpt. It is unclear whether it applies to Revenant.
- Season 31 "Cipher" (started 2026-11-03) is not confirmed here. The user-provided claim is taken from the task text, not from a retrieved source.

## Historical coverage gaps

- Loba (S05), Rampart (S06) and Horizon (S07): all balance history, hitboxes, class changes, upgrades and perks.
- Crypto: the S03 launch kit, the S04 to S11 changes (Neurolink radius, drone health and cooldown), the S14 upgrades and the S31 perks.
- Revenant: the S04 launch kit and numbers, the changes between The Old Ways and S18, and post-S18 Reborn tuning.
- Class system history, hitbox size changes, and competitive/ALGS relevance and pick rates, which need a retrieved source.

## Limitations

- The search budget was exhausted. Rows rest on two search summaries and on memory for structure only.
- No patch_id values were assigned because the dates and slugs were not confirmed.

## Unresolved questions

- What did the 27.1 Designer's Notes say exactly, change by change? Which season and patch carried Crypto's Season 12 buff, and which carried Revenant's Old Ways changes?
- What are the Loba, Rampart and Horizon changelogs?
- What were the S14 legend upgrades, and what are the current perks at S31?
- Did Crypto lose a base-kit element in S31?
- Which seasons changed hitboxes?
