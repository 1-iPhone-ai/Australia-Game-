// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.
/** Index by region / theme / faction (LAB + reachability; cheap lookups). */
export const CONTENT_INDEX_BY_REGION: Record<string, string[]> = CONTENT_CORE_REGIONS.reduce((acc, r) => { acc[r] = CONTENT_TEMPLATE_REGISTRY.filter(t => !t.regions.length || t.regions.includes(r)).map(t => t.id); return acc; }, {} as Record<string, string[]>);

export const CONTENT_INDEX_BY_THEME: Partial<Record<ContentTheme, string[]>> = CONTENT_TEMPLATE_REGISTRY.reduce((acc, t) => { t.themes.forEach(th => { (acc[th] = acc[th] || []).push(t.id); }); return acc; }, {} as Partial<Record<ContentTheme, string[]>>);

export const CONTENT_INDEX_BY_FACTION: Record<string, string[]> = CONTENT_TEMPLATE_REGISTRY.reduce((acc, t) => { const ids = [...(t.factionIds || []), ...((t as ContractTemplate).issuingFactionId ? [(t as ContractTemplate).issuingFactionId as string] : [])]; ids.forEach(f => { (acc[f] = acc[f] || []).push(t.id); }); return acc; }, {} as Record<string, string[]>);

