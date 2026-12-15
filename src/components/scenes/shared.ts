import { createElement, type ReactNode } from 'react'
import { renderToStaticMarkup as renderReact } from 'react-dom/server'
import { sortRecords } from '@/core/feed/history-filters'
import { RESOLUTIONS } from '@/core/presets/video/types'
import { FilterChoice } from '@/features/history/filters/FilterChoice'
import { Button } from '@/ui/Button'
import {
  discountLabel,
  imagePromptPlaceholder,
  listPrice,
  liveVideoPresets,
  promptPlaceholder,
  recordSecond,
  tourMedia,
  type FlowMedia,
} from '../../data/flows/window'
import type { FlowProgress, FlowStep } from '../../data/flows/types'
import { mapSceneHtml } from '../../lib/app-viewport'
import { markText } from './render'

const renderToStaticMarkup = (node: ReactNode): string => mapSceneHtml(renderReact(node))

export type SceneButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'soft' | 'danger'
export type SceneButtonSize = 'sm' | 'md' | 'footer' | 'icon'

/**
 * Reads a formatted USD label back to the number the app button expects.
 */
export function usdFromLabel(label: string | null): number | null {
  if (!label) return null
  const value = Number(label.replace(/[^0-9.]/g, ''))
  return Number.isFinite(value) && value > 0 ? value : null
}

const classCache = new Map<string, string>()

/**
 * The exact classes Button.tsx renders for a variant and size. Reading them
 * from the component keeps scene buttons on the app style with no offset.
 */
export function buttonClass(
  variant: SceneButtonVariant,
  size: SceneButtonSize = 'sm',
  extra = '',
): string {
  const key = `${variant}:${size}`
  let base = classCache.get(key)
  if (base === undefined) {
    const html = renderToStaticMarkup(createElement(Button, { variant, size }))
    base = /class="([^"]*)"/.exec(html)?.[1] ?? ''
    classCache.set(key, base)
  }
  return extra === '' ? base : `${base} ${extra}`
}

/**
 * Opaque surface for every popover and tool panel: the model picker fill.
 */
export function popoverSurfaceClass(extra = ''): string {
  const base = 'border-0 glass [--glass-tint:var(--color-solid-overlay)]'
  return extra === '' ? base : `${base} ${extra}`
}

export interface FocusAttrs {
  'data-focus-id': string
  'data-focus-target'?: string
}

/**
 * Marks the block's focus id and, on the focus, its target.
 */
export function focusProps(step: FlowStep, id: string): FocusAttrs {
  if (step.focus === undefined) return { 'data-focus-id': id }
  if (step.focus === id) return { 'data-focus-id': id, 'data-focus-target': id }
  return { 'data-focus-id': id }
}

/**
 * Root attribute that turns on the focus plus dim pass for a scene.
 */
export function focusRoot(step: FlowStep): { 'data-focus'?: string } {
  return step.focus === undefined ? {} : { 'data-focus': step.focus }
}

export interface SceneCard {
  id: string
  createdAt: string
  activityAt?: string
  edits?: { lastVersionAt?: string }
  media: FlowMedia
  model: string
  price: string
  prompt: string
  settings: string[]
  progress: FlowProgress | null
  hearted: boolean
}

export interface SceneState {
  kind: 'video' | 'image'
  tab: 'frames' | 'references'
  isParams: boolean
  isFeed: boolean
  prompt: string
  hasPrompt: boolean
  discount: string | null
  struckPrice: string | null
  count: number | null
  cards: SceneCard[]
  view: 'list' | 'grid' | 'masonry'
  filterCount: number
  filterQuery: string
  isFilterOpen: boolean
  isLikedOnly: boolean
  selection: number
  isMenuOpen: boolean
  isRunning: boolean
  isJobsOpen: boolean
  filterRows: string[]
}

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'done', label: 'Done' },
  { value: 'active', label: 'In progress' },
  { value: 'failed', label: 'Failed' },
] as const

const MODE_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'text', label: 'Text' },
  { value: 'frames', label: 'Frames' },
  { value: 'references', label: 'References' },
] as const

