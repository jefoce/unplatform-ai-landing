// Source: VideoGen/src/features/tools/mask/use-run-with.ts, mask-edit-actions.tsx,
// src/features/shared/mask-apply-request.ts and
// unplatform-ai-provider-node/workflows/qwen-2-1-mask-edit-upai.json.
import type { Flow } from '../types'
import { imagePreset, imagePrice, imageSettings, withCrop } from '../window'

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

/**
 * Send an applied mask to a local image workflow.
 */
export const masksInComfyui: Flow = {
  slug: 'masks',
  label: 'Masks in ComfyUI',
  time: 'about 2 minutes',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'segment',
      label: 'Segment the area',
      need: 'GPU with ComfyUI',
      caption: 'The mask editor opens on Segment. Click the subject once to select it.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'mask-editor',
      focus: 'segment',
      window: { ...base, mask: { tool: 'segment', width: 2048, height: 1152 } },
    }),
    withCrop({
      id: 'paint-area',
      label: 'Paint the area',
      need: 'GPU with ComfyUI',
      caption: 'The brush adds to the mask. Paint the part the local workflow should change.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'mask-editor',
      focus: 'brush',
      window: {
        ...base,
        mask: { tool: 'brush', isDirty: true, width: 2048, height: 1152 },
      },
    }),
    withCrop({
      id: 'apply-mask',
      label: 'Apply the mask',
      need: 'GPU with ComfyUI',
      caption: 'The footer shows Apply in progress. Apply hands the mask to the prompt box Mask reference.',
      region: 'window',
      screen: 'app',
      kind: 'image',
      scene: 'mask-editor',
      focus: 'apply',
      window: {
        ...base,
        mask: {
          tool: 'brush',
          isDirty: true,
          isApplying: true,
          width: 2048,
          height: 1152,
        },
      },
    }),
    withCrop({
      id: 'generate',
      label: 'Generate',
      need: 'GPU with ComfyUI',
      caption: 'The mask sits in the reference bar, ready for the local image workflow.',
      region: 'window',
      screen: 'app',
      baseChange: 'references',
      kind: 'image',
      scene: 'image-bar',
      focus: 'prompt-bar',
      window: {
        ...base,
        references: { image: 1, video: 0, audio: 0 },
        bar: { mask: true },
        prompt: 'Use @MASK 1 to replace the painted area.',
      },
    }),
    withCrop({
      id: 'run-workflow',
      label: 'Run the local workflow',
      need: 'GPU with ComfyUI',
      caption: 'ComfyUI takes the mask through the inpaint graph. UPAI Output returns the edited image.',
      region: 'window',
      screen: 'comfyui',
      scene: 'comfy-workflow',
      focus: 'comfy-scene',
      kind: 'image',
      logo: 'comfyui',
      window: { ...base, canvas: { graph: 'mask' } },
    }),
  ],
}
