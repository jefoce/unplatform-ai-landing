import { ChevronDown, Clock, Monitor, Play, Settings, Volume2 } from 'lucide-react'
import { createElement, Fragment, type ReactNode } from 'react'
import { renderToStaticMarkup as renderReact } from 'react-dom/server'
import { ZOOM_DEFAULT } from '@/core/constants'
import type { MediaKindCounts, ReferencePlan } from '@/core/media/media-types'
import { formatUsd } from '@/core/pricing/format'
import type { VideoPreset } from '@/core/presets/video/types'
import { STATUS_HELP, type StatusHelpKey } from '@/core/status-help'
import type { ToolAvailabilityEntry } from '@/core/tools/tool-types'
import { asset } from '../../lib/asset'
import type { CardAction } from '@/features/history/actions/card-action'
import { CardActionButton } from '@/features/history/actions/CardActionButton'
import { CardVignette } from '@/features/history/list/CardVignette'
import { ViewToggle } from '@/features/history/list/ViewToggle'
import type { HistoryView } from '@/features/history/list/view-store'
import { ZoomSlider } from '@/features/history/list/ZoomSlider'
import { PendingEffect } from '@/features/history/status/PendingEffect'
import { StatusPill } from '@/features/history/status/StatusPill'
import type { Tone } from '@/features/history/status/status-tone'
import { GenerateButton } from '@/features/generator/generate/GenerateButton'
import { ModelImagePrice } from '@/features/generator/model/ModelImagePrice'
import { ModelVideoPrice } from '@/features/generator/model/ModelVideoPrice'
import { SettingsTrigger } from '@/features/generator/options/SettingsTrigger'
import { ReferenceCounters } from '@/features/generator/references/ReferenceCounters'
import { GenerateActionLabel } from '@/features/shared/GenerateActionLabel'
import { GeneratePriceBlock } from '@/features/shared/GeneratePriceBlock'
import { LiquidGenerate } from '@/features/image-generator/LiquidGenerate'
import { MediaTileBadges } from '@/features/media-picker/tiles/MediaTileBadges'
import { ModelOptionList } from '@/features/tools/model-option-list'
import { OptionRow } from '@/features/tools/option-row'

import { Chip } from '@/ui/Chip'
import { Popover } from '@/ui/Popover'
import { Price } from '@/ui/Price'
import { ProgressBar } from '@/ui/ProgressBar'
import { ProgressRing } from '@/ui/ProgressRing'
import { RatioIcon } from '@/ui/RatioIcon'
import { SegmentedControl } from '@/ui/SegmentedControl'
import { Spinner } from '@/ui/Spinner'
import { Switch } from '@/ui/form/Switch'
import { historyViews } from '../../data/flows/window'
import { mapSceneHtml } from '../../lib/app-viewport'

const renderToStaticMarkup = (node: ReactNode): string => mapSceneHtml(renderReact(node))

export const ico = (icon: typeof Settings, size: number, className = ''): string => {
  const name = (icon as unknown as { displayName?: string }).displayName ?? 'Icon'
  return appRef(
    renderToStaticMarkup(createElement(icon, { size, className, 'aria-hidden': 'true' })),
    `lucide-react#${name}`,
  )
}

/**
 * Adds the app source reference and extra attributes to the root of a rendered block.
 */
export const appRef = (html: string, source: string, attrs: Record<string, string | undefined> = {}): string => {
  const extra = Object.entries(attrs)
    .filter(([, value]) => value !== undefined)
    .map(([name, value]) => ` ${name}="${value ?? ''}"`)
    .join('')
  return html.replace(/^<([a-zA-Z][\w-]*)/, `<$1 data-render="${source}"${extra}`)
}

/**
 * Marks a rendered block as one measured text box and, when known, its app source.
 */
export const markText = (html: string, source?: string): string => {
  const marked = html.replace(/^<([a-zA-Z][\w-]*)/, '<$1 data-text')
  return source === undefined ? marked : appRef(marked, source)
}

