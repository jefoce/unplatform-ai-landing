import {
  DOWNLOAD_PREFIX,
  INSTALL_KEYS,
  REPO_SLUG,
  formatBytes,
  formatStars,
  matchInstallAssets,
  type AssetLink,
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
const TAG = /^v?(\d+\.\d+\.\d+)$/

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
  return typeof count === 'number' && Number.isFinite(count) ? count : null
}

/**
 * Reads the latest release and maps its assets to the install rows.
 * The update is all or nothing, so a partial asset set keeps the build values.
 */
function liveRelease(value: unknown): { version: string; assets: InstallAssets } | null {
  if (!isRecord(value) || typeof value.tag_name !== 'string') return null
  const match = TAG.exec(value.tag_name.trim())
  if (!match || !Array.isArray(value.assets)) return null

  const links: AssetLink[] = []
  for (const item of value.assets) {
    if (!isRecord(item)) continue
    const { name, size, browser_download_url: url } = item
    if (typeof name !== 'string') continue
    if (typeof size !== 'number' || !Number.isFinite(size)) continue
    if (typeof url !== 'string' || !url.startsWith(DOWNLOAD_PREFIX)) continue
    links.push({ name, bytes: size, url })
  }

  const assets = matchInstallAssets(links)
  if (INSTALL_KEYS.some((key) => !assets[key])) return null
  return { version: match[1], assets }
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
 * Points version, download links and install rows at the live release,
 * then re-runs the platform pick so the visible href follows the device.
 */
function applyRelease(version: string, assets: InstallAssets): void {
  const versionEl = document.querySelector<HTMLElement>('.hero-version')
  if (versionEl) versionEl.textContent = `v${version}`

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
  void Promise.all([getJson(REPO_API), getJson(RELEASE_API)]).then(([repo, release]) => {
    const stars = repoStars(repo)
    if (stars !== null) applyStars(stars)
    const latest = liveRelease(release)
    if (latest) applyRelease(latest.version, latest.assets)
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
