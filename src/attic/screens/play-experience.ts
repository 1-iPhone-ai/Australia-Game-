// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.

export function mapPlayerControlModeToConceptual(mode: PlayerControlMode): CoPilotUiConceptualMode {
  return PLAYER_CONTROL_MODE_META[mode]?.conceptual || 'off';
}

export type ContextualActionGroup = 'recommended' | 'useful' | 'available' | 'blocked';

