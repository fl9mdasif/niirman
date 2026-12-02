# Niirman

Scroll-driven villa tour built with Next.js.

```bash
npm install
npm run frames   # compresses ../asstes into public/ (needs Chrome or Edge)
npm run dev
```

- Text and chapter ranges: `lib/chapters.ts`
- Frame range, cut positions and portrait pan: `lib/timeline.json` (run `npm run frames` after changing it)
- Frames: 1920x1080 for wide screens, 900x1600 for portrait phones. Sizes and quality are set in `scripts/optimize-frames.mjs`.
- Put new source renders in `../asstes`, never directly in `public/`.
- To test on a phone, use `npm run build && npm start`.
- The consultation form opens the Cal.com booking popup. Set `NEXT_PUBLIC_CAL_LINK` for the public form and `CAL_API_KEY` on the web server for the admin booking list.
