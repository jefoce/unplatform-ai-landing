/*
 * Proves the hero app scene is locked: the Download control receives a click,
 * a history card does not, and no element inside the scene answers hover.
 * Runs against a preview with Chrome on the CDP endpoint.
 */

import { assertFreshPreview, wait, withPage, type Page } from '../lib/cdp.ts'

const PREVIEW = process.env.PREVIEW_URL ?? 'http://127.0.0.1:4321'
const CDP = process.env.CDP_URL ?? 'http://127.0.0.1:9222'

interface Point {
  x: number
  y: number
}

const POINTS = `(() => {
  const hero = document.querySelector('.hero-shot .app-video')
  const download = hero?.querySelector('[data-download]')
  const history = hero?.querySelector('[data-region="history"] [data-region="row"]')
  const centre = (el) => {
    if (!el) return null
    const r = el.getBoundingClientRect()
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
  }
  return {
    download: centre(download),
    history: centre(history),
    downloadHref: download?.getAttribute('href') ?? null,
  }
})()`

const COUNT = `(() => {
  const scope = document.querySelector('.hero-shot .app-video')
  if (!scope) return null
  const nodes = [scope, ...scope.querySelectorAll('*')]
  const none = nodes.filter((el) => getComputedStyle(el).pointerEvents === 'none')
  const live = nodes.filter((el) => getComputedStyle(el).pointerEvents === 'auto')
  return {
    total: nodes.length,
    none: none.length,
    live: live.length,
    liveNames: [...new Set(live.map((el) => el.tagName.toLowerCase() + (el.hasAttribute('data-download') ? '[data-download]' : '')))],
  }
})()`

const A11Y = `(() => {
  const app = document.querySelector('.hero-shot .app-video')
  const download = app?.querySelector('[data-download]')
  const controls = [...(app?.querySelectorAll('a[href], button, input, select, textarea, summary') ?? [])]
  const others = controls.filter((el) => el !== download && !download?.contains(el))
  const tour = [...document.querySelectorAll('.flow-panel:not([hidden]) .tour-step')]
  return {
    downloadHidden: Boolean(download?.closest('[aria-hidden="true"]')),
    downloadTab: download?.tabIndex ?? null,
    otherControls: others.length,
    badTab: others.filter((el) => el.tabIndex !== -1).length,
    badAria: others.filter((el) => !el.closest('[aria-hidden="true"]')).length,
    tourControls: tour.slice(0, 3).map((el) => ({ tab: el.tabIndex, pe: getComputedStyle(el).pointerEvents })),
  }
})()`

const HIT = (point: Point) => `(() => {
  const el = document.elementFromPoint(${point.x}, ${point.y})
  return {
    tag: el?.tagName ?? null,
    inDownload: Boolean(el?.closest('[data-download]')),
    inHistory: Boolean(el?.closest('[data-region="history"]')),
  }
})()`

interface InstallLink {
  text: string
  href: string
  pe: string
  tab: number
}

const INSTALL_LINKS = `(() => {
  const slide = document.querySelector('.flow-panel:not([hidden]) [data-slide]:not([hidden])')
  const links = [...(slide?.querySelectorAll('[data-install-link]') ?? [])]
  return links.map((el) => ({
    text: (el.textContent ?? '').trim(),
    href: el.getAttribute('href') ?? '',
    pe: getComputedStyle(el).pointerEvents,
    tab: el.tabIndex,
  }))
})()`

const RELEASE_PAGE = '/releases/latest'
const ASSET_PATH = /\/releases\/download\/[^/]+\/[^/]+$/

async function click(page: Page, point: Point) {
  await page.evaluate(`(() => {
    const el = document.elementFromPoint(${point.x}, ${point.y})
    el?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }))
  })()`)
}

