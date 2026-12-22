// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.
export const CAMPAIGN_EVENT_TYPES: readonly CampaignEventType[] = ['beginChapter', 'completeChapter', 'applyBranchChoice', 'advanceChapter', 'finishCampaign'];

/** Whether the chapter's end is settled: no branch was offered, or the offered branch has been chosen. */
function campaignChapterSettled(state: CampaignState): boolean {
  if (state.chapterStatus === 'branching') return true;
  if (state.chapterStatus !== 'debrief') return false;
  return campaignPendingOffer(state).kind === 'none';
}

