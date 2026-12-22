// Questions in the player's own words. The sixty questions of the V11.0 audit are read as what they ask, names survive
// typing errors, "why?" and "the second one" mean the answer before, and an answer changes nothing, has no gaps in it,
// offers moves that can be played for the price shown and ends with questions that can be answered, too.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { generator } from './sides.mjs';
import { position } from './scenes.mjs';

const g = await game(), T = g.kernelTables(false), names = g.askNames(T, 'Scientist');
const read = (text, last = null) => g.askUnderstand(text, names, last), kind = r => `${r.kind}${r.about ? `/${r.about}` : ''}`, at = code => T.regions.indexOf(code);

// question -> what it asks for (V11.0 answered 20 of these 60)
const AUDIT = {
  'what do i do now': 'move', 'best move?': 'move', 'whats the smartest thing to do this turn': 'move', 'i dont know what to do': 'move', 'wat shud i do': 'move', 'any tips?': 'move', 'what should i spend my money on': 'move/spend', 'help me win': 'plan/win',
  'am i winning': 'standing', 'whos winning': 'standing', 'whats the score': 'standing', 'how far behind am i': 'standing', 'can i still win this': 'standing', 'why is the ai beating me': 'why', 'why do i keep losing money': 'money', 'where did all my money go': 'money',
  'what is the ai doing': 'rival/did', 'what did the rival do last turn': 'rival/did', 'is the ai going to attack me': 'rival/threat', 'how much money does the ai have': 'rival/cash', 'what will scientist ai do next': 'rival/next', 'is the rival a threat': 'rival/threat',
  'should i go to queensland': 'region/go', 'is tasmania worth it': 'region/go', 'how do i take queensland': 'region/take', 'how much to take new south wales': 'region/take', 'which region should i take next': 'region/which', 'what regions do i own': 'region/who', 'is my region safe': 'region/safe', 'how do i protect victoria': 'region/safe',
  'should i sell my wine': 'goods/sell', 'where can i sell wine for the most': 'goods/where', 'is now a good time to sell': 'goods/sell', 'will prices go up': 'goods/trend', 'what is wine worth': 'goods/worth', 'what should i buy': 'goods/buy',
  'should i pay off my loan': 'loan/repay', 'how much do i owe': 'loan/owe', 'is a loan a good idea': 'loan/borrow', 'how do i get more money fast': 'move/earn', 'can i afford the rail hub': 'explain/projects',
  'what happens if i sell all my stuff': 'goods/sell', 'what happens if i lose the challenge': 'site/lose', 'how risky is that challenge': 'site/odds', 'what are my odds': 'site/odds', 'is it better to work or do the challenge': 'compare/moves', 'whats the safest option': 'move/safe',
  'give me a plan for the rest of the game': 'plan', 'how much will i have in 5 days': 'plan/amount', 'how do i win on regions': 'region/worth', 'what does guardian do': 'explain/guardian', 'turn on the copilot': 'handover/on', 'play my turn for me': 'handover/on', 'stop playing for me': 'handover/off',
  'how do contracts work': 'explain/contracts', 'how do i craft things': 'explain/craft', 'explain the last move': 'last', 'how many turns are left': 'facts/days', 'what day is it': 'facts/days', 'do i need more action points': 'whatif/extra'
};
// The eight questions of the plan, in several wordings.
const EIGHT = {
  'Why am I losing?': 'why', "why am i behind": 'why', 'What would you do in my position?': 'move', 'what would you do': 'move', 'What is my opponent planning?': 'rival/next', 'whats the rival up to': 'rival/next',
  'What is the best strategy for the next five turns?': 'plan', 'plan for the next 5 days': 'plan', 'What happens if I invest everything in this region?': 'whatif/stake', 'what if i put all my money in tasmania': 'whatif/stake',
  'How can I recover?': 'recover', 'how do i get back into this': 'recover', 'Which of these three strategies is best?': 'compare/plans', 'which plan is best': 'compare/plans', 'Can you manage my economy while I focus elsewhere?': 'handover/on', 'take over for me': 'handover/on'
};

