// <imports> written by `npm run imports`: do not edit this block
import { ECONOMIC_REGION_IDS, type NationalWorkforceState, V1010_LIMITS, WORKFORCE_DEPTH_BANDS, WORKFORCE_PRESSURE_BANDS, WORKFORCE_SKILL_DOMAINS } from '../../../src/game/world/workforce';
// </imports>

export function validateWorkforceState(state: NationalWorkforceState): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!state || state.version !== '10.10.0') errors.push('Invalid version');
  if (!Number.isFinite(state.nationalWorkforceCapacity) || state.nationalWorkforceCapacity < 0 || state.nationalWorkforceCapacity > 100) {
    errors.push('nationalWorkforceCapacity out of bounds');
  }
  if (!Number.isFinite(state.nationalWorkforceDemand) || state.nationalWorkforceDemand < 0 || state.nationalWorkforceDemand > 100) {
    errors.push('nationalWorkforceDemand out of bounds');
  }
  if (!Number.isFinite(state.nationalSpecialistDepth) || state.nationalSpecialistDepth < 0 || state.nationalSpecialistDepth > 100) {
    errors.push('nationalSpecialistDepth out of bounds');
  }
  if (!Number.isFinite(state.nationalDeliveryCapacity) || state.nationalDeliveryCapacity < 0 || state.nationalDeliveryCapacity > 100) {
    errors.push('nationalDeliveryCapacity out of bounds');
  }
  if (!WORKFORCE_PRESSURE_BANDS.includes(state.nationalPressureBand)) {
    errors.push('Invalid nationalPressureBand');
  }
  if (!WORKFORCE_DEPTH_BANDS.includes(state.nationalDepthBand)) {
    errors.push('Invalid nationalDepthBand');
  }
  for (const d of WORKFORCE_SKILL_DOMAINS) {
    const dp = state.domains?.[d];
    if (!dp) {
      errors.push(`Missing domain ${d}`);
      continue;
    }
    if (!Number.isFinite(dp.capacityScore) || dp.capacityScore < 0 || dp.capacityScore > 100) {
      errors.push(`Domain ${d} capacityScore out of bounds`);
    }
    if (!Number.isFinite(dp.demandScore) || dp.demandScore < 0 || dp.demandScore > 100) {
      errors.push(`Domain ${d} demandScore out of bounds`);
    }
    if (!Number.isFinite(dp.specialistDepth) || dp.specialistDepth < 0 || dp.specialistDepth > 100) {
      errors.push(`Domain ${d} specialistDepth out of bounds`);
    }
  }
  for (const r of ECONOMIC_REGION_IDS) {
    const rp = state.regions?.[r];
    if (!rp) {
      errors.push(`Missing region ${r}`);
      continue;
    }
    if (!Number.isFinite(rp.workforceCapacity) || rp.workforceCapacity < 0 || rp.workforceCapacity > 100) {
      errors.push(`Region ${r} workforceCapacity out of bounds`);
    }
    if (!Number.isFinite(rp.talentAccess) || rp.talentAccess < 0 || rp.talentAccess > 100) {
      errors.push(`Region ${r} talentAccess out of bounds`);
    }
  }
  if ((state.bottlenecks || []).length > V1010_LIMITS.maxBottlenecks) {
    errors.push('bottlenecks exceeds maxBottlenecks');
  }
  if ((state.competitions || []).length > V1010_LIMITS.maxCompetitions) {
    errors.push('competitions exceeds maxCompetitions');
  }
  if ((state.history || []).length > V1010_LIMITS.maxHistory) {
    errors.push('history exceeds maxHistory');
  }
  if ((state.transitions || []).length > V1010_LIMITS.maxTransitions) {
    errors.push('transitions exceeds maxTransitions');
  }
  return { valid: errors.length === 0, errors };
}

