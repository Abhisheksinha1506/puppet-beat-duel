// Puppet Beat Duel — simulation core (headless-testable)
// Rhythm rules: notes resolve by |songTime - note.time| windows;
// misses drain health, hits restore it; opponent strumline is CPU
// auto-hit (per ai-and-behavior doc). Song end -> results/fail.

(function (root) {
'use strict';
const D = root.JII_DATA;
const CH = root.JII_CHARTS;

function newGame() {
  return {
    scene: 'menu',           // menu | play | results | fail
    songId: null,
    songTime: 0,             // ms, driven by audio clock in game.js / manually in tests
    notes: [],               // player notes: {t,id,sLen,hit,miss,judged}
    oppNotes: [],            // opponent notes: {t,id,sLen,hit}
    receptors: [false, false, false, false],  // key-press visual state
    health: D.HEALTH.start,
    score: 0, combo: 0, maxCombo: 0,
    counts: { perfect: 0, good: 0, miss: 0 },
    lastJudge: '', lastJudgeT: 0,
    songEndT: 0,
    ended: false,
  };
}

function loadSong(s, songId) {
  const meta = D.SONGS[songId];
  const ch = CH[songId];
  if (!meta || !ch) return false;
  s.songId = songId;
  s.songTime = -1200;       // lead-in
  s.notes = ch.player.map(n => ({ t: n[0], id: n[1], sLen: n[2], hit: false, judged: false }));
  s.oppNotes = ch.opponent.map(n => ({ t: n[0], id: n[1], sLen: n[2], hit: false }));
  s.health = D.HEALTH.start;
  s.score = 0; s.combo = 0; s.maxCombo = 0;
  s.counts = { perfect: 0, good: 0, miss: 0 };
  s.scene = 'play';
  s.ended = false; s.songEndT = 0;
  return true;
}

function press(s, dirId) {
  // returns judgment or null
  if (s.scene !== 'play') return null;
  s.receptors[dirId] = true;
  // find nearest unjudged player note on this lane within window
  let best = null, bestDt = Infinity;
  for (const n of s.notes) {
    if (n.id !== dirId || n.judged) continue;
    const dt = s.songTime - n.t;
    if (Math.abs(dt) <= D.TIMING.good && Math.abs(dt) < Math.abs(bestDt)) {
      best = n; bestDt = dt;
    }
  }
  if (best) {
    best.judged = true; best.hit = true;
    const perfect = Math.abs(bestDt) <= D.TIMING.perfect;
    judge(s, perfect ? 'perfect' : 'good');
    return perfect ? 'perfect' : 'good';
  }
  // stray press = small penalty? FOUR-ARROW doesn't penalize stray taps much; keep combo-safe
  return 'none';
}

function release(s, dirId) { s.receptors[dirId] = false; }

function judge(s, kind) {
  s.counts[kind]++;
  s.combo++;
  s.maxCombo = Math.max(s.maxCombo, s.combo);
  s.score += (kind === 'perfect' ? 350 : 200) + Math.min(s.combo, 100) * 2;
  s.health = Math.min(D.HEALTH.max, Math.max(D.HEALTH.min, s.health + (kind === 'perfect' ? 2.6 : 1.6)));
  s.lastJudge = kind === 'perfect' ? 'PERFECT!' : 'GOOD';
  s.lastJudgeT = 0.6;
}

function missNote(s, n) {
  n.judged = true;
  s.counts.miss++;
  s.combo = 0;
  s.health = Math.max(0, s.health - D.HEALTH.missLoss);
  s.lastJudge = 'MISS';
  s.lastJudgeT = 0.6;
  if (s.health <= 0) { s.health = 0; endFail(s); }
}

function endFail(s) {
  s.scene = 'fail';
  s.ended = true;
}

function accuracy(s) {
  const total = s.counts.perfect + s.counts.good + s.counts.miss;
  if (!total) return 0;
  return (s.counts.perfect + s.counts.good * 0.6) / total;
}

function rank(s) {
  const a = accuracy(s);
  if (a >= 0.95) return 'S';
  if (a >= 0.9) return 'A';
  if (a >= 0.8) return 'B';
  return 'C';
}

function update(s, dtMs) {
  if (s.scene !== 'play' || s.ended) return;
  s.songTime += dtMs;
  if (s.lastJudgeT > 0) s.lastJudgeT -= dtMs / 1000;

  // CPU opponent: auto-hit notes as song time passes (per docs)
  for (const n of s.oppNotes) {
    if (!n.hit && s.songTime >= n.t) n.hit = true;
  }

  // player notes: hit window passed -> miss
  for (const n of s.notes) {
    if (!n.judged && s.songTime > n.t + D.TIMING.missLate) missNote(s, n);
    if (s.scene !== 'play') return;
  }

  // song end: last note time + 2.5s tail
  if (!s.notes.length) { endResults(s); return; }
  const lastT = s.notes[s.notes.length - 1].t;
  if (s.songTime > lastT + 2500) endResults(s);
}

function endResults(s) {
  s.scene = 'results';
  s.ended = true;
  s.songEndT = s.songTime;
}

root.JII_SIM = { newGame, loadSong, press, release, update, accuracy, rank, judge, missNote };
})(typeof window !== 'undefined' ? window : globalThis);
