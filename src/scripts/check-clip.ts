/*
 * Reports every focus ring or accent highlight whose box extends past a
 * clipping ancestor by more than a pixel. Runs against a preview with Chrome
 * on the CDP endpoint (default 127.0.0.1:9222).
 */

import { assertFreshPreview, readFlows, reduceMotion, showStep, withPage } from '../lib/cdp.ts'
import { PHONE_ZOOM_MAX, ZOOM_MAX, ZOOM_MIN } from '../lib/motion-spec.ts'

interface Clip {
  width: number
  path: string
  selector: string
  box: string
  overflow: number
  clipSelector: string
}

interface Ring {
  width: number
  path: string
  min: number
  radius: number
  halfHeight: number
  halfWidth: number
  scale: number
  inside: boolean
  open: boolean
}

const PREVIEW = process.env.PREVIEW_URL ?? 'http://127.0.0.1:4321'
const CDP = process.env.CDP_URL ?? 'http://127.0.0.1:9222'
const WIDTHS = [1440, 390] as const
const HEIGHT = 900
const TOLERANCE = 1

/*
 * Distance from the ring's inner edge to the nearest text box of its target,
 * plus whether the ring's border box stays inside the visible slide.
 */
const MEASURE_RING = (): { min: number; radius: number; halfHeight: number; halfWidth: number; scale: number; inside: boolean; open: boolean } | null => {
  const slide = document.querySelector<HTMLElement>('.flow-panel:not([hidden]) [data-slide]:not([hidden])')
  const ring = document.querySelector<SVGSVGElement>('.flow-panel:not([hidden]) [data-ring]:not([hidden])')
  const shape = ring?.querySelector<SVGRectElement>('[data-ring-rect]')
  if (!slide || !ring || !shape) return null
  const targets = slide.querySelectorAll<HTMLElement>('[data-focus-target]')
  const target = targets[targets.length - 1]
  if (!target) return null

  const rect = shape.getBoundingClientRect()
  const style = getComputedStyle(shape)
  // The stroke is centred on the path, so the inner edge is half a stroke in.
  const inset = (Number.parseFloat(style.strokeWidth) || 0) / 2
  const inner = {
    left: rect.left + inset,
    top: rect.top + inset,
    right: rect.right - inset,
    bottom: rect.bottom - inset,
  }

  const view = ring.closest<HTMLElement>('.tour-window')!.getBoundingClientRect()
  const slideRect = slide.getBoundingClientRect()
  const targetRect = target.getBoundingClientRect()

  // A clamped side sits closer to the slide edge than the 8 px padding. The
  // design shrinks that gap, so the 6 px check applies to the open sides only.
  const pad = 8
  const clamped = {
    left: rect.left > targetRect.left - pad + 0.5,
    top: rect.top > targetRect.top - pad + 0.5,
    right: rect.right < targetRect.right + pad - 0.5,
    bottom: rect.bottom < targetRect.bottom + pad - 0.5,
  }

  let min = Number.POSITIVE_INFINITY
  const add = (box: { left: number; right: number; top: number; bottom: number }): void => {
    if (!clamped.left) min = Math.min(min, box.left - inner.left)
    if (!clamped.right) min = Math.min(min, inner.right - box.right)
    if (!clamped.top) min = Math.min(min, box.top - inner.top)
    if (!clamped.bottom) min = Math.min(min, inner.bottom - box.bottom)
  }

  const visibleBox = (element: HTMLElement, box: DOMRect): { left: number; right: number; top: number; bottom: number } => {
    const clipped = { left: box.left, right: box.right, top: box.top, bottom: box.bottom }
    let node = element.parentElement
    while (node && node !== slide) {
      const style = getComputedStyle(node)
      if (style.overflowX !== 'visible' || style.overflowY !== 'visible') {
        const clip = node.getBoundingClientRect()
        if (style.overflowX !== 'visible') {
          clipped.left = Math.max(clipped.left, clip.left)
          clipped.right = Math.min(clipped.right, clip.right)
        }
        if (style.overflowY !== 'visible') {
          clipped.top = Math.max(clipped.top, clip.top)
          clipped.bottom = Math.min(clipped.bottom, clip.bottom)
        }
      }
      node = node.parentElement
    }
    return clipped
  }

  // Text boxes are the boxes of elements with a direct text node, trimmed to
  // the overflow clips between the box and the slide.
  const texts = [target, ...target.querySelectorAll<HTMLElement>('*')].filter((element) =>
    [...element.childNodes].some(
      (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
    ),
  )
  let text = false
  for (const element of texts) {
    const box = visibleBox(element, element.getBoundingClientRect())
    if (box.right - box.left <= 0 || box.bottom - box.top <= 0) continue
    // Text clipped by the crop does not sit next to the ring.
    const shown =
      box.right > view.left &&
      box.left < view.right &&
      box.bottom > view.top &&
      box.top < view.bottom
    if (!shown) continue
    text = true
    add(box)
  }
  // A target with no visible text (an icon, an empty box) is measured by its box.
  if (!text) add(targetRect)

  const eps = 0.5
  const inside =
    rect.left >= slideRect.left - eps &&
    rect.top >= slideRect.top - eps &&
    rect.right <= slideRect.right + eps &&
    rect.bottom <= slideRect.bottom + eps

  const layer = slide.querySelector<HTMLElement>('[data-zoom]')
  const match = layer?.style.transform.match(/scale\(([\d.]+)\)/)
  const open = Number.isFinite(min)
  return {
    min: open ? Math.round(min * 10) / 10 : 0,
    radius: Number.parseFloat(shape.getAttribute('rx') ?? '0') || 0,
    halfHeight: (Number.parseFloat(shape.getAttribute('height') ?? '0') || 0) / 2,
    halfWidth: (Number.parseFloat(shape.getAttribute('width') ?? '0') || 0) / 2,
    scale: match ? Number(match[1]) : 1,
    inside,
    open,
  }
}

const MEASURE = (tolerance: number): Omit<Clip, 'width' | 'path'>[] => {
  const slide = document.querySelector<HTMLElement>('.flow-panel:not([hidden]) [data-slide]:not([hidden])')
  if (!slide) return []
  const found: Omit<Clip, 'width' | 'path'>[] = []

  const selectorOf = (element: Element): string => {
    const parts: string[] = []
    let node: Element | null = element
    while (node && node !== slide) {
      let part = node.tagName.toLowerCase()
      const parent = node.parentElement
      if (parent) {
        const siblings = [...parent.children].filter((child) => child.tagName === node?.tagName)
        if (siblings.length > 1) part += `:nth-of-type(${siblings.indexOf(node) + 1})`
      }
      const classes = node.classList.length > 0 ? `.${[...node.classList].slice(0, 2).join('.')}` : ''
      parts.unshift(part + classes)
      node = node.parentElement
    }
    return parts.join(' > ')
  }

  const candidates = new Set<Element>()
  for (const element of slide.querySelectorAll('[data-focus-target]')) candidates.add(element)
  for (const element of slide.querySelectorAll('[class*="ring-accent"]')) candidates.add(element)

  for (const element of candidates) {
    const classNames = element.classList.value
    if (classNames.includes('ring-inset')) continue

    const rect = element.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) continue
    const style = getComputedStyle(element)
    let spread = 0

    if (element.hasAttribute('data-focus-target') && style.outlineStyle !== 'none') {
      const width = Number.parseFloat(style.outlineWidth) || 0
      const offset = Number.parseFloat(style.outlineOffset) || 0
      spread = Math.max(0, width + offset)
    }

    const ring = classNames.match(/(?:^|\s)ring-(\d+)(?:\s|$)/)
    if (ring && !style.boxShadow.includes('inset')) spread = Math.max(spread, Number(ring[1]))

    const painted = {
      left: rect.left - spread,
      top: rect.top - spread,
      right: rect.right + spread,
      bottom: rect.bottom + spread,
    }

    let node = element.parentElement
    while (node && node !== slide) {
      const clipStyle = getComputedStyle(node)
      const clips = clipStyle.overflowX !== 'visible' || clipStyle.overflowY !== 'visible'
      if (clips) {
        const borderLeft = Number.parseFloat(clipStyle.borderLeftWidth) || 0
        const borderTop = Number.parseFloat(clipStyle.borderTopWidth) || 0
        const borderRight = Number.parseFloat(clipStyle.borderRightWidth) || 0
        const borderBottom = Number.parseFloat(clipStyle.borderBottomWidth) || 0
        const box = node.getBoundingClientRect()
        const clip = {
          left: box.left + borderLeft,
          top: box.top + borderTop,
          right: box.right - borderRight,
          bottom: box.bottom - borderBottom,
        }
        const overflow = Math.max(
          clip.left - painted.left,
          painted.right - clip.right,
          clip.top - painted.top,
          painted.bottom - clip.bottom,
        )
        if (overflow > tolerance) {
          found.push({
            selector: selectorOf(element),
            box: `${Math.round(rect.width)}x${Math.round(rect.height)}`,
            overflow: Math.round(overflow),
            clipSelector: selectorOf(node),
          })
        }
      }
      node = node.parentElement
    }
  }
  return found
}

