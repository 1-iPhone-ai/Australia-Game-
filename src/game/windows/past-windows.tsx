// <imports> written by `npm run imports`: do not edit this block
import { useState } from 'react';
import { campaignNextStep, type CampaignState } from '../saves/campaign';
import { type MatchJournalStart } from '../screens/match-journal';
import { type AtlasReader } from '../../atlas/frame';
import { GamePage } from './windows-host';
import { pageOfCampaign, pageOfPastMatches, type PastMatchesScene, pastMatchStart } from './past-matches';
// </imports>
// ============================================================================
// PAST MATCHES AND THE CAMPAIGN: THE WINDOWS (V12.0)
// ============================================================================

/** The kept results. `start` begins a match, `clear` asks and then empties the list. */
export function PastMatchesWindow({ scene, who, start, clear, close, level, reader }: { scene: PastMatchesScene; who: string; start: (of: MatchJournalStart) => void; clear: () => void; close: () => void; level: number; reader: AtlasReader }) {
  const [all, setAll] = useState(false);
  return <GamePage page={pageOfPastMatches(scene, who, all)} level={level} reader={reader} on={{ close, press: key => {
    if (key === 'all') { setAll(!all); return; }
    if (key === 'clear') { clear(); return; }
    const of = pastMatchStart(scene, key, who);
    if (of) { close(); start(of); }
  } }} />;
}

export function CampaignWindow({ campaign, begin, go, pick, close, level, reader }: { campaign: CampaignState | null; begin: () => void; go: () => void; pick: (option: string) => void; close: () => void; level: number; reader: AtlasReader }) {
  // Every step is a window of its own: the keyboard starts at the step that comes next.
  return <GamePage key={campaign ? `${campaign.campaignId} ${campaign.chapterIndex} ${campaign.chapterStatus}` : ''} page={pageOfCampaign(campaign)} level={level} reader={reader} on={{ close, press: key => {
    if (key === 'campaign:new') begin();
    else if (key.startsWith('campaign:pick:')) pick(key.slice(14));
    else if (key === 'campaign:go') {
      // A chapter that starts leaves the window behind it; every other step is read here.
      if (campaign && /^(begin|restart)$/.test(campaignNextStep(campaign))) close();
      go();
    }
  } }} />;
}
