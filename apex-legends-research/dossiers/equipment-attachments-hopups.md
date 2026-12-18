# Equipment Intelligence: Attachments and Hop-Ups (label: equipment-attachments-hopups)

Status: PARTIAL. Only one WebSearch call returned results. The other four calls in the first batch (and all later planned searches) were refused because the shared 200-call web search budget was exhausted. No further searching was attempted and no workaround was used. The dataset is therefore thin and should be treated as a skeleton plus a handful of third-party-sourced facts. A follow-up run is needed once search budget refills.

## Findings

1. Season 31 "Cipher" (starting 2026-11-03) was NOT confirmed this session. No search touched it.
2. Hop-ups with retrieved (third-party) information, from the single search summary:
   - Turbocharger: reduces spin-up time; listed on Devotion LMG and HAVOC Rifle (Apex Legends Wiki, via summary).
   - Selectfire Receiver: switches firing modes (Dexerto attachments guide, via summary).
   - Skullpiercer Rifling: raises headshot damage; listed for Longbow DMR and Wingman (EA forums community thread, via summary).
   - Hammerpoint Rounds: boosts damage to unshielded targets; removed in Season 9, returned to loot pool in Season 12 (summary, source page unattributed).
   - Disruptor Rounds: boosts damage to shielded targets; Peacekeeper and Alternator. Status DISPUTED (EA forum post says vaulted; wiki list says available).
   - Kinetic Feeder: auto-loads and shortens choke while sliding; Peacekeeper and Triple Take; summary says it arrived at the start of Season 12; wiki list reportedly marks it unavailable. Low confidence.
3. Other hop-ups named in the brief (Anvil Receiver, Double Tap Trigger, Precision Choke, Boosted Loader, Deadeye's Tempo, Quickdraw Holster, Gun Shield) are recorded as existence-only rows with introduction/removal seasons null. The brief's "Gun Shield" and "bullet cartridge" items could not be verified.
4. Attachment categories (optics ladder, magazines by element, stocks, barrel stabilizer, laser sight, shotgun bolt) are recorded from model recall as names only (RECALL_UNVERIFIED), with no seasons and no numbers.

## Quantitative data

No numeric attachment or hop-up values were retrieved. Magazine capacities per tier, recoil reductions, Hammerpoint/Disruptor damage percentages, and Skullpiercer multipliers are recorded as explicit UNAVAILABLE rows (null) in `equipment_changes` rather than recalled. Pick rates and usage statistics for hop-ups/attachments were not sought and are UNAVAILABLE.

Row counts: equipment 32, equipment_changes 16, loot_pools 5.

## Source references

- https://apexlegends.fandom.com/wiki/Hop-Up (community wiki, tier 8)
- https://apexlegends.wiki.gg/wiki/Attachment (returned, not relied on for a specific fact)
- https://dotesports.com/apex-legends/news/all-hop-ups-in-apex-legends-explained (tier 9; rotation lists dated October 2024 per summary)
- https://forums.ea.com/discussions/apex-legends-general-discussion-en/every-attachment-explained/5438679 (community post on EA forums, treated as THIRD_PARTY, not official)
- https://dexerto.com/apex-legends/complete-apex-legends-attachments-guide-498577 (tier 9)
- Also returned but unused: titanfall.wiki.gg and titanfall.fandom.com attachment pages, esports.gg and progameguides attachment guides, shacknews attachment article.

## Evidence quality

Weak. Zero OFFICIAL_CONFIRMED rows. All sourced facts come from one search summary, and the summary did not always map claims to specific URLs; where unclear, the evidence note says so. Season numbers (S09 removal, S12 return/introduction) are not cross-checked against EA patch-note slugs, which the contract requires for season-number claims.

## Contradictions

- Disruptor Rounds: vaulted (EA forum community post) vs available (wiki list). Kept as DISPUTED.
- Kinetic Feeder: introduction in Season 12 per summary, but wiki list marks it unavailable; also recollection suggests the intro season may differ. Kept as DISPUTED; do not use S12 as authoritative.
- Dot Esports rotation lists (Oct 2024) vs wiki current state: dated sources likely stale.

## Historical coverage gaps

Essentially everything: introduction/removal/return seasons for Turbocharger, Selectfire, Skullpiercer, Anvil Receiver, Double Tap Trigger, Precision Choke, Boosted Loader, Deadeye's Tempo, Quickdraw Holster, Gun Shield; Digital Threat optic history; per-weapon compatibility changes over time; all numeric changes; any Season 26-31 equipment changes; mode-specific loot pools (Arenas, Mixtape, LTMs); crafting/care package hop-up availability.

## Limitations

Search budget exhaustion; WebSearch summaries only; no page fetches. The interaction analysis between attachment/hop-up changes and weapon balance and strategy that the brief requested cannot be written responsibly from this evidence. The only defensible, evidence-grounded observation is structural: hop-ups are tied to specific weapons, so adding, removing or rotating a hop-up (e.g. Hammerpoint's Season 9 removal and Season 12 return per summary) changes loot-pool composition and weapon viability without a direct numeric weapon patch. That is an INFERENCE, not a retrieved finding.

## Unresolved questions

- Exact intro/removal/return seasons and patch ids for each hop-up (verify against EA patch-note slugs).
- Current hop-up rotation and compatibility as of Season 31 (and whether Season 31 "Cipher" is correct).
- Numeric effects and their changes by season.
- Whether Gun Shield, Mod-variant hop-ups and a bullet cartridge attachment exist.