export const segmented = (
  options: readonly { value: string; label: string }[],
  value: string,
  size: 'sm' | 'md',
  className?: string,
): string => {
  return markText(
    renderToStaticMarkup(
      createElement(SegmentedControl, {
        options: [...options],
        value,
        size,
        className,
        onChange: () => {},
      }),
    ),
    'ui/SegmentedControl.tsx#SegmentedControl',
  )
}

export const chip = (children: ReactNode): string => {
  return markText(
    renderToStaticMarkup(createElement(Chip, { size: 'sm' }, children)),
    'ui/Chip.tsx#Chip',
  )
}

export const iconChip = (icon: typeof Settings, label: string): string => {
  const glyph = createElement(icon, { size: 14, 'aria-hidden': 'true' })
  return markText(
    renderToStaticMarkup(createElement(Chip, { size: 'sm' }, glyph, label)),
    'ui/Chip.tsx#Chip',
  )
}

export const barChip = (children: ReactNode): string => {
  return markText(
    renderToStaticMarkup(createElement(Chip, { size: 'bar' }, children)),
    'ui/Chip.tsx#Chip',
  )
}

export const statusPill = (
  label: string,
  help: StatusHelpKey,
  tone: Tone,
  progress?: number,
): string => {
  return markText(
    renderToStaticMarkup(
      createElement(StatusPill, {
        label,
        help: STATUS_HELP[help],
        tone,
        isLabelVisible: true,
        progress,
      }),
    ),
    'features/history/status/StatusPill.tsx#StatusPill',
  )
}

export const pendingEffect = (tone: Tone): string => {
  return appRef(
    renderToStaticMarkup(createElement(PendingEffect, { tone })),
    'features/history/status/PendingEffect.tsx#PendingEffect',
  )
}

export const progressBar = (value: number, label: string, focus?: string): string => {
  const html = markText(
    renderToStaticMarkup(createElement(ProgressBar, { value, label })),
    'ui/ProgressBar.tsx#ProgressBar',
  )
  return focus === undefined ? html : html.replace('role="progressbar"', `role="progressbar" data-focus-target="${focus}"`)
}

export const progressRing = (
  value: number | null,
  size: number,
  tone: 'accent' | 'gray' | 'danger',
  label: string,
): string => {
  return appRef(
    renderToStaticMarkup(createElement(ProgressRing, { value, size, tone, label })),
    'ui/ProgressRing.tsx#ProgressRing',
  )
}

export const spinner = (): string => {
  return appRef(
    renderToStaticMarkup(createElement(Spinner, { size: 16, tone: 'accent' })),
    'ui/Spinner.tsx#Spinner',
  )
}

export const zoomSlider = (): string => {
  return appRef(
    renderToStaticMarkup(createElement(ZoomSlider, { zoom: ZOOM_DEFAULT, onZoomChange: () => {} })),
    'features/history/list/ZoomSlider.tsx#ZoomSlider',
  )
}

/**
 * Prompt text and slot chips as one whitespace-free string.
 * The chip thumb is a direct img, as RetryImage renders it.
 */
export const promptMarkup = (text: string, thumb: (token: string) => string): string => {
  return promptParts(text)
    .map((part) => {
      if (!part.token) return part.text
      return `<span class="mx-0.5 inline-flex items-center gap-1 rounded-chip bg-accent/10 px-0.5 align-middle text-xs font-medium text-accent" data-src="features/history/details/PromptSlot.tsx:30">${thumb(part.text)}${part.text}</span>`
    })
    .join('')
}

/**
 * 16px chip thumb, one picture of the hero reference.
 * AVIF first so the browser never fetches both the WebP and the AVIF.
 */
export const refThumbMarkup = (index: 0 | 1): string => {
  const base = asset(`/app/hero/ref-image-${index + 1}`)
  return `<picture><source type="image/avif" srcset="${base}-1x.avif 48w, ${base}-2x.avif 96w" sizes="16px" /><source type="image/webp" srcset="${base}-1x.webp 48w, ${base}-2x.webp 96w" sizes="16px" /><img src="${base}-1x.webp" width="16" height="16" alt="" class="size-4 rounded-xs object-cover" data-src="features/history/details/PromptSlot.tsx:41" /></picture>`
}

/**
 * Splits a prompt into plain text and @Image, @Video, @Audio or @MASK slots.
 */
