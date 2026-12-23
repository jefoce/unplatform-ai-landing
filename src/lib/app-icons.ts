import { AudioLines, Sparkles } from 'lucide-react'
import { createElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { VIDEO_PRESETS } from '@/core/presets'
import { IMAGE_PRESETS } from '@/core/presets/image'
import type { PresetIcon } from '@/core/presets/common/icon'
import { ModelIcon } from '@/features/shared/ModelIcon'
import { EndpointBadge } from '@/ui/EndpointBadge'

import { asset } from './asset'

const PICKER_ICONS = {
  sparkles: Sparkles,
  'audio-lines': AudioLines,
} as const satisfies Record<PresetIcon, typeof Sparkles>

export interface ModelIconParams {
  modelId: string
  title: string
  size: number
  family?: string | null
  fallback?: ReactNode
  className?: string
}

/**
 * Renders the snapshot ModelIcon at build time with the landing asset base.
 */
export function modelIcon(params: ModelIconParams): string {
  // Meta joined the picker after the pinned UI snapshot.
  if (params.family === 'meta' || /^Muse (Image|Video) /.test(params.title)) {
    const mask = `url("${asset('/app/brand-icons/meta.svg')}") center / contain no-repeat`
    return renderToStaticMarkup(createElement('span', {
      'data-brand': 'meta',
      className: `inline-flex shrink-0 bg-current ${params.className ?? ''}`,
      style: { width: params.size, height: params.size, mask, WebkitMask: mask },
    }))
  }
  const html = renderToStaticMarkup(
    createElement(ModelIcon, {
      modelId: params.modelId,
      title: params.title,
      size: params.size,
      family: params.family ?? null,
      fallback: params.fallback ?? null,
      className: params.className,
    }),
  )
  return html.replaceAll('/brand-icons/', asset('/app/brand-icons/'))
}

/**
 * Renders the picker icon for a model title the way iconFor does.
 * A title that matches no preset is a local endpoint and renders nothing.
 */
export function modelPickerIcon(title: string, size: number): string {
  const preset = [...IMAGE_PRESETS, ...VIDEO_PRESETS].find((candidate) => {
    return candidate.title === title
  })

  if (preset === undefined) return ''

  const Icon = PICKER_ICONS[preset.icon]

  return modelIcon({
    modelId: preset.id,
    title: preset.title,
    family: preset.family,
    size,
    fallback: createElement(Icon, {
      size,
      className: 'shrink-0 text-fg-2',
      'aria-hidden': true,
    }),
  })
}

/**
 * Renders the snapshot EndpointBadge at build time.
 */
export function endpointBadge(badge: string): string {
  return renderToStaticMarkup(createElement(EndpointBadge, { badge }))
}
