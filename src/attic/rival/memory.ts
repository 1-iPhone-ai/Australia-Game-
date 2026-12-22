// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.

export function ensureAiMemoriesForActors(memories: AiMemoriesByActor | null | undefined, actorIds: string[]): AiMemoriesByActor {
  const out: AiMemoriesByActor = { ...(memories || {}) };
  (actorIds || []).forEach(id => { const key = resolveAiMemoryActorId(id); if (key && !out[key]) out[key] = createEmptyAiActorMemory(key); });
  return out;
}

