// <imports> written by `npm run imports`: do not edit this block
import { useMemo, useState } from 'react';
import { type AtlasReader } from '../../atlas/frame';
import { type KernelState } from '../../kernel/state';
import { kernelHolder } from '../../kernel/play';
import { type KernelPlay } from '../play/kernel-play';
import { type AtlasTurn, atlasWait } from '../play/atlas-view';
import { DEAL_KEY, dealContracts, type DealDraft, type DealPress, type DealScene, dealsKey, type DealWorld, pageOfContracts, pageOfOffers } from './deal-pages';
import { GamePage } from './windows-host';
// </imports>
// The windows for regional contracts and for deals with the rival on the map. What stands in them comes from deal-pages.ts.

export interface DealWindowProps {
  readonly game: KernelPlay;
  readonly world: DealWorld;
  readonly turn: AtlasTurn;
  /** Carries a press out: which button, which contract or deal (for a new offer: which region and how much). */
  readonly press: (kind: DealPress, id: string, cash?: number) => void;
  readonly close: () => void;
  readonly level: number;
  readonly reader: AtlasReader;
}
/** The match as the pages need it, worked out anew whenever something they show has changed. */
function useDealScene(game: KernelPlay, world: DealWorld, turn: AtlasTurn): DealScene {
  return useMemo(() => {
    const s = game.look(), rival = game.opponent(s);
    return { s, rival, wait: atlasWait(s, turn, rival), ahead: game.outlook(), foresee: (state, style, anew) => game.foresee(state, style, anew), aim: game.aim() };
  }, [game, turn, dealsKey(world)]); // eslint-disable-line react-hooks/exhaustive-deps
}
const dealPressed = (press: DealWindowProps['press']) => (key: string): void => { if (DEAL_KEY.test(key)) { const [kind, id] = key.split(/:(.*)/s); press(kind as DealPress, id ?? ''); } };

/** `closed` = why no contract can be signed in this match, '' = they can. */
export function ContractsWindow({ game, world, turn, closed, press, buy, close, level, reader }: DealWindowProps & { readonly closed: string; /** Buys what a delivery lacks, by the key of the button. */ readonly buy: (key: string, shown: KernelState) => void }) {
  const scene = useDealScene(game, world, turn), { s } = scene;
  return <GamePage page={pageOfContracts(dealContracts(world, scene), closed)} on={{ press: key => { if (key.startsWith('buy:')) buy(key, s); else dealPressed(press)(key); }, close }} level={level} reader={reader} />;
}
/** `region` = the one open on the map: the first an offer is thought of for, unless the player holds it. */
export function OffersWindow({ game, world, turn, region, press, close, level, reader }: DealWindowProps & { readonly region: string }) {
  const scene = useDealScene(game, world, turn), { s } = scene, codes = s.rules.tables.regions;
  const [draft, change] = useState((): DealDraft => ({ region: [region, ...codes].find(code => codes.includes(code) && kernelHolder(s, codes.indexOf(code)) !== 0) ?? codes[0], cash: null }));
  const page = pageOfOffers(world, scene, draft);
  return <GamePage page={page} level={level} reader={reader} on={{
    press: key => { if (key !== 'offer') { dealPressed(press)(key); return; } const field = page.parts.find(part => part.key === 'new')?.fields?.find(one => one.key === 'cash'); press('offer', draft.region, field?.kind === 'range' ? field.value : 0); },
    set: (key, value) => { change(was => (key === 'region' ? { region: String(value), cash: null } : { ...was, cash: Number(value) || null })); }, close
  }} />;
}