export const promptParts = (text: string): { text: string; token: boolean }[] => {
  return text
    .split(/(@(?:Image|Video|Audio|MASK) \d+|@image \d+)/i)
    .filter(Boolean)
    .map((part) => {
      return { text: part, token: /^@(?:Image|Video|Audio|MASK) \d+$|^@image \d+$/i.test(part) }
    })
}

/**
 * Icon that belongs to one setting label.
 */
const settingIcon = (label: string) => {
  if (/^\d+s$/.test(label)) return Clock
  if (/Audio/.test(label)) return Volume2
  return Monitor
}

const isAspect = (label: string): boolean => label === 'auto' || /^\d+:\d+$/.test(label)

/**
 * The aspect chips draw the box ratio, the rest keep their setting icon.
 */
const settingIconMarkup = (label: string, size: number, className = ''): string => {
  if (isAspect(label)) return ratioIcon(label, size, className)
  return ico(settingIcon(label), size, className)
}

export const viewTabs = historyViews.map((view) => {
  return { value: view.toLowerCase(), label: view }
})

export const settingsMarkup = (labels: string[]): string => {
  const orderOf = (label: string): number => {
    if (/^\d+s$/.test(label)) return 1
    if (isAspect(label)) return 2
    if (/Audio/.test(label)) return 3
    return 0
  }
  const ordered = labels
    .map((label, index) => ({ label, index }))
    .toSorted((a, b) => {
      return orderOf(a.label) - orderOf(b.label) || a.index - b.index
    })
    .map((entry) => entry.label)
  return ordered
    .map((label) => {
      const icon = settingIconMarkup(label, 14, 'text-fg-2')
      const classes =
        'inline-flex h-6 items-center gap-1 whitespace-nowrap rounded-control bg-surface px-2.5 text-xxs/6 font-semibold text-fg'
      if (isAspect(label)) {
        return `<span data-text data-src="features/history/details/DetailsSettings.tsx:81" class="${classes}">${icon}${label}</span>`
      }
      if (/^\d+s$/.test(label)) {
        return `<span data-text data-src="features/history/details/DetailsSettings.tsx:77" class="${classes}">${icon}${label}</span>`
      }
      if (/Audio/.test(label)) {
        return `<span data-text data-src="features/history/details/DetailsSettings.tsx:85" class="${classes}">${icon}${label}</span>`
      }
      return `<span data-text data-src="features/history/details/DetailsSettings.tsx:69" class="${classes}">${icon}${label}</span>`
    })
    .join('')
}

export const priceMarkup = (
  current: number,
  list: number | null,
  discount: number,
  tone: 'default' | 'onAccent' = 'default',
): string => {
  return markText(
    renderToStaticMarkup(
      createElement(Price, { current, list, discount, format: formatUsd, tone }),
    ),
    'ui/Price.tsx#Price',
  )
}

/**
 * Model row price slot for a video preset with no live catalog entry.
 */
export const modelVideoPrice = (preset: VideoPreset): string => {
  return markText(
    renderToStaticMarkup(createElement(ModelVideoPrice, { preset, entry: null })),
    'features/generator/model/ModelVideoPrice.tsx#ModelVideoPrice',
  )
}

/**
 * Model row price slot for an image preset with no live catalog entry.
 */
export const modelImagePrice = (id: string, fallbackText: string): string => {
  return markText(
    renderToStaticMarkup(createElement(ModelImagePrice, { id, entry: null, fallbackText })),
    'features/generator/model/ModelImagePrice.tsx#ModelImagePrice',
  )
}

/**
 * Shared uppercase Generate label from the app.
 */
export const generateActionLabel = (isCompact = false): string => {
  return markText(
    renderToStaticMarkup(createElement(GenerateActionLabel, { isCompact })),
    'features/shared/GenerateActionLabel.tsx#GenerateActionLabel',
  )
}

/**
 * Struck list price then final price, both from the app.
 */
export const generatePriceBlock = (
  price: number | null,
  listPrice: number | null = null,
  isCompact = false,
): string => {
  return markText(
    renderToStaticMarkup(createElement(GeneratePriceBlock, { price, listPrice, isCompact })),
    'features/shared/GeneratePriceBlock.tsx#GeneratePriceBlock',
  )
}

