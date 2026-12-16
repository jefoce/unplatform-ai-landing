/*
 * Opens every tour step by its hash and checks the slide rendered in the frame.
 * Fails on an empty slide, visible static chrome, console errors or failed requests.
 */
import { assertFreshPreview, readFlows, reduceMotion, showStep, withPage } from '../lib/cdp.ts'

const PREVIEW = (process.env.PREVIEW_URL ?? 'http://127.0.0.1:4321').replace(/\/+$/, '')
const CDP = process.env.CDP_URL ?? 'http://127.0.0.1:9222'
const WIDTH = 1440
const HEIGHT = 900
const API_PATTERN = 'https://api.github.com/*'
const CORS = [
  { name: 'Access-Control-Allow-Origin', value: '*' },
  { name: 'Access-Control-Allow-Methods', value: 'GET, OPTIONS' },
  { name: 'Access-Control-Allow-Headers', value: 'cache-control' },
]
const MOCK_BODY = Buffer.from('{}').toString('base64')

interface SlideState {
  inFrame: boolean
  descendants: number
  panelDescendants: number
  chromeHidden: boolean
}

const READ_SLIDE = `(() => {
  const panel = document.querySelector('.flow-panel:not([hidden])')
  const frame = panel?.querySelector('[data-frame]')
  const slide = frame?.querySelector('[data-slide]:not([hidden])')
  const chrome = frame?.querySelector('[data-chrome]')
  return {
    inFrame: Boolean(frame && slide && frame.contains(slide)),
    descendants: slide ? slide.querySelectorAll('*').length : 0,
    panelDescendants: panel ? panel.querySelectorAll('*').length : 0,
    chromeHidden: Boolean(chrome && chrome.hidden && getComputedStyle(chrome).display === 'none'),
  }
})()`

async function main(): Promise<void> {
  await assertFreshPreview(PREVIEW)
  const flows = await readFlows(PREVIEW)
  const total = flows.reduce((sum, flow) => sum + flow.steps, 0)
  let empty = 0
  const failures: string[] = []
  const consoleErrors: string[] = []
  const networkErrors: string[] = []

  await withPage(CDP, async (page) => {
    const requests = new Map<string, string>()

    await page.send('Network.enable')
    await page.send('Fetch.enable', {
      patterns: [{ urlPattern: API_PATTERN, requestStage: 'Request' }],
    })
    page.on('Fetch.requestPaused', (params) => {
      const event = params as { requestId: string; request: { method: string } }
      const responseCode = event.request.method === 'OPTIONS' ? 204 : 200
      void page.send('Fetch.fulfillRequest', {
        requestId: event.requestId,
        responseCode,
        responseHeaders:
          responseCode === 204 ? CORS : [...CORS, { name: 'Content-Type', value: 'application/json' }],
        ...(responseCode === 204 ? {} : { body: MOCK_BODY }),
      })
    })
    page.on('Runtime.consoleAPICalled', (params) => {
      const event = params as { type?: string; args?: { value?: unknown; description?: string }[] }
      if (event.type !== 'error' && event.type !== 'assert') return
      const text = (event.args ?? [])
        .map((arg) => (typeof arg.value === 'string' ? arg.value : (arg.description ?? '')))
        .join(' ')
        .trim()
      consoleErrors.push(text || event.type)
    })
    page.on('Runtime.exceptionThrown', (params) => {
      const detail = (params as { exceptionDetails?: { text?: string } }).exceptionDetails
      consoleErrors.push(detail?.text ?? 'uncaught exception')
    })
    page.on('Network.requestWillBeSent', (params) => {
      const event = params as { requestId: string; request: { url: string } }
      requests.set(event.requestId, event.request.url)
    })
    page.on('Network.responseReceived', (params) => {
      const event = params as { response: { url: string; status: number } }
      if (event.response.status >= 400) networkErrors.push(`${event.response.status} ${event.response.url}`)
    })
    page.on('Network.loadingFailed', (params) => {
      const event = params as { requestId: string; errorText?: string }
      const url = requests.get(event.requestId) ?? ''
      networkErrors.push(`${event.errorText ?? 'failed'} ${url}`.trim())
    })

    await reduceMotion(page)
    const first = flows[0]
    if (!first) throw new Error('no flows found')
    await page.goto(`${PREVIEW}/#${first.topic}/${first.flow}/1`, WIDTH, HEIGHT)

    for (const flow of flows) {
      for (let step = 1; step <= flow.steps; step += 1) {
        const key = `${flow.topic}/${flow.flow}/${step}`
        try {
          await showStep(page, flow.topic, flow.flow, step, flow.steps)
        } catch (error) {
          empty += 1
          failures.push(`${key}: ${error instanceof Error ? error.message : String(error)}`)
          continue
        }
        const state = await page.evaluate<SlideState>(READ_SLIDE)
        // Plain scenes have fewer than 50 slide descendants, so the panel carries the floor.
        if (!state.inFrame || state.descendants === 0 || state.panelDescendants <= 50) {
          empty += 1
          failures.push(
            `${key}: in frame ${state.inFrame}, slide ${state.descendants}, panel ${state.panelDescendants} descendants`,
          )
        }
        if (!state.chromeHidden) failures.push(`${key}: static chrome is visible`)
      }
    }
  })

  console.log(`${total} steps, ${empty} empty`)
  for (const failure of failures) console.log(`fail: ${failure}`)
  for (const line of consoleErrors) console.log(`console error: ${line}`)
  for (const line of networkErrors) console.log(`failed request: ${line}`)
  if (empty > 0 || failures.length > 0 || consoleErrors.length > 0 || networkErrors.length > 0) {
    process.exitCode = 1
  }
}

await main()
