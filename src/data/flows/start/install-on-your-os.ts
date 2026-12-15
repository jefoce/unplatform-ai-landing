import { macQuarantineCommand } from '../../../content/site'
import type { Flow } from '../types'
import { withCrop } from '../window'

const videoSettings = ['15s', '16:9', '1080p', 'Audio on']

const base = {
  model: 'Seedance 2.5',
  price: '$3.00',
  prompt: '',
  settings: videoSettings,
  references: null,
  listPrice: null,
  discount: null,
  progress: null,
}

/**
 * Install the desktop app on macOS, Windows or Linux.
 */
export const installOnYourOs: Flow = {
  slug: 'install',
  label: 'Install',
  time: 'about 5 minutes',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'download',
      label: 'Download',
      caption: 'Pick the build for your computer.',
      region: 'window',
      screen: 'os',
      scene: 'os-install',
      window: { ...base, install: { platform: 'macos' } },
    }),
    withCrop({
      id: 'drag-to-applications',
      label: 'Drag to Applications',
      caption: 'Open the .dmg and drag Unplatform AI into Applications.',
      region: 'window',
      screen: 'os',
      scene: 'os-install',
      focus: 'install-macos',
      window: { ...base, install: { platform: 'macos', isOpened: true } },
    }),
    withCrop({
      id: 'quarantine',
      label: 'Clear the quarantine flag',
      caption: 'Before the first launch, run this in Terminal.',
      region: 'window',
      screen: 'os',
      scene: 'os-install',
      focus: 'install-command',
      command: macQuarantineCommand,
      window: { ...base, install: { platform: 'macos', isOpened: true } },
    }),
    withCrop({
      id: 'open-anyway',
      label: 'Open Anyway',
      caption: 'If macOS still blocks it, use System Settings > Privacy & Security > Open Anyway.',
      region: 'window',
      screen: 'os',
      scene: 'os-install',
      focus: 'install-open-anyway',
      window: { ...base, install: { platform: 'macos', isOpened: true, isBlocked: true } },
    }),
    withCrop({
      id: 'windows',
      label: 'On Windows',
      caption: 'Run the setup file. If Windows protected your PC, choose More info, then Run anyway.',
      region: 'window',
      screen: 'os',
      scene: 'os-install',
      focus: 'install-windows',
      window: { ...base, install: { platform: 'windows' } },
    }),
    withCrop({
      id: 'linux',
      label: 'On Linux',
      caption: 'Use the .deb or .rpm package. The AppImage is a portable fallback with older bundled libraries.',
      region: 'window',
      screen: 'os',
      scene: 'os-install',
      focus: 'install-linux',
      window: { ...base, install: { platform: 'linux' } },
    }),
  ],
}
