// Source: VideoGen/src/features/settings/CustomEndpointSection.tsx,
// EndpointForm.tsx, EndpointIdentityFields.tsx and EndpointTestResult.tsx.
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

const localPanel = {
  panel: 'custom' as const,
  title: 'ComfyUI',
  description:
    'Run local models from ComfyUI. Install the Unplatform AI node pack, then add its address and token.',
  links: ['Setup guide'],
}

const urlFields = [
  { label: 'Label', value: 'ComfyUI' },
  { label: 'Badge', value: 'CU1' },
  { label: 'URL', value: 'http://127.0.0.1:8188/upai' },
]

/**
 * Add one ComfyUI endpoint and check it with Test.
 */
export const addAnEndpoint: Flow = {
  slug: 'endpoint',
  label: 'Add an endpoint',
  time: 'about 2 minutes',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'start-comfyui',
      label: 'Open ComfyUI',
      need: 'GPU with ComfyUI',
      caption:
        'Start ComfyUI with --listen. It accepts connections from other computers on your network, so the app can reach it from another machine. On the same computer you can leave it out.',
      region: 'window',
      screen: 'comfyui',
      scene: 'comfy-terminal',
      focus: 'comfy-terminal-command',
      window: { ...base, progress: null },
    }),
    withCrop({
      id: 'press-add',
      label: 'Press Add',
      need: 'GPU with ComfyUI',
      caption: 'An empty endpoint keeps Save dim until a required field is filled.',
      region: 'settings',
      screen: 'app',
      scene: 'settings',
      focus: 'settings-dialog',
      kind: 'image',
      window: { ...base, progress: null, setup: { ...localPanel, isSaveEnabled: false } },
    }),
    withCrop({
      id: 'fill-url',
      label: 'Fill the address',
      need: 'GPU with ComfyUI',
      caption: 'The row holds a label, a badge of up to four letters and the ComfyUI address.',
      region: 'settings',
      screen: 'app',
      scene: 'settings',
      focus: 'settings-fields',
      kind: 'image',
      window: {
        ...base,
        progress: null,
        setup: { ...localPanel, badge: 'CU1', fields: urlFields, isSaveEnabled: true },
      },
    }),
    withCrop({
      id: 'run-test',
      label: 'Press Test',
      need: 'GPU with ComfyUI',
      caption: 'Test lists the protocol, the ComfyUI version and the models it found.',
      region: 'settings',
      screen: 'app',
      scene: 'settings',
      focus: 'settings-dialog',
      kind: 'image',
      window: {
        ...base,
        progress: null,
        setup: {
          ...localPanel,
          badge: 'CU1',
          fields: urlFields,
          testLines: ['Protocol upai/1', 'ComfyUI 0.43', 'Video and image models found'],
          isSaveEnabled: true,
        },
      },
    }),
  ],
}
