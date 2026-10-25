/* Professional animated backdrops for the top panel (all procedural, palette-aware).
   'sakura' is the original kawaii scenes + built-in film stills ("Sakura Romance"), drawn by scenes.js/stills.js.
   Everything is a pure function of time t so it renders deterministically. Uses TW/TH/grad/glow/rnd from scenes.js and PAL from index.html. */
'use strict';
const BACKDROPS = [
  { id: 'hanami', name: 'Hanami Mist' },
  { id: 'tsuki', name: 'Tsuki Night' },
  { id: 'washi', name: 'Washi Paper' },
  { id: 'sumi', name: 'Sumi Ink' },
  { id: 'seigaiha', name: 'Seigaiha Waves' },
  { id: 'yuuyake', name: 'Yuuyake Sky' },
  { id: 'aurora', name: 'Aurora' },
  { id: 'bokeh', name: 'Bokeh' },
  { id: 'waves', name: 'Soft Waves' },
  { id: 'cinema', name: 'Cinema' },
  { id: 'sakura', name: 'Sakura Romance' }
];
function hexRgb(h) {
  h = String(h).replace('#', '');
  if (h.length === 3) h = h.split('').map(x => x + x).join('');
  const n = parseInt(h, 16);
  return isFinite(n) ? [(n >> 16) & 255, (n >> 8) & 255, n & 255] : [120, 140, 255];
}
function bdColors() { return [hexRgb(PAL.prog[0]), hexRgb(PAL.prog[1]), hexRgb(PAL.rFill)]; }

