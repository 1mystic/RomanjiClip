# RomanjiClip — romaji + English lyric video studio

Make kawaii Japanese lyric videos in the browser: animated stage canvas, transport bar, audio waveform track, image/slide track, tap-to-sync lyrics, and a headless MP4 render pipeline.

## Features

Shipped:
- Stage canvas preview (animated scenes + film stills, karaoke sweep on romaji + English lines)
- Audio file loading with waveform spike timeline, click/drag seek, transport bar (play/seek/fullscreen)
- Image/slide track synced to the timeline (built-in stills + uploads, drag blocks to move, start/end editor, stills.js exporter)
- Tap-to-sync lyrics (Space = tap, Backspace = undo) + per-line timings table (edit start AND end times, click a row to pause + seek for fine-tuning, ▶ per-row preview, Apply to preview, download lyrics.js)
- Studio layout: stage + transport, multi-track timeline (ruler, audio waveform, image track, lyric lane), tabbed inspector (Lyrics / Banner / Theme / Export)
- Editable title banner: text, 4 styles (card, ribbon, minimal, glow), 4 animations, custom image or video banner media (also fills empty gaps in the image track, toggleable), editable closing card, render-link export via URL params
- Theme studio (🎨 Theme): 4 lyric-panel templates x 3 variants each, 8 color palettes, 4 font sets — permute freely; Sakura · Marshmallow · scallop defaults always kept; render-link export via URL params
- One-click export (⬇ Export): realtime 1080p `.webm` with song audio, recorded in the browser
- Load lyrics from .js/.json/.txt; `romaji | English` paste format with section-tag/junk stripping

Coming:
- Full-quality MP4 from the UI (headless pipeline already exists via `node render.mjs`)

## Quick-start workflow

1. Open `index.html` in Chrome (double-click works; use `python3 -m http.server` if you want stills.js export).
2. Click **Load mp3** and pick your song (waveform appears; click/drag to seek).
3. Click **Sync lyrics**, paste lines as `romaji | English` (or romaji in box 1, English in box 2).
4. Click **Start tapping**, then press **Space** (or TAP) as each line begins; **Backspace** undoes.
5. Fine-tune start/end times in the timings table (click a row to pause + jump there, ▶ previews the line), press **Apply** to refresh the preview.
6. Set the title banner (✎ Title banner at the top of the panel): title, artist, start/duration.
6. Add images with **+ Add images** on the image track; drag blocks to move, edit start/end in the clip editor.
7. Preview on the stage canvas; click **Download lyrics.js** and **stills.js** to save your work.
8. Export: **⬇ Export → ● Record webm** captures the stage in realtime (1080p + song audio) as a downloadable `.webm` — keep the tab visible while it records.

## MP4 render (full quality)

```
npm install
npx playwright install chromium
node render.mjs --out lyric-video.mp4              # 1920x1080, 30 fps (ffmpeg required)
node render.mjs --w 1280 --h 720 --fps 24 --out draft.mp4   # quick draft
node render.mjs --ranges 0-20,120-140 --out test.mp4        # render only parts
```

Full length at 1080p/30fps takes roughly 25–40 minutes on a laptop.

## Project structure

- `index.html` — studio UI: stage canvas, transport bar, waveform track, image track, tap-to-sync panel
- `scenes.js` — animated background scenes
- `stills.js` — built-in stills list with timings (`s`/`e` seconds)
- `lyrics.js` — timed lyrics (`window.LYRICS`)
- `render.mjs` — headless Playwright + ffmpeg MP4 pipeline
- `stills/` — built-in still images
- `fonts/` — bundled display fonts
- `package.json` — `playwright` dependency for rendering

## Notes

- Works offline / file-friendly: open `index.html` directly, no server or build step.
- Uploads are session previews until export: downloaded `lyrics.js` replaces the repo file; downloaded `stills.js` needs the matching image files copied into `stills/` before `node render.mjs` picks them up.
