# Model results digest (v2) — generated from models/*.py outputs in data/

All figures HYPOTHETICAL model outputs, USD per Vera Rubin GPU package unless stated. Incremental NPV = NPV(ownership model) − NPV(one-time sale); the sale is cash at shipment.

## Base calibration
- Sale price P $75,000; GM 72% → Nvidia COGS $21,000; non-Nvidia server content X $45,000; all-in market value A $120,000; Nvidia cash capex to own K $66,000.
- Market price $8.0/GPU-hr year 1, −18%/yr: path [8.0, 6.56, 5.38, 4.41, 3.62]; utilization 85%; life 5 yrs; residual 5% of A ($6,000); discount 12%; maintenance 2% of A/yr; compliance $1,500/yr; loss hazard 1%/yr; ops 10% of revenue; tax 15%.
- Hosting cost $5,674/yr = $0.76 per billable hour. Host break-even under reported terms ≈ $6.40/hr; with $0.50 margin ≈ $6.96/hr.
- Market-consistency check: an ordinary outside buyer (no export-compliance cost or loss hazard) paying A=$120k and renting at market earns IRR 13.0% (NPV at 12% $1,942). I.e. the base prices hardware at its rental value. A buyer bearing the same compliance cost and hazard as the regional-cloud framework earns 9.0% (NPV at 12% $-5,939).
- Price path: below the host's reported-terms break-even ($6.40) from year 3 ($5.38); below the $6.96 break-even-with-margin from year 2 ($6.56).
- Channel-defection breakeven (sales lost per GPU retained at which owning = selling): favourable case 0.484 (v1 figure 0.565 is superseded); base: any defection makes ownership worse (base incremental already negative).
- Favourable (reported-terms headline) case = v1 base: {'rate_y1': 8.5, 'price_decline': 0.15, 'residual_pct': 0.1, 'compliance_per_year': 500.0, 'loss_hazard': 0.0, 'discount_rate': 0.09}.

## NPV by model and case ($/GPU; incremental vs sale in brackets)

| Case | M1 sale | M2 sale+SW | M3 own&operate | M4 own+rev-share (reported) | M4c (host must break even) | buyer IRR at $120k | host cloud NPV M4 / M4c (13%) |
|---|---|---|---|---|---|---|---|
| low | 54,000 | 55,116 | -40,570 (-94,570) | -24,684 (-78,684) | -48,820 (-102,820) | -41.4% | -16,525 / 8,514 |
| base | 54,000 | 55,391 | 48,061 (-5,939) | 52,770 (-1,230) | 27,611 (-26,389) | 13.0% | -4,288 / 20,147 |
| favourable | 54,000 | 55,480 | 83,317 (+29,317) | 80,149 (+26,149) | 58,507 (+4,507) | 22.6% | 4,432 / 23,382 |
| high | 54,000 | 55,707 | 198,251 (+144,251) | 139,944 (+85,944) | 138,649 (+84,649) | 59.5% | 54,375 / 55,437 |

Case definitions: low = $6.50, −30%/yr, 65% util, 4 yrs, 15% discount, 0% residual, $3k compliance, 3% hazard, 0.15 defection; high = $10, −8%, 95%, 6 yrs, 9%, 15% residual, $500 compliance, 0 hazard.

Other base-case metrics per model:
- M2: npv=55390.544, lifetime_revenue=77025.0, lifetime_net_cash=55822.5
- M3: npv=48060.926, lifetime_revenue=203893.735, lifetime_net_cash=76525.561, incremental_npv=-5939.074, opportunity_cost_irr=0.09, payback_vs_sale_years=3.855, value_capture_multiple=0.89, cash_cost_irr=0.577, avg_roic_cash_basis=0.313, after_tax_incremental=-7595.671
- M4: npv=52769.514, lifetime_revenue=167472.282, lifetime_net_cash=88160.152, incremental_npv=-1230.486, opportunity_cost_irr=0.115, payback_vs_sale_years=3.77, value_capture_multiple=0.977, cash_cost_irr=0.515, avg_roic_cash_basis=0.485, after_tax_incremental=-3593.372
- M4c: npv=27610.754, lifetime_revenue=130733.111, lifetime_net_cash=51420.98, incremental_npv=-26389.246, opportunity_cost_irr=-0.01, payback_vs_sale_years=None, value_capture_multiple=0.511, cash_cost_irr=0.356, avg_roic_cash_basis=0.177, after_tax_incremental=-24978.318
Favourable-case metrics:
- M3: npv=83316.618, lifetime_revenue=234722.98, lifetime_net_cash=114382.922, incremental_npv=29316.618, opportunity_cost_irr=0.217, payback_vs_sale_years=2.975, value_capture_multiple=1.543, cash_cost_irr=0.777, avg_roic_cash_basis=0.495, after_tax_incremental=22767.685
- M4: npv=80149.115, lifetime_revenue=183819.798, lifetime_net_cash=115319.798, incremental_npv=26149.115, opportunity_cost_irr=0.187, payback_vs_sale_years=3.441, value_capture_multiple=1.484, cash_cost_irr=0.607, avg_roic_cash_basis=0.585, after_tax_incremental=20075.306
- M4c: npv=58507.479, lifetime_revenue=154003.011, lifetime_net_cash=85503.011, incremental_npv=4507.479, opportunity_cost_irr=0.109, payback_vs_sale_years=3.909, value_capture_multiple=1.083, cash_cost_irr=0.515, avg_roic_cash_basis=0.367, after_tax_incremental=1679.916

