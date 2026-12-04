/*
 * Source: VideoGen/src/features/tools/restore-panel.tsx, restore-rows.tsx,
 * restore-row.tsx, download-models-dialog.tsx and tools-menu.tsx at 24deb5a5.
 * Faces also needs the face detector on its first run.
 */
import type { Flow } from '../types'
import {
  imagePreset,
  imagePrice,
  imageSettings,
  popoverCrop,
  previewCopy,
  restoreCopy,
  withCrop,
} from '../window'
import resultAvif1x from '../../../assets/flows/restore-see-result-result-1x.avif'
import resultAvif2x from '../../../assets/flows/restore-see-result-result-2x.avif'
import resultWebp1x from '../../../assets/flows/restore-see-result-result-1x.webp'
import resultWebp2x from '../../../assets/flows/restore-see-result-result-2x.webp'

const result = {
  avifSrcSet: `${resultAvif1x.src} 1x, ${resultAvif2x.src} 2x`,
  webpSrcSet: `${resultWebp1x.src} 1x, ${resultWebp2x.src} 2x`,
  src: resultWebp1x.src,
  width: resultWebp1x.width,
  height: resultWebp1x.height,
  alt: 'The snowboarder photo restored with sharper faces and color',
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

export const restore: Flow = {
  slug: 'restore',
  label: restoreCopy.label,
  time: 'about 1 minute',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'open-tools',
      label: 'Open Tools',
      need: 'Built-in models',
      caption: `Press Tools on a finished image, then pick ${restoreCopy.label}.`,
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
      caption: 'Faces, Denoise and Colorize each name their model and download size.',
      region: 'window',
      screen: 'app',
      crop: popoverCrop,
      kind: 'image',
      scene: 'restore',
      focus: 'restore-panel',
      window: { ...base, restore: { kind: 'faces' } },
    }),
    withCrop({
      id: 'download-models',
      label: 'Download the models',
      need: 'Built-in models',
      caption: 'On first use the dialog lists GFPGAN and the face detector with their sizes.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'restore',
      focus: 'download-run',
      window: {
        ...base,
        restore: { kind: 'faces' },
        download: { title: 'Download Faces model?', modelIds: ['gfpgan-1-4', 'yunet'] },
      },
    }),
    withCrop({
      id: 'run-restore',
      label: 'Press Restore',
      need: 'Built-in models',
      caption: `Press ${restoreCopy.run}. The button shows a spinner until the new version is ready.`,
      region: 'window',
      screen: 'app',
      crop: popoverCrop,
      kind: 'image',
      scene: 'restore',
      focus: 'run',
      window: { ...base, restore: { kind: 'faces', isRunning: true } },
    }),
    withCrop({
      id: 'see-result',
      baseChange: 'versions',
      label: 'See the result',
      need: 'Built-in models',
      caption: 'The restored image joins the versions as a new version.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'preview',
      focus: 'versions',
      result,
      window: {
        ...base,
        preview: { versions: [previewCopy.versions[0], 'V2 · Restore'], version: 2 },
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
