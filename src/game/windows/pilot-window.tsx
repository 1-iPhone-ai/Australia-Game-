// <imports> written by `npm run imports`: do not edit this block
import React, { useMemo } from 'react';
import { type AtlasReader } from '../../atlas/frame';
import { type KernelPlay } from '../play/kernel-play';
import { type AtlasTurn, atlasWait } from '../play/atlas-view';
import { pilotAnswered, pilotMandate } from '../play/atlas-pilot';
import { type AtlasDesk } from '../play/atlas-host';
import { GamePage } from './windows-host';
import { pageOfPilot, type PilotPageScene } from './pilot-page';
// </imports>
// The Co-Pilot's window on the map. What stands in it comes from pilot-page.ts.

export function PilotWindow({ desk, game, turn, version, rests, takeOver, close, level, reader }: { readonly desk: AtlasDesk; readonly game: KernelPlay; readonly turn: AtlasTurn; /** Changes whenever the match does. */ readonly version: unknown; /** Automation of the older play page is switched on. */ readonly rests: boolean; readonly takeOver: () => void; readonly close: () => void; readonly level: number; readonly reader: AtlasReader }) {
  const { draft, stake: chosen } = React.useSyncExternalStore(desk.subscribe, desk.read, desk.read);
  const scene = useMemo((): PilotPageScene => { const s = game.look(), rival = game.opponent(s); return { s, rival, past: game.past(), wait: atlasWait(s, turn, rival), stake: desk.bet(s), aim: game.aim(), told: desk.pilot.told, known: game.known, rests, preview: mandate => desk.pilot.preview(mandate) }; }, [desk, game, turn, chosen, version, rests]); // eslint-disable-line react-hooks/exhaustive-deps
  return <GamePage page={pageOfPilot(scene, draft)} level={level} reader={reader} on={{
    press: key => {
      if (key === 'take-over') { close(); takeOver(); return; }
      if (key === 'order-off') { desk.pilot.order(null); return; }
      if (key !== 'go') return;
      close(); desk.hand(pilotMandate(scene, draft));
    },
    set: (key, value) => { desk.agree(pilotAnswered(key, value)); }, close
  }} />;
}
