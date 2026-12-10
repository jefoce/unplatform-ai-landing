/**
 * Hides each ring target and checks that the pixels behind it change.
 * A target that paints nothing, or sits under a later layer, changes too few
 * pixels and would leave the ring drawn around an invisible part.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'
import { wait, withPage } from '../lib/cdp.ts'

interface TargetStep {
  topic: string
  slug: string
  step: number
  target: string
}

const PREVIEW = process.env.PREVIEW_URL ?? 'http://127.0.0.1:4321'
const CDP = process.env.CDP_URL ?? 'http://127.0.0.1:9222'
const WIDTH = 1440
const HEIGHT = 900
// Antialiasing and image compression move single channels a little.
const MIN_DELTA = 2
const MIN_PERCENT = 20

function findElementEnd(html: string, start: number): number {
  const tags = /<div\b[^>]*>|<\/div>/g
  tags.lastIndex = start
  let depth = 0
  let match = tags.exec(html)
  while (match !== null) {
    if (match[0].startsWith('</')) depth -= 1
    else if (!match[0].endsWith('/>')) depth += 1
    if (depth === 0) return match.index + match[0].length
    match = tags.exec(html)
  }
  return -1
}

function findBlocks(html: string, marker: string): string[] {
  const blocks: string[] = []
  let cursor = 0
  while (cursor < html.length) {
    const at = html.indexOf(marker, cursor)
    if (at === -1) break
    const start = html.lastIndexOf('<div', at)
    if (start === -1) {
      cursor = at + marker.length
      continue
    }
    const end = findElementEnd(html, start)
    if (end === -1) break
    blocks.push(html.slice(start, end))
    cursor = end
  }
  return blocks
}

function readHtmlFiles(dir: string): string[] {
  const files: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) files.push(...readHtmlFiles(path))
    else if (entry.name.endsWith('.html')) files.push(path)
  }
  return files
}

function readTargets(): TargetStep[] {
  const steps: TargetStep[] = []
  for (const file of readHtmlFiles('dist')) {
    for (const block of findBlocks(readFileSync(file, 'utf8'), 'class="flow-panel"')) {
      const topic = /data-topic="([^"]+)"/.exec(block)?.[1]
      const slug = /data-flow="([^"]+)"/.exec(block)?.[1]
      const step = Number(/data-step="(\d+)"/.exec(block)?.[1])
      if (topic === undefined || slug === undefined || !Number.isInteger(step)) continue
      findBlocks(block, 'class="tour-slide"').forEach((slide) => {
        const target = /data-focus-target="([^"]*)"/.exec(slide)?.[1] ?? ''
        if (target !== '') steps.push({ topic, slug, step, target })
      })
    }
  }
  return steps
}

interface Box {
  left: number
  top: number
  width: number
  height: number
  target: string
}

const MEASURE = `(() => {
  const slide = document.querySelector('.flow-panel:not([hidden]) [data-slide]:not([hidden])')
  if (!slide) return null
  const target = slide.querySelector('[data-focus-target]')
  if (!target) return null
  target.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' })
  const rect = target.getBoundingClientRect()
  return {
    left: Math.max(0, Math.floor(rect.left + scrollX)),
    top: Math.max(0, Math.floor(rect.top + scrollY)),
    width: Math.max(0, Math.ceil(rect.width)),
    height: Math.max(0, Math.ceil(rect.height)),
    target: target.getAttribute('data-focus-target') || '',
  }
})()`

const SET_HIDDEN = (hidden: boolean): string => `(() => {
  const slide = document.querySelector('.flow-panel:not([hidden]) [data-slide]:not([hidden])')
  const target = slide && slide.querySelector('[data-focus-target]')
  if (!target) return false
  target.style.visibility = '${hidden ? 'hidden' : ''}'
  return true
})()`

/*
 * Waits for the tour to show the requested step and for every camera animation
 * on its zoom layer to finish, so the ring is captured at rest.
 */
