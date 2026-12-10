// Source: VideoGen/src/features/history/selection/SelectionToolbar.tsx,
// SelectionToolbarActions.tsx, SelectionUpscaleAction.tsx and SelectionStack.tsx.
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
 * Select several runs and download them.
 */
export const selectManyAndExport: Flow = {
  slug: 'select-export',
  label: 'Select and export',
  time: 'about 1 minute',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'pick-view',
      label: 'Pick a view',
      caption: 'Pick List, Grid or Masonry at the top of History.',
      region: 'feed',
      screen: 'app',
      scene: 'history-filter',
      focus: 'history-view',
      window: { ...base, progress: null, history: { view: 'list' } },
    }),
    withCrop({
      id: 'select-runs',
      label: 'Select runs',
      caption: 'Click a card, then Shift-click another to select the range between them.',
      region: 'feed',
      screen: 'app',
      baseChange: 'selection',
      scene: 'history-filter',
      focus: 'feed',
      window: { ...base, progress: null, history: { view: 'list', selection: 3 } },
    }),
    withCrop({
      id: 'read-toolbar',
      label: 'Read the toolbar',
      caption: 'Read the toolbar. It counts the selected videos and offers Reference, Upscale and Download.',
      region: 'feed',
      screen: 'app',
      baseChange: 'selection',
      scene: 'history-filter',
      focus: 'selection-bar',
      window: { ...base, progress: null, history: { view: 'list', selection: 3 } },
    }),
    withCrop({
      id: 'download',
      label: 'Download them',
      caption: 'Press Download. The app opens a save dialog for the finished files.',
      region: 'feed',
      screen: 'app',
      baseChange: 'download',
      scene: 'history-filter',
      focus: 'download',
      window: { ...base, progress: null, history: { view: 'list', selection: 3 } },
    }),
  ],
}
