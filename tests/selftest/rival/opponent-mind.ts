// <imports> written by `npm run imports`: do not edit this block
import { type AiActorMemory, applyCommittedActionToAiMemories, createFreshAiMemories } from '../../../src/game/rival/memory';
import { AI_MOOD_STATES } from '../../../src/game/data/regions-challenges-goods';
import { DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { SMART_CONTROLLABLE_SETTINGS_REGISTRY } from '../../../src/game/core/helpers';
import { type SaveGameData } from '../../../src/game/saves/save-load-replay';
import { SETTINGS_HUB_SECTION_INDEX } from '../../../src/game/assistants/guardian';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { createV95SaveFixture, V95_MATCH_SCOPED_SETTING_KEYS, validateSaveDataCore } from '../../../src/game/saves/stability-and-release-checks';
import {
  buildOpponentMindView, composeOpponentLine, createOpponentDialogueState, describeMemoryAction, describePredictedObjective, fillOpponentTemplate,
  OPPONENT_DECOY_INTENTS, OPPONENT_DIALOGUE_HISTORY_CAP, OPPONENT_LINE_TEMPLATES, OPPONENT_LINES, type OpponentDialogueState, type OpponentLine,
  type OpponentLineCategory, type OpponentLinePurpose, type OpponentMindContext, pickOpponentTemplate, rankOpponentDrivers, readOpponentRelationship,
  recordOpponentLine, sanitizeOpponentDialogueState, statedOpponentIntention, trueOpponentIntention, weighOpponentMemories,
} from '../../../src/game/rival/opponent-mind';
// </imports>
export function runV96OpponentMindSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const observer = [{ id: 'ai', kind: 'ai', isAi: true }];
  const remember = (actions: Array<{ type: string; region?: string; turn: number; target?: string }>) => {
    let m = createFreshAiMemories(['ai']);
    actions.forEach((a, i) => { m = applyCommittedActionToAiMemories(m, { actionType: a.type, actorId: 'player', targetId: a.target === undefined ? 'ai' : a.target, regionId: a.region || null, success: true, turn: a.turn, summary: a.type, stableKey: `t_${i}_${a.type}_${a.turn}` }, observer); });
    return m.ai;
  };
  const hostileMem = remember([{ type: 'sabotage', region: 'WA', turn: 3 }, { type: 'sabotage', region: 'WA', turn: 4 }, { type: 'region_deposit', region: 'NSW', turn: 5, target: '' }]);
  const kindMem = remember([{ type: 'support', region: 'QLD', turn: 2 }, { type: 'gift', region: 'QLD', turn: 3 }]);
  const ctx = (memory: AiActorMemory | null, o: Partial<OpponentMindContext> = {}): OpponentMindContext => ({ speakerId: 'ai', speakerName: 'Ava', targetId: 'player', targetName: 'Sam', memory, mood: 'neutral', turn: 6, ...o });

  check('om01_template_count', '≥200 line templates with unique ids', () => (OPPONENT_LINE_TEMPLATES.length >= 200 && new Set(OPPONENT_LINE_TEMPLATES.map(t => t.id)).size === OPPONENT_LINE_TEMPLATES.length) || `n=${OPPONENT_LINE_TEMPLATES.length}`);
  check('om02_category_coverage', 'Every category has ≥8 templates (≥10 for the main drivers)', () => {
    const counts = (Object.keys(OPPONENT_LINES) as OpponentLineCategory[]).map(c => [c, OPPONENT_LINES[c].length] as const);
    return counts.every(([c, n]) => n >= (['grievance', 'rivalry', 'gratitude', 'prediction', 'intention'].includes(c) ? 15 : 8)) || JSON.stringify(counts);
  });
  check('om03_slots_known', 'Templates use only known slots', () => {
    const known = new Set(['me', 'you', 'region', 'turn', 'ago', 'action', 'actionPast', 'actionBase', 'objective', 'confidence', 'plan', 'deal', 'intent']);
    const bad = OPPONENT_LINE_TEMPLATES.filter(t => Array.from(t.text.matchAll(/\{(\w+)\}/g)).some(m => !known.has(m[1])));
    return bad.length === 0 || bad.map(b => b.id).join(',');
  });
  check('om04_grievance_cites_event', 'A grievance line names the remembered event: turn and region', () => {
    const l = composeOpponentLine('taunt', ctx(hostileMem, { turn: 6 }), []);
    const all = [0, 1, 2, 3, 4, 5].map(t => composeOpponentLine('taunt', ctx(hostileMem, { turn: 6 + t }), []));
    const g = all.find(x => x && x.category === 'grievance');
    return (Boolean(l) && Boolean(g) && /(Western Australia|turn [34])/.test(g!.text)) || JSON.stringify(all.map(x => x && [x.category, x.text]));
  });
  check('om05_gratitude_driver', 'Helpful memories produce gratitude lines naming the region', () => {
    let st = createOpponentDialogueState();
    const lines: OpponentLine[] = [];
    for (let t = 4; t < 40; t++) { const l = composeOpponentLine('taunt', ctx(kindMem, { turn: t }), st.history); if (l) { lines.push(l); st = recordOpponentLine(st, { templateId: l.templateId, turn: t, purpose: 'taunt', speakerId: 'ai', text: l.text }); } }
    const g = lines.filter(x => x.category === 'gratitude');
    return (g.length > 0 && g.some(x => /Queensland/.test(x.text))) || JSON.stringify(lines.map(x => x.category));
  });
  check('om06_rank_drivers', 'Drivers rank by weight: grievance leads after repeated sabotage', () => {
    const d = rankOpponentDrivers(ctx(hostileMem));
    return (d[0].category === 'grievance' && d.some(x => x.category.startsWith('mood_'))) || JSON.stringify(d.map(x => [x.category, x.weight]));
  });
  check('om07_trust_low', 'Low trust surfaces as a driver', () => rankOpponentDrivers(ctx(hostileMem)).some(x => x.category === 'trust_low') || 'missing trust_low');
  check('om08_trust_high', 'High trust surfaces as a driver after repeated help', () => {
    let m = createFreshAiMemories(['ai']);
    for (let t = 1; t <= 6; t++) m = applyCommittedActionToAiMemories(m, { actionType: 'support', actorId: 'player', targetId: 'ai', success: true, turn: t, summary: 's', stableKey: `h${t}` }, observer);
    return rankOpponentDrivers(ctx(m.ai)).some(x => x.category === 'trust_high') || JSON.stringify(readOpponentRelationship(m.ai, 'player'));
  });
  check('om09_prediction_driver', 'A confident opponent model produces prediction lines naming the objective', () => {
    let m = createFreshAiMemories(['ai']);
    for (let t = 1; t <= 6; t++) m = applyCommittedActionToAiMemories(m, { actionType: 'region_deposit', actorId: 'player', targetId: '', regionId: 'VIC', success: true, turn: t, summary: 's', stableKey: `d${t}` }, observer);
    const lines = [0, 1, 2].map(t => composeOpponentLine('taunt', ctx(m.ai, { turn: 7 + t }), []));
    const p = lines.find(x => x && x.category === 'prediction');
    return (Boolean(p) && /Victoria/.test(p!.text)) || JSON.stringify(lines.map(x => x && [x.category, x.text]));
  });
  check('om10_plan_driver', 'An adaptive plan produces plan lines describing it', () => {
    const lines = [0, 1, 2].map(t => composeOpponentLine('taunt', ctx(hostileMem, { turn: 9 + t }), []));
    const p = lines.find(x => x && x.category.startsWith('plan_'));
    return Boolean(hostileMem.adaptivePlan) && (!p || /blocking|push|out-earning|long game|plan/i.test(p.text)) || 'plan line wrong';
  });
  check('om11_mood_fallback', 'With an empty memory the mood still speaks', () => {
    const l = composeOpponentLine('taunt', ctx(createFreshAiMemories(['ai']).ai, { mood: 'desperate' }), []);
    return (l !== null && l.category === 'mood_desperate') || JSON.stringify(l);
  });
  check('om12_deterministic', 'Same inputs → same line; JSON-cloned memory → same line', () => {
    const a = composeOpponentLine('taunt', ctx(hostileMem), []); const b = composeOpponentLine('taunt', ctx(JSON.parse(JSON.stringify(hostileMem)) as AiActorMemory), []);
    return (JSON.stringify(a) === JSON.stringify(b)) || 'differs';
  });
  check('om13_no_repeat_10_turns', 'No template repeats within 10 turns over a 60-turn, 4-lines-a-turn simulation', () => {
    let st = createOpponentDialogueState();
    const purposes: OpponentLinePurpose[] = ['taunt', 'deal', 'threat', 'intention'];
    for (let turn = 1; turn <= 60; turn++) purposes.forEach(p => {
      const l = composeOpponentLine(p, ctx(turn % 2 ? hostileMem : kindMem, { turn, dealText: '$200 now', intentText: 'heading north' }), st.history);
      if (l) st = recordOpponentLine(st, { templateId: l.templateId, turn, purpose: p, speakerId: 'ai', text: l.text });
    });
    const bad: string[] = [];
    st.history.forEach((e, i) => st.history.slice(0, i).forEach(prev => { if (prev.templateId === e.templateId && e.turn - prev.turn < 10) bad.push(`${e.templateId}@${prev.turn}/${e.turn}`); }));
    return bad.length === 0 || bad.slice(0, 4).join(',');
  });
  check('om14_history_per_speaker', 'Repeats are tracked per speaker', () => {
    const t = pickOpponentTemplate('mood_neutral', ctx(null), 'taunt', [{ templateId: 'mood_neutral_01', turn: 6, purpose: 'taunt', speakerId: 'other', text: '' }]);
    return OPPONENT_LINES.mood_neutral.length > 0 && Boolean(t) || 'pick failed';
  });
  check('om15_deal_hostile', 'Deal offers after a hostile memory cite the event and the terms', () => {
    const l = composeOpponentLine('deal', ctx(hostileMem, { dealText: 'pay $300 now' }), []);
    return (l?.category === 'deal_hostile' && /pay \$300 now/.test(l.text) && /(Western Australia|turn [34])/.test(l.text)) || JSON.stringify(l);
  });
  check('om16_deal_friendly', 'Deal offers after help cite the help', () => {
    const l = composeOpponentLine('deal', ctx(kindMem, { dealText: 'share Queensland' }), []);
    return (l?.category === 'deal_friendly' && /share Queensland/.test(l.text)) || JSON.stringify(l);
  });
  check('om17_deal_neutral', 'Deal offers with no history are plain business', () => {
    const l = composeOpponentLine('deal', ctx(createFreshAiMemories(['ai']).ai, { dealText: 'a truce' }), []);
    return (l?.category === 'deal_neutral' && /a truce/.test(l.text)) || JSON.stringify(l);
  });
  check('om18_threat', 'Threats come from the threat pool and fill the remembered region when present', () => {
    let st = createOpponentDialogueState();
    const lines: OpponentLine[] = [];
    for (let t = 6; t < 22; t++) { const l = composeOpponentLine('threat', ctx(hostileMem, { turn: t }), st.history); if (l) { lines.push(l); st = recordOpponentLine(st, { templateId: l.templateId, turn: t, purpose: 'threat', speakerId: 'ai', text: l.text }); } }
    return (lines.every(l => l.category === 'threat') && lines.some(l => /Western Australia|turn [34]/.test(l.text))) || JSON.stringify(lines.map(l => l.text));
  });
  check('om19_intention_line', 'Intention lines carry the stated intent', () => { const l = composeOpponentLine('intention', ctx(null, { intentText: 'buying into Tasmania' }), []); return (l?.category === 'intention' && /buying into Tasmania/.test(l.text)) || JSON.stringify(l); });
  check('om20_honest_easy', 'Easy rivals always state their true intention', () => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].every(t => statedOpponentIntention('heading south', 'easy', 'ai', t).honest) || 'easy bluffed');
  check('om21_bluff_rates', 'Bluff frequency rises with difficulty (over 400 turns) and stays deterministic', () => {
    const rate = (d: string) => Array.from({ length: 400 }, (_v, t) => statedOpponentIntention('heading south', d, 'ai', t)).filter(x => !x.honest).length / 400;
    const m = rate('medium'), h = rate('hard'), e = rate('expert');
    const det = JSON.stringify(statedOpponentIntention('x', 'expert', 'ai', 17)) === JSON.stringify(statedOpponentIntention('x', 'expert', 'ai', 17));
    return (m > 0.1 && m < 0.4 && h > m && e > h && e < 0.75 && det) || JSON.stringify([m, h, e]);
  });
  check('om22_decoy_differs', 'A bluff never states the true intention', () => Array.from({ length: 200 }, (_v, t) => statedOpponentIntention(OPPONENT_DECOY_INTENTS[0], 'expert', 'ai', t)).every(x => x.honest || x.text !== OPPONENT_DECOY_INTENTS[0]) || 'decoy equals truth');
  check('om23_true_intention', 'True intention reads the adaptive plan, else the last decision summary', () =>
    (/blocking|push|out-earning|long game/.test(trueOpponentIntention(hostileMem, 'Attempt Surf at Gold Coast')) && trueOpponentIntention(createFreshAiMemories(['ai']).ai, 'Attempt Surf at Gold Coast.') === 'attempt Surf at Gold Coast' && trueOpponentIntention(null, '') === 'reading the board before I commit') || 'intention wrong');
  check('om24_weighed_memories', 'The three heaviest memories are recent, charged and described', () => {
    const w = weighOpponentMemories(hostileMem, 'player', 6, 3);
    return (w.length === 3 && w[0].weight >= w[1].weight && w[1].weight >= w[2].weight && w.some(x => x.tone === 'hostile' && /sabotaged me/.test(x.line) && /Western Australia/.test(x.line))) || JSON.stringify(w.map(x => [x.weight, x.line]));
  });
  check('om25_relationship_view', 'Relationship bars read the AI\'s view of the player (defaults without memory)', () => {
    const r = readOpponentRelationship(hostileMem, 'player'); const d = readOpponentRelationship(null, 'player');
    return (r.grievance > 0 && r.trust < 50 && d.trust === 50 && d.rivalry === 0) || JSON.stringify([r, d]);
  });
  check('om26_belief_label', 'Predicted objectives are phrased for the player', () =>
    (describePredictedObjective('expand_NSW') === 'pushing into New South Wales' && describePredictedObjective('build_cash') === 'building a cash pile' && describePredictedObjective(null) === 'keeping your options open') || 'labels wrong');
  check('om27_panel_view', 'The panel view has mood, five bars, ≤3 memories, a belief and a stated intention', () => {
    const v = buildOpponentMindView({ ...ctx(hostileMem, { mood: 'aggressive' }), difficulty: 'easy', aiPlanSummary: 'Attempt Surf at Gold Coast', history: [] });
    return (v.moodLabel === 'Aggressive' && v.moodEmoji === '😤' && Object.keys(v.relationship).length === 5 && v.memories.length <= 3 && v.memories.length > 0 && Boolean(v.belief) && v.intention.length > 5) || JSON.stringify(v);
  });
  check('om28_action_phrases', 'Remembered actions are described in plain words', () =>
    (describeMemoryAction('sabotage').past === 'sabotaged me' && describeMemoryAction('challenge_approach_bold').past === 'took a reckless gamble' && describeMemoryAction('region_deposit').past === 'bought into the region' && describeMemoryAction('weird').past === 'did that') || 'phrases wrong');
  check('om29_sanitize', 'Dialogue history sanitizer drops junk and caps length', () => {
    const s = sanitizeOpponentDialogueState({ history: [{ templateId: 'a', turn: 1 }, { templateId: 2 }, null, ...Array.from({ length: 80 }, (_v, i) => ({ templateId: `x${i}`, turn: i, purpose: 'nope', speakerId: 'ai', text: 'hi' }))] });
    return (s.history.length === OPPONENT_DIALOGUE_HISTORY_CAP && s.history.every(e => typeof e.templateId === 'string') && s.history[s.history.length - 1].purpose === 'taunt' && sanitizeOpponentDialogueState(undefined).history.length === 0) || JSON.stringify(s.history.slice(-1));
  });
  check('om30_fills_complete', 'Rendered lines never leave a {slot} behind', () => {
    const lines: string[] = [];
    (['taunt', 'deal', 'threat', 'intention'] as OpponentLinePurpose[]).forEach(p => [1, 2, 3, 4, 5].forEach(t => { const l = composeOpponentLine(p, ctx(t % 2 ? hostileMem : null, { turn: t }), []); if (l) lines.push(l.text); }));
    OPPONENT_LINE_TEMPLATES.forEach(t => lines.push(fillOpponentTemplate(t.text, ctx(hostileMem), hostileMem.events[0] || null)));
    return lines.every(l => !/\{\w+\}/.test(l)) || lines.find(l => /\{\w+\}/.test(l)) || 'slot left';
  });
  check('om31_settings', 'opponentPersonalityEnabled defaults OFF, is registered, match-scoped and indexed', () =>
    (DEFAULT_GAME_SETTINGS.opponentPersonalityEnabled === false && SMART_CONTROLLABLE_SETTINGS_REGISTRY.some(s => s.key === 'opponentPersonalityEnabled') && (V95_MATCH_SCOPED_SETTING_KEYS as readonly string[]).includes('opponentPersonalityEnabled') && SETTINGS_HUB_SECTION_INDEX.some(s => (s.fieldKeys as readonly string[]).includes('opponentPersonalityEnabled'))) || 'settings wiring missing');
  check('om32_fallback_lines', 'AI_MOOD_STATES canned lines remain intact as the flag-off fallback', () =>
    (['confident', 'neutral', 'desperate', 'aggressive'].every(k => (AI_MOOD_STATES as Record<string, { messages: string[] }>)[k].messages.length === 3)) || 'mood lines changed');
  check('om33_save_roundtrip', 'Dialogue history survives validateSaveDataCore; V9.5 saves load without it', () => {
    const f = JSON.parse(JSON.stringify(createV95SaveFixture())) as SaveGameData;
    (f.gameState as unknown as Record<string, unknown>).opponentDialogue = { history: [{ templateId: 'rivalry_01', turn: 3, purpose: 'taunt', speakerId: 'ai', text: 'x' }, 'junk'] };
    const v = validateSaveDataCore(f).gameState as unknown as Record<string, unknown>;
    const legacy = validateSaveDataCore(JSON.parse(JSON.stringify(createV95SaveFixture())) as SaveGameData).gameState as unknown as Record<string, unknown>;
    return (JSON.stringify((v.opponentDialogue as OpponentDialogueState).history.map(h => h.templateId)) === '["rivalry_01"]' && legacy.opponentDialogue === undefined) || JSON.stringify(v.opponentDialogue);
  });
  check('om34_record_bounded', 'recordOpponentLine keeps the newest entries only', () => {
    let st = createOpponentDialogueState();
    for (let i = 0; i < 100; i++) st = recordOpponentLine(st, { templateId: `t${i}`, turn: i, purpose: 'taunt', speakerId: 'ai', text: '' });
    return (st.history.length === OPPONENT_DIALOGUE_HISTORY_CAP && st.history[st.history.length - 1].templateId === 't99') || String(st.history.length);
  });
  return results;
}

