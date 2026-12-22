// V11.1 rows 1, 2, 3, 4 and 12 (Co-Pilot).
import fs from 'node:fs';
const SRC = fs.readFileSync(process.env.TARGET || '/home/user/Australia-Game-/(V11.1) australia-game-with-ai.tsx', 'utf8');
const cut = (from, to) => SRC.slice(SRC.indexOf(from), SRC.indexOf(to, SRC.indexOf(from)));
const LEDGER_TEXT = cut('export function formatCoPilotActivityLedgerSummary(', 'export interface CoPilotLiveTurnIndicatorProps {');
const CANNED_TAB = cut("          {activeTab === 'advisory' && (", "          {activeTab === 'governance' && (");
const FIXED_NAME = SRC.match(/take (\w+)’s turn/)[1]; // the person's name is not repeated here
const helpers = `// ---- V11.1: one move everywhere (repairs 1, 2 and 12) -----------------------------------------------------------------
// The two Co-Pilot windows listed canned plans ("craft, then sell, 85% confidence") and ran whatever legal move ranked first. They now list the Play card's
// own moves, in the card's order and with the card's cost, reason and button label, and a press takes the card's own path.

export interface V111AdviceMove { id: string; icon: string; title: string; why: string; cost: string; helps: string | null; risk: string | null; buttonLabel: string }

/** The card's recommended move, then its other useful options, then the remaining legal moves in rank order. */
export function v111AdviceMoves(view: { ranked?: ContextualActionCandidate[] } | null | undefined, cohesion: Pick<V9Cohesion, 'recommended' | 'useful'> | null | undefined, limit = 8): V111AdviceMove[] {
  const ranked = view?.ranked || [];
  const byId = (id: string) => ranked.find(c => c.id === id);
  const moves: V111AdviceMove[] = [];
  const rec = cohesion?.recommended || null;
  if (rec) moves.push({ id: rec.candidateId, icon: rec.icon, title: rec.label, why: rec.why, cost: rec.cost, helps: rec.helps, risk: rec.risk, buttonLabel: rec.doLabel || 'Do It' });
  (cohesion?.useful || []).forEach(u => moves.push({ id: u.candidateId, icon: u.icon, title: u.label, why: u.why, cost: u.cost, helps: byId(u.candidateId)?.benefit || null, risk: byId(u.candidateId)?.risk || null, buttonLabel: u.doLabel || 'Do It' }));
  ranked.filter(c => c.legal && c.execution?.kind !== 'end_turn').forEach(c => {
    if (!moves.some(m => m.id === c.id)) moves.push({ id: c.id, icon: c.icon, title: c.label, why: c.reasons[0] || c.description, cost: v9CostOf(c), helps: c.benefit, risk: c.risk, buttonLabel: v99PrimaryButtonLabel(c) });
  });
  return moves.slice(0, limit);
}

/** One listed move: what it is, why, what it costs, and a button that does exactly that. */
export const V111AdviceMoveRow: React.FC<{ move: V111AdviceMove; canAct: boolean; lead?: boolean; onDo: (id: string) => void }> = ({ move, canAct, lead, onDo }) => (
  <div className={\`rounded-xl p-4 space-y-2 border \${lead ? 'bg-gradient-to-r from-slate-800/90 to-sky-950/60 border-sky-500/40' : 'bg-slate-800/80 border-slate-700'}\`} data-testid="v111-advice-move" data-move-id={move.id}>
    {lead && <div className="text-xs font-bold text-sky-300 uppercase tracking-wider">Recommended move</div>}
    <div className="font-bold text-white text-base">{move.icon} {move.title}</div>
    <p className="text-xs text-gray-300">{move.why}</p>
    <p className="text-xs text-gray-400">Cost: {move.cost}{move.helps ? \` · Helps: \${move.helps}\` : ''}{move.risk ? \` · Risk: \${move.risk}\` : ''}</p>
    <button type="button" onClick={() => onDo(move.id)} disabled={!canAct} title={canAct ? undefined : 'Not available: it is not your turn (or the Co-Pilot is in control)'} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-colors shadow">{move.buttonLabel}</button>
  </div>
);

/** A free move that brings money in for certain: a sale, never borrowing and never a wager. */
export function v111EarnsForFree(a: ContextualActionCandidate): boolean {
  if (!a.legal || a.execution?.kind !== 'copilot_candidate' || Number(a.apCost) !== 0) return false;
  const c = a.execution.candidate as { expectedStateDelta?: { cashDelta?: number }; parameters?: Record<string, unknown> };
  return Number(c.expectedStateDelta?.cashDelta || 0) > 0 && !/loan|credit|borrow/.test(a.actionType) && !v99IsRolledAction(a.actionType, c.parameters);
}

/** With no action left, free money comes before "End Turn" (it had 1,000 points, so the advice ended the day with the goods unsold). */
export function v111FreeMoneyBeforeEndTurn(actionable: ContextualActionCandidate[]): void {
  const end = actionable.find(a => a.id === 'end_turn');
  if (!end) return;
  const free = actionable.filter(a => v111EarnsForFree(a) && a.relevance <= end.relevance).sort((a, b) => a.relevance - b.relevance || (a.id < b.id ? 1 : -1));
  free.forEach((a, i) => {
    const to = end.relevance + (i + 1) / (free.length + 1); // between "End Turn" and the Tourist's free retry, in their own order
    a.scoreBreakdown = [...(a.scoreBreakdown || []), { factor: 'Free money before the day ends', points: to - a.relevance }];
    a.relevance = to;
  });
}

// ---- V11.1: a borrowed turn is given back (repair 4) --------------------------------------------------------------------
// "Let Co-Pilot take this turn" switched the match to Rescue mode and left it there. The mode the player had is kept with the session and comes back when
// the session ends, however it ends; a save made meanwhile holds the player's own mode.

export interface V111ControlModeBefore {
  coPilot: { coPilotEnabled: boolean; authorityMode: CoPilotSettings['authorityMode']; automaticRescueEnabled: boolean };
  profile: GameSettingsState['smartSettingsProfile'];
  /** What the start switched to: a part that no longer reads like this was changed meanwhile, and that change stays. */
  borrowed: { authority: CoPilotSettings['authorityMode']; profileMode: unknown };
}

export function v111ControlModeBefore(settings: GameSettingsState, borrowed: GameSettingsState): V111ControlModeBefore | null {
  const before = settings.coPilotSettings || createDefaultCoPilotSettings(), after = borrowed.coPilotSettings || createDefaultCoPilotSettings();
  if (before.coPilotEnabled && before.authorityMode === after.authorityMode) return null; // already in this mode: nothing to give back
  return { coPilot: { coPilotEnabled: before.coPilotEnabled, authorityMode: before.authorityMode, automaticRescueEnabled: before.automaticRescueEnabled }, profile: settings.smartSettingsProfile, borrowed: { authority: after.authorityMode, profileMode: borrowed.smartSettingsProfile?.coPilotMode } };
}

export function v111GiveModeBack(settings: GameSettingsState, before: V111ControlModeBefore | null | undefined): GameSettingsState {
  if (!before) return settings;
  const authority = settings.coPilotSettings?.authorityMode === before.borrowed.authority, profile = settings.smartSettingsProfile?.coPilotMode === before.borrowed.profileMode;
  if (!authority && !profile) return settings;
  return { ...settings, ...(authority ? { coPilotSettings: { ...settings.coPilotSettings, ...before.coPilot } } : {}), ...(profile ? { smartSettingsProfile: before.profile } : {}) };
}

/** True while the session still has the player's turn (a paused one is waiting to go on). */
export function v111SessionHoldsTurn(session: CoPilotTakeoverSession | null | undefined): boolean {
  return Boolean(session && !['completed', 'terminated', 'interrupted', 'failed', 'disabled'].includes(session.status));
}

// <<V111-HELPERS>>`;

