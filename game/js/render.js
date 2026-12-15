// Puppet Beat Duel — canvas renderer.
// A little puppet theatre: velvet curtains, footlights and a spotlight
// over a stage that changes with the song (violet static screens, or an
// overgrown mud garden). The opponent is a string puppet that dances on
// its strings, the player a hooded singer with a microphone; both pulse
// to the beat. Arrows are glossy and outlined, receptors light up when
// pressed, judgments pop, and a health bar with face icons tips between
// the two. Reads the state and draws it; it never changes the rules.
//
// Positions are in CSS pixels, as before, because game.js picks a song
// from where the menu is clicked as a fraction of the window height.
(function (root) {
'use strict';
const D = root.JII_DATA;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const TAU = Math.PI * 2;
const FONT = "'Trebuchet MS',Verdana,sans-serif";
const MAX_RATIO = 2;
const calmQuery = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

const LANE_X = [0.32, 0.42, 0.52, 0.62];   // fractions of width
const RECEPTOR_Y = 0.86;                  // player receptors near bottom
const OPP_RECEPTOR_Y = 0.14;              // opponent receptors near top
const MENU_ROWS = [[0.48, 0.56, 'violetstatic'], [0.59, 0.67, 'overgrowth']];   // game.js's click bands
const look = { last: 0, judgeKey: '', pop: 0 };

/** Kept for game.js; the canvas is sized every frame in draw(). */
function resize() {}

function begin() {
  const ratio = Math.min(MAX_RATIO, root.devicePixelRatio || 1);
  const cw = canvas.clientWidth, ch = canvas.clientHeight;
  const pw = Math.max(1, Math.round(cw * ratio)), ph = Math.max(1, Math.round(ch * ratio));
  if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
  const v = FX.view, now = performance.now() / 1000;
  v.dt = Math.min(0.05, look.last ? now - look.last : 0); look.last = now;
  v.t += v.dt; v.calm = calmQuery.matches;
  v.k = ratio; v.x = 0; v.y = 0; v.w = cw; v.h = ch;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  return { v, cw, ch };
}

function noteY(noteT, s, isPlayer) {
  const song = D.SONGS[s.songId];
  const frac = (noteT - s.songTime) / song.approachMs;          // 1 -> 0 at receptor
  if (isPlayer) return RECEPTOR_Y * canvas.clientHeight + frac * canvas.clientHeight * 0.55;
  return OPP_RECEPTOR_Y * canvas.clientHeight - frac * canvas.clientHeight * 0.4;
}

// ---------- stage ----------
function stage(meta, cw, ch, t, beat) {
  const violet = meta.stage === 'violetstatic';
  ctx.fillStyle = FX.fade(ctx, 0, 0, 0, ch, violet ? ['#1a0f33', '#2c1a52', '#120a22'] : ['#1f140a', '#3b2610', '#140c05']);
  ctx.fillRect(0, 0, cw, ch);
  if (violet) {                                                    // flickering static screens on the back wall
    for (let i = 0; i < 5; i++) {
      const x = cw * (0.1 + i * 0.2) - 50, y = ch * 0.27;
      FX.box(ctx, x, y, 100, 70, 8); FX.ink(ctx, '#0b0714', 3, '#4a3a6a');
      ctx.save(); FX.box(ctx, x + 6, y + 6, 88, 58, 5); ctx.clip();
      for (let k = 0; k < 40; k++) { ctx.fillStyle = `rgba(${180 + (k % 3) * 25},${150 + (k % 5) * 15},255,${FX.view.calm ? 0.15 : Math.random() * 0.4})`; ctx.fillRect(x + 6, y + 6 + k * 1.5, 88, 1.5); }
      ctx.restore();
    }
  } else {                                                         // overgrown garden wall
    for (let i = 0; i < 26; i++) {
      const x = FX.rnd(i) * cw, h = ch * (0.25 + FX.rnd(i * 3) * 0.3);
      ctx.strokeStyle = i % 2 ? '#2e4a1a' : '#3f6a22'; ctx.lineWidth = 6 + FX.rnd(i * 5) * 8;
      ctx.beginPath(); ctx.moveTo(x, ch * 0.75); ctx.quadraticCurveTo(x + 40 * Math.sin(i), ch * 0.75 - h / 2, x + 20 * Math.cos(i), ch * 0.75 - h); ctx.stroke();
      FX.disc(ctx, x + 20 * Math.cos(i), ch * 0.75 - h, 14); ctx.fillStyle = i % 3 ? '#5c8a2e' : '#8bc34a'; ctx.fill();
    }
  }
  // stage floor
  ctx.fillStyle = FX.fade(ctx, 0, ch * 0.72, 0, ch, violet ? ['#3a2a1e', '#20150e'] : ['#4a3018', '#2a1a0c']); ctx.fillRect(0, ch * 0.72, cw, ch * 0.28);
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1;
  for (let i = 0; i < 18; i++) { const x = cw / 2 + (i - 9) * cw * 0.09; ctx.beginPath(); ctx.moveTo(x, ch * 0.72); ctx.lineTo(cw / 2 + (x - cw / 2) * 2.2, ch); ctx.stroke(); }
  // spotlights that pulse on the beat
  for (const [x, col] of [[cw * 0.14, violet ? '#b388ff' : '#ffcc80'], [cw * 0.86, '#ff8a80']]) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.18 + beat * 0.12;
    const g = ctx.createLinearGradient(0, 0, 0, ch * 0.8); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; FX.poly(ctx, [x - 20, 0, x + 20, 0, x + 110, ch * 0.78, x - 110, ch * 0.78]); ctx.fill(); ctx.restore();
    FX.disc(ctx, x, ch * 0.76, 110, 22); ctx.fillStyle = `rgba(255,255,255,${0.08 + beat * 0.05})`; ctx.fill();
  }
  // curtains and valance
  for (const side of [-1, 1]) {
    const w = cw * 0.075;
    for (let i = 0; i < 5; i++) {                                    // five velvet folds
      const rx = side < 0 ? i * w / 5 : cw - (i + 1) * w / 5;
      ctx.fillStyle = FX.fade(ctx, rx, 0, rx + w / 5, 0, ['#5a0d16', '#a3182a', '#5a0d16']);
      ctx.fillRect(rx, 0, w / 5 + 1, ch);
    }
  }
  ctx.fillStyle = FX.fade(ctx, 0, 0, 0, 44, ['#8a1424', '#5a0d16']); ctx.fillRect(0, 0, cw, 40);
  for (let x = 0; x < cw; x += 40) { FX.disc(ctx, x + 20, 40, 20, 10); ctx.fillStyle = '#7a1120'; ctx.fill(); }
  ctx.fillStyle = '#d4a637'; ctx.fillRect(0, 38, cw, 3);
  // footlights
  for (let x = cw * 0.08; x < cw * 0.95; x += cw * 0.06) { FX.glow(ctx, x, ch - 4, 26, '#ffe082', 0.35 + beat * 0.15); }
}

function puppet(cx, cy, color, singing, t, beat) {
  const sway = FX.view.calm ? 0 : Math.sin(t * 2.2) * 8 + (singing ? Math.sin(t * 14) * 6 : 0);
  const hop = beat * 6 + (singing ? 4 : 0);
  ctx.strokeStyle = 'rgba(230,230,240,.5)'; ctx.lineWidth = 1;                   // strings to the control bar
  const bar = [cx + sway * 0.5, cy - 230];
  const joints = [[cx - 30 + sway, cy - 60 - hop], [cx + 30 + sway, cy - 60 - hop], [cx + sway, cy - 108 - hop], [cx - 16 + sway * 0.6, cy + 10], [cx + 16 + sway * 0.6, cy + 10]];
  for (const [jx, jy] of joints) { ctx.beginPath(); ctx.moveTo(bar[0] + (jx - cx) * 1.2, bar[1]); ctx.lineTo(jx, jy); ctx.stroke(); }
  FX.box(ctx, bar[0] - 60, bar[1] - 5, 120, 10, 4); FX.ink(ctx, '#6d4c41', 1.5, '#2b1a10');
  FX.box(ctx, bar[0] - 4, bar[1] - 30, 8, 60, 3); FX.ink(ctx, '#6d4c41', 1.5, '#2b1a10');
  ctx.save(); ctx.translate(cx + sway * 0.7, cy - hop);
  FX.shadow(ctx, 0, 40 + hop, 40, 9, 0.35);
  for (const s of [-1, 1]) { FX.box(ctx, s * 16 - 6, 0, 12, 38, 6); FX.ink(ctx, '#3b2a4a', 2, '#120a18'); }   // legs
  FX.box(ctx, -28, -74, 56, 80, 18); FX.ink(ctx, FX.fade(ctx, -28, 0, 28, 0, [color, '#ffffff22', color]), 2.5, '#120a18');
  for (let i = 0; i < 3; i++) { FX.disc(ctx, 0, -56 + i * 18, 4); ctx.fillStyle = '#ffd54f'; ctx.fill(); }         // buttons
  for (const s of [-1, 1]) {                                                    // floppy arms
    const a = s * (0.6 + (singing ? Math.sin(t * 12 + s) * 0.6 : Math.sin(t * 2) * 0.15));
    ctx.save(); ctx.translate(s * 26, -64); ctx.rotate(a); FX.box(ctx, -5, 0, 10, 46, 5); FX.ink(ctx, color, 2, '#120a18');
    FX.disc(ctx, 0, 48, 8); FX.ink(ctx, '#f3e5f5', 2, '#120a18'); ctx.restore();
  }
  FX.disc(ctx, 0, -104, 30, 28); FX.ink(ctx, '#f3e5f5', 2.5, '#120a18');                                       // wooden head
  ctx.strokeStyle = '#120a18'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-14, -90); ctx.lineTo(-14, -78); ctx.moveTo(14, -90); ctx.lineTo(14, -78); ctx.stroke();   // jaw seams
  FX.box(ctx, -14, -92 + (singing ? 6 : 0), 28, 12, 4); FX.ink(ctx, '#d7ccc8', 1.5, '#120a18');                 // hinged jaw
  for (const s of [-1, 1]) { FX.disc(ctx, s * 11, -110, 7.5); FX.ink(ctx, '#fff', 1.5, '#120a18'); FX.disc(ctx, s * 11 + 1, -109, 3.5); ctx.fillStyle = '#7c4dff'; ctx.fill(); }
  ctx.fillStyle = '#ef5350'; FX.disc(ctx, -20, -96, 5, 3); ctx.fill(); FX.disc(ctx, 20, -96, 5, 3); ctx.fill();
  ctx.fillStyle = '#4527a0'; FX.disc(ctx, 0, -130, 26, 10); ctx.fill();                                         // little cap
  ctx.restore();
}
function singer(cx, cy, color, singing, t, beat) {
  const bob = FX.view.calm ? 0 : (singing ? Math.sin(t * 14) * 5 : Math.sin(t * 2.4) * 3) + beat * 5;
  ctx.save(); ctx.translate(cx, cy + bob * 0.4);
  FX.shadow(ctx, 0, 40, 44, 10, 0.35);
  for (const s of [-1, 1]) { FX.box(ctx, s * 16 - 8, 2, 16, 36, 6); FX.ink(ctx, '#263238', 2, '#0a0d10'); FX.box(ctx, s * 16 - 11, 32, 22, 10, 5); FX.ink(ctx, '#fafafa', 1.5, '#0a0d10'); }
  FX.box(ctx, -32, -80 - bob, 64, 88 + bob, 22); FX.ink(ctx, FX.fade(ctx, 0, -80, 0, 8, [color, '#5a1010']), 2.5, '#0a0d10');   // hoodie
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-6, -60 - bob); ctx.lineTo(-8, -40 - bob); ctx.moveTo(6, -60 - bob); ctx.lineTo(8, -40 - bob); ctx.stroke();
  const armA = singing ? -1.9 + Math.sin(t * 12) * 0.15 : -0.6;                  // mic arm
  ctx.save(); ctx.translate(-26, -66 - bob); ctx.rotate(armA); FX.box(ctx, -6, 0, 12, 44, 6); FX.ink(ctx, color, 2, '#0a0d10');
  FX.box(ctx, -4, 40, 8, 18, 3); FX.ink(ctx, '#424242', 1.5, '#000'); FX.disc(ctx, 0, 60, 8); FX.ink(ctx, '#9e9e9e', 1.5, '#000'); ctx.restore();
  FX.disc(ctx, 0, -110 - bob, 32, 30); FX.ink(ctx, color, 2.5, '#0a0d10');                                       // hood
  FX.disc(ctx, 0, -106 - bob, 22, 20); FX.ink(ctx, '#f1c9a5', 2, '#0a0d10');                                     // face
  ctx.fillStyle = '#263238'; ctx.beginPath(); ctx.arc(0, -120 - bob, 23, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();   // fringe
  for (const s of [-1, 1]) { FX.disc(ctx, s * 8, -106 - bob, 3, singing ? 2 : 3.5); ctx.fillStyle = '#212121'; ctx.fill(); }
  if (singing) { FX.disc(ctx, 0, -94 - bob, 5, 6); ctx.fillStyle = '#4e1a1a'; ctx.fill(); }
  else { ctx.strokeStyle = '#4e1a1a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -98 - bob, 5, 0.3, Math.PI - 0.3); ctx.stroke(); }
  ctx.restore();
  if (singing && !FX.view.calm) for (let i = 0; i < 2; i++) {
    const k = (t * 1.2 + i * 0.5) % 1;
    ctx.globalAlpha = 1 - k; FX.text(ctx, '♪', cx - 70 - k * 30, cy - 150 - k * 60, { size: 22, weight: 900, font: FONT, color: '#fff' }); ctx.globalAlpha = 1;
  }
}

// ---------- arrows ----------
function arrowPath(s, dir) {
  ctx.save(); ctx.rotate([Math.PI, Math.PI / 2, -Math.PI / 2, 0][dir]);
  ctx.beginPath();
  ctx.moveTo(s * 0.5, 0); ctx.lineTo(0, -s * 0.46); ctx.lineTo(0, -s * 0.2); ctx.lineTo(-s * 0.46, -s * 0.2);
  ctx.lineTo(-s * 0.46, s * 0.2); ctx.lineTo(0, s * 0.2); ctx.lineTo(0, s * 0.46); ctx.closePath();
  ctx.restore();
}
function arrow(cx, cy, size, dir, color, alpha) {
  ctx.save(); ctx.translate(cx, cy); ctx.globalAlpha = alpha == null ? 1 : alpha;
  arrowPath(size, dir);
  ctx.fillStyle = FX.fade(ctx, 0, -size / 2, 0, size / 2, ['#ffffff', color, color]);
  ctx.lineWidth = size * 0.09; ctx.strokeStyle = '#0d0a14'; ctx.stroke(); ctx.fill();
  ctx.lineWidth = size * 0.035; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.stroke();
  ctx.restore();
}
function receptor(cx, cy, size, dir, color, active, dim) {
  if (active) FX.glow(ctx, cx, cy, size * 0.9, color, 0.6);
  ctx.save(); ctx.translate(cx, cy); if (active) ctx.scale(0.9, 0.9);
  arrowPath(size, dir);
  ctx.fillStyle = active ? color : dim ? 'rgba(120,110,140,.25)' : 'rgba(20,16,30,.65)'; ctx.fill();
  ctx.lineWidth = size * 0.07; ctx.strokeStyle = active ? '#fff' : dim ? 'rgba(170,160,190,.6)' : color; ctx.stroke();
  ctx.restore();
}

function draw(s, now) {
  const { v, cw, ch } = begin();
  const meta = D.SONGS[s.songId] || D.SONGS.violetstatic;
  const t = v.t;
  const beatLen = 60000 / meta.bpm, phase = s.scene === 'play' ? ((s.songTime % beatLen) + beatLen) % beatLen / beatLen : (t * meta.bpm / 60) % 1;
  const beat = v.calm ? 0 : Math.pow(1 - phase, 3);
  stage(meta, cw, ch, t, beat);
  if (s.scene === 'menu') { drawMenu(s, cw, ch, t, beat); return; }

  const oppSinging = s.oppNotes.some(n => !n.hit && Math.abs(n.t - s.songTime) < 120) || s.oppNotes.some(n => n.hit && Math.abs(n.t - s.songTime) < 200);
  const playerSinging = s.notes.some(n => n.hit && !n.judgedMiss && Math.abs(n.t - s.songTime) < 200);
  puppet(cw * 0.14, ch * 0.62, meta.stage === 'violetstatic' ? '#9575cd' : '#8d6e3a', oppSinging, t, beat);
  singer(cw * 0.86, ch * 0.62, '#c62828', playerSinging, t, beat);

  const laneW = cw * 0.09;
  // lane strip behind the arrows
  ctx.fillStyle = 'rgba(8,6,14,.35)'; FX.box(ctx, LANE_X[0] * cw - laneW * 0.6, 50, (LANE_X[3] - LANE_X[0]) * cw + laneW * 1.2, ch - 70, 16); ctx.fill();
  for (let i = 0; i < 4; i++) {
    const x = LANE_X[i] * cw;
    receptor(x, OPP_RECEPTOR_Y * ch, laneW * 0.66, i, D.DIRS[i].color, false, true);
    receptor(x, RECEPTOR_Y * ch, laneW * 0.72, i, D.DIRS[i].color, s.receptors[i], false);
  }
  for (const n of s.notes) {
    if (n.judged) continue;
    const y = noteY(n.t, s, true);
    if (y < -60 || y > ch + 60) continue;
    const x = LANE_X[n.id] * cw;
    if (n.sLen > 0) {
      const tail = (n.sLen / 1000) * (ch * 0.55 / (meta.approachMs / 1000));
      FX.box(ctx, x - laneW * 0.11, y, laneW * 0.22, tail, laneW * 0.11); FX.ink(ctx, D.DIRS[n.id].color + 'aa', 1.5, '#0d0a14');
    }
    arrow(x, y, laneW * 0.72, n.id, D.DIRS[n.id].color, 1);
  }
  for (const n of s.oppNotes) {
    const y = noteY(n.t, s, false);
    if (y < -60 || y > ch + 60) continue;
    const x = LANE_X[n.id] * cw;
    if (n.hit && y > OPP_RECEPTOR_Y * ch - 4) { FX.glow(ctx, x, OPP_RECEPTOR_Y * ch, laneW * 0.6, '#b388ff', 0.5); continue; }
    arrow(x, y, laneW * 0.66, n.id, '#9e95b5', n.hit ? 0.35 : 0.9);
  }

  // health bar with face icons
  const bw = Math.min(cw * 0.5, 620), bh = 18, bx = cw / 2 - bw / 2, by = 58;
  const hp = s.health / D.HEALTH.max;
  FX.box(ctx, bx, by, bw, bh, 9); FX.ink(ctx, '#7e57c2', 2.5, '#0d0a14');
  ctx.save(); FX.box(ctx, bx + 2, by + 2, bw - 4, bh - 4, 7); ctx.clip();
  ctx.fillStyle = FX.fade(ctx, 0, by, 0, by + bh, ['#ff8a80', '#c62828']); ctx.fillRect(bx + bw * (1 - hp), by, bw * hp, bh);
  ctx.restore();
  const ix = bx + bw * (1 - hp);
  for (const [dx, col, mine] of [[-18, '#9575cd', false], [18, '#c62828', true]]) {
    const winning = mine ? hp > 0.7 : hp < 0.3, losing = mine ? hp < 0.3 : hp > 0.7;
    FX.disc(ctx, ix + dx, by + bh / 2, 18 * (1 + beat * 0.12)); FX.ink(ctx, col, 2.5, '#0d0a14');
    FX.text(ctx, losing ? '×_×' : winning ? '^‿^' : '•‿•', ix + dx, by + bh / 2 + 4, { size: 10, weight: 900, font: FONT, color: '#fff' });
  }
  // score and combo
  FX.text(ctx, `Score ${s.score}`, bx - 30, by + bh / 2 + 5.5, { size: 15, weight: 900, font: FONT, align: 'right', color: '#fff', line: '#0d0a14', width: 4 });
  FX.text(ctx, `Combo ${s.combo}`, bx + bw + 30, by + bh / 2 + 5.5, { size: 15, weight: 900, font: FONT, align: 'left', color: '#fff', line: '#0d0a14', width: 4 });
  if (s.lastJudgeT > 0) {
    const key = s.lastJudge + s.score + s.counts.miss;
    if (key !== look.judgeKey) { look.judgeKey = key; look.pop = 1; }
    look.pop = Math.max(0, look.pop - v.dt * 6);
    const col = s.lastJudge === 'MISS' ? '#ff5252' : s.lastJudge === 'PERFECT!' ? '#ffd740' : '#80d8ff';
    ctx.globalAlpha = Math.min(1, s.lastJudgeT * 3);
    FX.text(ctx, s.lastJudge, cw / 2, ch * 0.7 - (1 - Math.min(1, s.lastJudgeT * 2)) * 14, { size: 38 * (1 + look.pop * 0.3), weight: 900, font: FONT, color: col, line: '#0d0a14', width: 6 });
    ctx.globalAlpha = 1;
  }
  if (s.combo >= 10) FX.text(ctx, String(s.combo), cw / 2, ch * 0.78, { size: 34 * (1 + beat * 0.1), weight: 900, font: FONT, color: meta.color, line: '#0d0a14', width: 6 });
  // song progress
  const prog = Math.max(0, Math.min(1, s.songTime / meta.durationMs));
  FX.bar(ctx, bx, ch - 26, bw, 12, prog, [meta.color, '#5d4037']);
  FX.text(ctx, meta.name, cw / 2, ch - 31, { size: 12, weight: 900, font: FONT, color: '#fff', line: '#0d0a14', width: 3 });

  if (s.scene === 'results') drawResults(s, cw, ch, meta);
  if (s.scene === 'fail') drawFail(s, cw, ch);
}

function drawMenu(s, cw, ch, t, beat) {
  ctx.fillStyle = 'rgba(8,4,16,.45)'; ctx.fillRect(0, 0, cw, ch);
  puppet(cw * 0.16, ch * 0.72, '#9575cd', false, t, beat);
  singer(cw * 0.84, ch * 0.72, '#c62828', false, t, beat);
  FX.text(ctx, 'PUPPET BEAT', cw / 2, ch * 0.25, { size: Math.min(72, cw / 12), weight: 900, font: FONT, color: '#ffd740', line: '#1a0f33', width: 10 });
  FX.text(ctx, 'DUEL', cw / 2, ch * 0.25 + Math.min(58, cw / 15), { size: Math.min(52, cw / 16), weight: 900, font: FONT, color: '#ff5252', line: '#1a0f33', width: 8 });
  FX.text(ctx, 'Stage Edition (in development) — rhythm game', cw / 2, ch * 0.4, { size: 15, weight: 700, font: FONT, color: '#d1c4e9' });
  FX.text(ctx, 'SELECT SONG', cw / 2, ch * 0.455, { size: 16, weight: 900, font: FONT, color: '#fff' });
  MENU_ROWS.forEach(([y0, y1, id], i) => {
    const m = D.SONGS[id], y = ch * y0, h = ch * (y1 - y0), w = Math.min(520, cw * 0.6);
    FX.box(ctx, cw / 2 - w / 2, y, w, h, 14); FX.ink(ctx, 'rgba(20,12,34,.88)', 2.5, m.color);
    FX.disc(ctx, cw / 2 - w / 2 + 26, y + h / 2, 14); FX.ink(ctx, m.color, 2, '#0d0a14');
    FX.text(ctx, String(i + 1), cw / 2 - w / 2 + 26, y + h / 2 + 5.5, { size: 15, weight: 900, font: FONT, color: '#0d0a14' });
    FX.text(ctx, `${m.name}`, cw / 2 - w / 2 + 52, y + h * 0.45, { size: 19, weight: 900, font: FONT, align: 'left', color: '#fff' });
    FX.text(ctx, `${m.opponent} vs ${m.playerChar}`, cw / 2 - w / 2 + 52, y + h * 0.8, { size: 12, weight: 700, font: FONT, align: 'left', color: '#b0a6c8' });
    FX.text(ctx, `${m.bpm} BPM · Hard`, cw / 2 + w / 2 - 16, y + h * 0.58, { size: 13, weight: 900, font: FONT, align: 'right', color: m.color === '#6E3800' ? '#d7a86e' : m.color });
  });
  FX.text(ctx, 'Click a song or press 1 / 2 · arrows or WASD to play', cw / 2, ch * 0.74, { size: 14, weight: 700, font: FONT, color: '#ffe0b2' });
  FX.text(ctx, 'Two puppets. Four arrows.', cw / 2, ch * 0.79, { size: 13, weight: 700, font: FONT, color: '#9e8fb8' });
}

function card(cw, ch, color) {
  const w = Math.min(620, cw - 40), h = 300;
  FX.box(ctx, cw / 2 - w / 2, ch * 0.42 - h / 2, w, h, 20); FX.ink(ctx, 'rgba(16,10,28,.94)', 3, color);
  return ch * 0.42 - h / 2;
}
function drawResults(s, cw, ch) {
  ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, 0, cw, ch);
  const top = card(cw, ch, '#ffd740');
  FX.text(ctx, 'RANK', cw / 2, top + 50, { size: 18, weight: 900, font: FONT, color: '#d1c4e9' });
  FX.text(ctx, root.JII_SIM.rank(s), cw / 2, top + 128, { size: 96, weight: 900, font: FONT, color: '#ffd740', line: '#0d0a14', width: 10 });
  FX.text(ctx, `Score ${s.score}   ·   Max combo ${s.maxCombo}`, cw / 2, top + 178, { size: 18, weight: 900, font: FONT, color: '#fff' });
  FX.text(ctx, `Perfect ${s.counts.perfect}   Good ${s.counts.good}   Miss ${s.counts.miss}   Acc ${(root.JII_SIM.accuracy(s) * 100).toFixed(1)}%`, cw / 2, top + 210, { size: 15, weight: 700, font: FONT, color: '#d1c4e9', fit: Math.min(580, cw - 60) });
  FX.text(ctx, 'Press Enter for menu · 1 / 2 to replay', cw / 2, top + 262, { size: 15, weight: 900, font: FONT, color: '#ffe0b2' });
}
function drawFail(s, cw, ch) {
  ctx.fillStyle = 'rgba(40,0,10,.6)'; ctx.fillRect(0, 0, cw, ch);
  const top = card(cw, ch, '#ff5252');
  FX.text(ctx, 'GAME OVER', cw / 2, top + 110, { size: 64, weight: 900, font: FONT, color: '#ff5252', line: '#0d0a14', width: 8 });
  FX.text(ctx, `Score ${s.score} — the opponent won this round`, cw / 2, top + 162, { size: 17, weight: 700, font: FONT, color: '#e0e0e0' });
  FX.text(ctx, 'Press Enter for menu · 1 / 2 to retry', cw / 2, top + 232, { size: 15, weight: 900, font: FONT, color: '#ffe0b2' });
}

root.JII_RENDER = { draw, resize };
})(typeof window !== 'undefined' ? window : globalThis);
