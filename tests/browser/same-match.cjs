// The same deal and the same presses on a computer four times slower: the match has to be the same, to the dollar. Once at the instant pace under Classic
// rules, once at the calm pace on a contested map, where the rival's turn is a scene with pauses. tools/speed.cjs plays it.
//   node tests/browser/same-match.cjs [days, usually 6]
const path = require('path'), { spawn } = require('child_process'), days = process.argv[2] || '6', PAGE = process.env.GAME_PAGE || path.join(__dirname, '../../release/australia-game.html');
const play = args => new Promise(done => { let text = ''; const child = spawn(process.execPath, [path.join(__dirname, '../../tools/speed.cjs'), PAGE, '--deal', '4242', '--days', days, ...args], { env: process.env }); for (const s of [child.stdout, child.stderr]) s.on('data', d => { text += d; }); child.on('close', code => done({ code, trail: (/trail (\w+): (.*)/.exec(text) || []).slice(1), errors: (/errors: .*/.exec(text) || [''])[0], text })); });
(async () => {
  const problems = [], facts = [];
  for (const [name, args] of [['Classic, instant', []], ['contested, calm', ['--contested', '--pace', 'normal']]]) {
    const [usual, slow] = await Promise.all([play(args), play([...args, '--slow', '4'])]);
    if (usual.code === 3) { console.log(usual.text.trim()); process.exit(3); }
    for (const one of [usual, slow]) if (one.errors || one.trail.length !== 2) problems.push(`${name}: ${one.errors || one.text.trim().split('\n').at(-1)}`);
    if (usual.trail[0] !== slow.trail[0]) problems.push(`${name}: ${usual.trail.join(' ')}, slowed down ${slow.trail.join(' ')}`); facts.push(`${name} ${usual.trail.join(' ')}`);
  }
  console.log(`${problems.length ? 'FAIL' : 'PASS'} the same match on a slow computer: ${facts.join('; ')}`); for (const p of problems) console.log(`  - ${p}`); process.exit(problems.length ? 1 : 0);
})();
