/*
 * Source: VideoGen/src/features/tools at 24deb5a5. An image carries all three
 * Tools entries: upscale, background removal and mask.
 */
import type { Flow } from '../types'
import {
  imagePreset,
  imagePrice,
  imageSettings,
  mattingCopy,
  popoverCrop,
  previewCopy,
  toolsCopy,
  upscaleCopy,
  withCrop,
} from '../window'
import resultAvif1x from '../../../assets/flows/image-tools-open-preview-result-1x.avif'
import resultAvif2x from '../../../assets/flows/image-tools-open-preview-result-2x.avif'
import resultWebp1x from '../../../assets/flows/image-tools-open-preview-result-1x.webp'
import resultWebp2x from '../../../assets/flows/image-tools-open-preview-result-2x.webp'

const result = {
  avifSrcSet: `${resultAvif1x.src} 1x, ${resultAvif2x.src} 2x`,
  webpSrcSet: `${resultWebp1x.src} 1x, ${resultWebp2x.src} 2x`,
  src: resultWebp1x.src,
  width: resultWebp1x.width,
  height: resultWebp1x.height,
  alt: 'A snowboarder carving through powder at golden hour',
}

const base = {
  model: imagePreset.title,
  price: imagePrice(imagePreset),
  prompt: 'A snowboarder carves fresh powder at sunrise.',
  settings: imageSettings,
  references: null,
  listPrice: null,
  discount: null,
  progress: null,
  preview: { versions: [previewCopy.versions[0]], version: 1 },
}

export const toolsInImage: Flow = {
  slug: 'image-tools',
  label: 'Tools',
  time: 'about 2 minutes',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'open-preview',
      label: 'Open an image',
      need: 'OpenRouter key or ComfyUI',
      caption: 'Open a finished image. The stage carries the Tools control.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'preview',
      focus: 'stage',
      result,
      window: { ...base },
    }),
    withCrop({
      id: 'open-tools',
      label: 'Open Tools',
      need: 'Built-in models',
      caption: `Press ${toolsCopy.label}. The menu lists ${toolsCopy.upscale}, ${toolsCopy.matting} and ${toolsCopy.mask}.`,
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'tools-menu',
      focus: 'tools-menu',
      result,
      window: { ...base },
    }),
    withCrop({
      id: 'upscale-image',
      label: 'Upscale the image',
      need: 'Built-in models',
      caption: `${upscaleCopy.label} makes a larger copy. The panel offers 2x and 4x.`,
      region: 'window',
      screen: 'app',
      crop: popoverCrop,
      kind: 'image',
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
      kind: 'image',
      scene: 'matting-popover',
      focus: 'matting-popover',
      result,
      window: { ...base, matting: { edge: 'soft', isDone: false } },
    }),
    withCrop({
      id: 'open-mask',
      label: 'Open Mask',
      need: 'Built-in models',
      caption: `${toolsCopy.mask} opens the mask editor on Segment. Click the subject once.`,
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'mask-editor',
      focus: 'segment',
      shortcut: 'S',
      result,
      window: { ...base, mask: { tool: 'segment', width: 2048, height: 1152 } },
    }),
  ],
}
