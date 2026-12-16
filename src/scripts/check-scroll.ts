/*
 * Proves the wheel and touch pass through the hero and tour app screens to the
 * page, and that the live Download, install and Copy controls still take a
 * click. Runs against a preview with Chrome on the CDP endpoint.
 */

import { assertFreshPreview, wait, withPage, type Page } from '../lib/cdp.ts'

type Mode = 'desktop' | 'mobile'

interface Point {
  x: number
  y: number
}

interface WheelResult {
  label: string
  point: Point
  grew: number
  innerChanged: number
  grewEnough: boolean
  innerHeld: boolean
}

interface TouchResult {
  grew: number
  innerChanged: number
  grewEnough: boolean
  innerHeld: boolean
}

interface ClickInfo {
  x: number
  y: number
  pe: string
  text: string
  size: boolean
  hitSelf: boolean
  inside: boolean
}

interface ClickResult {
  kind: string
  text: string
  received: boolean
  pe: string
}

const PREVIEW = process.env.PREVIEW_URL ?? 'http://127.0.0.1:4321'
const CDP = process.env.CDP_URL ?? 'http://127.0.0.1:9222'
const DESKTOP = { width: 1440, height: 900 }
const MOBILE = { width: 390, height: 844 }
const HERO = '.hero-shot .app-video'
const HERO_CLIP = '.hero-shot'
const TOUR_ROOT = '.flow-panel:not([hidden]) [data-slide]:not([hidden]) [data-zoom]'
const TOUR_CLIP = '.flow-panel:not([hidden]) .tour-window'
const SCREEN_STEP = 'start/first-video/1'
const INSTALL_STEP = 'start/install/1'
const COPY_STEP = 'start/install/3'

const fraction = [
  [0.5, 0.5],
  [0.25, 0.25],
  [0.75, 0.25],
  [0.25, 0.75],
  [0.75, 0.75],
]

const POINTS = (screen: string, clip: string): string => `(() => {
  const el = document.querySelector(${JSON.stringify(screen)})
  const clipEl = document.querySelector(${JSON.stringify(clip)})
  if (!el || !clipEl) return []
  const r = el.getBoundingClientRect()
  const c = clipEl.getBoundingClientRect()
  const left = Math.max(r.left, c.left, 0)
  const top = Math.max(r.top, c.top, 0)
  const right = Math.min(r.right, c.right, innerWidth)
  const bottom = Math.min(r.bottom, c.bottom, innerHeight)
  if (right - left < 4 || bottom - top < 4) return []
  const w = right - left
  const h = bottom - top
  return ${JSON.stringify(fraction)}.map(([fx, fy]) => ({ x: left + w * fx, y: top + h * fy }))
})()`

const SCROLL_TOPS = (root: string): string => `(() => {
  const el = document.querySelector(${JSON.stringify(root)})
  if (!el) return null
  return [el, ...el.querySelectorAll('*')].map((node) => node.scrollTop)
})()`

const CENTRE = (selector: string): string => `(() => {
  const el = document.querySelector(${JSON.stringify(selector)})
  if (!el) return null
  const r = el.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
})()`

const ELEMENTS = (selector: string, clip: string): string => `(() => {
  const clipEl = document.querySelector(${JSON.stringify(clip)})
  const c = clipEl ? clipEl.getBoundingClientRect() : null
  return [...document.querySelectorAll(${JSON.stringify(selector)})].map((el) => {
    const r = el.getBoundingClientRect()
    const x = r.left + r.width / 2
    const y = r.top + r.height / 2
    const hit = document.elementFromPoint(x, y)
    return {
      x,
      y,
      pe: getComputedStyle(el).pointerEvents,
      text: (el.textContent ?? '').trim().slice(0, 48),
      size: r.width > 0 && r.height > 0,
      hitSelf: Boolean(hit && (hit === el || el.contains(hit))),
      inside: x >= 0 && y >= 0 && x < innerWidth && y < innerHeight &&
        (!c || (x >= c.left && x <= c.right && y >= c.top && y <= c.bottom)),
    }
  })
})()`

const CLICK_LISTENER = `(() => {
  window.__scrollClicks = []
  document.addEventListener('click', (event) => {
    event.preventDefault()
    const target = event.target instanceof Element ? event.target : null
    window.__scrollClicks.push({
      download: Boolean(target?.closest('[data-download]')),
      install: Boolean(target?.closest('[data-install-link]')),
      copy: Boolean(target?.closest('[data-copy-command]')),
    })
  }, true)
  return true
})()`

