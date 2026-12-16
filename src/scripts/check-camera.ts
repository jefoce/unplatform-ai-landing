/*
 * Checks camera continuity through every tour step pair at 1440.
 * Same-screen app steps keep their transform, new screens sit at rest before
 * the zoom, and the offscreen unload restores the settled camera.
 */
import { assertFreshPreview, readFlows, showStep, withPage, type FlowRef } from '../lib/cdp.ts'
import { CAMERA_DELAY_MS } from '../lib/motion-spec.ts'

const PREVIEW = (process.env.PREVIEW_URL ?? 'http://127.0.0.1:4321').replace(/\/+$/, '')
const CDP = process.env.CDP_URL ?? 'http://127.0.0.1:9222'
const WIDTH = 1440
const HEIGHT = 900
const WORKERS = 4

interface Camera {
  scale: number
  x: number
  y: number
}

interface StepInfo {
  screen: string
  zoom: boolean
}

interface SameResult {
  error?: string
  before?: Camera | null
  insert?: Camera | null
  firstFrame?: Camera | null
  insertRaw?: string | null
  label?: string
  screen?: string
}

interface NewResult {
  error?: string
  insert?: Camera | null
  firstFrame?: Camera | null
  delay?: number | null
  label?: string
}

interface AdvanceResult {
  ok?: boolean
  error?: string
}

interface B7Result {
  error?: string
  settled?: Camera | null
  firstFrame?: Camera | null
  insert?: Camera | null
  last?: Camera | null
  restFrame?: boolean
  frames?: number
}

interface WorkerResult {
  sameMoves: number
  resets: number
  newZooms: number
  newFailures: number
  failures: string[]
  b7: string[]
}

