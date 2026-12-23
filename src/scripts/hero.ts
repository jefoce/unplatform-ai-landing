import { readLive, saveLive } from '../lib/live-cache'
import {
  DOWNLOAD_PREFIX,
  releaseTag,
  releaseUrl,
  releaseDate,
  parseAsset,
  INSTALL_KEYS,
  REPO_SLUG,
  formatBytes,
  formatStars,
  SUFFIX_PATTERNS,
  type InstallKey,
  type InstallAssets,
} from '../lib/release-shared'

type Os = 'macos' | 'windows' | 'linux'

const OS_LABEL: Record<Os, string> = { macos: 'macOS', windows: 'Windows', linux: 'Linux' }
const OS_ATTR: Record<Os, string> = { macos: 'mac', windows: 'windows', linux: 'linux' }

const toast = document.querySelector('[data-download-toast]')
const toastMessage = toast?.querySelector('[data-download-message]')
let toastTimer = 0

function hideToast() {
  toast?.classList.remove('is-open')
  if (toastMessage) toastMessage.textContent = ''
  window.clearTimeout(toastTimer)
}

function showToast() {
  if (!toast || !toastMessage) return
  toastMessage.textContent = toast.getAttribute('data-message') ?? ''
  toast.classList.add('is-open')
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(hideToast, 6000)
}

const downloads = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-download]'))
const downloadOs = document.querySelector<HTMLElement>('[data-download-os]')
const commandBox = document.querySelector<HTMLElement>('[data-install-command]')

/**
 * Points the download at one platform, or at the release page when unknown.
 */
function selectOs(os: Os | null) {
  const attr = os ? OS_ATTR[os] : 'other'
  for (const link of downloads) {
    const href = link.getAttribute(`data-href-${attr}`)
    if (href) link.href = href
  }
  if (downloadOs) {
    if (os) downloadOs.textContent = `for ${OS_LABEL[os]}`
    else downloadOs.remove()
  }
  if (commandBox) commandBox.hidden = os !== 'macos'
}

/**
 * Reads the desktop OS from the user agent data first, then the legacy fields.
 */
function detectOs(): Os | null {
  const data = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData
  const platform = data?.platform || navigator.platform || navigator.userAgent

  if (/android/i.test(navigator.userAgent)) return null
  if (/mac/i.test(platform)) return 'macos'
  if (/win/i.test(platform)) return 'windows'
  if (/linux|x11/i.test(platform)) return 'linux'
  return null
}

const current = detectOs()
selectOs(current)

downloads.forEach((link) => {
  link.addEventListener('click', () => {
    // The link downloads. macOS also opens the archive toast.
    if (current === 'macos') showToast()
  })
})
toast?.querySelector('[data-download-close]')?.addEventListener('click', hideToast)
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && toast?.classList.contains('is-open')) hideToast()
})

const copyTimers = new WeakMap<HTMLElement, number>()

/**
 * Writes one command block to the clipboard and shows Copied for a moment.
 */
function copyCommand(button: HTMLElement) {
  const scope = button.closest<HTMLElement>('[data-install-command]')
  const command = scope?.querySelector('code')?.textContent
  if (!command) return

  void navigator.clipboard.writeText(command).then(() => {
    const label = button.dataset.copyLabel ?? button.textContent ?? 'Copy'
    button.dataset.copyLabel = label
    button.textContent = 'Copied'
    button.dataset.copied = 'true'
    window.clearTimeout(copyTimers.get(button))
    copyTimers.set(
      button,
      window.setTimeout(() => {
        button.textContent = label
        delete button.dataset.copied
      }, 1500),
    )
  })
}

document.addEventListener('click', (event) => {
  const button = (event.target as HTMLElement | null)?.closest<HTMLElement>(
    '#copy-command, [data-copy-command]',
  )
  if (button) copyCommand(button)
})

type RunningPhase = 'processing' | 'generating' | 'downloading'

const PHASE_PILL: Record<RunningPhase, string> = {
  processing: 'gray',
  generating: 'accent',
  downloading: 'download',
}

