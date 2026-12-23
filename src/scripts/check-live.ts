/**
 * Drives a preview with the GitHub API mocked over CDP Fetch.
 * Success swaps stars, version, download links and install rows.
 * A failed API keeps every build value and logs no console errors.
 */
import { assertFreshPreview, wait, withPage, type Page } from '../lib/cdp.ts'
import {
  DOWNLOAD_PREFIX,
  INSTALL_KEYS,
  REPO_SLUG,
  formatBytes,
  formatStars,
  type InstallKey,
} from '../lib/release-shared.ts'

const PREVIEW = (process.env.PREVIEW_URL ?? 'http://127.0.0.1:4321').replace(/\/+$/, '')
const CDP = process.env.CDP_URL ?? 'http://127.0.0.1:9222'
const WIDTH = 1440
const HEIGHT = 900

const REPO_API = `https://api.github.com/repos/${REPO_SLUG}`
const API_PATTERN = `${REPO_API}*`
const STARS = 1234
const TAG = 'v9.9.9'
const STARS_TEXT = formatStars(STARS)
const FRAGMENT = 'flows/start/install/1.html'

const NAMES: Record<InstallKey, string> = {
  macos: 'unplatform-ai-9.9.9-macos-arm64.dmg',
  windows: 'unplatform-ai-9.9.9-windows-x64-setup.exe',
  deb: 'unplatform-ai-9.9.9-linux-x64.deb',
  rpm: 'unplatform-ai-9.9.9-linux-x64.rpm',
  appimage: 'unplatform-ai-9.9.9-linux-x64.AppImage',
}

const SIZES: Record<InstallKey, number> = {
  macos: 35_200_000,
  windows: 36_100_000,
  deb: 43_500_000,
  rpm: 43_600_000,
  appimage: 187_000_000,
}

const FAKE = INSTALL_KEYS.map((key) => ({
  key,
  name: NAMES[key],
  bytes: SIZES[key],
  url: `${DOWNLOAD_PREFIX}${TAG}/${NAMES[key]}`,
  sizeText: `${formatBytes(SIZES[key])} download.`,
}))

const REPO_BODY = JSON.stringify({ stargazers_count: STARS })
const RELEASE_BODY = JSON.stringify({
  tag_name: TAG,
  published_at: '2026-12-16T00:00:00Z',
  body: "## What's New in v9.9.9 · Local tools\n\n### Added\n\n- **One**\n  - Nested\n- Two\n- Three\n- Four with `code`\n\n[bad](javascript:alert(1)) ![pic](https://example.org/x) <img src=x onerror=alert(1)>",
  assets: FAKE.map((asset) => ({
    name: asset.name,
    size: asset.bytes,
    browser_download_url: asset.url,
  })),
})

const CORS = [
  { name: 'Access-Control-Allow-Origin', value: '*' },
  { name: 'Access-Control-Allow-Methods', value: 'GET, OPTIONS' },
  { name: 'Access-Control-Allow-Headers', value: 'cache-control' },
]

const CLS_SCRIPT = `(() => {
  window.__cls = 0
  window.__navCls = 0
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.hadRecentInput) continue
        const sources = entry.sources ?? []
        const inNav = sources.length > 0 && sources.every((source) =>
          source.node instanceof Element && source.node.closest('.card-links') !== null,
        )
        if (inNav) window.__navCls += entry.value
        else window.__cls += entry.value
      }
    }).observe({ type: 'layout-shift', buffered: true })
  } catch (error) {
    window.__cls = -1
  }
})()`

const BUILD_CAPTURE = `(() => {
  const read = () => ({
    star: document.querySelector('.card-link-stars span')?.textContent ?? null,
    version: document.querySelector('.hero-version')?.textContent ?? null,
    downloads: {
      platform: navigator.platform || navigator.userAgent,
      all: [...document.querySelectorAll('[data-download]')].map((a) => ({
        href: a.getAttribute('href'),
        mac: a.getAttribute('data-href-mac'),
        windows: a.getAttribute('data-href-windows'),
        linux: a.getAttribute('data-href-linux'),
      })),
    },
  })
  document.addEventListener('DOMContentLoaded', () => {
    window.__build = read()
  }, { once: true })
})()`

interface DownloadState {
  href: string | null
  mac: string | null
  windows: string | null
  linux: string | null
}

interface DownloadRead {
  platform: string
  all: DownloadState[]
}

