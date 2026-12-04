// Source: VideoGen/src/core/providers/openrouter.ts and
// VideoGen/src/features/settings/use-secrets.ts.
import type { Flow } from '../types'
import { snowboardPrompt, windowBodyCrop, withCrop } from '../window'

const videoSettings = ['15s', '16:9', '1080p', 'Audio on']

const base = {
  model: 'Seedance 2.5',
  price: '$3.00',
  prompt: snowboardPrompt,
  settings: videoSettings,
  references: { image: 2, video: 0, audio: 0 },
  progress: null,
}

const openRouterLinks = ['API keys', 'Management keys', 'Credits', 'Setup guide']

const openRouterFields = [
  { label: 'API key', value: 'sk-or-v1-', hint: 'keys usually start with sk-or-' },
  {
    label: 'Management key (optional)',
    hint: 'optional: it can create and delete API keys, but this app only reads the balance with it',
  },
]

/**
 * Create an OpenRouter key and paste it into the app.
 */
export const addYourOpenRouterKey: Flow = {
  slug: 'openrouter',
  label: 'Add a key',
  time: 'about 3 minutes',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'create-key',
      label: 'Create a key',
      need: 'OpenRouter key',
      caption: 'On OpenRouter, open API Keys, press New Key and set a name, an expiry and a credit limit.',
      region: 'window',
      screen: 'openrouter',
      crop: windowBodyCrop,
      shot: 'openrouter-api-key',
      focus: 'create-key-dialog',
      window: { ...base, progress: null },
    }),
    withCrop({
      id: 'management-key',
      label: 'Management key',
      need: 'OpenRouter key',
      caption: 'The management key is optional. The app uses it only to read the account balance.',
      region: 'window',
      screen: 'openrouter',
      crop: windowBodyCrop,
      shot: 'openrouter-mgmt-key',
      focus: 'management-key-dialog',
      window: { ...base, progress: null },
    }),
    withCrop({
      id: 'open-settings',
      label: 'Open Settings',
      need: 'OpenRouter key',
      caption: 'Press the gear icon in the top right corner of the generator.',
      region: 'params',
      screen: 'app',
      scene: 'generator',
      focus: 'settings-button',
      window: { ...base, progress: null },
    }),
    withCrop({
      id: 'paste-key',
      label: 'Paste the key',
      need: 'OpenRouter key',
      caption: 'Paste the API key into the API key field under OpenRouter.',
      region: 'settings',
      screen: 'app',
      scene: 'settings',
      focus: 'settings-dialog',
      window: {
        ...base,
        progress: null,
        setup: {
          panel: 'openrouter',
          title: 'OpenRouter',
          links: openRouterLinks,
          fields: openRouterFields,
          isSaveEnabled: false,
        },
      },
    }),
    withCrop({
      id: 'save',
      label: 'Save the key',
      need: 'OpenRouter key',
      caption: 'Press Save. The app stores the key on this computer.',
      region: 'settings',
      screen: 'app',
      scene: 'settings',
      focus: 'settings-dialog',
      window: {
        ...base,
        progress: null,
        setup: {
          panel: 'openrouter',
          title: 'OpenRouter',
          links: openRouterLinks,
          fields: openRouterFields,
          isSaveEnabled: true,
        },
      },
    }),
    withCrop({
      id: 'test',
      label: 'Test the key',
      need: 'OpenRouter key',
      caption: 'Press Test. A green line under the button reports the result.',
      region: 'settings',
      screen: 'app',
      scene: 'settings',
      focus: 'settings-dialog',
      window: {
        ...base,
        progress: null,
        setup: {
          panel: 'openrouter',
          title: 'OpenRouter',
          links: openRouterLinks,
          fields: openRouterFields,
          isSaveEnabled: true,
          testLines: ['Key works'],
        },
      },
    }),
    withCrop({
      id: 'wallet',
      label: 'Check the wallet',
      need: 'OpenRouter key',
      caption: "The wallet pill shows what is left of the key's credit limit.",
      region: 'params',
      screen: 'app',
      baseChange: 'credits',
      scene: 'generator',
      focus: 'credits',
      window: { ...base, progress: null },
    }),
  ],
}
