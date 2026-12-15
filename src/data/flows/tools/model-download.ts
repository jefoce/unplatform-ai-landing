/*
 * Source: VideoGen/src/features/tools/download-models-dialog.tsx,
 * tool-download-section.tsx, upscale-panel.tsx, model-option-list.tsx and
 * use-tool-model-download.ts at 16879e4f0. A model downloads on first use.
 */
import type { Flow } from '../types'
import {
  imagePreset,
  imagePrice,
  imageSettings,
  popoverCrop,
  previewCopy,
  withCrop,
} from '../window'
import resultAvif1x from '../../../assets/flows/model-download-see-result-result-1x.avif'
import resultAvif2x from '../../../assets/flows/model-download-see-result-result-2x.avif'
import resultWebp1x from '../../../assets/flows/model-download-see-result-result-1x.webp'
import resultWebp2x from '../../../assets/flows/model-download-see-result-result-2x.webp'

const result = {
  avifSrcSet: `${resultAvif1x.src} 1x, ${resultAvif2x.src} 2x`,
  webpSrcSet: `${resultWebp1x.src} 1x, ${resultWebp2x.src} 2x`,
  src: resultWebp1x.src,
  width: resultWebp1x.width,
  height: resultWebp1x.height,
  alt: 'The upscaled snowboarder photo',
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

export const modelDownload: Flow = {
  slug: 'model-download',
  label: 'Models download on first use',
  time: 'about 1 minute',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'open-tools',
      label: 'Open Tools',
      need: 'Built-in models',
      caption: 'Open Upscale on a finished image. The model row names the tier.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'tools-menu',
      focus: 'tools-menu',
      window: { ...base },
    }),
    withCrop({
      id: 'engine-menu',
      label: 'Open the engine menu',
      need: 'Built-in models',
      caption: 'The model menu groups the built-in tiers and ComfyUI engines.',
      region: 'window',
      screen: 'app',
      crop: popoverCrop,
      kind: 'image',
      scene: 'upscale-popover',
      focus: 'tier',
      window: { ...base, upscale: { scale: 2, tier: 'fast', isTierOpen: true } },
    }),
    withCrop({
      id: 'download-dialog',
      label: 'Confirm the download',
      need: 'Built-in models',
      caption: 'The first run needs the model. The dialog shows its size and license.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'upscale-popover',
      focus: 'download-run',
      window: {
        ...base,
        download: { title: 'Download upscale model?', modelIds: ['realesr-x4v3'] },
      },
    }),
    withCrop({
      id: 'run',
      label: 'Press Generate',
      need: 'Built-in models',
      caption: 'When the model is ready, press Generate.',
      region: 'window',
      screen: 'app',
      crop: popoverCrop,
      kind: 'image',
      scene: 'upscale-popover',
      focus: 'run',
      window: { ...base, upscale: { scale: 2, tier: 'fast', isRunning: true } },
    }),
    withCrop({
      id: 'see-result',
      baseChange: 'versions',
      label: 'See the result',
      need: 'Built-in models',
      caption: 'The upscaled image joins the versions as a new version.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'preview',
      focus: 'versions',
      result,
      window: {
        ...base,
        preview: { versions: [previewCopy.versions[0], 'V2 · Upscale 2x'], version: 2 },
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
