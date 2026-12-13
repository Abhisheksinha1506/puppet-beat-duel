// Puppet Beat Duel — canvas renderer.
// Concert-stage rhythm game: lit stage with speaker stacks and
// spotlights, puppet fighters with animated mic work, glowing
// strumlines, trail notes, judgment popups, VS health bar.
// Same draw(s, now) API; all timing/geometry unchanged.
(function (root) {
'use strict';
const D = root.JII_DATA;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const LANE_X = [0.32, 0.42, 0.52, 0.62];
const RECEPTOR_Y = 0.86;
const OPP_RECEPTOR_Y = 0.14;

function resize() {
  canvas.width = canvas.clientWidth * devicePixelRatio;
  canvas.height = canvas.clientHeight * devicePixelRatio;
}

function noteY(noteT, s, isPlayer) {
  const song = D.SONGS[s.songId];
  const dt = noteT - s.songTime;
  const approach = song.approachMs;
  const frac = dt / approach;
  if (isPlayer) {
    return RECEPTOR_Y * canvas.clientHeight + frac * canvas.clientHeight * 0.55;
  }
  return OPP_RECEPTOR_Y * canvas.clientHeight - frac * canvas.clientHeight * 0.4;
}

function drawArrow(cx, cy, size, dir, color, alpha) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = alpha == null ? 1 : alpha;
  // glow
  ctx.shadowColor = color; ctx.shadowBlur = 12;
  ctx.fillStyle = color;
  ctx.beginPath();
  const s = size;
  if (dir === 0) { ctx.moveTo(-s * 0.5, 0); ctx.lineTo(s * 0.4, -s * 0.45); ctx.lineTo(s * 0.4, s * 0.45); }
  else if (dir === 1) { ctx.moveTo(0, s * 0.5); ctx.lineTo(-s * 0.45, -s * 0.4); ctx.lineTo(s * 0.45, -s * 0.4); }
  else if (dir === 2) { ctx.moveTo(0, -s * 0.5); ctx.lineTo(-s * 0.45, s * 0.4); ctx.lineTo(s * 0.45, s * 0.4); }
  else { ctx.moveTo(s * 0.5, 0); ctx.lineTo(-s * 0.4, -s * 0.45); ctx.lineTo(-s * 0.4, s * 0.45); }
  ctx.closePath(); ctx.fill();
  ctx.shadowBlur = 0;
  // inner highlight
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  const s2 = s * 0.55;
  if (dir === 0) { ctx.moveTo(-s2 * 0.5, 0); ctx.lineTo(s2 * 0.4, -s2 * 0.45); ctx.lineTo(s2 * 0.4, s2 * 0.45); }
  else if (dir === 1) { ctx.moveTo(0, s2 * 0.5); ctx.lineTo(-s2 * 0.45, -s2 * 0.4); ctx.lineTo(s2 * 0.45, -s2 * 0.4); }
  else if (dir === 2) { ctx.moveTo(0, -s2 * 0.5); ctx.lineTo(-s2 * 0.45, s2 * 0.4); ctx.lineTo(s2 * 0.45, s2 * 0.4); }
  else { ctx.moveTo(s2 * 0.5, 0); ctx.lineTo(-s2 * 0.4, -s2 * 0.45); ctx.lineTo(-s2 * 0.4, s2 * 0.45); }
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawPuppet(cx, cy, opts) {
  // opts: {body, trim, skin, hair, facing(1|-1), singing, t, mic}
  const { body, trim, skin, hair, facing, singing, t, mic } = opts;
  const bob = singing ? Math.sin(t * 0.02) * 9 : Math.sin(t * 0.008) * 3;
  const sway = singing ? Math.sin(t * 0.013) * 0.06 : 0;
  ctx.save();
  ctx.translate(cx, cy + bob);
  ctx.rotate(sway);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(0, 34, 34, 8, 0, 0, 7); ctx.fill();
  // legs
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(-20 * facing, 14, 16, 20); ctx.fillRect(4 * facing, 14, 16, 20);
  ctx.fillStyle = '#1c1420';
  ctx.fillRect(-22 * facing, 30, 20, 8); ctx.fillRect(2 * facing, 30, 20, 8);
  // torso — puppet tunic
  const tg = ctx.createLinearGradient(0, -60, 0, 20);
  tg.addColorStop(0, trim); tg.addColorStop(1, body);
  ctx.fillStyle = tg;
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-30, -62, 60, 82, 10) : ctx.rect(-30, -62, 60, 82); ctx.fill();
  // belt + buttons
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-30, -18, 60, 8);
  ctx.fillStyle = '#d8b060';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-8 + i * 8, -40, 2.5, 0, 7); ctx.fill(); }
  // arms — strum pose
  const armSwing = singing ? Math.sin(t * 0.03) * 6 : Math.sin(t * 0.01) * 3;
  ctx.strokeStyle = body; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-24 * facing, -48); ctx.lineTo(-44 * facing, -30 + armSwing); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(24 * facing, -48); ctx.lineTo(46 * facing, singing ? -78 : -28 - armSwing); ctx.stroke();
  // mic hand
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(46 * facing, singing ? -80 : -30 - armSwing, 7, 0, 7); ctx.fill();
  // head
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(0, -82, 22, 0, 7); ctx.fill();
  // hair / hat per character
  ctx.fillStyle = hair;
  ctx.beginPath(); ctx.arc(0, -88, 21, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  if (mic === 'marlow') { // dark bob haircut
    ctx.fillRect(-22, -96, 12, 26); ctx.fillRect(10, -96, 12, 26);
    ctx.fillStyle = '#c03030'; ctx.fillRect(-24, -66, 48, 8); // headband
  } else { // fuzz hat
    ctx.fillStyle = '#4a3a5a'; ctx.beginPath(); ctx.ellipse(0, -100, 24, 10, 0, Math.PI, 0); ctx.fill();
    ctx.fillRect(-24, -102, 48, 6);
  }
  // eyes
  ctx.fillStyle = '#1c1420';
  ctx.beginPath(); ctx.arc(-7 * facing, -84, 2.6, 0, 7); ctx.arc(7 * facing, -84, 2.6, 0, 7); ctx.fill();
  // mouth — open when singing
  if (singing) {
    ctx.fillStyle = '#5a1c24'; ctx.beginPath(); ctx.ellipse(0, -72 + Math.sin(t * 0.04) * 2, 5, 7, 0, 0, 7); ctx.fill();
  } else {
    ctx.strokeStyle = '#5a3a2a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -76, 6, 0.2, Math.PI - 0.2); ctx.stroke();
  }
  // mic
  const mx = 46 * facing, my = singing ? -84 : -36;
  ctx.strokeStyle = '#333'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(mx, my + 14); ctx.lineTo(mx, my); ctx.stroke();
  ctx.fillStyle = '#888'; ctx.beginPath(); ctx.arc(mx, my - 4, 8, 0, 7); ctx.fill();
  ctx.fillStyle = '#aaa'; ctx.beginPath(); ctx.arc(mx - 2, my - 6, 3, 0, 7); ctx.fill();
  // mic cable
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(mx, my + 14); ctx.quadraticCurveTo(mx + 20 * facing, my + 60, mx + 40 * facing, 40); ctx.stroke();
  ctx.restore();
}