## Breakevens (value at which ownership NPV = sale NPV, others at case)

- market-consistent base M3: rate_y1=8.324, utilization=0.884, price_decline=0.157, discount_rate=0.09, sale_price=69330.786, tier1=None, life_years_min=7
- market-consistent base M4: rate_y1=8.152, utilization=0.858, price_decline=0.172, discount_rate=0.115, sale_price=73825.425, tier1=5.066, life_years_min=6
- market-consistent base M4c: rate_y1=10.123, utilization=None, price_decline=0.075, discount_rate=None, sale_price=49809.827, tier1=None, life_years_min=None
- favourable M3: rate_y1=7.087, utilization=0.709, price_decline=0.254, discount_rate=0.217, sale_price=103848.546, tier1=None, life_years_min=4
- favourable M4: rate_y1=5.548, utilization=0.702, price_decline=0.288, discount_rate=0.187, sale_price=100731.615, tier1=3.869, life_years_min=4
- favourable M4c: rate_y1=8.16, utilization=0.823, price_decline=0.167, discount_rate=0.109, sale_price=79435.512, tier1=4.554, life_years_min=5

Breakeven start price by life × utilization (M4, base): 
  life 3, util 65%: $18.49
  life 3, util 75%: $15.71
  life 3, util 85%: $13.58
  life 3, util 95%: $11.90
  life 4, util 65%: $15.72
  life 4, util 75%: $13.07
  life 4, util 85%: $10.59
  life 4, util 95%: $8.08
  life 5, util 65%: $13.65
  life 5, util 75%: $10.55
  life 5, util 85%: $8.15
  life 5, util 95%: $6.23
  life 6, util 65%: $11.92
  life 6, util 75%: $9.08
  life 6, util 85%: $7.00
  life 6, util 95%: $5.73

## Discount-rate curve (incremental NPV)

- rate=0.070, M3_base=4,396, M4_base=11,523, M4c_base=-17,743, M3_favourable=35,291, M4_favourable=32,867, M4c_favourable=9,691
- rate=0.090, M3_base=39, M4_base=6,131, M4c_base=-21,388, M3_favourable=29,317, M4_favourable=26,149, M4c_favourable=4,507
- rate=0.110, M3_base=-4,016, M4_base=1,133, M4c_base=-24,780, M3_favourable=23,778, M4_favourable=19,944, M4c_favourable=-294
- rate=0.120, M3_base=-5,939, M4_base=-1,230, M4c_base=-26,389, M3_favourable=21,159, M4_favourable=17,018, M4c_favourable=-2,563
- rate=0.130, M3_base=-7,797, M4_base=-3,509, M4c_base=-27,944, M3_favourable=18,633, M4_favourable=14,201, M4c_favourable=-4,750
- rate=0.150, M3_base=-11,329, M4_base=-7,828, M4c_base=-30,898, M3_favourable=13,844, M4_favourable=8,876, M4c_favourable=-8,893
- rate=0.180, M3_base=-16,208, M4_base=-13,766, M4c_base=-34,980, M3_favourable=7,260, M4_favourable=1,587, M4c_favourable=-14,586

## Stress table (incremental NPV vs sale)

