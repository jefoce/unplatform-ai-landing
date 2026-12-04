/*
 * Source: VideoGen/src/features/tools/clean-up/clean-up-body.tsx,
 * clean-up-footer.tsx, clean-up-engine-picker.tsx and tools-menu.tsx at 24deb5a5.
 * The brush masks the object, then Fast or Quality fills it.
 */
import type { Flow } from '../types'
import {
  cleanUpCopy,
  imagePreset,
  imagePrice,
  imageSettings,
  previewCopy,
  withCrop,
} from '../window'
import resultAvif1x from '../../../assets/flows/clean-up-see-result-result-1x.avif'
import resultAvif2x from '../../../assets/flows/clean-up-see-result-result-2x.avif'
import resultWebp1x from '../../../assets/flows/clean-up-see-result-result-1x.webp'
import resultWebp2x from '../../../assets/flows/clean-up-see-result-result-2x.webp'

const result = {
  avifSrcSet: `${resultAvif1x.src} 1x, ${resultAvif2x.src} 2x`,
  webpSrcSet: `${resultWebp1x.src} 1x, ${resultWebp2x.src} 2x`,
  src: resultWebp1x.src,
  width: resultWebp1x.width,
  height: resultWebp1x.height,
  alt: 'The snowboarder photo with the stray object removed',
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

export const cleanUp: Flow = {
  slug: 'clean-up',
  label: cleanUpCopy.label,
  time: 'about 1 minute',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'open-preview',
      label: 'Open the preview',
      need: 'Built-in models',
      caption: 'Open a finished image. The stage carries the Tools control.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'preview',
      focus: 'stage',
      window: { ...base },
    }),
    withCrop({
      id: 'open-tools',
      label: 'Open Tools',
      need: 'Built-in models',
      caption: `Press Tools, then pick ${cleanUpCopy.label}.`,
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'tools-menu',
      focus: 'tools-menu',
      window: { ...base },
    }),
    withCrop({
      id: 'brush-object',
      label: 'Brush the object',
      need: 'Built-in models',
      caption: 'Brush over the object you want gone.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'clean-up',
      focus: 'brush',
      window: { ...base, cleanUp: { engine: 'fast' } },
    }),
    withCrop({
      id: 'pick-engine',
      label: 'Pick the engine',
      need: 'Built-in models',
      caption: 'Fast fills in seconds. Quality is slower and cleaner.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'clean-up',
      focus: 'engine',
      window: { ...base, cleanUp: { engine: 'quality' } },
    }),
    withCrop({
      id: 'run-clean-up',
      label: 'Press Clean up',
      need: 'Built-in models',
      caption: `Press ${cleanUpCopy.run}. The button shows a spinner until the new version is ready.`,
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'clean-up',
      focus: 'run',
      window: { ...base, cleanUp: { engine: 'quality', isRunning: true } },
    }),
    withCrop({
      id: 'see-result',
      baseChange: 'versions',
      label: 'See the result',
      need: 'Built-in models',
      caption: 'The result joins the versions as a new version.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'preview',
      focus: 'versions',
      result,
      window: {
        ...base,
        preview: { versions: [previewCopy.versions[0], 'V2 · Clean up'], version: 2 },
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
