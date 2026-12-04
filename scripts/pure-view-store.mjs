// The app view store pulls zustand, which the landing does not ship. Keep only
// the pure table helpers the history media needs. Shared by the sync and the
// drift check so both compare against the same transformed text.

export const VIEW_STORE = 'src/features/history/list/view-store.ts'

export function pureViewStore(text) {
  const viewStart = text.indexOf('export const HISTORY_VIEWS')
  const viewEnd = text.indexOf('const PersistedFiltersSchema')
  const helpersStart = text.indexOf('/** Reference width')
  const helpersEnd = text.indexOf('export function countActiveFilters')
  if (viewStart < 0 || viewEnd < 0 || helpersStart < 0 || helpersEnd < 0) {
    throw new Error('view-store.ts pure section moved, update the sync extraction')
  }
  const header = [
    '// Pure part of the app view store copied from the pin.',
    '// The store itself needs zustand, which the landing does not ship.',
    '',
  ].join('\n')
  const imports =
    "import { clamp, isNil } from 'lodash-es'\n\nimport { ZOOM_MAX, ZOOM_MIN } from '@/core/constants'\nimport type { RecordKind } from '@/core/feed/grid-item'\n\n"
  return `${header}${imports}${text.slice(viewStart, viewEnd).trimEnd()}\n\n${text
    .slice(helpersStart, helpersEnd)
    .trimEnd()}\n`
}