const MODEL_OPTIONS = [
  { value: 'all', label: 'All' },
  ...liveVideoPresets.map((preset) => ({ value: preset.id, label: preset.title })),
]

const RESOLUTION_OPTIONS = [
  { value: 'all', label: 'All' },
  ...RESOLUTIONS.map((value) => ({ value, label: value })),
]

const ASPECT_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'auto', label: 'Auto' },
  { value: '16:9', label: '16:9' },
  { value: '9:16', label: '9:16' },
] as const

const AUDIO_OPTIONS = [
  { value: 'any', label: 'Any' },
  { value: 'on', label: 'On' },
  { value: 'off', label: 'Off' },
] as const

const filterChoice = (
  label: string,
  value: string,
  options: readonly { value: string; label: string }[],
): string => {
  return markText(
    renderToStaticMarkup(
      createElement(FilterChoice, { label, value, options: [...options], onChange: () => {} }),
    ),
    'features/history/filters/FilterChoice.tsx#FilterChoice',
  )
}

/**
 * Props one step gives the scene components.
 */
export function sceneState(step: FlowStep): SceneState {
  const kind = step.kind ?? 'video'
  const tab = step.window.tab ?? (step.window.references === null ? 'frames' : 'references')
  const placeholder = kind === 'image' ? imagePromptPlaceholder : promptPlaceholder
  const history = step.window.history ?? {}
  const filter = history.filter ?? {}
  const prompt = step.window.prompt === '' ? placeholder : step.window.prompt
  const isRunning = history.isRunning === true
  const preview = step.window.preview
  const hasEditedPreview = (preview?.versions.length ?? 0) > 1 || (preview?.rows?.length ?? 0) > 1
  const cards: SceneCard[] = sortRecords([
    {
      id: 'snowboard',
      createdAt: '2026-10-21T09:20:00.000Z',
      activityAt: hasEditedPreview ? '2026-10-21T09:50:00.000Z' : undefined,
      media: tourMedia.snowboard,
      model: step.window.model,
      price: step.window.price,
      prompt,
      settings: step.window.settings,
      progress: step.window.progress,
      hearted: true,
    },
    {
      id: 'cabin',
      createdAt: '2026-10-21T09:35:00.000Z',
      media: tourMedia.cabin,
      model: recordSecond.model,
      price: recordSecond.price,
      prompt: recordSecond.prompt,
      settings: recordSecond.settings,
      progress: null,
      hearted: false,
    },
  ])

  const listedCards = history.likedOnly === true ? cards.filter((card) => card.hearted) : cards

  return {
    kind,
    tab,
    isParams: step.region === 'params',
    isFeed: step.region === 'feed' || step.region === 'meta',
    prompt,
    hasPrompt: step.window.prompt !== '',
    discount: step.window.discount === undefined ? discountLabel : step.window.discount,
    struckPrice: step.window.listPrice === undefined ? listPrice : step.window.listPrice,
    count: step.window.count ?? null,
    cards: listedCards,
    view: history.view ?? 'list',
    filterCount: history.filterCount ?? 0,
    filterQuery: history.query ?? '',
    isFilterOpen: history.isFilterOpen === true,
    isLikedOnly: history.likedOnly === true,
    selection: history.selection ?? 0,
    isMenuOpen: history.isMenuOpen === true,
    isRunning,
    isJobsOpen: history.isJobsOpen === true,
    filterRows: [
      filterChoice('Status', filter.status ?? 'all', STATUS_OPTIONS),
      filterChoice('Mode', filter.mode ?? 'all', MODE_OPTIONS),
      filterChoice('Model', filter.model ?? 'all', MODEL_OPTIONS),
      filterChoice('Resolution', filter.resolution ?? 'all', RESOLUTION_OPTIONS),
      filterChoice('Aspect', filter.aspect ?? 'all', ASPECT_OPTIONS),
      filterChoice('Audio', filter.audio ?? 'any', AUDIO_OPTIONS),
    ],
  }
}
