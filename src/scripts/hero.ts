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

export {}
