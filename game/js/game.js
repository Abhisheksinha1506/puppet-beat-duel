// Puppet Beat Duel — shell: menu, input, procedural audio clock
(function () {
'use strict';
const SIM = window.JII_SIM;
const R = window.JII_RENDER;
const D = window.JII_DATA;
const s = SIM.newGame();
const canvas = document.getElementById('game');

let audio = null;       // {ctx, startTime, timer}

// --- procedural chiptune: kick on beats, hat offbeats, bassline ---
function startAudio(songId) {
  stopAudio();
  const meta = D.SONGS[songId];
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  const ctx = new AC();
  const beatMs = 60000 / meta.bpm;
  const startAt = ctx.currentTime + 0.15;
  let step = 0;

  function kick(t) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
    g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.2);
  }
  function hat(t) {
    const b = ctx.createBuffer(1, 2205, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = ctx.createBufferSource(); src.buffer = b;
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 6000;
    const g = ctx.createGain(); g.gain.value = 0.12;
    src.connect(f).connect(g).connect(ctx.destination); src.start(t);
  }
  function bass(t, freq) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'square'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.14, t); g.gain.exponentialRampToValueAtTime(0.001, t + beatMs / 500);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + beatMs / 400);
  }
  const bassline = [55, 55, 65.4, 55, 49, 49, 58.3, 65.4]; // A minor-ish
  let nextT = startAt;
  const horizon = ctx.currentTime + 0.5;
  const timer = setInterval(() => {
    while (nextT < ctx.currentTime + 0.4) {
      const step16 = step % 16;
      if (step16 % 4 === 0) kick(nextT);
      if (step16 % 4 === 2) hat(nextT);
      if (step16 % 2 === 0) bass(nextT, bassline[(step / 2) % 8 | 0]);
      nextT += beatMs / 4 / 1000;
      step++;
    }
  }, 80);
  audio = { ctx, startAt, timer, meta };
}

function stopAudio() {
  if (audio) { clearInterval(audio.timer); audio.ctx.close(); audio = null; }
}

function songTimeNow() {
  if (!audio) return s.songTime;
  return (audio.ctx.currentTime - audio.startAt) * 1000;
}

function beginSong(songId) {
  loop.audioDone = false;
  SIM.loadSong(s, songId);
  s.songTime = -1200;
  startAudio(songId);
}

// --- input ---
const KEYMAP = { arrowleft: 0, a: 0, arrowdown: 1, s: 1, arrowup: 2, w: 2, arrowright: 3, d: 3 };

window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (s.scene === 'menu') {
    loop.audioDone = false;
    if (k === '1' || k === '2') beginSong(k === '1' ? 'violetstatic' : 'overgrowth');
    if (e.key === 'Enter') beginSong('violetstatic');
    return;
  }
  if (s.scene === 'results' || s.scene === 'fail') {
    if (e.key === 'Enter') { s.scene = 'menu'; stopAudio(); }
    if (k === '1') beginSong('violetstatic');
    if (k === '2') beginSong('overgrowth');
    return;
  }
  const dir = KEYMAP[k];
  if (dir !== undefined) { SIM.press(s, dir); e.preventDefault(); }
});
window.addEventListener('keyup', e => {
  const dir = KEYMAP[e.key.toLowerCase()];
  if (dir !== undefined) SIM.release(s, dir);
});

canvas.addEventListener('mousedown', e => {
  if (s.scene !== 'menu') return;
  const r = canvas.getBoundingClientRect();
  const y = e.clientY - r.top;
  const ch = canvas.clientHeight;
  // song rows at ~52% and ~59% height
  if (y > ch * 0.48 && y < ch * 0.56) beginSong('violetstatic');
  else if (y > ch * 0.59 && y < ch * 0.67) beginSong('overgrowth');
});

function loop() {
  loop.audioDone = loop.audioDone || false;
  const now = performance.now();
  const dt = Math.min(0.1, (loop.last ? now - loop.last : 16) / 1000);
  loop.last = now;

  if (s.scene === 'play') {
    // drive song clock from audio when available, else wall clock
    const target = audio ? songTimeNow() : s.songTime + dt * 1000;
    const step = Math.min(100, target - s.songTime);
    if (step > 0) SIM.update(s, step);
    // safety: if audio clock lags (tab throttled), keep sim moving
    if (audio && target - s.songTime > 200) s.songTime = target - 200;
  } else if (audio && (s.scene === 'results' || s.scene === 'fail')) {
    stopAudio();
  }
  // clear one-frame receptor flashes
  if (s.scene === 'play') {
    for (let i = 0; i < 4; i++) {
      // receptors decay: sim sets true on press; clear after short time via timestamp hack
    }
  }
  R.draw(s, now);
  requestAnimationFrame(loop);
}
R.resize();
loop();

window.__JII__ = { state: s, sim: SIM, beginSong };
})();
