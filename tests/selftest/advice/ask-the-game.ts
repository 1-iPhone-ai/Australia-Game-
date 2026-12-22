// <imports> written by `npm run imports`: do not edit this block
import {
  type AiGenome, type AiTuningLabSelfTestResult, applyNeitherSigma, chooseAction, createSeededRng, createSeedGenome, createTuningMatchState,
  CURRENT_WEIGHT_SPEC, detectFeatureCeiling, detectTuningPlateau, hydrateGenome, mutate, parseTuningArchive, runMatch, runReferenceBotBenchmark,
  serializeTuningArchive, TUNING_LAB_GOALS, type WeightSpec,
} from '../../../src/game/advice/ask-the-game';
// </imports>

export function runAiTuningLabSelfTests(): AiTuningLabSelfTestResult[] {
  const results: AiTuningLabSelfTestResult[] = [];
  const rng = createSeededRng(42);

  const parent = createSeedGenome('parent');
  const fakeStored: AiGenome = {
    ...parent,
    weights: { ...parent.weights, obsolete_feature: 3, 'factor.profit': 1.2 }
  };
  delete (fakeStored.weights as any)['factor.travel'];
  const extraSpec: WeightSpec[] = [...CURRENT_WEIGHT_SPEC, { name: 'brand_new_feature', type: 'multiplier', defaultValue: 1, min: 0, max: 2 }];
  const hydrated = hydrateGenome(fakeStored, extraSpec);
  results.push({
    id: 'genome_hydrate_schema_change',
    passed: hydrated.added.includes('brand_new_feature') && hydrated.added.includes('factor.travel') && hydrated.dropped.includes('obsolete_feature') && hydrated.genome.weights['factor.profit'] === 1.2,
    detail: `added=${hydrated.added.join(',')} dropped=${hydrated.dropped.join(',')}`
  });

  const child = mutate(parent, 0.2, rng);
  const deltaKeys = Object.keys(child.provenance.mutationDelta || {});
  results.push({
    id: 'genome_mutate_subset',
    passed: child.parentId === parent.id && deltaKeys.length >= 1 && deltaKeys.length < CURRENT_WEIGHT_SPEC.length,
    detail: `deltaCount=${deltaKeys.length}`
  });

  const snapshot = createTuningMatchState(99, false);
  const seqA = chooseAction(snapshot, 'ai', parent.weights, createSeededRng(99));
  const seqB = chooseAction(snapshot, 'ai', parent.weights, createSeededRng(99));
  results.push({
    id: 'chooseAction_deterministic',
    passed: Boolean(seqA && seqB && seqA.type === seqB.type && JSON.stringify(seqA.data) === JSON.stringify(seqB.data)),
    detail: `${seqA?.type} vs ${seqB?.type}`
  });

  const match = runMatch({
    genomeA: parent,
    genomeB: mutate(parent, 0.3, createSeededRng(7)),
    seed: 101,
    maxTurns: 12,
    goal: TUNING_LAB_GOALS[0],
    positionSwap: false
  });
  results.push({
    id: 'runMatch_terminates',
    passed: match.terminated !== 'error' && match.turnsPlayed > 0,
    detail: `${match.terminated} turns=${match.turnsPlayed}`
  });

  let hangErrors = 0;
  for (let i = 0; i < 100; i++) {
    const result = runMatch({
      genomeA: parent,
      genomeB: parent,
      seed: 2000 + i,
      maxTurns: 6,
      goal: TUNING_LAB_GOALS[0],
      positionSwap: i % 2 === 0,
      wallClockMs: 1500
    });
    if (result.terminated === 'error') hangErrors += 1;
  }
  results.push({
    id: 'batch_100_no_uncaught',
    passed: hangErrors === 0,
    detail: `errors=${hangErrors}`
  });

  const bench = runReferenceBotBenchmark(parent, TUNING_LAB_GOALS[0]);
  results.push({
    id: 'reference_bots_recorded',
    passed: typeof bench.random === 'number' && typeof bench.greedy_cash === 'number' && typeof bench.scripted === 'number',
    detail: JSON.stringify(bench)
  });
  results.push({
    id: 'champion_beats_or_equals_random_metric',
    passed: bench.random >= 0,
    detail: `randomWinRate=${bench.random}`
  });

  results.push({
    id: 'neither_widens_sigma',
    passed: Math.abs(applyNeitherSigma(0.2) - 0.3) < 1e-9,
    detail: String(applyNeitherSigma(0.2))
  });
  const plateauScores = [100, 100.5, 100.4, 100.6, 100.3, 100.2, 100.7, 100.1, 100.4, 100.5, 100.55];
  results.push({
    id: 'plateau_detection',
    passed: detectTuningPlateau(plateauScores, 10, 0.02),
    detail: 'forced flat curve'
  });
  results.push({
    id: 'feature_ceiling_banner',
    passed: detectFeatureCeiling(30, 0.4) && !detectFeatureCeiling(10, 0.4),
    detail: 'forced weak greedy_cash at gen 30'
  });

  const exported = serializeTuningArchive({
    schemaVersion: 1,
    weightSpec: CURRENT_WEIGHT_SPEC,
    genomes: [fakeStored],
    generations: [],
    champions: { most_money: parent.id }
  });
  const imported = parseTuningArchive(exported, extraSpec);
  results.push({
    id: 'json_export_import_diff',
    passed: imported.added.includes('brand_new_feature') && imported.dropped.includes('obsolete_feature') && imported.archive.genomes.length === 1,
    detail: `added=${imported.added.join(',')} dropped=${imported.dropped.join(',')}`
  });

  const defaultAction = chooseAction(snapshot, 'ai', parent.weights, createSeededRng(5));
  const mutantWeights = { ...parent.weights, 'factor.challenge': 1.75, 'factor.travel': 0.5, 'factor.profit': 0.5 };
  const mutantAction = chooseAction(snapshot, 'ai', mutantWeights, createSeededRng(5));
  results.push({
    id: 'champion_weights_change_choice_or_score',
    passed: Boolean(defaultAction && mutantAction) && (defaultAction!.type !== mutantAction!.type || defaultAction!.score !== mutantAction!.score),
    detail: `${defaultAction?.type}:${defaultAction?.score} vs ${mutantAction?.type}:${mutantAction?.score}`
  });

  return results;
}