interface RowValue {
  key: string | null
  name: string
  href: string | null
  size: string
}

interface Snapshot {
  star: string | null
  version: string | null
  downloads: DownloadRead
}

type Mode = 'success' | 'cached' | 'partial' | 'failure'
const runId = 'check-' + Date.now() + '-'

const READ_SNAPSHOT = `(() => ({
  star: document.querySelector('.card-link-stars span')?.textContent ?? null,
  version: document.querySelector('.hero-version')?.textContent ?? null,
  downloads: {
    platform: navigator.platform || navigator.userAgent,
    all: [...document.querySelectorAll('[data-download]')].map((a) => ({
      href: a.getAttribute('href'),
      mac: a.getAttribute('data-href-mac'),
      windows: a.getAttribute('data-href-windows'),
      linux: a.getAttribute('data-href-linux'),
    })),
  },
}))()`

const READ_ROWS = `[...document.querySelectorAll('[data-install-row]')].map((row) => ({
  key: row.getAttribute('data-install-row'),
  name: (row.querySelector('[data-install-link]')?.textContent ?? '').trim(),
  href: row.querySelector('[data-install-link]')?.getAttribute('href') ?? null,
  size: (row.querySelector('[data-install-size]')?.textContent ?? '').trim(),
}))`

function expectedHref(platform: string): string {
  if (/mac/i.test(platform)) return 'mac'
  if (/win/i.test(platform)) return 'windows'
  if (/linux|x11/i.test(platform)) return 'linux'
  return 'other'
}

function base64(text: string): string {
  return Buffer.from(text, 'utf8').toString('base64')
}

function parseBuildRows(html: string): Map<string, RowValue> {
  const rows = new Map<string, RowValue>()
  for (const key of INSTALL_KEYS) {
    const marker = `data-install-row="${key}"`
    const at = html.indexOf(marker)
    if (at === -1) continue
    const next = INSTALL_KEYS.map((other) => html.indexOf(`data-install-row="${other}"`, at + marker.length))
      .filter((index) => index !== -1)
      .sort((a, b) => a - b)[0]
    const block = html.slice(at, next ?? undefined)
    const href = /data-install-link[^>]*href="([^"]*)"/.exec(block)?.[1] ?? null
    const name = /data-install-link[^>]*>([\s\S]*?)<\/a>/.exec(block)?.[1]?.replace(/<[^>]*>/g, '').trim() ?? ''
    const size = /data-install-size[^>]*>([\s\S]*?)<\/p>/.exec(block)?.[1]?.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim() ?? ''
    rows.set(key, { key, name, href, size })
  }
  return rows
}

async function waitFor(page: Page, expression: string, timeoutMs: number): Promise<boolean> {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (await page.evaluate<boolean>(expression)) return true
    await wait(100)
  }
  return false
}

/**
 * Opens the install step and pulls the tour into view, so the visibility
 * observer inserts the stored slide and the five rows reach the DOM.
 */
async function openInstallStep(page: Page): Promise<void> {
  await page.evaluate(
    `(() => { location.hash = '#start/install/1'; document.querySelector('[data-flows]')?.scrollIntoView({ block: 'center' }) })()`,
  )
}

interface CaseResult {
  failures: string[]
  beforeLoadRequests: number
  beforeLoadBytes: number
  apiPaused: number
  apiBeforeLoad: number
  consoleErrors: string[]
  cls: number
  navCls: number
}

