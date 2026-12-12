// Puppet Beat Duel — canvas renderer: four-arrow strumlines,
// scrolling notes, characters, health bar, judgment popups
(function (root) {
'use strict';
const D = root.JII_DATA;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const LANE_X = [0.32, 0.42, 0.52, 0.62];   // fractions of width
const RECEPTOR_Y = 0.86;                  // player receptors near bottom
const OPP_RECEPTOR_Y = 0.14;              // opponent receptors near top

function resize() {
  canvas.width = canvas.clientWidth * devicePixelRatio;
  canvas.height = canvas.clientHeight * devicePixelRatio;
}

function noteY(noteT, s, isPlayer) {
  const song = D.SONGS[s.songId];
  const dt = noteT - s.songTime;                    // ms until note
  const approach = song.approachMs;
  // note travels from offscreen to receptor over `approach` ms
  const frac = dt / approach;                       // 1 -> 0 at receptor
  if (isPlayer) {
    // spawn above receptor? FOUR-ARROW player notes fall DOWN to bottom receptors
    return RECEPTOR_Y * canvas.clientHeight + frac * canvas.clientHeight * 0.55;
  }
  // opponent notes also fall but to top receptors
  return OPP_RECEPTOR_Y * canvas.clientHeight - frac * canvas.clientHeight * 0.4;
}

function drawArrow(cx, cy, size, dir, color, alpha) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = alpha == null ? 1 : alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  const s = size;
  if (dir === 0) { // left
    ctx.moveTo(-s * 0.5, 0); ctx.lineTo(s * 0.4, -s * 0.45); ctx.lineTo(s * 0.4, s * 0.45);
  } else if (dir === 1) { // down
    ctx.moveTo(0, s * 0.5); ctx.lineTo(-s * 0.45, -s * 0.4); ctx.lineTo(s * 0.45, -s * 0.4);
  } else if (dir === 2) { // up
    ctx.moveTo(0, -s * 0.5); ctx.lineTo(-s * 0.45, s * 0.4); ctx.lineTo(s * 0.45, s * 0.4);
  } else { // right
    ctx.moveTo(s * 0.5, 0); ctx.lineTo(-s * 0.4, -s * 0.45); ctx.lineTo(-s * 0.4, s * 0.45);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawChar(cx, cy, color, singing, t) {
  // simple bobbing figure
  const bob = singing ? Math.sin(t * 0.02) * 8 : Math.sin(t * 0.008) * 3;
  ctx.save();
  ctx.translate(cx, cy + bob);
  ctx.fillStyle = color;
  ctx.fillRect(-26, -70, 52, 90);                    // body
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(-26, 10, 52, 10);                     // legs hint
  ctx.fillStyle = '#e8c8a0';
  ctx.fillRect(-16, -95, 32, 30);                    // head
  ctx.fillStyle = '#222';
  ctx.fillRect(-12, -88, 8, 6); ctx.fillRect(4, -88, 8, 6); // eyes
  // mic arm when singing
  ctx.strokeStyle = color; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(20, -50); ctx.lineTo(44, singing ? -80 : -30); ctx.stroke();
  if (singing) {
    ctx.fillStyle = '#888';
    ctx.beginPath(); ctx.arc(46, singing ? -84 : -34, 7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function draw(s, now) {
  const cw = canvas.clientWidth, ch = canvas.clientHeight;
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  const meta = D.SONGS[s.songId] || D.SONGS.violetstatic;

  // stage background
  if (meta.stage === 'violetstatic') {
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, '#1a1030'); g.addColorStop(0.6, '#2a1a4a'); g.addColorStop(1, '#120a20');
    ctx.fillStyle = g;
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, '#2a1a0c'); g.addColorStop(0.6, '#4a2c12'); g.addColorStop(1, '#1a0e06');
    ctx.fillStyle = g;
  }
  ctx.fillRect(0, 0, cw, ch);

  if (s.scene === 'menu') { drawMenu(s, cw, ch); return; }

  const t = now || 0;

  // characters: opponent left, player right
  const oppSinging = s.oppNotes.some(n => !n.hit && Math.abs(n.t - s.songTime) < 120) ||
                     s.oppNotes.some(n => n.hit && Math.abs(n.t - s.songTime) < 200);
  const playerSinging = s.notes.some(n => n.hit && !n.judgedMiss && Math.abs(n.t - s.songTime) < 200);
  drawChar(cw * 0.14, ch * 0.62, meta.stage === 'violetstatic' ? '#c8b8e8' : '#7a5a2a', oppSinging, t);
  drawChar(cw * 0.86, ch * 0.62, '#c03030', playerSinging, t);

  // notes
  const laneW = cw * 0.09;
  for (const n of s.notes) {
    if (n.judged) continue;
    const y = noteY(n.t, s, true);
    if (y < -60 || y > ch + 60) continue;
    const x = LANE_X[n.id] * cw;
    drawArrow(x, y, laneW * 0.8, n.id, D.DIRS[n.id].color, 0.95);
    if (n.sLen > 0) {
      // sustain tail
      ctx.fillStyle = D.DIRS[n.id].color + '55';
      const tailLen = (n.sLen / 1000) * (ch * 0.55 / (meta.approachMs / 1000));
      ctx.fillRect(x - laneW * 0.12, y, laneW * 0.24, tailLen);
    }
  }
  for (const n of s.oppNotes) {
    const y = noteY(n.t, s, false);
    if (y < -60 || y > ch + 60) continue;
    const x = LANE_X[n.id] * cw;
    drawArrow(x, y, laneW * 0.8, n.id, '#999', n.hit ? 0.35 : 0.9);
  }

  // receptors
  for (let i = 0; i < 4; i++) {
    const x = LANE_X[i] * cw;
    const ry = RECEPTOR_Y * ch;
    const active = s.receptors[i];
    ctx.strokeStyle = active ? '#fff' : D.DIRS[i].color;
    ctx.lineWidth = active ? 4 : 2;
    ctx.strokeRect(x - laneW * 0.42, ry - laneW * 0.42, laneW * 0.84, laneW * 0.84);
    if (!active) drawArrow(x, ry, laneW * 0.6, i, D.DIRS[i].color, 0.8);
    // opponent receptor
    const oy = OPP_RECEPTOR_Y * ch;
    ctx.strokeStyle = '#666'; ctx.lineWidth = 2;
    ctx.strokeRect(x - laneW * 0.42, oy - laneW * 0.42, laneW * 0.84, laneW * 0.84);
    drawArrow(x, oy, laneW * 0.6, i, '#888', 0.7);
  }

  // health bar
  const bw = cw * 0.5, bh = 18, bx = cw / 2 - bw / 2, by = ch * 0.045;
  ctx.fillStyle = '#222'; ctx.fillRect(bx, by, bw, bh);
  const hp = s.health / D.HEALTH.max;
  ctx.fillStyle = hp > 0.5 ? '#3d8a3d' : hp > 0.25 ? '#c3a03d' : '#c33d3d';
  ctx.fillRect(bx, by, bw * hp, bh);
  // opponent health mirror
  const oppHp = 1 - hp;
  ctx.fillStyle = '#444'; ctx.fillRect(bx, by + bh + 3, bw, 6);
  ctx.fillStyle = '#7a3d8a'; ctx.fillRect(bx, by + bh + 3, bw * oppHp, 6);

  // score / combo
  ctx.fillStyle = '#fff'; ctx.font = 'bold 22px monospace'; ctx.textAlign = 'left';
  ctx.fillText('SCORE ' + s.score, 20, 34);
  ctx.textAlign = 'right';
  ctx.fillText('COMBO ' + s.combo, cw - 20, 34);
  ctx.textAlign = 'center';
  if (s.combo >= 10) {
    ctx.fillStyle = meta.color; ctx.font = 'bold 30px monospace';
    ctx.fillText(s.combo, cw / 2, ch * 0.78);
  }

  // judgment popup
  if (s.lastJudgeT > 0) {
    ctx.font = 'bold 34px monospace';
    ctx.fillStyle = s.lastJudge === 'MISS' ? '#c33d3d' : s.lastJudge === 'PERFECT!' ? '#ffd700' : '#7ac3ff';
    ctx.fillText(s.lastJudge, cw / 2, ch * 0.7);
  }

  // progress bar
  const prog = Math.max(0, Math.min(1, s.songTime / meta.durationMs));
  ctx.fillStyle = '#333'; ctx.fillRect(bx, ch - 14, bw, 6);
  ctx.fillStyle = meta.color; ctx.fillRect(bx, ch - 14, bw * prog, 6);

  if (s.scene === 'results') drawResults(s, cw, ch, meta);
  if (s.scene === 'fail') drawFail(s, cw, ch);
}

function drawMenu(s, cw, ch) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, cw, ch);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8d8a0'; ctx.font = 'bold 48px monospace';
  ctx.fillText("PUPPET BEAT DUEL", cw / 2, ch * 0.3);
  ctx.fillStyle = '#999'; ctx.font = '16px monospace';
  ctx.fillText('Stage Edition (IN-DEV) — rhythm game', cw / 2, ch * 0.3 + 34);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 24px monospace';
  ctx.fillText('SELECT SONG', cw / 2, ch * 0.45);
  ctx.font = '18px monospace';
  let y = ch * 0.52;
  for (const id of ['violetstatic', 'overgrowth']) {
    const m = D.SONGS[id];
    ctx.fillStyle = m.color;
    ctx.fillText(`${m.name} — ${m.bpm} BPM — Hard`, cw / 2, y);
    ctx.fillStyle = '#777';
    ctx.font = '13px monospace';
    ctx.fillText(`${m.opponent} vs ${m.playerChar}`, cw / 2, y + 20);
    ctx.font = '18px monospace';
    y += 70;
  }
  ctx.fillStyle = '#e8d8a0'; ctx.font = '15px monospace';
  ctx.fillText('Click a song or press 1 / 2', cw / 2, ch * 0.85);
  ctx.fillStyle = '#666';
  ctx.fillText('Two puppets. Four arrows.', cw / 2, ch * 0.9);
}

function drawResults(s, cw, ch, meta) {
  ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(0, 0, cw, ch);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd700'; ctx.font = 'bold 72px monospace';
  ctx.fillText('RANK ' + root.JII_SIM.rank(s), cw / 2, ch * 0.35);
  ctx.fillStyle = '#fff'; ctx.font = '20px monospace';
  ctx.fillText(`Score ${s.score}   Max Combo ${s.maxCombo}`, cw / 2, ch * 0.35 + 50);
  ctx.fillText(`Perfect ${s.counts.perfect}  Good ${s.counts.good}  Miss ${s.counts.miss}  Acc ${(root.JII_SIM.accuracy(s) * 100).toFixed(1)}%`, cw / 2, ch * 0.35 + 85);
  ctx.fillStyle = '#e8d8a0'; ctx.font = '16px monospace';
  ctx.fillText('Press ENTER for menu · 1/2 to replay', cw / 2, ch * 0.8);
}

function drawFail(s, cw, ch) {
  ctx.fillStyle = 'rgba(40,0,0,0.8)'; ctx.fillRect(0, 0, cw, ch);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#c33d3d'; ctx.font = 'bold 64px monospace';
  ctx.fillText('GAME OVER', cw / 2, ch * 0.4);
  ctx.fillStyle = '#ccc'; ctx.font = '18px monospace';
  ctx.fillText(`Score ${s.score} — the opponent won this round`, cw / 2, ch * 0.4 + 50);
  ctx.fillStyle = '#e8d8a0';
  ctx.fillText('Press ENTER for menu · 1/2 to retry', cw / 2, ch * 0.6);
}

root.JII_RENDER = { draw, resize };
})(typeof window !== 'undefined' ? window : globalThis);