export const edits = [
  { name: 'helpers', find: '// <<V111-HELPERS>>', put: helpers },

  // ---- rows 1 and 2: window "Ask Co-Pilot"
  { name: 'ask window props', find: `  onInterruptTakeover?: () => void;
  onAcceptRecommendation?: (rec: CoPilotRecommendation) => void;
  isPlayerTurn?: boolean;
  /** V10.1 (SECTION 20BG): the match's actions per day,`, put: `  onInterruptTakeover?: () => void;
  /** V11.1: the Play card's own moves, and its own way of doing one. */
  moves?: V111AdviceMove[];
  onDoMove?: (id: string) => void;
  isPlayerTurn?: boolean;
  /** V10.1 (SECTION 20BG): the match's actions per day,` },
  { name: 'ask window args', find: `  onInterruptTakeover,
  onAcceptRecommendation,
  isPlayerTurn = true,`, put: `  onInterruptTakeover,
  moves = [],
  onDoMove,
  isPlayerTurn = true,` },
  { name: 'ask window tabs', find: `React.useState<'overview' | 'advisory' | 'governance' | 'takeover'>('overview')`, put: `React.useState<'overview' | 'governance' | 'takeover'>('overview')` },
  { name: 'ask window no canned ranking', find: `  const primaryProblem = problems.length > 0 ? problems[0] : null;
  const intent = typeof evaluateCoPilotIntentContext === 'function' ? evaluateCoPilotIntentContext(gameState, problems) : null;
  const recommendations = (typeof generateCoPilotRecommendations === 'function' && humanCondition)
    ? generateCoPilotRecommendations(gameState, humanCondition, problems, intent)
    : [];
  const topRec = recommendations.length > 0 ? recommendations[0] : null;
`, put: `  const primaryProblem = problems.length > 0 ? problems[0] : null;
` },
  { name: 'ask window title', find: `<h2 className="text-xl font-bold text-white">Co-Pilot Strategic Advisory & Governance</h2>`, put: `<h2 className="text-xl font-bold text-white">Co-Pilot</h2>` },
  { name: 'ask window subtitle', find: `<p className="text-xs text-gray-400 mt-0.5">Real-time situational intelligence, autonomous safeguards, and tactical execution.</p>`, put: `<p className="text-xs text-gray-400 mt-0.5">How you stand, the moves it recommends, and what it may do for you.</p>` },
  { name: 'ask window tab list', find: `            { id: 'advisory', label: '💡 Tactical Consult' },
`, put: `` },
  { name: 'ask window top move', find: `              {topRec && (
                <div className="bg-gradient-to-r from-slate-800/90 to-sky-950/60 border border-sky-500/40 rounded-xl p-4 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-sky-300 uppercase tracking-wider flex items-center gap-1">
                      <span>⚡</span> Top Immediate Recommendation
                    </span>
                    <span className="text-xs font-bold text-emerald-400">
                      {Math.round(topRec.confidenceScore)}% Confidence
                    </span>
                  </div>
                  <div className="font-bold text-white text-base">{topRec.title}</div>
                  <p className="text-xs text-gray-300">{topRec.reasoningSummary}</p>
                  {onAcceptRecommendation && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          onAcceptRecommendation(topRec);
                          onClose();
                        }}
                        disabled={!isPlayerTurn}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-colors shadow"
                      >
                        ⚡ Apply This Move
                      </button>
                    </div>
                  )}
                </div>
              )}
`, put: `              {onDoMove && moves.slice(0, 1).map(m => <V111AdviceMoveRow key={m.id} move={m} lead canAct={isPlayerTurn} onDo={onDoMove} />)}
              {!moves.length && <p className="text-xs text-gray-400">There is no legal move to recommend right now.</p>}
` },

  { name: 'ask window canned advice', find: CANNED_TAB, put: `` },

  // ---- rows 1 and 2: window "View Recommendations"
  { name: 'list window props', find: `  recommendations: CoPilotRecommendation[];
  onExecuteRecommendation: (rec: CoPilotRecommendation) => void;
  isPlayerTurn: boolean;
  gameState?: GameState;
}
`, put: `  /** V11.1: the Play card's own moves, and its own way of doing one. */
  moves: V111AdviceMove[];
  onDoMove: (id: string) => void;
  isPlayerTurn: boolean;
}
` },
  { name: 'list window doc', find: ` * CoPilotRecommendationsModal renders a filterable list of strategic recommendations.`, put: ` * CoPilotRecommendationsModal lists the moves the Play card ranks, each with the card's own button.` },
  { name: 'list window args', find: `  recommendations,
  onExecuteRecommendation,
  isPlayerTurn,
  gameState
}) => {
  const [selectedFilter, setSelectedFilter] = React.useState<string>('all');

  if (!isOpen) return null;

  const filteredRecs = (recommendations || []).filter((rec) => {
    if (selectedFilter === 'all') return true;
    return rec.category === selectedFilter || rec.type === selectedFilter;
  });
`, put: `  moves,
  onDoMove,
  isPlayerTurn
}) => {
  if (!isOpen) return null;
` },
  { name: 'list window title', find: `<h2 className="text-xl font-bold text-white">Co-Pilot Strategic Recommendations</h2>
              <p className="text-xs text-gray-400 mt-0.5">Ranked tactical recommendations evaluated from live economic and security state.</p>`, put: `<h2 className="text-xl font-bold text-white">Co-Pilot recommendations</h2>
              <p className="text-xs text-gray-400 mt-0.5">The moves on your Play card, best first. Each button does exactly what its card says.</p>` },
  { name: 'list window filters', find: `        {/* Filter Categories */}
        <div className="flex flex-wrap gap-2 pt-3 pb-2 border-b border-gray-800 text-xs">
          {['all', 'economy', 'expansion', 'defense', 'emergency', 'infrastructure'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedFilter(cat)}
              className={\`px-3 py-1 rounded-lg capitalize transition-colors \${
                selectedFilter === cat
                  ? 'bg-indigo-600 text-white font-bold shadow'
                  : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
              }\`}
            >
              {cat}
            </button>
          ))}
        </div>

`, put: `` },
  { name: 'list window rows', find: `          {filteredRecs.length === 0 ? (
            <div className="p-8 text-center bg-slate-800/40 rounded-xl border border-slate-700">
              <div className="text-2xl mb-1">✨</div>
              <div className="font-bold text-sm text-gray-300">No active recommendations in this category</div>
              <div className="text-xs text-gray-500 mt-1">Current operational strategy is balanced. Check back next turn.</div>
            </div>
          ) : (
            filteredRecs.map((rec, idx) => (
              <div
                key={rec.id || idx}
                className="bg-slate-800/80 border border-slate-700 hover:border-indigo-500/60 rounded-xl p-4 space-y-2.5 transition-all shadow"
              >
                <div className="flex justify-between items-start">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-2 py-0.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 rounded uppercase">
                        {rec.category || rec.type || 'Tactical'}
                      </span>
                      <h3 className="text-base font-bold text-white">{rec.title}</h3>
                    </div>
                    <p className="text-xs text-gray-300">{rec.reasoningSummary}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-emerald-400 block">
                      {Math.round(rec.confidenceScore || 80)}% Confidence
                    </span>
                  </div>
                </div>

                {rec.multiTurnPlanSequence && rec.multiTurnPlanSequence.length > 0 && (
                  <div className="p-2.5 bg-slate-900/60 rounded-lg border border-slate-800 text-xs space-y-1">
                    <span className="text-gray-400 font-semibold block">Planned Actions Sequence:</span>
                    {rec.multiTurnPlanSequence.map((act, actIdx) => (
                      <div key={actIdx} className="flex justify-between text-gray-300 pl-2 border-l-2 border-indigo-500/40">
                        <span>{actIdx + 1}. {act.actionType}</span>
                        {act.costEstimate ? <span className="text-amber-300">\${act.costEstimate}</span> : null}
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-1 flex justify-end items-center">
                  <button
                    type="button"
                    onClick={() => onExecuteRecommendation(rec)}
                    disabled={!isPlayerTurn}
                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-colors shadow flex items-center gap-1"
                  >
                    <span>⚡</span> Execute Move
                  </button>
                </div>
              </div>
            ))
          )}
`, put: `          {moves.length === 0
            ? <div className="p-8 text-center bg-slate-800/40 rounded-xl border border-slate-700 text-sm text-gray-300">There is no legal move to recommend right now.</div>
            : moves.map((m, i) => <V111AdviceMoveRow key={m.id} move={m} lead={i === 0} canAct={isPlayerTurn} onDo={onDoMove} />)}
` },

  // ---- row 2: the old recommendation text no longer touches the rival's dice
  { name: 'recommendation ids without dice', find: `  // Helper for deterministic PRNG integers using state
  const getDeterministicSeed = (salt: number) => {
    const rawRng = drawGameRandom(state, 'AI', 'deterministic');
    return Math.floor(rawRng * 9000) + 1000 + salt;
  };
`, put: `  // V11.1: these numbers only make ids. They used to be drawn from the rival's dice, so reading a recommendation changed the rival's next move.
  const getDeterministicSeed = (salt: number) => 1000 + salt;
` },
  { name: 'recommendation ties without dice', find: `  // Deterministic sorting & tie-breaking using drawGameRandom
  recommendations.sort((a, b) => {
    if (b.priorityWeight !== a.priorityWeight) {
      return b.priorityWeight - a.priorityWeight;
    }
    const tieRoll = drawGameRandom(state, 'AI', 'deterministic');
    return tieRoll > 0.5 ? 1 : -1;
  });
`, put: `  recommendations.sort((a, b) => b.priorityWeight - a.priorityWeight); // V11.1: equal weights keep the order they were found in (no dice)
` },
  { name: 'recommendation doc', find: ` * Integrates candidate decision ranking, recovery safety checks, and deterministic tie-breaking.
 * Uses drawGameRandom(state, 'AI', 'deterministic') for all RNG / tie-breaking (zero direct Math.random()).
 */
export function generateCoPilotRecommendations(`, put: ` * Integrates candidate decision ranking, recovery safety checks, and deterministic tie-breaking. Draws no dice.
 */
export function generateCoPilotRecommendations(` },

  // ---- rows 1 and 2: the mounted windows
  { name: 'mount ask window', find: `        onAcceptRecommendation={(rec) => {
          // "Apply This Move" was close-only.
          updateUiState({ showCoPilotModal: false });
          setCoPilotManualOverride(false);
          executeCoPilotRecommendationAsHuman(rec);
        }}
        isPlayerTurn={isHumanPlayerTurn(gameState)}
      />
`, put: `        moves={uiState.showCoPilotModal ? v111AdviceMoves(v9ActionSetView, v9Cohesion) : []}
        onDoMove={id => { updateUiState({ showCoPilotModal: false }); v111DoMove(id); }}
        isPlayerTurn={v111CanAct}
      />
` },
  { name: 'mount list window', find: `        recommendations={(() => {
          if (!uiState.showCoPilotRecommendationsModal) return [];
          try {
            const cond = evaluateHumanStrategicCondition(coPilotViewState, 'player');
            const probs = detectCoPilotProblems(coPilotViewState, cond);
            const intCtx = evaluateCoPilotIntentContext(coPilotViewState, probs);
            return generateCoPilotRecommendations(coPilotViewState, cond, probs, intCtx);
          } catch (err) {
            console.error('[CoPilotRecommendationsModal] generate failed', err);
            return [];
          }
        })()}
        onExecuteRecommendation={(rec) => {
          // Was close-only: the "Execute Move" button did nothing.
          updateUiState({ showCoPilotRecommendationsModal: false });
          setCoPilotManualOverride(false);
          executeCoPilotRecommendationAsHuman(rec);
        }}
        isPlayerTurn={isHumanPlayerTurn(gameState)}
        gameState={gameState}
      />
`, put: `        moves={uiState.showCoPilotRecommendationsModal ? v111AdviceMoves(v9ActionSetView, v9Cohesion) : []}
        onDoMove={id => { updateUiState({ showCoPilotRecommendationsModal: false }); v111DoMove(id); }}
        isPlayerTurn={v111CanAct}
      />
` },
  { name: 'card path shared', find: `      onDo: id => v94Once(\`do_\${id}\`, () => {
        const cand = (v9ActionSetView?.ranked || []).find(x => x.id === id);
        if (!cand) return;
        const buttons = buildContextualCandidateButtons(cand, playerControlState, { includeWhy: false });
        const primary = buttons.find(b => b.kind === 'do' || b.kind === 'end_turn') || buttons.find(b => b.kind === 'open');
        if (primary) handleV9Button(primary);
      }),
`, put: `      onDo: v111DoMove,
` },
  { name: 'card path at component level', find: `  const handleV9ControlStart = useCallback(() => {
`, put: `  // V11.1: how the Play card carries out a move. The Co-Pilot panel and both Co-Pilot windows use the same function, so they always do what their card says.
  const v111CanAct = playerControlState.isHumanTurn && !playerControlState.copilotHoldsControl && playerControlState.owner !== 'ai_only';
  const v111DoMove = (id: string) => v94Once(\`do_\${id}\`, () => {
    const cand = (v9ActionSetView?.ranked || []).find(x => x.id === id);
    if (!cand) return;
    const buttons = buildContextualCandidateButtons(cand, playerControlState, { includeWhy: false });
    const primary = buttons.find(b => b.kind === 'do' || b.kind === 'end_turn') || buttons.find(b => b.kind === 'open');
    if (primary) handleV9Button(primary);
  });

  const handleV9ControlStart = useCallback(() => {
` },

  // ---- row 12
  { name: 'free money before End Turn', find: `  v99FreeMovesBeforeEndTurn(actionable); // V9.9 (SECTION 20AR, W4A — f3-01): the free retry leads; End Turn is "the only move" only when it is
`, put: `  v99FreeMovesBeforeEndTurn(actionable); // V9.9 (SECTION 20AR, W4A — f3-01): the free retry leads; End Turn is "the only move" only when it is
  v111FreeMoneyBeforeEndTurn(actionable); // V11.1: goods are sold before the day ends
` },

  // ---- rows 1 and 2: nothing is substituted any more
  { name: 'executor comment', find: `  // "Accept Top Move" (compact panel) and "Execute Move" (recommendations modal). A recommendation's
  // plan step is abstract ('craft', 'invest', 'sell' with no item…); handing it straight to the executor
  // with the bare reducer state failed in 1v1 modes with COPILOT_AUTHORITY_DENIED (no player / no
  // Co-Pilot settings on that state) and, when it did pass, the engine no-op'd the abstract step. This
  // resolves it to the best *legal* concrete candidate — the generator/validator the autonomous pump
  // uses — preferring candidates that implement the recommended step, and executes it as a
  // human-authorised action regardless of the advisory authority mode.
  const executeCoPilotRecommendationAsHuman = useCallback((recommendation: any, v99Opts?: { exact?: boolean }) => {`, put: `  // Carries out a card's own move as the player's action, or nothing. V11.1: the second way in, which replaced a canned plan ("craft, then sell") with the
  // best-ranked legal move, went with the windows that used it.
  const executeCoPilotRecommendationAsHuman = useCallback((recommendation: any) => {` },
  { name: 'executor no alignment', find: `    const aligned = alignCoPilotRecommendationToLegalCandidate(
      recommendation,
      legal,
      player?.id || 'player',
      gameState.turnCounter || gameState.day || 1
    );
    const candidateStep = aligned?.multiTurnPlanSequence?.[0];
    // V9.9 (SECTION 20AR): a card's own "Do It" (exact) carries out THAT action or nothing — never a substitute. The
    // advisory "Accept Top Move" keeps resolving its abstract step to the best legal concrete candidate.
    const v99Wanted = v99DoItSignature(firstAction);
    const candidate = v99Opts?.exact
      ? legal.find(c => v99DoItSignature(c) === v99Wanted)
      : (legal.find((c: any) => c.actionType === candidateStep?.actionType && (c.targetId || '') === (candidateStep?.targetId || '')) || legal[0]);
    if (!candidate) {
      addNotification(v99Opts?.exact ? \`\${recommendation.title || 'That move'} is not available right now. Nothing was spent.\` : 'Co-Pilot found no legal action to take right now.', 'warning');`, put: `    // V9.9 (SECTION 20AR): a card's own "Do It" carries out THAT action or nothing — never a substitute.
    const v99Wanted = v99DoItSignature(firstAction);
    const candidate = legal.find(c => v99DoItSignature(c) === v99Wanted);
    if (!candidate) {
      addNotification(\`\${recommendation.title || 'That move'} is not available right now. Nothing was spent.\`, 'warning');` },
  { name: 'executor call', find: `    executeCoPilotRecommendationAsHuman(rec, { exact: true }); // V9.9 (SECTION 20AR): the card's own action, or nothing`, put: `    executeCoPilotRecommendationAsHuman(rec); // V9.9 (SECTION 20AR): the card's own action, or nothing` },
  { name: 'remove step map', find: `/** Map advisory plan-step names onto executable candidate actionTypes. */
export const COPILOT_RECOMMENDED_STEP_TO_CANDIDATE_TYPES: Record<string, string[]> = {
  take_loan: ['take_loan', 'emergency_loan'],
  repay_loan: ['repay_loan'],
  sell: ['sell'],
  buy_market: ['buy_market'],
  craft: ['craft'],
  travel: ['travel'],
  fulfill_contract: ['fulfill_regional_contract', 'accept_regional_contract'],
  mitigate_crisis: ['emergency_rescue'],
  resupply_expedition: ['start_expedition'],
  invest: ['invest_infrastructure_project', 'start_infrastructure_project'],
  build_infrastructure: ['start_infrastructure_project', 'invest_infrastructure_project']
};

`, put: `` },
  { name: 'remove substitution', find: `/**
 * Advisory recs use canned steps (e.g. 'craft') that are often illegal. Rewrite the rec
 * onto a legal candidate so the HUD / Accept Top Move / Assistant modal match what will execute.
 */
export function alignCoPilotRecommendationToLegalCandidate(
  recommendation: CoPilotRecommendation | null | undefined,
  legalCandidates: CoPilotActionCandidate[],
  actorId: string = 'player',
  currentTurn: number = 1
): CoPilotRecommendation | null {
  if (!legalCandidates.length) return recommendation || null;
  const stepType = String(recommendation?.multiTurnPlanSequence?.[0]?.actionType || '');
  const preferred = COPILOT_RECOMMENDED_STEP_TO_CANDIDATE_TYPES[stepType] || (stepType ? [stepType] : []);
  const matched = legalCandidates.find(c => preferred.includes(c.actionType));
  const candidate = matched || legalCandidates[0];
  const converted = convertCandidateToRecommendation(candidate, actorId, currentTurn);
  if (!recommendation) return converted;
  if (matched) {
    return {
      ...recommendation,
      title: candidate.title,
      description: candidate.description,
      reasoningSummary: candidate.expectedOutcome || recommendation.reasoningSummary,
      multiTurnPlanSequence: converted.multiTurnPlanSequence,
      apCost: candidate.apCost
    };
  }
  return {
    ...converted,
    id: recommendation.id,
    teachingExplanation: \`\${recommendation.title} is not legal this turn. Doing "\${candidate.title}" instead.\`
  };
}

`, put: `` },

  // ---- row 3: the Co-Pilot's own messages are shown, and say what happened
  { name: 'type union', find: `  | 'challenge_result' | 'level_up' | 'system';

type NotificationClearShortcut`, put: `  | 'challenge_result' | 'level_up' | 'system'
  | 'copilot'; // V11.1: the Co-Pilot's own moves (they were sent with this type, which no list had, so every one was filtered out)

type NotificationClearShortcut` },
  { name: 'type list', find: `  'challenge_result', 'level_up', 'system'
];

const NOTIFICATION_GROUPS: Record<string, NotificationType[]> = {
  ai_actions: ['ai_travel', 'ai_sabotage', 'ai_trade', 'ai_challenge'],`, put: `  'challenge_result', 'level_up', 'system', 'copilot'
];

const NOTIFICATION_GROUPS: Record<string, NotificationType[]> = {
  ai_actions: ['ai_travel', 'ai_sabotage', 'ai_trade', 'ai_challenge', 'copilot'],` },
  { name: 'type dismiss default', find: `    challenge_result: 8,
    level_up: 10,
    system: 10
  },
  typeFilters: {`, put: `    challenge_result: 8,
    level_up: 10,
    system: 10,
    copilot: 5
  },
  typeFilters: {` },
  { name: 'type filter default', find: `    challenge_result: true,
    level_up: true,
    system: true
  },
  opacity: 100,`, put: `    challenge_result: true,
    level_up: true,
    system: true,
    copilot: true
  },
  opacity: 100,` },
  { name: 'toast filter', find: `    let filtered = filterToastLane(notifications).filter(n => settings.typeFilters[n.notificationType || 'system']);`, put: `    let filtered = filterToastLane(notifications).filter(n => settings.typeFilters[n.notificationType || 'system'] !== false); // V11.1: only what the player switched off is hidden` },
  { name: 'history filter', find: `	      .filter(n => gameSettings.notificationSettings?.typeFilters?.[n.notificationType || 'system'])`, put: `	      .filter(n => gameSettings.notificationSettings?.typeFilters?.[n.notificationType || 'system'] !== false)` },
  { name: 'settings tick', find: `	                        const checked = groupTypes.every(typeKey => gameSettings.notificationSettings?.typeFilters?.[typeKey]);`, put: `	                        const checked = groupTypes.every(typeKey => gameSettings.notificationSettings?.typeFilters?.[typeKey] !== false);` },
  { name: 'message text: numbers', find: `): { message: string; type: 'success' | 'info' | 'warning' | 'error' } {
  switch (actionType) {
    case 'travel':
    case 'move':
    case 'movement': {
      const origin = parameters?.origin || parameters?.from || actorBefore?.currentRegion || actorBefore?.location || 'NSW';
      const dest = parameters?.destinationRegion || parameters?.targetRegion || parameters?.region || actorAfter?.currentRegion || 'VIC';
      const cost = Math.abs(verifiedDeltas?.cashDelta !== undefined ? verifiedDeltas.cashDelta : (parameters?.cost || 0));
      return {
        message: \`🤖 Co-Pilot: You traveled from \${origin} to \${dest} for $\${cost.toLocaleString('en-AU')}.\`,
        type: 'success'
      };
    }`, put: `): { message: string; type: 'success' | 'info' | 'warning' | 'error' } {
  // V11.1: every amount is the measured change in the player's cash; when it is not known the message gives no amount (it used to invent one).
  const change = typeof verifiedDeltas?.cashDelta === 'number' && Number.isFinite(verifiedDeltas.cashDelta) ? Math.round(verifiedDeltas.cashDelta) : null;
  const dollars = (n: number) => \`$\${Math.abs(n).toLocaleString('en-AU')}\`;
  const paid = change !== null && change < 0 ? \` for \${dollars(change)}\` : '';
  const got = change !== null && change > 0 ? \` for \${dollars(change)}\` : '';
  switch (actionType) {
    case 'travel':
    case 'move':
    case 'movement': {
      const origin = parameters?.origin || parameters?.from || actorBefore?.currentRegion || actorBefore?.location;
      const dest = actorAfter?.currentRegion || parameters?.destinationRegion || parameters?.targetRegion || parameters?.region;
      return {
        message: \`🤖 Co-Pilot: You travelled\${origin ? \` from \${origin}\` : ''}\${dest ? \` to \${dest}\` : ''}\${paid}.\`,
        type: 'success'
      };
    }` },
  { name: 'message text: sale', find: `      const amount = parameters?.quantity || parameters?.amount || 1;
      const resource = parameters?.resource || parameters?.item || 'Gold';
      const earned = verifiedDeltas?.cashDelta !== undefined ? Math.max(0, verifiedDeltas.cashDelta) : (parameters?.totalPrice || parameters?.price || 0);
      return {
        message: \`🤖 Co-Pilot: You sold \${amount} \${resource} for $\${earned.toLocaleString('en-AU')}.\`,
        type: 'success'
      };
    }`, put: `      const resource = parameters?.resource || parameters?.item || 'goods';
      const count = (actor: any): number | null => Array.isArray(actor?.inventory) ? actor.inventory.filter((x: unknown) => x === resource).length : null;
      const before = count(actorBefore), after = count(actorAfter);
      const units = before !== null && after !== null && before > after ? \`\${before - after} \` : '';
      return {
        message: \`🤖 Co-Pilot: You sold \${units}\${resource}\${got}.\`,
        type: 'success'
      };
    }` },
  { name: 'message text: equipment', find: `      const itemName = parameters?.itemName || parameters?.name || parameters?.itemId || parameters?.item || 'Equipment';
      const cost = Math.abs(verifiedDeltas?.cashDelta !== undefined ? verifiedDeltas.cashDelta : (parameters?.cost || parameters?.price || 1600));
      return {
        message: \`🤖 Co-Pilot: You purchased \${itemName} for $\${cost.toLocaleString('en-AU')}.\`,
        type: 'success'
      };
    }
    case 'challenge': {
      const reward = verifiedDeltas?.cashDelta !== undefined ? Math.max(0, verifiedDeltas.cashDelta) : (parameters?.reward || parameters?.amount || 850);
      return {
        message: \`🤖 Co-Pilot: Your challenge succeeded and earned $\${reward.toLocaleString('en-AU')}.\`,
        type: 'success'
      };
    }`, put: `      const itemName = parameters?.itemName || parameters?.name || parameters?.itemId || parameters?.item || 'equipment';
      return {
        message: \`🤖 Co-Pilot: You purchased \${itemName}\${paid}.\`,
        type: 'success'
      };
    }
    case 'challenge': {
      // V11.1: a lost challenge is reported as lost (every result used to read "succeeded and earned").
      const name = parameters?.challengeName || 'the challenge';
      if (change === null || change === 0) return { message: \`🤖 Co-Pilot: You took \${name}.\`, type: 'info' };
      return change > 0
        ? { message: \`🤖 Co-Pilot: You won \${name}: +\${dollars(change)}.\`, type: 'success' }
        : { message: \`🤖 Co-Pilot: You lost \${name}: -\${dollars(change)}.\`, type: 'warning' };
    }` },
  { name: 'message text: loans', find: `      const amount = verifiedDeltas?.cashDelta !== undefined ? Math.max(0, verifiedDeltas.cashDelta) : (parameters?.principal || parameters?.amount || 1000);
      return {
        message: \`🤖 Co-Pilot: Your loan request added $\${amount.toLocaleString('en-AU')} cash.\`,
        type: 'success'
      };
    }
    case 'repay_loan':
    case 'repay_advanced_loan':
    case 'repay_debt': {
      const amount = Math.abs(verifiedDeltas?.debtDelta !== undefined ? verifiedDeltas.debtDelta : (parameters?.amount || 500));
      return {
        message: \`🤖 Co-Pilot: You repaid $\${amount.toLocaleString('en-AU')} of loan principal.\`,
        type: 'success'
      };
    }`, put: `      return {
        message: change !== null && change > 0 ? \`🤖 Co-Pilot: You borrowed \${dollars(change)}.\` : '🤖 Co-Pilot: You took a loan.',
        type: 'success'
      };
    }
    case 'repay_loan':
    case 'repay_emergency_loan':
    case 'repay_advanced_loan':
    case 'repay_debt': {
      return {
        message: change !== null && change < 0 ? \`🤖 Co-Pilot: You repaid \${dollars(change)} of your loan.\` : '🤖 Co-Pilot: You repaid a loan.',
        type: 'success'
      };
    }` },
  { name: 'message text: anything else', find: `        message: \`🤖 Co-Pilot: You executed \${formattedName}.\`,
        type: 'info'`, put: `        message: \`🤖 Co-Pilot: You did: \${formattedName}\${change ? \` (\${change > 0 ? '+' : '-'}\${dollars(change)})\` : ''}.\`,
        type: 'info'` },
  { name: 'message text: wages', find: `    case 'end_turn':
      return {
        message: '🤖 Co-Pilot ended your turn.',`, put: `    case 'work':
      return { message: \`🤖 Co-Pilot: You worked for wages\${change ? \`: \${change > 0 ? '+' : '-'}\${dollars(change)}\` : ''}.\`, type: 'success' };
    case 'end_turn':
      return {
        message: '🤖 Co-Pilot ended your turn.',` },
  { name: 'unused ledger text', find: LEDGER_TEXT, put: `` },

  // ---- row 4: a borrowed turn is given back
  { name: 'session field', find: `  /** Latched when the human explicitly stopped Co-Pilot (distinct from waiting_for_other_players) */
  manualStopLatched?: boolean;
`, put: `  /** Latched when the human explicitly stopped Co-Pilot (distinct from waiting_for_other_players) */
  manualStopLatched?: boolean;

  /** V11.1: the control mode the player had before "Let Co-Pilot take this turn"; it comes back when the session ends. */
  v111ModeBefore?: V111ControlModeBefore;
` },
  { name: 'start keeps the mode', find: `        patchedSettings = applyHighRiskCoPilotSettingsPatch(gameSettings, plan);
        setGameSettings(patchedSettings);
        setCoPilotStartPhase('settings_applied');`, put: `        patchedSettings = applyHighRiskCoPilotSettingsPatch(gameSettings, plan);
        setGameSettings(patchedSettings);
        if (plan.planId === 'v9_start_rescue') modeBefore = v111ControlModeBefore(gameSettings, patchedSettings); // V11.1: one turn only, so the mode comes back afterwards
        setCoPilotStartPhase('settings_applied');` },
  { name: 'start declares the mode', find: `      let patchedSettings = gameSettings;
      try {
        patchedSettings = applyHighRiskCoPilotSettingsPatch(gameSettings, plan);`, put: `      let patchedSettings = gameSettings;
      let modeBefore: V111ControlModeBefore | null = null;
      try {
        patchedSettings = applyHighRiskCoPilotSettingsPatch(gameSettings, plan);` },
  { name: 'start stores the mode', find: `            setTakeoverSession(newSession);
            setCoPilotArmedPendingStart(false);
            setCoPilotExplicitStartRequested(true);
            setCoPilotStartPhase('session_set');
          }
        } catch (err) {
          console.error('[Start Co-Pilot] takeover start failed', err);
        }`, put: `            setTakeoverSession(modeBefore ? { ...newSession, v111ModeBefore: modeBefore } : newSession);
            setCoPilotArmedPendingStart(false);
            setCoPilotExplicitStartRequested(true);
            setCoPilotStartPhase('session_set');
          } else {
            setGameSettings(prev => v111GiveModeBack(prev, modeBefore));
          }
        } catch (err) {
          console.error('[Start Co-Pilot] takeover start failed', err);
          setGameSettings(prev => v111GiveModeBack(prev, modeBefore));
        }` },
  { name: 'give the mode back', find: `  const takeoverSessionLiveRef = useRef(false);
  takeoverSessionLiveRef.current = Boolean(takeoverSession && !isCoPilotManuallyStopped(takeoverSession));
`, put: `  const takeoverSessionLiveRef = useRef(false);
  takeoverSessionLiveRef.current = Boolean(takeoverSession && !isCoPilotManuallyStopped(takeoverSession));
  // V11.1: when a borrowed turn is over (played out, taken back, failed, or the match was left), the control mode the player had comes back.
  const v111ModeBeforeRef = useRef<V111ControlModeBefore | null>(null);
  useEffect(() => {
    if (v111SessionHoldsTurn(takeoverSession)) { v111ModeBeforeRef.current = takeoverSession?.v111ModeBefore || null; return; }
    const before = v111ModeBeforeRef.current;
    v111ModeBeforeRef.current = null;
    if (before) setGameSettings(prev => v111GiveModeBack(prev, before));
  }, [takeoverSession]);
` },
  { name: 'save holds the own mode: session', find: `    const safeTakeoverSession = takeoverSession && (takeoverSession.status === 'active'`, put: `    const v111Borrowed = v111SessionHoldsTurn(takeoverSession) ? takeoverSession?.v111ModeBefore : undefined; // V11.1: a save made during a borrowed turn holds the player's own mode, and the turn is theirs when it is loaded
    const safeTakeoverSession = v111Borrowed ? null : takeoverSession && (takeoverSession.status === 'active'` },
  { name: 'save holds the own mode: settings', find: `      gameState: persistedGameState,
      gameSettings,
      scenarioConfig: (() => {`, put: `      gameState: persistedGameState,
      gameSettings: v111GiveModeBack(gameSettings, v111Borrowed),
      scenarioConfig: (() => {` },

  // ---- the waiting texts named one fixed person
  { name: 'fixed name in the armed text', find: `<p className="text-xs text-slate-300 mt-1">Settings saved. Press Start Co-Pilot when you want it to take ${FIXED_NAME}’s turn.</p>`, put: `<p className="text-xs text-slate-300 mt-1">Settings saved. Press Start Co-Pilot when you want it to take your turn.</p>` },
  { name: 'fixed name in the waiting shell', find: `\${name} is taking their turn. ${FIXED_NAME}’s turn will resume automatically. Do not refresh.</p></div>\`;`, put: `\${name} is taking their turn. Yours starts by itself afterwards.</p></div>\`;` },
  // ---- self-tests: the one changed default
  { name: 'defaults fingerprint', find: `export function v113Fingerprint(text: string): string {
  let h = 0x811c9dc5;`, put: `/** V11.1: the Co-Pilot's moves are a message type of their own. Its two entries in the message settings (shown, gone after 5 s) are the only change to V10.1's defaults. */
const V111_NEW_DEFAULTS = /,"copilot":(?:5|true)/g;
export function v113Fingerprint(text: string): string {
  text = text.replace(V111_NEW_DEFAULTS, '');
  let h = 0x811c9dc5;` },
  { name: 'fixed name in the waiting panel', find: `              {actorName} is taking their turn. ${FIXED_NAME}’s turn will resume automatically. Do not refresh.`, put: `              {actorName} is taking their turn. Yours starts by itself afterwards.` },
];