const SETTLE = (step: number): string => `(async () => {
  const counter = document.querySelector('[data-count]')
  const want = '${step + 1}'
  const deadline = performance.now() + 2000
  while (counter && (counter.textContent || '').trim().split(' ')[0] !== want && performance.now() < deadline) {
    await new Promise((resolve) => requestAnimationFrame(resolve))
  }
  const slide = document.querySelector('.flow-panel:not([hidden]) [data-slide]:not([hidden])')
  const layer = slide && slide.querySelector('[data-zoom]')
  if (layer) await Promise.all(layer.getAnimations().map((animation) => animation.finished))
})()`

async function pixels(png: Buffer): Promise<{ data: Buffer; width: number; height: number }> {
  const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  return { data, width: info.width, height: info.height }
}

async function differingPercent(before: Buffer, after: Buffer): Promise<number> {
  const first = await pixels(before)
  const second = await pixels(after)
  if (first.width !== second.width || first.height !== second.height) {
    throw new Error(`screenshots differ in size: ${first.width}x${first.height} and ${second.width}x${second.height}`)
  }
  const total = first.width * first.height
  if (total === 0) return 0
  let differing = 0
  for (let index = 0; index < total; index += 1) {
    const offset = index * 3
    const delta = Math.max(
      Math.abs(first.data[offset] - second.data[offset]),
      Math.abs(first.data[offset + 1] - second.data[offset + 1]),
      Math.abs(first.data[offset + 2] - second.data[offset + 2]),
    )
    if (delta >= MIN_DELTA) differing += 1
  }
  return (differing / total) * 100
}

async function main(): Promise<void> {
  const steps = readTargets()
  if (steps.length === 0) {
    console.log('ring visibility check: no steps with a target found')
    process.exitCode = 1
    return
  }
  const byFlow = new Map<string, TargetStep[]>()
  for (const step of steps) {
    const key = `${step.topic}/${step.slug}`
    const list = byFlow.get(key) ?? []
    list.push(step)
    byFlow.set(key, list)
  }
  for (const list of byFlow.values()) list.sort((a, b) => a.step - b.step)
  const failed: string[] = []
  let measured = 0
  await withPage(CDP, async (page) => {
    for (const [key, list] of byFlow) {
      const [topic, slug] = key.split('/')
      const first = list[0]
      await page.goto(`${PREVIEW}/#${topic}/${slug}/${first.step}`, WIDTH, HEIGHT)
      await wait(700)
      for (const step of list) {
        if (step.target === '') continue // No focus target means no ring to measure.
        await page.evaluate(`location.hash = '#${topic}/${slug}/${step.step}'`)
        await page.evaluate(SETTLE(step.step - 1))
        const box = await page.evaluate<Box | null>(MEASURE)
        if (box === null) {
          failed.push(`${key} step ${step.step}: no ring target found`)
          continue
        }
        if (box.width < 2 || box.height < 2) {
          failed.push(`${key} step ${step.step}: ${step.target} has no visible box`)
          continue
        }
        const clip = { x: box.left, y: box.top, width: box.width, height: box.height, scale: 1 }
        const before = await page.send<{ data: string }>('Page.captureScreenshot', {
          format: 'png',
          fromSurface: true,
          captureBeyondViewport: true,
          clip,
        })
        await page.evaluate(SET_HIDDEN(true))
        await wait(60)
        const after = await page.send<{ data: string }>('Page.captureScreenshot', {
          format: 'png',
          fromSurface: true,
          captureBeyondViewport: true,
          clip,
        })
        await page.evaluate(SET_HIDDEN(false))
        const percent = await differingPercent(Buffer.from(before.data, 'base64'), Buffer.from(after.data, 'base64'))
        measured += 1
        if (percent < MIN_PERCENT) {
          failed.push(`${key} step ${step.step}: ${step.target} changes ${percent.toFixed(2)} percent when hidden`)
        }
      }
    }
  })
  console.log(`ring visibility check: ${measured} steps measured, ${failed.length} below ${MIN_PERCENT} percent`)
  for (const failure of failed) console.log(`fail: ${failure}`)
  if (failed.length > 0) process.exitCode = 1
}

await main()