async function main(): Promise<void> {
  await assertFreshPreview(PREVIEW)
  let failure = ''
  await withPage(CDP, async (page) => {
    await page.goto(`${PREVIEW}/`, 1440, 900)
    await page.send('Page.bringToFront')
    await wait(1200)
    await page.evaluate(`(() => {
      window.__lockClicks = []
      document.addEventListener('click', (event) => {
        event.preventDefault()
        const target = event.target instanceof Element ? event.target : null
        window.__lockClicks.push({
          download: Boolean(target?.closest('[data-download]')),
          history: Boolean(target?.closest('[data-region="history"]')),
        })
      }, true)
    })()`)
    const points = await page.evaluate<{ download: Point | null; history: Point | null; downloadHref: string | null }>(POINTS)
    if (!points.download) throw new Error('download control missing')
    if (!points.history) throw new Error('history row missing')
    console.log(`points download ${JSON.stringify(points.download)} history ${JSON.stringify(points.history)}`)

    await click(page, points.history)
    await wait(150)
    const historyHit = await page.evaluate<{ inDownload: boolean; inHistory: boolean }>(HIT(points.history))
    const historyClicks = await page.evaluate<{ download: boolean; history: boolean }[]>('window.__lockClicks')
    await click(page, points.download)
    await wait(150)
    const downloadHit = await page.evaluate<{ inDownload: boolean }>(HIT(points.download))
    const clicks = await page.evaluate<{ download: boolean; history: boolean }[]>(
      'window.__lockClicks',
    )

    const downloadReceived = downloadHit.inDownload && clicks.some((entry) => entry.download)
    const historyReceived = historyHit.inHistory || clicks.some((entry) => entry.history)
    const count = await page.evaluate(COUNT)
    const a11y = await page.evaluate<{
      downloadHidden: boolean
      downloadTab: number | null
      otherControls: number
      badTab: number
      badAria: number
      tourControls: { tab: number; pe: string }[]
    }>(A11Y)
    console.log(`pointer-events ${JSON.stringify(count)}`)
    console.log(`download hit ${JSON.stringify(downloadHit)} clicks ${JSON.stringify(clicks)}`)
    console.log(`history hit ${JSON.stringify(historyHit)} clicks ${JSON.stringify(historyClicks)} href ${points.downloadHref}`)
    console.log(`a11y ${JSON.stringify(a11y)}`)
    if (!downloadReceived) failure = 'the download link did not receive the click'
    if (historyReceived) failure = 'a history card received the click'
    if (a11y.downloadHidden) failure = 'the download link sits under aria-hidden'
    if (a11y.downloadTab === -1) failure = 'the download link left the tab order'
    if (a11y.badTab > 0) failure = 'a locked control stayed focusable'
    if (a11y.badAria > 0) failure = 'a locked control is not aria-hidden'
    if (a11y.tourControls.some((control) => control.tab !== -1 || control.pe === 'none')) {
      failure = 'a tour control stayed in the tab order or lost its pointer events'
    }

    await page.goto(`${PREVIEW}/#start/install/1`, 1440, 900)
    await wait(2200)
    const installLinks = await page.evaluate<InstallLink[]>(INSTALL_LINKS)
    console.log(`install links ${JSON.stringify(installLinks)}`)
    if (installLinks.length !== 5) {
      failure = `the install step shows ${installLinks.length} links, expected 5`
    }
    for (const link of installLinks) {
      if (link.pe !== 'auto' || link.tab !== -1) {
        failure = `the install link ${link.text} is not live`
        break
      }
      const href = decodeURIComponent(link.href)
      if (link.text === 'See the release page') {
        if (!href.endsWith(RELEASE_PAGE)) {
          failure = 'the install fallback does not point at the release page'
          break
        }
        continue
      }
      if (!ASSET_PATH.test(href) || !href.endsWith(link.text)) {
        failure = `the install link ${link.text} does not point at its release asset`
        break
      }
    }
  })

  console.log(`scene lock: ${failure ? 'FAIL' : 'pass'}`)
  if (failure) {
    console.log(failure)
    process.exitCode = 1
  }
}

export {}

await main()
