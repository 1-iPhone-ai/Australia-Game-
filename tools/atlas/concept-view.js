// Runs inside the concept page: describes the concept's current state as an AtlasView, so both screens can be drawn from one match.
var stress = false; // long names, large sums and four players: harder than any real match
window.conceptView = () => { const made = describe(); return stress ? harder(made) : made; };
const harder = ({ view, ui }) => ({ ui: { ...ui, region: 'TAS' }, view: { ...view, rivalName: 'Businessman', summary: { ...view.summary, scores: [{ name: 'You', tone: 'you', text: '$1,104,362' }, { name: 'Businessman', tone: 'foe', text: '$1,098,770' }] }, map: { ...view.map, visitors: [{ key: 'you', name: 'You', tone: 'you', badge: 'van', region: 'TAS', me: true }, { key: 'ally', name: 'Explorer', tone: 'you', badge: 'compass', region: 'TAS' }, { key: 'foe', name: 'Businessman', tone: 'foe', badge: 'briefcase', region: 'ACT' }, { key: 'foe2', name: 'Tourist', tone: 'foe', badge: 'camera', region: 'ACT' }] }, dock: { ...view.dock, move: { key: 'x', title: 'Explore the Daintree Rainforest', detail: '54% to win $12,418' } } } });
function describe() {
  const a = g.you, b = g.foe, near = v => +v.toFixed(1), text = html => { const e = document.createElement('p'); e.innerHTML = html; return e.textContent; };
  const holder = r => holds(a, b, r) ? 'you' : holds(b, a, r) ? 'foe' : null;
  const worth = R.map((_, r) => Math.max(0, ...IN[r].filter(s => isOpen(a, b, s.k)).map(s => ev(a, b, s.k, stakeOf(a, 500))))), top = Math.max(...worth, 1);
  const rival = Object.fromEntries(C.foe.map(f => [f.r, f.p]));
  const site = s => {
    const state = (a.done >>> s.k & 1) ? 'you' : (b.done >>> s.k & 1) ? 'foe' : 'open', p = odds(a, b, s.k), w = stakeOf(a, ui.cap), won = [...g.log].reverse().find(x => x.m.k === s.k && x.won && x.who === state);
    return { key: String(s.k), name: s.n, region: R[s.r], at: s.ll, state, chance: p, win: cash(prize(a, s.k, w, p)), lose: cash(w), closed: `${state === 'you' ? 'You' : FOE} won it${won ? ', day ' + won.day : ''}`, move: a.r === s.r ? { key: `site:${s.k}`, title: 'Try it', blocked: g.ap < 1 || g.over ? 'No actions left today' : undefined } : undefined };
  };
  const m = best(), detail = m && (m.t === 'c' ? `${pc(odds(a, b, m.k))} to win ${cash(prize(a, m.k, stakeOf(a, ui.cap), odds(a, b, m.k)))}` : m.t === 't' ? cash(FARE[a.r][m.r]) + ' fare' : m.t === 'b' ? cash(BACK) : '$50');
  const r = ui.sel, plusOrMinus = v => plus(v), q = ui.ask && (!g.over || ui.ask === 'why') ? ui.ask : null;
  const answer = () => {
    const box = document.createElement('div'); box.innerHTML = window.answer(); const title = box.querySelector('h4')?.textContent ?? '', said = [...box.querySelectorAll('p')].map(p => ({ kind: 'text', text: p.textContent }));
    if (q === 'why') { const z = gap(); return { title, blocks: [{ kind: 'bars', rows: [['Luck on sites', z.luck], ['Sites tried', z.sites], ['Regions, fares, wages', z.rest]].map(([label, value]) => ({ label, value, text: plusOrMinus(value) })) }, ...said] }; }
    if (q === 'foe') return { title, blocks: [{ kind: 'odds', rows: C.foe.map(f => ({ label: NAME[f.r], share: f.p, text: pc(f.p) })) }, ...said] };
    return { title, blocks: said };
  };
  return {
    view: {
      over: g.over, rivalName: FOE,
      summary: { day: g.day, days: DAYS, season: SEASON[seasonOf(g.day)], scores: [{ name: 'You', tone: 'you', text: cash(rv ? rv.was.m : a.m) }, { name: FOE, tone: 'foe', text: cash(b.m) }], outlook: { label: chanceLabel(), text: chanceText(), share: chanceNow() } },
      map: {
        regions: R.map((id, i) => ({ id, holder: holder(i), worth: Math.min(4, Math.floor(worth[i] / top * 4.99)), worthText: plus(worth[i]), rival: rival[i] || 0, spoken: NAME[i] })),
        sites: SITES.map(site), visitors: [{ key: 'you', name: 'You', tone: 'you', badge: 'van', region: R[a.r], me: true }, { key: 'foe', name: FOE, tone: 'foe', badge: 'flask', region: R[b.r] }],
        arrows: C.foe.filter(f => f.r !== b.r).map(f => ({ from: R[b.r], to: R[f.r], chance: f.p })),
      },
      region: {
        id: R[r], name: NAME[r], sign: text(roadsign(r).match(/<p>(.*?)<\/p>/)[1]), sitesTitle: 'Sites',
        standing: { title: holder(r) === 'you' ? `You hold it: ${plus(HOLD)} a day` : holder(r) === 'foe' ? `${FOE} holds it: ${plus(HOLD)} a day for them` : 'Nobody holds it yet', you: a.inf[r], foe: b.inf[r], note: `Influence: you ${near(a.inf[r])}, ${FOE} ${near(b.inf[r])}. A lead of ${LEAD} holds the region.` },
        stake: { key: 'stake', label: 'Most you will stake on one site', value: String(ui.cap), options: [200, 350, 500].map(v => ({ value: String(v), label: '$' + v })) }, sites: IN[r].map(site), more: [],
        moves: [a.r !== r ? { key: `travel:${r}`, title: 'Travel here', detail: cash(FARE[a.r][r]), blocked: g.ap < 1 || g.over || a.m < FARE[a.r][r] ? 'Not today' : undefined } : { key: `back:${r}`, title: 'Back this region', detail: cash(BACK), blocked: g.ap < 1 || g.over || a.m < BACK ? 'Not today' : undefined }],
      },
      adviser: { title: g.over ? 'The match is over.' : m ? (m.t === 'c' ? `Go for ${SITES[m.k].n}.` : say(m) + '.') : 'End the day.', reason: g.over ? 'Start a new match to try another line.' : text(reason(m)), move: m && !g.over ? { key: 'best', title: 'Do it' } : undefined, questions: ASK.filter(([k]) => !g.over || k === 'why').map(([key, t]) => ({ key, label: key === 'why' && a.m >= b.m ? 'Why am I ahead?' : t })), answer: q ? answer() : null },
      plan: { title: 'The next few days', steps: lines().map((x, i) => ({ key: String(i), when: 'Day ' + x.day, title: say(x), detail: x.t === 'c' ? pc(x.p) + (x.again ? ', retry if it fails' : '') : x.t === 't' ? cash(FARE[a.r][x.r] || 200) + ' fare' : x.t === 'b' ? cash(BACK) : '$50' })), empty: 'End the day to plan the next one.', blocks: [], chartTitle: 'Your lead, and where it is heading', chart: { days: DAYS, past: g.hist.map(x => x[0] - x[1]), ahead: C.sim.path, label: `Your lead over ${FOE} by day. Today ${plus(a.m - b.m)}. Likely finish ${plus(C.sim.mid)}.`, notes: Array.from({ length: DAYS + 1 }, (_, d) => chartNote(d)) } },
      dock: { left: g.ap, total: AP, move: m && !g.over ? { key: 'best', title: say(m), detail } : null, status: g.over ? (a.m > b.m ? 'You won the match.' : FOE + ' won the match.') : 'No actions left today.', end: { key: 'end-day', title: 'End day', blocked: g.over ? 'The match is over' : undefined } },
      briefing: ui.brief ? { title: `Morning, day ${g.day}`, lines: ui.brief.map(text), close: 'Start the day' } : null,
      reveal: rv ? { key: 'r', title: SITES[rv.m.k].n, chance: rv.p, roll: rv.roll, won: rv.won, text: rv.won ? `Won ${plus(rv.d)}` : `Lost ${cash(-rv.d)}` } : null,
      notice: null, menu: null,
    },
    ui: { region: R[r], tab: ui.tab, layer: ui.layer, question: q },
  };
}
