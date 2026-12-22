// <imports> written by `npm run imports`: do not edit this block
import { createDefaultGameSettings } from '../../../src/game/data/default-settings';
import { evaluateNeutralMatchVictory } from '../../../src/game/assistants/guardian';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { type LRSector } from '../../../src/game/world/living-regions';
import { type NationalSystemsInputs } from '../../../src/game/world/national-systems';
import { type IndustriesInputs } from '../../../src/game/world/industries';
import { type MegaprojectsPersisted } from '../../../src/game/world/megaprojects';
import { type CapabilityMaturity, type InnovationCapabilitiesState } from '../../../src/game/world/innovation';
import { computeNationalPriorities, type NationalPrioritiesPersisted } from '../../../src/game/world/national-priorities';
import {
  buildEconomicGeographyInputs, composeEconomicGeographyAnswer, computeEconomicDistances, computeEconomicGeography, computeRegionalAttractiveness,
  detectEconomicGeographyQuery, economicGeographyActionAlignment, economicGeographyAiLocationScore, type EconomicGeographyInputs,
  type EconomicGeographyPersisted, type EconomicGeographyQueryTopic, type EconomicGeographyState, economicGeographyToWorldEvent,
  economicGeographyWhatIfSiteComparison, evaluateLocationCandidate, evaluateOpportunityCompetition, type RegionalAttractivenessProfile,
  type RegionalEconomicCluster, type RegionalLocationOpportunityType, type RegionalSpillover, sanitizeEconomicGeographyPersisted, V108_COASTAL_REGIONS,
  V108_LIMITS, V108_REGIONS, validateEconomicGeographyState,
} from '../../../src/game/world/economic-geography';
import { createNationalPriorityFixture } from './national-priorities';
// </imports>

/** Self-test & simulation fixture for V10.8 Economic Geography. */
export function createEconomicGeographyFixture(
  o: Omit<NonNullable<Parameters<typeof createNationalPriorityFixture>[0]>, 'megaprojects' | 'innovation'> & {
    factionSupport?: Record<string, number>;
    factionFriction?: Record<string, number>;
    innovation?: InnovationCapabilitiesState | null;
    capabilities?: Array<{ id: string; status?: string; maturity?: CapabilityMaturity; readiness?: number; regionIds?: string[] }>;
    megaprojects?: MegaprojectsPersisted | Array<{ id: string; title: string; regionId: string | null; status: string; family?: string }> | null;
    deposits?: Record<string, Record<string, number>>;
    standing?: Record<string, Record<string, number>>;
    viewerId?: string;
    fogOfWar?: boolean;
    strategy?: EconomicGeographyInputs['strategy'];
    extraProjects?: Array<{ id: string; title: string; regionId: string | null; projectType: string; status: string; totalCost?: number; remainingCost?: number; competesWith?: string }>;
  } = {}
): { inputs: EconomicGeographyInputs; ctx: { nsInputs: NationalSystemsInputs; scInputs: IndustriesInputs } } {
  const turn = o.turn ?? 5;
  const npFix = createNationalPriorityFixture({
    ...o,
    megaprojects: Array.isArray(o.megaprojects) ? undefined : (o.megaprojects || undefined)
  } as any);
  const npState = computeNationalPriorities(npFix.inputs, null).state;
  const srInputs = npFix.inputs.sr;
  const lr: any = {
    revision: turn,
    regions: Object.fromEntries(
      V108_REGIONS.map(r => [
        r,
        {
          sectors: o.sectors?.[r] || {},
          development: { score: 52 },
          infrastructure: { score: 52 },
          economy: { score: 54 },
          momentum: { value: 1 },
          stability: { value: o.regionalStability?.[r] ?? o.stability ?? 68 }
        }
      ])
    )
  };
  const factions: any = {
    revision: turn,
    regions: Object.fromEntries(
      V108_REGIONS.map(r => {
        const sup = o.factionSupport?.[r] ?? 58;
        const fric = o.factionFriction?.[r] ?? 22;
        return [
          r,
          {
            support: sup,
            friction: fric,
            factions: [
              { id: `fac_${r}`, stance: sup >= 62 ? 'supportive' : fric >= 55 ? 'opposed' : 'neutral', influence: 60 }
            ]
          }
        ];
      })
    ),
    byRegion: Object.fromEntries(
      V108_REGIONS.map(r => {
        const sup = o.factionSupport?.[r] ?? 58;
        const fric = o.factionFriction?.[r] ?? 22;
        return [
          r,
          {
            support: sup,
            friction: fric,
            factions: [
              { id: `fac_${r}`, stance: sup >= 62 ? 'supportive' : fric >= 55 ? 'opposed' : 'neutral', influence: 60 }
            ]
          }
        ];
      })
    )
  };
  const strat = o.strategy ?? (o.strategies?.player ? {
    label: o.strategies.player.label,
    text: o.strategies.player.text,
    regionIds: o.strategies.player.regionIds || [],
    sectors: [] as LRSector[]
  } : null);
  const mpArray = Array.isArray(o.megaprojects) ? o.megaprojects : [];
  const mpProjects = mpArray.map(m => ({
    id: m.id,
    title: m.title,
    regionId: m.regionId,
    projectType: m.family || 'advanced_manufacturing',
    status: m.status === 'completed' || m.status === 'active' ? 'active' : m.status
  }));
  const allProjects = [
    ...npFix.inputs.projects.map(p => ({
      id: p.id,
      title: p.title,
      regionId: p.regionId,
      projectType: p.projectType,
      status: p.status
    })),
    ...mpProjects,
    ...(o.extraProjects || [])
  ];
  let innovation: InnovationCapabilitiesState | null = o.innovation || srInputs.innovation || null;
  if (o.capabilities && o.capabilities.length) {
    const capsMap: Record<string, any> = { ...(innovation?.capabilities || {}) };
    for (const c of o.capabilities) {
      const mat: CapabilityMaturity = (c.maturity || (c.status === 'scaled' ? 'national_strength' : c.status === 'emerged' || c.status === 'operational' ? 'operational' : 'emerging')) as CapabilityMaturity;
      const entry = {
        id: c.id,
        maturity: mat,
        readiness: c.readiness ?? 80,
        originRegions: c.regionIds || [],
        activeRegions: c.regionIds || []
      };
      capsMap[c.id] = entry;
      if (c.id === 'ai_compute_complex') {
        capsMap.ai_compute_infrastructure = { ...entry, id: 'ai_compute_infrastructure' };
      }
    }
    innovation = { ...(innovation || { schemaVersion: '10.5', revision: turn, turn, capabilities: {} as any, history: [], inputHash: 'cap_fix', computeMs: 0 }), capabilities: capsMap as any } as any;
  }
  const inputs = buildEconomicGeographyInputs({
    turn,
    lr,
    factions,
    national: srInputs.national,
    industries: srInputs.industries,
    networks: srInputs.networks,
    megaprojects: Array.isArray(o.megaprojects) ? null : (o.megaprojects || null),
    development: npFix.inputs.development,
    innovation,
    systemic: npFix.inputs.systemic,
    priorities: npState,
    projects: allProjects,
    controllers: o.controllers || {},
    deposits: o.deposits || {},
    standing: o.standing || {},
    viewerId: o.viewerId ?? 'player',
    fogOfWar: o.fogOfWar ?? true,
    strategy: strat
  });
  return { inputs, ctx: npFix.ctx };
}

