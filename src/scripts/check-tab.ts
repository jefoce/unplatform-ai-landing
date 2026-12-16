/*
 * Presses Tab five times on the built page and proves the hero Download is the
 * only tab stop: the first press lands on [data-download], every later press
 * keeps it or falls to body. Runs against a preview with Chrome on CDP.
 */

import { assertFreshPreview, wait, withPage, type Page } from '../lib/cdp.ts'

const PREVIEW = process.env.PREVIEW_URL ?? 'http://127.0.0.1:4321'
const CDP = process.env.CDP_URL ?? 'http://127.0.0.1:9222'
const WIDTH = 1440
const HEIGHT = 900
const PRESSES = 5

interface Focused {
  tag: string
  id: string | null
  cls: string | null
  text: string
  isDownload: boolean
  isBody: boolean
}

const FOCUSED = `(() => {
  const active = document.activeElement
  if (!active) return { tag: 'none', id: null, cls: null, text: '', isDownload: false, isBody: false }
  return {
    tag: active.tagName.toLowerCase(),
    id: active.id || null,
    cls: active.getAttribute('class'),
    text: (active.textContent ?? '').trim().replace(/\\s+/g, ' ').slice(0, 60),
    isDownload: active.matches('[data-download]'),
    isBody: active === document.body,
  }
})()`

function describe(focus: Focused): string {
  const parts = [focus.tag]
  if (focus.id) parts.push(`#${focus.id}`)
  if (focus.cls) parts.push(`.${focus.cls.trim().split(/\s+/).join('.')}`)
  if (focus.text) parts.push(JSON.stringify(focus.text))
  return parts.join(' ')
}

async function pressTab(page: Page): Promise<void> {
  await page.send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key: 'Tab',
    code: 'Tab',
    windowsVirtualKeyCode: 9,
    nativeVirtualKeyCode: 9,
  })
  await page.send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key: 'Tab',
    code: 'Tab',
    windowsVirtualKeyCode: 9,
    nativeVirtualKeyCode: 9,
  })
}

async function main(): Promise<void> {
  await assertFreshPreview(PREVIEW)
  let failure = ''
  await withPage(CDP, async (page) => {
    await page.goto(`${PREVIEW}/`, WIDTH, HEIGHT)
    await page.send('Page.bringToFront')
    await wait(1200)
    await page.evaluate(`(() => {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    })()`)

    for (let press = 1; press <= PRESSES; press += 1) {
      await pressTab(page)
      await wait(120)
      const focus = await page.evaluate<Focused>(FOCUSED)
      const isExpected = press === 1 ? focus.isDownload : focus.isDownload || focus.isBody
      console.log(`tab ${press}: ${describe(focus)}${isExpected ? '' : ' <-- unexpected'}`)
      if (!isExpected) {
        const expected = press === 1 ? '[data-download]' : 'body or [data-download]'
        failure = `tab ${press} focused ${describe(focus)}, expected ${expected}`
      }
    }
  })

  console.log(`tab reach: ${failure ? 'FAIL' : 'pass'}`)
  if (failure) {
    console.log(failure)
    process.exitCode = 1
  }
}

export {}

await main()