const PROBE = `(() => {
  if (window.__cam) return
  const probe = { insert: null }
  const parse = (raw) => {
    if (!raw || raw === 'none') return { scale: 1, x: 0, y: 0, raw: raw || 'none' }
    if (raw.startsWith('matrix(') && raw.endsWith(')')) {
      const parts = raw.slice(7, -1).split(',').map(Number)
      if (parts.length === 6 && parts.every((value) => Number.isFinite(value))) {
        return { scale: parts[0], x: parts[4], y: parts[5], raw }
      }
    }
    return { scale: NaN, x: NaN, y: NaN, raw }
  }
  probe.parse = parse
  const original = Element.prototype.replaceChildren
  Element.prototype.replaceChildren = function (...nodes) {
    const result = original.apply(this, nodes)
    if (this instanceof HTMLElement && this.hasAttribute('data-slides')) {
      const slide = this.querySelector('[data-slide]')
      const layer = slide ? slide.querySelector('[data-zoom]') : null
      const raw = layer ? getComputedStyle(layer).transform : 'none'
      probe.insert = slide
        ? { at: performance.now(), transform: parse(raw), raw, screen: slide.dataset.screen || '', label: slide.dataset.label || '' }
        : null
    }
    return result
  }
  probe.read = () => {
    const layer = document.querySelector('[data-slide] [data-zoom]')
    if (!layer) return null
    return parse(getComputedStyle(layer).transform)
  }
  probe.waitSettled = async (kind) => {
    const start = performance.now()
    const deadline = start + 4000
    let sawAnimation = false
    while (performance.now() < deadline) {
      await new Promise(requestAnimationFrame)
      const layer = document.querySelector('[data-slide] [data-zoom]')
      if (!layer) return
      const running = layer.getAnimations().some((animation) => animation.playState === 'running')
      if (running) {
        sawAnimation = true
        continue
      }
      if (kind === 'new' && !sawAnimation) {
        if (performance.now() - start < 1400) continue
        return
      }
      return
    }
  }
  probe.measureSame = async (nextIndex) => {
    const beforeSlide = document.querySelector('[data-slide]')
    const before = probe.read()
    const side = document.querySelector('[data-side]:not([hidden])')
    const buttons = side ? [...side.querySelectorAll('[data-step]')] : []
    if (!buttons[nextIndex]) return { error: 'missing step button ' + nextIndex }
    probe.insert = null
    const started = performance.now()
    buttons[nextIndex].click()
    const deadline = started + 4000
    while (performance.now() < deadline) {
      await new Promise(requestAnimationFrame)
      const slide = document.querySelector('[data-slide]')
      if (!slide || slide === beforeSlide) continue
      const layer = slide.querySelector('[data-zoom]')
      const firstFrame = layer ? parse(getComputedStyle(layer).transform) : null
      const inserted = probe.insert
      return {
        before,
        insert: inserted ? inserted.transform : null,
        firstFrame,
        insertRaw: inserted ? inserted.raw : null,
        label: slide.dataset.label || '',
        screen: slide.dataset.screen || '',
      }
    }
    return { error: 'incoming slide not in frame' }
  }
  probe.measureNew = async (nextIndex) => {
    const beforeSlide = document.querySelector('[data-slide]')
    const side = document.querySelector('[data-side]:not([hidden])')
    const buttons = side ? [...side.querySelectorAll('[data-step]')] : []
    if (!buttons[nextIndex]) return { error: 'missing step button ' + nextIndex }
    probe.insert = null
    const started = performance.now()
    buttons[nextIndex].click()
    const deadline = started + 5000
    let firstFrame = null
    let insertAt = null
    let insertTransform = null
    while (performance.now() < deadline) {
      await new Promise(requestAnimationFrame)
      const slide = document.querySelector('[data-slide]')
      if (!slide || slide === beforeSlide) continue
      const layer = slide.querySelector('[data-zoom]')
      const transform = layer ? parse(getComputedStyle(layer).transform) : null
      const inserted = probe.insert
      const now = performance.now()
      if (firstFrame === null) {
        firstFrame = transform
        insertAt = inserted ? inserted.at : null
        insertTransform = inserted ? inserted.transform : null
      }
      if (!transform) continue
      const running = layer.getAnimations().some((animation) => animation.playState === 'running')
      const moved = running ||
        Math.abs(transform.scale - 1) > 0.00001 ||
        Math.abs(transform.x) > 0.01 ||
        Math.abs(transform.y) > 0.01
      if (moved) {
        return {
          insert: insertTransform,
          firstFrame,
          delay: insertAt === null ? null : now - insertAt,
          label: slide.dataset.label || '',
        }
      }
    }
    return { insert: insertTransform, firstFrame, delay: null, error: 'camera move did not start' }
  }
  probe.advance = async (nextIndex) => {
    const beforeSlide = document.querySelector('[data-slide]')
    const side = document.querySelector('[data-side]:not([hidden])')
    const buttons = side ? [...side.querySelectorAll('[data-step]')] : []
    if (!buttons[nextIndex]) return { error: 'missing step button ' + nextIndex }
    buttons[nextIndex].click()
    const deadline = performance.now() + 4000
    while (performance.now() < deadline) {
      await new Promise(requestAnimationFrame)
      const slide = document.querySelector('[data-slide]')
      if (slide && slide !== beforeSlide) return { ok: true }
    }
    return { error: 'incoming slide not in frame' }
  }
  probe.b7 = async () => {
    const settled = probe.read()
    if (!settled) return { error: 'no active camera' }
    const target = document.querySelector('footer') || document.body
    target.scrollIntoView({ block: 'center' })
    const unloadDeadline = performance.now() + 2000
    let unloaded = false
    while (performance.now() < unloadDeadline) {
      await new Promise(requestAnimationFrame)
      if (!document.querySelector('[data-slide]')) {
        unloaded = true
        break
      }
    }
    if (!unloaded) return { error: 'slide was not unloaded offscreen', settled }
    probe.insert = null
    document.querySelector('#tour').scrollIntoView({ block: 'center' })
    const deadline = performance.now() + 3000
    let firstFrame = null
    let insert = null
    let restored = false
    let restFrame = false
    let frames = 0
    let last = null
    while (performance.now() < deadline) {
      await new Promise(requestAnimationFrame)
      const slide = document.querySelector('[data-slide]')
      if (!slide) continue
      const layer = slide.querySelector('[data-zoom]')
      const transform = layer ? parse(getComputedStyle(layer).transform) : null
      if (!restored) {
        restored = true
        firstFrame = transform
        insert = probe.insert ? probe.insert.transform : null
      }
      if (transform) {
        frames += 1
        last = transform
        const settledRest = Math.abs(settled.scale - 1) <= 0.02 && Math.abs(settled.x) <= 2 && Math.abs(settled.y) <= 2
        const isRest = Math.abs(transform.scale - 1) <= 0.02 && Math.abs(transform.x) <= 2 && Math.abs(transform.y) <= 2
        if (!settledRest && isRest) restFrame = true
      }
      if (frames >= 6) break
    }
    return { settled, firstFrame, insert, last, restFrame, frames }
  }
  window.__cam = probe
})()`

