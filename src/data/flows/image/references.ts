/**
 * Source: VideoGen/src/features/media-picker/picker/picker-tab-list.ts
 * ("Uploads"), ImageReferences.tsx and ImageCountStepper.tsx, where the count
 * chip renders the count over IMAGE_COUNT_MAX.
 */
import { IMAGE_COUNT_MAX } from '@/core/constants'
import type { Flow } from '../types'
import {
  imagePreset,
  imagePrice,
  imageRefLabel,
  imageSettings,
  multiImagePreset,
  multiImageSettings,
  withCrop,
} from '../window'

const references = { image: 2, video: 0, audio: 0 }
const base = {
  model: imagePreset.title,
  settings: imageSettings,
  references,
  count: 1,
  listPrice: null,
  discount: null,
}
const pickerBase = {
  ...base,
  references: null,
  price: imagePrice(imagePreset),
  prompt: '',
  progress: null,
}
const severalPrompt = 'Four ceramic bowls on a linen table, soft morning light, shot from above.'

export const imageReferences: Flow = {
  slug: 'references',
  label: 'References',
  time: 'about 2 minutes',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'open-picker',
      label: 'Open the picker',
      need: 'OpenRouter key or ComfyUI',
      caption: 'Open the picker on Uploads.',
      region: 'window',
      screen: 'app',
      scene: 'picker',
      focus: 'picker',
      kind: 'image',
      window: {
        ...pickerBase,
        picker: { tab: 'uploads', selected: [] },
      },
    }),
    withCrop({
      id: 'pick-two',
      label: 'Pick two images',
      need: 'OpenRouter key or ComfyUI',
      caption: 'Pick two images. Each tile carries a number and a ring.',
      region: 'window',
      screen: 'app',
      scene: 'picker',
      focus: 'picker',
      kind: 'image',
      window: {
        ...pickerBase,
        picker: { tab: 'uploads', selected: [0, 1] },
      },
    }),
    withCrop({
      id: 'type-at',
      label: 'Type @ in the prompt',
      need: 'OpenRouter key or ComfyUI',
      caption: `Type @${imageRefLabel} in the prompt. Both picked images sit above it.`,
      region: 'window',
      screen: 'app',
      baseChange: 'prompt',
      scene: 'image-bar',
      focus: 'prompt',
      kind: 'image',
      window: {
        ...base,
        price: imagePrice(imagePreset),
        prompt: `Use @${imageRefLabel}`,
        progress: null,
      },
    }),
    withCrop({
      id: 'set-count',
      label: 'Set the count',
      need: 'OpenRouter key or ComfyUI',
      caption: `Set the count. The chip reads ${String(IMAGE_COUNT_MAX)}/${String(IMAGE_COUNT_MAX)} and the button price covers every image in the run.`,
      region: 'window',
      screen: 'app',
      baseChange: 'count',
      scene: 'image-bar',
      focus: 'prompt-bar',
      kind: 'image',
      window: {
        ...base,
        model: multiImagePreset.title,
        settings: multiImageSettings,
        references: null,
        price: imagePrice(multiImagePreset, IMAGE_COUNT_MAX),
        prompt: severalPrompt,
        count: IMAGE_COUNT_MAX,
        progress: null,
      },
    }),
  ],
}
