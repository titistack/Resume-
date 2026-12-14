# REDLINE

A cinematic, scroll-driven automotive experience — built as a real, responsive
website (React + Vite), not a mockup.

**Beyond the limit.** One studio session with a red performance coupe, driven by
the scroll position of the page.

## What is inside

| Section | What it does |
| --- | --- |
| Hero | Full-screen footage of the car, headline, chapter progress, vertical chapter rail |
| Experience | Pinned, scroll-controlled video: the frame follows the scroll, forward and back |
| Specifications | Six verified visual characteristics — no invented numbers |
| Gallery | Asymmetric grid of real frames from the footage, with a lightbox |
| About | Editorial brand statement with a subtle parallax still |
| Contact | Full-screen closing CTA |
| Footer | Navigation, social entries, back to top |

## The scroll experience

`ScrollExperience` pins a 100vh stage inside a tall section and maps the section's
scroll progress to `video.currentTime`:

- `src/lib/videoScrubber.js` owns the seek pipeline — one seek in flight at a time,
  a watchdog release, and a dead zone so idle frames are never re-seeked.
- `src/components/CarVideoController.jsx` owns the media element, waits for
  `loadedmetadata`, and exposes `setProgress()` imperatively, so scrolling never
  re-renders React. This is the seam where a Three.js / GLB renderer can replace
  the footage later without touching the scroll logic.
- The scroll loop runs on `requestAnimationFrame` only while the section is in
  view, and only writes styles when the progress actually changed.

The shipped video (`public/media/redline.mp4`) is encoded with every frame as a
keyframe, which makes `currentTime` seeking cheap enough to scrub smoothly.
Re-encode a replacement with:

```sh
ffmpeg -i in.mp4 -c:v libx264 -crf 24 -g 1 -keyint_min 1 -sc_threshold 0 \
  -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart public/media/redline.mp4
```

The audio track is used by the sound toggle in the header; the footage itself is
always muted for scrubbing.

## Accessibility & fallbacks

- `prefers-reduced-motion: reduce` replaces the pinned scrub with a static,
  image-led story — no pinning, no video, no parallax.
- The hero and experience keep a poster frame if the video cannot load.
- Semantic landmarks, labelled controls, visible focus rings, a skip link, and a
  keyboard-closable lightbox / menu (Escape).

## Develop

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

Assets live in `public/media` (footage and stills) and `public/fonts` (Archivo,
self-hosted). All stills are frames from the same footage — no stock imagery.