function drawStage(cw, ch, meta, t) {
  const violet = meta.stage === 'violetstatic';
  // backdrop gradient
  const g = ctx.createLinearGradient(0, 0, 0, ch);
  if (violet) { g.addColorStop(0, '#140c26'); g.addColorStop(0.55, '#2a1650'); g.addColorStop(1, '#0c0718'); }
  else { g.addColorStop(0, '#1c0e04'); g.addColorStop(0.55, '#4a2408'); g.addColorStop(1, '#140a04'); }
  ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
  // animated backdrop glow — pulsing rings
  const pulse = 0.5 + 0.5 * Math.sin(t * 0.004);
  const bg2 = ctx.createRadialGradient(cw / 2, ch * 0.4, 10, cw / 2, ch * 0.4, cw * 0.5);
  bg2.addColorStop(0, violet ? `rgba(150,80,255,${0.12 + pulse * 0.1})` : `rgba(255,140,40,${0.12 + pulse * 0.1})`);
  bg2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = bg2; ctx.fillRect(0, 0, cw, ch);
  // equalizer bars along top of stage
  for (let i = 0; i < 24; i++) {
    const bh = 8 + Math.abs(Math.sin(t * 0.006 + i * 0.7)) * 26 * (0.4 + pulse * 0.6);
    ctx.fillStyle = violet ? `rgba(180,120,255,${0.15 + 0.2 * Math.abs(Math.sin(i))})` : `rgba(255,170,80,${0.15 + 0.2 * Math.abs(Math.sin(i))})`;
    ctx.fillRect(cw * 0.25 + i * cw * 0.022, ch * 0.16 - bh, cw * 0.014, bh);
  }
  // speaker stacks left/right
  for (const side of [0.02, 0.94]) {
    const sx = cw * side;
    ctx.fillStyle = '#14101a'; ctx.fillRect(sx, ch * 0.3, cw * 0.04, ch * 0.55);
    for (let i = 0; i < 3; i++) {
      const sy = ch * (0.34 + i * 0.17);
      ctx.fillStyle = '#1e1826'; ctx.beginPath(); ctx.arc(sx + cw * 0.02, sy, cw * 0.013, 0, 7); ctx.fill();
      ctx.fillStyle = '#0a0810'; ctx.beginPath(); ctx.arc(sx + cw * 0.02, sy, cw * 0.009, 0, 7); ctx.fill();
      ctx.fillStyle = '#3a3048'; ctx.beginPath(); ctx.arc(sx + cw * 0.02 - cw * 0.004, sy - cw * 0.004, cw * 0.004, 0, 7); ctx.fill();
    }
  }
  // stage floor
  const fg = ctx.createLinearGradient(0, ch * 0.6, 0, ch);
  fg.addColorStop(0, violet ? '#241448' : '#3a1e0a'); fg.addColorStop(1, '#0a060e');
  ctx.fillStyle = fg; ctx.fillRect(0, ch * 0.6, cw, ch * 0.4);
  // floor light strips
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = violet ? `rgba(150,80,255,${0.1 + 0.08 * Math.sin(t * 0.005 + i)})` : `rgba(255,150,60,${0.1 + 0.08 * Math.sin(t * 0.005 + i)})`;
    ctx.fillRect(cw * (0.2 + i * 0.15), ch * 0.98 - 3, cw * 0.08, 3);
  }
  // moving spotlights
  for (let i = 0; i < 3; i++) {
    const sx = cw * (0.3 + i * 0.2) + Math.sin(t * 0.001 + i * 2) * cw * 0.08;
    const grd = ctx.createLinearGradient(sx, 0, sx + Math.sin(t * 0.001 + i) * 60, ch * 0.7);
    grd.addColorStop(0, 'rgba(255,240,200,0.12)'); grd.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.moveTo(sx - 8, 0); ctx.lineTo(sx + 8, 0); ctx.lineTo(sx + 60, ch * 0.7); ctx.lineTo(sx - 60, ch * 0.7); ctx.closePath(); ctx.fill();
  }
  // crowd silhouettes at bottom
  ctx.fillStyle = 'rgba(5,4,10,0.85)';
  ctx.beginPath(); ctx.moveTo(0, ch);
  for (let x = 0; x <= cw; x += 14) {
    const hh = 20 + Math.abs(Math.sin(x * 0.05 + t * 0.003)) * 26;
    ctx.lineTo(x, ch - hh);
  }
  ctx.lineTo(cw, ch); ctx.closePath(); ctx.fill();
  // raised hands
  ctx.strokeStyle = 'rgba(5,4,10,0.9)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const hx = cw * (0.08 + i * 0.12), hy = ch - 30 - Math.abs(Math.sin(t * 0.004 + i * 1.7)) * 30;
    ctx.beginPath(); ctx.moveTo(hx, ch - 10); ctx.lineTo(hx + Math.sin(i) * 6, hy); ctx.stroke();
  }
}

