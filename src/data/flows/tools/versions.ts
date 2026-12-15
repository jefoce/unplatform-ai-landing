/*
 * Source: VideoGen/src/features/history/details/EditStripList.tsx,
 * EditStripRow.tsx, features/media-picker/picker/GenerationTile.tsx and
 * features/media-picker/references/ReferenceVersionChip.tsx at 24deb5a5.
 * Each edit adds a version to the record.
 */
import type { Flow } from '../types'
import {
  imagePreset,
  imagePrice,
  imageSettings,
  previewCopy,
  withCrop,
} from '../window'
import resultAvif1x from '../../../assets/flows/versions-open-versions-result-1x.avif'
import resultAvif2x from '../../../assets/flows/versions-open-versions-result-2x.avif'
import resultWebp1x from '../../../assets/flows/versions-open-versions-result-1x.webp'
import resultWebp2x from '../../../assets/flows/versions-open-versions-result-2x.webp'

const result = {
  avifSrcSet: `${resultAvif1x.src} 1x, ${resultAvif2x.src} 2x`,
  webpSrcSet: `${resultWebp1x.src} 1x, ${resultWebp2x.src} 2x`,
  src: resultWebp1x.src,
  width: resultWebp1x.width,
  height: resultWebp1x.height,
  alt: 'A snowboarder carving through powder at golden hour',
}

const labels = [previewCopy.versions[0], previewCopy.versions[1], previewCopy.versions[2]]

// V1 is the original that Upscale 4x took to the record's 2048 x 1152. The
// selected version pins first, then the rest newest first.
const versionRows = [
  { label: labels[1], size: previewCopy.fileSize2 },
  { label: labels[2], size: previewCopy.fileSize2 },
  { label: labels[0], size: '512 × 288' },
]

const previewRows = [
  { id: 'version-1', label: labels[0], size: '512 × 288', isCover: true },
  { id: 'version-2', label: labels[1], size: previewCopy.fileSize2 },
  { id: 'version-3', label: labels[2], size: previewCopy.fileSize2, fromNumber: 1 },
]

function previewFor(version: number) {
  return {
    versions: labels,
    version,
    rows: previewRows.map((row, index) => {
      return { ...row, isCurrent: index + 1 === version }
    }),
  }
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
}

export const versions: Flow = {
  slug: 'versions',
  label: 'Versions',
  time: 'about 1 minute',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'open-versions',
      label: 'Open the versions',
      caption: 'Open a finished image. Every version sits in the strip, newest first.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'preview',
      focus: 'side',
      result,
      window: { ...base, preview: previewFor(3) },
    }),
    withCrop({
      id: 'pick-second',
      label: 'Pick an earlier edit',
      caption: `${previewCopy.versions[1]} is the selected segment in the row.`,
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'preview',
      focus: 'side',
      result,
      window: { ...base, preview: previewFor(2) },
    }),
    withCrop({
      id: 'read-record',
      label: 'Read the record',
      caption: 'The prompt and settings stay with the record, not the version.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'preview',
      focus: 'side',
      result,
      window: { ...base, preview: previewFor(3) },
    }),
    withCrop({
      id: 'open-picker',
      label: 'Open the picker',
      caption: 'Every generation in the picker carries its version chip.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'picker',
      focus: 'version-chip',
      result,
      window: {
        ...base,
        count: 1,
        picker: {
          tab: 'generations',
          kind: 'image',
          versions: { chipVersion: 3, rows: versionRows },
        },
      },
    }),
    withCrop({
      id: 'pick-v2',
      label: 'Pick V2',
      caption: 'Pick V2 to use that version instead of the newest.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'picker',
      focus: 'version-popover',
      result,
      window: {
        ...base,
        count: 1,
        picker: {
          tab: 'generations',
          kind: 'image',
          versions: { chipVersion: 2, rows: versionRows, isOpen: true },
        },
      },
    }),
    withCrop({
      id: 'use-as-reference',
      label: 'Use it as a reference',
      caption: 'The reference keeps V2 even after newer versions appear.',
      region: 'window',
      screen: 'app',
      baseChange: 'references',
      kind: 'image',
      scene: 'image-bar',
      focus: 'reference-version',
      result,
      window: {
        ...base,
        count: 1,
        references: { image: 1, video: 0, audio: 0, version: 2 },
      },
    }),
  ],
}
