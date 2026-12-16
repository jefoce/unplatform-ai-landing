/*
 * Reports every opaque box in a flow step that has no text, no image and no
 * class from the vendored app markup. Runs against a preview with Chrome on
 * the CDP endpoint (default 127.0.0.1:9222).
 */

import { assertFreshPreview, readFlows, reduceMotion, showStep, withPage } from '../lib/cdp.ts'

interface Artifact {
  width: number
  path: string
  selector: string
  box: string
  background: string
  className: string
}

interface ImageOverflow {
  src: string
  box: string
  over: string
}

const PREVIEW = process.env.PREVIEW_URL ?? 'http://127.0.0.1:4321'
const CDP = process.env.CDP_URL ?? 'http://127.0.0.1:9222'
const WIDTHS = [1440, 390] as const
const HEIGHT = 900
const MIN_SIZE = 24

/**
 * Classes that mark an app surface or a designed placeholder. A box that
 * carries one of these is not a hand-built artifact.
 */
const APP_CLASSES = [
  'glass',
  'glass-control',
  'liquid-blend',
  'rounded-panel',
  'rounded-popover',
  'tour-b',
  'tour-blocks',
] as const

const MEASURE = (appClasses: string[], minSize: number): Omit<Artifact, 'width' | 'path'>[] => {
  const slide = document.querySelector<HTMLElement>('.flow-panel:not([hidden]) [data-slide]:not([hidden])')
  if (!slide) return []
  const vendored = new Set(appClasses)
  const found: Omit<Artifact, 'width' | 'path'>[] = []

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

  for (const element of slide.querySelectorAll('*')) {
    const style = getComputedStyle(element)
    const channels = style.backgroundColor.match(/rgba?\(([^)]+)\)/)
    if (!channels) continue
    const alpha = Number.parseFloat(channels[1].split(',')[3] ?? '1')
    if (alpha < 0.99) continue
    const opacity = Number.parseFloat(style.opacity)
    if (opacity < 0.99) continue

    const rect = element.getBoundingClientRect()
    if (rect.width < minSize || rect.height < minSize) continue
    if ((element.textContent ?? '').trim() !== '') continue
    if (element.querySelector('img, svg, picture, video, canvas, [style*="mask-image"], [style*="background-image"]') !== null) continue
    if ([...element.classList].some((name) => vendored.has(name))) continue

    found.push({
      selector: selectorOf(element),
      box: `${Math.round(rect.width)}x${Math.round(rect.height)}`,
      background: style.backgroundColor,
      className: element.classList.value,
    })
  }
  return found
}

/**
 * Every image of a whole-window slide stays inside it at 390. A zoomed app
 * slide crops on purpose, so its images may cross the frame.
 */
const MEASURE_IMAGES = (): ImageOverflow[] => {
  const slide = document.querySelector<HTMLElement>('.flow-panel:not([hidden]) [data-slide]:not([hidden])')
  if (!slide) return []
  const layer = slide.querySelector<HTMLElement>('[data-zoom]')
  const scale = Number(layer?.style.transform.match(/scale\(([\d.]+)\)/)?.[1] ?? 1)
  if (scale > 1.01) return []
  const bounds = slide.getBoundingClientRect()
  const found: ImageOverflow[] = []
  for (const img of slide.querySelectorAll('img')) {
    const own = img.getBoundingClientRect()
    if (own.width === 0 || own.height === 0) continue
    // A scroll or clip ancestor hides the part of the image outside it.
    let rect = { left: own.left, top: own.top, right: own.right, bottom: own.bottom }
    let node = img.parentElement
    while (node && node !== slide) {
      const style = getComputedStyle(node)
      if (style.overflowX !== 'visible' || style.overflowY !== 'visible') {
        const clip = node.getBoundingClientRect()
        rect = {
          left: Math.max(rect.left, clip.left),
          top: Math.max(rect.top, clip.top),
          right: Math.min(rect.right, clip.right),
          bottom: Math.min(rect.bottom, clip.bottom),
        }
      }
      node = node.parentElement
    }
    if (rect.right <= rect.left || rect.bottom <= rect.top) continue
    const over: string[] = []
    if (rect.left < bounds.left - 2) over.push(`left ${Math.round(bounds.left - rect.left)}`)
    if (rect.top < bounds.top - 2) over.push(`top ${Math.round(bounds.top - rect.top)}`)
    if (rect.right > bounds.right + 2) over.push(`right ${Math.round(rect.right - bounds.right)}`)
    if (rect.bottom > bounds.bottom + 2) over.push(`bottom ${Math.round(rect.bottom - bounds.bottom)}`)
    if (over.length > 0) {
      found.push({
        src: img.getAttribute('src') ?? '',
        box: `${Math.round(rect.right - rect.left)}x${Math.round(rect.bottom - rect.top)}`,
        over: over.join(','),
      })
    }
  }
  return found
}

async function main(): Promise<void> {
  await assertFreshPreview(PREVIEW)
  const flows = await readFlows(PREVIEW)
  console.log(`flows: ${flows.length}, steps: ${flows.reduce((sum, flow) => sum + flow.steps, 0)}`)

  const artifacts: Artifact[] = []
  const overflows: (ImageOverflow & { path: string })[] = []
  await withPage(CDP, async (page) => {
    await reduceMotion(page)
    for (const width of WIDTHS) {
      await page.setViewport(width, HEIGHT)
      await page.goto(`${PREVIEW}/?w=${width}`, width, HEIGHT)
      for (const flow of flows) {
        for (let step = 1; step <= flow.steps; step++) {
          const path = `${flow.topic}/${flow.flow}/${step}`
          await showStep(page, flow.topic, flow.flow, step, flow.steps)
          const rows = await page.evaluate<Omit<Artifact, 'width' | 'path'>[]>(
            `(${MEASURE.toString()})(${JSON.stringify(APP_CLASSES)}, ${MIN_SIZE})`,
          )
          for (const row of rows) artifacts.push({ width, path, ...row })
          if (width === 390) {
            const images = await page.evaluate<ImageOverflow[]>(`(${MEASURE_IMAGES.toString()})()`)
            for (const image of images) overflows.push({ path, ...image })
          }
        }
      }
    }
  })

  console.log(`artifacts: ${artifacts.length}`)
  for (const artifact of artifacts) {
    console.log(
      `ARTIFACT ${artifact.width} ${artifact.path} ${artifact.box} bg=${artifact.background} class=${JSON.stringify(artifact.className)}`,
    )
    console.log(`  ${artifact.selector}`)
  }
  console.log(`image overflow at 390: ${overflows.length}`)
  for (const image of overflows) {
    console.log(`OVERFLOW 390 ${image.path} ${image.box} src=${image.src} over=${image.over}`)
  }
  if (artifacts.length > 0 || overflows.length > 0) process.exitCode = 1
}

export {}

await main()
