/*
 * Clicks the centre of the tour window at step 3 of three flows and asserts
 * that the step and the hash stay put. Runs against a preview with Chrome on
 * the CDP endpoint (default 127.0.0.1:9222).
 */

import { assertFreshPreview, readFlows, wait, withPage, type Page } from '../lib/cdp.ts'

interface State {
  x: number
  y: number
  hash: string
  step: number
  count: string
}

interface Point {
  x: number
  y: number
}

const PREVIEW = process.env.PREVIEW_URL ?? 'http://127.0.0.1:4321'
const CDP = process.env.CDP_URL ?? 'http://127.0.0.1:9222'
const WIDTH = 1440
const HEIGHT = 900
const STEP = 3

const STATE = (): State | null => {
  const windowEl = document.querySelector<HTMLElement>('.flow-panel:not([hidden]) .tour-window')
  const slide = document.querySelector<HTMLElement>('.flow-panel:not([hidden]) [data-slide]:not([hidden])')
  if (!windowEl || !slide) return null
  const box = windowEl.getBoundingClientRect()
  const count = document.querySelector<HTMLElement>('.flow-panel:not([hidden]) [data-count]')?.textContent ?? ''
  const step = Number((count.split('/')[0] ?? '').trim())
  return {
    x: box.left + box.width / 2,
    y: box.top + box.height / 2,
    hash: location.hash,
    step,
    count,
  }
}

const CHIP = (): Point | null => {
  const chip = document.querySelector<HTMLElement>(
    '[data-flows]:not([hidden]) [data-flow][aria-pressed="true"]',
  )
  if (!chip) return null
  const box = chip.getBoundingClientRect()
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 }
}

const FOCUS_VISIBLE = (): string[] => {
  return [...document.querySelectorAll(':focus-visible')].map((element) => {
    const label = element.getAttribute('aria-label') ?? element.textContent?.trim() ?? ''
    return `${element.tagName.toLowerCase()} ${label}`.trim()
  })
}

async function press(page: Page, key: string, code: string, vk: number): Promise<void> {
  await page.send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key,
    code,
    windowsVirtualKeyCode: vk,
    nativeVirtualKeyCode: vk,
  })
  await page.send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key,
    code,
    windowsVirtualKeyCode: vk,
    nativeVirtualKeyCode: vk,
  })
}

async function main(): Promise<void> {
  await assertFreshPreview(PREVIEW)
  const flows = (await readFlows(PREVIEW)).filter((flow) => flow.steps >= STEP).slice(0, 3)
  if (flows.length === 0) throw new Error(`no flow has ${STEP} steps`)

  let failures = 0
  await withPage(CDP, async (page) => {
    for (const flow of flows) {
      const path = `${flow.topic}/${flow.flow}/${STEP}`
      await page.goto(`${PREVIEW}/#${path}`, WIDTH, HEIGHT)
      await wait(1800) // the zoom is over, so the click lands on the zoomed scene too
      const before = await page.evaluate<State | null>(`(${STATE.toString()})()`)
      if (!before) throw new Error(`tour window missing at ${path}`)
      for (const type of ['mousePressed', 'mouseReleased']) {
        await page.send('Input.dispatchMouseEvent', {
          type,
          x: before.x,
          y: before.y,
          button: 'left',
          clickCount: 1,
        })
      }
      await wait(100)
      const after = await page.evaluate<State | null>(`(${STATE.toString()})()`)
      if (!after) throw new Error(`tour window missing after the click at ${path}`)
      const holds = before.hash === after.hash && before.step === STEP && after.step === STEP
      if (!holds) failures += 1
      console.log(
        `click ${path} ${holds ? 'holds' : 'MOVED'} step ${before.step} -> ${after.step} (${after.count}) hash ${before.hash} -> ${after.hash}`,
      )
    }

    // A mouse click on a chip, then three arrow keys, must leave no
    // :focus-visible element behind.
    const focusFlow = flows.find((flow) => flow.steps >= 4)
    if (!focusFlow) throw new Error(`no flow has ${STEP} steps for the focus check`)
    const path = `${focusFlow.topic}/${focusFlow.flow}/1`
    await page.goto(`${PREVIEW}/#${path}`, WIDTH, HEIGHT)
    await wait(1200)
    await page.evaluate(`document.querySelector('#tour')?.scrollIntoView({ block: 'center' })`)
    await wait(400)
    const chip = await page.evaluate<Point | null>(`(${CHIP.toString()})()`)
    if (!chip) throw new Error(`flow chip missing at ${path}`)
    for (const type of ['mousePressed', 'mouseReleased']) {
      await page.send('Input.dispatchMouseEvent', {
        type,
        x: chip.x,
        y: chip.y,
        button: 'left',
        clickCount: 1,
      })
    }
    await wait(150)
    for (let pressCount = 0; pressCount < 3; pressCount += 1) {
      await press(page, 'ArrowRight', 'ArrowRight', 39)
      await wait(150)
    }
    const focusVisible = await page.evaluate<string[]>(`(${FOCUS_VISIBLE.toString()})()`)
    if (focusVisible.length > 0) failures += 1
    console.log(
      `focus after a chip click and 3 arrows: ${focusVisible.length} :focus-visible ${
        focusVisible.length > 0 ? `(${focusVisible.join(', ')})` : ''
      }`,
    )
  })

  console.log(`tour click: ${flows.length} flows, ${failures} failures`)
  if (failures > 0) process.exitCode = 1
}

export {}

await main()