function draw(s, now) {
  const cw = canvas.clientWidth, ch = canvas.clientHeight;
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  const t = now || 0;
  const meta = D.SONGS[s.songId] || D.SONGS.violetstatic;

  drawStage(cw, ch, meta, t);

  if (s.scene === 'menu') { drawMenu(s, cw, ch, t); return; }

  // lane guides
  const laneW = cw * 0.09;
  for (let i = 0; i < 4; i++) {
    const x = LANE_X[i] * cw;
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 2;
    ctx.setLineDash([4, 10]);
    ctx.beginPath(); ctx.moveTo(x, ch * 0.18); ctx.lineTo(x, ch * 0.86); ctx.stroke();
    ctx.setLineDash([]);
  }

  // characters
  const oppSinging = s.oppNotes.some(n => !n.hit && Math.abs(n.t - s.songTime) < 120) ||
                     s.oppNotes.some(n => n.hit && Math.abs(n.t - s.songTime) < 200);
  const playerSinging = s.notes.some(n => n.hit && !n.miss && Math.abs(n.t - s.songTime) < 200);
  const violet = meta.stage === 'violetstatic';
  drawPuppet(cw * 0.14, ch * 0.66, { body: violet ? '#8a7ab8' : '#6a4a20', trim: violet ? '#c8b8e8' : '#a88040', skin: '#e8c8a0', hair: violet ? '#3a3050' : '#2a1c10', facing: 1, singing: oppSinging, t, mic: 'fuzz' });
  drawPuppet(cw * 0.86, ch * 0.66, { body: '#a02828', trim: '#e06060', skin: '#e8c8a0', hair: '#2a1c10', facing: -1, singing: playerSinging, t, mic: 'marlow' });
  // character name tags
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
  ctx.fillText(meta.opponent.toUpperCase(), cw * 0.14, ch * 0.78);
  ctx.fillText(meta.playerChar.toUpperCase(), cw * 0.86, ch * 0.78);

  // notes — player (fall down to bottom receptors)
  for (const n of s.notes) {
    if (n.judged) continue;
    const y = noteY(n.t, s, true);
    if (y < -60 || y > ch + 60) continue;
    const x = LANE_X[n.id] * cw;
    // motion trail
    const col = D.DIRS[n.id].color;
    const grd = ctx.createLinearGradient(x, y - 60, x, y);
    grd.addColorStop(0, 'rgba(0,0,0,0)'); grd.addColorStop(1, col + '66');
    ctx.fillStyle = grd; ctx.fillRect(x - laneW * 0.1, y - 60, laneW * 0.2, 60);
    drawArrow(x, y, laneW * 0.8, n.id, col, 0.95);
    if (n.sLen > 0) {
      ctx.fillStyle = col + '55';
      const tailLen = (n.sLen / 1000) * (ch * 0.55 / (meta.approachMs / 1000));
      ctx.fillRect(x - laneW * 0.12, y, laneW * 0.24, tailLen);
    }
  }
  // opponent notes (dim, fall up)
  for (const n of s.oppNotes) {
    const y = noteY(n.t, s, false);
    if (y < -60 || y > ch + 60) continue;
    const x = LANE_X[n.id] * cw;
    drawArrow(x, y, laneW * 0.8, n.id, n.hit ? '#5a5a6a' : '#9a9ab0', n.hit ? 0.3 : 0.85);
  }

  // receptors
  for (let i = 0; i < 4; i++) {
    const x = LANE_X[i] * cw;
    const ry = RECEPTOR_Y * ch;
    const active = s.receptors[i];
    // receptor pad
    ctx.fillStyle = active ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.4)';
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - laneW * 0.46, ry - laneW * 0.46, laneW * 0.92, laneW * 0.92, 8) : ctx.rect(x - laneW * 0.46, ry - laneW * 0.46, laneW * 0.92, laneW * 0.92); ctx.fill();
    ctx.strokeStyle = active ? '#fff' : D.DIRS[i].color;
    ctx.lineWidth = active ? 4 : 2.5;
    ctx.stroke();
    if (!active) drawArrow(x, ry, laneW * 0.6, i, D.DIRS[i].color, 0.8);
    // opponent receptor
    const oy = OPP_RECEPTOR_Y * ch;
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - laneW * 0.46, oy - laneW * 0.46, laneW * 0.92, laneW * 0.92, 8) : ctx.rect(x - laneW * 0.46, oy - laneW * 0.46, laneW * 0.92, laneW * 0.92); ctx.fill();
    ctx.strokeStyle = '#666'; ctx.lineWidth = 2;
    ctx.stroke();
    drawArrow(x, oy, laneW * 0.6, i, '#888', 0.7);
  }

  // VS health bar
  const bw = cw * 0.44, bh = 20, bx = cw / 2 - bw / 2, by = ch * 0.04;
  const hp = s.health / D.HEALTH.max;
  // player side (right)
  ctx.fillStyle = '#1a0a0a'; ctx.fillRect(bx + bw / 2, by, bw / 2, bh);
  const pg = ctx.createLinearGradient(bx + bw / 2, 0, bx + bw, 0);
  pg.addColorStop(0, hp > 0.5 ? '#4ad05a' : hp > 0.25 ? '#d0a53d' : '#d03d3d');
  pg.addColorStop(1, hp > 0.5 ? '#8ae88a' : hp > 0.25 ? '#e8c86a' : '#e86a6a');
  ctx.fillStyle = pg; ctx.fillRect(bx + bw / 2 + 1, by + 1, (bw / 2 - 2) * hp, bh - 2);
  // opponent side (left)
  ctx.fillStyle = '#0a0a1a'; ctx.fillRect(bx, by, bw / 2, bh);
  const og = ctx.createLinearGradient(bx, 0, bx + bw / 2, 0);
  og.addColorStop(0, '#b06ae8'); og.addColorStop(1, '#6a3aa8');
  ctx.fillStyle = og; ctx.fillRect(bx + 1, by + 1, (bw / 2 - 2) * (1 - hp), bh - 2);
  // frame + VS
  ctx.strokeStyle = '#d8b060'; ctx.lineWidth = 2; ctx.strokeRect(bx - 1, by - 1, bw + 2, bh + 2);
  ctx.fillStyle = '#0c0810'; ctx.beginPath(); ctx.arc(cw / 2, by + bh / 2, 13, 0, 7); ctx.fill();
  ctx.strokeStyle = '#d8b060'; ctx.stroke();
  ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center';
  ctx.fillText('VS', cw / 2, by + bh / 2 + 4);
  // names above bar
  ctx.fillStyle = '#b06ae8'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'left';
  ctx.fillText(meta.opponent.toUpperCase(), bx + 4, by - 6);
  ctx.fillStyle = '#e06060'; ctx.textAlign = 'right';
  ctx.fillText(meta.playerChar.toUpperCase(), bx + bw - 4, by - 6);

  // score / combo
  ctx.fillStyle = '#fff'; ctx.font = 'bold 22px monospace'; ctx.textAlign = 'left';
  ctx.fillText('SCORE ' + s.score, 20, 34);
  ctx.textAlign = 'right';
  ctx.fillText('COMBO ' + s.combo, cw - 20, 34);
  ctx.textAlign = 'center';
  if (s.combo >= 10) {
    const cg = ctx.createLinearGradient(cw / 2 - 40, 0, cw / 2 + 40, 0);
    cg.addColorStop(0, meta.color); cg.addColorStop(0.5, '#fff'); cg.addColorStop(1, meta.color);
    ctx.fillStyle = cg; ctx.font = 'bold 34px monospace';
    ctx.shadowColor = meta.color; ctx.shadowBlur = 16;
    ctx.fillText(s.combo, cw / 2, ch * 0.78);
    ctx.shadowBlur = 0;
  }

  // judgment popup — animated pop
  if (s.lastJudgeT > 0) {
    const age = 1 - s.lastJudgeT / 0.6;
    const pop = 1 + Math.max(0, 0.5 - age * 0.5);
    ctx.save(); ctx.translate(cw / 2, ch * 0.7); ctx.scale(pop, pop);
    ctx.font = 'bold 40px monospace';
    ctx.fillStyle = s.lastJudge === 'MISS' ? '#ff5040' : s.lastJudge === 'PERFECT!' ? '#ffd700' : '#7ac3ff';
    ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 18;
    ctx.fillText(s.lastJudge, 0, 0);
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  // song progress — beat-quantized ticks
  const prog = Math.max(0, Math.min(1, s.songTime / meta.durationMs));
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(bx - 2, ch - 18, bw + 4, 10);
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(bx, ch - 16, bw, 6);
  ctx.fillStyle = meta.color; ctx.fillRect(bx, ch - 16, bw * prog, 6);
  // beat markers
  const beatMs = 60000 / meta.bpm;
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  for (let b = beatMs; b < meta.durationMs; b += beatMs * 4) {
    const tx = bx + (b / meta.durationMs) * bw;
    ctx.fillRect(tx, ch - 18, 1, 10);
  }
  // song name
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.font = '11px monospace'; ctx.textAlign = 'left';
  ctx.fillText(meta.name.toUpperCase() + ' · ' + meta.bpm + ' BPM', bx, ch - 24);

  if (s.scene === 'results') drawResults(s, cw, ch, meta);
  if (s.scene === 'fail') drawFail(s, cw, ch);
}

