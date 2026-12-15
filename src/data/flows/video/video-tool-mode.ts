/*
 * Source: VideoGen/src/features/generator/panel/GeneratorPanel.tsx,
 * model/ModelPicker.tsx, panel/VideoToolMode.tsx, panel/VideoToolSettings.tsx
 * and panel/VideoToolAction.tsx at 24deb5a5.
 */
import type { Flow } from '../types'
import { previewCopy, videoPreset, videoPrice, withCrop } from '../window'

const base = {
  model: videoPreset.title,
  price: videoPrice(5, '1080p'),
  prompt: 'A snowboarder carves fresh powder at sunrise.',
  settings: ['5s', '16:9', '1080p', 'Audio on'],
  references: null,
  listPrice: null,
  discount: null,
  progress: null,
  preview: { versions: [previewCopy.versions[0]], version: 1 },
}

/**
 * Pick a tool from the model picker and run it in the video panel.
 */
export const videoToolMode: Flow = {
  slug: 'tools-in-panel',
  label: 'Tools in the panel',
  time: 'about 2 minutes',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'open-model-picker',
      label: 'Open the model picker',
      need: 'OpenRouter key or ComfyUI',
      caption: 'The Model row opens the video picker.',
      region: 'window',
      screen: 'app',
      kind: 'video',
      scene: 'generator',
      focus: 'model',
      window: { ...base },
    }),
    withCrop({
      id: 'pick-tool',
      baseChange: 'tool picker',
      label: 'Pick a tool',
      need: 'Built-in models',
      caption: 'Tools sits under the video models in the picker.',
      region: 'window',
      screen: 'app',
      kind: 'video',
      scene: 'generator',
      focus: 'tool-picker',
      window: { ...base, isToolPickerOpen: true },
    }),
    withCrop({
      id: 'tool-mode',
      baseChange: 'tool mode',
      label: 'The panel switches',
      need: 'Built-in models',
      caption: 'The panel swaps the references for one input slot.',
      region: 'window',
      screen: 'app',
      kind: 'video',
      scene: 'generator',
      focus: 'tool-input',
      window: { ...base, toolMode: { kind: 'upscale', scale: 2 } },
    }),
    withCrop({
      id: 'run-tool',
      label: 'Press Generate',
      need: 'Built-in models',
      caption: 'Press Generate. Upscale runs from the same footer button.',
      region: 'window',
      screen: 'app',
      kind: 'video',
      scene: 'generator',
      focus: 'run',
      window: { ...base, toolMode: { kind: 'upscale', scale: 2 } },
    }),
    withCrop({
      id: 'jobs-count',
      baseChange: 'history running row',
      label: 'Count the run',
      need: 'Built-in models',
      caption: 'The Jobs button counts the run.',
      region: 'window',
      screen: 'app',
      kind: 'video',
      scene: 'generator',
      focus: 'jobs',
      window: {
        ...base,
        toolMode: { kind: 'upscale', scale: 2, isRunning: true },
        history: { isRunning: true },
      },
    }),
  ],
}