const sameCamera = (a: Camera | null | undefined, b: Camera | null | undefined): boolean => {
  if (!a || !b) return false
  const values = [a.scale, a.x, a.y, b.scale, b.x, b.y]
  if (!values.every(Number.isFinite)) return false
  return Math.abs(a.scale - b.scale) <= 0.02 && Math.abs(a.x - b.x) <= 2 && Math.abs(a.y - b.y) <= 2
}

const isRest = (camera: Camera | null | undefined): boolean => {
  if (!camera) return false
  const values = [camera.scale, camera.x, camera.y]
  if (!values.every(Number.isFinite)) return false
  return Math.abs(camera.scale - 1) <= 0.01 && Math.abs(camera.x) <= 1 && Math.abs(camera.y) <= 1
}

const fmt = (camera: Camera | null | undefined): string => {
  if (!camera) return 'none'
  return `scale ${camera.scale.toFixed(3)} at ${camera.x.toFixed(1)}, ${camera.y.toFixed(1)}`
}

async function readSteps(flow: FlowRef): Promise<StepInfo[]> {
  const htmls = await Promise.all(
    Array.from({ length: flow.steps }, async (_, index) => {
      const url = `${PREVIEW}/flows/${flow.topic}/${flow.flow}/${index + 1}.html`
      const response = await fetch(url)
      if (!response.ok) throw new Error(`cannot read ${url}: ${response.status}`)
      return response.text()
    }),
  )
  return htmls.map((html) => {
    const at = html.indexOf('<div class="tour-slide"')
    const slide = at >= 0 ? html.slice(at) : html
    const tag = /^<div class="tour-slide"([^>]*)>/.exec(slide)
    const attrs = tag?.[1] ?? ''
    const screen = /data-screen="([^"]*)"/.exec(attrs)?.[1] ?? ''
    const zoom = /data-app="true"/.test(attrs) && /data-focus-target=/.test(slide)
    return { screen, zoom }
  })
}

function validateB7(result: B7Result): string[] {
  if (result.error) return [`b7: ${result.error}`]
  const problems: string[] = []
  const settled = result.settled ?? null
  if (!sameCamera(result.firstFrame ?? null, settled)) {
    problems.push(`b7 first frame ${fmt(result.firstFrame ?? null)} differs from settled ${fmt(settled)}`)
  }
  if (!sameCamera(result.insert ?? null, settled)) {
    problems.push(`b7 insertion ${fmt(result.insert ?? null)} differs from settled ${fmt(settled)}`)
  }
  if (result.restFrame) problems.push('b7 reset to 100% while restoring')
  if (!sameCamera(result.last ?? null, settled)) {
    problems.push(`b7 last frame ${fmt(result.last ?? null)} differs from settled ${fmt(settled)}`)
  }
  return problems
}