function drawMenu(s, cw, ch, t) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, cw, ch);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8d8a0'; ctx.font = 'bold 52px Georgia';
  ctx.shadowColor = '#c89050'; ctx.shadowBlur = 20;
  ctx.fillText("PUPPET BEAT DUEL", cw / 2, ch * 0.24);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#999'; ctx.font = 'italic 16px Georgia';
  ctx.fillText('Stage Edition — two puppets, four arrows, one spotlight', cw / 2, ch * 0.24 + 34);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 24px monospace';
  ctx.fillText('SELECT SONG', cw / 2, ch * 0.42);
  const ids = ['violetstatic', 'overgrowth'];
  ids.forEach((id, i) => {
    const m = D.SONGS[id];
    const cy = ch * 0.52 + i * ch * 0.16;
    const cw2 = Math.min(cw * 0.6, 480), cx = cw / 2 - cw2 / 2;
    ctx.fillStyle = 'rgba(20,14,26,0.85)'; ctx.fillRect(cx, cy - 34, cw2, 62);
    ctx.strokeStyle = m.color; ctx.lineWidth = 2; ctx.strokeRect(cx, cy - 34, cw2, 62);
    ctx.fillStyle = m.color; ctx.font = 'bold 20px monospace'; ctx.textAlign = 'left';
    ctx.fillText(m.name, cx + 20, cy - 8);
    ctx.fillStyle = '#aaa'; ctx.font = '13px monospace';
    ctx.fillText(`${m.bpm} BPM · ${m.artist.split('/')[0].trim()} · ${m.opponent} vs ${m.playerChar}`, cx + 20, cy + 12);
    ctx.fillStyle = '#667'; ctx.font = '11px monospace'; ctx.textAlign = 'right';
    ctx.fillText('[' + (i + 1) + ']', cx + cw2 - 16, cy - 8);
  });
  ctx.fillStyle = '#e8d8a0'; ctx.font = '15px monospace';
  const pulse = 0.6 + 0.4 * Math.sin(t * 0.004);
  ctx.globalAlpha = pulse;
  ctx.fillText('Click a song or press 1 / 2', cw / 2, ch * 0.86);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#666'; ctx.font = '13px monospace';
  ctx.fillText('← ↓ ↑ → or WASD to strum · hold for sustains', cw / 2, ch * 0.9);
}

