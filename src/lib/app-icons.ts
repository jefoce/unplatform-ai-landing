import { createElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ModelIcon } from '@/features/shared/ModelIcon'
import { EndpointBadge } from '@/ui/EndpointBadge'

import { asset } from './asset'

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
 * Renders the snapshot EndpointBadge at build time.
 */
export function endpointBadge(badge: string): string {
  return renderToStaticMarkup(createElement(EndpointBadge, { badge }))
}