/**
 * Panel generate action with its price, from the app button.
 */
export const generateButton = (params: {
  isGenerating: boolean
  price: number | null
  listPrice: number | null
  variant?: 'panel' | 'compact'
  focus?: string
}): string => {
  const html = markText(
    renderToStaticMarkup(
      createElement(GenerateButton, {
        variant: params.variant,
        isGenerating: params.isGenerating,
        isPriceLoading: false,
        disabled: false,
        price: params.price,
        listPrice: params.listPrice,
        onGenerate: () => {},
      }),
    ),
    'features/generator/generate/GenerateButton.tsx#GenerateButton',
  )
  // The compact button carries -mt-6, so its wrapper is shorter than the button.
  // The ring targets the button itself to frame the control the user sees.
  return params.focus === undefined ? html : html.replace('<button ', `<button data-focus-target="${params.focus}" `)
}

/**
 * The tool run action, at the same panel size as the generate button.
 */
export const toolActionButton = (focus?: string): string => {
  const html = markText(
    renderToStaticMarkup(
      createElement(GenerateButton, {
        variant: 'panel',
        demo: { kind: 'video', tool: true },
        onGenerate: () => {},
        isGenerating: false,
        isPriceLoading: false,
        disabled: false,
        price: null,
        isPriceVisible: false,
      }),
    ),
    'features/generator/generate/GenerateButton.tsx#GenerateButton',
  )
  return focus === undefined ? html : html.replace('<button ', `<button data-focus-target="${focus}" `)
}

export const ratioIcon = (ratio: string, size = 14, className = ''): string => {
  return appRef(
    renderToStaticMarkup(createElement(RatioIcon, { ratio, size, className })),
    'ui/RatioIcon.tsx#RatioIcon',
  )
}

export const cardVignette = (scope: 'card' | 'media'): string => {
  return appRef(
    renderToStaticMarkup(createElement(CardVignette, { scope })),
    'features/history/list/CardVignette.tsx#CardVignette',
  )
}

export const cardAction = (
  action: CardAction,
  isCompact = false,
  focus?: { id: string; isTarget: boolean },
): string => {
  const html = appRef(
    renderToStaticMarkup(createElement(CardActionButton, { action, onSelect: () => {}, isCompact })),
    'features/history/actions/CardActionButton.tsx#CardActionButton',
  )
  if (!focus) return html
  const target = focus.isTarget ? ` data-focus-target="${focus.id}"` : ''
  return html.replace('<button ', `<button data-focus-id="${focus.id}"${target} `)
}

export const referenceCounters = (
  counts: MediaKindCounts,
  preset: VideoPreset,
  plan: ReferencePlan | null,
): string => {
  return appRef(
    renderToStaticMarkup(createElement(ReferenceCounters, { counts, preset, plan })),
    'features/generator/references/ReferenceCounters.tsx#ReferenceCounters',
  )
}

// Static thumbnail plus the app's play and duration overlays for a video tile.
export const mediaTilePreview = (
  thumbSrc: string,
  kind: 'image' | 'video' = 'image',
  durationSec?: number,
): string => {
  const isVideo = kind === 'video'
  const markup: ReactNode[] = [
    createElement('img', {
      key: 'thumb',
      src: thumbSrc,
      alt: '',
      loading: 'lazy',
      'data-src': 'features/media-picker/tiles/MediaTilePreview.tsx:32',
      'data-render': 'features/media-picker/tiles/MediaTilePreview.tsx#MediaTilePreview',
      className:
        'pointer-events-none absolute inset-0 size-full rounded-[inherit] bg-vignette-mid object-cover',
    }),
  ]

  if (isVideo) {
    markup.push(
      createElement(
        'span',
        {
          key: 'play',
          'data-src': 'features/media-picker/tiles/MediaTilePreview.tsx:37',
          'data-render': 'features/media-picker/tiles/MediaTilePreview.tsx#MediaTilePreview',
          className:
            'pointer-events-none absolute inset-0 flex items-center justify-center bg-vignette-soft',
        },
        createElement(Play, { className: 'size-7 fill-current', 'aria-hidden': true }),
      ),
    )
  }

  if (isVideo && durationSec !== undefined && durationSec > 0) {
    markup.push(
      createElement(
        'span',
        {
          key: 'duration',
          'data-src': 'features/media-picker/tiles/MediaTilePreview.tsx:43',
          'data-render': 'features/media-picker/tiles/MediaTilePreview.tsx#MediaTilePreview',
          className:
            'pointer-events-none absolute right-1.5 bottom-1.5 rounded-chip bg-vignette px-1 text-xxs',
        },
        `${durationSec}s`,
      ),
    )
  }

  return renderToStaticMarkup(createElement(Fragment, null, ...markup))
}

