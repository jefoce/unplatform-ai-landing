/*
 * Source: VideoGen/src/features/tools at 16879e4f0. The stage Tools control on a
 * video clip lists Upscale, Remove background, Restore, Smooth motion and
 * Depth map. tools-menu.tsx keeps Mask for images.
 */
import type { Flow } from '../types'
import {
  mattingCopy,
  popoverCrop,
  previewCopy,
  toolsCopy,
  upscaleCopy,
  videoPreset,
  videoPrice,
  withCrop,
} from '../window'
import resultAvif1x from '../../../assets/flows/video-tools-open-preview-result-1x.avif'
import resultAvif2x from '../../../assets/flows/video-tools-open-preview-result-2x.avif'
import resultWebp1x from '../../../assets/flows/video-tools-open-preview-result-1x.webp'
import resultWebp2x from '../../../assets/flows/video-tools-open-preview-result-2x.webp'

const result = {
  avifSrcSet: `${resultAvif1x.src} 1x, ${resultAvif2x.src} 2x`,
  webpSrcSet: `${resultWebp1x.src} 1x, ${resultWebp2x.src} 2x`,
  src: resultWebp1x.src,
  width: resultWebp1x.width,
  height: resultWebp1x.height,
  alt: 'A snowboarder carving through powder at golden hour',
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

export const toolsInVideo: Flow = {
  slug: 'video-tools',
  label: 'Tools',
  time: 'about 2 minutes',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'open-preview',
      label: 'Open a clip',
      need: 'OpenRouter key or ComfyUI',
      caption: 'Open a finished clip. The stage carries the Tools control.',
      region: 'window',
      screen: 'app',
      kind: 'video',
      scene: 'preview',
      focus: 'stage',
      result,
      window: { ...base },
    }),
    withCrop({
      id: 'open-tools',
      label: 'Open Tools',
      need: 'Built-in models',
      caption: `Press ${toolsCopy.label}. The menu lists ${toolsCopy.upscale}, ${toolsCopy.matting}, ${toolsCopy.restore}, ${toolsCopy.smoothMotion} and ${toolsCopy.depthMap}. Mask stays image only.`,
      region: 'window',
      screen: 'app',
      kind: 'video',
      scene: 'tools-menu',
      focus: 'tools-menu',
      result,
      window: { ...base },
    }),
    withCrop({
      id: 'upscale-clip',
      label: 'Upscale the clip',
      need: 'Built-in models',
      caption: `${upscaleCopy.label} makes a larger copy. The panel offers 2x and 4x.`,
      region: 'window',
      screen: 'app',
      crop: popoverCrop,
      kind: 'video',
      scene: 'upscale-popover',
      focus: 'upscale-popover',
      result,
      window: { ...base, upscale: { scale: 2 } },
    }),
    withCrop({
      id: 'remove-background',
      label: 'Remove the background',
      need: 'Built-in models',
      caption: `${mattingCopy.label} cuts the subject out. Soft edge feathers the cut.`,
      region: 'window',
      screen: 'app',
      crop: popoverCrop,
      kind: 'video',
      scene: 'matting-popover',
      focus: 'matting-popover',
      result,
      window: { ...base, matting: { edge: 'soft', isDone: false } },
    }),
    withCrop({
      id: 'restore-clip',
      label: 'Restore the clip',
      need: 'Built-in models',
      caption: 'Restore offers Faces, Denoise and Colorize. Pick one row.',
      region: 'window',
      screen: 'app',
      crop: popoverCrop,
      kind: 'video',
      scene: 'restore',
      focus: 'restore-panel',
      result,
      window: { ...base, restore: { kind: 'faces' } },
    }),
    withCrop({
      id: 'run-restore',
      label: 'Press Generate',
      need: 'Built-in models',
      caption: 'Press Generate. The button shows a spinner until the new version is ready.',
      region: 'window',
      screen: 'app',
      crop: popoverCrop,
      kind: 'video',
      scene: 'restore',
      focus: 'run',
      result,
      window: { ...base, restore: { kind: 'faces', isRunning: true } },
    }),
  ],
}
