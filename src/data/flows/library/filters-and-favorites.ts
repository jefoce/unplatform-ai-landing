// Source: VideoGen/src/features/history/filters/FilterPopover.tsx,
// FilterForm.tsx and features/history/actions/FavoriteBadge.tsx.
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
 * Filter the History feed and show liked runs only.
 */
export const filtersAndFavorites: Flow = {
  slug: 'filters',
  label: 'Filters and favorites',
  time: 'about 1 minute',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'open-filter',
      label: 'Open Filter',
      caption: 'Press Filter above History to open the filter panel.',
      region: 'feed',
      screen: 'app',
      scene: 'history-filter',
      focus: 'filter',
      window: { ...base, progress: null, history: { view: 'list' } },
    }),
    withCrop({
      id: 'pick-filters',
      label: 'Pick the filters',
      caption:
        'Choose a status, mode, aspect or audio value. The number on Filter counts the active ones.',
      region: 'feed',
      screen: 'app',
      baseChange: 'filters',
      scene: 'history-filter',
      focus: 'filter-popover',
      window: {
        ...base,
        progress: null,
        history: {
          view: 'list',
          isFilterOpen: true,
          filterCount: 2,
          filter: { status: 'done', aspect: '16:9' },
        },
      },
    }),
    withCrop({
      id: 'liked-only',
      label: 'Show liked only',
      caption: 'Turn on Liked only. The feed keeps the runs you liked.',
      region: 'feed',
      screen: 'app',
      baseChange: 'liked',
      scene: 'history-filter',
      focus: 'filter-popover',
      window: {
        ...base,
        progress: null,
        history: { view: 'list', isFilterOpen: true, filterCount: 1, likedOnly: true },
      },
    }),
    withCrop({
      id: 'like-run',
      label: 'Like a run',
      caption: 'Press the heart on a card to like it. Press it again to remove the like.',
      region: 'feed',
      screen: 'app',
      baseChange: 'like',
      scene: 'history-filter',
      focus: 'like',
      window: { ...base, progress: null, history: { view: 'list' } },
    }),
  ],
}