const runningRows = [...document.querySelectorAll<HTMLElement>('[data-running-row]')]
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Shows one running phase: gray submit, accent generating, gray download.
 */
function setPhase(row: HTMLElement, phase: RunningPhase) {
  const isGenerating = phase === 'generating'
  const gray = row.querySelector('[data-tone="gray"]')
  const accent = row.querySelector('[data-tone="accent"]')
  gray?.classList.toggle('opacity-100', !isGenerating)
  gray?.classList.toggle('opacity-0', isGenerating)
  accent?.classList.toggle('opacity-100', isGenerating)
  accent?.classList.toggle('opacity-0', !isGenerating)

  for (const pill of row.querySelectorAll<HTMLElement>('[data-running-state]')) {
    pill.hidden = pill.dataset.runningState !== PHASE_PILL[phase]
  }
}

function setPaused(row: HTMLElement, paused: boolean) {
  row.querySelectorAll<HTMLElement>('[data-pending-effect], [data-pending-effect] *').forEach((node) => {
    node.style.animationPlayState = paused ? 'paused' : 'running'
  })
}

/**
 * Runs the download label, ring and 2 px bar from 0 to 100 in one second.
 * Percent steps follow the app's rounded progress.
 */
function startDownload(row: HTMLElement) {
  setPhase(row, 'downloading')
  const bar = row.querySelector<HTMLElement>('[data-running-download]')
  const fill = row.querySelector<HTMLElement>('[data-download-fill]')
  const pill = row.querySelector<HTMLElement>('[data-running-state="download"]')
  const label = pill?.querySelector<HTMLElement>('[data-status-label]')
  const ring = pill?.querySelector('svg')
  const arc = ring?.querySelectorAll('circle')[1]
  const base = pill?.dataset.downloadLabel ?? ''
  if (bar) bar.hidden = false

  const started = performance.now()
  const tick = () => {
    const percent = Math.min(100, Math.round((performance.now() - started) / 10))
    if (fill) fill.style.width = `${percent}%`
    const text = percent <= 0 ? base : `${base} ${percent}%`
    if (label) label.textContent = text
    if (arc) arc.setAttribute('stroke-dasharray', `${percent} 100`)
    if (ring) ring.setAttribute('aria-label', text)
    if (percent < 100) window.setTimeout(tick, 50)
  }
  tick()
}

/**
 * Swaps the running row for its finished card and clears the jobs count.
 */
function finishRun(row: HTMLElement) {
  const section = row.closest<HTMLElement>('[data-region="history"]')
  const finished = section?.querySelector<HTMLElement>('[data-running-finish]')
  if (!finished) return
  finished.hidden = false
  row.hidden = true

  const jobs = section?.querySelector<HTMLElement>('[data-hero-jobs]')
  if (!jobs) return
  jobs.setAttribute('aria-label', '0 jobs')
  const count = jobs.querySelector<HTMLElement>('[data-job-count]')
  if (count) count.textContent = '0'
  const active = jobs.querySelector<HTMLElement>('[data-job-ring="active"]')
  const done = jobs.querySelector<HTMLElement>('[data-job-ring="done"]')
  if (active) active.hidden = true
  if (done) done.hidden = false
}

for (const row of runningRows) {
  setPaused(row, true)
  if (reduced) {
    finishRun(row)
    continue
  }

  const visible = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      visible.disconnect()
      setPhase(row, 'processing')
      setPaused(row, false)
      window.setTimeout(() => setPhase(row, 'generating'), 1000)
      window.setTimeout(() => startDownload(row), 3000)
      window.setTimeout(() => finishRun(row), 4000)
    },
    { threshold: 0.5 },
  )
  visible.observe(row)
}

/**
 * Pauses the ambient loops while their group is off screen.
 * The class toggle lets CSS keep the existing hover pause intact.
 */
