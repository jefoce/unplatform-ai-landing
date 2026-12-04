// Source: VideoGen/src/features/image-generator/ImagePromptControls.tsx,
// ImagePromptAddButtons.tsx and ImageCountStepper.tsx.
import type { Flow } from '../types'
import { imagePreset, imagePrice, imageSettings, withCrop } from '../window'

const base = {
  model: imagePreset.title,
  prompt: '',
  settings: imageSettings,
  references: null,
  count: 1,
  listPrice: null,
  discount: null,
}

export const thePromptBar: Flow = {
  slug: 'the-prompt-bar',
  label: 'Prompt bar',
  time: 'about 2 minutes',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'open-image',
      label: 'Open the prompt bar',
      need: 'OpenRouter key or ComfyUI',
      caption: 'The workspace switch sits on Image. The prompt bar and the gallery fill the window.',
      region: 'window',
      screen: 'app',
      scene: 'image-bar',
      focus: 'workspace',
      kind: 'image',
      window: {
        ...base,
        price: imagePrice(imagePreset),
        progress: null,
      },
    }),
    withCrop({
      id: 'describe-scene',
      label: 'Describe the scene',
      need: 'OpenRouter key or ComfyUI',
      caption: 'The prompt holds the scene in plain words. The button below shows the price.',
      region: 'window',
      screen: 'app',
      baseChange: 'prompt',
      scene: 'image-bar',
      focus: 'prompt',
      kind: 'image',
      window: {
        ...base,
        price: imagePrice(imagePreset),
        prompt: 'A ceramic bowl of lemons on a linen table, soft morning light, shot from above.',
        progress: null,
      },
    }),
    withCrop({
      id: 'pick-model',
      label: 'Read the model',
      need: 'OpenRouter key or ComfyUI',
      caption: 'The model chip under the prompt names the image model in use.',
      region: 'window',
      screen: 'app',
      baseChange: 'model',
      scene: 'image-bar',
      focus: 'prompt-bar',
      kind: 'image',
      window: {
        ...base,
        price: imagePrice(imagePreset),
        prompt: 'A ceramic bowl of lemons on a linen table, soft morning light, shot from above.',
        progress: null,
      },
    }),
    withCrop({
      id: 'press-generate',
      label: 'Press Generate',
      need: 'OpenRouter key or ComfyUI',
      caption: 'Press Generate. The button shows the run in progress.',
      region: 'window',
      screen: 'app',
      baseChange: 'progress',
      scene: 'image-bar',
      focus: 'generate',
      kind: 'image',
      window: {
        ...base,
        price: imagePrice(imagePreset),
        prompt: 'A ceramic bowl of lemons on a linen table, soft morning light, shot from above.',
        progress: { value: 0.45, label: 'Generating', status: 'Generating', help: 'generating', tone: 'accent' },
      },
    }),
  ],
}
