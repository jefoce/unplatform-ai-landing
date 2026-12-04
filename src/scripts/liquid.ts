/*
 * Paints the LiquidGenerate silhouette around the image prompt bar.
 * Measure: features/image-generator/LiquidGenerate.tsx#measureLiquid.
 * Paths: features/image-generator/liquid-shape.ts#shapePaths.
 * The tour scales a slide with a transform, so measured rects are divided by
 * the frame scale and written back as layout pixels.
 */
import { half, radiusOf, shapePaths } from '@/features/image-generator/liquid-shape'

const FRAME = '[data-liquid-generate]'
const PANEL = '[data-image-prompt-input], [data-tool-bar-input]'
const BUTTON = '[data-landmark="generate-action"] button'

interface LiquidPaint {
  frame: HTMLElement
  shape: SVGSVGElement
  fill: SVGPathElement
  rim: SVGPathElement
  surfaceEnd: SVGStopElement
  blend: HTMLElement
}

function paintLiquid(paint: LiquidPaint): void {
  const { frame, shape } = paint
  const container = frame.parentElement
  if (container === null) return

  const panel = container.querySelector<HTMLElement>(PANEL)
  const button = container.querySelector<HTMLElement>(BUTTON)
  if (panel === null || button === null) return

  const frameBox = frame.getBoundingClientRect()
  const scale = frame.offsetWidth > 0 ? frameBox.width / frame.offsetWidth : 0
  if (scale <= 0) return

  const panelBox = panel.getBoundingClientRect()
  const buttonBox = button.getBoundingClientRect()
  const width = half(panelBox.width / scale)
  const buttonBottom = half((buttonBox.bottom - panelBox.top) / scale)
  if (width <= 0 || buttonBottom <= 0) return

  const panelHeight = half(panelBox.height / scale)
  const buttonLeft = half((buttonBox.left - panelBox.left) / scale)
  const buttonWidth = Math.max(0, half(buttonBox.width / scale))
  const buttonHeight = Math.max(0, half(buttonBox.height / scale))
  const neck = Math.max(0, buttonBottom - panelHeight)
  const radius = Math.min(
    Math.min(
      radiusOf(getComputedStyle(panel).borderTopLeftRadius),
      radiusOf(getComputedStyle(button).borderTopLeftRadius),
    ),
    width / 2,
    panelHeight / 2,
    buttonWidth / 2,
    buttonHeight / 2,
  )
  const isDisabled = button.matches(':disabled')
  const geometry = {
    left: half((panelBox.left - frameBox.left) / scale),
    top: half((panelBox.top - frameBox.top) / scale),
    width,
    panelHeight,
    buttonLeft,
    buttonBottom,
    radius: half(radius),
    fillet: half(Math.min(buttonLeft / 2, neck / 2)),
  }
  const paths = shapePaths(geometry)
  const tone = isDisabled ? 'var(--color-disabled-surface)' : 'var(--color-fg-3)'
  const rimColor = isDisabled ? 'var(--color-line)' : 'var(--color-line-strong)'

  frame.style.setProperty('--liquid-tone', tone)
  frame.style.setProperty('--liquid-rim', rimColor)

  shape.style.left = `${String(geometry.left)}px`
  shape.style.top = `${String(geometry.top)}px`
  shape.style.width = `${String(geometry.width)}px`
  shape.style.height = `${String(geometry.buttonBottom)}px`
  shape.setAttribute('viewBox', `0 0 ${String(geometry.width)} ${String(geometry.buttonBottom)}`)
  shape.dataset.liquidRadius = String(paths.radii.bottomLeft)

  paint.fill.setAttribute('d', paths.fill)
  paint.rim.setAttribute('d', paths.fill)
  paint.surfaceEnd.setAttribute('offset', `${String(paths.surfaceEnd * 100)}%`)

  paint.blend.style.left = `${String(geometry.left)}px`
  paint.blend.style.top = `${String(geometry.top)}px`
  paint.blend.style.width = `${String(geometry.width)}px`
  paint.blend.style.height = `${String(geometry.buttonBottom)}px`
  paint.blend.style.clipPath = `path("${paths.fill}")`
  paint.blend.toggleAttribute('data-liquid-disabled', isDisabled)
}

function liquidPaintOf(frame: HTMLElement): LiquidPaint | null {
  const shape = frame.querySelector<SVGSVGElement>('[data-liquid-shape]')
  const fill = frame.querySelector<SVGPathElement>('path.liquid-fill')
  const rim = frame.querySelector<SVGPathElement>('path.liquid-rim')
  const surfaceEnd = frame.querySelectorAll<SVGStopElement>('linearGradient stop')[1]
  const blend = frame.querySelector<HTMLElement>('div.absolute.overflow-hidden')
  if (shape === null || fill === null || rim === null || surfaceEnd === undefined || blend === null) {
    return null
  }
  return { frame, shape, fill, rim, surfaceEnd, blend }
}

const paints = new Map<HTMLElement, LiquidPaint>()

const watch = (frame: HTMLElement): void => {
  if (paints.has(frame)) return
  const paint = liquidPaintOf(frame)
  const container = frame.parentElement
  if (paint === null || container === null) return
  paints.set(frame, paint)
  new ResizeObserver(() => {
    paintLiquid(paint)
  }).observe(container)
  paintLiquid(paint)
}

const redraw = (root: ParentNode): void => {
  for (const frame of root.querySelectorAll<HTMLElement>(FRAME)) {
    const paint = paints.get(frame)
    if (paint === undefined) watch(frame)
    else paintLiquid(paint)
  }
}

const scan = (root: ParentNode): void => {
  if (root instanceof HTMLElement && root.matches(FRAME)) watch(root)
  for (const frame of root.querySelectorAll<HTMLElement>(FRAME)) watch(frame)
}

const redrawAll = (): void => {
  for (const paint of paints.values()) paintLiquid(paint)
}

scan(document)

new MutationObserver((records) => {
  for (const record of records) {
    if (record.type === 'attributes') {
      if (record.target instanceof HTMLElement) redraw(record.target)
      continue
    }
    for (const node of record.addedNodes) {
      if (node instanceof HTMLElement) scan(node)
    }
  }
}).observe(document.body, {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ['hidden'],
})

window.addEventListener('resize', redrawAll)
document.fonts?.ready.then(redrawAll).catch(() => {})
