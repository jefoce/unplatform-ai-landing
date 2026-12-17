// Source: VideoGen/src/lib/platform/reveal-label.ts,
// src/features/history/actions/image-actions.ts and README.md.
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

/**
 * Find the files the app writes on disk.
 */
export const whereYourFilesLive: Flow = {
  slug: 'files',
  label: 'File locations',
  time: 'about 1 minute',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'open-menu',
      label: 'Open a card menu',
      caption: 'The card menu lists Reveal in Finder next to the finished file.',
      region: 'feed',
      screen: 'app',
      scene: 'history-filter',
      focus: 'card-menu',
      window: { ...base, progress: null, history: { view: 'list', isMenuOpen: true } },
    }),
    withCrop({
      id: 'reveal',
      label: 'Reveal the file',
      caption: 'Finder opens ~/.unplatform-ai/downloads with the file selected.',
      region: 'feed',
      screen: 'os',
      scene: 'finder',
      focus: 'revealed-file',
      window: { ...base, progress: null },
    }),
    withCrop({
      id: 'home-folder',
      label: 'Find the home folder',
      caption: 'Settings shows the model folder as ~/.unplatform-ai/models.',
      region: 'settings',
      screen: 'app',
      baseChange: 'settings',
      scene: 'settings',
      focus: 'settings-description',
      window: {
        ...base,
        progress: null,
        setup: {
          panel: 'storage',
          title: 'Storage',
          description: 'Built-in models live in ~/.unplatform-ai/models. Delete one when you need the space back.',
        },
      },
    }),
    withCrop({
      id: 'back-up',
      label: 'Copy the folder',
      caption: 'The folder holds the models and your keys. Copy it to move to a new computer, then enter the keys again.',
      region: 'settings',
      screen: 'app',
      baseChange: 'settings',
      scene: 'settings',
      focus: 'settings-summary',
      window: {
        ...base,
        progress: null,
        setup: {
          panel: 'storage',
          title: 'Storage',
          description: 'Built-in models live in ~/.unplatform-ai/models. Delete one when you need the space back.',
          summary: [
            { label: 'Models', value: '3 files' },
            { label: 'On disk', value: '299 MB' },
            { label: 'Folder', value: '~/.unplatform-ai' },
          ],
        },
      },
    }),
  ],
}
