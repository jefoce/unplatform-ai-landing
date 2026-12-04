// Source: docs/user/COMFYUI.md lines 33-37, VideoGen/src/core/presets/custom/image.ts
// and unplatform-ai-provider-node/workflows/ideogram-4-upai.json.
import type { Flow } from '../types'
import { withCrop } from '../window'

const base = {
  model: 'FLUX.2 Klein',
  price: 'Free',
  prompt: '',
  settings: [],
  references: null,
  listPrice: null,
  discount: null,
}

/**
 * Publish a ComfyUI workflow and pick it as a model.
 */
export const useYourOwnWorkflow: Flow = {
  slug: 'own-workflow',
  label: 'Own workflow',
  time: 'about 3 minutes',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'build-workflow',
      label: 'Build the workflow',
      need: 'GPU with ComfyUI',
      caption:
        'Build a workflow with a UPAI Model node, a UPAI Output node, a UPAI Prompt node and a UPAI Settings node.',
      region: 'window',
      screen: 'comfyui',
      scene: 'comfy-workflow',
      focus: 'UPAISettings',
      kind: 'image',
      logo: 'comfyui',
      window: {
        ...base,
        progress: null,
        canvas: { graph: 'own' },
      },
    }),
    withCrop({
      id: 'save-workflow',
      label: 'Save the workflow',
      need: 'GPU with ComfyUI',
      caption: 'Save the workflow. Saving publishes it to the pack.',
      region: 'window',
      screen: 'comfyui',
      scene: 'comfy-workflow',
      focus: 'workflow-menu',
      kind: 'image',
      logo: 'comfyui',
      window: {
        ...base,
        progress: null,
        canvas: { graph: 'own' },
      },
    }),
    withCrop({
      id: 'publish-workflow',
      label: 'Publish the workflow',
      need: 'GPU with ComfyUI',
      caption: 'To publish again without saving, press Publish workflow on the UPAI Model node.',
      region: 'window',
      screen: 'comfyui',
      scene: 'comfy-workflow',
      focus: 'publish',
      kind: 'image',
      logo: 'comfyui',
      window: {
        ...base,
        progress: null,
        canvas: { graph: 'own' },
      },
    }),
    withCrop({
      id: 'pick-model',
      label: 'Pick the model',
      need: 'GPU with ComfyUI',
      caption: 'The model row now names your workflow instead of a hosted model.',
      region: 'window',
      screen: 'app',
      scene: 'image-bar',
      focus: 'prompt-bar',
      kind: 'image',
      window: { ...base, model: 'upscale-and-mask', progress: null },
    }),
  ],
}