const offscreenGroups = document.querySelectorAll<HTMLElement>('[data-pause-offscreen]')
if (offscreenGroups.length > 0 && !reduced) {
  const offscreen = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      entry.target.classList.toggle('is-offscreen', !entry.isIntersecting)
    }
  })
  for (const group of offscreenGroups) offscreen.observe(group)
}

const REPO_API = `https://api.github.com/repos/${REPO_SLUG}`
const RELEASE_API = `${REPO_API}/releases/latest`
const LIVE_TIMEOUT_MS = 4000
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

/**
 * Reads a fresh star count from the repo payload.
 * Anything other than a finite number keeps the build value.
 */
function repoStars(value: unknown): number | null {
  if (!isRecord(value)) return null
  const count = value.stargazers_count
  return typeof count === 'number' && Number.isSafeInteger(count) && count >= 0 ? count : null
}

function readNotes(value: unknown) {
  if (!isRecord(value)) return null
  const tag = releaseTag(value.tag_name)
  const date = value.published_at
  const body = value.body
  if (!tag || typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}T/.test(date) || !Number.isFinite(Date.parse(date))) return null
  if (typeof body !== 'string' || !body.trim() || body.length > 500_000) return null
  return { tag_name: tag, published_at: date, body: body.trim() }
}

const panel = document.querySelector<HTMLElement>('.release-notes')
function syncNoteFades() {
  if (!panel) return
  panel.toggleAttribute('data-above', panel.scrollTop > 1)
  panel.toggleAttribute('data-below', panel.scrollHeight - panel.clientHeight - panel.scrollTop > 1)
}

if (panel) {
  panel.addEventListener('scroll', syncNoteFades, { passive: true })
  new ResizeObserver(syncNoteFades).observe(panel)
  void document.fonts.ready.then(syncNoteFades)
}

async function updateNotes(payload: unknown) {
  const live = readNotes(payload)
  const notes = live ?? readNotes(await readLive('notes'))
  if (!notes) return
  const { tag_name: tag, published_at, body } = notes
  const version = 'v' + tag.replace(/^v/, '')
  const date = published_at.slice(0, 10)
  const time = document.querySelector<HTMLTimeElement>('.release-meta time')
  const link = document.querySelector<HTMLAnchorElement>('.release-panel .block-link')
  if (!panel || !time || !link) return
  try {
    // Skip the Markdown chunk entirely when the build already contains this body.
    const digest = crypto.subtle
      ? btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(body)))))
      : ''
    if (!digest || panel.dataset.digest !== digest) {
      const { renderNotes } = await import('../lib/release-markdown')
      const html = renderNotes(body)
      if (!html.trim()) return
      panel.innerHTML = html
      syncNoteFades()
    }
  } catch {
    // A missing parser chunk leaves the server-rendered release intact.
    return
  }
  for (const chip of document.querySelectorAll<HTMLElement>('.hero-version, .release-panel .version-chip')) {
    chip.textContent = version
    chip.hidden = false
  }
  const footer = document.querySelector('[data-footer-version]')
  if (footer) footer.textContent = ' ' + version
  time.dateTime = date
  time.textContent = releaseDate(date)
  link.href = releaseUrl(tag)
  link.hidden = false
  if (live) await saveLive('notes', live)
}

async function resolveInstaller(key: InstallKey, tag: string | null, items: unknown[]) {
  if (tag) {
    for (const item of items) {
      const asset = parseAsset(tag, item)
      if (!asset || !SUFFIX_PATTERNS[key].test(asset.name)) continue
      void saveLive(key, { tag, name: asset.name, size: asset.bytes })
      return asset
    }
  }
  const saved = await readLive(key)
  if (!isRecord(saved)) return null
  const savedTag = releaseTag(saved.tag)
  if (!savedTag || typeof saved.name !== 'string') return null
  const asset = parseAsset(savedTag, {
    name: saved.name, size: saved.size,
    browser_download_url: `${DOWNLOAD_PREFIX}${savedTag}/${saved.name}`,
  })
  return asset && SUFFIX_PATTERNS[key].test(asset.name) ? asset : null
}

/**
 * Fetches one JSON payload with the short timeout.
 * A failure returns null so the build values stay, with no console noise.
 */
