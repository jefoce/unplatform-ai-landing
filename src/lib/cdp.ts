/**
 * Chrome DevTools Protocol plumbing for the checks that drive a running
 * preview. Shared by the overlap and artifact checks.
 */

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
