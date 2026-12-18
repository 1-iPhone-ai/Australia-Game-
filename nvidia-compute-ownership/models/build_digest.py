import json,csv,sys
sys.path.insert(0,'models')
import unit_economics as ue, sensitivity as sens
R=json.load(open('data/unit_economics_results.json'))
print("# Model results digest (v2) — generated from models/*.py outputs in data/\n")
print("All figures HYPOTHETICAL model outputs, USD per Vera Rubin GPU package unless stated. Incremental NPV = NPV(ownership model) − NPV(one-time sale); the sale is cash at shipment.\n")
p=ue.Params()
print(f"## Base calibration\n- Sale price P ${p.sale_price:,.0f}; GM {p.gross_margin:.0%} → Nvidia COGS ${p.mfg_cost():,.0f}; non-Nvidia server content X ${p.third_party_capex:,.0f}; all-in market value A ${p.all_in():,.0f}; Nvidia cash capex to own K ${p.own_capex():,.0f}.")
print(f"- Market price ${p.rate_y1}/GPU-hr year 1, −{p.price_decline:.0%}/yr: path {[round(x,2) for x in ue.price_path(p)]}; utilization {p.utilization:.0%}; life {p.life_years} yrs; residual {p.residual_pct:.0%} of A (${p.residual_value():,.0f}); discount {p.discount_rate:.0%}; maintenance {p.maint_pct_A:.0%} of A/yr; compliance ${p.compliance_per_year:,.0f}/yr; loss hazard {p.loss_hazard:.0%}/yr; ops {p.ops_pct_rev:.0%} of revenue; tax {p.tax_rate:.0%}.")
print(f"- Hosting cost ${p.hosting_per_year():,.0f}/yr = ${p.hosting_per_hour_billable():.2f} per billable hour. Host break-even under reported terms ≈ ${(5+p.hosting_per_hour_billable())/0.9:.2f}/hr; with $0.50 margin ≈ ${(5+p.hosting_per_hour_billable()+0.5)/0.9:.2f}/hr.")
bv=ue.buyer_view(p,0.12); bf=ue.buyer_view(p,0.12,frictions=True); print(f"- Market-consistency check: an ordinary outside buyer (no export-compliance cost or loss hazard) paying A=$120k and renting at market earns IRR {bv['irr']:.1%} (NPV at 12% ${bv['npv']:,.0f}). I.e. the base prices hardware at its rental value. A buyer bearing the same compliance cost and hazard as the regional-cloud framework earns {bf['irr']:.1%} (NPV at 12% ${bf['npv']:,.0f}).")
print(f"- Price path: below the host's reported-terms break-even ($6.40) from year 3 ($5.38); below the $6.96 break-even-with-margin from year 2 ($6.56).")
print("- Channel-defection breakeven (sales lost per GPU retained at which owning = selling): favourable case 0.484 (v1 figure 0.565 is superseded); base: any defection makes ownership worse (base incremental already negative).")
print(f"- Favourable (reported-terms headline) case = v1 base: {ue.FAVOURABLE}.\n")
print("## NPV by model and case ($/GPU; incremental vs sale in brackets)\n")
print("| Case | M1 sale | M2 sale+SW | M3 own&operate | M4 own+rev-share (reported) | M4c (host must break even) | buyer IRR at $120k | host cloud NPV M4 / M4c (13%) |\n|---|---|---|---|---|---|---|---|")
for k,s in R['unit_cases'].items():
    print(f"| {k} | {s['M1']['npv']:,.0f} | {s['M2']['npv']:,.0f} | {s['M3']['npv']:,.0f} ({s['M3']['incremental_npv']:+,.0f}) | {s['M4']['npv']:,.0f} ({s['M4']['incremental_npv']:+,.0f}) | {s['M4c']['npv']:,.0f} ({s['M4c']['incremental_npv']:+,.0f}) | {s['buyer_view_12pct']['irr'] if s['buyer_view_12pct']['irr'] is not None else float('nan'):.1%} | {s['cloud_view_M4']['npv']:,.0f} / {s['cloud_view_M4c']['npv']:,.0f} |")
print("\nCase definitions: low = $6.50, −30%/yr, 65% util, 4 yrs, 15% discount, 0% residual, $3k compliance, 3% hazard, 0.15 defection; high = $10, −8%, 95%, 6 yrs, 9%, 15% residual, $500 compliance, 0 hazard.\n")
s=R['unit_cases']['base']
print("Other base-case metrics per model:")
for m in ('M2','M3','M4','M4c'):
    x=s[m]; print(f"- {m}: " + ", ".join(f"{a}={(round(b,3) if isinstance(b,float) else b)}" for a,b in x.items() if not isinstance(b,(list,dict))))
