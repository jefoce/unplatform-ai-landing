// Source: docs/user/CLOUDFLARE-R2.md and
// VideoGen/src/core/validation/video-references.ts.
import type { Flow } from '../types'
import { snowboardPrompt, withCrop } from '../window'

const videoSettings = ['15s', '16:9', '1080p', 'Audio on']

const base = {
  model: 'Seedance 2.5',
  price: '$3.00',
  prompt: snowboardPrompt,
  settings: videoSettings,
  references: { image: 0, video: 1, audio: 0 },
  listPrice: null,
  discount: null,
}

/**
 * Why a video or sound reference needs cloud storage.
 */
export const whySomeVideoModelsNeedIt: Flow = {
  slug: 'why-r2',
  label: 'Why you need it',
  time: 'about 1 minute',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'pick-video-ref',
      label: 'Pick a video reference',
      need: 'Cloudflare account',
      caption:
        'The reference bar shows one attached clip. You need this only when a model takes a video or sound reference, because the file must sit on a link that the model can reach.',
      region: 'params',
      screen: 'app',
      scene: 'generator',
      focus: 'references',
      window: { ...base, progress: null, tab: 'references' },
    }),
    withCrop({
      id: 'upload',
      label: 'The app uploads it',
      need: 'Cloudflare account',
      caption: 'The clip sits in the reference box next to the add tile.',
      region: 'params',
      screen: 'app',
      scene: 'generator',
      focus: 'references',
      window: { ...base, progress: null, tab: 'references' },
    }),
  ],
}
