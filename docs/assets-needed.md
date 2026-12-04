# Assets needed: result frames

The result steps show a named placeholder until a real app output replaces it.
Each placeholder is a plain scaled copy of `examples/video_2.png`, the
snowboarder still the tour already uses. No overlay or invented artwork.

Every placeholder is four files, a 640 px (1x) and a 1280 px (2x) copy in AVIF
and WebP, all under `src/assets/flows/`. The 2x AVIF stays at or under 180 KB
(measured: 71.9 KB). `pnpm` has no script for it: run
`node src/scripts/make-flow-results.ts` to rebuild from the source still.

| Flow | Step | Tool | Produce in the app | Settings | Source still | Placeholder base |
| --- | --- | --- | --- | --- | --- | --- |
| upscale | find-version | Upscale | The upscaled copy of the snowboarder still, opened at its new version | 4x, built-in model | `examples/video_2.png` (2752x1536) | `src/assets/flows/upscale-find-version-result` |
| remove-background | see-result | Remove background | The cut-out snowboarder on a transparent background | Hard edge, built-in model | `examples/video_2.png` | `src/assets/flows/remove-background-see-result-result` |
| mask | apply-mask | Mask | The still with the painted mask applied as a new version | Brush, 2048x1152 | `examples/video_2.png` | `src/assets/flows/mask-apply-mask-result` |
| versions | open-versions | Versions | The finished image at the third version | Three versions in the record | `examples/video_2.png` | `src/assets/flows/versions-open-versions-result` |
| video-tools | open-preview | Tools | A finished video clip, first frame | 5s, 16:9, 1080p, audio on | `examples/video_2.png` | `src/assets/flows/video-tools-open-preview-result` |
| image-tools | open-preview | Tools | A finished image | 2048x1152, built-in model | `examples/video_2.png` | `src/assets/flows/image-tools-open-preview-result` |
| clean-up | see-result | Clean up | The still with the brushed object removed | Quality engine, built-in model | `examples/video_2.png` | `src/assets/flows/clean-up-see-result-result` |
| restore | see-result | Restore | The still with faces repaired and color added | Faces and Colorize, built-in models | `examples/video_2.png` | `src/assets/flows/restore-see-result-result` |
| blur-background | see-result | Blur background | The snowboarder in focus against a soft background | Blur 80, built-in model | `examples/video_2.png` | `src/assets/flows/blur-background-see-result-result` |
| smooth-motion | see-result | Smooth motion | A smoother clip, first frame | Slow motion, built-in model | `examples/video_2.png` | `src/assets/flows/smooth-motion-see-result-result` |
| model-download | see-result | Upscale | The upscaled still after the model download | Fast tier, 2x | `examples/video_2.png` | `src/assets/flows/model-download-see-result-result` |

## Files to replace

For each base above, replace all four derivatives. Keep the names and the
widths, and keep the 2x AVIF at or under 180 KB.

- `upscale-find-version-result-1x.avif`
- `upscale-find-version-result-1x.webp`
- `upscale-find-version-result-2x.avif`
- `upscale-find-version-result-2x.webp`
- `remove-background-see-result-result-1x.avif`
- `remove-background-see-result-result-1x.webp`
- `remove-background-see-result-result-2x.avif`
- `remove-background-see-result-result-2x.webp`
- `mask-apply-mask-result-1x.avif`
- `mask-apply-mask-result-1x.webp`
- `mask-apply-mask-result-2x.avif`
- `mask-apply-mask-result-2x.webp`
- `versions-open-versions-result-1x.avif`
- `versions-open-versions-result-1x.webp`
- `versions-open-versions-result-2x.avif`
- `versions-open-versions-result-2x.webp`
- `video-tools-open-preview-result-1x.avif`
- `video-tools-open-preview-result-1x.webp`
- `video-tools-open-preview-result-2x.avif`
- `video-tools-open-preview-result-2x.webp`
- `image-tools-open-preview-result-1x.avif`
- `image-tools-open-preview-result-1x.webp`
- `image-tools-open-preview-result-2x.avif`
- `image-tools-open-preview-result-2x.webp`
- `clean-up-see-result-result-1x.avif`
- `clean-up-see-result-result-1x.webp`
- `clean-up-see-result-result-2x.avif`
- `clean-up-see-result-result-2x.webp`
- `restore-see-result-result-1x.avif`
- `restore-see-result-result-1x.webp`
- `restore-see-result-result-2x.avif`
- `restore-see-result-result-2x.webp`
- `blur-background-see-result-result-1x.avif`
- `blur-background-see-result-result-1x.webp`
- `blur-background-see-result-result-2x.avif`
- `blur-background-see-result-result-2x.webp`
- `smooth-motion-see-result-result-1x.avif`
- `smooth-motion-see-result-result-1x.webp`
- `smooth-motion-see-result-result-2x.avif`
- `smooth-motion-see-result-result-2x.webp`
- `model-download-see-result-result-1x.avif`
- `model-download-see-result-result-1x.webp`
- `model-download-see-result-result-2x.avif`
- `model-download-see-result-result-2x.webp`

## ComfyUI block loop

The block plays a short screen capture from `public/app/comfy/`. One 2x pair
serves every screen, paired with a 2x AVIF poster, sized for the block's
936 px content width and its 1872 px 2x screen:

- `comfy-loop-2x.mp4` and `comfy-loop-2x.webm`: 1872x1436 (measured: 1.1 MB and 1.1 MB)
- `comfy-loop-poster-2x.avif`: 1872x1436 (measured: 31.2 KB)

The poster is the first frame. `comfy-loop.ts` plays the video only while the
block is mostly in view, keeps the poster for reduced motion and when playback
fails, and loops the clip. `scripts/encode-comfy-loop.mjs` encodes the frames
from `src/scripts/render-comfy-frames.ts` with the BT.709 flags. The old
`comfy-loop-1x.*` and `app-screen-*` files are deleted.

**A final capture should show:** the app with the ComfyUI node or endpoint
connected and a saved workflow listed as a model, on a real 1280x800 window.
No hosted-model prices, credit badge or discount. Keep the file names, the
936:718 ratio, both formats, and the 2x files under 1.2 MB.

The comparison script is `scripts/compare-screen.mjs`:

```bash
node scripts/compare-screen.mjs <app-1280x800.png> <landing-1280x800.png> --out=<dir>
```

It writes `side-by-side.png`, `diff.png` and `diff-stats.json` and prints the
differing pixel count, percentage, bounding box and the top grid regions.

The `comfyui-hero.svg` file is the source the frame renderer
`src/scripts/render-comfy-frames.ts` loads to write the loop frames, so it
stays.