async function runCase(mode: Mode): Promise<CaseResult> {
  const failures: string[] = []
  return withPage(CDP, async (page) => {
    let armed = false
    let loadSeen = false
    let apiPaused = 0
    let apiBeforeLoad = 0
    const started = new Set<string>()
    const finished = new Map<string, number>()
    const consoleErrors: string[] = []

    // Isolate the mock release from any real cache on the preview origin.
    await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `(() => {
      const get = Storage.prototype.getItem
      const set = Storage.prototype.setItem
      const prefix = '${runId}'
      Storage.prototype.getItem = function (name) { return get.call(this, prefix + name) }
      Storage.prototype.setItem = function (name, value) { set.call(this, prefix + name, value) }
      if ('${mode}' === 'cached') {
        const recordFirstCount = () => {
          const count = document.querySelector('.card-link-stars span')
          if (count && getComputedStyle(count).visibility === 'visible') {
            window.__firstStars = count.textContent
          } else requestAnimationFrame(recordFirstCount)
        }
        requestAnimationFrame(recordFirstCount)
      }
      window.__cacheKeys = () => Object.keys(localStorage).filter(key => key.startsWith(prefix))
      if ('${mode}' === 'failure') {
        for (const key of window.__cacheKeys()) set.call(localStorage, key, 'tampered')
      }
    })()` })
    await page.send('Page.setLifecycleEventsEnabled', { enabled: true })
    await page.send('Network.enable')
    await page.send('Network.setCacheDisabled', { cacheDisabled: true })
    await page.send('Fetch.enable', {
      patterns: [{ urlPattern: API_PATTERN, requestStage: 'Request' }],
    })
    await page.send('Page.addScriptToEvaluateOnNewDocument', { source: CLS_SCRIPT })
    await page.send('Page.addScriptToEvaluateOnNewDocument', { source: BUILD_CAPTURE })

    page.on('Page.lifecycleEvent', (params) => {
      if ((params as { name?: string }).name === 'load' && armed) loadSeen = true
    })
    page.on('Runtime.consoleAPICalled', (params) => {
      const event = params as { type?: string; args?: { value?: unknown; description?: string }[] }
      if (event.type !== 'error') return
      const text = (event.args ?? [])
        .map((arg) => (typeof arg.value === 'string' ? arg.value : (arg.description ?? '')))
        .join(' ')
        .trim()
      consoleErrors.push(text || 'console.error')
    })
    page.on('Runtime.exceptionThrown', (params) => {
      const detail = (params as { exceptionDetails?: { text?: string } }).exceptionDetails
      consoleErrors.push(detail?.text ?? 'uncaught exception')
    })
    page.on('Network.requestWillBeSent', (params) => {
      const event = params as { requestId: string; request: { url: string } }
      if (event.request.url === `${PREVIEW}/`) {
        armed = true
        loadSeen = false
        started.clear()
        finished.clear()
      }
      // Inlined data URLs are not network requests, so they stay out of the count.
      if (armed && !loadSeen && !event.request.url.startsWith('data:')) started.add(event.requestId)
    })
    page.on('Network.loadingFinished', (params) => {
      const event = params as { requestId: string; encodedDataLength: number }
      if (started.has(event.requestId)) finished.set(event.requestId, event.encodedDataLength)
    })
    page.on('Fetch.requestPaused', (params) => {
      const event = params as { requestId: string; request: { url: string; method: string } }
      apiPaused += 1
      if (!loadSeen) apiBeforeLoad += 1
      if (event.request.method === 'OPTIONS') {
        void page.send('Fetch.fulfillRequest', { requestId: event.requestId, responseCode: 204, responseHeaders: CORS })
        return
      }
      if (mode === 'cached' && event.request.url === REPO_API) {
        // Keep the response pending until the first visible frame has been sampled.
        void waitFor(page, 'window.__firstStars !== undefined', 1500).then(() =>
          page.send('Fetch.fulfillRequest', { requestId: event.requestId, responseCode: 403, responseHeaders: CORS }),
        )
        return
      }
      if (mode === 'failure' || mode === 'cached' || (mode === 'partial' && !event.request.url.endsWith('/releases/latest'))) {
        void page.send('Fetch.fulfillRequest', {
          requestId: event.requestId,
          responseCode: 403,
          responseHeaders: [...CORS, { name: 'Content-Type', value: 'application/json' }],
          body: base64('{"message":"mock failure"}'),
        })
        return
      }
      const body = mode === 'partial'
        ? JSON.stringify({
            tag_name: TAG,
            assets: [
              { name: NAMES.macos, size: 1, browser_download_url: 'https://example.com/bad.dmg' },
              { name: NAMES.deb, size: 1, browser_download_url: DOWNLOAD_PREFIX + TAG + '/../../bad.deb' },
              { name: NAMES.windows, size: SIZES.windows * 2, browser_download_url: FAKE[1].url },
            ],
          })
        : event.request.url.endsWith('/releases/latest') ? RELEASE_BODY : REPO_BODY
      void page.send('Fetch.fulfillRequest', {
        requestId: event.requestId,
        responseCode: 200,
        responseHeaders: [...CORS, { name: 'Content-Type', value: 'application/json' }],
        body: base64(body),
      })
    })

    await page.setViewport(WIDTH, HEIGHT)
    await page.goto(`${PREVIEW}/`, WIDTH, HEIGHT)

    if (mode !== 'failure') {
      const updated = await waitFor(page, `document.querySelector('.card-link-stars span')?.textContent === '${STARS_TEXT}' &&
        document.querySelector('.version-chip')?.textContent === '${TAG}' && window.__cacheKeys().length === 7`, 8000)
      if (mode === 'cached') {
        await waitFor(page, 'window.__firstStars !== undefined', 1500)
        const first = await page.evaluate<string>('window.__firstStars')
        if (first !== STARS_TEXT) failures.push(`first visible count was ${first}, expected cached ${STARS_TEXT}`)
      }
      if (!updated) failures.push(`star never showed ${STARS_TEXT}`)

      const snapshot = await page.evaluate<Snapshot>(READ_SNAPSHOT)
      if (snapshot.star !== STARS_TEXT) failures.push(`star is ${String(snapshot.star)} instead of ${STARS_TEXT}`)
      if (snapshot.version !== TAG) failures.push(`version is ${String(snapshot.version)} instead of ${TAG}`)

      const platformKey = expectedHref(snapshot.downloads.platform)
      for (const link of snapshot.downloads.all) {
        if (link.mac !== FAKE[0].url) failures.push('data-href-mac is not the fake macOS asset')
        if (link.windows !== FAKE[1].url) failures.push('data-href-windows is not the fake Windows asset')
        if (link.linux !== FAKE[2].url) failures.push('data-href-linux is not the fake deb asset')
        const want = platformKey === 'mac' ? link.mac : platformKey === 'windows' ? link.windows : platformKey === 'linux' ? link.linux : null
        if (want !== null && link.href !== want) failures.push(`download href is ${String(link.href)} instead of ${want}`)
      }

      const cls = await page.evaluate<number>('window.__cls ?? 0')
      const navCls = await page.evaluate<number>('window.__navCls ?? 0')
      if (cls !== 0) failures.push(`layout shift score is ${cls}`)

      await openInstallStep(page)
      const rowsReady = await waitFor(page, `document.querySelectorAll('[data-install-row]').length === 5`, 5000)
      if (!rowsReady) failures.push('install rows never arrived')
      await wait(200)
      const rows = await page.evaluate<RowValue[]>(READ_ROWS)
      for (const asset of FAKE) {
        const row = rows.find((value) => value.key === asset.key)
        if (!row) {
          failures.push(`install row ${asset.key} is missing`)
          continue
        }
        if (row.name !== asset.name) failures.push(`install row ${asset.key} name is ${row.name}`)
        if (row.href !== asset.url) failures.push(`install row ${asset.key} href is ${String(row.href)}`)
        const expectedSize = mode === 'partial' && asset.key === 'windows'
          ? `${formatBytes(SIZES.windows * 2)} download.` : asset.sizeText
        if (row.size !== expectedSize) failures.push(`install row ${asset.key} size is ${row.size}`)
      }

      const valid = await page.evaluate<boolean>(`(() => {
        const notes = document.querySelector('.release-notes')
        return notes.querySelector('h2')?.textContent === 'Local tools' && notes.querySelector('h3')?.textContent === 'Added' &&
          notes.querySelector('li li')?.textContent === 'Nested' &&
          notes.querySelector('strong')?.textContent === 'One' &&
          notes.querySelector('code')?.textContent === 'code' &&
          !notes.querySelector('img, a, script') &&
          document.querySelector('[data-footer-version]').textContent.trim() === '${TAG}' &&
          document.querySelector('.release-meta time').dateTime === '2026-12-16' &&
          document.querySelector('.release-panel a.block-link').href === 'https://github.com/${REPO_SLUG}/releases/tag/${TAG}' &&
          window.__cacheKeys().every(key => !/github|9\\.9\\.9|Nested/.test(localStorage[key]))
      })()`)
      if (!valid) failures.push('release markup, link, metadata or encrypted cache mismatch')

      const requests = [...started].reduce((sum, id) => sum + (finished.get(id) ?? 0), 0)
      return {
        failures,
        beforeLoadRequests: started.size,
        beforeLoadBytes: requests,
        apiPaused,
        apiBeforeLoad,
        consoleErrors,
        cls,
        navCls,
      }
    }

    // The injected capture records build values at DOMContentLoaded,
    // before the idle fetch can run.
    const deadline = Date.now() + 8000
    while (apiPaused < 2 && Date.now() < deadline) await wait(100)
    if (apiPaused < 2) failures.push('the API was never called')
    await wait(800)

    const build = await page.evaluate<Snapshot | undefined>('window.__build')
    const after = await page.evaluate<Snapshot>(READ_SNAPSHOT)
    if (!build) failures.push('the build snapshot was not captured')
    else {
      if (after.star !== build.star) failures.push(`star changed from ${String(build.star)} to ${String(after.star)}`)
      if (after.version !== build.version) failures.push(`version changed to ${String(after.version)}`)
      if (JSON.stringify(after.downloads.all) !== JSON.stringify(build.downloads.all)) {
        failures.push('download links changed after a failed API')
      }
    }

    await openInstallStep(page)
    const rowsReady = await waitFor(page, `document.querySelectorAll('[data-install-row]').length === 5`, 5000)
    if (!rowsReady) failures.push('install rows never arrived on failure')
    await wait(200)
    const rows = await page.evaluate<RowValue[]>(READ_ROWS)
    const fragmentResponse = await fetch(`${PREVIEW}/${FRAGMENT}`)
    if (!fragmentResponse.ok) failures.push(`cannot read ${FRAGMENT}`)
    else {
      const expectedRows = parseBuildRows(await fragmentResponse.text())
      for (const expected of expectedRows.values()) {
        const row = rows.find((value) => value.key === expected.key)
        if (!row) {
          failures.push(`build install row ${String(expected.key)} is missing`)
          continue
        }
        if (row.href !== expected.href) failures.push(`build install row ${String(expected.key)} href changed`)
        if (row.name !== expected.name) failures.push(`build install row ${String(expected.key)} name changed`)
        if (row.size !== expected.size) failures.push(`build install row ${String(expected.key)} size changed`)
      }
    }

    await page.evaluate('window.__cacheKeys().forEach(key => localStorage.removeItem(key))')

    const requests = [...started].reduce((sum, id) => sum + (finished.get(id) ?? 0), 0)
    return {
      failures,
      beforeLoadRequests: started.size,
      beforeLoadBytes: requests,
      apiPaused,
      apiBeforeLoad,
      consoleErrors,
      cls: await page.evaluate<number>('window.__cls ?? 0'),
      navCls: await page.evaluate<number>('window.__navCls ?? 0'),
    }
  })
}

