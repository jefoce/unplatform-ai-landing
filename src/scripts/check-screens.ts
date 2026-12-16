/*
 * Checks the screen contract between neighbouring tour steps.
 * 1. Steps on one screen keep one crop.
 * 2. An app step keeps the base of the step before it unless it lists a baseChange.
 * 3. Every ring target resolves as itself at the centre and four inset corners.
 * 4. The ring target of an overlay step resolves inside the overlay.
 * Prints the transition table so a cut is easy to spot.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { assertFreshPreview, readFlows, reduceMotion, showStep, withPage } from '../lib/cdp.ts'

// Lets Node load the snapshot TS modules with their extensionless imports.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('.') && context.parentURL?.endsWith('.ts')) {
      const base = resolve(dirname(fileURLToPath(context.parentURL)), specifier)
      for (const candidate of [`${base}.ts`, join(base, 'index.ts')]) {
        if (existsSync(candidate)) {
          return nextResolve(pathToFileURL(candidate).href, context)
        }
      }
    }
    return nextResolve(specifier, context)
  },
})

const { brandOf } = await import('../app-snapshot/core/brands.ts')

interface Slide {
  html: string
  screen: string
  label: string
  kind: string
  app: boolean
  baseChange: string
  crop: string
  target: string
  base: string | null
  overlay: boolean
}

interface FlowPanel {
  topic: string
  slug: string
  steps: Map<number, Slide[]>
}

function findElementEnd(html: string, start: number, tag = 'div'): number {
  const tags = new RegExp(`<${tag}\\b[^>]*>|<\\/${tag}>`, 'g')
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

function findBlocks(html: string, marker: string, tag = 'div'): string[] {
  const blocks: string[] = []
  let cursor = 0
  while (cursor < html.length) {
    const at = html.indexOf(marker, cursor)
    if (at === -1) break
    const start = html.lastIndexOf(`<${tag}`, at)
    if (start === -1) {
      cursor = at + marker.length
      continue
    }
    const end = findElementEnd(html, start, tag)
    if (end === -1) break
    blocks.push(html.slice(start, end))
    cursor = end
  }
  return blocks
}

function textOf(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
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

function baseBlock(slide: string): string | null {
  const at = slide.search(/\sdata-base(?:\s|>)/)
  if (at === -1) return null
  const start = slide.lastIndexOf('<div', at)
  if (start === -1) return null
  const end = findElementEnd(slide, start)
  if (end === -1) return null
  return slide.slice(start, end)
}

function normaliseBase(html: string): string {
  return html
    .replace(/\sdata-focus-id="[^"]*"/g, '')
    .replace(/\sdata-focus-target="[^"]*"/g, '')
    .replace(/\sdata-focus="[^"]*"/g, '')
    .replace(/\sdata-dim(?:="[^"]*")?/g, '')
    .replace(/\sdata-base-change="[^"]*"/g, '')
    .replace(/\sstyle="[^"]*"/g, '')
    .replace(/\shidden(?:="[^"]*")?/g, '')
    .replace(/\saria-current="[^"]*"/g, '')
    .replace(/\s+/g, ' ')
    .replace(/>\s+</g, '><')
    .trim()
}

function readSlide(html: string): Slide {
  const screen = /data-screen="([^"]+)"/.exec(html)?.[1] ?? ''
  const label = /data-label="([^"]*)"/.exec(html)?.[1] ?? ''
  const kind = /data-kind="([^"]*)"/.exec(html)?.[1] ?? 'video'
  const app = /data-app="true"/.test(html)
  const baseChange = /data-base-change="([^"]*)"/.exec(html)?.[1] ?? ''
  const crop = ['x', 'y', 'w', 'h']
    .map((key) => new RegExp(`data-crop-${key}="([^"]*)"`).exec(html)?.[1] ?? '')
    .join(',')
  const target = /data-focus-target="([^"]*)"/.exec(html)?.[1] ?? ''
  const block = baseBlock(html)
  return {
    html,
    screen,
    label,
    kind,
    app,
    baseChange,
    crop,
    target,
    base: block === null ? null : normaliseBase(block),
    overlay: /\sdata-overlay(?:\s|>)/.test(html),
  }
}

const fullPanelCount = 160
let steps = 0
let detailsTitles = 0
let detailsTitleIssues = 0
let brandTitles = 0
let brandIssues = 0
const failures: string[] = []
const rows: string[] = []
const ringSteps: { topic: string; slug: string; step: number; target: string }[] = []

const PREVIEW = process.env.PREVIEW_URL ?? 'http://127.0.0.1:4321'
const CDP = process.env.CDP_URL ?? 'http://127.0.0.1:9222'
const WIDTH = 1440
const HEIGHT = 900
function checkBrand(
  context: string,
  title: string,
  block: string,
  options: { isTool?: boolean; isEndpoint?: boolean } = {},
): void {
  if (options.isTool || options.isEndpoint) {
    if (/data-brand=/.test(block)) {
      brandIssues += 1
      failures.push(`${context}: ${options.isTool ? 'tool' : 'endpoint'} "${title}" has a brand icon`)
    }
    return
  }

  const brand = brandOf({ title })

  if (brand === null) return

  brandTitles += 1

  if (!block.includes(`data-brand="${brand.key}"`)) {
    brandIssues += 1
    failures.push(`${context}: model "${title}" has no data-brand="${brand.key}"`)
  }
}

function checkSlideBrands(context: string, html: string): void {
  for (const header of findBlocks(html, 'data-details-header')) {
    const titleBlock = findBlocks(header, 'data-model-title', 'span')[0]
    if (titleBlock === undefined) continue
    checkBrand(`${context} details header`, textOf(titleBlock), header, {
      isEndpoint: /data-model-endpoint=/.test(header) || /data-endpoint-badge/.test(header),
    })
  }

  for (const chip of findBlocks(html, 'data-model-chip', 'button')) {
    const titleBlock = findBlocks(chip, 'data-model-label', 'span')[0]
    const title = titleBlock === undefined ? '' : textOf(titleBlock)
    checkBrand(`${context} model card`, title, chip, {
      isTool: /data-model-tool=/.test(chip),
      isEndpoint: /data-model-endpoint=/.test(chip) || /data-endpoint-badge/.test(chip),
    })
  }

  for (const row of findBlocks(html, 'data-demo-model=', 'button')) {
    const titleBlock = findBlocks(row, 'data-model-label', 'span')[0]
    if (titleBlock === undefined) {
      brandIssues += 1
      failures.push(`${context}: a model picker row has no data-model-label`)
      continue
    }
    checkBrand(`${context} picker row`, textOf(titleBlock), row, {
      isEndpoint: /data-endpoint-badge/.test(row),
    })
  }

  for (const row of findBlocks(html, 'data-tool-picker-row', 'button')) {
    if (/data-brand=/.test(row)) {
      brandIssues += 1
      failures.push(`${context}: a tool picker row has a brand icon`)
    }
  }
}

const IMAGE_PRESET_FILE =
  'src/app-snapshot/core/presets/image/gemini/gemini-nano-banana-2.1.ts'
const IMAGE_PRESET_TITLE =
  /title:\s*'([^']+)'/.exec(readFileSync(IMAGE_PRESET_FILE, 'utf8'))?.[1] ?? ''

interface RingHit {
  target: string
  overlay: boolean
  inside: boolean | null
  hits: { name: string; resolved: string; hit: boolean }[]
}

const PROBE = `(() => {
  const slide = document.querySelector('.flow-panel:not([hidden]) [data-slide]:not([hidden])')
  if (!slide) return null
  const overlay = slide.querySelector('[data-overlay]')
  const target = (overlay && overlay.querySelector('[data-focus-target]')) || slide.querySelector('[data-focus-target]')
  if (!target) return null
  target.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' })
  const style = document.createElement('style')
  style.textContent = '.tour-window .tour-zoom-content, .tour-window .tour-zoom-content * { pointer-events: auto !important }'
  document.head.appendChild(style)
  const format = (node) => {
    if (!node) return 'null'
    const classes = typeof node.className === 'string' && node.className !== '' ? '.' + node.className.trim().split(/\\s+/).join('.') : ''
    return node.tagName.toLowerCase() + classes
  }
  const rect = target.getBoundingClientRect()
  const points = [
    ['centre', 0.5, 0.5],
    ['top-left', 0.25, 0.25],
    ['top-right', 0.75, 0.25],
    ['bottom-left', 0.25, 0.75],
    ['bottom-right', 0.75, 0.75],
  ]
  const hits = points.map(([name, fx, fy]) => {
    const node = document.elementFromPoint(rect.left + rect.width * fx, rect.top + rect.height * fy)
    return { name: name, resolved: format(node), hit: node === target || target.contains(node) }
  })
  const centreNode = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)
  style.remove()
  return {
    target: target.getAttribute('data-focus-target') || '',
    overlay: overlay !== null,
    inside: overlay ? overlay.contains(centreNode) : null,
    hits: hits,
  }
})()`

/**
 * Loads every flow with a ring target and asserts the target wins the hit test
 * at the centre and at four points a quarter in from each corner.
 */