function bdAurora(c, t) {
  c.fillStyle = grad(c, 0, 0, 0, TH, [[0, '#070b18'], [1, '#121a33']]); c.fillRect(0, 0, TW, TH);
  const col = bdColors();
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) {
    const x = TW * (0.2 + 0.6 * (0.5 + 0.5 * Math.sin(t * 0.07 * (i + 1) + i * 1.9)));
    const y = TH * (0.25 + 0.5 * (0.5 + 0.5 * Math.cos(t * 0.05 * (i + 2) + i * 2.3)));
    glow(c, x, y, 520 + i * 90, col[i % 3], 0.34);
  }
  c.restore();
  c.save(); c.globalAlpha = 0.07; c.fillStyle = '#fff';
  for (let i = 0; i < 3; i++) { const x = ((t * 40 * (i + 1) + i * 700) % (TW + 600)) - 300; c.save(); c.translate(x, 0); c.rotate(0.35); c.fillRect(0, -200, 70 + i * 40, TH + 400); c.restore(); }
  c.restore();
  c.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 50; i++) { const a = 0.15 + 0.35 * (0.5 + 0.5 * Math.sin(t * (0.6 + rnd(i) * 1.2) + i)); c.globalAlpha = a; c.fillRect(rnd(i * 3.3) * TW, rnd(i * 7.7) * TH, 2, 2); }
  c.globalAlpha = 1;
}
function bdBokeh(c, t) {
  c.fillStyle = grad(c, 0, 0, TW, TH, [[0, '#0a0d1c'], [1, '#1a1030']]); c.fillRect(0, 0, TW, TH);
  const col = bdColors();
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 34; i++) {
    const r = 30 + rnd(i * 2.1) * 90, sp = 8 + rnd(i * 5.3) * 22;
    const x = ((rnd(i * 3.7) * (TW + 200) + t * sp * 0.4) % (TW + 200)) - 100;
    const y = TH + r - (((rnd(i * 9.1) * TH * 1.4 + t * sp) % (TH + r * 2)));
    const a = (0.10 + 0.18 * rnd(i * 4.4)) * (0.6 + 0.4 * Math.sin(t * 0.8 + i));
    glow(c, x, y, r, col[i % 3], a);
  }
  c.restore();
}
function bdWaves(c, t) {
  const col = bdColors(), a = col[0], b = col[1];
  c.fillStyle = grad(c, 0, 0, 0, TH, [[0, `rgb(${a.map(v => v * 0.35 | 0)})`], [1, `rgb(${b.map(v => v * 0.28 | 0)})`]]); c.fillRect(0, 0, TW, TH);
  for (let k = 0; k < 4; k++) {
    const base = TH * (0.5 + k * 0.12), amp = 34 + k * 14, f = 0.0028 - k * 0.0003, sp = 0.25 + k * 0.12, rgb = col[k % 3];
    c.beginPath(); c.moveTo(0, TH);
    for (let x = 0; x <= TW; x += 16) c.lineTo(x, base + Math.sin(x * f + t * sp + k * 1.7) * amp + Math.sin(x * f * 2.3 - t * sp * 0.7) * amp * 0.35);
    c.lineTo(TW, TH); c.closePath(); c.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${0.16 + k * 0.05})`; c.fill();
  }
  glow(c, TW * 0.78, TH * 0.22, 420, col[2], 0.16 + 0.04 * Math.sin(t * 0.4));
}
function bdCinema(c, t) {
  c.fillStyle = grad(c, 0, 0, TW, TH, [[0, '#06080d'], [0.55, '#0e1420'], [1, '#1a1410']]); c.fillRect(0, 0, TW, TH);
  const col = bdColors();
  c.save(); c.globalCompositeOperation = 'lighter';
  const sx = TW * (0.5 + 0.18 * Math.sin(t * 0.09));
  for (let i = 0; i < 5; i++) {
    c.save(); c.translate(sx + (i - 2) * 120, -60); c.rotate(-0.28 + i * 0.015);
    c.fillStyle = grad(c, 0, 0, 0, TH * 1.4, [[0, `rgba(${col[i % 2][0]},${col[i % 2][1]},${col[i % 2][2]},${0.10 - i * 0.012})`], [1, 'rgba(0,0,0,0)']]);
    c.fillRect(-26 - i * 6, 0, 52 + i * 12, TH * 1.4); c.restore();
  }
  c.restore();
  glow(c, TW * 0.25, TH * 0.95, 560, col[1], 0.16); glow(c, TW * 0.85, TH * 0.9, 480, [255, 170, 90], 0.10);
  const g = Math.floor(t * 24);
  c.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 90; i++) { c.globalAlpha = 0.05 + 0.1 * rnd(g * 0.37 + i * 1.3); c.fillRect(rnd(g + i * 5.1) * TW, rnd(g * 2 + i * 8.3) * TH, 2, 2); }
  c.globalAlpha = 1;
  c.fillStyle = '#000'; c.fillRect(0, 0, TW, 34); c.fillRect(0, TH - 34, TW, 34);
}
/* ---- Japanese minimal pastel backdrops ---- */
function petal(c, x, y, s, rot, col) {
  c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col; c.beginPath();
  c.moveTo(0, -s); c.bezierCurveTo(s * 0.9, -s * 0.6, s * 0.7, s * 0.7, 0, s); c.bezierCurveTo(-s * 0.7, s * 0.7, -s * 0.9, -s * 0.6, 0, -s); c.fill(); c.restore();
}
function fallingPetals(c, t, n, cols, size) {
  for (let i = 0; i < n; i++) {
    const sp = 22 + rnd(i * 3.1) * 34, s = size * (0.6 + rnd(i * 1.7) * 0.8);
    const y = ((rnd(i * 5.3) * (TH + 120) + t * sp) % (TH + 120)) - 60;
    const x = (((rnd(i * 7.7) * TW + t * (8 + rnd(i * 2.2) * 14) + Math.sin(t * 0.7 + i) * 36) % (TW + 100)) + TW + 100) % (TW + 100) - 50;
    c.globalAlpha = 0.45 + 0.4 * rnd(i * 9.9);
    petal(c, x, y, s, t * (0.4 + rnd(i) * 0.8) + i, cols[i % cols.length]);
  }
  c.globalAlpha = 1;
}
function hill(c, base, amp, f, ph, col) {
  c.beginPath(); c.moveTo(0, TH);
  for (let x = 0; x <= TW; x += 20) c.lineTo(x, base + Math.sin(x * f + ph) * amp + Math.sin(x * f * 2.1 + ph * 1.7) * amp * 0.35);
  c.lineTo(TW, TH); c.closePath(); c.fillStyle = col; c.fill();
}
function bdHanami(c, t) {
  c.fillStyle = grad(c, 0, 0, 0, TH, [[0, '#fff3f6'], [0.55, '#fde4ec'], [1, '#f1e4f4']]); c.fillRect(0, 0, TW, TH);
  c.save(); c.globalCompositeOperation = 'source-over';
  glow(c, TW * 0.78, TH * 0.3, 380, [255, 183, 197], 0.42 + 0.04 * Math.sin(t * 0.5));
  c.fillStyle = 'rgba(255,170,190,0.38)'; c.beginPath(); c.arc(TW * 0.78, TH * 0.3, 118, 0, TAU); c.fill();
  c.restore();
  hill(c, TH * 0.72, 38, 0.0021, 1.2, 'rgba(214,190,226,0.45)');
  hill(c, TH * 0.82, 30, 0.003, 4.1, 'rgba(236,196,214,0.55)');
  hill(c, TH * 0.92, 22, 0.004, 2.4, 'rgba(250,214,226,0.8)');
  c.save(); c.strokeStyle = 'rgba(150,104,110,0.55)'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath();
  c.moveTo(-20, 70); c.bezierCurveTo(200, 90, 330, 40, 520, 110); c.stroke();
  c.lineWidth = 4; c.beginPath(); c.moveTo(250, 78); c.bezierCurveTo(300, 140, 360, 160, 420, 150); c.stroke(); c.restore();
  for (let i = 0; i < 14; i++) { const x = 40 + i * 36 + rnd(i) * 20, y = 80 + Math.sin(i * 0.9) * 26 + rnd(i * 3) * 40; c.fillStyle = i % 3 ? 'rgba(255,170,195,0.85)' : 'rgba(255,214,226,0.95)'; c.beginPath(); c.arc(x, y, 9 + rnd(i * 2) * 8, 0, TAU); c.fill(); }
  fallingPetals(c, t, 26, ['#ffb7c9', '#ffd3df', '#ff9fb8'], 11);
}
function bdTsuki(c, t) {
  c.fillStyle = grad(c, 0, 0, 0, TH, [[0, '#14173d'], [0.6, '#2c2a5a'], [1, '#4a3d73']]); c.fillRect(0, 0, TW, TH);
  for (let i = 0; i < 70; i++) { const a = 0.25 + 0.6 * (0.5 + 0.5 * Math.sin(t * (0.5 + rnd(i * 2) * 1.4) + i)); c.globalAlpha = a; c.fillStyle = '#fff'; c.beginPath(); c.arc(rnd(i * 3.3) * TW, rnd(i * 7.1) * TH * 0.8, 0.8 + rnd(i * 5) * 1.6, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
  const mx = TW * 0.76, my = TH * 0.3 + Math.sin(t * 0.2) * 6;
  glow(c, mx, my, 360, [255, 238, 190], 0.30); glow(c, mx, my, 170, [255, 244, 210], 0.35);
  c.fillStyle = '#fff4d6'; c.beginPath(); c.arc(mx, my, 92, 0, TAU); c.fill();
  c.fillStyle = 'rgba(232,210,160,0.45)'; for (const [dx, dy, r] of [[-26, -18, 18], [24, 12, 24], [-10, 34, 11]]) { c.beginPath(); c.arc(mx + dx, my + dy, r, 0, TAU); c.fill(); }
  for (let k = 0; k < 3; k++) { const y = TH * (0.22 + k * 0.17), x = ((t * (7 + k * 4) + k * 500) % (TW + 700)) - 350; c.fillStyle = `rgba(200,190,240,${0.10 - k * 0.02})`; c.beginPath(); c.roundRect(x, y, 520 - k * 60, 24, 12); c.fill(); }
  hill(c, TH * 0.78, 40, 0.0023, 0.6, '#231f4d'); hill(c, TH * 0.9, 26, 0.0035, 3.3, '#191640');
  for (let i = 0; i < 12; i++) { const x = rnd(i * 4.1) * TW + Math.sin(t * 0.5 + i) * 30, y = TH * (0.7 + rnd(i * 6.3) * 0.25) + Math.cos(t * 0.6 + i * 2) * 18; const a = 0.4 + 0.5 * Math.sin(t * 1.6 + i * 1.3); glow(c, x, y, 20, [255, 240, 150], Math.max(0, a) * 0.8); }
}
function bdWashi(c, t) {
  c.fillStyle = grad(c, 0, 0, TW, TH, [[0, '#fbf5e9'], [1, '#f4e9d6']]); c.fillRect(0, 0, TW, TH);
  c.save(); c.strokeStyle = 'rgba(150,120,80,0.10)'; c.lineWidth = 1.2;
  for (let i = 0; i < 220; i++) { const x = rnd(i * 2.7) * TW, y = rnd(i * 5.1) * TH, l = 10 + rnd(i * 8.3) * 34, a = rnd(i * 1.3) * Math.PI; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  c.restore();
  const sx = TW * 0.5 + Math.sin(t * 0.12) * 14, sy = TH * 0.42;
  c.fillStyle = 'rgba(232,100,124,0.88)'; c.beginPath(); c.arc(sx, sy, 150, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.14)'; c.beginPath(); c.arc(sx - 30, sy - 30, 110, 0, TAU); c.fill();
  c.fillStyle = 'rgba(90,70,60,0.12)';
  for (let k = 0; k < 3; k++) { const y = TH * (0.72 + k * 0.08); c.beginPath(); c.roundRect(TW * 0.12 + k * 70 + Math.sin(t * 0.3 + k) * 20, y, TW * 0.7 - k * 140, 7 - k * 1.5, 4); c.fill(); }
  fallingPetals(c, t, 10, ['#f2a0b0', '#e8a9a0'], 9);
}
function bdSumi(c, t) {
  c.fillStyle = grad(c, 0, 0, 0, TH, [[0, '#f7f5ef'], [1, '#e6e3da']]); c.fillRect(0, 0, TW, TH);
  c.save(); c.strokeStyle = 'rgba(80,80,80,0.06)'; c.lineWidth = 1;
  for (let i = 0; i < 160; i++) { const x = rnd(i * 2.3) * TW, y = rnd(i * 4.9) * TH, l = 8 + rnd(i * 7.7) * 30, a = rnd(i * 1.9) * Math.PI; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  c.restore();
  const sx = TW * 0.68 + Math.sin(t * 0.1) * 8, sy = TH * 0.32;
  c.fillStyle = 'rgba(200,50,60,0.92)'; c.beginPath(); c.arc(sx, sy, 96, 0, TAU); c.fill();
  const layers = [[0.58, 54, 0.0016, 0.8, 0.16], [0.7, 46, 0.0022, 3.1, 0.26], [0.82, 36, 0.003, 5.2, 0.42], [0.93, 24, 0.0042, 1.4, 0.62]];
  layers.forEach(([b, a, f, ph, al], k) => { hill(c, TH * b + Math.sin(t * 0.15 + k) * 3, a, f, ph, `rgba(38,40,44,${al})`);
    const my = TH * (b - 0.09 + k * 0.01); c.fillStyle = `rgba(247,245,239,${0.28 + k * 0.05})`; c.beginPath(); c.roundRect(((t * (4 + k * 2) + k * 480) % (TW + 600)) - 300, my, 420 - k * 40, 20, 10); c.fill(); });
  c.strokeStyle = 'rgba(38,40,44,0.7)'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const x = ((t * 26 + i * 170) % (TW + 160)) - 80, y = TH * 0.2 + i * 22 + Math.sin(t * 2 + i) * 6; c.beginPath(); c.moveTo(x - 12, y + 3); c.quadraticCurveTo(x - 5, y - 5 + Math.sin(t * 7 + i) * 3, x, y); c.quadraticCurveTo(x + 5, y - 5 + Math.sin(t * 7 + i) * 3, x + 12, y + 3); c.stroke(); }
}
function bdSeigaiha(c, t) {
  c.fillStyle = grad(c, 0, 0, 0, TH, [[0, '#eef7fb'], [1, '#d7eaf4']]); c.fillRect(0, 0, TW, TH);
  const R = 74, off = (t * 10) % (R * 2);
  c.save(); c.lineWidth = 2;
  for (let row = -1; row < TH / (R * 0.5) + 2; row++) {
    const y = row * R * 0.5 + R * 0.6, sh = (row % 2) * R;
    for (let x = -R * 2 + sh - off; x < TW + R * 2; x += R * 2) {
      for (let k = 4; k >= 1; k--) { c.beginPath(); c.arc(x, y, R * k / 4, Math.PI, 0); c.fillStyle = k % 2 ? 'rgba(244,250,253,0.9)' : 'rgba(176,212,230,0.55)'; c.fill(); c.strokeStyle = 'rgba(120,170,200,0.45)'; c.stroke(); }
    }
  }
  c.restore();
  c.fillStyle = grad(c, 0, 0, 0, TH, [[0, 'rgba(238,247,251,0.92)'], [0.55, 'rgba(238,247,251,0.35)'], [1, 'rgba(215,234,244,0.55)']]); c.fillRect(0, 0, TW, TH);
  glow(c, TW * 0.2, TH * 0.2, 340, [255, 255, 255], 0.5);
  c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.arc(TW * 0.82, TH * 0.28, 70, 0, TAU); c.fill();
  fallingPetals(c, t, 8, ['#ffc6d3', '#ffe0e8'], 9);
}
function bdYuuyake(c, t) {
  c.fillStyle = grad(c, 0, 0, 0, TH, [[0, '#ffd9c7'], [0.45, '#ffb9b9'], [0.8, '#d9b4de'], [1, '#a995d6']]); c.fillRect(0, 0, TW, TH);
  const sy = TH * 0.58 + Math.sin(t * 0.1) * 4;
  glow(c, TW * 0.5, sy, 560, [255, 214, 170], 0.5); c.fillStyle = '#fff1d6'; c.beginPath(); c.arc(TW * 0.5, sy, 112, 0, TAU); c.fill();
  for (let k = 0; k < 4; k++) { const y = TH * (0.16 + k * 0.13), x = ((t * (6 + k * 3) + k * 620) % (TW + 800)) - 400; c.fillStyle = `rgba(255,255,255,${0.30 - k * 0.04})`; c.beginPath(); c.roundRect(x, y, 560 - k * 50, 26 - k * 2, 14); c.fill(); c.beginPath(); c.roundRect(x + 90, y - 16, 280, 26, 14); c.fill(); }
  hill(c, TH * 0.74, 34, 0.0026, 2.0, 'rgba(150,120,190,0.55)'); hill(c, TH * 0.84, 26, 0.0034, 5.0, 'rgba(110,90,160,0.7)'); hill(c, TH * 0.94, 16, 0.005, 1.1, 'rgba(70,56,120,0.85)');
  for (let i = 0; i < 4; i++) { const x = ((t * 40 + i * 140) % (TW + 200)) - 100, y = TH * 0.26 + Math.sin(t * 2 + i) * 8 + i * 14; c.strokeStyle = 'rgba(90,60,110,0.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 14, y); c.quadraticCurveTo(x - 7, y - 8 + Math.sin(t * 8 + i) * 4, x, y); c.quadraticCurveTo(x + 7, y - 8 + Math.sin(t * 8 + i) * 4, x + 14, y); c.stroke(); }
}
function drawBackdrop(c, t) {
  const id = themeState.bd;
  if (id === 'hanami') bdHanami(c, t); else if (id === 'tsuki') bdTsuki(c, t); else if (id === 'washi') bdWashi(c, t); else if (id === 'sumi') bdSumi(c, t); else if (id === 'seigaiha') bdSeigaiha(c, t); else if (id === 'yuuyake') bdYuuyake(c, t);
  else if (id === 'aurora') bdAurora(c, t); else if (id === 'bokeh') bdBokeh(c, t); else if (id === 'waves') bdWaves(c, t); else if (id === 'cinema') bdCinema(c, t); else bdHanami(c, t);
}