function countChanged(before: number[], after: number[]): number {
  let changed = Math.abs(before.length - after.length)
  const length = Math.min(before.length, after.length)
  for (let index = 0; index < length; index += 1) {
    if (before[index] !== after[index]) changed += 1
  }
  return changed
}

async function configure(page: Page, mode: Mode): Promise<void> {
  const size = mode === 'mobile' ? MOBILE : DESKTOP
  await page.send('Emulation.setDeviceMetricsOverride', {
    width: size.width,
    height: size.height,
    deviceScaleFactor: 1,
    mobile: mode === 'mobile',
  })
  await page.send(
    'Emulation.setTouchEmulationEnabled',
    mode === 'mobile' ? { enabled: true, maxTouchPoints: 1 } : { enabled: false },
  )
}

async function navigate(page: Page, hash: string, mode: Mode): Promise<void> {
  const size = mode === 'mobile' ? MOBILE : DESKTOP
  await configure(page, mode)
  await page.send('Page.navigate', { url: `${PREVIEW}/${hash}` })
  await page.send('Page.bringToFront')
  await wait(700)
  const actual = await page.evaluate<number>('innerWidth')
  if (actual !== size.width) {
    await page.send('Page.reload', {})
    await wait(700)
    const again = await page.evaluate<number>('innerWidth')
    if (again !== size.width) throw new Error(`viewport ${again} instead of ${size.width} at ${hash}`)
  }
}

async function scrollInto(page: Page, selector: string, block: string): Promise<void> {
  await page.evaluate(
    `document.querySelector(${JSON.stringify(selector)})?.scrollIntoView({ block: ${JSON.stringify(block)}, behavior: 'instant' })`,
  )
}

async function waitForSlide(page: Page): Promise<void> {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const ready = await page.evaluate<boolean>(
      `Boolean(document.querySelector('.tour-window [data-slide] [data-zoom]'))`,
    )
    if (ready) return
    await wait(100)
  }
  throw new Error('the tour never rendered a slide')
}

// Scroll the screen into view near the centre and leave at least 400 px of
// page below it, so a 400 px wheel can grow the offset by 300.
async function positionScreen(page: Page, selector: string, waitMs: number): Promise<number> {
  await scrollInto(page, selector, 'center')
  await wait(waitMs)
  const metrics = await page.evaluate<{ y: number; max: number }>(`({
    y: Math.round(window.scrollY),
    max: Math.round(document.documentElement.scrollHeight - innerHeight),
  })`)
  const startY = Math.max(0, Math.min(metrics.y, metrics.max - 400))
  await page.evaluate(`window.scrollTo({ top: ${startY}, behavior: 'instant' })`)
  await wait(120)
  return startY
}

async function settle(page: Page): Promise<void> {
  let last = -1
  for (let attempt = 0; attempt < 60; attempt += 1) {
    await wait(40)
    const y = await page.evaluate<number>('window.scrollY')
    if (y === last) return
    last = y
  }
}

async function resetTo(page: Page, y: number): Promise<void> {
  await page.evaluate(`window.scrollTo({ top: ${y}, behavior: 'instant' })`)
  for (let attempt = 0; attempt < 20; attempt += 1) {
    await wait(20)
    const current = await page.evaluate<number>('Math.round(window.scrollY)')
    if (current === y) return
  }
}

async function wheel(
  page: Page,
  screen: string,
  clip: string,
  root: string,
  startY: number,
  label: string,
): Promise<WheelResult[]> {
  const points = await page.evaluate<Point[]>(POINTS(screen, clip))
  if (points.length !== 5) throw new Error(`${label}: expected 5 wheel points, got ${points.length}`)
  const results: WheelResult[] = []
  for (const point of points) {
    await resetTo(page, startY)
    const before = await page.evaluate<number[] | null>(SCROLL_TOPS(root))
    if (!before) throw new Error(`${label}: screen root ${root} is missing`)
    let end = startY
    // A wheel sent while the tab warms up can be dropped, so retry until it lands.
    for (let attempt = 0; attempt < 3 && end === startY; attempt += 1) {
      await page.send('Input.dispatchMouseEvent', {
        type: 'mouseWheel',
        x: Math.round(point.x),
        y: Math.round(point.y),
        deltaX: 0,
        deltaY: 400,
        pointerType: 'mouse',
      })
      await settle(page)
      end = await page.evaluate<number>('Math.round(window.scrollY)')
      if (end === startY) await resetTo(page, startY)
    }
    const after = await page.evaluate<number[]>(SCROLL_TOPS(root))
    const grew = end - startY
    const innerChanged = countChanged(before, after ?? before)
    results.push({
      label,
      point,
      grew,
      innerChanged,
      grewEnough: grew >= 300,
      innerHeld: innerChanged === 0,
    })
  }
  return results
}

