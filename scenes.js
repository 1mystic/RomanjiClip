/* Original kawaii scene artwork (all procedural, drawn with canvas).
   Everything is a pure function of time t (seconds) so it renders deterministically. */
'use strict';
const TAU = Math.PI * 2;
const TW = 1920, TH = 756;           // top panel design size (70% of 1080)
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const easeOutBack = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mod = (a, n) => ((a % n) + n) % n;

function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([p, col]) => g.addColorStop(p, col));
  return g;
}
function sky(c, stops) { c.fillStyle = grad(c, 0, 0, 0, TH, stops); c.fillRect(0, 0, TW, TH); }
function glow(c, x, y, r, rgb, a = 1) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`);
  g.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}
function circ(c, x, y, r) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }
function star4(c, x, y, r, rot = 0) {
  c.beginPath();
  for (let k = 0; k < 8; k++) {
    const a = rot + k * Math.PI / 4 - Math.PI / 2, rr = k % 2 ? r * 0.28 : r;
    c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  c.closePath();
}
function heartPath(c, x, y, s) {
  c.beginPath(); c.moveTo(x, y + s * 0.35);
  c.bezierCurveTo(x - s * 1.1, y - s * 0.35, x - s * 0.5, y - s * 1.1, x, y - s * 0.45);
  c.bezierCurveTo(x + s * 0.5, y - s * 1.1, x + s * 1.1, y - s * 0.35, x, y + s * 0.35);
  c.closePath();
}

/* ---------- shared pieces ---------- */
function clouds(c, t, n, seed, col, a, yMin, yMax, speed = 12) {
  c.save(); c.fillStyle = col; c.globalAlpha *= a;
  for (let i = 0; i < n; i++) {
    const s = 0.7 + rnd(seed + i) * 0.9, y = lerp(yMin, yMax, rnd(seed + i * 3 + 1));
    const x = mod(rnd(seed + i * 7) * (TW + 500) + t * speed * (0.5 + s * 0.5), TW + 500) - 250;
    c.beginPath(); circ(c, x, y, 40 * s); circ(c, x + 45 * s, y - 22 * s, 52 * s);
    circ(c, x + 100 * s, y - 6 * s, 42 * s); circ(c, x + 140 * s, y + 6 * s, 30 * s); c.fill();
    c.beginPath(); c.roundRect(x - 30 * s, y, 200 * s, 36 * s, 18 * s); c.fill();
  }
  c.restore();
}
function hills(c, baseY, amp, col, seed, wave = 1) {
  c.fillStyle = col; c.beginPath(); c.moveTo(0, TH);
  for (let x = 0; x <= TW; x += 20) {
    c.lineTo(x, baseY + Math.sin(x * 0.0035 * wave + seed) * amp + Math.sin(x * 0.009 + seed * 2) * amp * 0.4);
  }
  c.lineTo(TW, TH); c.closePath(); c.fill();
}
function sparkles(c, t, n, seed, yMax, col = '#fff', size = 9) {
  c.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const x = rnd(seed + i * 2.3) * TW, y = rnd(seed + i * 5.1) * yMax;
    const tw = 0.5 + 0.5 * Math.sin(t * (1 + rnd(seed + i) * 2) + i * 2);
    c.globalAlpha = 0.25 + tw * 0.75;
    star4(c, x, y, size * (0.5 + tw * 0.8) * (0.6 + rnd(seed + i * 9)), 0); c.fill();
  }
  c.globalAlpha = 1;
}
function petals(c, t, n, seed, o = {}) {
  const wind = o.wind ?? 120, sz = o.size ?? 1, al = o.alpha ?? 1, cols = o.cols || ['#ffb3cd', '#ffc6da', '#ffd8e6'];
  c.save(); c.globalAlpha *= al;
  for (let i = 0; i < n; i++) {
    const a = rnd(seed + i * 1.7), b = rnd(seed + i * 2.9 + 5), d = rnd(seed + i * 4.1 + 9), e = rnd(seed + i * 5.3 + 2);
    const per = 10 + a * 10, p = ((t / per) + b) % 1;
    const x = mod(d * TW + p * wind * per * 0.4 + Math.sin(p * TAU * 2 + i) * 45, TW), y = -20 + p * (TH + 60);
    const fl = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.4 + i * 1.3)), w = (8 + e * 7) * sz;
    c.save(); c.translate(x, y); c.rotate(t * (0.6 + a) + i); c.scale(1, fl); c.fillStyle = cols[i % cols.length];
    c.beginPath(); c.moveTo(0, -w * 0.5);
    c.bezierCurveTo(w, -w * 1.1, w * 1.1, w * 0.8, 0, w);
    c.bezierCurveTo(-w * 1.1, w * 0.8, -w, -w * 1.1, 0, -w * 0.5); c.fill(); c.restore();
  }
  c.restore();
}
function sakuraTree(c, x, y, s, t, seed) {
  c.strokeStyle = '#9b7488'; c.lineCap = 'round';
  c.lineWidth = 30 * s; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 14 * s, y - 120 * s, x + 6 * s, y - 250 * s); c.stroke();
  c.lineWidth = 14 * s;
  c.beginPath(); c.moveTo(x + 2 * s, y - 170 * s); c.quadraticCurveTo(x + 90 * s, y - 200 * s, x + 150 * s, y - 290 * s); c.stroke();
  c.beginPath(); c.moveTo(x - 4 * s, y - 200 * s); c.quadraticCurveTo(x - 90 * s, y - 230 * s, x - 150 * s, y - 300 * s); c.stroke();
  const cols = ['#ffb0cb', '#ffc2d6', '#ffa3c3', '#ffd0e0'];
  for (let i = 0; i < 48; i++) {
    const bx = x + (rnd(seed + i) - 0.5) * 420 * s, by = y - 310 * s + (rnd(seed + i * 3) - 0.5) * 230 * s - Math.abs(bx - x) * 0.16;
    const r = (42 + rnd(seed + i * 5) * 48) * s, sw = Math.sin(t * 0.8 + i) * 3 * s;
    c.fillStyle = cols[i % 4]; c.beginPath(); circ(c, bx + sw, by, r); c.fill();
  }
  c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath();
  for (let i = 0; i < 26; i++) {
    const bx = x + (rnd(seed + i * 11) - 0.5) * 400 * s, by = y - 330 * s + (rnd(seed + i * 13) - 0.5) * 210 * s - Math.abs(bx - x) * 0.16;
    circ(c, bx, by, (10 + rnd(seed + i) * 14) * s);
  }
  c.fill();
}
function skyline(c, baseY, seed, col, hMin, hMax, winCol, t, lit = 0.5) {
  let x = -20, i = 0;
  while (x < TW + 40) {
    const w = 70 + rnd(seed + i) * 90, h = hMin + rnd(seed + i * 3) * (hMax - hMin);
    c.fillStyle = col; c.beginPath(); c.roundRect(x, baseY - h, w, h + 80, [10, 10, 0, 0]); c.fill();
    c.fillStyle = winCol;
    for (let wy = baseY - h + 18; wy < baseY - 14; wy += 28) for (let wx = x + 12; wx < x + w - 14; wx += 24) {
      if (rnd(seed + i * 100 + wx * 0.1 + wy) < lit) { c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 0.5 + wx); c.fillRect(wx, wy, 10, 15); }
    }
    c.globalAlpha = 1; x += w + 6 + rnd(seed + i * 9) * 14; i++;
  }
}
function snow(c, t, seed = 3) {
  const L = [{ n: 70, s: 2.2, v: 50 }, { n: 55, s: 3.4, v: 85 }, { n: 32, s: 5.5, v: 125 }];
  c.fillStyle = '#fff';
  L.forEach((l, li) => {
    c.globalAlpha = 0.5 + li * 0.2; c.beginPath();
    for (let i = 0; i < l.n; i++) {
      const a = rnd(seed + li * 100 + i), b = rnd(seed + li * 100 + i * 3 + 1);
      circ(c, mod(a * TW + Math.sin(t * 0.6 + i) * 30 + t * 12 * (li + 1), TW), mod(b * TH + t * l.v, TH), l.s);
    }
    c.fill();
  });
  c.globalAlpha = 1;
}
function mochi(c, x, y, r, t, o = {}) { // original little rice-cake mascot, (x,y) = bottom centre
  const sq = 1 + 0.06 * Math.sin(t * 6 + (o.ph || 0));
  c.save(); c.translate(x, y); c.scale(1 / sq, sq);
  c.fillStyle = 'rgba(180,120,160,0.18)'; c.beginPath(); c.ellipse(0, 0, r * 1.1, r * 0.22, 0, 0, TAU); c.fill();
  c.fillStyle = '#fffdfb'; c.strokeStyle = '#f3c9db'; c.lineWidth = Math.max(1.5, r * 0.09);
  c.beginPath(); c.ellipse(0, -r * 0.82, r * 1.15, r * 0.84, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#9fdcae'; c.beginPath(); c.ellipse(-r * 0.08, -r * 1.7, r * 0.3, r * 0.14, -0.6, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(r * 0.22, -r * 1.72, r * 0.28, r * 0.13, 0.5, 0, TAU); c.fill();
  c.fillStyle = '#6b4f6e'; const blink = (Math.floor(t * 0.7 + (o.ph || 0)) % 5 === 0) && (t * 0.7 % 1) < 0.12;
  if (blink) { c.fillRect(-r * 0.5, -r * 0.8, r * 0.28, r * 0.06); c.fillRect(r * 0.22, -r * 0.8, r * 0.28, r * 0.06); }
  else { c.beginPath(); circ(c, -r * 0.4, -r * 0.78, r * 0.11); circ(c, r * 0.4, -r * 0.78, r * 0.11); c.fill(); }
  c.fillStyle = 'rgba(255,140,175,0.55)'; c.beginPath(); c.ellipse(-r * 0.68, -r * 0.55, r * 0.2, r * 0.12, 0, 0, TAU); c.ellipse(r * 0.68, -r * 0.55, r * 0.2, r * 0.12, 0, 0, TAU); c.fill();
  c.strokeStyle = '#6b4f6e'; c.lineWidth = Math.max(1.2, r * 0.06); c.beginPath(); c.arc(-r * 0.09, -r * 0.62, r * 0.09, 0.1, Math.PI - 0.1); c.arc(r * 0.09, -r * 0.62, r * 0.09, 0.1, Math.PI - 0.1); c.stroke();
  c.restore();
}
function chibi(c, x, y, s, o, t, opt = {}) { // original chibi kids; (x,y)= feet
  const ph = opt.ph || 0, bob = opt.bob ?? 1;
  c.save(); c.translate(x, y - Math.abs(Math.sin(t * 2.4 + ph)) * 4 * bob * s); c.scale(s * (opt.flip ? -1 : 1), s);
  c.fillStyle = 'rgba(80,50,110,0.18)'; c.beginPath(); c.ellipse(0, 4 + Math.abs(Math.sin(t * 2.4 + ph)) * 4 * bob, 30, 7, 0, 0, TAU); c.fill();
  c.fillStyle = o.hair; c.beginPath(); circ(c, 0, -98, 41);
  if (o.style === 'girl') { circ(c, -36, -78, 17); circ(c, 36, -78, 17); }
  c.fill();
  c.fillStyle = '#ffe2d2'; c.fillRect(-12, -18, 9, 16); c.fillRect(3, -18, 9, 16);
  c.fillStyle = '#7a5870'; c.beginPath(); c.ellipse(-8, -3, 11, 6, 0, 0, TAU); c.ellipse(8, -3, 11, 6, 0, 0, TAU); c.fill();
  c.fillStyle = o.cloth; c.beginPath(); c.roundRect(-22, -66, 44, 52, 16); c.fill();
  if (o.style === 'girl') { c.beginPath(); c.moveTo(-26, -24); c.lineTo(26, -24); c.lineTo(20, -40); c.lineTo(-20, -40); c.fill(); }
  if (o.scarf) { c.fillStyle = o.scarf; c.beginPath(); c.roundRect(-24, -72, 48, 14, 7); c.fill(); c.beginPath(); c.roundRect(8, -70, 12, 32, 6); c.fill(); }
  c.fillStyle = o.cloth;
  const wv = opt.wave ? Math.sin(t * 6 + ph) * 0.5 - 1.1 : 0.15;
  c.save(); c.translate(-24, -58); c.rotate(0.2); c.beginPath(); c.roundRect(-6, 0, 12, 30, 6); c.fill(); c.restore();
  c.save(); c.translate(24, -58); c.rotate(wv); c.beginPath(); c.roundRect(-6, 0, 12, 30, 6); c.fill();
  c.fillStyle = '#ffe2d2'; c.beginPath(); circ(c, 0, 32, 7); c.fill(); c.restore();
  c.fillStyle = '#ffe2d2'; c.beginPath(); circ(c, 0, -96, 36); c.fill();
  c.fillStyle = o.hair; c.beginPath(); c.arc(0, -98, 38, Math.PI * 1.04, Math.PI * 1.96);
  c.lineTo(30, -112); c.lineTo(14, -102); c.lineTo(2, -114); c.lineTo(-12, -102); c.lineTo(-30, -112); c.closePath(); c.fill();
  if (o.style === 'girl') { c.fillStyle = o.bow || '#ff7fae'; c.beginPath(); circ(c, 28, -128, 9); circ(c, 44, -122, 9); c.fill(); c.beginPath(); circ(c, 36, -125, 4); c.fill(); }
  c.fillStyle = '#5b4263';
  const bl = (Math.floor(t * 0.6 + ph) % 4 === 0) && ((t * 0.6 + ph) % 1) < 0.1;
  if (bl) { c.fillRect(-18, -92, 12, 3); c.fillRect(6, -92, 12, 3); }
  else { c.beginPath(); c.ellipse(-12, -92, 4.2, 6, 0, 0, TAU); c.ellipse(12, -92, 4.2, 6, 0, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); circ(c, -13.5, -94, 1.8); circ(c, 10.5, -94, 1.8); c.fill(); }
  c.fillStyle = 'rgba(255,125,165,0.55)'; c.beginPath(); c.ellipse(-22, -82, 7, 4.5, 0, 0, TAU); c.ellipse(22, -82, 7, 4.5, 0, 0, TAU); c.fill();
  c.strokeStyle = '#5b4263'; c.lineWidth = 2.2; c.beginPath(); c.arc(0, -84, 4.5, 0.15, Math.PI - 0.15); c.stroke();
  c.restore();
}
function floatingHearts(c, t, x, y, seed, n = 4) {
  for (let i = 0; i < n; i++) {
    const per = 4 + rnd(seed + i) * 2, p = ((t / per) + i / n) % 1;
    c.globalAlpha = Math.sin(p * Math.PI) * 0.9; c.fillStyle = i % 2 ? '#ff7fae' : '#ffb0cc';
    heartPath(c, x + Math.sin(p * 6 + i) * 26 + (i - n / 2) * 12, y - p * 130, 10 + rnd(seed + i * 3) * 6); c.fill();
  }
  c.globalAlpha = 1;
}

/* ---------- scene 1: sakura dawn ---------- */
function sceneSakura(c, t, lt, dur) {
  sky(c, [[0, '#bda8f0'], [0.45, '#ffb9d3'], [0.8, '#ffdcc2'], [1, '#fff0d2']]);
  glow(c, 1330, 470, 460, [255, 236, 190], 0.9);
  c.fillStyle = '#fff3c9'; c.beginPath(); circ(c, 1330, 470, 118); c.fill();
  sparkles(c, t, 26, 11, 380, '#fff');
  clouds(c, t, 6, 5, '#fff', 0.85, 80, 330);
  hills(c, 545, 38, '#dcc7f2', 1.3); hills(c, 600, 32, '#c6e8d0', 4.1, 1.2);
  for (let i = 0; i < 5; i++) sakuraTree(c, 1050 + i * 190, 620, 0.42, t, 40 + i * 9);
  hills(c, 668, 14, '#f9d1e0', 2.2, 0.6);
  sakuraTree(c, 300, 700, 1.5, t, 7); sakuraTree(c, 1700, 710, 1.0, t, 21);
  hills(c, 712, 10, '#ffe4ee', 6.2, 0.8);
  const q = ease(clamp(lt / 50));
  chibi(c, lerp(740, 880, q), 712, 1.15, { hair: '#6c4a73', cloth: '#ffd4e4', style: 'girl', bow: '#ff7fae' }, t, { wave: true, ph: 0 });
  chibi(c, lerp(1190, 1050, q), 712, 1.15, { hair: '#4c3a66', cloth: '#bfe0ff', style: 'boy' }, t, { ph: 1.3 });
  floatingHearts(c, t, 965, 540, 3, 4);
  petals(c, t, 80, 1, { wind: 150 });
}

/* ---------- scene 2: railway crossing + little train ---------- */
function drawTrain(c, xh, t) {
  const cw = 460, gap = 16, top = 440, h = 160;
  for (let i = 0; i < 4; i++) {
    const xe = xh - i * (cw + gap), x = xe - cw;
    if (xe < -50 || x > TW + 50) continue;
    c.fillStyle = '#fff7ee'; c.beginPath(); c.roundRect(x, top, cw, h, i === 0 ? [22, 74, 22, 22] : 22); c.fill();
    c.fillStyle = '#ffa6c6'; c.fillRect(x, top + 88, cw, 22);
    c.fillStyle = '#a9d8ff'; c.fillRect(x, top + 112, cw, 12);
    for (let k = 0; k < 6; k++) {
      c.fillStyle = '#bfe6ff'; c.beginPath(); c.roundRect(x + 24 + k * 70, top + 22, 52, 48, 12); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.roundRect(x + 30 + k * 70, top + 27, 14, 20, 6); c.fill();
    }
    c.fillStyle = '#6d6088';
    for (const wx of [x + 70, x + 130, x + cw - 130, x + cw - 70]) { c.beginPath(); circ(c, wx, top + h + 6, 17); c.fill(); }
    c.fillRect(x + 10, top + h - 6, cw - 20, 8);
    c.strokeStyle = '#8c7fa5'; c.lineWidth = 4; c.beginPath(); c.moveTo(x + cw * 0.4, top); c.lineTo(x + cw * 0.5, top - 26); c.lineTo(x + cw * 0.6, top); c.stroke();
    if (i < 3) { c.fillStyle = '#8c7fa5'; c.fillRect(xe, top + 100, gap, 10); }
  }
  c.fillStyle = '#ffe98a'; c.beginPath(); circ(c, xh - 14, top + 120, 11); c.fill();
  glow(c, xh + 20, top + 120, 120, [255, 236, 150], 0.5);
  // little speed puffs
  c.fillStyle = 'rgba(255,255,255,0.7)';
  for (let k = 0; k < 4; k++) { const pp = mod(t * 1.2 + k * 0.25, 1); c.beginPath(); circ(c, xh - 4 * cw - 80 - pp * 160, 420 - pp * 40, 14 + pp * 14); c.globalAlpha = 1 - pp; c.fill(); }
  c.globalAlpha = 1;
}
function sceneCrossing(c, t, lt, dur) {
  sky(c, [[0, '#9cc9ff'], [0.5, '#d9c3f5'], [1, '#ffd9d0']]);
  glow(c, 400, 420, 380, [255, 235, 200], 0.7);
  clouds(c, t, 6, 17, '#fff', 0.9, 70, 300, 14);
  skyline(c, 560, 5, '#b9aee6', 90, 250, '#fff6c8', t, 0.25);
  hills(c, 565, 20, '#cfe9d4', 3.3, 1.5);
  for (let i = 0; i < 6; i++) sakuraTree(c, 150 + i * 330, 580, 0.48, t, 60 + i * 5);
  // ground, track bed
  c.fillStyle = '#c3b6dc'; c.fillRect(0, 586, TW, TH - 586);
  c.fillStyle = '#a99cc6'; c.fillRect(0, 606, TW, 12);
  c.fillStyle = '#8f83ad'; for (let x = -((t * 0) % 40); x < TW; x += 52) c.fillRect(x, 620, 26, 8);
  // power poles & wires
  for (let i = 0; i < 5; i++) {
    const px = 120 + i * 440; c.fillStyle = '#7d6f9a'; c.fillRect(px - 7, 250, 14, 340); c.fillRect(px - 60, 276, 120, 9);
  }
  c.strokeStyle = 'rgba(90,75,125,0.7)'; c.lineWidth = 2;
  for (const dy of [280, 296]) for (let i = 0; i < 4; i++) {
    const x0 = 120 + i * 440, x1 = x0 + 440; c.beginPath(); c.moveTo(x0 - 50, dy); c.quadraticCurveTo((x0 + x1) / 2, dy + 46, x1 - 50, dy); c.stroke();
  }
  // train
  const ct = mod(t, 28), tx = lerp(-60, TW + 4 * 476 + 60, clamp((ct - 5) / 17));
  const armed = ct > 1.2 && ct < 24.3;
  if (ct > 5 && ct < 22) drawTrain(c, tx, t);
  // foreground road + crossing gear
  c.fillStyle = '#e8dff2'; c.fillRect(0, 690, TW, 66);
  c.fillStyle = '#fff'; for (let x = 20; x < TW; x += 120) c.fillRect(x, 718, 60, 8);
  const px = 1580; c.fillStyle = '#fff'; c.fillRect(px - 8, 360, 16, 330);
  c.fillStyle = '#e8587c'; for (let k = 0; k < 6; k++) c.fillRect(px - 8, 380 + k * 52, 16, 26);
  c.save(); c.translate(px, 372); c.fillStyle = '#fff'; c.strokeStyle = '#e8587c'; c.lineWidth = 8;
  for (const a of [Math.PI / 4, -Math.PI / 4]) { c.save(); c.rotate(a); c.beginPath(); c.roundRect(-70, -13, 140, 26, 6); c.fill(); c.stroke(); c.restore(); }
  c.restore();
  for (const [lx, ph] of [[px - 40, 0], [px + 40, 1]]) {
    const on = armed && Math.floor(t * 2.2 + ph) % 2 === 0;
    c.fillStyle = on ? '#ff4f6e' : '#7c4c62'; c.beginPath(); circ(c, lx, 440, 18); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(lx, 440, 18, 0, TAU); c.stroke();
    if (on) glow(c, lx, 440, 90, [255, 90, 120], 0.7);
  }
  let a2 = 1.3; // gate arm: 1.3 rad = up, 0 = down
  if (ct >= 1.2 && ct < 2.8) a2 = lerp(1.3, 0, ease((ct - 1.2) / 1.6));
  else if (ct >= 2.8 && ct < 22.5) a2 = 0;
  else if (ct >= 22.5 && ct < 24.3) a2 = lerp(0, 1.3, ease((ct - 22.5) / 1.8));
  c.save(); c.translate(px, 640); c.rotate(Math.PI + a2);
  for (let k = 0; k < 10; k++) { c.fillStyle = k % 2 ? '#fff' : '#ff6f8f'; c.fillRect(k * 52, -9, 52, 18); }
  c.restore();
  c.fillStyle = '#e8587c'; c.beginPath(); circ(c, px, 640, 14); c.fill();
  // waiting kids
  chibi(c, 330, 742, 1.25, { hair: '#6c4a73', cloth: '#ffd4e4', style: 'girl', bow: '#ff7fae', scarf: '#fff' }, t, { ph: 0.4 });
  chibi(c, 450, 742, 1.25, { hair: '#4c3a66', cloth: '#bfe0ff', style: 'boy' }, t, { ph: 2.1 });
  petals(c, t, 34, 90, { wind: 200, alpha: 0.9 });
}

/* ---------- scene 3: snowy night ---------- */
function sceneSnow(c, t, lt, dur) {
  sky(c, [[0, '#1a1c4a'], [0.5, '#3b3b80'], [1, '#7a63a8']]);
  sparkles(c, t, 70, 31, 360, '#fff6d6', 8);
  glow(c, 1500, 170, 330, [255, 240, 200], 0.55);
  c.fillStyle = '#fff4d6'; c.beginPath(); circ(c, 1500, 170, 80); c.fill();
  c.fillStyle = 'rgba(240,215,170,0.5)'; c.beginPath(); circ(c, 1475, 150, 14); circ(c, 1525, 195, 10); circ(c, 1520, 140, 7); c.fill();
  clouds(c, t, 4, 44, '#5c5aa0', 0.7, 100, 300, 8);
  hills(c, 520, 36, '#6f72b6', 2.5, 1.1);
  // little houses
  const hx = [120, 420, 760, 1560, 1790];
  hx.forEach((x, i) => {
    const w = 190 + (i % 2) * 40, h = 130 + (i % 3) * 18, y = 640 - h;
    c.fillStyle = i % 2 ? '#524f9a' : '#5c579f'; c.beginPath(); c.roundRect(x, y, w, h, 12); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - 16, y + 6); c.lineTo(x + w / 2, y - 74); c.lineTo(x + w + 16, y + 6); c.quadraticCurveTo(x + w / 2, y + 28, x - 16, y + 6); c.fill();
    c.fillStyle = '#e9e5ff'; c.beginPath(); c.moveTo(x - 16, y + 6); c.lineTo(x + w / 2, y - 74); c.lineTo(x + w + 16, y + 6); c.lineTo(x + w / 2, y - 36); c.closePath(); c.globalAlpha = 0.25; c.fill(); c.globalAlpha = 1;
    const flick = 0.85 + 0.15 * Math.sin(t * 2 + i);
    c.fillStyle = '#ffd98a'; c.globalAlpha = flick; c.beginPath(); c.roundRect(x + 26, y + 40, 44, 50, 8); c.roundRect(x + w - 70, y + 40, 44, 50, 8); c.fill(); c.globalAlpha = 1;
    glow(c, x + 48, y + 66, 70, [255, 214, 130], 0.35);
  });
  c.fillStyle = '#e8ecff'; c.beginPath(); c.moveTo(0, TH); for (let x = 0; x <= TW; x += 20) c.lineTo(x, 640 + Math.sin(x * 0.004) * 12); c.lineTo(TW, TH); c.fill();
  c.fillStyle = '#f7f5ff'; c.beginPath(); c.moveTo(0, TH); for (let x = 0; x <= TW; x += 20) c.lineTo(x, 700 + Math.sin(x * 0.003 + 2) * 10); c.lineTo(TW, TH); c.fill();
  // lamp
  const lx = 1330; c.fillStyle = '#5f5d93'; c.fillRect(lx - 7, 360, 14, 340); c.beginPath(); c.roundRect(lx - 28, 330, 56, 40, 12); c.fill();
  const pulse = 0.85 + 0.15 * Math.sin(t * 1.3);
  glow(c, lx, 352, 300 * pulse, [255, 220, 140], 0.7);
  c.fillStyle = '#ffeaa8'; c.beginPath(); c.roundRect(lx - 20, 338, 40, 26, 8); c.fill();
  // snowman
  const sx = 560; c.fillStyle = '#fff'; c.strokeStyle = '#d7dcff'; c.lineWidth = 3;
  c.beginPath(); circ(c, sx, 676, 52); c.fill(); c.stroke(); c.beginPath(); circ(c, sx, 604, 38); c.fill(); c.stroke();
  c.fillStyle = '#ff9ab8'; c.beginPath(); c.roundRect(sx - 34, 628, 68, 14, 7); c.fill();
  c.fillStyle = '#5b4263'; c.beginPath(); circ(c, sx - 13, 598, 4); circ(c, sx + 13, 598, 4); c.fill();
  c.fillStyle = '#ffb05a'; c.beginPath(); c.moveTo(sx, 606); c.lineTo(sx + 26, 612); c.lineTo(sx, 616); c.fill();
  chibi(c, 1250, 722, 1.2, { hair: '#6c4a73', cloth: '#ffd4e4', style: 'girl', bow: '#ff7fae', scarf: '#ff8fb5' }, t, { ph: 0.8 });
  chibi(c, 1400, 722, 1.2, { hair: '#4c3a66', cloth: '#bfe0ff', style: 'boy', scarf: '#fff' }, t, { ph: 2.4 });
  floatingHearts(c, t, 1325, 560, 8, 3);
  snow(c, t);
}

/* ---------- scene 4: rainy evening + umbrella ---------- */
function sceneRain(c, t, lt, dur) {
  sky(c, [[0, '#7f87b8'], [0.5, '#bdaed6'], [1, '#f2cbd9']]);
  clouds(c, t, 7, 71, '#9aa0c9', 0.85, 60, 280, 18);
  skyline(c, 600, 77, '#8c86b8', 120, 330, '#ffe9a8', t, 0.35);
  const bk = [[255, 120, 170], [120, 220, 255], [255, 220, 120], [190, 150, 255]];
  for (let i = 0; i < 16; i++) {
    const bx = rnd(900 + i) * TW, by = 330 + rnd(910 + i) * 280, br = 40 + rnd(920 + i) * 50, p = 0.5 + 0.5 * Math.sin(t * 0.8 + i * 1.7);
    glow(c, bx, by, br, bk[i % 4], 0.22 + 0.2 * p);
  }
  c.fillStyle = '#a79cc3'; c.fillRect(0, 600, TW, TH - 600);
  const wet = grad(c, 0, 600, 0, TH, [[0, 'rgba(255,255,255,0.35)'], [1, 'rgba(255,255,255,0.05)']]); c.fillStyle = wet; c.fillRect(0, 600, TW, TH - 600);
  c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(0, 600, TW, 6);
  for (let i = 0; i < 6; i++) { // street-lamp reflections
    const rx = 160 + i * 330; c.fillStyle = 'rgba(255,230,160,0.22)'; c.beginPath(); c.roundRect(rx - 10, 620, 20, 120, 10); c.fill();
  }
  // lamps
  for (let i = 0; i < 4; i++) { const px = 260 + i * 520; c.fillStyle = '#6e6a98'; c.fillRect(px - 5, 340, 10, 270); c.beginPath(); c.roundRect(px - 22, 322, 44, 30, 10); c.fill(); glow(c, px, 340, 150, [255, 225, 150], 0.5); c.fillStyle = '#ffeaa8'; c.beginPath(); c.roundRect(px - 15, 328, 30, 18, 6); c.fill(); }
  // puddle ripples
  c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 2.5;
  for (let i = 0; i < 12; i++) {
    const per = 1.6 + rnd(950 + i), p = mod(t / per + rnd(960 + i), 1), rx = 80 + rnd(970 + i) * (TW - 160), ry = 640 + rnd(980 + i) * 90;
    c.globalAlpha = 1 - p; c.beginPath(); c.ellipse(rx, ry, 8 + p * 46, 2 + p * 12, 0, 0, TAU); c.stroke();
  }
  c.globalAlpha = 1;
  // umbrella + kids
  const ux = 960, uy = 400, sway = Math.sin(t * 0.9) * 0.03;
  chibi(c, ux - 55, 728, 1.3, { hair: '#6c4a73', cloth: '#ffd4e4', style: 'girl', bow: '#ff7fae' }, t, { bob: 0.3, ph: 0.2 });
  chibi(c, ux + 60, 728, 1.3, { hair: '#4c3a66', cloth: '#bfe0ff', style: 'boy' }, t, { bob: 0.3, ph: 1.9 });
  c.save(); c.translate(ux, uy); c.rotate(sway);
  c.strokeStyle = '#8b6f9c'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 150); c.stroke();
  c.fillStyle = '#ff9fc3'; c.beginPath(); c.arc(0, 0, 215, Math.PI, 0);
  const sc = 5; for (let k = 0; k < sc; k++) c.arc(215 - (k + 0.5) * (430 / sc), 0, 430 / sc / 2, 0, Math.PI, false);
  c.closePath(); c.fill();
  c.fillStyle = '#ffd1e3'; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(0, -214); c.quadraticCurveTo(-90 + k * 60, -130, -170 + k * 110, -8); c.lineTo(-120 + k * 110, -8); c.quadraticCurveTo(-60 + k * 40, -130, 0, -214); c.globalAlpha = k % 2 ? 0.0 : 0.55; c.fill(); c.globalAlpha = 1; }
  c.fillStyle = '#fff'; c.beginPath(); circ(c, 0, -218, 9); c.fill();
  c.restore();
  // rain
  c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 2.2; c.beginPath();
  for (let i = 0; i < 260; i++) {
    const a = rnd(300 + i), b = rnd(500 + i * 2), v = 900 * (0.7 + a * 0.6), x = mod(a * TW - t * 90, TW), y = mod(b * TH + t * v, TH + 30) - 20;
    c.moveTo(x, y); c.lineTo(x - 6, y + 26);
  }
  c.stroke();
}

/* ---------- scene 5: starry night, lanterns, fireflies ---------- */
function sceneStars(c, t, lt, dur) {
  sky(c, [[0, '#0b0a2c'], [0.5, '#2a1f5c'], [1, '#6e4c9c']]);
  sparkles(c, t, 130, 123, 520, '#fff7dc', 9);
  glow(c, 1400, 200, 380, [255, 235, 190], 0.4);
  c.fillStyle = '#fff2cf'; c.beginPath(); circ(c, 1400, 200, 118); c.fill();
  c.fillStyle = 'rgba(235,205,150,0.55)'; c.beginPath(); circ(c, 1360, 170, 22); circ(c, 1440, 240, 16); circ(c, 1425, 160, 11); circ(c, 1370, 245, 9); c.fill();
  // shooting stars
  for (let i = 0; i < 3; i++) {
    const per = 9, p = mod((t + i * 3.1) / per, 1); if (p > 0.16) continue; const q = p / 0.16;
    const sx = 300 + rnd(230 + Math.floor((t + i * 3.1) / per) + i) * 1000, sy = 40 + rnd(240 + Math.floor((t + i * 3.1) / per)) * 160;
    const x = sx + q * 420, y = sy + q * 230; c.strokeStyle = `rgba(255,245,210,${1 - q})`; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 110, y - 60); c.stroke(); c.fillStyle = `rgba(255,245,210,${1 - q})`; star4(c, x, y, 16, q * 3); c.fill();
  }
  hills(c, 560, 50, '#41306f', 4.4, 0.9);
  skyline(c, 640, 205, '#2d2358', 90, 240, '#ffd98a', t, 0.4);
  hills(c, 688, 22, '#241a49', 1.1, 1.3);
  // lanterns
  for (let i = 0; i < 14; i++) {
    const per = 22 + rnd(260 + i) * 12, p = mod(t / per + rnd(270 + i), 1), x = rnd(280 + i) * TW + Math.sin(p * 9 + i) * 40, y = lerp(TH + 40, -60, p), s = 0.7 + rnd(290 + i) * 0.8;
    glow(c, x, y, 70 * s, [255, 190, 100], 0.55);
    c.fillStyle = '#ffb868'; c.beginPath(); c.roundRect(x - 16 * s, y - 20 * s, 32 * s, 40 * s, 8 * s); c.fill();
    c.fillStyle = '#ffe3a0'; c.beginPath(); c.roundRect(x - 10 * s, y - 14 * s, 20 * s, 28 * s, 6 * s); c.fill();
  }
  // fireflies
  for (let i = 0; i < 40; i++) {
    const x = mod(rnd(310 + i) * TW + Math.sin(t * 0.4 + i) * 60, TW), y = 420 + rnd(320 + i) * 300 + Math.cos(t * 0.5 + i * 2) * 28, p = 0.5 + 0.5 * Math.sin(t * 1.6 + i * 3);
    glow(c, x, y, 20, [255, 250, 150], 0.25 + p * 0.6); c.fillStyle = '#fffbb5'; c.beginPath(); circ(c, x, y, 2.5); c.fill();
  }
  chibi(c, 900, 724, 1.25, { hair: '#6c4a73', cloth: '#ffd4e4', style: 'girl', bow: '#ff7fae' }, t, { ph: 0.3, wave: true });
  chibi(c, 1030, 724, 1.25, { hair: '#4c3a66', cloth: '#bfe0ff', style: 'boy' }, t, { ph: 1.7 });
}

/* ---------- scene 6: sunrise finale ---------- */
function sceneSunrise(c, t, lt, dur) {
  const q = ease(clamp(lt / Math.max(20, dur * 0.7)));
  sky(c, [[0, `rgb(${Math.round(lerp(60, 255, q))},${Math.round(lerp(50, 183, q))},${Math.round(lerp(120, 210, q))})`], [0.55, '#ffc9a8'], [1, '#fff0c8']]);
  const sy = lerp(TH + 100, 420, q);
  glow(c, 960, sy, 640, [255, 226, 160], 0.9); c.fillStyle = '#fff1bd'; c.beginPath(); circ(c, 960, sy, 130); c.fill();
  c.save(); c.translate(960, sy); c.globalAlpha = 0.18; c.fillStyle = '#fff';
  for (let k = 0; k < 14; k++) { c.save(); c.rotate(k * TAU / 14 + t * 0.05); c.beginPath(); c.moveTo(0, 0); c.lineTo(1500, -60); c.lineTo(1500, 60); c.fill(); c.restore(); }
  c.restore();
  sparkles(c, t, 40, 410, 420, '#fff', 10);
  clouds(c, t, 6, 83, '#fff', 0.9, 90, 330);
  hills(c, 545, 36, '#f0c9e6', 9.1, 1.1);
  // distant viaduct + tiny train
  c.fillStyle = '#e7b9d4'; c.fillRect(0, 560, TW, 14); for (let x = 20; x < TW; x += 140) c.fillRect(x, 574, 22, 40);
  const tx = mod(t * 90, TW + 700) - 350;
  c.fillStyle = '#fff7ee'; for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect(tx - i * 112, 520, 104, 40, 10); c.fill(); }
  c.fillStyle = '#ffa6c6'; for (let i = 0; i < 4; i++) c.fillRect(tx - i * 112, 540, 104, 7);
  hills(c, 640, 28, '#bfe6c9', 5.4, 1.0);
  sakuraTree(c, 360, 700, 1.4, t, 7); sakuraTree(c, 1560, 700, 1.25, t, 33); sakuraTree(c, 1800, 720, 0.8, t, 17);
  hills(c, 706, 12, '#ffe8f1', 6.2, 0.8);
  chibi(c, 900, 722, 1.2, { hair: '#6c4a73', cloth: '#ffd4e4', style: 'girl', bow: '#ff7fae' }, t, { ph: 0.1, wave: true });
  chibi(c, 1030, 722, 1.2, { hair: '#4c3a66', cloth: '#bfe0ff', style: 'boy' }, t, { ph: 1.5 });
  floatingHearts(c, t, 965, 560, 5, 5);
  petals(c, t, 110, 2, { wind: 130, size: 1.1 });
}

const SCENES = [sceneSakura, sceneCrossing, sceneSnow, sceneRain, sceneStars, sceneSunrise];
const SCENE_CUTS = [0, 0.17, 0.35, 0.53, 0.70, 0.86, 1];
const FADE = 3.0;

function drawTop(c, t, D) {
  c.save(); c.beginPath(); c.rect(0, 0, TW, TH); c.clip();
  const pro = typeof themeState !== 'undefined' && themeState.bd && themeState.bd !== 'sakura' && typeof drawBackdrop === 'function';
  const sakura = !pro;
  if (pro) drawBackdrop(c, t, D);
  else {
    const cuts = SCENE_CUTS.map(f => f * D);
    let idx = 0; for (let i = 0; i < SCENES.length; i++) if (t >= cuts[i]) idx = i;
    const drawScene = (i, alpha) => { c.save(); c.globalAlpha = alpha; SCENES[i](c, t, Math.max(0, t - cuts[i]), cuts[i + 1] - cuts[i]); c.restore(); };
    drawScene(idx, 1);
    if (idx < SCENES.length - 1) {
      const a = clamp((t - (cuts[idx + 1] - FADE / 2)) / FADE);
      if (a > 0) drawScene(idx + 1, ease(a));
    }
  }
  if (typeof drawGapFill === 'function') drawGapFill(c, t, D);
  const stillsOn = typeof themeState === 'undefined' || themeState.st === undefined || themeState.st;
  if (sakura && stillsOn && typeof drawStills === 'function') drawStills(c, t, D);
  // soft vignette
  const v = c.createRadialGradient(TW / 2, TH / 2, TH * 0.55, TW / 2, TH / 2, TW * 0.62);
  v.addColorStop(0, 'rgba(70,30,90,0)'); v.addColorStop(1, sakura ? 'rgba(70,30,90,0.22)' : 'rgba(0,0,10,0.35)'); c.fillStyle = v; c.fillRect(0, 0, TW, TH);
  c.restore();
}
