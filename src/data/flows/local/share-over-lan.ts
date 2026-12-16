// Source: unplatform-ai-provider-node docs/user/network.md and web/upai.js,
// VideoGen EndpointForm.tsx, EndpointIdentityFields.tsx and EndpointTestResult.tsx.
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
    'Run local models from ComfyUI. Install the Unplatform AI node pack, then add its address here.',
  links: ['Setup guide'],
}

const endpointFields = [
  { label: 'Label', value: 'ComfyUI' },
  { label: 'Badge', value: 'CU1' },
  { label: 'URL', hint: 'your ComfyUI address', value: 'http://192.168.1.20:8188/upai' },
  { label: 'Token (optional)', value: '••••••••••••' },
]

const endpointSetup = {
  ...localPanel,
  badge: 'CU1',
  fields: endpointFields,
  isSaveEnabled: true,
}

/**
 * Share a ComfyUI endpoint on the local network and reach it from the app.
 */
export const shareOverLan: Flow = {
  slug: 'share-over-lan',
  label: 'Share over the network',
  time: 'about 5 minutes',
  verifiedAgainst: '16879e4f0',
  steps: [
    withCrop({
      id: 'start-comfyui',
      label: 'Start ComfyUI for the network',
      need: 'GPU with ComfyUI',
      caption:
        'On the ComfyUI computer, start ComfyUI with --listen 0.0.0.0 so other devices on your network can reach it.',
      region: 'window',
      screen: 'comfyui',
      scene: 'comfy-terminal',
      window: { ...base, progress: null },
    }),
    withCrop({
      id: 'allow-lan-clients',
      label: 'Allow LAN clients',
      need: 'GPU with ComfyUI',
      caption:
        'In ComfyUI Settings, Unplatform AI, turn on Allow LAN clients. Restart ComfyUI after any change here.',
      region: 'window',
      screen: 'comfyui',
      scene: 'comfy-settings',
      focus: 'allow-lan-clients',
      window: { ...base, progress: null },
    }),
    withCrop({
      id: 'set-token',
      label: 'Set a token',
      need: 'GPU with ComfyUI',
      caption:
        'Set an API token. Without one, anyone who can reach the port can upload files and run workflows.',
      region: 'window',
      screen: 'comfyui',
      scene: 'comfy-settings',
      focus: 'api-token',
      window: { ...base, progress: null },
    }),
    withCrop({
      id: 'config-json',
      label: 'Or edit config.json',
      need: 'GPU with ComfyUI',
      caption:
        'The same settings live in config.json. The token is stored there in plain text, so protect that folder.',
      region: 'window',
      screen: 'comfyui',
      scene: 'comfy-config',
      window: { ...base, progress: null },
    }),
    withCrop({
      id: 'firewall-lan',
      label: 'Open the firewall to your network only',
      need: 'GPU with ComfyUI',
      caption: 'Allow port 8188 from your private network only. Never open it to the internet.',
      region: 'window',
      screen: 'os',
      scene: 'terminal',
      command: 'sudo ufw allow from 192.168.1.0/24 to any port 8188 proto tcp',
      window: { ...base, progress: null },
    }),
    withCrop({
      id: 'add-endpoint-app',
      label: 'Add the endpoint in the app',
      need: 'GPU with ComfyUI',
      caption:
        'On the other computer, add the endpoint with the LAN address of the ComfyUI machine and the same token.',
      region: 'settings',
      screen: 'app',
      scene: 'settings',
      kind: 'image',
      window: { ...base, progress: null, setup: endpointSetup },
    }),
    withCrop({
      id: 'press-test',
      label: 'Press Test',
      need: 'GPU with ComfyUI',
      caption: 'Press Test. The app checks /upai/api/v1/health on that machine.',
      region: 'settings',
      screen: 'app',
      scene: 'settings',
      focus: 'settings-test-button',
      kind: 'image',
      window: {
        ...base,
        progress: null,
        setup: {
          ...endpointSetup,
          testLines: [
            'Protocol upai/1',
            'ComfyUI 0.43',
            'Video and image models found',
            'LAN access on',
            'Token required',
          ],
        },
      },
    }),
  ],
}
