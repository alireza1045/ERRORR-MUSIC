# Project decisions

- The product is the Expo phone app in `expo/` (no web app): the user chose a store-installable app.
- Songs are bundled files under `expo/assets/audio/` and loaded with `require`: CDN asset pointers give relative URLs that a phone cannot resolve.
- The visualizer follows precomputed bass, mid and high envelopes per song (`expo/lib/envelopes.ts`, 30 values/s) instead of live audio sampling: live sampling needs the microphone permission on Android. A new song needs `python3 scripts/envelopes.py` run from `expo/`.
- All pictures come from brightness grids in `expo/lib/art-data.ts`; the large live picture is one Skia shader (`DitherArt`) or characters (`AsciiArt`), and list thumbnails are pre-printed PNGs, so only one or two canvases exist at a time (browsers cap WebGL contexts).
- Queue, lyric-line and time rules live in `expo/lib/queue.ts` without audio imports so `bun test` covers them.