async function checkRingTargets(): Promise<void> {
  await assertFreshPreview(PREVIEW)
  if (ringSteps.length === 0) return
  const byFlow = new Map<string, typeof ringSteps>()
  for (const step of ringSteps) {
    const key = `${step.topic}/${step.slug}`
    const list = byFlow.get(key) ?? []
    list.push(step)
    byFlow.set(key, list)
  }
  const table: string[] = []
  const failed: string[] = []
  const totals = new Map(
    (await readFlows(PREVIEW)).map((flow) => [`${flow.topic}/${flow.flow}`, flow.steps]),
  )
  await withPage(CDP, async (page) => {
    await reduceMotion(page)
    await page.goto(`${PREVIEW}/`, WIDTH, HEIGHT)
    for (const [key, list] of byFlow) {
      const [topic, slug] = key.split('/')
      const total = totals.get(key) ?? Math.max(...list.map((step) => step.step))
      for (const step of list) {
        if (step.target === '') continue // No focus target means no ring to probe.
        await showStep(page, topic, slug, step.step, total)
        const hit = await page.evaluate<RingHit | null>(PROBE)
        if (hit === null) {
          failed.push(`${key} step ${step.step}: no ring target found`)
          table.push(`| ${key} | ${step.step} | ${step.target || '-'} | no target | - |`)
          continue
        }
        const missed = hit.hits.filter((one) => !one.hit)
        const inside = hit.inside !== false
        table.push(
          `| ${key} | ${step.step} | ${hit.target || step.target || '-'} | ${missed.length === 0 ? 'all five' : missed.map((one) => `${one.name} -> ${one.resolved}`).join(', ')} | ${inside ? 'yes' : 'no'} |`,
        )
        for (const one of missed) {
          failed.push(`${key} step ${step.step}: ${hit.target || 'no target'} misses at ${one.name} (${one.resolved})`)
        }
        if (!inside) {
          failed.push(`${key} step ${step.step}: ${hit.target || 'no target'} resolves outside the overlay`)
        }
      }
    }
  })
  console.log(`ring target check: ${ringSteps.length} steps with a target`)
  console.log('| flow | step | ring target | missed points | inside overlay |')
  for (const row of table) console.log(row)
  for (const failure of failed) console.log(`fail: ${failure}`)
  if (failed.length > 0) process.exitCode = 1
}

