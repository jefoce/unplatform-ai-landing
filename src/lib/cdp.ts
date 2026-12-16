/**
 * Chrome DevTools Protocol plumbing for the checks that drive a running
 * preview. Shared by the overlap and artifact checks.
 */

import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { z } from 'zod'

export interface Version {
  webSocketDebuggerUrl: string
}

const FLOW_REF = z.object({
  topic: z.string(),
  flow: z.string(),
  steps: z.number().int().positive(),
})

const FLOW_MANIFEST = z.object({ flows: z.array(FLOW_REF) })

export type FlowRef = z.infer<typeof FLOW_REF>

export const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Fails when the preview server does not serve the current dist build.
 * Compares dist/index.html with the served page by hash.
 */
export async function assertFreshPreview(preview: string): Promise<void> {
  const url = `${preview.replace(/\/+$/, '')}/`
  const dist = readFileSync('dist/index.html')
  let response: Response
  try {
    response = await fetch(url)
  } catch (error) {
    throw new Error(`preview is not reachable at ${url}`, { cause: error })
  }
  if (!response.ok) throw new Error(`preview returned ${response.status} at ${url}`)
  const served = Buffer.from(await response.arrayBuffer())
  const hash = (data: Buffer): string => createHash('sha256').update(data).digest('hex').slice(0, 16)
  if (hash(dist) !== hash(served)) {
    throw new Error(
      `stale preview at ${url}: served ${hash(served)}, dist ${hash(dist)}. Rebuild and restart pnpm preview.`,
    )
  }
}

type EventHandler = (params: unknown, sessionId?: string) => void

export class Client {
  private readonly socket: WebSocket
  private readonly url: string
  private nextId = 0
  private readonly pending = new Map<number, { resolve: (value: unknown) => void; reject: (error: Error) => void }>()
  private readonly listeners = new Map<string, Set<EventHandler>>()

  constructor(url: string) {
    this.url = url
    this.socket = new WebSocket(url)
    this.socket.onmessage = (event) => this.onMessage(String(event.data))
  }

  /**
   * Subscribes to one CDP event, for the Fetch and console domains.
   * Handlers run for every session, so the caller filters by session id.
   */
  on(method: string, handler: EventHandler): void {
    const set = this.listeners.get(method) ?? new Set<EventHandler>()
    set.add(handler)
    this.listeners.set(method, set)
  }

  open(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.socket.onopen = () => resolve()
      this.socket.onerror = () => reject(new Error(`cannot connect to ${this.url}`))
    })
  }

  send<T = unknown>(method: string, params: Record<string, unknown> = {}, sessionId?: string): Promise<T> {
    const id = ++this.nextId
    const message = sessionId ? { id, method, params, sessionId } : { id, method, params }
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve: resolve as (value: unknown) => void, reject })
      this.socket.send(JSON.stringify(message))
    }) as Promise<T>
  }

  close(): void {
    this.socket.close()
  }

  private onMessage(raw: string): void {
    const message = JSON.parse(raw) as {
      id?: number
      method?: string
      params?: unknown
      sessionId?: string
      result?: unknown
      error?: { message: string }
    }
    if (message.id === undefined) {
      const handlers = message.method ? this.listeners.get(message.method) : undefined
      for (const handler of handlers ?? []) handler(message.params, message.sessionId)
      return
    }
    const waiter = this.pending.get(message.id)
    this.pending.delete(message.id)
    if (!waiter) return
    if (message.error) waiter.reject(new Error(message.error.message))
    else waiter.resolve(message.result)
  }
}

export class Page {
  private readonly client: Client
  private readonly session: string

  constructor(client: Client, session: string) {
    this.client = client
    this.session = session
  }

  async send<T = unknown>(method: string, params: Record<string, unknown> = {}): Promise<T> {
    return this.client.send<T>(method, params, this.session)
  }

  /**
   * Subscribes to one CDP event for this page session only.
   * Events from other targets are dropped by the session id.
   */
  on(method: string, handler: (params: unknown) => void): void {
    this.client.on(method, (params, sessionId) => {
      if (sessionId === undefined || sessionId === this.session) handler(params)
    })
  }

  async evaluate<T>(expression: string): Promise<T> {
    const result = await this.send<{ result: { value: T }; exceptionDetails?: { text: string } }>('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    })
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text)
    return result.result.value
  }

