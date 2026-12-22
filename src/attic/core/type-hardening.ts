// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.
/** The three formerly shadowed action types, each with the alias label of the richer handler it can route to. */
export const V97_SHADOWED_ACTION_ROUTES = {
  start_infrastructure_project: 'startInfrastructureProject',
  start_expedition: 'startExpedition',
  mitigate_crisis: 'mitigateCrisis'
} as const;

export type V97ShadowedActionType = keyof typeof V97_SHADOWED_ACTION_ROUTES;

