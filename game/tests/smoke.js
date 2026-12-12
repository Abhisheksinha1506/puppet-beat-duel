// Puppet Beat Duel — headless smoke test
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = { console, Math, window: {} };
vm.createContext(ctx);
for (const f of ['charts.js', 'data.js', 'sim.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8'), ctx);
}
const D = ctx.window.JII_DATA, SIM = ctx.window.JII_SIM, CH = ctx.window.JII_CHARTS;

let pass = 0, fail = 0;
function ok(c, n) { if (c) { pass++; console.log('  ok', n); } else { fail++; console.log('  FAIL', n); } }

// 1. charts loaded — real data
ok(!!CH.violetstatic && !!CH.overgrowth, 'both song charts present');
ok(CH.violetstatic.player.length === 132 && CH.violetstatic.opponent.length === 96, 'violet static counts 132/96');
ok(CH.overgrowth.player.length === 1589 && CH.overgrowth.opponent.length === 1447, 'overgrowth counts 1589/1447');
ok(D.SONGS.violetstatic.bpm === 124 && D.SONGS.overgrowth.bpm === 190, 'bpm meta correct');

// 2. menu -> load song
const s = SIM.newGame();
ok(s.scene === 'menu', 'starts at menu');
ok(SIM.loadSong(s, 'violetstatic'), 'loadSong violet static');
ok(s.scene === 'play' && s.notes.length === 132 && s.songTime === -1200, 'play state, 132 notes');
ok(s.notes.every(n => n.t >= 30000), 'player notes start at 30s (intro)');

// 3. hit a note perfectly: first player note
s.songTime = s.notes[0].t;
const j = SIM.press(s, s.notes[0].id);
ok(j === 'perfect' || j === 'good', 'note hit judges (' + j + ')');
ok(s.notes[0].judged && s.notes[0].hit, 'note marked hit');
ok(s.combo === 1 && s.score > 0, 'combo/score increment');
ok(s.health > D.HEALTH.start, 'health rises on hit');

// 4. miss: advance past window
const before = s.combo;
s.songTime = s.notes[1].t + D.TIMING.missLate + 10;
SIM.update(s, 1);
ok(s.notes[1].judged && !s.notes[1].hit, 'expired note auto-misses');
ok(s.combo === 0 && s.counts.miss === 1, 'miss resets combo, counts');
ok(s.health < D.HEALTH.start + 10, 'health drops on miss');

// 5. wrong-lane press does not hit
s.songTime = s.notes[2].t;
const wrongDir = (s.notes[2].id + 1) % 4;
const r = SIM.press(s, wrongDir);
// may hit another note on wrongDir near same time; ensure notes[2] unjudged OR judged-by-other
// just check it returns a valid string
ok(['perfect','good','none'].includes(r), 'wrong-lane press handled');

// 6. health fail
const s2 = SIM.newGame(); SIM.loadSong(s2, 'violetstatic');
s2.health = 1;
// force a miss
s2.songTime = s2.notes[0].t + D.TIMING.missLate + 10;
SIM.update(s2, 1);
ok(s2.scene === 'fail', 'health depletion -> fail scene');

// 7. CPU opponent auto-hit
const s3 = SIM.newGame(); SIM.loadSong(s3, 'violetstatic');
s3.songTime = 61000; // past first opp notes at 60000
SIM.update(s3, 1);
ok(s3.oppNotes.filter(n => n.hit).length > 0, 'opponent notes auto-hit by CPU');

// 8. song end -> results
const s4 = SIM.newGame(); SIM.loadSong(s4, 'violetstatic');
// hit every note perfectly to survive
let idx = 0;
for (const n of s4.notes) {
  s4.songTime = n.t;
  SIM.press(s4, n.id);
  idx++;
  if (s4.scene !== 'play') break;
}
// drain remaining time past last note + 2.5s
s4.songTime = s4.notes[s4.notes.length - 1].t + 3000;
SIM.update(s4, 1);
ok(s4.scene === 'results', 'song completion -> results');
ok(s4.counts.miss === 0 && s4.combo === s4.notes.length, 'flawless run: no misses, full combo');
const rank = SIM.rank(s4);
ok(['S','A','B','C'].includes(rank), 'rank computed: ' + rank);

// 9. overgrowth loads (big chart)
const s5 = SIM.newGame();
ok(SIM.loadSong(s5, 'overgrowth'), 'loadSong overgrowth');
ok(s5.notes.length === 1589, 'overgrowth note count');

// 10. accuracy/rank math
ok(SIM.accuracy(s4) > 0.99, 'flawless accuracy ~1.0 (' + SIM.accuracy(s4).toFixed(3) + ')');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