- Market-consistent base (v2): M3 -5939.0735053672, M4 -1230.4857237572178, M4c -26389.245890218284
- Reported-terms favourable case (v1 base: $8.50, -15%, 9%, low frictions): M3 29316.618396843936, M4 26149.114519476578, M4c 4507.47879506734
- Price falls 30%/yr (cadence: Rubin Ultra 2027, Feynman 2028): M3 -32246.24825792145, M4 -22446.098656193088, M4c -52696.420642772544
- 4-year economic life: M3 -13931.096173855192, M4 -14024.640603319278, M4c -32244.436897816613
- Utilization 70% (no take-or-pay): M3 -31796.216418295287, M4 -24184.94004919185, M4c -47696.21772945385
- Compliance $3k/GPU-yr: M3 -11532.700683915922, M4 -6824.112902305946, M4c -31982.87306876701
- Loss hazard 5%/yr (seizure, licence loss, host default): M3 -14177.249076635977, M4 -11299.092502796702, M4c -33281.51292850897
- Channel defection 0.25 GPUs lost per GPU owned: M3 -19439.0735053672, M4 -14730.485723757218, M4c -39889.245890218284
- Residual 0% (export-restricted resale): M3 -9176.777268373784, M4 -4468.189486763802, M4c -29626.94965322487
- '$5 per die' reading ($10 per package): M3 -5939.0735053672, M4 31498.506254253112, M4c -19822.456162525115
- Antitrust cap: senior tranche $3: M3 -5939.0735053672, M4 -39272.2557718174, M4c -44986.789131603655
- Combined moderate frictions (compliance $2k, hazard 3%, defection 0.25): M3 -25417.15600384239, M4 -21652.73289511743, M4c -45181.64050592248
- Combined moderate frictions + 30% decline: M3 -50133.30102144981, M4 -41382.80849839382, M4c -69897.78552352992
- Favourable case + host-cloud constraint enforced (M4c): M3 n/a, M4 n/a, M4c 4507.47879506734

## Tornado (M4, base; unfavourable / favourable)

- Billable utilization (65% / 95%): -31,836 / 14,072
- Forgone sale price ($100k / $60k): -27,421 / 14,484
- Nvidia senior tranche ($4 / $6): -18,375 / 14,032
- Annual price decline (30% / 8%): -22,446 / 7,528
- Starting GPU-hour price ($6 / $10): -16,203 / 13,101
- Economic life (4 / 6 yrs): -14,025 / 7,619
- Compliance cost ($5k / $0.5k per GPU-yr): -14,282 / 2,499
- Non-Nvidia server content ($50k / $34k): -6,468 / 10,293
- Risk-adjusted discount rate (15% / 9%): -7,828 / 6,131
- Channel defection (0.25 / 0 lost GPUs per owned): -14,730 / -1,230
- Maintenance (4% / 1% of all-in): -10,180 / 3,244
- Annual loss hazard (5% / 0%): -11,299 / 1,422
- Residual value (0% / 15% of all-in): -4,468 / 5,245
- Nvidia share above $8 (30% / 70%): -1,230 / -1,230

## Monte Carlo (20,000 draws, seed 7)

- M4_corr_9-15: P(own>sell) 20.8%, mean -21,538, P5 -63,928, P50 -21,653, P95 21,679
- M4_indep_9-15: P(own>sell) 15.3%, mean -21,888, P5 -56,024, P50 -22,183, P95 13,896
- M4_corr_7-12: P(own>sell) 27.9%, mean -16,389, P5 -61,121, P50 -16,572, P95 29,587
- M4c_corr_9-15: P(own>sell) 9.4%, mean -42,792, P5 -91,772, P50 -44,162, P95 10,716
- M3_corr_9-15: P(own>sell) 26.8%, mean -23,040, P5 -81,758, P50 -26,131, P95 46,448

## Funding-cost comparison (identical owner economics incl. compliance and hazard, $120k all-in, at each owner's cost of capital)

- Hyperscaler / Nvidia-grade funding (~8.5%): 1,099
- IG neocloud, contracted (~10%): -2,024
- Corporate neocloud (~13%): -7,797
- Distressed neocloud (~17%): -14,634
- Nvidia: incremental vs selling, same 8.5%: 1,099

## Cumulative undiscounted cash per GPU at end of life (base)

{'M1': 54000, 'M2': 55822, 'M3': 76526, 'M4': 88160, 'M4c': 51421}  favourable: {'M1': 54000, 'M2': 55822, 'M3': 114383, 'M4': 115320, 'M4c': 85503}

## Company scenarios 2027–2040 (calendar years; $B)