async function main(): Promise<void> {
  await assertFreshPreview(PREVIEW)
  const failures: string[] = []

  const success = await runCase('success')
  failures.push(...success.failures.map((line) => `success: ${line}`))
  if (success.apiBeforeLoad !== 0) failures.push(`success: ${success.apiBeforeLoad} API requests started before load`)
  if (success.apiPaused < 2) failures.push(`success: only ${success.apiPaused} API requests were mocked`)
  for (const line of success.consoleErrors) failures.push(`success: console error ${line}`)

  const cached = await runCase('cached')
  failures.push(...cached.failures.map((line) => `cached: ${line}`))
  failures.push(...cached.consoleErrors.map((line) => `cached exception: ${line}`))
  const partial = await runCase('partial')
  failures.push(...[...partial.failures, ...partial.consoleErrors].map(line => `partial: ${line}`))
  const failure = await runCase('failure')
  failures.push(...failure.failures.map((line) => `failure: ${line}`))
  if (failure.apiBeforeLoad !== 0) failures.push(`failure: ${failure.apiBeforeLoad} API requests started before load`)
  if (failure.apiPaused < 2) failures.push(`failure: only ${failure.apiPaused} API requests were mocked`)
  for (const line of failure.consoleErrors) failures.push(`failure: console error ${line}`)

  console.log(
    `check:live success: star ${STARS_TEXT}, version ${TAG}, install rows updated, ${success.beforeLoadRequests} requests ${success.beforeLoadBytes} bytes before load, ${success.consoleErrors.length} console errors, CLS ${success.cls}, intentional nav shift ${success.navCls}`,
  )
  console.log(
    `check:live failure: build values kept, ${failure.apiPaused} API requests, ${failure.consoleErrors.length} console errors, CLS ${failure.cls}, intentional nav shift ${failure.navCls}`,
  )
  console.log(`check:live cached and partial: ${cached.failures.length + partial.failures.length} failures`)
  for (const line of failures) console.log(`fail: ${line}`)
  if (failures.length > 0) process.exitCode = 1
}

await main()
