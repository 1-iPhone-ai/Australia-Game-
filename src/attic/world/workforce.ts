// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.

export type WorkforceDomain = WorkforceSkillDomain;


export const V1010_REGIONS: readonly EconomicRegionId[] = ECONOMIC_REGION_IDS;


export const V1010_DOMAINS: readonly WorkforceSkillDomain[] = WORKFORCE_SKILL_DOMAINS;


export type WorkforceReadinessBand = WorkforceReadinessLevel;


export type WorkforceTrend =
  | 'improving'
  | 'stable'
  | 'tightening'
  | 'deteriorating';


export const WORKFORCE_DOMAIN_SHORT_LABELS: Record<WorkforceSkillDomain, string> = {
  general: 'General',
  construction: 'Construction',
  engineering: 'Engineering',
  industrial: 'Industrial',
  resources: 'Resources',
  energy: 'Energy',
  digital: 'Digital',
  research: 'Research',
  logistics: 'Logistics',
  agriculture: 'Agriculture',
  services: 'Services'
};


export const WORKFORCE_DOMAIN_ICONS: Record<WorkforceSkillDomain, string> = {
  general: '👥',
  construction: '🏗',
  engineering: '⚙',
  industrial: '🏭',
  resources: '⛏',
  energy: '⚡',
  digital: '💻',
  research: '🔬',
  logistics: '🚛',
  agriculture: '🌾',
  services: '🏛'
};


export const WORKFORCE_READINESS_LABELS: Record<WorkforceReadinessLevel, string> = {
  strong: 'Strong Readiness',
  adequate: 'Adequate Readiness',
  strained: 'Strained Readiness',
  weak: 'Weak Readiness',
  blocking: 'Blocking Shortage'
};


export type WorkforceEvidence = WorkforceEvidenceItem;


export type WorkforcePersisted = WorkforcePersistedState;


export type WorkforceWorldView = WorkforcePublicWorldView;


export type WorkforceInputs = WorkforceSystemInputs;