### conservative
Inputs: retained share {'2027': 0.02, '2028': 0.03, '2030': 0.02, '2035': 0.01, '2040': 0.01}; displacement 1.0; defection 0.25; unit model M4c; unit params {'rate_y1': 6.5, 'price_decline': 0.3, 'utilization': 0.7, 'life_years': 4, 'residual_pct': 0.0, 'compliance_per_year': 3000.0, 'loss_hazard': 0.03, 'sale_price': 75000, 'third_party_capex': 45000}; price decline 0.3; 

| Year | Revenue | Recurring % | Rental rev | GM | Op margin | FCF | FCF sell-only | Fleet capex | Fleet NBV | ROIC | ROIC sell-only | Retained GPUs (M) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2027 | 715 | 1.3% | 5 | 70.3% | 62.2% | 329 | 345 | 12 | 9 | 546% | 560% | 0.18 |
| 2028 | 547 | 2.5% | 8 | 65.3% | 55.6% | 262 | 280 | 15 | 16 | 226% | 252% | 0.21 |
| 2030 | 572 | 2.4% | 7 | 59.9% | 48.8% | 227 | 238 | 10 | 14 | 223% | 265% | 0.14 |
| 2032 | 657 | 2.2% | 7 | 59.0% | 47.8% | 257 | 267 | 10 | 14 | 220% | 257% | 0.13 |
| 2035 | 790 | 1.9% | 6 | 57.5% | 46.4% | 302 | 309 | 7 | 11 | 215% | 241% | 0.10 |
| 2040 | 981 | 1.8% | 6 | 57.7% | 46.7% | 376 | 385 | 9 | 13 | 215% | 235% | 0.12 |

Value summary ($B unless ratio): cum_fcf_delta_2027_2032=-79.037, cum_fcf_delta_2027_2040=-147.629, min_cum_fcf_delta=-147.629, first_year_fcf_crossover=None, first_year_cum_fcf_breakeven=None, rev_2040_own=980.89, rev_2040_sell=985.863, recurring_pct_2040=0.018, fleet_nbv_2040=12.684, peak_fleet_nbv=16.349, roic_2040_own=2.148, roic_2040_sell=2.345, op_margin_2040_own=0.467, op_margin_2040_sell=0.475, value_delta_explicit_9pct=-92.992, value_delta_terminal_9pct=-50.494, value_delta_total_9pct=-143.486, value_delta_explicit_12pct=-82.326, value_delta_terminal_12pct=-23.333, value_delta_total_12pct=-105.659

### base
Inputs: retained share {'2027': 0.03, '2028': 0.04, '2030': 0.06, '2035': 0.08, '2040': 0.08}; displacement 0.75; defection 0.1; unit model M4c; unit params {'rate_y1': 8.0, 'utilization': 0.85, 'life_years': 5, 'residual_pct': 0.05, 'compliance_per_year': 1500.0, 'loss_hazard': 0.01, 'sale_price': 75000, 'third_party_capex': 45000}; price decline 0.18; 

| Year | Revenue | Recurring % | Rental rev | GM | Op margin | FCF | FCF sell-only | Fleet capex | Fleet NBV | ROIC | ROIC sell-only | Retained GPUs (M) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2027 | 716 | 2.2% | 10 | 71.4% | 63.3% | 330 | 349 | 18 | 15 | 557% | 565% | 0.28 |
| 2028 | 890 | 3.7% | 26 | 70.6% | 62.3% | 419 | 446 | 31 | 36 | 391% | 448% | 0.46 |
| 2030 | 1,160 | 7.2% | 73 | 68.6% | 60.0% | 533 | 570 | 60 | 95 | 265% | 377% | 0.89 |
| 2032 | 1,399 | 9.7% | 122 | 67.1% | 58.4% | 637 | 669 | 81 | 150 | 213% | 354% | 1.19 |
| 2035 | 1,768 | 12.0% | 192 | 65.6% | 56.7% | 793 | 827 | 120 | 233 | 177% | 325% | 1.75 |
| 2040 | 2,347 | 13.1% | 277 | 63.8% | 54.6% | 1,035 | 1,058 | 160 | 332 | 155% | 299% | 2.29 |

Value summary ($B unless ratio): cum_fcf_delta_2027_2032=-182.655, cum_fcf_delta_2027_2040=-406.021, min_cum_fcf_delta=-406.021, first_year_fcf_crossover=None, first_year_cum_fcf_breakeven=None, rev_2040_own=2346.828, rev_2040_sell=2216.237, recurring_pct_2040=0.131, fleet_nbv_2040=331.524, peak_fleet_nbv=331.524, roic_2040_own=1.551, roic_2040_sell=2.99, op_margin_2040_own=0.546, op_margin_2040_sell=0.58, value_delta_explicit_9pct=-238.723, value_delta_terminal_9pct=-124.105, value_delta_total_9pct=-362.828, value_delta_explicit_12pct=-206.075, value_delta_terminal_12pct=-57.347, value_delta_total_12pct=-263.422