test('the questions of the audit and the eight of the plan are read as what they ask', () => {
  const wrong = Object.entries({ ...AUDIT, ...EIGHT }).filter(([q, want]) => kind(read(q)) !== want).map(([q, want]) => `${q} -> ${kind(read(q))}, not ${want}`);
  assert.deepEqual(wrong, []);
  assert.equal(Object.keys(AUDIT).length, 60);
  assert.equal(read('is tasmania worth it').region, at('TAS')); assert.equal(read('how much will i have in 5 days').days, 5); assert.equal(read('what if i put $2,000 into victoria').amount, 2000);
  assert.deepEqual(read('should i go to perth or darwin').options.map(o => o.region), [at('WA'), at('NT')], 'two regions beside each other');
});

/** A slip of the finger: two letters swapped, one missing, one twice, or the key beside it. */
const KEYS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
function slip(word, rnd) {
  const spots = [...word].map((c, i) => i).filter(i => i > 0 && /[a-z]/.test(word[i]) && /[a-z]/.test(word[i - 1])), i = spots[Math.floor(rnd() * spots.length)], way = Math.floor(rnd() * 4);
  if (way === 0 && word[i] !== word[i - 1]) return word.slice(0, i - 1) + word[i] + word[i - 1] + word.slice(i + 1);
  if (way === 1) return word.slice(0, i) + word.slice(i + 1);
  if (way === 2) return word.slice(0, i) + word[i] + word.slice(i);
  const row = KEYS.find(k => k.includes(word[i])), k = row.indexOf(word[i]); return word.slice(0, i) + (row[k + 1] ?? row[k - 1]) + word.slice(i + 1);
}

test('every region, good and site is understood by its name, also with a slip of the finger', () => {
  const rnd = generator(77), fields = [['region', Object.fromEntries(g.ATLAS_REGION_IDS.map(id => [at(id), g.ATLAS_REGION_NAMES[id].replace(' (ACT)', '')])), n => `should i go to ${n}`], ['good', T.goods, n => `where can i sell ${n}`], ['site', T.sites.map(s => s.name), n => `what are my odds at ${n}`]];
  for (const [field, list, ask] of fields) {
    let slips = 0, held = 0; const lost = [];
    for (const [index, name] of Object.entries(list)) {
      const plain = name.toLowerCase();
      assert.equal(read(ask(plain))[field], Number(index), `${field} "${name}"`);
      if (plain.replace(/[^a-z]/g, '').length < 5) continue; // "Opals" has room for a slip, "Gold" has not
      for (let k = 0; k < 8; k++) { const typed = slip(plain, rnd); slips++; if (read(ask(typed))[field] === Number(index)) held++; else lost.push(typed); }
    }
    assert.ok(held / slips >= 0.9, `${field}: ${held} of ${slips} slips understood; lost: ${lost.slice(0, 12).join(', ')}`);
  }
});

test('a word that is spelled right is never turned into another one', () => {
  for (const [q, want] of [['will i win', 'standing'], ['what happened last turn', 'last'], ['is the ai playing well', 'rival/threat'], ['how many days are left', 'facts/days']]) assert.equal(kind(read(q)), want, q);
  for (const q of ['will i win', 'what is left to do', 'who is playing', 'what happens then', 'is it worth it']) { const r = read(q); assert.deepEqual([r.region, r.good, r.site], [null, null, null], q); }
});

test('several steps are a plan, a single order is not', () => {
  const steps = text => { const r = read(text); return r.kind === 'compare' && r.about === 'own' ? r.options.map(o => o.about).join(' > ') : kind(r); };
  for (const [text, want] of Object.entries({
    'sell everything, then go to perth': 'sell > travel', 'fly to Perth and try the whale sharks': 'travel > try', 'should i sell everything and go to perth?': 'sell > travel', 'my plan: borrow 500, stake it on queensland, then work': 'borrow > stake > work', 'go to Hobart, then end the day': 'travel > nothing', 'buy wool, fly to Sydney and sell it': 'goods/trade',
    'go ahead and borrow': 'do/borrow', 'no good sites left, so send me off to earn some wages': 'do/work', 'that seafood has to go, sell it before it stinks': 'do/sell', "i'll take the shark dive, go.": 'do/try', 'if i buy wool here and sell it in perth do i profit after the flight': 'goods/trade'
  })) assert.equal(steps(text), want, text);
});

// ---- Answers ---------------------------------------------------------------------------------------------------------

