/*
 * Source: VideoGen/src/features/tools/depth-panel.tsx, panels/use-depth-panel.ts,
 * core/tools/depth-map.ts and tools-menu.tsx at 16879e4f0.
 * Depth map runs on images and video through depth_map and depth_map_video.
 */
import type { Flow } from '../types'
import {
  depthCopy,
  imagePreset,
  imagePrice,
  imageSettings,
  popoverCrop,
  previewCopy,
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

export const depthMap: Flow = {
  slug: 'depth-map',
  label: depthCopy.label,
  time: 'about 1 minute',
  verifiedAgainst: '16879e4f0',
  steps: [
    withCrop({
      id: 'open-tools',
      label: 'Open Tools',
      need: 'Built-in models',
      caption: `Press Tools on a finished image, then pick ${depthCopy.label}.`,
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'tools-menu',
      focus: 'tools-menu',
      window: { ...base },
    }),
    withCrop({
      id: 'review-rows',
      label: 'Review the rows',
      need: 'Built-in models',
      caption: 'Standard or High sets the detail. Invert maps near to dark.',
      region: 'window',
      screen: 'app',
      crop: popoverCrop,
      kind: 'image',
      scene: 'depth',
      focus: 'depth-panel',
      window: { ...base, depth: { detail: 'standard' } },
    }),
    withCrop({
      id: 'download-models',
      label: 'Download the model',
      need: 'Built-in models',
      caption: 'On first use the dialog lists the Depth map model with its size.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'depth',
      focus: 'download-run',
      window: {
        ...base,
        depth: { detail: 'standard' },
        download: { title: depthCopy.downloadTitle, modelIds: [depthCopy.modelId] },
      },
    }),
    withCrop({
      id: 'run-depth',
      label: 'Press Generate',
      need: 'Built-in models',
      caption: 'Press Generate. The button shows a spinner until the new version is ready.',
      region: 'window',
      screen: 'app',
      crop: popoverCrop,
      kind: 'image',
      scene: 'depth',
      focus: 'run',
      window: { ...base, depth: { detail: 'standard', isRunning: true } },
    }),
    withCrop({
      id: 'see-result',
      baseChange: 'versions',
      label: 'See the result',
      need: 'Built-in models',
      caption: 'The depth map joins the versions as a new version.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'preview',
      focus: 'versions',
      result,
      window: {
        ...base,
        preview: { versions: [previewCopy.versions[0], 'V2 · Depth map'], version: 2 },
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
      kind: 'image',
      scene: 'generator',
      focus: 'card',
      window: {
        ...base,
        preview: { versions: [previewCopy.versions[0], previewCopy.versions[1]], version: 2 },
      },
    }),
  ],
}
