// Compares what the game says with what really happened: every message about cash, goods, places and wins is read as a claim and held against the state before and after.
// Used by the r20 tests ("no message disagrees with its result in 1,000 actions").

const num = s => Number(String(s).replace(/[$,]/g, ''));
const bag = list => { const out = {}; for (const x of list || []) out[x] = (out[x] || 0) + 1; return out; };
const newClaim = () => ({ money: 0, goods: {}, region: null, won: [], record: [], spoken: false });
const add = (c, name, n) => { c.goods[name] = (c.goods[name] || 0) + n; };
/** "2 × Coral and Sugar" as a list of names. */
export const goodsIn = text => text.split(/, | and /).flatMap(x => { const m = /^(\d+) × (.+)$/.exec(x); return m ? Array.from({ length: Number(m[1]) }, () => m[2]) : [x]; });

/** What the player's messages claim. The text decides the sign; anything that names an amount but is not listed here is reported, so a new message has to be added on purpose. */
const CLAIMS = [
  [/^(.+) completed! Won \$([\d,]+)( \((?:\+50% XP|(?:(?:Mastered|Expert|Legendary|\d+ wins in a row) \+\d+%(?:, )?)+)\))?$/, (c, m) => { c.money += num(m[2]); c.won.push(m[1]); }],
  [/^(.+) failed\. Lost \$([\d,]+)$/, (c, m) => { c.money -= num(m[2]); }],
  [/^Traveled to (.+?) for \$([\d,]+)(?:\.? (?:Found (.+?)!)?)?\.?(?: ?Inventory full .+)?$/, (c, m) => { c.money -= num(m[2]); c.region = m[1]; if (m[3]) for (const g of goodsIn(m[3])) add(c, g, 1); }],
  [/^Worked for \$([\d,]+)\.$/, (c, m) => { c.money += num(m[1]); }],
  [/^Paid \$([\d,]+) for one more action today\.$/, (c, m) => { c.money -= num(m[1]); }],
  [/^Cashed out of (.+) for \$([\d,]+)\.$/, (c, m) => { c.money += num(m[2]); }],
  [/^Backed (.+) for \$([\d,]+)\.$/, (c, m) => { c.money -= num(m[2]); }],
  [/^Expanded (.+) to step \d for \$([\d,]+)\.$/, (c, m) => { c.money -= num(m[2]); }],
  [/^Found (.+)!$/, (c, m) => add(c, m[1], 1)],
  [/^Explorer perk: Discovered bonus (.+)!$/, (c, m) => add(c, m[1], 1)],
  [/^💎 Treasure Hunter perk: Discovered bonus rare (.+)!$/, (c, m) => add(c, m[1], 1)],
  [/^Sold (\d+) × (.+?) for \$([\d,]+)( \(.+\))?$/, (c, m) => { c.money += num(m[3]); add(c, m[2], -Number(m[1])); }],
  [/^Sold (.+?) for \$([\d,]+)( \(.+\))?$/, (c, m) => { c.money += num(m[2]); add(c, m[1], -1); }],
  [/^Bought (\d+)x (.+?) for \$([\d,]+)\./, (c, m) => { c.money -= num(m[3]); add(c, m[2], Number(m[1])); }],
  [/^Paid \$([\d,]+) to override action limit for .+$/, (c, m) => { c.money -= num(m[1]); }],
  [/^Took emergency loan for \$([\d,]+)\./, (c, m) => { c.money += num(m[1]); }],
  [/^The bank took \$([\d,]+) back: /, (c, m) => { c.money -= num(m[1]); }],
  [/^Repaid an emergency loan \(\$([\d,]+)\)\./, (c, m) => { c.money -= num(m[1]); }],
  [/^Purchased (.+) for \$([\d,]+)\.$/, (c, m) => { c.money -= num(m[2]); }],
  [/^Bought ([A-Z].+) in (.+) for \$([\d,]+)\.$/, (c, m) => { c.money -= num(m[3]); }],
  [/^You deposited \$([\d,]+) in (.+)\./, (c, m) => { c.money -= num(m[1]); }],
  [/^You cashed out .*?\$([\d,]+)/, (c, m) => { c.money += num(m[1]); }],
  [/^Invested \$([\d,]+) into project/, (c, m) => { c.money -= num(m[1]); }], // the wording of V11.0
  [/^You invested \$([\d,]+) in /, (c, m) => { c.money -= num(m[1]); }],
  [/^Your expedition to .+ has left\. It cost \$([\d,]+)\.$/, (c, m) => { c.money -= num(m[1]); }],
  [/^⚖️ .+? You paid \$([\d,]+)\./, (c, m) => { c.money -= num(m[1]); }],
  [/^New record! Highest challenge reward: \$([\d,]+)$/, (c, m) => c.record.push(num(m[1]))],
  [/^New record! Most valuable sale: (.+) for \$([\d,]+)$/, (c, m) => c.record.push(num(m[2]))],
];
/** What can follow the result in the same message ("… Level 2! Every ability +1."): no cash and no goods in these sentences. */
const MORE = / (?:Level \d+! Every ability \+\d+\.|Mastery Unlocked: [^!]+!|⚔️ Master of Challenges! Free challenge attempt!|Efficiency Expert: this move used no action\.|First trip of the day: no action used\.|Tourist bonus: No action cost for tourism crafting!|[A-Z][\w' ]+: you may try [^.]+ once more, (?:with better odds|at the same odds and without an action)\.|You now (?:control|hold) [^!]+!)$/u;
/** The sentence with the result alone. */
export const headline = text => { let x = text; while (MORE.test(x)) x = x.replace(MORE, ''); return x; };
const claimOf = text => { for (const x of [text, headline(text), headline(text).replace(/\.$/, '')]) for (const [r, book] of CLAIMS) { const m = r.exec(x); if (m) return c => book(c, m); } return null; };
/** Parts that can stand inside a longer message (contracts, expeditions). */
const PARTS = [
  [/Delivered ((?:\d+ [^,.]+(?:, )?)+)/, (c, m) => { for (const x of m[1].split(', ')) { const y = /^(\d+) (.+)$/.exec(x); if (y) add(c, y[2], -Number(y[1])); } }],
  [/Paid in \$([\d,]+)/, (c, m) => { c.money -= num(m[1]); }],
  [/You were paid \$([\d,]+)\./, (c, m) => { c.money += num(m[1]); }],
  [/It cost you \$([\d,]+)\./, (c, m) => { c.money -= num(m[1]); }],
];
/** Messages with an amount that speak about something other than the player's cash, or about a press that was refused. */
const ASIDE = [/^Not enough/, /; you have \$[\d,]+\.$/, /^No actions left: one more costs/, /Nothing was (spent|taken)/, /needed\)\.$/, /and you have \$/, /you need that much cash/, /cannot afford/, /^Double or Nothing/, /^💡/, /to take control of/, /Contract accepted/, /found so far, paid out when it comes home/, /it had found is lost/,
  /^You need \$/, /^That takes \$/, /costs \$[\d,]+ .*you (only )?have/i, /^The extra action/, /^Contract requires \$/, /^This takes \$/];

/** Reads the messages of one stretch of play. `unknown` collects texts with an amount that nobody has classified yet. */
export function read(texts, unknown = []) {
  const c = newClaim();
  for (const text of texts) {
    const claim = claimOf(text);
    if (claim) { claim(c); c.spoken = true; continue; }
    const parts = PARTS.filter(([r]) => r.test(text));
    if (parts.length) { for (const [r, f] of parts) f(c, r.exec(text)); c.spoken = true; continue; }
    if (/\$\d/.test(text) && !ASIDE.some(r => r.test(text))) unknown.push(text);
  }
  return c;
}

export const snap = (p, regions) => ({ money: Math.round(p.money * 100) / 100, goods: bag(p.inventory), region: regions[p.currentRegion]?.name ?? p.currentRegion, won: (p.challengesCompleted || []).length, used: p.actionsUsedThisTurn });

/** The differences between what was said and what changed; an empty list means every word was true and nothing changed in silence. */
export function disagreements(before, after, c) {
  const out = [], names = new Set([...Object.keys(before.goods), ...Object.keys(after.goods), ...Object.keys(c.goods)]);
  if (Math.abs(after.money - before.money - c.money) > 1) out.push(`cash ${after.money - before.money}, said ${c.money}`);
  for (const n of names) { const d = (after.goods[n] || 0) - (before.goods[n] || 0); if (d !== (c.goods[n] || 0)) out.push(`${n} ${d}, said ${c.goods[n] || 0}`); }
  if (c.region ? after.region !== c.region : after.region !== before.region) out.push(`region ${before.region} -> ${after.region}, said ${c.region}`);
  if (after.won - before.won !== c.won.length) out.push(`wins ${after.won - before.won}, said ${c.won.length}`);
  return out;
}

const COPILOT_SAYS = '🤖 Co-Pilot: ', OLD_COPILOT = `${COPILOT_SAYS}You `;
/** A message about a move that the Co-Pilot made: "You won …" in older matches, the rulebook's own sentence in newer ones. */
export const isCopilotMove = text => text.startsWith(COPILOT_SAYS) && (text.startsWith(OLD_COPILOT) || claimOf(text.slice(COPILOT_SAYS.length)) !== null || /^(Successfully crafted|Crafting failed)/.test(text.slice(COPILOT_SAYS.length)));

/** What the Co-Pilot says about its own moves, after "🤖 Co-Pilot: You ". */
const COPILOT = [
  [/^won (.+): \+\$([\d,]+)\.$/, (c, m) => { c.money += num(m[2]); c.won.push(m[1]); }],
  [/^lost (.+): -\$([\d,]+)\.$/, (c, m) => { c.money -= num(m[2]); }],
  [/^travelled(?: from \w+)?(?: to (\w+))(?: for \$([\d,]+))?\.$/, (c, m, regions) => { c.money -= num(m[2] ?? 0); c.region = regions[m[1]]?.name ?? m[1]; }],
  [/^sold (?:(\d+) )?(.+?)(?: for \$([\d,]+))?\.$/, (c, m) => { c.money += num(m[3] ?? 0); add(c, m[2], -Number(m[1] ?? 1)); }],
  [/^purchased .+ for \$([\d,]+)\.$/, (c, m) => { c.money -= num(m[1]); }],
  [/^borrowed \$([\d,]+)\.$/, (c, m) => { c.money += num(m[1]); }],
  [/^repaid \$([\d,]+) of your loan\.$/, (c, m) => { c.money -= num(m[1]); }],
  [/^worked for wages: ([+-])\$([\d,]+)\.$/, (c, m) => { c.money += num(m[2]) * (m[1] === '-' ? -1 : 1); }],
  [/^did: .+ \(([+-])\$([\d,]+)\)\.$/, (c, m) => { c.money += num(m[2]) * (m[1] === '-' ? -1 : 1); }],
];
/** Reads one day of the Co-Pilot. What it found on a trip stands in the game's own message ("Found Opals!"), so that is added from there. */
export function readCopilot(texts, regions, unknown = []) {
  const c = newClaim(); c.moves = 0;
  for (const text of texts) {
    if (isCopilotMove(text) && !text.startsWith(OLD_COPILOT)) { // a match on the shared rulebook: the same sentence as for the player's own move
      const body = text.slice(COPILOT_SAYS.length), claim = claimOf(body), made = /^Successfully crafted (.+?)!(?: Got (.+) back\.)?$/.exec(headline(body)); c.moves++;
      if (claim) { claim(c); c.spoken = true; } else if (made) { add(c, made[1], 1); for (const g of made[2] ? goodsIn(made[2]) : []) add(c, g, 1); }
      continue;
    }
    const found = /^(?:Found|Explorer perk: Discovered bonus|💎 Treasure Hunter perk: Discovered bonus rare) (.+)!$/.exec(text); if (found) { add(c, found[1], 1); continue; }
    if (!text.startsWith(OLD_COPILOT)) continue;
    const body = text.slice(OLD_COPILOT.length), hit = COPILOT.find(([r]) => r.test(body)); c.moves++;
    if (hit) { hit[1](c, hit[0].exec(body), regions); c.spoken = true; } else unknown.push(text);
  }
  return c;
}

/** What the rival's messages claim, one by one. */
const RIVAL = [
  [/^completed (.+) and won \$([\d,]+)!$/, m => ({ money: num(m[2]) })],
  [/^failed (.+) and lost \$([\d,]+)$/, m => ({ money: -num(m[2]) })],
  [/^sold (?:\d+ × )?(.+) for \$([\d,]+)$/, m => ({ money: num(m[2]), less: m[1] })],
  [/^bought (\d+)x (.+?) for \$([\d,]+)\./, m => ({ money: -num(m[3]), more: [m[2]] })],
  [/^bought ([A-Z].+) in (.+) for \$([\d,]+)\.$/, m => ({ money: -num(m[3]) })],
  [/^traveled to (.+?) for \$([\d,]+)(?: and found (.+?))?(?: \(inventory full.*)?$/, m => ({ money: -num(m[2]), region: m[1], more: m[3] ? goodsIn(m[3]) : [] })],
  [/^traveled to (.+) and found (.+)$/, m => ({ region: m[1], more: m[2].split(', ') })],
  [/^traveled to (.+?)( \(inventory full.*)?$/, m => ({ region: m[1] })],
  [/^took an emergency loan \(\$([\d,]+)\)\.$/, m => ({ money: num(m[1]), night: true })],
  [/^liquidated inventory for \$([\d,]+) to stay afloat\.$/, m => ({ money: num(m[1]), night: true })],
  [/^crafted (.+?)(?:!.*)?$/, m => ({ more: [m[1]] })],
  [/^worked for \$([\d,]+)\.$/, m => ({ money: num(m[1]) })],
  [/^deposited \$([\d,]+) in /, m => ({ money: -num(m[1]) })],
  [/^repaid a loan \(\$([\d,]+)\)\.$/, m => ({ money: -num(m[1]) })],
  [/^paid \$([\d,]+) for one more action\.$/, m => ({ money: -num(m[1]) })],
  [/^earned \$([\d,]+) overnight\.$/, m => ({ money: num(m[1]), night: true })],
  [/^paid \$([\d,]+) for extra actions$/, m => ({ money: -num(m[1]) })],
  [/^earned \$([\d,]+) from (investments|Mogul passive income)$/, m => ({ money: num(m[1]), night: true })],
];

/** Follows the rival through its turn: every step of its state is kept, and each message must find the step it talks about. */
export function rivalWatch(t) {
  const next = globalThis.__onLive, steps = []; let last = null;
  const regions = t.g.REGIONS;
  globalThis.__onLive = l => {
    next(l); const p = l.aiPlayer; if (!p) return;
    const now = { ...snap(p, regions), day: l.gameState.day, interest: Math.round((p.loans || []).reduce((n, x) => n + Number(x.amount || 0), 0) * 0.25) };
    if (last && (now.money !== last.money || now.region !== last.region || JSON.stringify(now.goods) !== JSON.stringify(last.goods))) steps.push({ money: now.money - last.money, interest: now.day !== last.day ? last.interest : 0, region: now.region !== last.region ? now.region : null, more: Object.keys(now.goods).filter(k => (now.goods[k] || 0) > (last.goods[k] || 0)), less: Object.keys(last.goods).filter(k => (last.goods[k] || 0) > (now.goods[k] || 0)) });
    last = now;
  };
  return {
    stop() { globalThis.__onLive = next; },
    /** Checks the messages since the last call; returns how many claims were read and which found no step. */
    check(texts, name, unknown) {
      const wrong = [], night = []; let claims = 0;
      for (const text of texts) {
        if (!text.startsWith(`🤖 ${name} `)) continue;
        const body = text.slice(`🤖 ${name} `.length), hit = RIVAL.find(([r]) => r.test(body));
        if (!hit) { if (/\$\d/.test(body)) unknown.push(text); continue; }
        const c = hit[1](hit[0].exec(body)); claims++;
        if (c.night) { night.push({ text, money: c.money }); continue; } // what a night brings is booked in one sum
        const at = steps.findIndex(s => (c.money === undefined || Math.abs(s.money - c.money) <= 1) && (c.region === undefined || s.region === c.region || (s.region === null && last?.region === c.region)) && (c.more ?? []).every(x => s.more.includes(x)) && (c.less === undefined || s.less.includes(c.less)));
        if (at < 0) wrong.push(`${text}: no such step among ${JSON.stringify(steps).slice(0, 400)}`); else steps.splice(at, 1);
      }
      const total = night.reduce((n, x) => n + x.money, 0); // the interest on older loans is taken in the same step
      if (night.length && !steps.some(s => Math.abs(s.money - total) <= 1 || Math.abs(s.money + s.interest - total) <= 1)) wrong.push(`${night.map(x => x.text).join(' | ')}: together ${total}, no such step among ${JSON.stringify(steps).slice(0, 400)}`);
      steps.length = 0;
      return { claims, wrong };
    },
  };
}
