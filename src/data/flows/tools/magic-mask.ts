/*
 * Source: VideoGen/src/features/tools/mask at 24deb5a5. The toolbar carries
 * Segment, Brush, Erase and Hand, the footer Apply, and the side panel refs.
 */
import type { Flow } from '../types'
import {
  imagePreset,
  imagePrice,
  imageSettings,
  previewCopy,
  withCrop,
} from '../window'
import resultAvif1x from '../../../assets/flows/mask-apply-mask-result-1x.avif'
import resultAvif2x from '../../../assets/flows/mask-apply-mask-result-2x.avif'
import resultWebp1x from '../../../assets/flows/mask-apply-mask-result-1x.webp'
import resultWebp2x from '../../../assets/flows/mask-apply-mask-result-2x.webp'

const result = {
  avifSrcSet: `${resultAvif1x.src} 1x, ${resultAvif2x.src} 2x`,
  webpSrcSet: `${resultWebp1x.src} 1x, ${resultWebp2x.src} 2x`,
  src: resultWebp1x.src,
  width: resultWebp1x.width,
  height: resultWebp1x.height,
  alt: 'A snowboarder with the painted mask applied',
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

export const magicMask: Flow = {
  slug: 'mask',
  label: 'Mask',
  time: 'about 3 minutes',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'open-mask',
      label: 'Open the mask tool',
      need: 'Built-in models',
      caption: 'Press Mask in Tools. The mask editor opens on the image.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'mask-editor',
      focus: 'brush',
      window: { ...base, mask: { tool: 'brush', width: 2048, height: 1152 } },
    }),
    withCrop({
      id: 'segment-tool',
      label: 'Segment the subject',
      need: 'Built-in models',
      caption: 'Pick Segment, then click the subject once.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'mask-editor',
      focus: 'segment',
      shortcut: 'S',
      window: { ...base, mask: { tool: 'segment', width: 2048, height: 1152 } },
    }),
    withCrop({
      id: 'hand-tool',
      label: 'Pan with Hand',
      need: 'Built-in models',
      caption: 'Pick Hand to pan a large image without painting it.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'mask-editor',
      focus: 'hand',
      shortcut: 'H',
      window: { ...base, mask: { tool: 'hand', width: 2048, height: 1152 } },
    }),
    withCrop({
      id: 'link-ref',
      label: 'Link a reference',
      need: 'Built-in models',
      caption: 'Drag a reference onto a region to point the next edit at it.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'mask-editor',
      focus: 'refs',
      window: { ...base, mask: { tool: 'brush', refs: true, width: 2048, height: 1152 } },
    }),
    withCrop({
      id: 'paint-mask',
      label: 'Paint the edges',
      need: 'Built-in models',
      caption: 'Paint the rest, then press Apply when the edges look right.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'mask-editor',
      focus: 'brush',
      shortcut: 'B',
      window: {
        ...base,
        mask: { tool: 'brush', refs: true, isDirty: true, width: 2048, height: 1152 },
      },
    }),
    withCrop({
      id: 'apply-mask',
      label: 'Apply the mask',
      need: 'Built-in models',
      caption: 'Apply hands the mask to the prompt box Mask reference and closes the editor.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'mask-editor',
      focus: 'apply',
      result,
      window: {
        ...base,
        mask: {
          tool: 'brush',
          refs: true,
          isDirty: true,
          isApplying: true,
          width: 2048,
          height: 1152,
        },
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