/*
 * A step without a focus target has no ring, no camera frame and no clip to
 * measure, so it is skipped before either probe runs.
 */
const HAS_TARGET = `(() => {
  const slide = document.querySelector('.flow-panel:not([hidden]) [data-slide]:not([hidden])')
  const targets = slide ? [...slide.querySelectorAll('[data-focus-target]')] : []
  const target = targets[targets.length - 1]
  const rect = target?.getBoundingClientRect()
  return Boolean(rect && rect.width > 0 && rect.height > 0)
})()`

async function main(): Promise<void> {
  await assertFreshPreview(PREVIEW)
  const flows = await readFlows(PREVIEW)
  console.log(`flows: ${flows.length}, steps: ${flows.reduce((sum, flow) => sum + flow.steps, 0)}`)

  const clips: Clip[] = []
  const rings: Ring[] = []
  await withPage(CDP, async (page) => {
    // Reduced motion shows the framed (zoomed) state at once, so every step is
    // measured at its final framing.
    await reduceMotion(page)
    for (const width of WIDTHS) {
      await page.setViewport(width, HEIGHT)
      await page.goto(`${PREVIEW}/?w=${width}`, width, HEIGHT)
      for (const flow of flows) {
        for (let step = 1; step <= flow.steps; step++) {
          const path = `${flow.topic}/${flow.flow}/${step}`
          await showStep(page, flow.topic, flow.flow, step, flow.steps)
          const hasTarget = await page.evaluate<boolean>(HAS_TARGET)
          if (!hasTarget) continue
          const rows = await page.evaluate<Omit<Clip, 'width' | 'path'>[]>(
            `(${MEASURE.toString()})(${TOLERANCE})`,
          )
          for (const row of rows) clips.push({ width, path, ...row })
          const ring = await page.evaluate<Omit<Ring, 'width' | 'path'> | null>(
            `(${MEASURE_RING.toString()})()`,
          )
          if (ring) rings.push({ width, path, ...ring })
        }
      }
    }
  })

  console.log(`clipped: ${clips.length}`)
  for (const clip of clips) {
    console.log(
      `CLIP ${clip.width} ${clip.path} ${clip.box} overflow=${clip.overflow}px`,
    )
    console.log(`  ${clip.selector}`)
    console.log(`  by ${clip.clipSelector}`)
  }

  console.log(`rings: ${rings.length}`)
  console.log('RING width path min radius halfH halfW scale inside')
  for (const ring of rings) {
    const shown = ring.open ? `${ring.min.toFixed(1)}px` : 'n/a (all sides clamped)'
    console.log(
      `RING ${ring.width} ${ring.path} min=${shown} r=${ring.radius}px halfH=${ring.halfHeight}px halfW=${ring.halfWidth}px scale=${ring.scale.toFixed(2)} inside=${ring.inside}`,
    )
  }

  // The settled camera is clamped to the shared zoom range, so a ring scale
  // outside it means the framing logic drifted. A radius over half the ring
  // height draws an ellipse, and an edge outside the frame means it is clipped.
  const zoomEps = 0.01
  const radiusEps = 0.5
  const failures = rings.filter(
    (ring) =>
      !ring.inside ||
      ring.radius > ring.halfHeight + radiusEps ||
      ring.radius > ring.halfWidth + radiusEps ||
      (ring.open && ring.min < 6) ||
      ring.scale < ZOOM_MIN - zoomEps ||
      ring.scale > (ring.width <= 767 && !ring.path.startsWith('local/') ? PHONE_ZOOM_MAX : ZOOM_MAX) + zoomEps,
  )
  const smallest = rings.reduce<Ring | null>(
    (best, ring) => (ring.open && (!best || ring.min < best.min) ? ring : best),
    null,
  )
  if (smallest) {
    console.log(
      `smallest: ${smallest.min.toFixed(1)}px at ${smallest.width} ${smallest.path}`,
    )
  }
  console.log(`ring failures: ${failures.length}`)
  for (const failure of failures) {
    const shown = failure.open ? `${failure.min.toFixed(1)}px` : 'n/a'
    console.log(
      `FAIL ${failure.width} ${failure.path} min=${shown} r=${failure.radius}px halfH=${failure.halfHeight}px halfW=${failure.halfWidth}px scale=${failure.scale.toFixed(2)} inside=${failure.inside}`,
    )
  }
  if (clips.length > 0 || failures.length > 0) process.exitCode = 1
}

export {}

await main()