async function touch(page: Page, root: string): Promise<TouchResult> {
  const centre = await page.evaluate<Point | null>(CENTRE(TOUR_ROOT))
  if (!centre) throw new Error('touch: the tour screen is missing')
  const startY = await page.evaluate<number>('window.scrollY')
  const before = await page.evaluate<number[] | null>(SCROLL_TOPS(root))
  if (!before) throw new Error('touch: the tour root is missing')
  const steps = 4
  const distance = 300
  const point = (y: number): Record<string, unknown> => ({
    x: Math.round(centre.x),
    y: Math.round(y),
    radiusX: 1,
    radiusY: 1,
    force: 1,
    id: 1,
  })
  await page.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point(centre.y)] })
  for (let step = 1; step <= steps; step += 1) {
    await page.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [point(centre.y - (distance * step) / steps)],
    })
    await wait(30)
  }
  await page.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await settle(page)
  const end = await page.evaluate<number>('window.scrollY')
  const after = await page.evaluate<number[]>(SCROLL_TOPS(root))
  const grew = Math.round(end - startY)
  const innerChanged = countChanged(before, after ?? before)
  return { grew, innerChanged, grewEnough: grew > 0, innerHeld: innerChanged === 0 }
}

async function clickAt(page: Page, point: Point): Promise<void> {
  for (const type of ['mousePressed', 'mouseReleased']) {
    await page.send('Input.dispatchMouseEvent', {
      type,
      x: Math.round(point.x),
      y: Math.round(point.y),
      button: 'left',
      clickCount: 1,
    })
  }
}

async function liveClick(
  page: Page,
  selector: string,
  clip: string,
  kind: string,
): Promise<ClickResult[]> {
  await page.evaluate(CLICK_LISTENER)
  const elements = await page.evaluate<ClickInfo[]>(ELEMENTS(selector, clip))
  const visible = elements.filter((element) => element.size && element.inside)
  const results: ClickResult[] = []
  for (const element of visible) {
    const before = await page.evaluate<unknown[]>('window.__scrollClicks')
    await clickAt(page, element)
    await wait(80)
    const log = await page.evaluate<Record<string, boolean>[]>('window.__scrollClicks')
    const entry = log[before.length]
    const received = Boolean(entry && entry[kind])
    results.push({ kind, text: element.text, received, pe: element.pe })
  }
  return results
}

// Jump across the page and back before the next auto-advance.
async function checkFastScroll(page: Page, mode: Mode, failures: string[]): Promise<void> {
  const result = await page.evaluate<{ retained: boolean; moving: boolean; overflow: number; worstGap: number }>(`
    (async () => {
      const frame = () => new Promise(resolve => requestAnimationFrame(resolve))
      const slide = document.querySelector('.tour-window [data-slide]')
      const track = document.querySelector('.model-strip-track')
      const times = []
      for (const selector of ['.footer', '#download', '.comfy', '#tour', '.model-strip']) {
        document.querySelector(selector).scrollIntoView({block: 'center', behavior: 'instant'})
        for (let i = 0; i < 5; i++) times.push(await frame())
      }
      const first = getComputedStyle(track).transform
      await new Promise(resolve => setTimeout(resolve, 180))
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
      return {
        retained: !!slide?.isConnected,
        moving: reduced ? getComputedStyle(track).animationName === 'none' : first !== getComputedStyle(track).transform,
        overflow: document.documentElement.scrollWidth - innerWidth,
        worstGap: Math.round(Math.max(...times.slice(1).map((t, i) => t - times[i])))
      }
    })()
  `)
  console.log(mode, 'fast scroll', result)
  if (!result.retained) failures.push(mode + ' tour slide was removed')
  if (!result.moving) failures.push(mode + ' marquee motion does not match preference')
  if (result.overflow > 1) failures.push(mode + ' horizontal overflow')
}

