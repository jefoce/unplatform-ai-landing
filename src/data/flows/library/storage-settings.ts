// Source: VideoGen/src/features/settings/storage-section.tsx,
// features/models/model-row.tsx and src/core/models/builtin-models.ts.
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
}

const storagePanel = {
  panel: 'storage' as const,
  title: 'Storage',
  description:
    'Built-in models live in ~/.unplatform-ai/models. Delete one when you need the space back.',
}

/**
 * Manage the built-in model packs in Settings.
 */
export const storageSettings: Flow = {
  slug: 'storage',
  label: 'Storage settings',
  time: 'about 1 minute',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'open-storage',
      label: 'Open Storage',
      caption: 'The Storage section shows the folder that holds the built-in models.',
      region: 'settings',
      screen: 'app',
      scene: 'settings',
      focus: 'settings-description',
      window: { ...base, progress: null, setup: { ...storagePanel } },
    }),
    withCrop({
      id: 'read-list',
      label: 'Read the list',
      caption: 'Check each row for a built-in model, its size and its license.',
      region: 'settings',
      screen: 'app',
      scene: 'settings',
      focus: 'settings-rows',
      window: {
        ...base,
        progress: null,
        setup: {
          ...storagePanel,
          rows: [
            { title: 'realesr-x4v3', meta: '4.3 MB · BSD-3-Clause', state: 'Installed' },
            { title: 'u2net', meta: '158 MB · Apache-2.0', state: 'Installed' },
            { title: 'sam2-tiny', meta: '137 MB · Apache-2.0', state: 'Not installed' },
          ],
        },
      },
    }),
    withCrop({
      id: 'manage-model',
      label: 'Download or delete',
      caption: 'A row shows its download as it runs. Delete frees the space of an installed model.',
      region: 'settings',
      screen: 'app',
      scene: 'settings',
      focus: 'settings-rows',
      window: {
        ...base,
        progress: null,
        setup: {
          ...storagePanel,
          rows: [
            { title: 'realesr-x4v3', meta: '4.3 MB · BSD-3-Clause', state: 'Installed' },
            { title: 'u2net', meta: '158 MB · Apache-2.0', state: 'Installed' },
            { title: 'sam2-tiny', meta: '137 MB · Apache-2.0', state: 'Downloading 64%' },
          ],
        },
      },
    }),
  ],
}