async function runWorker(flows: FlowRef[], infos: Map<string, StepInfo[]>, withB7: boolean): Promise<WorkerResult> {
  const result: WorkerResult = { sameMoves: 0, resets: 0, newZooms: 0, newFailures: 0, failures: [], b7: [] }
  await withPage(CDP, async (page) => {
    const first = flows[0]
    if (!first) return
    await page.goto(`${PREVIEW}/#${first.topic}/${first.flow}/1`, WIDTH, HEIGHT)
    await page.evaluate(PROBE)
    for (const flow of flows) {
      const steps = infos.get(`${flow.topic}/${flow.flow}`)
      if (!steps) continue
      await showStep(page, flow.topic, flow.flow, 1, flow.steps)
      const firstKind = steps[0]?.zoom ? 'new' : 'none'
      await page.evaluate(`window.__cam.waitSettled(${JSON.stringify(firstKind)})`)
      for (let index = 0; index < flow.steps - 1; index += 1) {
        const from = steps[index]
        const to = steps[index + 1]
        const name = `${flow.topic}/${flow.flow}`
        const sameApp = from?.screen === 'app' && to?.screen === 'app'
        const newZoom = from?.screen !== to?.screen && to?.screen === 'app' && to?.zoom === true
        if (sameApp) {
          const measured = await page.evaluate<SameResult>(`window.__cam.measureSame(${index + 1})`)
          result.sameMoves += 1
          const problems: string[] = []
          if (measured.error) problems.push(measured.error)
          else {
            const before = measured.before ?? null
            if (!before) problems.push('no before transform')
            else {
              if (!sameCamera(measured.insert ?? null, before)) {
                problems.push(`insertion reset: before ${fmt(before)} insert ${fmt(measured.insert ?? null)}`)
              }
              if (!sameCamera(measured.firstFrame ?? null, before)) {
                problems.push(`first frame reset: before ${fmt(before)} frame ${fmt(measured.firstFrame ?? null)}`)
              }
            }
          }
          if (problems.length > 0) {
            result.resets += 1
            result.failures.push(`${name} ${index + 1}->${index + 2}: ${problems.join(', ')}`)
          }
          await page.evaluate(`window.__cam.waitSettled('same')`)
        } else if (newZoom) {
          const measured = await page.evaluate<NewResult>(`window.__cam.measureNew(${index + 1})`)
          result.newZooms += 1
          const problems: string[] = []
          if (measured.error) problems.push(measured.error)
          else {
            if (!isRest(measured.firstFrame ?? null)) {
              problems.push(`first frame not at rest: ${fmt(measured.firstFrame ?? null)}`)
            }
            const delay = measured.delay ?? null
            if (delay === null) problems.push('move delay missing')
            else if (delay < CAMERA_DELAY_MS - 80 || delay > CAMERA_DELAY_MS + 300) {
              problems.push(`move started after ${Math.round(delay)}ms`)
            }
          }
          if (problems.length > 0) {
            result.newFailures += 1
            result.failures.push(`${name} ${index + 1}->${index + 2}: ${problems.join(', ')}`)
          }
          await page.evaluate(`window.__cam.waitSettled('new')`)
        } else {
          const advanced = await page.evaluate<AdvanceResult>(`window.__cam.advance(${index + 1})`)
          if (advanced.error) result.failures.push(`${name} ${index + 1}->${index + 2}: ${advanced.error}`)
          await page.evaluate(`window.__cam.waitSettled('none')`)
        }
      }
    }
    if (withB7) {
      await showStep(page, 'image', 'the-prompt-bar', 1, 4)
      await page.evaluate(`window.__cam.waitSettled('new')`)
      const b7 = await page.evaluate<B7Result>(`window.__cam.b7()`)
      const problems = validateB7(b7)
      result.b7.push(...(problems.length > 0 ? problems : ['pass']))
    }
  })
  return result
}

async function main(): Promise<void> {
  await assertFreshPreview(PREVIEW)
  const flows = await readFlows(PREVIEW)
  const infos = new Map<string, StepInfo[]>()
  await Promise.all(
    flows.map(async (flow) => {
      infos.set(`${flow.topic}/${flow.flow}`, await readSteps(flow))
    }),
  )
  const buckets: FlowRef[][] = Array.from({ length: WORKERS }, () => [])
  flows.forEach((flow, index) => {
    buckets[index % WORKERS]?.push(flow)
  })
  const results = await Promise.all(
    buckets.map((bucket, index) => runWorker(bucket, infos, index === 0)),
  )
  let sameMoves = 0
  let resets = 0
  let newZooms = 0
  let newFailures = 0
  const failures: string[] = []
  let b7 = 'not run'
  for (const result of results) {
    sameMoves += result.sameMoves
    resets += result.resets
    newZooms += result.newZooms
    newFailures += result.newFailures
    failures.push(...result.failures)
    if (result.b7.length > 0) b7 = result.b7[0] === 'pass' ? 'pass' : result.b7.join('; ')
  }
  for (const line of failures) console.log(`fail: ${line}`)
  console.log(`${sameMoves} same-screen moves, ${resets} resets`)
  console.log(`${newZooms} new-screen zooms, ${newFailures} failures`)
  console.log(`B7 restore: ${b7}`)
  if (resets > 0 || newFailures > 0 || failures.length > 0 || b7 !== 'pass') process.exitCode = 1
}

await main()
