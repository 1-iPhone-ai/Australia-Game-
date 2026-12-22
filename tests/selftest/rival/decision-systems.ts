// <imports> written by `npm run imports`: do not edit this block
import { type CoPilotNotificationCategory } from '../../../src/game/rival/decision-systems';
// </imports>

export const COPILOT_NOTIFICATION_CATEGORIES: readonly CoPilotNotificationCategory[] = [
  'system_status',
  'spending_cap_exceeded',
  'cash_reserve_warning',
  'debt_limit_warning',
  'loan_opportunity',
  'contract_alert',
  'expedition_risk',
  'travel_recommendation',
  'asset_opportunity',
  'infrastructure_suggestion',
  'rival_threat',
  'team_proposal',
  'emergency_rescue_triggered',
  'action_permission_denied',
  'performance_insight',
  'strategy_recommendation'
] as const;

