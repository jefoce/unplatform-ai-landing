/*
 * Source: VideoGen/src/features/tools/smooth-panel.tsx, smooth-mode-row.tsx,
 * core/tools/smooth-motion-rules.ts and tools-menu.tsx at 24deb5a5.
 * Rows over 120 fps show "Over 120 fps" and stay disabled.
 */
import type { Flow } from '../types'
import {
  popoverCrop,
  previewCopy,
  smoothCopy,
  videoPreset,
  videoPrice,
  withCrop,
} from '../window'
import resultAvif1x from '../../../assets/flows/smooth-motion-see-result-result-1x.avif'
import resultAvif2x from '../../../assets/flows/smooth-motion-see-result-result-2x.avif'
import resultWebp1x from '../../../assets/flows/smooth-motion-see-result-result-1x.webp'
import resultWebp2x from '../../../assets/flows/smooth-motion-see-result-result-2x.webp'

const result = {
  avifSrcSet: `${resultAvif1x.src} 1x, ${resultAvif2x.src} 2x`,
  webpSrcSet: `${resultWebp1x.src} 1x, ${resultWebp2x.src} 2x`,
  src: resultWebp1x.src,
  width: resultWebp1x.width,
  height: resultWebp1x.height,
  alt: 'The snowboarder clip with smoother motion',
}

const base = {
  model: videoPreset.title,
  price: videoPrice(5, '1080p'),
  prompt: 'A snowboarder carves fresh powder at sunrise.',
  settings: ['5s', '16:9', '1080p', 'Audio on'],
  references: null,
  listPrice: null,
  discount: null,
  progress: null,
  preview: { versions: [previewCopy.versions[0]], version: 1 },
}

const sourceFps = 30

export const smoothMotion: Flow = {
  slug: 'smooth-motion',
  label: smoothCopy.label,
  time: 'about 2 minutes',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'open-tools',
      label: 'Open Tools',
      need: 'Built-in models',
      caption: `Press Tools on a finished clip, then pick ${smoothCopy.label}.`,
      region: 'window',
      screen: 'app',
      kind: 'video',
      scene: 'tools-menu',
      focus: 'tools-menu',
      window: { ...base },
    }),
    withCrop({
      id: 'review-rows',
      label: 'Read the rows',
      need: 'Built-in models',
      caption: '2x shows 60 fps and 4x shows 120 fps. A row over 120 fps stays disabled.',
      region: 'window',
      screen: 'app',
      crop: popoverCrop,
      kind: 'video',
      scene: 'smooth',
      focus: 'smooth-panel',
      window: { ...base, smooth: { mode: '2x', sourceFps } },
    }),
    withCrop({
      id: 'pick-slow',
      label: 'Pick Slow motion',
      need: 'Built-in models',
      caption: 'Slow motion halves the speed and removes the sound.',
      region: 'window',
      screen: 'app',
      crop: popoverCrop,
      kind: 'video',
      scene: 'smooth',
      focus: 'smooth-panel',
      window: { ...base, smooth: { mode: 'slow', sourceFps } },
    }),
    withCrop({
      id: 'run-smooth',
      label: 'Press Smooth',
      need: 'Built-in models',
      caption: `Press ${smoothCopy.run}. The button shows a spinner until the new version is ready.`,
      region: 'window',
      screen: 'app',
      crop: popoverCrop,
      kind: 'video',
      scene: 'smooth',
      focus: 'run',
      window: { ...base, smooth: { mode: 'slow', sourceFps, isRunning: true } },
    }),
    withCrop({
      id: 'see-result',
      baseChange: 'versions',
      label: 'See the result',
      need: 'Built-in models',
      caption: 'The smoothed clip joins the versions as a new version.',
      region: 'window',
      screen: 'app',
      kind: 'video',
      scene: 'preview',
      focus: 'versions',
      result,
      window: {
        ...base,
        preview: { versions: [previewCopy.versions[0], 'V2 · Smooth motion'], version: 2 },
      },
    }),
    withCrop({
      id: 'see-row',
      baseChange: 'versions',
      label: 'See the versions',
      need: 'Built-in models',
      caption: 'The history row lists both versions of the record.',
      region: 'feed',
      screen: 'app',
      kind: 'video',
      scene: 'generator',
      focus: 'card',
      window: {
        ...base,
        preview: { versions: [previewCopy.versions[0], previewCopy.versions[1]], version: 2 },
      },
    }),
  ],
}