### accelerated
Inputs: retained share {'2027': 0.04, '2028': 0.06, '2030': 0.15, '2035': 0.25, '2040': 0.3}; displacement 0.5; defection 0.0; unit model M4; unit params {'rate_y1': 9.0, 'utilization': 0.88, 'life_years': 6, 'residual_pct': 0.12, 'compliance_per_year': 1000.0, 'loss_hazard': 0.005, 'sale_price': 75000, 'third_party_capex': 45000}; price decline 0.12; Requires an extension event: ownership extended beyond export-controlled markets (e.g. US/allied neoclouds) and sustained 3+ years.

| Year | Revenue | Recurring % | Rental rev | GM | Op margin | FCF | FCF sell-only | Fleet capex | Fleet NBV | ROIC | ROIC sell-only | Retained GPUs (M) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2027 | 746 | 2.9% | 16 | 72.5% | 65.0% | 346 | 367 | 25 | 22 | 596% | 595% | 0.38 |
| 2028 | 1,031 | 5.4% | 49 | 72.3% | 64.7% | 479 | 514 | 52 | 64 | 433% | 512% | 0.80 |
| 2030 | 1,616 | 16.0% | 246 | 71.6% | 63.9% | 672 | 767 | 205 | 308 | 250% | 436% | 3.10 |
| 2032 | 2,246 | 27.2% | 592 | 71.0% | 63.2% | 940 | 953 | 329 | 679 | 156% | 395% | 4.97 |
| 2035 | 3,450 | 40.1% | 1,352 | 70.3% | 62.3% | 1,474 | 1,258 | 596 | 1,419 | 111% | 359% | 8.93 |
| 2040 | 5,699 | 50.2% | 2,808 | 69.5% | 61.2% | 2,533 | 1,772 | 1,063 | 2,823 | 87% | 334% | 15.75 |

Value summary ($B unless ratio): cum_fcf_delta_2027_2032=-294.753, cum_fcf_delta_2027_2040=2826.83, min_cum_fcf_delta=-294.753, first_year_fcf_crossover=2033, first_year_cum_fcf_breakeven=2035, rev_2040_own=5699.227, rev_2040_sell=3482.009, recurring_pct_2040=0.502, fleet_nbv_2040=2823.238, peak_fleet_nbv=2823.238, roic_2040_own=0.874, roic_2040_sell=3.34, op_margin_2040_own=0.612, op_margin_2040_sell=0.621, value_delta_explicit_9pct=956.272, value_delta_terminal_9pct=4079.49, value_delta_total_9pct=5035.762, value_delta_explicit_12pct=666.969, value_delta_terminal_12pct=1885.077, value_delta_total_12pct=2552.045

### overreach_stress
Inputs: retained share {'2027': 0.04, '2028': 0.08, '2030': 0.15, '2035': 0.2, '2040': 0.2}; displacement 1.0; defection 0.25; unit model M4c; unit params {'rate_y1': 6.5, 'utilization': 0.7, 'life_years': 4, 'residual_pct': 0.0, 'compliance_per_year': 3000.0, 'loss_hazard': 0.03, 'sale_price': 75000, 'third_party_capex': 45000}; price decline 0.3; Stress: Nvidia retains at accelerated scale but meets conservative unit economics and a 2030 GPU-rental price bust.

| Year | Revenue | Recurring % | Rental rev | GM | Op margin | FCF | FCF sell-only | Fleet capex | Fleet NBV | ROIC | ROIC sell-only | Retained GPUs (M) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2027 | 703 | 2.1% | 10 | 70.8% | 62.7% | 318 | 351 | 24 | 18 | 542% | 569% | 0.37 |
| 2028 | 846 | 4.4% | 30 | 68.8% | 60.3% | 369 | 450 | 61 | 56 | 355% | 450% | 0.92 |
| 2030 | 1,045 | 9.8% | 92 | 64.5% | 48.0% | 397 | 578 | 150 | 121 | 164% | 378% | 2.22 |
| 2032 | 1,232 | 12.2% | 136 | 58.6% | 49.1% | 428 | 680 | 203 | 253 | 137% | 355% | 2.98 |
| 2035 | 1,526 | 15.5% | 217 | 52.6% | 42.5% | 482 | 843 | 301 | 400 | 92% | 326% | 4.39 |
| 2040 | 2,018 | 16.2% | 296 | 49.6% | 39.2% | 614 | 1,079 | 400 | 550 | 78% | 299% | 5.73 |

