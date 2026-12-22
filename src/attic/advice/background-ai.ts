// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.
const bgModeAtLeast = (mode: BackgroundAIMode, min: BackgroundAIMode) => (['observe', 'alert', 'advisor', 'strategist', 'coach'] as BackgroundAIMode[]).indexOf(mode) >= (['observe', 'alert', 'advisor', 'strategist', 'coach'] as BackgroundAIMode[]).indexOf(min);

