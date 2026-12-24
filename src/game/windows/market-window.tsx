// <imports> written by `npm run imports`: do not edit this block
import { useMemo, useState } from 'react';
import { type KernelState } from '../../kernel/state';
import { atlasWait } from '../play/atlas-view';
import { dealWanted } from './deal-pages';
import { type MarketDraft, type MarketScene, pageOfMarket } from './market-page';
import { GamePage } from './windows-host';
import { type DealWindowProps } from './deal-windows';
// </imports>
// The window for buying goods on the map. What stands in it comes from market-page.ts.

/** `buy` carries out the button; the window closes, and the map says what was bought. */
export function MarketWindow({ game, world, turn, buy, close, level, reader }: Omit<DealWindowProps, 'press'> & { readonly buy: (key: string, shown: KernelState) => void }) {
  const { gameState, you, foe } = world, [draft, change] = useState<MarketDraft>({ good: null, units: null });
  const scene = useMemo((): MarketScene => { const s = game.look(); return { s, wait: atlasWait(s, turn, game.opponent(s)), wanted: dealWanted(world, s) }; }, [game, turn, gameState, you, foe]); // eslint-disable-line react-hooks/exhaustive-deps
  return <GamePage page={pageOfMarket(scene, draft)} level={level} reader={reader} on={{
    press: key => { if (key.startsWith('buy:')) { close(); buy(key, scene.s); } },
    set: (key, value) => { change(was => (key === 'good' ? { good: Number(value), units: null } : { ...was, units: Number(value) || null })); }, close
  }} />;
}