const flows = new Map<string, FlowPanel>()

for (const file of readHtmlFiles('dist')) {
  for (const block of findBlocks(readFileSync(file, 'utf8'), 'class="flow-panel"')) {
    const topic = /data-topic="([^"]+)"/.exec(block)?.[1]
    const slug = /data-flow="([^"]+)"/.exec(block)?.[1]
    const step = Number(/data-step="(\d+)"/.exec(block)?.[1])
    if (topic === undefined || slug === undefined || !Number.isInteger(step)) continue
    const slides = findBlocks(block, 'class="tour-slide"').map(readSlide)
    if (slides.length === 0) continue
    const key = `${topic}/${slug}`
    const flow = flows.get(key) ?? { topic, slug, steps: new Map<number, Slide[]>() }
    flow.steps.set(step, [...(flow.steps.get(step) ?? []), ...slides])
    flows.set(key, flow)
  }
}

for (const flow of flows.values()) {
  const { topic, slug } = flow
  const ordered: { slide: Slide; step: number }[] = []
  for (const step of [...flow.steps.keys()].sort((a, b) => a - b)) {
    for (const slide of flow.steps.get(step) ?? []) ordered.push({ slide, step })
  }
  // Each step file carries its own base, so there is no run to borrow one from.
  ordered.forEach(({ slide, step }, at) => {
    steps += 1
    const titleBlock = findBlocks(
      slide.html,
      'class="inline-flex min-w-0 items-center gap-1.5 truncate text-xs font-semibold text-fg"',
      'span',
    )[0]
    const title = titleBlock === undefined ? undefined : textOf(titleBlock)
    const hasPlay =
      /aria-label="Play video"/.test(slide.html) ||
      /class="[^"]*bg-vignette-soft[^"]*"/.test(slide.html)
    if (title !== undefined && IMAGE_PRESET_TITLE !== '') {
      if (title === IMAGE_PRESET_TITLE && (hasPlay || slide.kind === 'video')) {
        failures.push(
          `${topic}/${slug} step ${step}: a play button requires a video preset title, found ${title}`,
        )
      }
      if (!hasPlay && slide.kind === 'image' && title !== IMAGE_PRESET_TITLE) {
        failures.push(
          `${topic}/${slug} step ${step}: an image record needs the image preset title, found ${title}`,
        )
      }
    }
    if (/data-details-panel/.test(slide.html)) {
      const titles = slide.html.match(/data-model-title/g)?.length ?? 0
      detailsTitles += titles
      const headers = findBlocks(slide.html, 'data-details-header')
      let inHeader = 0
      for (const header of headers) {
        const count = header.match(/data-model-title/g)?.length ?? 0
        inHeader += count
        if (count > 0 && !/data-price-chip/.test(header)) {
          detailsTitleIssues += count
          failures.push(`${topic}/${slug} step ${step}: the DetailsPanel title has no price chip sibling`)
        }
      }
      const outside = titles - inHeader
      if (outside > 0) {
        detailsTitleIssues += outside
        failures.push(`${topic}/${slug} step ${step}: ${outside} preset title(s) outside the DetailsPanel header row`)
      }
    }
    checkSlideBrands(`${topic}/${slug} step ${step}`, slide.html)
    if (slide.target !== '') {
      ringSteps.push({ topic, slug, step, target: slide.target })
    }
    if (at === 0) return
    const before = ordered[at - 1].slide
    const sameScreen = slide.screen === before.screen
    const cropChange = slide.crop !== before.crop
    const baseChange = slide.base !== before.base
    const zooms = (one: Slide): boolean => one.app
    const moved = zooms(slide) && zooms(before) && slide.target !== before.target
    const zoom = sameScreen ? (moved ? 'move' : 'hold') : 'reset'
    rows.push(
      `| ${topic}/${slug} | ${step} | ${before.label} -> ${slide.label} | ${slide.screen} | ${sameScreen ? 'yes' : 'no'} | ${cropChange ? 'yes' : 'no'} | ${baseChange ? 'yes' : 'no'} | ${slide.baseChange || '-'} | ${zoom} |`,
    )
    if (sameScreen && cropChange) {
      failures.push(`${topic}/${slug} step ${step} changes the crop on screen ${slide.screen}`)
    }
    if (slide.app && before.app && baseChange && slide.baseChange === '') {
      failures.push(`${topic}/${slug} step ${step} changes the base with no baseChange`)
    }
  })
}

const heroHtml = readFileSync('dist/index.html', 'utf8')
const stripItems = findBlocks(heroHtml, 'class="model-strip-item"', 'li')
if (stripItems.length === 0) {
  brandIssues += 1
  failures.push('hero model strip: no model strip items found')
}
for (const item of stripItems) {
  checkBrand('hero model strip', textOf(item), item)
}

console.log(`details panel title check: ${detailsTitles} titles, ${detailsTitleIssues} outside the header row`)
console.log(`brand check: ${brandTitles} branded titles, ${brandIssues} issues`)
console.log(`screen check: ${steps} steps checked, ${failures.length} failures`)
console.log('| flow | step | transition | screen | same screen | crop changed | base changed | baseChange | camera |')
console.log('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for (const row of rows) console.log(row)
for (const failure of failures) console.log(`fail: ${failure}`)
if (failures.length > 0) process.exitCode = 1
if (steps === 0 || steps < fullPanelCount) {
  console.log(`fail: only ${steps} steps found, expected at least ${fullPanelCount}`)
  process.exitCode = 1
}

await checkRingTargets()
