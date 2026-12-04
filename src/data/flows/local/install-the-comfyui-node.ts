// Source: docs/user/COMFYUI.md and VideoGen/src/features/settings/CustomEndpointSection.tsx.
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

const endpointFields = [
  { label: 'Label', value: 'ComfyUI' },
  { label: 'Badge', value: 'CU1' },
  { label: 'URL', value: 'http://127.0.0.1:8188/upai' },
]

/**
 * Install the node pack that exposes the local models to the app.
 */
export const installTheComfyuiNode: Flow = {
  slug: 'comfyui-node',
  label: 'Install node',
  time: 'about 10 minutes',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'clone-pack',
      label: 'Install the node pack',
      need: 'GPU with ComfyUI',
      caption: 'ComfyUI Manager finds the pack. Without the registry, clone it into custom_nodes.',
      region: 'window',
      screen: 'comfyui',
      scene: 'comfy-manager',
      focus: 'install-chip',
      kind: 'image',
      logo: 'comfyui',
      window: {
        ...base,
        progress: null,
        canvas: { graph: 'ideogram', panel: 'manager' },
      },
    }),
    withCrop({
      id: 'reload',
      label: 'Reload ComfyUI',
      need: 'GPU with ComfyUI',
      caption: 'Restart ComfyUI, then look for the UPAI nodes in its node menu.',
      region: 'window',
      screen: 'comfyui',
      scene: 'comfy-manager',
      focus: 'restart-chip',
      kind: 'image',
      logo: 'comfyui',
      window: {
        ...base,
        progress: null,
        canvas: { graph: 'ideogram', panel: 'restart' },
      },
    }),
    withCrop({
      id: 'add-endpoint',
      label: 'Add the endpoint',
      need: 'GPU with ComfyUI',
      caption: 'Fill the label, the badge and the address of the ComfyUI server.',
      region: 'settings',
      screen: 'app',
      scene: 'settings',
      focus: 'settings-fields',
      kind: 'image',
      window: {
        ...base,
        progress: null,
        setup: {
          ...localPanel,
          badge: 'CU1',
          fields: endpointFields,
          isSaveEnabled: true,
        },
      },
    }),
    withCrop({
      id: 'test-endpoint',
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
          fields: endpointFields,
          testLines: ['Protocol upai/1', 'ComfyUI 0.43', 'Video and image models found'],
          isSaveEnabled: true,
        },
      },
    }),
  ],
}
