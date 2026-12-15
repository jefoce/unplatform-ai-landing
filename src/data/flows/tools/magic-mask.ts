/*
 * Source: VideoGen/src/features/tools/mask at 16879e4f0. Area pills carry the
 * per-area text, a reference links to one area, Apply runs the mask edit, the
 * version list keeps Mask edit with its Raw model output sub-version and the
 * Edit mask action reopens the areas.
 */
import { TOOL_CATALOG } from '@/core/tools/tool-catalog'
import { formatEditVersionLabel, FULL_OUTPUT_LABEL } from '@/core/edits/edit-stack-types'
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

const rectArea = { x: 0.12, y: 0.2, w: 0.42, h: 0.56 }
const brushArea = { x: 0.72, y: 0.22, w: 0.2, h: 0.2 }

const maskEditLabel = formatEditVersionLabel({ number: 2, tool: TOOL_CATALOG.mask.label })
const rawOutputLabel = formatEditVersionLabel({ number: 3, tool: FULL_OUTPUT_LABEL })

const versionRows = [
  { id: 'version-1', label: previewCopy.versions[0], size: '2048×1152', isCover: true },
  {
    id: 'version-2',
    label: maskEditLabel,
    size: '2048×1152',
    fromNumber: 1,
    isMaskEdit: true,
    isCurrent: true,
    price: imagePrice(imagePreset),
  },
  { id: 'version-3', label: rawOutputLabel, size: '2048×1152', isChild: true },
]

export const magicMask: Flow = {
  slug: 'mask',
  label: 'Mask',
  time: 'about 3 minutes',
  verifiedAgainst: '16879e4f0',
  steps: [
    withCrop({
      id: 'area-pills',
      label: 'Write area text',
      need: 'Built-in models',
      caption: 'Each numbered area pill opens the text for that area.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'mask-editor',
      focus: 'area-pills',
      window: {
        ...base,
        mask: {
          tool: 'rectangle',
          width: 2048,
          height: 1152,
          isDirty: true,
          activeArea: 1,
          areas: [
            { shape: 'rect', rect: rectArea, isSelected: true, isTextOpen: true },
            { shape: 'brush', rect: brushArea },
          ],
        },
      },
    }),
    withCrop({
      id: 'area-reference',
      label: 'Add a reference on an area',
      need: 'Built-in models',
      caption: 'A reference on an area fills its text with the blend prompt.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'mask-editor',
      focus: 'refs',
      window: {
        ...base,
        mask: {
          tool: 'brush',
          width: 2048,
          height: 1152,
          isDirty: true,
          activeArea: 1,
          areas: [
            { shape: 'rect', rect: rectArea, hasRef: true, isSelected: true, isTextOpen: true },
            { shape: 'brush', rect: brushArea, hasRef: true },
          ],
        },
      },
    }),
    withCrop({
      id: 'apply-mask',
      label: 'Apply the mask',
      need: 'Built-in models',
      caption: 'Apply sends the masked areas to the prompt box and closes the editor.',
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
          width: 2048,
          height: 1152,
          isDirty: true,
          activeArea: 1,
          areas: [
            { shape: 'rect', rect: rectArea, hasRef: true, isSelected: true },
            { shape: 'brush', rect: brushArea, hasRef: true },
          ],
        },
      },
    }),
    withCrop({
      id: 'mask-edit-row',
      baseChange: 'versions',
      label: 'See the Mask edit row',
      need: 'Built-in models',
      caption: 'The version list keeps Mask edit and its Raw model output sub-version.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'preview',
      focus: 'versions',
      window: {
        ...base,
        preview: {
          versions: versionRows.map((row) => row.label),
          version: 2,
          rows: versionRows,
        },
      },
    }),
    withCrop({
      id: 'edit-mask',
      label: 'Edit the mask again',
      need: 'Built-in models',
      caption: 'Press Edit mask on that version to reopen its areas.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'preview',
      focus: 'edit-mask',
      window: {
        ...base,
        preview: {
          versions: versionRows.map((row) => row.label),
          version: 2,
          rows: versionRows,
        },
      },
    }),
  ],
}