async function getJson(url: string): Promise<unknown> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), LIVE_TIMEOUT_MS)
  try {
    const response = await fetch(url, {
      credentials: 'omit',
      cache: 'no-cache',
      signal: controller.signal,
    })
    if (!response.ok) return null
    return (await response.json()) as unknown
  } catch {
    return null
  } finally {
    window.clearTimeout(timer)
  }
}

/**
 * Writes the shared star format into every card link count.
 */
function applyStars(stars: number): void {
  const value = formatStars(stars)
  for (const span of document.querySelectorAll<HTMLElement>('.card-link-stars span')) {
    span.textContent = value
  }
}

// Start before load/idle. A late cache read must never replace a live count.
let hasLiveStars = false
if (document.documentElement.hasAttribute('data-stars-pending')) {
  void readLive('stars').then((data) => {
    const cached = repoStars(data)
    if (!hasLiveStars && cached !== null) applyStars(cached)
    document.documentElement.removeAttribute('data-stars-pending')
  })
}

let liveAssets: InstallAssets | null = null

/**
 * Updates the five install rows already in the DOM, if any.
 */
function applyInstallRows(): void {
  if (!liveAssets) return
  for (const key of INSTALL_KEYS) {
    const asset = liveAssets[key]
    if (!asset) continue
    const row = document.querySelector<HTMLElement>(`[data-install-row="${key}"]`)
    if (!row) continue
    const link = row.querySelector<HTMLAnchorElement>('[data-install-link]')
    if (link) {
      link.href = asset.url
      link.textContent = asset.name
    }
    const text = `${formatBytes(asset.bytes)} download.`
    const size = row.querySelector<HTMLElement>('[data-install-size]')
    if (size) size.textContent = text
    else if (link) {
      const created = document.createElement('p')
      created.dataset.text = ''
      created.dataset.installSize = ''
      created.className = 'text-xs text-fg-2'
      created.textContent = text
      link.after(created)
    }
  }
}

// The install step can arrive later, so the rows apply again when it does.
document.addEventListener('tour:step-inserted', applyInstallRows)

/**
 * Points download links and install rows at the best available assets,
 * then re-runs the platform pick so the visible href follows the device.
 */
function applyRelease(assets: InstallAssets): void {
  const mac = assets.macos?.url
  const windows = assets.windows?.url
  const linux = assets.deb?.url
  for (const link of downloads) {
    if (mac) link.setAttribute('data-href-mac', mac)
    if (windows) link.setAttribute('data-href-windows', windows)
    if (linux) link.setAttribute('data-href-linux', linux)
  }
  selectOs(detectOs())

  liveAssets = assets
  applyInstallRows()
}

/**
 * Fetches both payloads in parallel and applies whichever is valid.
 */
function loadLive(): void {
  void getJson(REPO_API).then(async (data) => {
    const live = repoStars(data)
    if (live === null) return
    hasLiveStars = true
    applyStars(live)
    document.documentElement.removeAttribute('data-stars-pending')
    await saveLive('stars', { stargazers_count: live })
  })
  void getJson(RELEASE_API).then(async (data) => {
    const release = isRecord(data) && !data.draft && !data.prerelease ? data : null
    void updateNotes(release)
    const tag = releaseTag(release?.tag_name)
    const items: unknown[] = Array.isArray(release?.assets) ? release.assets : []
    const assets: InstallAssets = { macos: null, windows: null, deb: null, rpm: null, appimage: null }
    await Promise.all(INSTALL_KEYS.map(async (key) => {
      assets[key] = await resolveInstaller(key, tag, items)
    }))
    applyRelease(assets)
  })
}

// Stay off the load critical path. The idle deadline bounds the wait.
function scheduleLive(): void {
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(() => loadLive(), { timeout: 2000 })
  } else {
    window.setTimeout(loadLive, 1000)
  }
}

if (document.readyState === 'complete') scheduleLive()
else window.addEventListener('load', scheduleLive, { once: true })

export {}