function drawResults(s, cw, ch, meta) {
  ctx.fillStyle = 'rgba(8,4,16,0.85)'; ctx.fillRect(0, 0, cw, ch);
  ctx.textAlign = 'center';
  const rank = root.JII_SIM.rank(s);
  const rankCol = rank === 'S' ? '#ffd700' : rank === 'A' ? '#7ac3ff' : rank === 'B' ? '#9fe8a0' : '#c8b8e8';
  ctx.fillStyle = rankCol; ctx.font = 'bold 110px Georgia';
  ctx.shadowColor = rankCol; ctx.shadowBlur = 30;
  ctx.fillText('RANK ' + rank, cw / 2, ch * 0.32);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fff'; ctx.font = 'bold 22px monospace';
  ctx.fillText(`Score ${s.score}   Max Combo ${s.maxCombo}`, cw / 2, ch * 0.32 + 52);
  ctx.fillStyle = '#bbb'; ctx.font = '16px monospace';
  ctx.fillText(`Perfect ${s.counts.perfect}  Good ${s.counts.good}  Miss ${s.counts.miss}  Acc ${(root.JII_SIM.accuracy(s) * 100).toFixed(1)}%`, cw / 2, ch * 0.32 + 86);
  // judgment breakdown bars
  const total = Math.max(1, s.counts.perfect + s.counts.good + s.counts.miss);
  const bw = cw * 0.5, bx = cw / 2 - bw / 2, by = ch * 0.32 + 110;
  ctx.fillStyle = '#222'; ctx.fillRect(bx, by, bw, 12);
  ctx.fillStyle = '#ffd700'; ctx.fillRect(bx, by, bw * s.counts.perfect / total, 12);
  ctx.fillStyle = '#7ac3ff'; ctx.fillRect(bx + bw * s.counts.perfect / total, by, bw * s.counts.good / total, 12);
  ctx.fillStyle = '#c33d3d'; ctx.fillRect(bx + bw * (s.counts.perfect + s.counts.good) / total, by, bw * s.counts.miss / total, 12);
  ctx.strokeStyle = '#444'; ctx.strokeRect(bx, by, bw, 12);
  ctx.fillStyle = '#e8d8a0'; ctx.font = '16px monospace';
  ctx.fillText('Press ENTER for menu · 1/2 to replay', cw / 2, ch * 0.8);
  ctx.fillStyle = meta.color; ctx.font = 'bold 14px monospace';
  ctx.fillText(meta.name.toUpperCase(), cw / 2, ch * 0.86);
}

function drawFail(s, cw, ch) {
  ctx.fillStyle = 'rgba(40,0,0,0.88)'; ctx.fillRect(0, 0, cw, ch);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff5040'; ctx.font = 'bold 80px Georgia';
  ctx.shadowColor = '#c02020'; ctx.shadowBlur = 24;
  ctx.fillText('GAME OVER', cw / 2, ch * 0.36);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ccc'; ctx.font = '18px monospace';
  ctx.fillText(`Score ${s.score} — the opponent took the round`, cw / 2, ch * 0.36 + 50);
  ctx.fillStyle = '#e8d8a0'; ctx.font = '16px monospace';
  ctx.fillText('Press ENTER for menu · 1/2 to retry', cw / 2, ch * 0.58);
}

root.JII_RENDER = { draw, resize };
})(typeof window !== 'undefined' ? window : globalThis);
