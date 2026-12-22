// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.

export function buildGIWorldFingerprint(parts: Array<string | number | null | undefined>): string {
  return giHash(parts.map(p => String(p ?? '')).join('|'));
}

