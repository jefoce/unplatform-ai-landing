// Source: generic networking copy fixed in docs/review_v18.md A2.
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
 * Reserve a fixed LAN address for the ComfyUI computer on its router.
 */
export const fixedIp: Flow = {
  slug: 'fixed-ip',
  label: 'Fixed IP on your router',
  time: 'about 5 minutes',
  steps: [
    withCrop({
      id: 'find-mac-address',
      label: 'Find the MAC address',
      need: 'Router admin access',
      caption: 'On the ComfyUI computer, find the MAC address of the connection it uses.',
      region: 'window',
      screen: 'os',
      scene: 'mac-address',
      window: { ...base, progress: null },
    }),
    withCrop({
      id: 'keep-address-fixed',
      label: 'Keep the address fixed on Wi-Fi',
      need: 'Router admin access',
      caption:
        'If the computer uses a private or random Wi-Fi address, turn it off for this network, or the router sees a new device.',
      region: 'window',
      screen: 'os',
      scene: 'private-address',
      window: { ...base, progress: null },
    }),
    withCrop({
      id: 'open-router-settings',
      label: 'Open the router settings',
      need: 'Router admin access',
      caption: "Open your router's admin page in a browser and sign in.",
      region: 'window',
      screen: 'os',
      scene: 'router-address',
      window: { ...base, progress: null },
    }),
    withCrop({
      id: 'add-dhcp-reservation',
      label: 'Add a DHCP reservation',
      need: 'Router admin access',
      caption:
        'Find DHCP reservation (also called address reservation or static lease). Add the MAC address and the IP you want.',
      region: 'window',
      screen: 'os',
      scene: 'router-settings',
      window: { ...base, progress: null },
    }),
    withCrop({
      id: 'reconnect-and-check',
      label: 'Reconnect and check',
      need: 'Router admin access',
      caption:
        "Reconnect the computer, or restart it, and check it got the reserved IP. Use that IP in the app's endpoint URL.",
      region: 'window',
      screen: 'os',
      scene: 'terminal',
      commandRows: [
        { label: 'macOS and Linux', commands: ['ipconfig getifaddr en0', 'ip addr'] },
        { label: 'Windows', commands: ['ipconfig'] },
      ],
      commandResult: '192.168.1.20',
      window: { ...base, progress: null },
    }),
  ],
}
