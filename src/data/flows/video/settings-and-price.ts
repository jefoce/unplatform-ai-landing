/**
 * Source: VideoGen/src/features/generator/options/DurationPopover.tsx,
 * AspectRatioPopover.tsx and ResolutionPopover.tsx, with the price on
 * GenerateButton.tsx. Duration chips render as 5s and 10s.
 */
import type { Flow } from '../types'
import { videoPreset, videoPrice, withCrop } from '../window'

const { min, max } = videoPreset.duration
const base = {
  model: videoPreset.title,
  prompt: '',
  references: null,
  progress: null,
  listPrice: null,
  discount: null,
}

export const settingsAndPrice: Flow = {
  slug: 'settings-and-price',
  label: 'Settings and price',
  time: 'about 2 minutes',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'read-settings',
      label: 'Read the settings',
      need: 'OpenRouter key or ComfyUI',
      caption: `Read the length, aspect and resolution chips in the settings row. Wan 3.0 lists ${min} to ${max} seconds.`,
      region: 'params',
      screen: 'app',
      scene: 'generator',
      focus: 'settings',
      kind: 'video',
      window: {
        ...base,
        price: videoPrice(5, '1080p'),
        settings: ['5s', '16:9', '1080p', 'Audio on'],
      },
    }),
    withCrop({
      id: 'pick-ten',
      label: 'Pick ten seconds',
      need: 'OpenRouter key or ComfyUI',
      caption: 'Pick ten seconds. The Generate button price follows the longer run.',
      region: 'params',
      screen: 'app',
      baseChange: 'settings',
      scene: 'generator',
      focus: 'setting-duration',
      kind: 'video',
      window: {
        ...base,
        price: videoPrice(10, '1080p'),
        settings: ['10s', '16:9', '1080p', 'Audio on'],
      },
    }),
    withCrop({
      id: 'set-aspect',
      label: 'Set the aspect',
      need: 'OpenRouter key or ComfyUI',
      caption: 'Set the aspect to 9:16. The length and resolution chips stay the same.',
      region: 'params',
      screen: 'app',
      baseChange: 'settings',
      scene: 'generator',
      focus: 'setting-aspect',
      kind: 'video',
      window: {
        ...base,
        price: videoPrice(10, '1080p'),
        settings: ['10s', '9:16', '1080p', 'Audio on'],
      },
    }),
    withCrop({
      id: 'lower-rate',
      label: 'Lower the rate',
      need: 'OpenRouter key or ComfyUI',
      caption: 'Lower the resolution to 720p. The Generate button price falls with it.',
      region: 'params',
      screen: 'app',
      baseChange: 'settings',
      scene: 'generator',
      focus: 'setting-resolution',
      kind: 'video',
      window: {
        ...base,
        price: videoPrice(10, '720p'),
        settings: ['10s', '9:16', '720p', 'Audio on'],
      },
    }),
  ],
}
