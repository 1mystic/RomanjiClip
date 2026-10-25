# RomanjiClip — romaji + English lyric video studio

Make kawaii Japanese lyric videos in the browser: animated stage canvas, transport bar, audio waveform track, image/slide track, tap-to-sync lyrics, and a headless MP4 render pipeline.

## Features

Shipped:
- Stage canvas preview (animated scenes + film stills, karaoke sweep on romaji + English lines)
- Audio loading from the top bar, a **Load audio** button inside the empty audio track, clicking the empty track, or dragging a file onto it; waveform spike timeline, click/drag seek, transport bar (play/seek/fullscreen)
- Image/slide track synced to the timeline (built-in stills + uploads, drag blocks to move, start/end editor, stills.js exporter)
- Auto-fit: one click gives every image on the track an equal, back-to-back slot covering the whole audio length (with Undo)
- Seamless transitions: touching images crossfade with no dip; short gaps (under 3 s) fade through a dark gradient; banner media only fills long gaps
- Tap-to-sync lyrics (Space = tap, Backspace = undo) + per-line timings table (edit start AND end times, click a row to pause + seek for fine-tuning, ▶ per-row preview, Apply to preview, download lyrics.json)
- Studio layout: stage + transport, multi-track timeline (ruler, audio waveform, image track, lyric lane), tabbed inspector (Lyrics / Banner / Theme / Export)
- Editable title banner: text, 4 styles (card, ribbon, minimal, glow), 4 animations, custom image or video banner media (also fills empty gaps in the image track, toggleable), editable closing card, render-link export via URL params
- Template files: export the whole setup (theme, banner, stills timing, lyrics, optionally embedded banner media + uploaded images) as a `.romanjiclip.json` and import it back from the Theme tab
- Browser autosave (versioned `localStorage`): lyrics/timings, serializable theme+banner+timeline settings, and local-audio metadata are saved automatically with a visible status indicator plus a **Restore last session** button
- Project templates (Theme tab): five Japanese-minimal pastel looks — **Hanami Minimal** (default), **Tsuki Night**, **Washi Sun**, **Seigaiha Sky**, **Yuuyake Sunset** (new backdrops, Zen lyric bar, Washi/Hanko title cards) — plus **Studio Dark** and **One More Time, One More Chance** (Sakura Romance: animated scenes, 15 built-in film stills, kawaii title card + lyric panel, pink palette, Marshmallow font) — one click applies theme, banner and stills
- Theme studio: backdrops (Aurora, Bokeh, Soft Waves, Cinema, Sakura Romance), 4 lyric-bar templates x 3 variants, 9 palettes, 5 font sets — mix freely; render-link export via URL params
- One-click export (⬇ Export): realtime 1080p `.webm` with song audio, recorded in the browser
- Load lyrics from .json/.js/.txt; `romaji | English` paste format with section-tag/junk stripping

Coming:
- Full-quality MP4 from the UI (headless pipeline already exists via `node render.mjs`)

## Quick-start workflow

1. Open `index.html` in Chrome (double-click works; use `python3 -m http.server` if you want stills.js export).
2. Click **Load audio** (top bar or the audio track) or drop a file onto the track (waveform appears; click/drag to seek).
3. Click **Sync lyrics**, paste lines as `romaji | English` (or romaji in box 1, English in box 2).
4. Click **Start tapping**, then press **Space** (or TAP) as each line begins; **Backspace** undoes.
5. Fine-tune start/end times in the timings table (click a row to pause + jump there, ▶ previews the line), press **Apply** to refresh the preview.
6. Set the title banner (✎ Title banner at the top of the panel): title, artist, start/duration.
6. Add images with **+ Add images** on the image track; drag blocks to move, edit start/end in the clip editor, or click **Auto-fit to audio** to spread them evenly across the song.
7. Autosave runs automatically in this browser/site origin; use **↺ Restore last session** if needed.
8. Save your setup as a template file (Theme tab) to reuse it on the next song or move it across browsers/devices.
9. Preview on the stage canvas; click **Download lyrics.json** and **stills.js** to save your work.
10. Export: **⬇ Export → ● Record webm** captures the stage in realtime (1080p + song audio) as a downloadable `.webm` — keep the tab visible while it records.

## MP4 render (full quality)

```
npm install
npx playwright install chromium
node render.mjs --out lyric-video.mp4              # 1920x1080, 30 fps (ffmpeg required)
node render.mjs --w 1280 --h 720 --fps 24 --out draft.mp4   # quick draft
node render.mjs --ranges 0-20,120-140 --out test.mp4        # render only parts
node render.mjs --params "tpl=scallop&pal=Sakura&bd=sakura&st=1&bst=card" --out sakura.mp4   # theme/banner from the studio's Copy render link (text after ?)
```

Full length at 1080p/30fps takes roughly 25–40 minutes on a laptop.

## Project structure

- `index.html` — studio UI: stage canvas, transport bar, waveform track, image track, tap-to-sync panel
- `scenes.js` — Sakura Romance animated scenes
- `backdrops.js` — professional procedural backdrops (aurora, bokeh, waves, cinema)
- `stills.js` — built-in stills list with timings (`s`/`e` seconds)
- `lyrics.json` — default timed lyrics, fetched at startup (array of `{t, e?, romaji, en}`); saved browser session overrides it
- `render.mjs` — headless Playwright + ffmpeg MP4 pipeline
- `stills/` — built-in still images
- `fonts/` — bundled display fonts
- `package.json` — `playwright` dependency for rendering

## Notes

- Works offline / file-friendly: open `index.html` directly, no server or build step.
- Autosave is local-only: saved sessions live in this browser + site origin (`localStorage`) and do not sync to other browsers/devices.
- Local audio files and uploaded binary media (banner image/video, uploaded track images) are not stored as binary in autosave, so re-select/re-upload them after reload unless you use template export/import with embedded media.
- Uploads are session previews until export: downloaded `lyrics.json` replaces the repo file; downloaded `stills.js` needs the matching image files copied into `stills/` before `node render.mjs` picks them up.
