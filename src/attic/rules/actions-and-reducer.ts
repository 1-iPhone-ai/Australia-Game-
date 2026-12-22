// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.
const DIRECTIVE_STRENGTH_OPTIONS: DirectiveStrength[] = ['low', 'standard', 'high', 'priority'];


const getDirectiveStrengthProfile = (strength: DirectiveStrength | string | null | undefined) => {
  return DIRECTIVE_STRENGTH_PROFILES[normalizeDirectiveStrength(strength)];
};


export const generateDirectiveOverrideReason = (options: {
  reasonKind: 'financial_recovery' | 'high_value_opportunity' | 'teammate_support' | 'low_alignment_value' | 'resource_shortfall';
  actorName?: string;
  actorMoney?: number;
  chosenActionType?: string;
  chosenActionScore?: number;
  overrideScoreThreshold?: number;
  teammateName?: string;
  alignedScore?: number;
  lowValueScoreThreshold?: number;
  directiveType?: string;
}): string => {
  switch (options.reasonKind) {
    case 'financial_recovery':
      return `AI actor in financial recovery mode (money: $${options.actorMoney ?? 0}); prioritizing liquidity.`;
    case 'high_value_opportunity':
      return `Chosen action '${options.chosenActionType || 'action'}' score (${options.chosenActionScore ?? 0}) exceeded directive override threshold (${options.overrideScoreThreshold ?? 0}).`;
    case 'teammate_support':
      return `Prioritized urgent support for teammate ${options.teammateName || 'teammate'} over directive.`;
    case 'low_alignment_value':
      return `Directive action expected score (${options.alignedScore ?? 0}) below willingness threshold (${options.lowValueScoreThreshold ?? 0}).`;
    case 'resource_shortfall':
      return `Insufficient resources/cash to execute directive (${options.directiveType || 'directive'}).`;
    default:
      return `AI teammate prioritized higher strategic goal.`;
  }
};

