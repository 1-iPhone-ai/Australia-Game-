// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.

/** Mission sources in explicit priority order (first available wins). */
export const TEAM_MISSION_SOURCE_ORDER: TeamMissionSource[] = ['player_command', 'player_plan', 'scenario', 'win_condition', 'strategic_command', 'team_brain'];


export interface TeamExplanationEdge { from: string; to: string; relation: 'decomposes_into' | 'realised_by' | 'assigned_to' | 'funded_by' | 'blocked_by' }


export function buildTeamExplanationGraph(contract: TeamStrategyContract, resources: TeamResourcePlan): TeamExplanationEdge[] {
  const edges: TeamExplanationEdge[] = [];
  contract.objectives.forEach(o => edges.push({ from: `mission:${contract.mission.label}`, to: `objective:${o.id}`, relation: 'decomposes_into' }));
  contract.taskGraph.forEach(t => {
    edges.push({ from: `objective:${t.objectiveId}`, to: `task:${t.id}`, relation: 'realised_by' });
    t.assignedActorIds.forEach(a => edges.push({ from: `task:${t.id}`, to: `actor:${a}`, relation: 'assigned_to' }));
    const env = resources.envelopes.find(e => e.forObjectiveIds.includes(t.objectiveId));
    if (env && t.resourceRequirement > 0) edges.push({ from: `task:${t.id}`, to: `envelope:${env.category}`, relation: 'funded_by' });
    t.dependencies.forEach(d => edges.push({ from: `task:${t.id}`, to: `task:${d}`, relation: 'blocked_by' }));
  });
  return edges.slice(0, 80);
}

