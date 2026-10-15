/* Photo layer: the user's own film stills, placed on a timeline.
   Each still is scaled to the full panel height, its sides melt into a blurred, tinted
   copy of itself (so nothing is cropped and there are no hard edges), then gets a soft
   pastel colour-grade, bloom, light-leak and mood particles (petals / snow / stars / fireflies).
   Edit STILLS below to move an image: s/e are seconds measured on the ORIGINAL 334 s song
   (they are scaled automatically if your audio length differs). */
'use strict';
const STILLS_REF = 334.29;
const STILLS = [
  // file         start  end   mood       zoom-in?  focus x,y (0-1)  note
  { f: 'stills/14.jpg', s: 15,  e: 31,  mood: 'sakura', zin: 1, fx: 0.50, fy: 0.45 },   // quiet intro, petals
  { f: 'stills/04.jpg', s: 38,  e: 54,  mood: 'sakura', zin: 1, fx: 0.50, fy: 0.55 },   // playful times together
  { f: 'stills/06.jpg', s: 61,  e: 77,  mood: 'leaves', zin: 0, fx: 0.50, fy: 0.55 },   // sunlit forest path
  { f: 'stills/13.jpg', s: 84,  e: 100, mood: 'dusk',   zin: 1, fx: 0.68, fy: 0.62 },   // dusk, power lines
  { f: 'stills/05.jpg', s: 106, e: 121, mood: 'snow',   zin: 1, fx: 0.55, fy: 0.40 },   // train door window
  { f: 'stills/12.jpg', s: 126, e: 141, mood: 'snow',   zin: 0, fx: 0.55, fy: 0.45 },   // hand on the glass
  { f: 'stills/07.jpg', s: 147, e: 162, mood: 'dusk',   zin: 1, fx: 0.55, fy: 0.55 },   // sunset in the grass
  { f: 'stills/09.jpg', s: 168, e: 183, mood: 'dusk',   zin: 1, fx: 0.55, fy: 0.45 },   // sad hallway
  { f: 'stills/10.jpg', s: 188, e: 203, mood: 'sakura', zin: 0, fx: 0.50, fy: 0.40 },   // umbrella girl
  { f: 'stills/01.jpg', s: 209, e: 223, mood: 'night',  zin: 1, fx: 0.50, fy: 0.55 },   // starry night
  { f: 'stills/02.jpg', s: 226, e: 240, mood: 'fireflies', zin: 0, fx: 0.50, fy: 0.45 }, // boy with the phone
  { f: 'stills/03.jpg', s: 244, e: 259, mood: 'night',  zin: 1, fx: 0.50, fy: 0.55 },   // sky full of stars
  { f: 'stills/11.jpg', s: 263, e: 278, mood: 'snow',   zin: 1, fx: 0.50, fy: 0.45 },   // footprints in snow
  { f: 'stills/15.jpg', s: 283, e: 298, mood: 'sakura', zin: 1, fx: 0.50, fy: 0.45 },   // facing each other
  { f: 'stills/08.jpg', s: 302, e: 324, mood: 'sakura', zin: 1, fx: 0.55, fy: 0.55 },   // the railway crossing
];
const STILL_FADE = 1.6;
const stillImgs = {};     // file -> {img, back, mask}
let stillScratch = null;

