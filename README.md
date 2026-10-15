# One More Time, One More Chance — kawaii lyric video

Layout: top 70% = animated scenes + your film stills, bottom 30% = romaji + English lyrics with a karaoke highlight sweep.

## 1. Put your files here
- `song.mp3`  (your audio, same folder as index.html)
- `lyrics.js` (see step 2). Until you replace it, placeholder lines are shown.
- `stills/01.jpg … 15.jpg` are already in place. Their timings are in `stills.js` (edit `s`/`e` seconds).

## 2. Add + time the lyrics (about 5 minutes)
1. Open `index.html` in Chrome (double-click works).
2. Click **Sync lyrics**. Paste your romaji into the first box and the English into the second
   (or paste `romaji | English` lines into the first box only). Section tags like [Chorus] and link junk are stripped.
3. Click **Start tapping** and press **Space** at the moment each line starts. Backspace = undo.
4. Fix any pairing or timing in the table, press **Apply** to preview, then **Download lyrics.js**
   and replace the `lyrics.js` in this folder.

## 3. Render the MP4
```
npm install
npx playwright install chromium
node render.mjs --out lyric-video.mp4              # 1920x1080, 30 fps (ffmpeg required)
node render.mjs --w 1280 --h 720 --fps 24 --out draft.mp4   # quick draft
node render.mjs --ranges 0-20,120-140 --out test.mp4        # render only parts
```
Full length at 1080p/30fps takes roughly 25–40 minutes on a laptop.