  async setViewport(width: number, height: number): Promise<void> {
    await this.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })
  }

  async goto(url: string, width: number, height: number): Promise<void> {
    await this.send('Page.navigate', { url })
    await wait(450)
    let actual = await this.evaluate<number>('innerWidth')
    if (actual !== width) {
      await this.setViewport(width, height)
      await this.send('Page.reload', {})
      await wait(450)
      actual = await this.evaluate<number>('innerWidth')
      if (actual !== width) throw new Error(`viewport ${actual} instead of ${width} at ${url}`)
    }
  }
}

/**
 * Reads every flow and its step count from the generated manifest.
 */
export async function readFlows(preview: string): Promise<FlowRef[]> {
  const url = `${preview}/flows/manifest.json`
  const response = await fetch(url)
  if (!response.ok) throw new Error(`cannot read ${url}: ${response.status}`)
  return FLOW_MANIFEST.parse(await response.json()).flows
}

/**
 * Turns off motion so each step applies its final framing at once.
 */
export async function reduceMotion(page: Page): Promise<void> {
  await page.send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
  })
}

/**
 * Switches the tour by hash and waits until the requested step is shown.
 * Throws when the slide does not arrive within five seconds.
 */
export async function showStep(
  page: Page,
  topic: string,
  flow: string,
  step: number,
  total: number,
): Promise<void> {
  const loaded = await page.evaluate<boolean>(`(async () => {
    location.hash = ${JSON.stringify(`#${topic}/${flow}/${step}`)}
    const deadline = performance.now() + 5000
    let slide = null
    while (performance.now() < deadline) {
      const panel = document.querySelector('.flow-panel:not([hidden])')
      slide = panel?.querySelector('.tour-slide:not([hidden])') ?? null
      const count = panel?.querySelector('[data-count]')?.textContent?.trim() ?? ''
      if (
        panel?.getAttribute('data-topic') === ${JSON.stringify(topic)} &&
        panel?.getAttribute('data-flow') === ${JSON.stringify(flow)} &&
        slide !== null &&
        count === ${JSON.stringify(`${step} / ${total}`)}
      ) break
      slide = null
      await new Promise((resolve) => setTimeout(resolve, 0))
    }
    if (slide === null) return false
    slide.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' })
    const links = [...document.querySelectorAll('link[rel="stylesheet"]')]
    await Promise.all(
      links.map((link) =>
        link.sheet ? null : new Promise((resolve) => {
          link.addEventListener('load', resolve, { once: true })
          link.addEventListener('error', resolve, { once: true })
        }),
      ),
    )
    await document.fonts.ready
    const images = [...slide.querySelectorAll('img')]
    for (const img of images) {
      if (img.loading === 'lazy') img.loading = 'eager'
    }
    await Promise.race([
      Promise.all(
        images.map((img) =>
          img.complete ? null : new Promise((resolve) => {
            img.addEventListener('load', resolve, { once: true })
            img.addEventListener('error', resolve, { once: true })
          }),
        ),
      ),
      new Promise((resolve) => setTimeout(resolve, 1000)),
    ])
    dispatchEvent(new Event('resize'))
    return true
  })()`)
  if (!loaded) throw new Error(`step ${topic}/${flow}/${step} did not load`)
}

/**
 * Opens one browser target for a check and closes it when `run` settles.
 * A windowed target stays visible, which Chrome requires to decode media.
 */
export async function withPage<T>(
  cdp: string,
  run: (page: Page) => Promise<T>,
  options: { newWindow?: boolean } = {},
): Promise<T> {
  const version = (await (await fetch(`${cdp}/json/version`)).json()) as Version
  const client = new Client(version.webSocketDebuggerUrl)
  await client.open()
  const { targetId } = await client.send<{ targetId: string }>('Target.createTarget', {
    url: 'about:blank',
    ...(options.newWindow ? { newWindow: true } : {}),
  })
  const { sessionId } = await client.send<{ sessionId: string }>('Target.attachToTarget', { targetId, flatten: true })
  const page = new Page(client, sessionId)
  try {
    await page.send('Page.enable')
    await page.send('Runtime.enable')
    // A background target reports document.hidden, so CSS animations never advance.
    await page.send('Emulation.setFocusEmulationEnabled', { enabled: true })
    return await run(page)
  } finally {
    await client.send('Target.closeTarget', { targetId })
    client.close()
  }
}
