// <imports> written by `npm run imports`: do not edit this block
import { useMemo, useRef, useState } from 'react';
import { type AtlasFieldValue, type AtlasNotice, type AtlasPage } from '../../atlas/types';
import { type AtlasReader, atlasReaderStyle, AtlasStyles } from '../../atlas/frame';
import { AtlasOver } from '../../atlas/window';
import { type AtlasPageCommands, AtlasPageWindow } from '../../atlas/page';
import { type KernelJournal } from '../../kernel/journal';
import { pageOfDays, pageOfHelp } from './game-pages';
import { dayLogOf } from './day-log';
// </imports>
// ============================================================================
// THE GAME'S WINDOWS IN THE ATLAS LOOK (V12.0)
// ============================================================================
// The game opens a window by the same flags as before; here it is drawn. What stands in it comes from game-pages.ts, what
// its buttons do from the game.
// ============================================================================

export interface GamePageHands {
  /** A button was pressed. */
  press?(key: string): void;
  /** A field was changed. */
  set?(key: string, value: AtlasFieldValue): void;
  open?(tab: string): void;
  close(): void;
}
/** One window, over everything else on the page. The hands may change with every drawing; the window keeps its place and its focus. */
export function GamePage({ page, on, level, reader }: { page: AtlasPage; on: GamePageHands; level: number; reader: AtlasReader }) {
  const live = useRef(on);
  live.current = on;
  // A button "Close" at the foot does what the cross does.
  const hands = useMemo((): AtlasPageCommands => ({ press: key => { if (key === 'close') live.current.close(); else live.current.press?.(key); }, set: (key, value) => live.current.set?.(key, value), open: tab => live.current.open?.(tab), close: () => { live.current.close(); } }), []);
  return <AtlasOver level={level} reader={reader}><AtlasPageWindow page={page} on={hands} /></AtlasOver>;
}

export function HelpWindow({ on, level, reader, ...of }: Omit<Parameters<typeof pageOfHelp>[0], 'open'> & { on: Omit<GamePageHands, 'open'>; level: number; reader: AtlasReader }) {
  const [tab, open] = useState('how');
  return <GamePage page={pageOfHelp({ ...of, open: tab })} on={{ ...on, open }} level={level} reader={reader} />;
}

/** Messages that belong to no window, one below the other at the top of the page. They cover nothing: only their close buttons can be pressed. */
export function GameNotices({ rows, level, reader, onClose }: { rows: readonly { readonly id: string; readonly text: string; readonly tone: AtlasNotice['tone'] }[]; level: number; reader: AtlasReader; onClose: (id: string) => void }) {
  return <div className="atlas-frame atlas-lane" role="log" aria-live="polite" aria-relevant="additions" data-calm={reader.calm === true} data-testid="game-notices" style={{ ...atlasReaderStyle(reader), zIndex: level }}><AtlasStyles />
    {rows.map(row => <p className="atlas-notice" data-tone={row.tone} key={row.id}><span>{row.text}</span><button type="button" aria-label="Close this message" onClick={() => onClose(row.id)}><svg viewBox="0 0 22 22" aria-hidden="true"><path d="M5 5L17 17M17 5L5 17" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" /></svg></button></p>)}
  </div>;
}

/** The days of the match. The journal is read when the window opens and again when the match has moved on. */
export function DaysWindow({ journal, rival, regionName, messages, on, level, reader }: {
  journal: () => KernelJournal | null; rival: string; regionName: (region: number) => string; messages: readonly { readonly day: number; readonly message: string }[];
  on: Omit<GamePageHands, 'open'>; level: number; reader: AtlasReader;
}) {
  const [tab, open] = useState('log'), kept = journal(), steps = kept?.entries.length ?? 0;
  const days = useMemo(() => (kept ? dayLogOf(kept, rival) : null), [steps, rival]); // eslint-disable-line react-hooks/exhaustive-deps
  return <GamePage page={pageOfDays(days, messages, tab, regionName)} on={{ ...on, open }} level={level} reader={reader} />;
}