const SCENES = [];
for (let k = 0; k < 36; k++) SCENES.push(position(g, { day: 1 + (k * 5) % 28, who: k % 4, foe: (k + 1 + (k >> 2)) % 4, goal: ['money', 'money', 'regions', 'challenges', 'netWorth'][k % 5], alone: k % 9 === 8, n: k, spent: k % 5, wait: k % 11 === 10 ? 'Rival is playing' : '', loans: k % 7 === 3 ? 1 : 0, over: k % 12 === 11 }));
const about = scene => ({ names: g.askNamesIn(scene.s, scene.rival), best: scene.s.over || scene.wait ? null : g.atlasBest(scene.s, g.atlasStakes(scene.s, null).bet) });
const texts = said => [said.title, ...said.next, ...said.blocks.flatMap(b => (b.text !== undefined ? [b.text] : b.rows.flatMap(r => (typeof r === 'string' ? [r] : [r.label, r.text, r.note, r.title, r.detail, r.move?.title, r.move?.detail])))).filter(x => x !== undefined)];
const buttons = said => said.blocks.flatMap(b => (b.kind === 'moves' ? b.rows : b.kind === 'facts' ? b.rows.flatMap(r => (r.move ? [r.move] : [])) : []));
const FREE = /^(day:|now|end-day|skip|new-match|menu:|find:|take-over)/;