export const mediaTileBadges = (
  isMissing: boolean,
  isLink: boolean,
  isSelected: boolean,
  selectionNumber?: number,
): string => {
  return appRef(
    renderToStaticMarkup(
      createElement(MediaTileBadges, { isMissing, isLink, isSelected, selectionNumber }),
    ),
    'features/media-picker/tiles/MediaTileBadges.tsx#MediaTileBadges',
  )
}

/**
 * LiquidGenerate markup around the prompt field and the Generate button.
 */
export const liquidFrame = (isEnabled: boolean): string => {
  return appRef(
    renderToStaticMarkup(createElement(LiquidGenerate, { isEnabled })),
    'features/image-generator/LiquidGenerate.tsx#LiquidGenerate',
  )
}

/**
 * The app view switch with the current selection and optional focus attributes.
 */
export const viewToggle = (
  view: HistoryView,
  attrs: Record<string, string | undefined> = {},
  views?: readonly HistoryView[],
): string => {
  return appRef(
    renderToStaticMarkup(createElement(ViewToggle, { view, views, onViewChange: () => {} })),
    'features/history/list/ViewToggle.tsx#ViewToggle',
    attrs,
  )
}

const settingsTrigger = (icon: ReactNode, label: string, attrs: Record<string, string | undefined>): string => {
  return appRef(
    renderToStaticMarkup(
      createElement(Popover, null, createElement(SettingsTrigger, null, icon, label)),
    ),
    'features/generator/options/SettingsTrigger.tsx#SettingsTrigger',
    attrs,
  )
}

/**
 * One tool setting trigger, `label: value` with the app's chevron.
 */
export const toolSettingsTrigger = (
  label: string,
  value: string,
  attrs: Record<string, string | undefined> = {},
): string => {
  const content = createElement(
    Fragment,
    null,
    `${label}: ${value}`,
    createElement(ChevronDown, { size: 12, 'aria-hidden': 'true' }),
  )
  return appRef(
    renderToStaticMarkup(
      createElement(Popover, null, createElement(SettingsTrigger, { ariaLabel: `${label}: ${value}`, children: content })),
    ),
    'features/generator/options/SettingsOptionPopover.tsx#SettingsOptionPopover',
    attrs,
  )
}

/**
 * Duration, aspect and resolution buttons as SettingsTrigger renders them.
 */
export const durationTrigger = (label: string, attrs: Record<string, string | undefined> = {}): string => {
  return settingsTrigger(createElement(Clock, { size: 16 }), label, attrs)
}

export const aspectTrigger = (ratio: string, attrs: Record<string, string | undefined> = {}): string => {
  const label = ratio === 'auto' ? 'Auto' : ratio
  return settingsTrigger(createElement(RatioIcon, { ratio, size: 16 }), label, attrs)
}

export const resolutionTrigger = (label: string, attrs: Record<string, string | undefined> = {}): string => {
  return settingsTrigger(createElement(Monitor, { size: 16 }), label, attrs)
}

/**
 * The app FilterForm liked switch, off or on.
 */
export const likedSwitch = (isChecked: boolean, attrs: Record<string, string | undefined> = {}): string => {
  return appRef(
    renderToStaticMarkup(
      createElement(Switch, { checked: isChecked, onCheckedChange: () => {}, label: 'Liked only' }),
    ),
    'features/history/filters/FilterForm.tsx#FilterForm',
    { 'data-src': 'features/history/filters/FilterForm.tsx:77', ...attrs },
  )
}

