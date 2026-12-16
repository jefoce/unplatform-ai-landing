/*
 * Measures every [data-text] box of every flow step at 1440 and 390 against a
 * running preview server. Intersecting pairs are printed with their areas,
 * split into real collisions and popover layering.
 *
 * Requires Chrome on the CDP endpoint (default 127.0.0.1:9222).
 */

import { assertFreshPreview, readFlows, reduceMotion, showStep, withPage } from '../lib/cdp.ts'

interface Box {
  x: number
  y: number
  w: number
  h: number
}

interface TextItem {
  index: number
  ancestors: number[]
  name: string
  z: number
  box: Box
}

interface Pair {
  width: number
  path: string
  a: string
  b: string
  area: number
  layer: boolean
}

const PREVIEW = process.env.PREVIEW_URL ?? 'http://127.0.0.1:4321'
const CDP = process.env.CDP_URL ?? 'http://127.0.0.1:9222'
const WIDTHS = [1440, 390] as const
const HEIGHT = 900

const MEASURE = (): TextItem[] => {
  const panel = document.querySelector<HTMLElement>('.flow-panel:not([hidden])')
  const slide = panel?.querySelector<HTMLElement>('[data-slide]:not([hidden])')
  if (!slide) return []
  const marked = [...slide.querySelectorAll<HTMLElement>('[data-text]')]
  const layer = (element: Element): number => {
    let best = 0
    let current: Element | null = element
    while (current) {
      const value = Number.parseInt(getComputedStyle(current).zIndex, 10)
      if (!Number.isNaN(value)) best = Math.max(best, value)
      current = current.parentElement
    }
    return best
  }
  return marked.map((element, index) => {
    const rect = element.getBoundingClientRect()
    const value = (element.textContent ?? '').replace(/\s+/g, ' ').trim()
    return {
      index,
      ancestors: marked.flatMap((other, otherIndex) => (other !== element && other.contains(element) ? [otherIndex] : [])),
      name: value.slice(0, 40),
      z: layer(element),
      box: { x: rect.x, y: rect.y, w: rect.width, h: rect.height },
    }
  })
}

function overlap(a: Box, b: Box): { area: number; x: number; y: number } {
  const x = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)
  const y = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)
  return { area: x > 1 && y > 1 ? x * y : 0, x, y }
}

function contains(outer: Box, inner: Box): boolean {
  return inner.x >= outer.x && inner.y >= outer.y && inner.x + inner.w <= outer.x + outer.w && inner.y + inner.h <= outer.y + outer.h
}

/**
 * A pair is popover layering when the boxes sit on different z levels, or when
 * one is a popover panel that fully covers or is cut by the other.
 */
function isLayer(first: TextItem, second: TextItem): boolean {
  const { x, y } = overlap(first.box, second.box)
  if (first.z !== second.z) return true
  if (contains(first.box, second.box) || contains(second.box, first.box)) {
    if (Math.min(first.box.w, second.box.w) === x || Math.min(first.box.h, second.box.h) === y) return true
  }
  return false
}

function measurePairs(width: number, path: string, items: TextItem[], pairs: Pair[]): void {
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      if (items[i].ancestors.includes(j) || items[j].ancestors.includes(i)) continue
      const { area } = overlap(items[i].box, items[j].box)
      if (area === 0) continue
      pairs.push({ width, path, a: items[i].name, b: items[j].name, area: Math.round(area), layer: isLayer(items[i], items[j]) })
    }
  }
}

async function main(): Promise<void> {
  await assertFreshPreview(PREVIEW)
  const flows = await readFlows(PREVIEW)
  console.log(`flows: ${flows.length}, steps: ${flows.reduce((sum, flow) => sum + flow.steps, 0)}`)

  const pairs: Pair[] = []
  const empty: string[] = []

  await withPage(CDP, async (page) => {
    await reduceMotion(page)
    for (const width of WIDTHS) {
      await page.setViewport(width, HEIGHT)
      await page.goto(`${PREVIEW}/?w=${width}`, width, HEIGHT)
      for (const flow of flows) {
        for (let step = 1; step <= flow.steps; step++) {
          const path = `${flow.topic}/${flow.flow}/${step}`
          await showStep(page, flow.topic, flow.flow, step, flow.steps)
          const items = await page.evaluate<TextItem[]>(`(${MEASURE.toString()})()`)
          if (items.length === 0) {
            empty.push(`${width} ${path}`)
            continue
          }
          measurePairs(width, path, items, pairs)
        }
      }
    }
  })

  for (const width of WIDTHS) {
    const real = pairs.filter((pair) => pair.width === width && !pair.layer).sort((a, b) => b.area - a.area)
    const layers = pairs.filter((pair) => pair.width === width && pair.layer).sort((a, b) => b.area - a.area)
    console.log(`real collisions ${width}: ${real.length}`)
    for (const pair of real) console.log(`REAL ${width} ${pair.path} ${pair.area}px2 ${JSON.stringify(pair.a)} <> ${JSON.stringify(pair.b)}`)
    console.log(`popover layering ${width}: ${layers.length}`)
    for (const pair of layers) console.log(`LAYER ${width} ${pair.path} ${pair.area}px2 ${JSON.stringify(pair.a)} <> ${JSON.stringify(pair.b)}`)
  }

  console.log(`steps without [data-text]: ${empty.length}`)
  for (const entry of empty) console.log(`EMPTY ${entry}`)

  if (pairs.some((pair) => !pair.layer)) process.exitCode = 1
}

export {}

await main()
