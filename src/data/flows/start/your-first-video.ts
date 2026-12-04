// Source: VideoGen/src/features/generator at 24deb5a5. The panel, prompt field,
// model trigger, generate button, history toolbar, jobs popover and history row.
import type { Flow } from '../types'
import { snowboardPrompt, videoPreset, videoPrice, withCrop } from '../window'

const trySettings = ['5s', '16:9', '480p', 'Audio on']

const base = {
  model: videoPreset.title,
  price: videoPrice(5, '480p'),
  settings: trySettings,
  references: null,
}

/**
 * Generate a first video and find it in History.
 */
export const yourFirstVideo: Flow = {
  slug: 'first-video',
  label: 'First video',
  time: 'about 5 minutes',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'model',
      label: 'Pick a model',
      need: 'OpenRouter key or ComfyUI',
      caption: 'The model row shows Wan 3.0 at 480p and 5 seconds, the cheapest try.',
      region: 'params',
      screen: 'app',
      scene: 'generator',
      focus: 'model',
      window: { ...base, prompt: '', progress: null },
    }),
    withCrop({
      id: 'describe',
      label: 'Describe the shot',
      need: 'OpenRouter key or ComfyUI',
      caption: 'The prompt holds the shot. The price sits under the prompt before you press Generate.',
      region: 'params',
      screen: 'app',
      baseChange: 'prompt',
      scene: 'generator',
      focus: 'prompt',
      window: { ...base, prompt: snowboardPrompt, progress: null },
    }),
    withCrop({
      id: 'generate',
      label: 'Press Generate',
      need: 'OpenRouter key or ComfyUI',
      caption: 'Press Generate. The button shows the price, and the run can be cancelled for 10 seconds.',
      region: 'params',
      screen: 'app',
      scene: 'generator',
      focus: 'generate',
      window: { ...base, prompt: snowboardPrompt, progress: null },
    }),
    withCrop({
      id: 'progress',
      label: 'Watch the progress',
      need: 'OpenRouter key or ComfyUI',
      caption: 'The new card glows green while the model makes the video, then downloads. The finished video stays in History with its settings and its recorded cost.',
      region: 'feed',
      screen: 'app',
      baseChange: 'history running row',
      scene: 'generator',
      focus: 'progress',
      window: { ...base, prompt: snowboardPrompt, progress: null, history: { isRunning: true } },
    }),
    withCrop({
      id: 'open-jobs',
      baseChange: 'jobs popover',
      label: 'Open Jobs',
      need: 'OpenRouter key or ComfyUI',
      caption: 'The Jobs button lists every run that is still working.',
      region: 'feed',
      screen: 'app',
      scene: 'generator',
      focus: 'jobs',
      window: {
        ...base,
        prompt: snowboardPrompt,
        progress: null,
        history: { isRunning: true, isJobsOpen: true },
      },
    }),
  ],
}