/**
 * One option row from the app, statically rendered.
 */
export const optionRow = (params: {
  title: string
  subtitle?: string
  isSelected: boolean
  isDisabled?: boolean
  focus?: string
}): string => {
  const html = renderToStaticMarkup(
    createElement(OptionRow, {
      selected: params.isSelected,
      title: params.title,
      subtitle: params.subtitle,
      disabled: params.isDisabled,
      onSelect: () => {},
    }),
  )
  const marked = appRef(html, 'features/tools/option-row.tsx#OptionRow')
  if (params.focus === undefined) return marked
  return marked.replace('role="radio"', `role="radio" data-focus-target="${params.focus}"`)
}

/**
 * One toggle switch from the app, statically rendered.
 */
export const switchControl = (params: {
  isChecked: boolean
  ariaLabel: string
  focus?: string
}): string => {
  const html = renderToStaticMarkup(
    createElement(Switch, {
      checked: params.isChecked,
      onCheckedChange: () => {},
      'aria-label': params.ariaLabel,
    }),
  )
  const marked = appRef(html, 'ui/form/Switch.tsx#Switch')
  if (params.focus === undefined) return marked
  return marked.replace('role="switch"', `role="switch" data-focus-target="${params.focus}"`)
}

const UPSCALE_ENGINE_SOURCES: ToolAvailabilityEntry[] = [
  {
    role: 'upscale',
    engine: 'builtin',
    endpointId: null,
    modelId: 'realesr-x4v3',
    title: 'Real-ESRGAN x4 v3',
    kind: 'image',
    maskMax: 0,
    priceUsd: null,
    tier: 'fast',
    installed: true,
    minFreeMemoryMb: null,
    sizeBytes: null,
    toolOptions: [],
    restore: null,
    fps: null,
  },
  {
    role: 'upscale',
    engine: 'builtin',
    endpointId: null,
    modelId: 'upscale-quality',
    title: 'Upscale Quality',
    kind: 'image',
    maskMax: 0,
    priceUsd: null,
    tier: 'quality',
    installed: true,
    minFreeMemoryMb: null,
    sizeBytes: null,
    toolOptions: [],
    restore: null,
    fps: null,
  },
  {
    role: 'upscale',
    engine: 'builtin',
    endpointId: null,
    modelId: 'realesr-anime6b',
    title: 'Real-ESRGAN Anime 6B',
    kind: 'image',
    maskMax: 0,
    priceUsd: null,
    tier: 'anime',
    installed: true,
    minFreeMemoryMb: null,
    sizeBytes: null,
    toolOptions: [],
    restore: null,
    fps: null,
  },
  {
    role: 'upscale',
    engine: 'custom',
    endpointId: 'mock-ready',
    badge: 'CU1',
    modelId: 'seedvr2-3b',
    title: 'SeedVR2 3B',
    kind: 'image',
    maskMax: 0,
    priceUsd: null,
    tier: null,
    installed: false,
    minFreeMemoryMb: null,
    sizeBytes: null,
    toolOptions: [],
    restore: null,
    fps: null,
  },
  {
    role: 'upscale',
    engine: 'custom',
    endpointId: 'mock-ready',
    badge: 'CU1',
    modelId: 'seedvr2-7b',
    title: 'SeedVR2 7B',
    kind: 'image',
    maskMax: 0,
    priceUsd: null,
    tier: null,
    installed: false,
    minFreeMemoryMb: null,
    sizeBytes: null,
    toolOptions: [],
    restore: null,
    fps: null,
  },
]

/**
 * Upscale engine menu from the app, with its built-in and ComfyUI groups.
 */
export const upscaleEngineMenu = (activeKey: string | null): string => {
  return appRef(
    renderToStaticMarkup(
      createElement(ModelOptionList, {
        label: 'Upscale model',
        sources: UPSCALE_ENGINE_SOURCES,
        activeKey,
        onSelect: () => {},
        onDownload: () => {},
      }),
    ),
    'features/tools/model-option-list.tsx#ModelOptionList',
  )
}
