import './liquid'
import { parseHash } from '../data/flows/hash'
import { asset } from '../lib/asset'
import {
  blurAt,
  CAMERA_DELAY_MS,
  CAMERA_FRAME_STEPS,
  CAMERA_SETTLE_MS,
  cameraProgress,
  DEAD_ZONE,
  LOW_ZOOM_MAX,
  PHONE_ZOOM_MAX,
  READ_MS_BASE,
  READ_MS_PER_WORD,
  TARGET_PADDING,
  TYPE_MS_MAX,
  TYPE_MS_MIN,
  TYPE_MS_PER_CHAR,
  ZOOM_MAX,
  ZOOM_MIN,
} from '../lib/motion-spec'
import { now as clockNow, start as clockStart, stop as clockStop, subscribe } from '../lib/frame-clock'

interface Camera {
  x: number
  y: number
  scale: number
}

const root = document.querySelector<HTMLElement>('[data-flows]')

if (root) {
  const inner = root.querySelector<HTMLElement>('.flows-inner')
  if (!inner) throw new Error('flows markup is missing .flows-inner')

  const topicButtons = [...root.querySelectorAll<HTMLElement>('[data-topics] [data-topic]')]
  const flowButtons = [...root.querySelectorAll<HTMLElement>('[data-flows] button[data-flow]')]
  const flowNavs = [...root.querySelectorAll<HTMLElement>('[data-flows]')]
  const shell = root.querySelector<HTMLElement>('[data-panel]')
  if (!shell) throw new Error('flows markup is missing the tour shell')
  const slidesHost = shell.querySelector<HTMLElement>('[data-slides]')
  if (!slidesHost) throw new Error('flows markup is missing the slide host')
  const staticChrome = shell.querySelector<HTMLElement>('[data-chrome]')
  const badge = shell.querySelector<HTMLElement>('[data-active-label]')
  const badgeSize = shell.querySelector<HTMLElement>('[data-badge-size]')
  let sizedSide: HTMLElement | null = null
  const prev = shell.querySelector<HTMLButtonElement>('[data-prev]')
  const next = shell.querySelector<HTMLButtonElement>('[data-next]')
  const sides = [...root.querySelectorAll<HTMLElement>('[data-side]')]
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const mobile = matchMedia('(max-width: 1023px)')
  const phone = matchMedia('(max-width: 767px)')
  const frame = root.querySelector<HTMLElement>('[data-frame]')

  interface PendingCamera {
    active: HTMLElement
    layer: HTMLElement
    from: Camera
    at: number
  }

  let topic = shell.dataset.topic ?? ''
  let flow = shell.dataset.flow ?? ''
  let side = sides.find((item) => item.dataset.topic === topic && item.dataset.flow === flow) ?? null
  let activeKey = `${topic}/${flow}`
  let index = 0
  let shown = -1
  let lastScreen = ''
  let navSerial = 0
  let playing = false
  let typing = false
  let full = ''
  let typed: HTMLElement | null = null
  let typeMs = 0
  let duration = 0
  let typingStart = 0
  let remaining: HTMLElement | null = null
  let unsubscribe: (() => void) | null = null
  let visible = true
  let request = 0
  let holdTimer: ReturnType<typeof setTimeout> | undefined
  const cameraAnimations = new Map<HTMLElement, Animation>()
  let pendingCamera: PendingCamera | null = null
  let moveEnd = 0
  let holdStart = 0

  // Each step file is fetched once. The promise is the cache entry, so a
  // click during a prefetch waits for the same request instead of fetching twice.
  const stepFiles = new Map<string, Promise<string>>()

  // The scene stylesheet is requested with the first fragment, not at first paint.
  let tourCssLinked = false
  const loadTourCss = (): void => {
    if (tourCssLinked) return
    tourCssLinked = true
    const href = root.dataset.tourCss
    if (!href) return
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = href
    document.head.append(link)
  }

  // Every control is a picture. The hero Download stays the only tab stop.
  // Chrome also makes scroll containers tabbable, so they get -1 too.
  const removeTabStops = (): void => {
    const candidates = document.querySelectorAll<HTMLElement>(
      'a[href], area[href], button, input, select, textarea, summary, iframe, [contenteditable]:not([contenteditable="false"]), [tabindex]',
    )
    for (const control of candidates) {
      if (control.hasAttribute('data-download')) continue
      control.tabIndex = -1
    }
    for (const control of document.querySelectorAll<HTMLElement>('*')) {
      if (control === document.body || control === document.documentElement) continue
      if (control.hasAttribute('data-download') || control.hasAttribute('tabindex')) continue
      const { overflowX, overflowY } = getComputedStyle(control)
      if (!/^(auto|scroll)$/.test(overflowX) && !/^(auto|scroll)$/.test(overflowY)) continue
      control.tabIndex = -1
    }
  }

  removeTabStops()

  const badgeTopic = (button: HTMLElement): string => {
    return button.closest<HTMLElement>('[data-flows]')?.dataset.topic ?? button.dataset.topic ?? ''
  }

  const firstFlowOf = (nextTopic: string): string => {
    return flowButtons.find((button) => badgeTopic(button) === nextTopic)?.dataset.flow ?? ''
  }

  const loadStep = (nextTopic: string, nextFlow: string, stepNumber: number): Promise<string> => {
    const key = `${nextTopic}/${nextFlow}/${stepNumber}`
    const cached = stepFiles.get(key)
    if (cached) return cached

    loadTourCss()
    const url = asset(`flows/${nextTopic}/${nextFlow}/${stepNumber}.html`)
    const pending = fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error(`step fragment ${key} returned ${response.status}`)
        return response.text()
      })
      .catch((error: unknown) => {
        // Drop the entry so a later click retries instead of reusing the failure.
        stepFiles.delete(key)
        throw error
      })
    stepFiles.set(key, pending)
    return pending
  }

  const prefetchStep = (nextTopic: string, nextFlow: string, stepNumber: number): void => {
    if (!nextTopic || !nextFlow || stepNumber < 1) return
    void loadStep(nextTopic, nextFlow, stepNumber).catch((error: unknown) => {
      console.warn(`step prefetch failed for ${nextTopic}/${nextFlow}/${stepNumber}`, error)
    })
  }

  const idle = (run: () => void): void => {
    if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(run, { timeout: 2000 })
    else setTimeout(run, 200)
  }

  const prefetchNextStep = (): void => {
    if (index + 1 >= steps().length) return
    prefetchStep(topic, flow, index + 2)
  }

  const prefetchNextFlow = (): void => {
    const flows = flowButtons.filter((button) => badgeTopic(button) === topic)
    const at = flows.findIndex((button) => button.dataset.flow === flow)
    const next = flows[at + 1]
    if (!next) return
    const nextFlow = next.dataset.flow ?? ''
    idle(() => prefetchStep(topic, nextFlow, 1))
  }

  const injectStep = (html: string, carried: Camera | null = null): HTMLElement => {
    clearCameras()
    pendingCamera = null
    const template = document.createElement('template')
    template.innerHTML = html
    const slide = template.content.querySelector<HTMLElement>('[data-slide]')
    if (!slide) throw new Error(`step fragment for ${topic}/${flow} has no slide`)
    const screen = slide.dataset.screen ?? ''
    const layer = slide.querySelector<HTMLElement>('[data-zoom]')
    // Stage the outgoing camera before the slide enters the DOM so a
    // same-screen app step never paints at rest while stageCamera runs.
    if (
      carried &&
      layer &&
      !mobile.matches &&
      shown >= 0 &&
      lastScreen !== '' &&
      screen === lastScreen &&
      slide.dataset.app === 'true'
    ) {
      applyCamera(layer, carried)
    }
    slidesHost.replaceChildren(slide)
    if (staticChrome) staticChrome.hidden = true
    removeTabStops()
    document.dispatchEvent(new CustomEvent('tour:step-inserted'))
    return slide
  }

  for (const button of topicButtons) {
    const nextTopic = button.dataset.topic ?? ''
    const nextFlow = firstFlowOf(nextTopic)
    const run = (): void => prefetchStep(nextTopic, nextFlow, 1)
    button.addEventListener('pointerenter', run)
    button.addEventListener('focus', run)
  }
  for (const button of flowButtons) {
    const nextTopic = badgeTopic(button)
    const nextFlow = button.dataset.flow ?? ''
    const run = (): void => prefetchStep(nextTopic, nextFlow, 1)
    button.addEventListener('pointerenter', run)
    button.addEventListener('focus', run)
  }

  const find = (selector: string): HTMLElement | null => {
    return side?.querySelector<HTMLElement>(selector) ?? shell.querySelector<HTMLElement>(selector)
  }

  const steps = (): HTMLElement[] => {
    return side ? [...side.querySelectorAll<HTMLElement>('[data-step]')] : []
  }

  const syncToggle = (): void => {
    const button = shell.querySelector<HTMLElement>('[data-toggle]')
    if (!button) return
    button.setAttribute('aria-pressed', String(playing))
    button.textContent = playing ? (button.dataset.pause ?? '') : (button.dataset.play ?? '')
  }

  const toggle = (): void => {
    playing = !playing
    if (playing) {
      holdStart = Math.max(clockNow(), moveEnd)
      if (reduce) scheduleHold()
      else wake()
    } else if (!typing) {
      clearHold()
      sleep()
    }
    syncToggle()
  }

  const wake = (): void => {
    if (reduce || unsubscribe || !visible) return
    unsubscribe = subscribe(onTick)
    clockStart()
  }

  const sleep = (): void => {
    unsubscribe?.()
    unsubscribe = null
    clockStop()
  }

  const clearHold = (): void => {
    clearTimeout(holdTimer)
    holdTimer = undefined
  }

  // Reduced motion keeps the clock paused, so autoplay advances on a plain timer.
  const scheduleHold = (): void => {
    clearHold()
    if (!reduce || !playing || !visible) return
    holdTimer = setTimeout(() => {
      if (!playing || !visible || shown !== index) return
      const list = steps()
      void show((index + 1) % list.length)
    }, duration)
  }

  const onTick = (time: number): void => {
    if (!visible) {
      sleep()
      return
    }

    if (pendingCamera && time >= pendingCamera.at) {
      const pending = pendingCamera
      pendingCamera = null
      const to = computeCamera(pending.active, pending.layer)
      if (to) {
        markZoom(pending.layer, to)
        updateRing(pending.active, pending.layer, to)
        startCamera(pending.layer, pending.from, to)
      }
    }

    if (typing && typed && remaining) {
      const count = Math.min(full.length, 1 + Math.floor(((time - typingStart) / typeMs) * full.length))
      typed.textContent = full.slice(0, count)
      remaining.textContent = full.slice(count)
      typing = count < full.length
      if (!typing) typed.removeAttribute('data-typing')
    }

    if (playing && shown === index && time - holdStart >= duration) {
      const list = steps()
      void show((index + 1) % list.length)
      return
    }

    if (!pendingCamera && !typing && !playing) sleep()
  }

  const focusTarget = (slide: HTMLElement): HTMLElement | null => {
    const targets = slide.querySelectorAll<HTMLElement>('[data-focus-target]')
    return targets[targets.length - 1] ?? null // nested targets resolve to the innermost one
  }

  const REST_CAMERA: Camera = { x: 0, y: 0, scale: 1 }

  /**
   * Reads the camera a slide renders now, in unscaled layer pixels.
   */
  const readCamera = (active: HTMLElement, layer: HTMLElement): Camera | null => {
    const slide = active.getBoundingClientRect()
    const box = layer.getBoundingClientRect()
    if (slide.width === 0 || layer.offsetWidth === 0) return null
    const base = slide.width / active.offsetWidth
    return {
      x: (box.left - slide.left) / base,
      y: (box.top - slide.top) / base,
      scale: box.width / layer.offsetWidth / base,
    }
  }

  /**
   * Frames the focus target inside the visible window, from the live camera.
   */
  const computeCamera = (active: HTMLElement, layer: HTMLElement): Camera | null => {
    const windowEl = layer.closest<HTMLElement>('.tour-window')
    const target = focusTarget(active)
    if (!windowEl || !target) return null
    const slide = active.getBoundingClientRect()
    if (slide.width === 0 || layer.offsetWidth === 0) return null
    const base = slide.width / active.offsetWidth
    const layerBox = layer.getBoundingClientRect()
    const scaleNow = layerBox.width / layer.offsetWidth / base
    if (scaleNow === 0) return null
    const view = windowEl.getBoundingClientRect()
    const box = target.getBoundingClientRect()
    // Target and window in the layer's unscaled coordinates.
    const realW = box.width / base / scaleNow
    const realH = box.height / base / scaleNow
    const realX = (box.left - layerBox.left) / base / scaleNow
    const realY = (box.top - layerBox.top) / base / scaleNow
    const viewX = (view.left - slide.left) / base
    const viewY = (view.top - slide.top) / base
    const viewW = view.width / base
    const viewH = view.height / base
    const fit = Math.min(
      (viewW - TARGET_PADDING * 2) / realW,
      (viewH - TARGET_PADDING * 2) / realH,
    )
    // Small controls need more magnification on a phone. Keep the entire target in view.
    const limit = phone.matches && topic !== 'local' ? PHONE_ZOOM_MAX : ZOOM_MAX
    const scale = Math.min(limit, Math.max(ZOOM_MIN, fit))
    const width = layer.offsetWidth
    const height = layer.offsetHeight
    const idealX = viewX + viewW / 2 - scale * (realX + realW / 2)
    const idealY = viewY + viewH / 2 - scale * (realY + realH / 2)
    // Keep TARGET_PADDING around the target so the ring is never clipped. When
    // the target is larger than the padded frame, keep the layer in view.
    const frameAxis = (
      ideal: number,
      start: number,
      size: number,
      viewStart: number,
      viewSize: number,
      layerSize: number,
    ): number => {
      const min = viewStart + TARGET_PADDING - scale * start
      const max = viewStart + viewSize - TARGET_PADDING - scale * (start + size)
      if (min <= max) return Math.min(max, Math.max(min, ideal))
      return Math.min(viewStart, Math.max(viewStart + viewSize - scale * layerSize, ideal))
    }
    const x = frameAxis(idealX, realX, realW, viewX, viewW, width)
    const y = frameAxis(idealY, realY, realH, viewY, viewH, height)
    return { x, y, scale }
  }

  /**
   * True when the target and its text sit inside the plain box with the ring pad.
   */
  const targetFitsBox = (box: DOMRect, target: HTMLElement): boolean => {
    const targetRect = target.getBoundingClientRect()
    const pad = 8
    const whole =
      targetRect.left >= box.left - 1 &&
      targetRect.top >= box.top - 1 &&
      targetRect.right <= box.right + 1 &&
      targetRect.bottom <= box.bottom + 1
    if (!whole) return false
    const texts = [target, ...target.querySelectorAll<HTMLElement>('*')].filter((element) =>
      [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim()),
    )
    for (const element of texts) {
      const rect = element.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) continue
      if (rect.right <= box.left || rect.left >= box.right) continue
      if (rect.bottom <= box.top || rect.top >= box.bottom) continue
      if (
        rect.left < targetRect.left - pad ||
        rect.right > targetRect.right + pad ||
        rect.top < targetRect.top - pad ||
        rect.bottom > targetRect.bottom + pad
      ) {
        return false
      }
    }
    return true
  }

  /**
   * Plain boxes fill the frame at device size on phones. A scene whose target
   * does not fit at that size falls back to the authored fill.
   */
  const syncPlainSlide = (active: HTMLElement): void => {
    const plain = active.querySelector<HTMLElement>('.tour-plain')
    if (!plain) return
    if (!mobile.matches) {
      plain.style.removeProperty('--tour-plain-inv')
      delete plain.dataset.plainFit
      return
    }
    if (plain.dataset.plainFit === 'done') return
    plain.style.removeProperty('--tour-plain-inv')
    const box = plain.querySelector<HTMLElement>('.tour-plain-box')
    const target = focusTarget(active)
    // A full web page keeps its 640 wide layout, which collides when squeezed.
    const page = plain.querySelector('.tour-ext') !== null
    if (box && target && (page || !targetFitsBox(box.getBoundingClientRect(), target))) {
      const authored = Number(getComputedStyle(plain).getPropertyValue('--tour-plain-w')) || 640
      plain.style.setProperty('--tour-plain-inv', String((frame?.offsetWidth ?? 1590) / authored))
    }
    plain.dataset.plainFit = 'done'
  }

  /**
   * True when the target already sits inside the inner 70% of the frame.
   */
  const insideDeadZone = (active: HTMLElement): boolean => {
    const windowEl = active.closest<HTMLElement>('.tour-window')
    const target = focusTarget(active)
    if (!windowEl || !target) return false
    const view = windowEl.getBoundingClientRect()
    const box = target.getBoundingClientRect()
    const insetX = (view.width * (1 - DEAD_ZONE)) / 2
    const insetY = (view.height * (1 - DEAD_ZONE)) / 2
    return (
      box.left >= view.left + insetX &&
      box.right <= view.right - insetX &&
      box.top >= view.top + insetY &&
      box.bottom <= view.bottom - insetY
    )
  }

  const applyCamera = (layer: HTMLElement, camera: Camera): void => {
    layer.style.transform =
      camera.scale === 1 && camera.x === 0 && camera.y === 0
        ? 'none'
        : `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})`
  }

  const applyBlur = (content: HTMLElement | null, px: number): void => {
    if (!content) return
    if (px > 0.01) content.style.filter = `blur(${px.toFixed(2)}px)`
    else content.style.removeProperty('filter')
  }

  const lerpCamera = (from: Camera, to: Camera, progress: number): Camera => ({
    x: from.x + (to.x - from.x) * progress,
    y: from.y + (to.y - from.y) * progress,
    scale: from.scale + (to.scale - from.scale) * progress,
  })

  const cameraTransform = (camera: Camera): string =>
    `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})`

  const cancelCameraAnimation = (layer: HTMLElement): void => {
    const running = cameraAnimations.get(layer)
    if (!running) return
    cameraAnimations.delete(layer)
    running.cancel()
    layer.style.removeProperty('will-change')
  }

  const clearCameras = (): void => {
    const running = [...cameraAnimations]
    cameraAnimations.clear()
    for (const [layer, animation] of running) {
      animation.cancel()
      layer.style.removeProperty('will-change')
    }
  }

  /**
   * Runs the move on the compositor, with keyframes sampled from cameraProgress.
   * The same animation carries the motion blur, so no clock writes it.
   */
  const startCamera = (layer: HTMLElement, from: Camera, to: Camera): void => {
    cancelCameraAnimation(layer)
    const keyframes: Keyframe[] = []
    for (let at = 0; at <= CAMERA_FRAME_STEPS; at += 1) {
      const t = at / CAMERA_FRAME_STEPS
      const blur = blurAt(t)
      keyframes.push({
        offset: t,
        transform: cameraTransform(lerpCamera(from, to, cameraProgress(t * CAMERA_SETTLE_MS))),
        filter: blur > 0.01 ? `blur(${blur.toFixed(2)}px)` : 'none',
      })
    }
    layer.style.willChange = 'transform, filter'
    const animation = layer.animate(keyframes, {
      duration: CAMERA_SETTLE_MS,
      easing: 'linear',
      fill: 'forwards',
    })
    cameraAnimations.set(layer, animation)
    animation.onfinish = () => {
      if (cameraAnimations.get(layer) !== animation) return
      cameraAnimations.delete(layer)
      applyCamera(layer, to)
      layer.style.removeProperty('filter')
      layer.style.removeProperty('will-change')
      animation.cancel()
    }
    animation.oncancel = () => {
      if (cameraAnimations.get(layer) !== animation) return
      cameraAnimations.delete(layer)
      layer.style.removeProperty('will-change')
    }
  }

  const markZoom = (layer: HTMLElement, camera: Camera): void => {
    layer.dataset.lowZoom = camera.scale <= LOW_ZOOM_MAX ? 'true' : 'false'
  }

  const ringVisible = (svg: SVGSVGElement, visibleRing: boolean): void => {
    if (visibleRing) svg.removeAttribute('hidden')
    else svg.setAttribute('hidden', '')
  }

  /**
   * Places the SVG ring once per step, in the zoom layer's own pixels.
   * The layer transform moves it from here, so no frame reads geometry.
   */
  const updateRing = (active: HTMLElement, layer: HTMLElement, camera: Camera | null): void => {
    const svg = active.querySelector<SVGSVGElement>('[data-ring]')
    const rect = svg?.querySelector<SVGRectElement>('[data-ring-rect]') ?? null
    const target = focusTarget(active)
    if (!svg || !rect || !target || !camera) {
      if (svg) ringVisible(svg, false)
      return
    }
    const slide = active.getBoundingClientRect()
    const box = layer.getBoundingClientRect()
    if (slide.width === 0 || box.width === 0 || active.offsetWidth === 0) {
      ringVisible(svg, false)
      return
    }
    const base = slide.width / active.offsetWidth
    const scaleTotal = box.width / layer.offsetWidth
    if (scaleTotal === 0 || camera.scale === 0) {
      ringVisible(svg, false)
      return
    }
    const targetBox = target.getBoundingClientRect()
    const toLocal = (value: number): number => value / scaleTotal
    const left = toLocal(targetBox.left - box.left)
    const top = toLocal(targetBox.top - box.top)
    const width = toLocal(targetBox.width)
    const height = toLocal(targetBox.height)
    const pad = 8 / (base * camera.scale)
    const targetScale = target.offsetWidth === 0 ? 1 : targetBox.width / target.offsetWidth
    const authoredRadius = parseFloat(getComputedStyle(target).borderTopLeftRadius) || 0
    const radius = (authoredRadius * targetScale) / scaleTotal
    // Shrink the pad on an edge the frame cannot hold so the ring stays whole.
    const viewLeft = -camera.x / camera.scale
    const viewTop = -camera.y / camera.scale
    const viewRight = viewLeft + layer.offsetWidth / camera.scale
    const viewBottom = viewTop + layer.offsetHeight / camera.scale
    const padX = Math.max(0, Math.min(pad, left - viewLeft, viewRight - (left + width)))
    const padY = Math.max(0, Math.min(pad, top - viewTop, viewBottom - (top + height)))
    // A target already past the frame is clamped so the box stays in view.
    const ringLeft = Math.max(left - padX, viewLeft)
    const ringTop = Math.max(top - padY, viewTop)
    const ringRight = Math.min(left + width + padX, viewRight)
    const ringBottom = Math.min(top + height + padY, viewBottom)
    const ringW = Math.max(0, ringRight - ringLeft)
    const ringH = Math.max(0, ringBottom - ringTop)
    const round = Math.max(0, Math.min(radius + pad, ringH / 2, ringW / 2))
    rect.setAttribute('x', String(ringLeft))
    rect.setAttribute('y', String(ringTop))
    rect.setAttribute('width', String(ringW))
    rect.setAttribute('height', String(ringH))
    rect.setAttribute('rx', String(round))
    rect.setAttribute('ry', String(round))
    ringVisible(svg, true)
  }

  /**
   * Frames the new slide. Returns how long autoplay waits for the camera.
   */
  const stageCamera = (carried: Camera | null, sameScreen: boolean, inMotion: boolean): number => {
    pendingCamera = null
    moveEnd = clockNow()
    const active = slidesHost.querySelector<HTMLElement>('[data-slide]')
    const layer = active?.querySelector<HTMLElement>('[data-zoom]') ?? null
    if (!active || !layer) return 0
    const content = layer.querySelector<HTMLElement>('[data-zoom-content]')
    syncPlainSlide(active)
    // Below 1024 the whole window is scaled, so the camera stays at rest.
    if (mobile.matches) {
      // On a phone an app scene jumps straight to its target's final camera.
      if (phone.matches && active.dataset.app === 'true' && focusTarget(active)) {
        void layer.offsetWidth
        const camera = computeCamera(active, layer)
        if (camera) {
          applyCamera(layer, camera)
          applyBlur(content, 0)
          markZoom(layer, camera)
          updateRing(active, layer, camera)
          return 0
        }
      }
      applyCamera(layer, REST_CAMERA)
      applyBlur(content, 0)
      markZoom(layer, REST_CAMERA)
      updateRing(active, layer, REST_CAMERA)
      return 0
    }
    // Plain boxes render at full view. Their ring still marks the target.
    const zooms = active.dataset.app === 'true'
    if (!zooms) {
      applyCamera(layer, REST_CAMERA)
      applyBlur(content, 0)
      markZoom(layer, REST_CAMERA)
      updateRing(active, layer, REST_CAMERA)
      return 0
    }

    const from = sameScreen || inMotion ? (carried ?? REST_CAMERA) : REST_CAMERA
    applyCamera(layer, from)
    applyBlur(content, 0)
    if (!focusTarget(active)) {
      markZoom(layer, from)
      updateRing(active, layer, from)
      return 0
    }
    void layer.offsetWidth

    if (reduce) {
      const camera = computeCamera(active, layer)
      if (camera) {
        applyCamera(layer, camera)
        markZoom(layer, camera)
        updateRing(active, layer, camera)
      }
      return 0
    }

    if (sameScreen && !inMotion && insideDeadZone(active)) {
      markZoom(layer, from)
      updateRing(active, layer, from)
      return 0
    }

    const delay = sameScreen || inMotion ? 0 : CAMERA_DELAY_MS
    if (delay > 0) {
      pendingCamera = { active, layer, from, at: clockNow() + delay }
      moveEnd = clockNow() + delay + CAMERA_SETTLE_MS
      wake()
      return delay + CAMERA_SETTLE_MS
    }

    const to = computeCamera(active, layer)
    if (!to) return 0
    markZoom(layer, to)
    updateRing(active, layer, to)
    startCamera(layer, from, to)
    moveEnd = clockNow() + CAMERA_SETTLE_MS
    wake()
    return CAMERA_SETTLE_MS
  }

  const present = (slide: HTMLElement, targetIndex: number, carried: Camera | null): void => {
    const screen = slide.dataset.screen ?? ''
    const sameScreen = shown >= 0 && lastScreen !== '' && screen === lastScreen
    lastScreen = screen
    shown = targetIndex

    const railSteps = steps()
    const step = railSteps[targetIndex]
    if (!step) return

    railSteps.forEach((item, at) => {
      if (at === targetIndex) item.setAttribute('aria-current', 'step')
      else item.removeAttribute('aria-current')
    })
    const holdDelay = stageCamera(sameScreen ? carried : null, sameScreen, false)
    holdStart = clockNow() + holdDelay

    find('[data-fill]')?.style.setProperty('--tour-progress', String((targetIndex + 1) / railSteps.length))

    // Stack the labels invisibly in one grid cell to reserve the tallest badge.
    if (badgeSize && sizedSide !== side) {
      sizedSide = side
      badgeSize.replaceChildren(...railSteps.map((item) => {
        const label = document.createElement('span')
        label.textContent = item.dataset.label ?? ''
        return label
      }))
    }
    if (badge) badge.textContent = step.dataset.label ?? ''
    if (prev) prev.disabled = targetIndex === 0
    if (next) next.disabled = targetIndex === railSteps.length - 1
    const counter = shell.querySelector<HTMLElement>('[data-count]')
    if (counter) counter.textContent = `${targetIndex + 1} / ${railSteps.length}`

    const need = find('[data-need]')
    const needValue = find('[data-need-value]')
    if (need && needValue) {
      needValue.textContent = step.dataset.need ?? ''
      need.classList.toggle('is-blank', !step.dataset.need)
    }

    full = step.dataset.cap ?? ''
    const words = full.split(/\s+/).filter(Boolean).length
    typeMs = Math.min(TYPE_MS_MAX, Math.max(TYPE_MS_MIN, full.length * TYPE_MS_PER_CHAR))
    const readMs = READ_MS_BASE + words * READ_MS_PER_WORD
    duration = typeMs + readMs
    const sr = find('[data-full]')
    if (sr) sr.textContent = full

    typed = find('[data-typed]')
    remaining = find('[data-remaining]')
    typing = !reduce && !!typed && !!remaining && full.length > 1
    typingStart = clockNow()
    if (typed) {
      typed.textContent = typing ? full.slice(0, 1) : full
      typed.toggleAttribute('data-typing', typing)
    }
    if (remaining) remaining.textContent = typing ? full.slice(1) : ''

    const rail = find('[data-list]')
    if (rail && rail.scrollWidth > rail.clientWidth) {
      const left = step.offsetLeft - (rail.clientWidth - rail.offsetWidth) / 2
      rail.scrollTo({ left: Math.max(0, left), behavior: reduce ? 'auto' : 'smooth' })
    }
    prefetchNextStep()
    prefetchNextFlow()
    wake()
    if (reduce) scheduleHold()
  }

  const show = async (next: number): Promise<void> => {
    const list = steps()
    if (list.length === 0) return
    const targetIndex = Math.min(Math.max(next, 0), list.length - 1)
    index = targetIndex
    const serial = ++navSerial
    const targetTopic = topic
    const targetFlow = flow
    const stepNumber = targetIndex + 1

    // The current slide may be the same screen, so keep its camera as the start.
    const previous = slidesHost.querySelector<HTMLElement>('[data-slide]')
    const previousLayer = previous?.querySelector<HTMLElement>('[data-zoom]') ?? null
    const carried = previous && previousLayer ? readCamera(previous, previousLayer) : null

    let html: string
    try {
      html = await loadStep(targetTopic, targetFlow, stepNumber)
    } catch (error) {
      console.error(`step fragment failed to load for ${targetTopic}/${targetFlow}/${stepNumber}`, error)
      return
    }
    if (serial !== navSerial || targetTopic !== topic || targetFlow !== flow) return

    present(injectStep(html, carried), targetIndex, carried)
  }

  const apply = async (nextTopic: string, nextFlow: string, nextStep: number): Promise<void> => {
    const serial = ++request
    const topicSlug =
      topicButtons.find((button) => button.dataset.topic === nextTopic)?.dataset.topic ??
      topicButtons[0]?.dataset.topic ??
      ''
    const flows = flowButtons.filter((button) => badgeTopic(button) === topicSlug)
    const flowSlug =
      flows.find((button) => button.dataset.flow === nextFlow)?.dataset.flow ?? flows[0]?.dataset.flow ?? ''
    const key = `${topicSlug}/${flowSlug}`
    const changed = key !== activeKey

    topic = topicSlug
    flow = flowSlug
    activeKey = key
    shell.dataset.topic = topic
    shell.dataset.flow = flow

    topicButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.topic === topic))
    })
    flowButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(badgeTopic(button) === topic && button.dataset.flow === flow))
    })
    flowNavs.forEach((nav) => {
      nav.hidden = nav.dataset.topic !== topic
    })

    side = sides.find((item) => item.dataset.topic === topic && item.dataset.flow === flow) ?? null
    sides.forEach((item) => {
      item.hidden = item !== side
    })

    if (changed) {
      playing = false
      clearHold()
      sleep()
      pendingCamera = null
      clearCameras()
      slidesHost.replaceChildren()
      if (staticChrome) staticChrome.hidden = false
      shown = -1
      lastScreen = ''
      syncToggle()
    }

    if (serial !== request) return
    await show(nextStep - 1)
  }

  root.addEventListener('click', (event) => {
    const target = event.target as HTMLElement
    // The tour screen is inert. Only the step list, arrows and play button act.
    if (target.closest('.tour-window')) return
    const stepButton = target.closest<HTMLElement>('[data-step]')
    if (stepButton) {
      if (!side?.contains(stepButton)) return
      const next = steps().indexOf(stepButton)
      if (next < 0) return
      void show(next)
      history.replaceState(null, '', `#${topic}/${flow}/${next + 1}`)
      return
    }

    const toggleButton = target.closest<HTMLElement>('[data-toggle]')
    if (toggleButton) {
      if (toggleButton.closest('[data-panel]') !== shell) return
      toggle()
      return
    }

    const topicButton = target.closest<HTMLElement>('[data-topics] [data-topic]')
    if (topicButton) {
      const next = topicButton.dataset.topic ?? ''
      const nextFlow = firstFlowOf(next)
      history.pushState(null, '', `#${next}${nextFlow ? `/${nextFlow}` : ''}`)
      void apply(next, nextFlow, 0)
      return
    }

    const flowButton = target.closest<HTMLElement>('[data-flows] button[data-flow]')
    if (flowButton) {
      const next = badgeTopic(flowButton)
      const nextFlow = flowButton.dataset.flow ?? ''
      history.pushState(null, '', `#${next}/${nextFlow}`)
      void apply(next, nextFlow, 0)
    }
  })

  const fromHash = async (): Promise<void> => {
    const { topic: nextTopic, flow: nextFlow, step: nextStep } = parseHash(location.hash)
    await apply(nextTopic, nextFlow, nextStep)
  }

  addEventListener('hashchange', () => {
    void fromHash()
  })

  const move = (delta: number): void => {
    const next = index + delta
    if (next < 0 || next >= steps().length) return
    void show(next)
    history.replaceState(null, '', `#${topic}/${flow}/${next + 1}`)
  }

  prev?.addEventListener('click', () => move(-1))
  next?.addEventListener('click', () => move(1))

  // Native vertical panning and pinch zoom cancel the pointer sequence.
  let swipe: { id: number; x: number; y: number } | null = null
  // Give native pinch and pan exclusive control until the page returns to 1x.
  const viewport = window.visualViewport
  const syncPageZoom = (): void => {
    const zoomed = (viewport?.scale ?? 1) > 1.01
    if (zoomed) swipe = null
    document.documentElement.toggleAttribute('data-page-zoom', zoomed)
  }
  viewport?.addEventListener('resize', syncPageZoom, { passive: true })
  syncPageZoom()
  shell.addEventListener('pointerdown', (event) => {
    swipe = null
    if ((viewport?.scale ?? 1) > 1.01 || !phone.matches || !event.isPrimary || event.pointerType !== 'touch') return
    if (!(event.target instanceof Element) || !event.target.closest('.tour-window, .tour-active, .tour-caption')) return
    swipe = { id: event.pointerId, x: event.clientX, y: event.clientY }
  })
  shell.addEventListener('pointercancel', () => { swipe = null })
  shell.addEventListener('pointerup', (event) => {
    const start = swipe
    swipe = null
    if (!start || start.id !== event.pointerId || !phone.matches) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1)
  })

  const isTextEntry = (target: EventTarget | null): boolean => {
    if (!(target instanceof HTMLElement)) return false
    if (target.isContentEditable) return true
    return target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT'
  }

  // A mouse click on a tour control must not leave focus behind. An arrow key
  // would then switch Chrome to keyboard modality and draw the double ring.
  root.addEventListener('mousedown', (event) => {
    const target = event.target
    if (!(target instanceof Element)) return
    if (target.closest('[data-topics] [data-topic], [data-flows] button[data-flow], [data-step], [data-toggle]')) {
      event.preventDefault()
    }
  })

  const blurTourControl = (): void => {
    const active = document.activeElement
    if (active instanceof HTMLElement && active.matches('[data-topic], [data-flow], [data-step], [data-toggle]')) {
      active.blur()
    }
  }

  /*
   * Tour keys follow the section: they work while it is in view, unless focus
   * sits on another control so Space and the arrows keep their native meaning.
   */
  addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return
    if (isTextEntry(event.target)) return

    const isTourFocused = root.contains(document.activeElement)
    if (!isTourFocused && !visible) return
    const target = event.target instanceof Element ? event.target : null
    if (!isTourFocused && target?.closest('a, button, summary, input, textarea, select, [contenteditable]')) return

    if (event.key === ' ') {
      if (event.repeat) return
      event.preventDefault()
      blurTourControl()
      toggle()
      return
    }

    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      blurTourControl()
      move(event.key === 'ArrowLeft' ? -1 : 1)
    }
  })

  /*
   * Plain scenes cancel the window scale on phones, so they render at device
   * size. The inverse is the frame layout width over its shown width.
   */
  const syncPlainScale = (): void => {
    if (!frame) return
    const shown = frame.getBoundingClientRect().width
    if (!mobile.matches || shown === 0) {
      root.style.removeProperty('--tour-plain-inv')
      return
    }
    root.style.setProperty('--tour-plain-inv', String(frame.offsetWidth / shown))
  }

  const relayout = (): void => {
    syncPlainScale()
    pendingCamera = null
    moveEnd = clockNow()
    const active = slidesHost.querySelector<HTMLElement>('[data-slide]')
    const layer = active?.querySelector<HTMLElement>('[data-zoom]') ?? null
    const content = layer?.querySelector<HTMLElement>('[data-zoom-content]') ?? null
    const zooms = active?.dataset.app === 'true'
    const staticPhone = phone.matches
    if (active && layer && (!mobile.matches || staticPhone) && zooms && focusTarget(active)) {
      const camera = computeCamera(active, layer)
      if (camera) {
        markZoom(layer, camera)
        updateRing(active, layer, camera)
        if (reduce || staticPhone) {
          clearCameras()
          applyCamera(layer, camera)
          applyBlur(content, 0)
        } else {
          const from = readCamera(active, layer) ?? REST_CAMERA
          clearCameras()
          applyCamera(layer, from)
          startCamera(layer, from, camera)
          moveEnd = clockNow() + CAMERA_SETTLE_MS
          wake()
        }
      }
    } else if (active && layer) {
      syncPlainSlide(active)
      clearCameras()
      applyCamera(layer, REST_CAMERA)
      applyBlur(content, 0)
      markZoom(layer, REST_CAMERA)
      updateRing(active, layer, REST_CAMERA)
    }
    if (reduce) scheduleHold()
  }

  syncPlainScale()
  // Keep the current slide mounted. Safari toolbar changes only affect height.
  let lastWidth = innerWidth
  addEventListener('resize', () => {
    if (mobile.matches && innerWidth === lastWidth) return
    lastWidth = innerWidth
    relayout()
  }, { passive: true })

  new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? false
    if (visible) {
      if (playing && !typing) {
        holdStart = Math.max(clockNow(), moveEnd)
      }
      wake()
      if (reduce) scheduleHold()
      return
    }
    clearHold()
    sleep()
  }).observe(root)

  const loader = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      loader.disconnect()
      if (location.hash.length > 1 || shown >= 0) return
      void show(index)
    },
    { rootMargin: '1600px 0px' },
  )
  loader.observe(root)

  if (location.hash.length > 1) void fromHash()
}