async function main(): Promise<void> {
  await assertFreshPreview(PREVIEW)
  const failures: string[] = []

  const { heroWheel, tourWheel, touchResult, downLoad, install, copy } = await withPage(CDP, async (page) => {
    // Desktop: the wheel passes through the hero and the tour.
    await navigate(page, '', 'desktop')
    const heroStart = await positionScreen(page, HERO, 500)
    const heroWheel = await wheel(page, HERO, HERO_CLIP, HERO, heroStart, 'hero')

    await navigate(page, `#${SCREEN_STEP}`, 'desktop')
    await waitForSlide(page)
    await checkFastScroll(page, 'desktop', failures)
    await scrollInto(page, '#tour', 'start')
    await waitForSlide(page)
    await wait(2000) // the camera zoom settles
    await scrollInto(page, TOUR_CLIP, 'center')
    const tourStart = await positionScreen(page, TOUR_CLIP, 200)
    const tourWheel = await wheel(page, TOUR_ROOT, TOUR_CLIP, TOUR_ROOT, tourStart, 'tour')

    // Live controls at 1440: Download, every visible install link, Copy.
    await navigate(page, '', 'desktop')
    await positionScreen(page, HERO, 500)
    const downLoad = await liveClick(page, '.hero-shot [data-download]', HERO_CLIP, 'download')

    await navigate(page, `#${INSTALL_STEP}`, 'desktop')
    await scrollInto(page, '#tour', 'start')
    await waitForSlide(page)
    await wait(2000)
    await scrollInto(page, TOUR_CLIP, 'center')
    await wait(200)
    const install = await liveClick(page, '.tour-window [data-install-link]', TOUR_CLIP, 'install')

    await navigate(page, `#${COPY_STEP}`, 'desktop')
    await scrollInto(page, '#tour', 'start')
    await waitForSlide(page)
    await wait(2000)
    await scrollInto(page, TOUR_CLIP, 'center')
    await wait(200)
    const copy = await liveClick(page, '.tour-window [data-copy-command]', TOUR_CLIP, 'copy')

    // Mobile: a touch drag on the tour screen scrolls the page, not the app.
    await navigate(page, `#${SCREEN_STEP}`, 'mobile')
    await waitForSlide(page)
    await checkFastScroll(page, 'mobile', failures)
    await scrollInto(page, '#tour', 'start')
    await waitForSlide(page)
    await wait(2000)
    await scrollInto(page, TOUR_CLIP, 'center')
    await positionScreen(page, TOUR_CLIP, 200)
    const touchResult = await touch(page, TOUR_ROOT)

    return { heroWheel, tourWheel, touchResult, downLoad, install, copy }
  })

  const wheelResults = [...heroWheel, ...tourWheel]
  for (const result of wheelResults) {
    if (!result.grewEnough) {
      failures.push(`${result.label} wheel grew ${result.grew} px, expected at least 300`)
    }
    if (!result.innerHeld) {
      failures.push(`${result.label} wheel changed ${result.innerChanged} inner scroll offsets`)
    }
  }

  if (!touchResult.grewEnough) failures.push(`touch grew ${touchResult.grew} px, expected some scroll`)
  if (!touchResult.innerHeld) failures.push(`touch changed ${touchResult.innerChanged} inner scroll offsets`)

  const clicks = [...downLoad, ...install, ...copy]
  for (const result of clicks) {
    if (result.pe !== 'auto') failures.push(`${result.kind} ${JSON.stringify(result.text)} has pointer-events ${result.pe}`)
    if (!result.received) failures.push(`${result.kind} ${JSON.stringify(result.text)} did not receive the click`)
  }
  if (downLoad.length === 0) failures.push('the hero Download control was not visible')
  if (install.length === 0) failures.push('no install link was visible')
  if (copy.length === 0) failures.push('the Copy control was not visible')

  const innerChanges = wheelResults.reduce((sum, result) => sum + (result.innerHeld ? 0 : result.innerChanged), 0)
  console.log(
    JSON.stringify(
      {
        desktop: { viewport: DESKTOP, wheelPoints: wheelResults.length, hero: heroWheel.length, tour: tourWheel.length },
        mobile: { viewport: MOBILE, touch: touchResult },
        innerScrollChanges: innerChanges,
        live: {
          download: downLoad,
          install: install.length,
          installOk: install.every((result) => result.received && result.pe === 'auto'),
          copy: copy,
        },
        failed: failures,
      },
      null,
      2,
    ),
  )
  console.log(`scroll pass-through: ${failures.length === 0 ? 'pass' : 'FAIL'}`)
  if (failures.length > 0) process.exitCode = 1
}

export {}

await main()
