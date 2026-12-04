/**
 * Chrome DevTools Protocol plumbing for the checks that drive a running
 * preview. Shared by the overlap and artifact checks.
 */

export interface Version {
  webSocketDebuggerUrl: string
}

export interface FlowRef {
  topic: string
  flow: string
  steps: number
}

export const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

export class Client {
  private readonly socket: WebSocket
  private readonly url: string
  private nextId = 0
  private readonly pending = new Map<number, { resolve: (value: unknown) => void; reject: (error: Error) => void }>()

  constructor(url: string) {
    this.url = url
    this.socket = new WebSocket(url)
    this.socket.onmessage = (event) => this.onMessage(String(event.data))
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
    const message = JSON.parse(raw) as { id?: number; result?: unknown; error?: { message: string } }
    if (message.id === undefined) return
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
 * Reads every flow and its slide count from the per-flow fragments.
 */
export async function readFlows(preview: string): Promise<FlowRef[]> {
  const indexHtml = await (await fetch(`${preview}/`)).text()
  const navs = [...indexHtml.matchAll(/<nav[^>]*data-flows[^>]*data-topic="([^"]+)"[^>]*>([\s\S]*?)<\/nav>/g)]
  const refs = navs.flatMap(([, topic = '', body = '']) =>
    [...body.matchAll(/data-flow="([^"]+)"/g)].map(([, flow = '']) => ({ topic, flow })),
  )

  const fragments = await Promise.all(
    refs.map(async ({ topic, flow }) => {
      const url = `${preview}/flows/${topic}/${flow}.html`
      const response = await fetch(url)
      if (!response.ok) throw new Error(`cannot read ${url}: ${response.status}`)
      return { topic, flow, html: await response.text() }
    }),
  )

  const flows: FlowRef[] = []
  for (const fragment of fragments) {
    const steps = fragment.html.match(/\bdata-slide\b/g)?.length ?? 0
    if (steps > 0) flows.push({ topic: fragment.topic, flow: fragment.flow, steps })
  }
  return flows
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
