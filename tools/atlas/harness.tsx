// A page that shows the Atlas with data from `window.__view` instead of a match. Used by the picture checks only.
import { createRoot } from 'react-dom/client';
import { useMemo, useState } from 'react';
import { Atlas } from '../../src/atlas';
import { type AtlasCommands, type AtlasUi, type AtlasView } from '../../src/atlas/types';

declare global { interface Window { __show: (view: AtlasView, ui: AtlasUi) => void; __pressed: string[] } }
let update: (next: { view: AtlasView; ui: AtlasUi }) => void = () => undefined;
function Stage() {
  const [state, setState] = useState<{ view: AtlasView; ui: AtlasUi } | null>(null); update = setState;
  const on = useMemo<AtlasCommands>(() => {
    const say = (what: string) => (...args: unknown[]) => { (window.__pressed ??= []).push([what, ...args].join(' ')); };
    const ui = (change: Partial<AtlasUi>) => setState(old => old && { ...old, ui: { ...old.ui, ...change } });
    return { play: say('play'), endDay: say('endDay'), choose: say('choose'), closeBriefing: say('closeBriefing'), closeReveal: () => undefined, openMenu: undefined, select: region => ui({ region, tab: 'region' }), openTab: tab => ui({ tab }), showLayer: layer => ui({ layer }), ask: question => ui({ question }) };
  }, []);
  return state && <Atlas view={state.view} ui={state.ui} on={on} calm />;
}
window.__show = (view, ui) => update({ view, ui });
createRoot(document.getElementById('root')!).render(<Stage />);