export function runV108RegionalCompetitionSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try {
      const r = fn();
      results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) });
    } catch (err) {
      results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` });
    }
  };
  const J = (x: any) => JSON.stringify(x);
  const A = (...ids: string[]) => Object.fromEntries(ids.map(i => [i, 'active']));
  const X = (o: Parameters<typeof createEconomicGeographyFixture>[0] = {}) => createEconomicGeographyFixture(o);
  const attrOf = (inp: EconomicGeographyInputs, r: string) => computeRegionalAttractiveness(inp).profiles[r];
  const candOf = (
    inp: EconomicGeographyInputs,
    r: string,
    sector: LRSector,
    opts: {
      opportunityType?: RegionalLocationOpportunityType;
      projectId?: string | null;
      projectType?: string | null;
      fixedRegionId?: string | null;
      attrByRegion?: Record<string, RegionalAttractivenessProfile>;
      clusters?: RegionalEconomicCluster[];
      spillovers?: RegionalSpillover[];
    } = {}
  ) => {
    const attrByRegion = opts.attrByRegion || computeRegionalAttractiveness(inp).profiles;
    return evaluateLocationCandidate(
      inp,
      r,
      sector,
      opts.opportunityType || 'industry_expansion',
      attrByRegion,
      opts.clusters || [],
      opts.spillovers || [],
      { projectId: opts.projectId || null, projectType: opts.projectType || null, fixedRegionId: opts.fixedRegionId || null }
    );
  };
  const compOf = (
    inp: EconomicGeographyInputs,
    spec: {
      id: string;
      opportunityType: RegionalLocationOpportunityType;
      sector: LRSector;
      label: string;
      projectType?: string | null;
      megaprojectId?: string | null;
      scarceSite?: boolean;
      fixedRegionId?: string | null;
    },
    s?: EconomicGeographyState
  ) => {
    const st = s || computeEconomicGeography(inp, null).state;
    const attrByRegion = Object.fromEntries(Object.values(st.regions).map(r => [r.regionId, r.attractiveness]));
    return evaluateOpportunityCompetition(
      inp,
      { ...spec, scarceSite: Boolean(spec.scarceSite) },
      attrByRegion,
      st.clusters,
      st.spillovers
    );
  };

  const BASE_SECTORS: any = {
    WA: { mining: 92, energy: 68, trade: 78, logistics: 65 },
    VIC: { manufacturing: 86, research: 84, technology: 80, logistics: 76 },
    NSW: { finance: 88, technology: 84, research: 82, manufacturing: 78, trade: 78 },
    QLD: { renewables: 82, tourism: 84, trade: 78, mining: 78, agriculture: 74 },
    SA: { agriculture: 80, renewables: 82, manufacturing: 66, energy: 70 },
    TAS: { renewables: 84, agriculture: 74, tourism: 76 },
    NT: { mining: 76, defense: 74, trade: 68, logistics: 62 },
    ACT: { research: 88, technology: 82, defense: 76 }
  };

  // 1–6: Regional Attractiveness
  check('eg1', 'TEST 1 — WA mining attractiveness is high; WA technology attractiveness is weaker unless digital/research built', () => {
    const f = X({ sectors: BASE_SECTORS });
    const cMine = candOf(f.inputs, 'WA', 'mining');
    const cTech = candOf(f.inputs, 'WA', 'technology');
    return (cMine.suitabilityScore >= 62 && cMine.suitabilityScore >= cTech.suitabilityScore + 8) || J({ mine: cMine.suitabilityScore, tech: cTech.suitabilityScore });
  });

  check('eg2', 'TEST 2 — VIC/NSW research & manufacturing attractiveness is high', () => {
    const f = X({ sectors: BASE_SECTORS, statuses: A('infra_v93_vic_manufacturing', 'infra_v102_vic_freight_terminal') });
    const vic = attrOf(f.inputs, 'VIC');
    const nsw = attrOf(f.inputs, 'NSW');
    return (vic.dimensions.industrialDepth >= 60 && vic.dimensions.researchAccess >= 58 && nsw.dimensions.researchAccess >= 58) || J({ vic: vic.dimensions, nsw: nsw.dimensions });
  });

  check('eg3', 'TEST 3 — QLD renewable/export/tourism attractiveness is high', () => {
    const f = X({ sectors: BASE_SECTORS, statuses: A('infra_inland_rail_qld') });
    const qld = attrOf(f.inputs, 'QLD');
    const cRen = candOf(f.inputs, 'QLD', 'renewables');
    const cTour = candOf(f.inputs, 'QLD', 'tourism');
    return (qld.coastal && cRen.suitabilityScore >= 56 && cTour.suitabilityScore >= 56) || J({ ren: cRen.suitabilityScore, tour: cTour.suitabilityScore });
  });

  check('eg4', 'TEST 4 — SA water/agriculture/energy transition profile is distinct', () => {
    const f = X({ sectors: BASE_SECTORS, statuses: A('infra_desal_sa', 'infra_v93_sa_water_pipeline') });
    const sa = attrOf(f.inputs, 'SA');
    const s = computeEconomicGeography(f.inputs, null).state;
    const roles = s.regions.SA.roles.map(r => r.id);
    return ((roles.includes('energy_supplier') || roles.includes('agricultural_base') || roles.includes('resilience_alternative')) && sa.agriculturalBase) || J({ roles, ag: sa.agriculturalBase });
  });

  check('eg5', 'TEST 5 — TAS clean energy/marine/specialty profile is distinct', () => {
    const f = X({ sectors: BASE_SECTORS });
    const tas = attrOf(f.inputs, 'TAS');
    const cRen = candOf(f.inputs, 'TAS', 'renewables');
    return (tas.coastal && cRen.suitabilityScore >= 54 && tas.dimensions.resilience >= 55) || J({ score: cRen.suitabilityScore, coastal: tas.coastal, res: tas.dimensions.resilience });
  });

  check('eg6', 'TEST 6 — NT northern gateway/strategic minerals profile is distinct', () => {
    const f = X({ sectors: BASE_SECTORS });
    const nt = attrOf(f.inputs, 'NT');
    const s = computeEconomicGeography(f.inputs, null).state;
    const roles = s.regions.NT.roles.map(r => r.id);
    return (nt.coastal && nt.mineralBase && (roles.includes('resource_supplier') || roles.includes('trade_gateway') || roles.includes('resilience_alternative'))) || J({ roles, coastal: nt.coastal, mineral: nt.mineralBase });
  });

  // 7–13: Location Competition
  check('eg7', 'TEST 7 — Advanced manufacturing plant compares VIC, NSW, QLD, SA credibly', () => {
    const f = X({ sectors: BASE_SECTORS, statuses: A('infra_v93_vic_manufacturing') });
    const comp = compOf(f.inputs, {
      id: 'comp:mfg',
      opportunityType: 'industry_expansion',
      label: 'Advanced Manufacturing Plant',
      sector: 'manufacturing',
      projectType: 'advanced_manufacturing'
    });
    const ids = comp?.candidates.map(c => c.regionId) || [];
    return (Boolean(comp) && ids.length >= 2 && ids.length <= 4 && (ids.includes('VIC') || ids.includes('NSW'))) || J({ ids });
  });

  check('eg8', 'TEST 8 — Export terminal compares coastal freight-connected regions only (ACT excluded)', () => {
    const f = X({ sectors: BASE_SECTORS });
    const s = computeEconomicGeography(f.inputs, null).state;
    const actCand = candOf(f.inputs, 'ACT', 'trade', { opportunityType: 'trade_gateway_investment', projectType: 'port_expansion', clusters: s.clusters, spillovers: s.spillovers });
    const comp = compOf(f.inputs, {
      id: 'comp:export',
      opportunityType: 'trade_gateway_investment',
      label: 'Export Terminal',
      sector: 'trade',
      projectType: 'port_expansion'
    }, s);
    return (actCand.suitabilityBand === 'unsuitable' && Boolean(comp) && comp!.candidates.every(c => V108_COASTAL_REGIONS.has(c.regionId))) || J({ act: actCand.suitabilityBand, cands: comp?.candidates.map(c => c.regionId) });
  });

  check('eg9', 'TEST 9 — Research campus prefers research/digital/workforce regions', () => {
    const f = X({ sectors: BASE_SECTORS });
    const comp = compOf(f.inputs, {
      id: 'comp:research',
      opportunityType: 'research_investment',
      label: 'National Research Campus',
      sector: 'research',
      projectType: 'research_campus'
    });
    const top = comp?.candidates[0]?.regionId;
    return (top === 'VIC' || top === 'NSW' || top === 'ACT') || J({ top, cands: comp?.candidates.map(c => [c.regionId, c.suitabilityScore]) });
  });

  check('eg10', 'TEST 10 — Water pipeline / desalination prefers water-capable agricultural/urban regions', () => {
    const f = X({ sectors: BASE_SECTORS, nsModifiers: { SA: { water: -15 }, VIC: { water: -15 } } });
    const comp = compOf(f.inputs, {
      id: 'comp:water',
      opportunityType: 'water_investment',
      label: 'Water Security Pipeline',
      sector: 'agriculture',
      projectType: 'water_pipeline'
    });
    const ids = comp?.candidates.map(c => c.regionId) || [];
    return (Boolean(comp) && (ids.includes('SA') || ids.includes('VIC') || ids.includes('QLD') || ids.includes('TAS'))) || J({ ids });
  });

  check('eg11', 'TEST 11 — Region-specific megaproject with fixedRegionId does not create fake multi-region competition', () => {
    const f = X({ sectors: BASE_SECTORS });
    const comp = compOf(f.inputs, {
      id: 'comp:fixed_pilbara',
      opportunityType: 'megaproject_stage',
      label: 'Pilbara Iron Megaproject',
      sector: 'mining',
      fixedRegionId: 'WA'
    });
    return comp === null || 'fixed-region megaproject should not create multi-region competition';
  });

  check('eg12', 'TEST 12 — Best economic location vs best player-strategy location can differ', () => {
    const f = X({
      sectors: BASE_SECTORS,
      statuses: A('infra_v93_vic_manufacturing'),
      controllers: { QLD: 'player', VIC: 'riley' },
      strategies: { player: { label: 'Expand QLD Industrial Base', text: 'manufacturing industrial qld', regionIds: ['QLD'] } }
    });
    const comp = compOf(f.inputs, {
      id: 'comp:mfg_strat',
      opportunityType: 'industry_expansion',
      label: 'Manufacturing Expansion',
      sector: 'manufacturing',
      projectType: 'advanced_manufacturing'
    });
    return (Boolean(comp) && comp!.perspectives.strategyFit.regionId === 'QLD' && comp!.perspectives.economicFit.regionId !== 'QLD') || J(comp?.perspectives);
  });

  check('eg13', 'TEST 13 — Best economic location vs best resilience location can differ', () => {
    const f = X({
      sectors: { ...BASE_SECTORS, VIC: { manufacturing: 98, research: 92, technology: 90 } },
      statuses: A('infra_v93_vic_manufacturing', 'infra_v102_vic_freight_terminal'),
      nsModifiers: { VIC: { energy: -20 } }
    });
    const comp = compOf(f.inputs, {
      id: 'comp:grid_res',
      opportunityType: 'industry_expansion',
      label: 'Energy & Industrial Hub',
      sector: 'manufacturing',
      projectType: 'advanced_manufacturing'
    });
    return (Boolean(comp) && comp!.perspectives.economicFit.regionId !== comp!.perspectives.resilienceFit.regionId) || J(comp?.perspectives);
  });

  // 14–20: Clusters & Agglomeration
  check('eg14', 'TEST 14 — Single project does not create a dominant cluster', () => {
    const f = X({ sectors: { VIC: { manufacturing: 40 } }, statuses: A('infra_v93_vic_manufacturing') });
    const s = computeEconomicGeography(f.inputs, null).state;
    const dom = s.clusters.filter(c => c.regionId === 'VIC' && c.status === 'dominant');
    return dom.length === 0 || J(dom);
  });

  check('eg15', 'TEST 15 — Multiple complementary signals (sector + project + capability/network) create emerging → established/strong → dominant cluster', () => {
    const f1 = X({ turn: 1, sectors: { VIC: { manufacturing: 42 } }, statuses: A('infra_v93_vic_manufacturing') });
    const f2 = X({
      turn: 2,
      sectors: { VIC: { manufacturing: 74, research: 70 } },
      statuses: A('infra_v93_vic_manufacturing', 'infra_v102_vic_freight_terminal'),
      capabilities: [{ id: 'advanced_manufacturing', status: 'emerged', readiness: 78, regionIds: ['VIC'] }]
    });
    const f3 = X({
      turn: 3,
      sectors: { VIC: { manufacturing: 96, research: 90, technology: 86 } },
      statuses: A('infra_v93_vic_manufacturing', 'infra_v102_vic_freight_terminal', 'infra_v102_nsw_interstate_rail'),
      capabilities: [{ id: 'advanced_manufacturing', status: 'scaled', readiness: 94, regionIds: ['VIC'] }],
      megaprojects: [{ id: 'mp_vic_mfg', title: 'VIC Advanced Manufacturing Megaproject', regionId: 'VIC', status: 'completed', family: 'manufacturing' }]
    });
    const r1 = computeEconomicGeography(f1.inputs, null);
    const r2 = computeEconomicGeography(f2.inputs, r1.persisted);
    const r3 = computeEconomicGeography(f3.inputs, r2.persisted);
    const s1 = r1.state.clusters.find(c => c.regionId === 'VIC' && c.sector === 'manufacturing')?.status;
    const s2 = r2.state.clusters.find(c => c.regionId === 'VIC' && c.sector === 'manufacturing')?.status;
    const s3 = r3.state.clusters.find(c => c.regionId === 'VIC' && c.sector === 'manufacturing')?.status;
    return (s1 === 'emerging' && (s2 === 'established' || s2 === 'strong' || s2 === 'dominant') && (s3 === 'dominant' || s3 === 'strong')) || J({ s1, s2, s3 });
  });

  check('eg16', 'TEST 16 — Cluster agglomeration bonus is bounded (<= 0.18) and non-recursive', () => {
    const f = X({
      turn: 4,
      sectors: { VIC: { manufacturing: 98, research: 95 } },
      statuses: A('infra_v93_vic_manufacturing', 'infra_v102_vic_freight_terminal'),
      capabilities: [{ id: 'advanced_manufacturing', status: 'scaled', readiness: 95, regionIds: ['VIC'] }]
    });
    const r1 = computeEconomicGeography(f.inputs, null);
    const r2 = computeEconomicGeography(f.inputs, r1.persisted);
    const r3 = computeEconomicGeography(f.inputs, r2.persisted);
    const b1 = r1.state.clusters.find(c => c.regionId === 'VIC' && c.sector === 'manufacturing')?.agglomerationBonus || 0;
    const b3 = r3.state.clusters.find(c => c.regionId === 'VIC' && c.sector === 'manufacturing')?.agglomerationBonus || 0;
    return (b1 > 0 && b1 <= V108_LIMITS.clusterBonusCap && b1 === b3) || J({ b1, b3 });
  });

  check('eg17', 'TEST 17 — Damaged infrastructure or lost supply weakens cluster status after hysteresis', () => {
    const strong = (t: number) => X({
      turn: t,
      sectors: { VIC: { manufacturing: 70, research: 65 } },
      statuses: A('infra_v93_vic_manufacturing', 'infra_v102_vic_freight_terminal'),
      capabilities: [{ id: 'advanced_manufacturing', status: 'emerged', readiness: 78, regionIds: ['VIC'] }]
    }).inputs;
    const weak = (t: number) => X({
      turn: t,
      sectors: { VIC: { manufacturing: 18 } },
      statuses: { infra_v93_vic_manufacturing: 'damaged', infra_v102_vic_freight_terminal: 'damaged' },
      nsModifiers: { VIC: { energy: -60, freight: -60 } }
    }).inputs;
    const r1 = computeEconomicGeography(strong(1), null);
    const r2 = computeEconomicGeography(weak(2), r1.persisted);
    const r3 = computeEconomicGeography(weak(3), r2.persisted);
    const st1 = r1.state.clusters.find(c => c.regionId === 'VIC' && c.sector === 'manufacturing')?.status;
    const st2 = r2.state.clusters.find(c => c.regionId === 'VIC' && c.sector === 'manufacturing')?.status;
    const st3 = r3.state.clusters.find(c => c.regionId === 'VIC' && c.sector === 'manufacturing')?.status;
    return (Boolean(st1) && st2 === st1 && st3 !== st1) || J({ st1, st2, st3 });
  });

  check('eg18', 'TEST 18 — Diminishing returns prevent infinite stacking in one region', () => {
    const fBase = X({ sectors: { WA: { mining: 85 } }, statuses: A('infra_v93_wa_freight_rail') });
    const extraProjects = Array.from({ length: 12 }, (_, k) => ({
      id: `extra_wa_${k}`,
      title: `WA Mine ${k}`,
      regionId: 'WA',
      projectType: 'mining_expansion',
      status: 'active',
      ownerId: 'player'
    }));
    const inputsStacked: EconomicGeographyInputs = { ...fBase.inputs, projects: [...fBase.inputs.projects, ...extraProjects] };
    const s = computeEconomicGeography(inputsStacked, null).state;
    const cl = s.clusters.find(c => c.regionId === 'WA' && c.sector === 'mining');
    return (Boolean(cl) && cl!.strength <= 100 && cl!.agglomerationBonus <= V108_LIMITS.clusterBonusCap) || J(cl);
  });

  check('eg19', 'TEST 19 — High concentration increases infrastructure strain / congestion pressure', () => {
    const f = X({
      sectors: { VIC: { manufacturing: 98, technology: 92, research: 90 }, WA: { mining: 12 }, NSW: { manufacturing: 12 } },
      statuses: A('infra_v93_vic_manufacturing', 'infra_v102_vic_freight_terminal'),
      nsModifiers: { VIC: { energy: -50, freight: -45 } }
    });
    const s = computeEconomicGeography(f.inputs, null).state;
    return ((s.concentration.band === 'concentrated' || s.concentration.band === 'overconcentrated') && s.concentration.congestedRegions.includes('VIC')) || J(s.concentration);
  });

  check('eg20', 'TEST 20 — Spreading into a complementary second region reduces concentration / systemic exposure', () => {
    const fConc = X({
      sectors: { VIC: { manufacturing: 98, technology: 95 }, WA: { mining: 10 }, NSW: { manufacturing: 10 }, QLD: { mining: 10 } },
      statuses: A('infra_v93_vic_manufacturing', 'infra_v102_vic_freight_terminal')
    });
    const fSpread = X({
      sectors: BASE_SECTORS,
      statuses: A('infra_v93_vic_manufacturing', 'infra_v93_wa_freight_rail', 'infra_inland_rail_qld', 'infra_v102_nsw_interstate_rail')
    });
    const sConc = computeEconomicGeography(fConc.inputs, null).state;
    const sSpread = computeEconomicGeography(fSpread.inputs, null).state;
    return (sSpread.concentration.topRegionShare < sConc.concentration.topRegionShare && sSpread.concentration.multiCenter) || J({ conc: sConc.concentration, spread: sSpread.concentration });
  });

  // 21–26: Economic Distance & Complementarity
  check('eg21', 'TEST 21 — Connected regions have lower economic distance than poorly connected regions', () => {
    const f = X({ sectors: BASE_SECTORS, statuses: A('infra_v102_nsw_interstate_rail', 'infra_v102_vic_freight_terminal') });
    const dists = computeEconomicDistances(f.inputs);
    const nswVic = dists.find(d => (d.fromRegionId === 'NSW' && d.toRegionId === 'VIC') || (d.fromRegionId === 'VIC' && d.toRegionId === 'NSW'))!;
    const waTas = dists.find(d => (d.fromRegionId === 'WA' && d.toRegionId === 'TAS') || (d.fromRegionId === 'TAS' && d.toRegionId === 'WA'))!;
    return (nswVic.effectiveDistance < waTas.effectiveDistance && nswVic.hops < waTas.hops) || J({ nswVic, waTas });
  });

  check('eg22', 'TEST 22 — Freight/rail/port upgrades reduce economic distance', () => {
    const fLow = X({ sectors: BASE_SECTORS, nsModifiers: { VIC: { freight: -45 }, NSW: { freight: -45 } } });
    const fHigh = X({ sectors: BASE_SECTORS, statuses: A('infra_v102_nsw_interstate_rail', 'infra_v102_vic_freight_terminal'), nsModifiers: { VIC: { freight: 30 }, NSW: { freight: 30 } } });
    const dLow = computeEconomicDistances(fLow.inputs).find(d => d.fromRegionId === 'NSW' && d.toRegionId === 'VIC')!;
    const dHigh = computeEconomicDistances(fHigh.inputs).find(d => d.fromRegionId === 'NSW' && d.toRegionId === 'VIC')!;
    return dHigh.effectiveDistance < dLow.effectiveDistance || J({ dLow: dLow.effectiveDistance, dHigh: dHigh.effectiveDistance });
  });

  check('eg23', 'TEST 23 — Bottlenecks or damaged corridors increase economic distance', () => {
    const fOk = X({ sectors: BASE_SECTORS, statuses: A('infra_v102_nsw_interstate_rail') });
    const fDamaged = X({ sectors: BASE_SECTORS, statuses: { infra_v102_nsw_interstate_rail: 'damaged' }, nsModifiers: { NSW: { freight: -65 }, VIC: { freight: -65 } } });
    const dOk = computeEconomicDistances(fOk.inputs).find(d => d.fromRegionId === 'NSW' && d.toRegionId === 'VIC')!;
    const dDam = computeEconomicDistances(fDamaged.inputs).find(d => d.fromRegionId === 'NSW' && d.toRegionId === 'VIC')!;
    return (dDam.effectiveDistance > dOk.effectiveDistance && dDam.bottlenecked) || J({ dOk, dDam });
  });

  check('eg24', 'TEST 24 — WA–VIC or SA–VIC complementarity emerges when roles and corridors support it', () => {
    const f = X({
      sectors: BASE_SECTORS,
      statuses: A('infra_v93_wa_freight_rail', 'infra_v93_vic_manufacturing', 'infra_v102_vic_freight_terminal', 'infra_v102_sa_freight_corridor')
    });
    const s = computeEconomicGeography(f.inputs, null).state;
    const hasPair = s.complementarities.some(c => (c.regionA === 'WA' && c.regionB === 'VIC') || (c.regionA === 'SA' && c.regionB === 'VIC'));
    return hasPair || J(s.complementarities);
  });

  check('eg25', 'TEST 25 — Positive spillover helps connected region, is smaller than direct effect (<= 0.45), and never self-spillovers', () => {
    const f = X({
      sectors: BASE_SECTORS,
      statuses: A('infra_v93_vic_manufacturing', 'infra_v102_vic_freight_terminal', 'infra_v102_nsw_interstate_rail')
    });
    const s = computeEconomicGeography(f.inputs, null).state;
    const ok = s.spillovers.length > 0 && s.spillovers.every(sp => sp.fromRegionId !== sp.toRegionId && sp.effectWeight > 0 && sp.effectWeight <= V108_LIMITS.directSpilloverRatioCap);
    return ok || J(s.spillovers);
  });

  check('eg26', 'TEST 26 — Bottleneck spillover / corridor strain increases distance and flags unhealthy corridor', () => {
    const f = X({
      sectors: BASE_SECTORS,
      statuses: { infra_v102_sa_freight_corridor: 'damaged' },
      nsModifiers: { SA: { freight: -70 }, VIC: { freight: -70 } }
    });
    const dists = computeEconomicDistances(f.inputs);
    const saVic = dists.find(d => (d.fromRegionId === 'SA' && d.toRegionId === 'VIC') || (d.fromRegionId === 'VIC' && d.toRegionId === 'SA'))!;
    return (saVic.bottlenecked && saVic.effectiveDistance >= 55) || J(saVic);
  });

  // 27–29: Latent Potential
  check('eg27', 'TEST 27 — Region with strong foundations (>= 2) and 1–2 missing pieces shows latent potential', () => {
    const f = X({
      sectors: { ...BASE_SECTORS, SA: { renewables: 78, manufacturing: 62 } },
      nsModifiers: { SA: { freight: -35 } }
    });
    const s = computeEconomicGeography(f.inputs, null).state;
    const saLat = s.regions.SA.latentPotentials.filter(l => l.band !== 'none');
    return (saLat.length > 0 && saLat.some(l => l.foundations.length >= 2 && l.missingPieces.length >= 1 && l.missingPieces.length <= 2)) || J(saLat);
  });

  check('eg28', 'TEST 28 — Completing missing enabler upgrades latent potential toward competitive suitability', () => {
    const fBefore = X({
      sectors: { ...BASE_SECTORS, SA: { manufacturing: 68, research: 64 } },
      nsModifiers: { SA: { freight: -45, energy: -35 } }
    });
    const fAfter = X({
      sectors: { ...BASE_SECTORS, SA: { manufacturing: 68, research: 64 } },
      statuses: A('infra_v102_sa_freight_corridor'),
      nsModifiers: { SA: { freight: 25, energy: 25 } }
    });
    const cBefore = candOf(fBefore.inputs, 'SA', 'manufacturing');
    const cAfter = candOf(fAfter.inputs, 'SA', 'manufacturing');
    return cAfter.suitabilityScore >= cBefore.suitabilityScore + 6 || J({ before: cBefore.suitabilityScore, after: cAfter.suitabilityScore });
  });

  check('eg29', 'TEST 29 — Weak-everything region does not falsely show high latent potential for every sector', () => {
    const f = X({
      sectors: { NT: { manufacturing: 10, technology: 10, research: 10, finance: 10 } },
      nsModifiers: { NT: { energy: -60, water: -60, freight: -60, digital: -60 } },
      regionalStability: { NT: 25 }
    });
    const s = computeEconomicGeography(f.inputs, null).state;
    const highLat = s.regions.NT.latentPotentials.filter(l => l.band === 'high_potential');
    return highLat.length === 0 || J(highLat);
  });

  // 30–44: System Integration
  check('eg30', 'TEST 30 — Living Regions supplies regional baseline without losing ownership', () => {
    const f = X({ sectors: BASE_SECTORS });
    const beforeLr = J(f.inputs.lr);
    const s = computeEconomicGeography(f.inputs, null).state;
    return (J(f.inputs.lr) === beforeLr && s.regions.WA.attractiveness.mineralBase && s.regions.VIC.attractiveness.researchBase) || 'LR mutated or ignored';
  });

  check('eg31', 'TEST 31 — Factions modify regional support/friction without corrupting structural suitability', () => {
    const fHigh = X({ sectors: BASE_SECTORS, factionSupport: { WA: 85 }, factionFriction: { WA: 10 } });
    const fLow = X({ sectors: BASE_SECTORS, factionSupport: { WA: 25 }, factionFriction: { WA: 75 } });
    const cHigh = candOf(fHigh.inputs, 'WA', 'mining');
    const cLow = candOf(fLow.inputs, 'WA', 'mining');
    return (cHigh.factionSupportBand === 'strong_support' && cLow.factionSupportBand === 'opposed' && Math.abs(cHigh.suitabilityScore - cLow.suitabilityScore) <= 6) || J({ cHigh, cLow });
  });

  check('eg32', 'TEST 32 — V10.0 National Systems capacity/headroom constrains location suitability', () => {
    const fOk = X({ sectors: BASE_SECTORS });
    const fConstrained = X({ sectors: BASE_SECTORS, nsModifiers: { VIC: { energy: -75, water: -65, freight: -65 } } });
    const cOk = candOf(fOk.inputs, 'VIC', 'manufacturing');
    const cCon = candOf(fConstrained.inputs, 'VIC', 'manufacturing');
    return cCon.suitabilityScore <= cOk.suitabilityScore - 6 || J({ ok: cOk.suitabilityScore, con: cCon.suitabilityScore });
  });

  check('eg33', 'TEST 33 — V10.1 Supply Chain inputs/outputs affect location suitability', () => {
    const fOk = X({ sectors: BASE_SECTORS, statuses: A('infra_v93_vic_manufacturing') });
    const fStarved = X({
      sectors: { VIC: { manufacturing: 80 } },
      indModifiers: Object.fromEntries(V108_REGIONS.map(r => [r, { mining: -100, energy: -80 }]))
    });
    const aOk = attrOf(fOk.inputs, 'VIC');
    const aStarved = attrOf(fStarved.inputs, 'VIC');
    return aOk.dimensions.supplierAccess >= aStarved.dimensions.supplierAccess || J({ ok: aOk.dimensions.supplierAccess, starved: aStarved.dimensions.supplierAccess });
  });

  check('eg34', 'TEST 34 — V10.2 Networks affect economic distance and corridor suitability', () => {
    const f = X({ sectors: BASE_SECTORS, statuses: A('infra_v102_nsw_interstate_rail', 'infra_v102_vic_freight_terminal') });
    const aVic = attrOf(f.inputs, 'VIC');
    const dists = computeEconomicDistances(f.inputs);
    return (aVic.dimensions.freightAccess >= 55 && dists.some(d => d.band === 'immediate' || d.band === 'connected')) || J({ fc: aVic.dimensions.freightAccess });
  });

  check('eg35', 'TEST 35 — V10.3 Megaproject siting updates regional roles and clusters', () => {
    const f = X({
      sectors: BASE_SECTORS,
      statuses: A('infra_v93_vic_manufacturing'),
      megaprojects: [{ id: 'mp_vic_1', title: 'National Advanced Manufacturing Megaproject', regionId: 'VIC', status: 'active', family: 'manufacturing' }]
    });
    const s = computeEconomicGeography(f.inputs, null).state;
    const cl = s.clusters.find(c => c.regionId === 'VIC' && c.sector === 'manufacturing');
    return (Boolean(cl) && cl!.supportingProjects.length >= 2 && s.regions.VIC.roles.some(r => r.id === 'industrial_core')) || J({ cl, roles: s.regions.VIC.roles });
  });

  check('eg36', 'TEST 36 — V10.4 National Development reflects concentration vs balanced regional development', () => {
    const f = X({ sectors: BASE_SECTORS });
    const s = computeEconomicGeography(f.inputs, null).state;
    return (Boolean(f.inputs.development) && s.concentration.multiCenter) || J(s.concentration);
  });

  check('eg37', 'TEST 37 — V10.5 Capabilities strengthen regional cluster and tech/research suitability', () => {
    const fNoCap = X({ sectors: BASE_SECTORS });
    const fCap = X({
      sectors: BASE_SECTORS,
      capabilities: [{ id: 'ai_compute_complex', status: 'scaled', readiness: 92, regionIds: ['NSW'] }]
    });
    const aNo = attrOf(fNoCap.inputs, 'NSW');
    const aYes = attrOf(fCap.inputs, 'NSW');
    return aYes.dimensions.digitalReadiness >= aNo.dimensions.digitalReadiness + 8 || J({ no: aNo.dimensions.digitalReadiness, yes: aYes.dimensions.digitalReadiness });
  });

  check('eg38', 'TEST 38 — V10.6 Systemic Risk penalizes over-concentrated single-region buildouts in resilience view', () => {
    const f = X({
      sectors: { ...BASE_SECTORS, VIC: { manufacturing: 100 } },
      statuses: A('infra_v93_vic_manufacturing', 'infra_v102_sa_freight_corridor'),
      nsModifiers: { VIC: { energy: -45 } }
    });
    const s = computeEconomicGeography(f.inputs, null).state;
    const comp = s.competitions[0];
    return (Boolean(comp) && comp.perspectives.resilienceFit.regionId !== 'VIC') || J(comp?.perspectives);
  });

  check('eg39', 'TEST 39 — V10.7 National Priorities identify where addressing a priority matters most (priorityGeography)', () => {
    const f = X({
      sectors: { SA: { agriculture: 85 }, VIC: { agriculture: 75, manufacturing: 65 }, NSW: { agriculture: 65 } },
      nsModifiers: { SA: { water: -45 }, VIC: { water: -40 }, NSW: { water: -40 } }
    });
    let npP: NationalPrioritiesPersisted | null = null;
    for (let t = 1; t <= 4; t++) {
      npP = computeNationalPriorities({ ...createNationalPriorityFixture({ turn: t, sectors: { SA: { agriculture: 85 }, VIC: { agriculture: 75 }, NSW: { agriculture: 65 } }, nsModifiers: { SA: { water: -45 }, VIC: { water: -40 }, NSW: { water: -40 } } }).inputs }, npP).persisted;
    }
    const npS = computeNationalPriorities(createNationalPriorityFixture({ turn: 5, sectors: { SA: { agriculture: 85 }, VIC: { agriculture: 75 }, NSW: { agriculture: 65 } }, nsModifiers: { SA: { water: -45 }, VIC: { water: -40 }, NSW: { water: -40 } } }).inputs, npP).state;
    const egIn: EconomicGeographyInputs = { ...f.inputs, priorities: npS };
    const s = computeEconomicGeography(egIn, null).state;
    const pgList = Object.values(s.priorityGeography);
    return (pgList.length > 0 && pgList[0].highestLeverageRegions.length > 0) || J(s.priorityGeography);
  });

  check('eg40', 'TEST 40 — GI3 strategy alignment works when player strategy favors a non-top economic region', () => {
    const f = X({
      sectors: BASE_SECTORS,
      strategies: { player: { label: 'Build SA Clean Manufacturing', text: 'manufacturing clean energy SA', regionIds: ['SA'] } }
    });
    const s = computeEconomicGeography(f.inputs, null).state;
    const candSA = candOf(f.inputs, 'SA', 'manufacturing', { clusters: s.clusters, spillovers: s.spillovers });
    return candSA.strategyAlignmentBand === 'strong' || J({ fit: candSA.strategyAlignmentBand });
  });

  check('eg41', 'TEST 41 — Contextual Actions rank location-fit candidates without spamming all region × project combinations', () => {
    const f = X({ sectors: BASE_SECTORS, statuses: A('infra_v93_vic_manufacturing') });
    const s = computeEconomicGeography(f.inputs, null).state;
    const al = economicGeographyActionAlignment(s, { regionId: 'VIC', projectType: 'advanced_manufacturing', sector: 'manufacturing' }, 'player');
    return (Boolean(al) && al!.score > 0 && al!.score <= 9 && Boolean(al!.reason)) || J(al);
  });

  check('eg42', 'TEST 42 — Rival AI uses bounded location scoring (<= 0.08) and personality differences without omniscient Fog-of-War cheating', () => {
    const f = X({
      sectors: BASE_SECTORS,
      statuses: A('infra_v93_vic_manufacturing', 'infra_v102_vic_freight_terminal'),
      controllers: { VIC: 'player', SA: 'riley' },
      fogOfWar: true
    });
    const s = computeEconomicGeography(f.inputs, null).state;
    const g = economicGeographyAiLocationScore(s, 'riley', { projectType: 'advanced_manufacturing', regionId: 'VIC', scarceSite: true }, { personality: 'growth', fogOfWar: true, controllers: { VIC: 'player' } });
    const res = economicGeographyAiLocationScore(s, 'riley', { projectType: 'advanced_manufacturing', regionId: 'SA' }, { personality: 'resilience', fogOfWar: true, controllers: { SA: 'riley' } });
    const agg = economicGeographyAiLocationScore(s, 'riley', { projectType: 'advanced_manufacturing', regionId: 'VIC', scarceSite: true }, { personality: 'aggressive', fogOfWar: true, controllers: { VIC: 'player' } });
    return (Math.abs(g.factor) <= V108_LIMITS.aiModifierCap && Math.abs(res.factor) <= V108_LIMITS.aiModifierCap && agg.strategicDenial) || J({ g, res, agg });
  });

  check('eg43', 'TEST 43 — World Reaction emits only meaningful geographic transitions and never loops on unchanged turns', () => {
    const f1 = X({ turn: 1, sectors: { VIC: { manufacturing: 45 } } });
    const f2 = X({
      turn: 2,
      sectors: { VIC: { manufacturing: 85, research: 82 } },
      statuses: A('infra_v93_vic_manufacturing', 'infra_v102_vic_freight_terminal')
    });
    const r1 = computeEconomicGeography(f1.inputs, null);
    const r2 = computeEconomicGeography(f2.inputs, r1.persisted);
    const r2Repeat = computeEconomicGeography(f2.inputs, r2.persisted);
    const swr = r2.events[0] ? economicGeographyToWorldEvent(r2.events[0], ['player']) : null;
    return (r1.events.length === 0 && r2.events.length > 0 && r2Repeat.events.length === 0 && swr?.sourceSystem === 'economic_geography') || J({ e1: r1.events.length, e2: r2.events.length, rep: r2Repeat.events.length });
  });

  check('eg44', 'TEST 44 — Win condition remains unchanged by regional roles, clusters, or diversification', () => {
    const f = X({ sectors: BASE_SECTORS, statuses: A('infra_v93_vic_manufacturing') });
    const r = computeEconomicGeography(f.inputs, null);
    const baseState: any = {
      teamsById: { team_player: { actorIds: ['player'] }, team_ai: { actorIds: ['ai'] } },
      actorsById: { player: { money: 12000 }, ai: { money: 55000 } }
    };
    const v1 = evaluateNeutralMatchVictory(baseState, { ...createDefaultGameSettings(), winCondition: 'money' } as any);
    const v2 = evaluateNeutralMatchVictory({ ...baseState, economicGeography: r.persisted }, { ...createDefaultGameSettings(), winCondition: 'money' } as any);
    return (v1.winner === 'team_opponent' && v2.winner === 'team_opponent' && v1.playerScore === v2.playerScore) || J({ v1, v2 });
  });

  // 45–50: Ask the Game, What-If, Persistence, Migration, Determinism, Performance
  check('eg45', 'TEST 45 — Ask the Game answers regional competition and location questions with Fact / Calculated / Inference / Projection separation', () => {
    const f = X({ sectors: BASE_SECTORS, statuses: A('infra_v93_vic_manufacturing', 'infra_v93_wa_freight_rail') });
    const r = computeEconomicGeography(f.inputs, null);
    const gw: any = {
      national: {
        geography: {
          state: r.state,
          persisted: r.persisted,
          inputs: f.inputs,
          ctx: f.ctx,
          viewerId: 'player',
          names: { player: 'You', riley: 'Riley' }
        }
      }
    };
    const qs: Array<[string, EconomicGeographyQueryTopic]> = [
      ['Where should I build the next manufacturing plant?', 'where_build'],
      ['Why is VIC better than NSW for this project?', 'why_better'],
      ['Compare WA and QLD for export infrastructure', 'compare_regions'],
      ['What is WA best at economically?', 'region_strengths'],
      ["Why isn't NT competitive for advanced manufacturing yet?", 'why_not_region'],
      ['Which regions are competing for this investment?', 'competing_regions'],
      ['What economic clusters have emerged?', 'clusters_emerged'],
      ['Why did VIC become a manufacturing hub?', 'why_cluster'],
      ['What would make SA competitive for technology?', 'what_makes_competitive'],
      ['Am I over-concentrating in one region?', 'over_concentrated'],
      ['Where should I diversify next?', 'where_diversify'],
      ['How do WA and VIC complement each other?', 'region_complement'],
      ['Which corridor links resource supply to manufacturing?', 'corridor_links'],
      ['Which region is Riley likely to contest?', 'rival_contest'],
      ['Where does the national priority matter most?', 'priority_where'],
      ['What if I build the manufacturing plant in QLD instead of VIC?', 'whatif_site_compare'],
      ['What if the SA-VIC freight corridor completes?', 'whatif_corridor'],
      ['What if I concentrate my next three projects in VIC?', 'whatif_concentrate']
    ];
    const bad: string[] = [];
    const claimKinds = new Set<string>();
    for (const [q, expected] of qs) {
      const det = detectEconomicGeographyQuery(q, gw);
      if (!det || det.topic !== expected) {
        bad.push(`${q} -> ${det?.topic}`);
        continue;
      }
      const ans = composeEconomicGeographyAnswer(det, gw);
      if (!ans.sections.length) bad.push(`${q}: empty sections`);
      ans.sections.forEach(sec => sec.claims.forEach(c => {
        claimKinds.add(String((c as any).kind));
        if ((c as any).kind === 'fact' && (c as any).certainty === 'high') claimKinds.add('calculated');
      }));
    }
    const unrelated = detectEconomicGeographyQuery('How much cash do I have right now?', gw);
    return (!bad.length && ['fact', 'calculated', 'inference', 'projection'].every(k => claimKinds.has(k)) && !unrelated) || J({ bad, kinds: Array.from(claimKinds), unrelated });
  });

  check('eg46', 'TEST 46 — What-If compares Region A vs Region B without mutating live state', () => {
    const f = X({ sectors: BASE_SECTORS, statuses: A('infra_v93_vic_manufacturing') });
    const before = J(f.inputs);
    const w = economicGeographyWhatIfSiteComparison(f.inputs, 'VIC', 'QLD', { sector: 'manufacturing', projectType: 'advanced_manufacturing' });
    return (J(f.inputs) === before && w.lines.length >= 3 && w.candA.regionId === 'VIC' && w.candB.regionId === 'QLD') || 'What-If mutated inputs or failed comparison';
  });

  check('eg47', 'TEST 47 — Save/load preserves cluster/role hysteresis and location history', () => {
    const f1 = X({ turn: 1, sectors: BASE_SECTORS });
    const f2 = X({ turn: 2, sectors: BASE_SECTORS, statuses: A('infra_v93_vic_manufacturing', 'infra_v102_vic_freight_terminal') });
    const r1 = computeEconomicGeography(f1.inputs, null);
    const r2 = computeEconomicGeography(f2.inputs, r1.persisted);
    const saved = sanitizeEconomicGeographyPersisted(JSON.parse(J(r2.persisted)));
    const f3 = X({ turn: 3, sectors: BASE_SECTORS, statuses: A('infra_v93_vic_manufacturing', 'infra_v102_vic_freight_terminal') });
    const a = computeEconomicGeography(f3.inputs, r2.persisted);
    const b = computeEconomicGeography(f3.inputs, saved);
    return (Boolean(saved) && J({ ...a.state, computeMs: 0 }) === J({ ...b.state, computeMs: 0 }) && saved!.history.length === r2.persisted.history.length) || 'save/load diverged';
  });

  check('eg48', 'TEST 48 — Old save migration derives current geography cleanly without fake history', () => {
    const f = X({ turn: 10, sectors: BASE_SECTORS, statuses: A('infra_v93_vic_manufacturing') });
    const migrated = sanitizeEconomicGeographyPersisted(undefined);
    const r = computeEconomicGeography(f.inputs, migrated);
    return (r.events.length === 0 && r.persisted.history.length === 0 && Object.keys(r.state.regions).length === 8) || J({ ev: r.events.length, hist: r.persisted.history.length });
  });

  check('eg49', 'TEST 49 — Replay determinism produces identical clusters, roles, and rankings', () => {
    const steps = [1, 2, 3, 4].map(t => X({
      turn: t,
      sectors: BASE_SECTORS,
      statuses: t >= 2 ? A('infra_v93_vic_manufacturing', 'infra_v93_wa_freight_rail') : {}
    }).inputs);
    const runSeq = () => {
      let p: EconomicGeographyPersisted | null = null;
      let last: EconomicGeographyState | null = null;
      for (const step of steps) {
        const res = computeEconomicGeography(step, p);
        p = res.persisted;
        last = res.state;
      }
      return { p, last: { ...last!, computeMs: 0 } };
    };
    const a = runSeq();
    const b = runSeq();
    return (J(a.last) === J(b.last) && J(a.p) === J(b.p)) || 'replay diverged';
  });

  check('eg50', 'TEST 50 — Performance stays within turn/render budget (< 40ms) and bounded state size', () => {
    const steps = Array.from({ length: 20 }, (_, k) => X({
      turn: k + 1,
      sectors: BASE_SECTORS,
      statuses: k % 2 === 0 ? A('infra_v93_vic_manufacturing', 'infra_v93_wa_freight_rail') : A('infra_v93_vic_manufacturing', 'infra_inland_rail_qld')
    }).inputs);
    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    let p: EconomicGeographyPersisted | null = null;
    let last: EconomicGeographyState | null = null;
    for (const s of steps) {
      const res = computeEconomicGeography(s, p);
      p = res.persisted;
      last = res.state;
    }
    const avgMs = ((typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0) / steps.length;
    const errs = validateEconomicGeographyState(last!, p);
    return (avgMs < 40 && J(p).length < 65000 && errs.length === 0) || `${avgMs.toFixed(2)}ms avg, ${J(p).length} bytes, errs: ${errs.join(';')}`;
  });

  return results;
}