function loadStills() {
  return Promise.all(STILLS.map(s => new Promise(res => {
    const img = new Image();
    img.onload = () => { stillImgs[s.f] = { img }; prepStill(stillImgs[s.f]); res(); };
    img.onerror = () => res();
    img.src = s.f;
  })));
}
function prepStill(o) {
  const img = o.img, ar = img.width / img.height;
  // blurred, softly tinted "cover" copy that fills the whole panel
  const back = document.createElement('canvas'); back.width = TW; back.height = TH;
  const b = back.getContext('2d');
  let w = TW * 1.15, h = w / ar; if (h < TH * 1.15) { h = TH * 1.15; w = h * ar; }
  b.filter = 'blur(38px) saturate(1.25) brightness(1.04)';
  b.drawImage(img, (TW - w) / 2, (TH - h) / 2, w, h);
  b.filter = 'none';
  b.fillStyle = 'rgba(255,225,240,0.10)'; b.fillRect(0, 0, TW, TH);
  o.back = back;
  // alpha mask that feathers the sharp image's left/right edges into the blurred copy
  const wImg = TH * ar, fade = Math.min(230, wImg * 0.26), left = (TW - wImg) / 2;
  const mask = document.createElement('canvas'); mask.width = TW; mask.height = TH;
  const m = mask.getContext('2d');
  const g = m.createLinearGradient(left, 0, left + wImg, 0);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(fade / wImg, 'rgba(0,0,0,1)');
  g.addColorStop(1 - fade / wImg, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  m.fillStyle = g; m.fillRect(0, 0, TW, TH);
  o.mask = mask; o.ar = ar;
}
function fireflies(c, t, seed) {
  for (let i = 0; i < 30; i++) {
    const x = mod(rnd(seed + i) * TW + Math.sin(t * 0.4 + i) * 60, TW), y = 120 + rnd(seed + i * 2) * 600 + Math.cos(t * 0.5 + i * 2) * 26;
    const p = 0.5 + 0.5 * Math.sin(t * 1.6 + i * 3);
    glow(c, x, y, 22, [255, 250, 150], 0.25 + p * 0.55); c.fillStyle = '#fffbb5'; c.beginPath(); circ(c, x, y, 2.4); c.fill();
  }
}
function moodParticles(c, t, mood, seed) {
  if (mood === 'sakura') petals(c, t, 46, seed, { wind: 140, alpha: 0.95 });
  else if (mood === 'leaves') petals(c, t, 26, seed, { wind: 90, alpha: 0.9, cols: ['#ffd59a', '#ffc2d6', '#fff0c8'] });
  else if (mood === 'snow') snow(c, t, seed);
  else if (mood === 'night') { sparkles(c, t, 38, seed, TH, '#fff7dc', 9); }
  else if (mood === 'fireflies') fireflies(c, t, seed);
  else if (mood === 'dusk') { sparkles(c, t, 22, seed, TH * 0.7, '#fff3d0', 8); petals(c, t, 16, seed + 3, { wind: 100, alpha: 0.8 }); }
}
function drawStills(c, t, D) {
  const k = D / STILLS_REF;
  for (let si = 0; si < STILLS.length; si++) {
    const S = STILLS[si], o = stillImgs[S.f]; if (!o) continue;
    const s = S.s * k, e = S.e * k;
    const a = (typeof clipAlphaAt === 'function') ? clipAlphaAt(s, e, t, STILL_FADE, true)
      : ((t < s || t > e) ? 0 : ease(clamp((t - s) / STILL_FADE)) * ease(clamp((e - t) / STILL_FADE)));
    if (a <= 0) continue;
    const p = clamp((t - s) / (e - s)), q = S.zin ? p : 1 - p;
    const zoom = 1 + 0.085 * ease(q) + 0.012;
    c.save(); c.globalAlpha = a;
    // 1) blurred, tinted backdrop (slowly drifts)
    const bz = 1.06 + 0.03 * p;
    c.drawImage(o.back, TW / 2 - TW * bz / 2 + (p - 0.5) * 30, TH / 2 - TH * bz / 2, TW * bz, TH * bz);
    if (o.ar < 1.3) {
      // 2) small portrait/square stills: a gently swaying rounded "photo card" floating over the blurred backdrop
      const ch = TH * 0.84, cw = ch * o.ar, z = 1 + 0.035 * ease(q), b = 10;
      c.save(); c.translate(TW / 2, TH / 2 + 4); c.rotate(Math.sin(t * 0.55 + si) * 0.022); c.scale(z, z);
      c.shadowColor = 'rgba(255,130,185,0.6)'; c.shadowBlur = 56; c.fillStyle = '#fff';
      c.beginPath(); c.roundRect(-cw / 2 - b, -ch / 2 - b, cw + 2 * b, ch + 2 * b, 30); c.fill();
      c.shadowBlur = 0; c.save(); c.beginPath(); c.roundRect(-cw / 2, -ch / 2, cw, ch, 22); c.clip();
      c.imageSmoothingQuality = 'high'; c.drawImage(o.img, -cw / 2, -ch / 2, cw, ch); c.restore();
      c.fillStyle = 'rgba(255,190,215,0.85)'; c.save(); c.translate(-cw / 2 + 10, -ch / 2 - 8); c.rotate(-0.5); c.fillRect(-46, -14, 92, 28); c.restore();
      c.save(); c.translate(cw / 2 - 10, ch / 2 + 8); c.rotate(-0.5); c.fillRect(-46, -14, 92, 28); c.restore();
      c.restore();
    } else {
    // 2) sharp still, Ken-Burns zoom toward the focus point, feathered sides
    if (!stillScratch) { stillScratch = document.createElement('canvas'); stillScratch.width = TW; stillScratch.height = TH; }
    const f = stillScratch.getContext('2d');
    f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, TW, TH);
    const h = TH * zoom, w = h * o.ar;
    const cx = TW / 2, cy = TH / 2;
    let x = cx - w / 2 - (S.fx - 0.5) * w * (zoom - 1) * 1.1, y = cy - h / 2 - (S.fy - 0.5) * h * (zoom - 1) * 1.1;
    y = Math.min(0, Math.max(TH - h, y));
    f.imageSmoothingEnabled = true; f.imageSmoothingQuality = 'high';
    f.drawImage(o.img, x, y, w, h);
    f.globalCompositeOperation = 'destination-in'; f.drawImage(o.mask, 0, 0);
    c.drawImage(stillScratch, 0, 0);
    }
    // 3) pastel colour-grade, bloom and light-leak so every still shares one dreamy look
    c.globalCompositeOperation = 'soft-light';
    c.fillStyle = grad(c, 0, 0, TW, TH, [[0, 'rgba(255,170,215,0.55)'], [0.55, 'rgba(255,225,205,0.30)'], [1, 'rgba(180,170,255,0.55)']]);
    c.fillRect(0, 0, TW, TH);
    c.globalCompositeOperation = 'screen'; c.globalAlpha = a * 0.20; c.drawImage(o.back, 0, 0, TW, TH);
    c.globalAlpha = a * 0.55; glow(c, 230 + Math.sin(t * 0.25) * 90, 80, 520, [255, 190, 215], 0.30);
    glow(c, TW - 230 + Math.cos(t * 0.21) * 90, TH - 60, 520, [200, 190, 255], 0.28);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = a;
    moodParticles(c, t, S.mood, 200 + si * 17);
    c.restore();
  }
}
