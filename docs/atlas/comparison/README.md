# The concept beside the game

Every picture shows the same moment of the same match three times: the approved concept on the left, the game in the middle, and on the right what differs, in red. `tools/atlas/compare.cjs` made them from the delivered source in headless Chromium; phones and the tablet are emulated sizes, no physical device was used. The check is part of `npm test`.

Why there is a difference at all is explained in `../DIFFERENCES.md`, line by line. A pixel counts as different when a colour channel is off by more than 40 of 255. The scenes carry the concept's own words, so that only the drawing is compared: the finished match says "You are $3,107 behind" here, while the game itself speaks of a finished match in the past tense (see `../match/`).

| Picture | What it shows | Different pixels | Limit |
|---|---|---:|---:|
| `desktop-1360-1-region.jpg` | Desktop, 1360 pixels: day one, the region tab | 0.06% | 0.5% |
| `desktop-1360-2-region-tas.jpg` | Desktop, 1360 pixels: Tasmania selected | 0.31% | 0.5% |
| `desktop-1360-3-adviser.jpg` | Desktop, 1360 pixels: the Adviser tab with "Why am I ahead?" | 0.29% | 0.5% |
| `desktop-1360-4-adviser-rival.jpg` | Desktop, 1360 pixels: the Adviser tab with "What will the rival do next?" | 0.29% | 0.5% |
| `desktop-1360-5-plan.jpg` | Desktop, 1360 pixels: the Plan tab | 0.29% | 0.5% |
| `desktop-1360-6-layer-value.jpg` | Desktop, 1360 pixels: the filter "Best value" | 0.40% | 0.5% |
| `desktop-1360-7-layer-rival.jpg` | Desktop, 1360 pixels: the filter of the rival | 0.29% | 0.5% |
| `desktop-1360-8-action-result.jpg` | Desktop, 1360 pixels: the result of a site | 0.10% | 0.5% |
| `desktop-1360-9-morning-after-rival.jpg` | Desktop, 1360 pixels: the morning after the rival's turn | 0.04% | 0.5% |
| `desktop-1360-x-final-tas-adviser.jpg` | Desktop, 1360 pixels: the finished match, Tasmania selected, the Adviser tab open | 0.21% | 0.5% |
| `phone-390-1-region.jpg` | Phone, 390 pixels: day one, the region tab | 1.49% | 2.4% |
| `phone-390-2-region-tas.jpg` | Phone, 390 pixels: Tasmania selected | 1.52% | 2.4% |
| `phone-390-3-adviser.jpg` | Phone, 390 pixels: the Adviser tab with "Why am I ahead?" | 1.88% | 2.4% |
| `phone-390-4-adviser-rival.jpg` | Phone, 390 pixels: the Adviser tab with "What will the rival do next?" | 1.66% | 2.4% |
| `phone-390-5-plan.jpg` | Phone, 390 pixels: the Plan tab | 1.80% | 2.4% |
| `phone-390-6-layer-value.jpg` | Phone, 390 pixels: the filter "Best value" | 2.06% | 2.4% |
| `phone-390-7-layer-rival.jpg` | Phone, 390 pixels: the filter of the rival | 1.73% | 2.4% |
| `phone-390-8-action-result.jpg` | Phone, 390 pixels: the result of a site | 49.50% | 52.0% |
| `phone-390-9-morning-after-rival.jpg` | Phone, 390 pixels: the morning after the rival's turn | 1.37% | 2.4% |
| `phone-390-x-final-tas-adviser.jpg` | Phone, 390 pixels: the finished match, Tasmania selected, the Adviser tab open | 2.06% | 2.4% |
| `phone-430-1-region.jpg` | Phone, 430 pixels: day one, the region tab | 1.41% | 1.8% |
| `phone-430-x-final-tas-adviser.jpg` | Phone, 430 pixels: the finished match, Tasmania selected, the Adviser tab open | 2.73% | 3.2% |
| `phone-320-1-region.jpg` | Phone, 320 pixels: day one, the region tab | 19.60% | 22.0% |
| `phone-320-x-final-tas-adviser.jpg` | Phone, 320 pixels: the finished match, Tasmania selected, the Adviser tab open | 16.87% | 22.0% |
| `tablet-820-1-region.jpg` | Tablet, 820 pixels: day one, the region tab | 0.17% | 0.4% |
| `tablet-820-x-final-tas-adviser.jpg` | Tablet, 820 pixels: the finished match, Tasmania selected, the Adviser tab open | 1.14% | 1.4% |

A phone held sideways looks different on purpose, because the concept's action bar covers a third of the map there: `landscape-844-1-region-side-by-side.jpg` and `landscape-844-2-final-side-by-side.jpg` show the concept on the left and the game on the right. `../reference/` holds the captures of the concept that were taken before the work began.