Value summary ($B unless ratio): cum_fcf_delta_2027_2032=-908.062, cum_fcf_delta_2027_2040=-3978.231, min_cum_fcf_delta=-3978.231, first_year_fcf_crossover=None, first_year_cum_fcf_breakeven=None, rev_2040_own=2017.739, rev_2040_sell=2259.242, recurring_pct_2040=0.162, fleet_nbv_2040=550.173, peak_fleet_nbv=550.173, roic_2040_own=0.783, roic_2040_sell=2.991, op_margin_2040_own=0.392, op_margin_2040_sell=0.58, value_delta_explicit_9pct=-1940.865, value_delta_terminal_9pct=-2492.035, value_delta_total_9pct=-4432.9, value_delta_explicit_12pct=-1578.336, value_delta_terminal_12pct=-1151.535, value_delta_total_12pct=-2729.871

### Scenario overlays (PV $B)

- [base] Base (M4c, displacement 75%, defection 10%): value_delta_explicit_9pct=-239, value_delta_terminal_9pct=-124, value_delta_explicit_12pct=-206, value_delta_terminal_12pct=-57, cum_fcf_delta_2027_2032=-183, min_cum_fcf_delta=-406, fleet_nbv_2040=332
- [base] Base with reported waterfall, no host constraint (M4): value_delta_explicit_9pct=-79, value_delta_terminal_9pct=168, value_delta_explicit_12pct=-81, value_delta_terminal_12pct=77, cum_fcf_delta_2027_2032=-141, min_cum_fcf_delta=-156, fleet_nbv_2040=332
- [base] Base, fully supply-constrained (displacement 100%): value_delta_explicit_9pct=-325, value_delta_terminal_9pct=-234, value_delta_explicit_12pct=-277, value_delta_terminal_12pct=-108, cum_fcf_delta_2027_2032=-223, min_cum_fcf_delta=-583, fleet_nbv_2040=332
- [base] Base, licence-gated markets only (displacement 0%): value_delta_explicit_9pct=21, value_delta_terminal_9pct=206, value_delta_explicit_12pct=6, value_delta_terminal_12pct=95, cum_fcf_delta_2027_2032=-60, min_cum_fcf_delta=-61, fleet_nbv_2040=332
- [base] Base, no channel defection: value_delta_explicit_9pct=-204, value_delta_terminal_9pct=-80, value_delta_explicit_12pct=-178, value_delta_terminal_12pct=-37, cum_fcf_delta_2027_2032=-166, min_cum_fcf_delta=-335, fleet_nbv_2040=332
- [base] Base, favourable unit terms ($8.50, -15%, 10% residual, low frictions): value_delta_explicit_9pct=-86, value_delta_terminal_9pct=155, value_delta_explicit_12pct=-86, value_delta_terminal_12pct=72, cum_fcf_delta_2027_2032=-141, min_cum_fcf_delta=-161, fleet_nbv_2040=375
- [base] Base, favourable unit terms + M4: value_delta_explicit_9pct=35, value_delta_terminal_9pct=387, value_delta_explicit_12pct=8, value_delta_terminal_12pct=179, cum_fcf_delta_2027_2032=-114, min_cum_fcf_delta=-114, fleet_nbv_2040=375
- [accelerated] Accelerated as published (M4, reported waterfall): value_delta_explicit_9pct=956, value_delta_terminal_9pct=4,079, value_delta_explicit_12pct=667, value_delta_terminal_12pct=1,885, cum_fcf_delta_2027_2032=-295, min_cum_fcf_delta=-295, fleet_nbv_2040=2,823
- [accelerated] Accelerated with host constraint (M4c): value_delta_explicit_9pct=575, value_delta_terminal_9pct=2,952, value_delta_explicit_12pct=380, value_delta_terminal_12pct=1,364, cum_fcf_delta_2027_2032=-318, min_cum_fcf_delta=-318, fleet_nbv_2040=2,823
- [accelerated] Accelerated, fully supply-constrained (displacement 100%): value_delta_explicit_9pct=93, value_delta_terminal_9pct=2,486, value_delta_explicit_12pct=-16, value_delta_terminal_12pct=1,149, cum_fcf_delta_2027_2032=-573, min_cum_fcf_delta=-666, fleet_nbv_2040=2,823
