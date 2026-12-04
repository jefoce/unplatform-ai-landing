/*
 * Source: VideoGen/src/features/tools/blur-panel.tsx, blur-focus-row.tsx,
 * panels/use-blur-panel.ts and tools-menu.tsx at 24deb5a5.
 */
import type { Flow } from '../types'
import {
  blurCopy,
  imagePreset,
  imagePrice,
  imageSettings,
  popoverCrop,
  previewCopy,
  withCrop,
} from '../window'
import resultAvif1x from '../../../assets/flows/blur-background-see-result-result-1x.avif'
import resultAvif2x from '../../../assets/flows/blur-background-see-result-result-2x.avif'
import resultWebp1x from '../../../assets/flows/blur-background-see-result-result-1x.webp'
import resultWebp2x from '../../../assets/flows/blur-background-see-result-result-2x.webp'

const result = {
  avifSrcSet: `${resultAvif1x.src} 1x, ${resultAvif2x.src} 2x`,
  webpSrcSet: `${resultWebp1x.src} 1x, ${resultWebp2x.src} 2x`,
  src: resultWebp1x.src,
  width: resultWebp1x.width,
  height: resultWebp1x.height,
  alt: 'The snowboarder in focus against a softened background',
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

export const blurBackground: Flow = {
  slug: 'blur-background',
  label: blurCopy.label,
  time: 'about 1 minute',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'open-tools',
      label: 'Open Tools',
      need: 'Built-in models',
      caption: `Press Tools on a finished image, then pick ${blurCopy.label}.`,
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'tools-menu',
      focus: 'tools-menu',
      window: { ...base },
    }),
    withCrop({
      id: 'blur-strength',
      label: 'Set the strength',
      need: 'Built-in models',
      caption: 'Raise the Blur strength. The stage shows a live preview.',
      region: 'window',
      screen: 'app',
      crop: popoverCrop,
      kind: 'image',
      scene: 'blur',
      focus: 'blur-panel',
      window: { ...base, blur: { strength: 50 } },
    }),
    withCrop({
      id: 'blur-focus',
      label: 'Set the focus',
      need: 'Built-in models',
      caption: 'Focus picks the sharp depth. Auto lets the app choose.',
      region: 'window',
      screen: 'app',
      crop: popoverCrop,
      kind: 'image',
      scene: 'blur',
      focus: 'blur-panel',
      window: { ...base, blur: { strength: 50, focus: 50, isAutoFocus: true } },
    }),
    withCrop({
      id: 'blur-more',
      label: 'Blur it further',
      need: 'Built-in models',
      caption: 'A higher value softens the background more.',
      region: 'window',
      screen: 'app',
      crop: popoverCrop,
      kind: 'image',
      scene: 'blur',
      focus: 'blur-panel',
      window: { ...base, blur: { strength: 80 } },
    }),
    withCrop({
      id: 'apply',
      label: 'Press Apply',
      need: 'Built-in models',
      caption: `Press ${blurCopy.run}. The blur runs on your computer.`,
      region: 'window',
      screen: 'app',
      crop: popoverCrop,
      kind: 'image',
      scene: 'blur',
      focus: 'run',
      window: { ...base, blur: { strength: 80, isRunning: true } },
    }),
    withCrop({
      id: 'see-result',
      baseChange: 'versions',
      label: 'See the result',
      need: 'Built-in models',
      caption: 'The blurred image joins the versions as a new version.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'preview',
      focus: 'versions',
      result,
      window: {
        ...base,
        preview: { versions: [previewCopy.versions[0], 'V2 · Blur background'], version: 2 },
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
