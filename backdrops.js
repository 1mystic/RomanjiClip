/* Professional animated backdrops for the top panel (all procedural, palette-aware).
   'sakura' is the original kawaii scenes + built-in film stills ("Sakura Romance"), drawn by scenes.js/stills.js.
   Everything is a pure function of time t so it renders deterministically. Uses TW/TH/grad/glow/rnd from scenes.js and PAL from index.html. */
'use strict';
const BACKDROPS = [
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
function drawBackdrop(c, t) {
  const id = themeState.bd;
  if (id === 'bokeh') bdBokeh(c, t); else if (id === 'waves') bdWaves(c, t); else if (id === 'cinema') bdCinema(c, t); else bdAurora(c, t);
}
