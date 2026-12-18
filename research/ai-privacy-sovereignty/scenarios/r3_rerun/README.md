Post-review (R3) re-run of the scenario model, 18 Dec 2026.

- `scen.py`: allocation, central blend and the original Monte Carlo (reads scenarios.json; note that scenarios.json now holds the REVISED allocations, so `python3 scen.py` reproduces the original only if pointed at the original values stored under `post_review_revisions.original_values`).
- `revised.py`: revised driver allocations (D1, D2, D4, D6), residual prior 25/50/25, mu 0.25/0.15/0.10, and the variant runs.
- `final.py`: revised Monte Carlo (mu x U(0,2), prior as uniform-residual mixture) for global and regions; writes final_res.json.
- `extra.py`: population weighting, sensitivity tests, reviewer re-readings.

Run from this directory: `python3 final.py && python3 extra.py`.
