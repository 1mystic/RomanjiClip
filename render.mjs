// Renders the lyric video to MP4:  node render.mjs [options]
//   --out video.mp4     output file            (default lyric-video.mp4)
//   --audio song.mp3    audio track            (default song.mp3)
//   --w 1920 --h 1080   resolution             (default 1920x1080)
//   --fps 30            frame rate             (default 30)
//   --ranges 0-20,100-110   only render these second-ranges (preview/tour)
//   --params "pal=Sakura&tpl=scallop&bd=sakura&b1=Title"   theme/banner query (use the studio's Copy render link, part after ?)
//   --stills 20,90,150  just save PNG stills at those times to ./out_stills
import { chromium } from 'playwright';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { spawn, spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const a = {}; for (let i = 2; i < process.argv.length; i += 2) a[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const W = +(a.w || 1920), H = +(a.h || 1080), FPS = +(a.fps || 30);
const AUDIO = path.resolve(dir, a.audio || 'song.mp3'), OUT = path.resolve(a.out || 'lyric-video.mp4');
const DUR = parseFloat(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', AUDIO]).stdout.toString()) || 334.29;

const mime = { '.html': 'text/html', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const server = http.createServer((req, res) => {
  const f = path.join(dir, decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
  if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(0);
const port = server.address().port;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox', '--disable-gpu'] });
const page = await browser.newPage({ viewport: { width: W, height: H } });
page.on('pageerror', e => console.error('page error:', e.message));
await page.goto(`http://localhost:${port}/index.html?render=1&w=${W}&h=${H}&dur=${DUR}${a.params ? '&' + String(a.params).replace(/^[?&]/, '') : ''}`);
await page.evaluate(() => window.ready);
const grab = t => page.evaluate(t => { window.renderFrame(t); return document.getElementById('c').toDataURL('image/jpeg', 0.94).slice(23); }, t);

async function renderRange(from, to, outFile) {
  const n = Math.round((to - from) * FPS);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-ss', String(from), '-t', String(to - from), '-i', AUDIO, '-map', '0:v', '-map', '1:a',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', outFile],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise(r => ff.on('close', r));
  const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    const buf = Buffer.from(await grab(from + i / FPS), 'base64');
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % (FPS * 10) === 0) process.stdout.write(`\r${outFile.split('/').pop()}  ${(100 * i / n).toFixed(0)}%  (${((Date.now() - t0) / 1000).toFixed(0)}s)   `);
  }
  ff.stdin.end(); await done; process.stdout.write('\n');
}

if (a.stills) {
  const od = path.resolve(a.outdir || 'out_stills'); fs.mkdirSync(od, { recursive: true });
  for (const s of a.stills.split(',')) fs.writeFileSync(path.join(od, `t${s}.jpg`), Buffer.from(await grab(+s), 'base64'));
  console.log('stills saved to', od);
} else if (a.ranges) {
  const parts = a.ranges.split(',').map(r => r.split('-').map(Number)), files = [];
  for (let i = 0; i < parts.length; i++) { const f = OUT.replace(/\.mp4$/, `_part${i}.mp4`); await renderRange(parts[i][0], parts[i][1], f); files.push(f); }
  const list = OUT.replace(/\.mp4$/, '_list.txt'); fs.writeFileSync(list, files.map(f => `file '${f}'`).join('\n'));
  spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', OUT]);
  files.forEach(f => fs.unlinkSync(f)); fs.unlinkSync(list);
} else await renderRange(0, DUR, OUT);

await browser.close(); server.close();
console.log('done →', a.stills ? 'stills' : OUT);