/** Asks, and checks what is true of every answer. */
function ask(scene, text, last = null, offered = []) {
  const { s } = scene, { names: who, best } = about(scene), before = g.kernelPrint(s), dice = JSON.stringify(scene.registry.exportStreamStates()), r = g.askUnderstand(text, who, last), said = g.askAnswer(scene, r, best, offered);
  assert.equal(g.kernelPrint(s), before, `"${text}" changes nothing`); assert.equal(JSON.stringify(scene.registry.exportStreamStates()), dice, `"${text}" rolls no dice`);
  assert.deepEqual(g.askAnswer(scene, r, best, offered), said, `"${text}" is answered the same way twice`);
  for (const line of texts(said)) { assert.equal(typeof line, 'string', `"${text}": ${said.title}`); assert.doesNotMatch(line, /NaN|undefined|Infinity|\[object|null|  |emergency_loan|\.\.|\$-/, `"${text}": ${line}`); }
  assert.ok(said.title.length > 0 && said.title.length < 140, `"${text}": ${said.title}`);
  for (const { key, blocked } of buttons(said)) {
    if (FREE.test(key)) continue;
    const moves = g.atlasMoves(s, key); assert.ok(moves, `"${text}": ${key} names a move`);
    if (blocked !== undefined || s.over) continue;
    const copy = g.kernelCopy(s), roll = new g.KernelFutureDice(5); for (const move of moves) { const out = g.kernelPlay(copy, 0, move, roll.roll); assert.ok(out.ok, `"${text}": ${key} cannot be played: ${out.why}`); }
  }
  return { r, said };
}

test('every question gets an answer without gaps, and the questions it ends with can be answered, too', () => {
  const odd = new Set(); let asked = 0;
  for (const [i, scene] of SCENES.entries()) for (const [k, text] of [...Object.keys(AUDIT), ...Object.keys(EIGHT)].entries()) {
    if ((i + k) % 3 !== 0 && i % 6 !== 0) continue; // every question in a third of the positions, all of them in every sixth
    const { r, said } = ask(scene, text); asked++;
    if (!scene.s.over) assert.ok(said.next.length >= 1, `"${text}" is a dead end: ${said.title}`);
    for (const next of said.next) {
      const then = g.askUnderstand(next, about(scene).names, r); if (then.kind === 'unknown') odd.add(next);
      const reply = g.askAnswer(scene, then, about(scene).best);
      if (scene.s.over && kind(then) !== 'standing' && reply.title === g.atlasEnding(scene)) odd.add(`${next} (the match is over)`); // a question that is only answered with the result
      if (scene.wait && buttons(reply).some(b => b.blocked === undefined && !FREE.test(b.key))) odd.add(`${next} (somebody else plays)`);
      if (scene.wait && /^(move|do|others|pick)$/.test(then.kind)) odd.add(`${next} (a move while somebody else plays)`);
    }
  }
  assert.deepEqual([...odd], [], 'every question offered is understood'); assert.ok(asked > 1000, `${asked}`);
});

test('"why?", "do that", "the second one" and "what about ..." mean the answer before', () => {
  const scene = SCENES.find(x => !x.s.over && !x.wait && x.rival && x.s.rules.goal === 'money' && about(x).best && g.kernelActionsLeft(x.s, 0) > 0), first = ask(scene, 'what should i do');
  const why = ask(scene, 'why?', first.r, first.said.offers); assert.equal(why.r.kind, 'because'); assert.match(why.said.title, /^Because .* is worth most now\.$/);
  for (const [text, index] of [['ok do that', 0], ['ok lets go for the first one', 0], ['the second one', 1], ['do the second', 1], ['yes', 0]]) {
    const pick = ask(scene, text, first.r, first.said.offers); assert.equal(pick.r.kind, 'pick', text);
    assert.equal(buttons(pick.said)[0].key, first.said.offers[index].key, `"${text}" shows that very move, ready to press`);
  }
  assert.match(ask(scene, 'do the third one', first.r, first.said.offers.slice(0, 2)).said.title, /only 2 moves/);
  const region = ask(scene, 'should i go to victoria'), then = ask(scene, 'and what about tasmania?', region.r, region.said.offers); assert.deepEqual([kind(then.r), then.r.region], ['region/go', at('TAS')]);
  const plans = ask(scene, 'which plan is best'); assert.equal(ask(scene, 'which one is better?', plans.r).said.title, plans.said.title);
  const rival = ask(scene, 'what will the rival do next'); assert.match(ask(scene, 'why?', rival.r).said.blocks[0].text, /cannot see its plan/);
  assert.equal(read('why?', { ...why.r }).of.kind, 'move', 'a second "why?" still means the first answer');
});

test('the numbers in an answer are those of the rulebook and of the one forecast', () => {
  for (const scene of SCENES.filter(x => !x.s.over && !x.wait)) {
    const { s, ahead, rival } = scene, here = s.sides[0].region, far = at('WA') === here ? at('QLD') : at('WA'), name = g.atlasRegionName(s, far), all = text => texts(ask(scene, text).said).join(' | ').replace(/\u2060/g, '');
    assert.ok(all(`should i go to ${name}`).includes(g.atlasCash(g.kernelFare(s, 0, far))), 'the fare');
    if (rival) { assert.ok(all('am i winning').includes(g.atlasChance(ahead.chance)), 'the win chance'); assert.ok(all('how much money does the rival have').includes(g.atlasCash(Math.floor(s.sides[1].cash))), 'its cash'); }
    assert.ok(all('how much money do i have').includes(g.atlasCash(Math.floor(s.sides[0].cash))), 'your cash');
    const owe = g.atlasSum(s.sides[0].loans.map(g.kernelLoanDue)); assert.ok(all('how much do i owe').includes(owe > 0 ? g.atlasCash(owe) : 'You owe nothing'), 'the debt');
    const rows = g.askMoney(scene.past, s, 0); assert.ok(Math.abs(g.atlasSum(rows.map(([, n]) => n)) - (s.sides[0].cash - scene.past.cash[0])) < 0.01, 'the rows of the money add up to its change');
  }
});

test('before the first move nothing was earned, spent or lost', () => {
  const scene = position(g, { day: 1, who: 0, foe: 3, n: 3, spent: 0 }), fresh = { ...scene, past: new g.KernelChronicle(new g.MindHabits()).follow(null) }; // the game writes no journal before the first move
  assert.deepEqual(g.askMoney(fresh.past, fresh.s, 0).map(([, n]) => n), Array(9).fill(0));
  assert.equal(ask(fresh, 'where did my money go').said.title, 'You have not earned or spent anything yet.');
  const why = ask(fresh, 'why am i behind').said; assert.equal(why.title, 'You start $100 behind: Scientist begins with more cash.'); assert.doesNotMatch(texts(why).join(' '), /came from|Overnight/);
});

test('what the rival can do to a region follows the rule it plays by', () => {
  const scene = SCENES.find(x => !x.s.over && x.rival && x.s.rules.goal === 'regions'), s = g.kernelCopy(scene.s), vic = at('VIC'), seats = T.regions.length, now = { ...scene, s, heading: g.atlasHeading(s) };
  s.stakes[vic] = 700; s.stakes[seats + vic] = 0; s.sides[1].region = vic; s.sides[1].cash = 6000;
  assert.match(ask(now, 'is victoria safe').said.title, /^[A-Z][a-z]+ is there and can take Victoria on its next turn\.$/);
  s.sides[1].cash = 900; assert.match(ask(now, 'is victoria safe').said.title, /has to earn more first/);
  s.sides[1].region = at('WA'); s.sides[1].cash = 6000; assert.match(ask(now, 'will the rival take victoria').said.title, /has to travel first/);
  s.rules = { ...s.rules, goal: 'money' }; assert.match(ask({ ...now, foresee: scene.foresee }, 'is victoria safe').said.title, /does not go after regions in this match/);
});

test('the parts of the odds add up to the odds', () => {
  for (const scene of SCENES.filter(x => !x.s.over)) for (let site = 0; site < T.sites.length; site++) {
    const parts = g.askOddsParts(scene.s, site); assert.ok(Math.abs(g.atlasSum(parts.map(([, n]) => n)) - g.kernelChance(scene.s, 0, site)) < 1e-9, T.sites[site].name); assert.ok(parts.every(([label]) => label.length > 0));
  }
});

test('what a region pays extra is what the market really pays there', () => {
  for (const scene of SCENES.filter(x => !x.s.over).slice(0, 6)) for (let r = 0; r < T.regions.length; r++) {
    const words = g.askExtraPay(scene.s, r), more = T.goods.slice(0, T.priced).map((name, i) => ({ name, extra: T.demand[r][i] - 1 })).filter(x => x.extra > 0.001); // the others are only found on offshore territories
    assert.equal(words === '', more.length === 0, `${T.regions[r]}: ${words}`); for (const { name, extra } of more) { assert.ok(words.includes(name), `${T.regions[r]}: ${name} is missing in "${words}"`); assert.ok(words.includes(`${Math.round(extra * 100)}%`), `${T.regions[r]}: ${words}`); }
    for (const name of T.goods.slice(0, T.priced)) if (!more.some(x => x.name === name)) assert.ok(!words.includes(name), `${T.regions[r]} pays nothing extra for ${name}: "${words}"`);
  }
});

test('every site and every region of the map has its story', () => {
  const scene = SCENES.find(x => !x.s.over && !x.wait), sites = T.sites.map(site => site.name), regions = g.ATLAS_REGION_IDS;
  assert.deepEqual(Object.keys(g.ASK_SITE_STORIES).sort(), [...sites].sort()); assert.deepEqual(Object.keys(g.ASK_REGION_STORIES).sort(), [...regions].sort());
  for (const place of [...sites, ...regions.map(id => g.ATLAS_REGION_NAMES[id].replace(' (ACT)', ''))]) {
    const { r, said } = ask(scene, `what is ${place} in real life`), { name, text } = g.ASK_SITE_STORIES[place] ?? g.ASK_REGION_STORIES[regions.find(id => g.ATLAS_REGION_NAMES[id].startsWith(place))];
    assert.equal(kind(r), 'site/story', place); assert.ok(said.title.includes(name) && texts(said).includes(text), `${place}: ${said.title}`);
  }
});

test('why the odds changed overnight: the parts that differ add up to the difference', () => {
  let compared = 0;
  for (const { s, past } of SCENES.filter(x => !x.s.over && x.past.evening)) for (let site = 0; site < T.sites.length; site++) {
    const is = g.askOddsList(s, site), was = g.askOddsList(past.evening, site), of = list => g.atlasSum(list.map(([, n]) => n)); compared++;
    assert.equal(is.length, was.length, 'always the same parts in the same order'); assert.ok(Math.abs(of(is) - g.kernelChance(s, 0, site)) < 1e-9 && Math.abs(of(was) - g.kernelChance(past.evening, 0, site)) < 1e-9, T.sites[site].name);
  }
  assert.ok(compared > 500, `${compared}`);
});

test('the evening that is kept is the match before the night changed it', () => {
  for (const { s, past } of SCENES.filter(x => !x.s.over)) {
    if (s.day === 1) { assert.equal(past.evening, null); continue; }
    assert.equal(past.evening.day, s.day - 1); const [mine, its] = past.values[past.values.length - 1], night = past.nights[past.nights.length - 1]; assert.equal(night.day, s.day);
    for (const seat of [0, 1]) assert.ok(Math.abs(past.evening.sides[seat].cash + night.sides[seat].cash - s.sides[seat].cash - g.atlasSum(past.moves.filter(m => m.day === s.day && m.out.seat === seat).map(m => -m.out.cash))) < 0.01, `day ${s.day}, seat ${seat}: cash of the evening plus the night plus today`);
    assert.ok(Number.isFinite(mine) && Number.isFinite(its));
  }
});

test('a fare between any two places, the weather at a site, and a sale that leaves something out', () => {
  const city = { NSW: 'sydney', VIC: 'melbourne', QLD: 'brisbane', WA: 'perth', SA: 'adelaide', TAS: 'hobart', NT: 'darwin', ACT: 'canberra' }, codes = Object.keys(city), scenes = SCENES.filter(x => !x.s.over && !x.wait), price = n => (n > 0 ? g.atlasCash(n) : 'free');
  let routes = 0, sales = 0;
  for (const [i, scene] of scenes.entries()) {
    const { s } = scene, name = code => g.atlasRegionName(s, at(code)), fare = (a, b) => { const there = g.kernelCopy(s); there.sides[0].region = at(a); return g.kernelFare(there, 0, at(b)); };
    for (let k = 0; k < 8; k++) {
      const a = codes[k], b = codes[(k + 1 + i % 7) % 8], { r, said } = ask(scene, `how much is it from ${city[a]} to ${city[b]}`); routes++;
      assert.equal(kind(r), 'region/fare', `${a} to ${b}`); assert.ok(said.title.includes(price(fare(a, b))), `${a} to ${b}: ${said.title}`);
      if (at(a) !== s.sides[0].region) assert.ok(said.title.startsWith(`From ${name(a)} to ${name(b)}: `), said.title);
      const c = codes[(k + 2 + i % 5) % 8]; if (c === a || c === b) continue;
      const over = ask(scene, `is it cheaper to go from ${city[a]} to ${city[b]} over ${city[c]}`).said, long = fare(a, c) + fare(c, b), straight = fare(a, b);
      assert.ok(over.title.includes(price(straight)) && over.title.includes(price(long)), `${a} to ${b} over ${c}: ${over.title}`); assert.equal(/^Over /.test(over.title), long < straight, over.title);
    }
    const site = (i * 7) % T.sites.length, rain = ask(scene, `what does the weather do to ${T.sites[site].name}`); assert.equal(rain.r.site, site);
    for (const [w, label] of T.weathers.entries()) { const row = rain.said.blocks.flatMap(b => (b.kind === 'facts' ? b.rows : [])).find(x => x.label === label); assert.ok(row?.text.startsWith(g.atlasPercent(g.kernelChance({ ...s, weather: w }, 0, site))), `${T.sites[site].name}, ${label}: ${row?.text}`); }
    const goods = s.sides[0].goods.flatMap((n, good) => (n >= 1 ? [good] : [])); if (goods.length < 2) continue;
    const kept = goods[i % goods.length], keys = buttons(ask(scene, `sell everything except the ${T.goods[kept]}`).said).map(b => b.key); sales++;
    assert.deepEqual(keys.filter(key => key.startsWith('sell:')).sort(), goods.filter(x => x !== kept).map(x => `sell:${x}:${s.sides[0].goods[x]}`).sort());
  }
  assert.ok(routes > 150 && sales >= 1, `${routes} routes, ${sales} sales`);
  const scene = scenes.find(x => x.s.sides[0].region !== at('VIC') && x.best !== null), stuck = ask(scene, 'i tapped on victoria but nothing happens').said; assert.match(stuck.title, /only shows a region/); assert.equal(buttons(stuck)[0].key, `travel:${at('VIC')}`);
});

test('while the Co-Pilot plays the way back is one press away', () => {
  const scene = { ...position(g, { day: 16, who: 3, foe: 0, n: 5 }), wait: 'Co-Pilot is playing for you' };
  for (const text of ['what should i do now', 'why do you recommend that', 'how sure are you', 'go to victoria', 'how much can i lose today']) { const { said } = ask(scene, text); assert.deepEqual(said.offers.map(x => x.key), ['take-over'], `"${text}": ${said.title}`); }
  const rival = { ...scene, wait: 'Tourist is playing' }; assert.equal(ask(rival, 'what should i do now').said.offers.length, 0); assert.match(ask(rival, 'what should i do now').said.title, /^Tourist is playing/);
});

test('it takes a few milliseconds', () => {
  const scene = SCENES.find(x => !x.s.over && !x.wait && x.rival), times = [];
  for (const text of Object.keys({ ...AUDIT, ...EIGHT })) { const t0 = performance.now(), { names: who, best } = about(scene); g.askAnswer(scene, g.askUnderstand(text, who, null), best); times.push(performance.now() - t0); }
  times.sort((a, b) => a - b); assert.ok(times[times.length >> 1] < 40, `median ${times[times.length >> 1].toFixed(1)} ms`); assert.ok(times[times.length - 1] < 400, `longest ${times[times.length - 1].toFixed(1)} ms`);
});