s=R['unit_cases']['favourable']
print("Favourable-case metrics:")
for m in ('M3','M4','M4c'):
    x=s[m]; print(f"- {m}: " + ", ".join(f"{a}={(round(b,3) if isinstance(b,float) else b)}" for a,b in x.items() if not isinstance(b,(list,dict))))
print("\n## Breakevens (value at which ownership NPV = sale NPV, others at case)\n")
for lab,key in (("market-consistent base","breakevens"),("favourable","breakevens_favourable")):
    for m,b in R[key].items(): print(f"- {lab} {m}: " + ", ".join(f"{a}={(round(v,3) if isinstance(v,float) else v)}" for a,v in b.items()))
print("\nBreakeven start price by life × utilization (M4, base): ")
for r in csv.DictReader(open('data/breakeven_rate_by_life_util_M4.csv')): print(f"  life {r['life_years']}, util {float(r['utilization']):.0%}: ${float(r['breakeven_rate_y1']):.2f}")
print("\n## Discount-rate curve (incremental NPV)\n")
for r in csv.DictReader(open('data/sensitivity_discount_rate.csv')): print("- "+", ".join(f"{k}={float(v):,.3f}" if k=='rate' else f"{k}={float(v):,.0f}" for k,v in r.items()))
print("\n## Stress table (incremental NPV vs sale)\n")
for r in csv.DictReader(open('data/sensitivity_stress_cases.csv')): print(f"- {r['case']}: M3 {r['M3'] or 'n/a'}, M4 {r['M4'] or 'n/a'}, M4c {r['M4c']}")
print("\n## Tornado (M4, base; unfavourable / favourable)\n")
for r in csv.DictReader(open('data/sensitivity_tornado_M4_vs_sale.csv')): print(f"- {r['label']}: {float(r['unfavourable']):,.0f} / {float(r['favourable']):,.0f}")
print("\n## Monte Carlo (20,000 draws, seed 7)\n")
for k,v in R['monte_carlo'].items(): print(f"- {k}: P(own>sell) {v['p_ownership_beats_sale']:.1%}, mean {v['mean']:,.0f}, P5 {v['p5']:,.0f}, P50 {v['p50']:,.0f}, P95 {v['p95']:,.0f}")
print("\n## Funding-cost comparison (identical owner economics incl. compliance and hazard, $120k all-in, at each owner's cost of capital)\n")
for r in csv.DictReader(open('data/funding_cost_comparison.csv')): print(f"- {r['owner']}: {float(r['npv_per_gpu']):,.0f}")
print("\n## Cumulative undiscounted cash per GPU at end of life (base)\n")
print({m:round(v[-1]) for m,v in R['cumulative_cash_paths'].items()}, " favourable:", {m:round(v[-1]) for m,v in R['cumulative_cash_paths_favourable'].items()})
print("\n## Company scenarios 2027–2040 (calendar years; $B)\n")
inp=json.load(open('models/scenario_inputs.json'))
summ=json.load(open('data/scenario_value_summary.json'))
for name in ('conservative','base','accelerated','overreach_stress'):
    sc=inp['scenarios'][name]
    print(f"### {name}\nInputs: retained share {sc['retained_share']}; displacement {sc.get('displacement')}; defection {sc.get('defection')}; unit model {sc.get('ownership_mix_model', inp['common']['ownership_mix_model'])}; unit params {sc['unit_params']}; price decline {sc['rental_price_decline']}; {sc.get('_condition','')}\n")
    rows=list(csv.DictReader(open(f'data/forecast_{name}.csv'))); sell=list(csv.DictReader(open(f'data/forecast_{name}_sell_only.csv')))
    print("| Year | Revenue | Recurring % | Rental rev | GM | Op margin | FCF | FCF sell-only | Fleet capex | Fleet NBV | ROIC | ROIC sell-only | Retained GPUs (M) |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|")
    for i in (0,1,3,5,8,13):
        r=rows[i]; q=sell[i]; f=lambda k: float(r[k])
        print(f"| {r['year']} | {f('total_revenue'):,.0f} | {f('recurring_pct'):.1%} | {f('rental_revenue'):,.0f} | {f('gross_margin'):.1%} | {f('operating_margin'):.1%} | {f('fcf'):,.0f} | {float(q['fcf']):,.0f} | {f('fleet_capex'):,.0f} | {f('fleet_nbv'):,.0f} | {f('roic'):.0%} | {float(q['roic']):.0%} | {f('retained_gpus_m'):.2f} |")
    print("\nValue summary ($B unless ratio): " + ", ".join(f"{k}={(round(v,3) if isinstance(v,float) else v)}" for k,v in summ[name].items())+"\n")
print("### Scenario overlays (PV $B)\n")
for r in csv.DictReader(open('data/scenario_value_overlays.csv')): print("- ["+r['scenario']+"] "+r['case']+": "+", ".join(f"{k}={float(v):,.0f}" for k,v in r.items() if k not in ('case','scenario')))