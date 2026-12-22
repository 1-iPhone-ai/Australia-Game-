// <imports> written by `npm run imports`: do not edit this block
import { type AiSuggestedAction, type CommunicationAutonomyLevel, type TeamStrategicPlan } from '../rival/memory';
import { type AskGameMessage, type AskGameResponse } from '../rival/decision-systems';
// </imports>
// ============================================================================
// SECTION 20: FEATURE UI COMPONENTS
// ============================================================================
export interface AskGameDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  queryInput: string;
  setQueryInput: (text: string) => void;
  conversationHistory: AskGameMessage[];
  isProcessing: boolean;
  activeResponse: AskGameResponse | null;
  submitQuery: (rawQuery: string) => Promise<AskGameResponse>;
  clearHistory: () => void;
  applyDeepLink: (deepLink: any) => void;
  activeTab: 'chat' | 'prompt_chips' | 'history' | 'settings' | 'intelligence';
  setActiveTab: (tab: 'chat' | 'prompt_chips' | 'history' | 'settings' | 'intelligence') => void;
  gameState?: any;
  gameSettings?: any;
  /** V10.1 (SECTION 20BH): where the player is and what day it is (the match state has no "active region"), for the prompt chips. */
  currentRegion?: string;
  currentDay?: number;
  speakerOptions?: Array<{ id: string; label: string }>;
  selectedSpeakerId?: string;
  onSelectSpeaker?: (actorId: string) => void;
  activeTeamPlan?: TeamStrategicPlan | null;
  onCreateOrUpdatePlan?: (instruction: string) => void;
  onSetPlanStatus?: (status: TeamStrategicPlan['status']) => void;
  onSuggestedAction?: (action: AiSuggestedAction, decision: 'approve' | 'reject') => void;
  autonomyLevel?: CommunicationAutonomyLevel;
}


