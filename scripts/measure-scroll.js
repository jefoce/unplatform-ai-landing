/**
 * Scroll profiler for the built landing page, pasted into the DevTools console.
 * Scrolls top to bottom at 1500 px/s three times and prints frame deltas, long
 * tasks, CLS, section enter-to-paint times, DOM counts and animation costs.
 */
;(async () => {
  const SPEED = 1500
  const PASSES = 3
  const SETTLE = 350
  const MAX_RUN = 60000

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
  const round = (value) => (value == null ? null : Math.round(value * 10) / 10)

  const percentile = (values, fraction) => {
    if (values.length === 0) return null
    const sorted = [...values].sort((a, b) => a - b)
    return sorted[Math.min(sorted.length - 1, Math.floor(fraction * sorted.length))]
  }

  const countNodes = () => document.getElementsByTagName('*').length

  const waitFor = async (test, timeout) => {
    const started = performance.now()
    while (performance.now() - started < timeout) {
      if (test()) return true
      await sleep(50)
    }
    return test()
  }

  const sectionList = () => {
    const found = [
      { key: 'releases', el: document.querySelector('section.releases') },
      { key: 'tour', el: document.querySelector('#tour') },
      { key: 'comfy', el: document.querySelector('#comfy-title')?.closest('section') ?? null },
      { key: 'faq', el: document.querySelector('#faq') },
      { key: 'footer', el: document.querySelector('#footer') },
    ]
    return found.filter((entry) => entry.el)
  }

  const sections = sectionList()
  const flowLoaded = () => document.querySelector('[data-panel] [data-slides] [data-slide]') !== null

  const html = document.documentElement
  const originalScroll = window.scrollY
  const originalBehavior = html.style.scrollBehavior
  html.style.scrollBehavior = 'auto'

  const results = {
    viewport: { width: window.innerWidth, height: window.innerHeight, dpr: window.devicePixelRatio },
    passes: [],
    frames: { count: 0, p50: null, p95: null, max: null },
    longTasks: { count: 0, totalMs: 0, maxMs: 0 },
    sections: {},
    cls: 0,
    backdropFilter: 0,
    runningAnimations: 0,
    infiniteAnimations: 0,
    willChange: 0,
    dom: { top: 0, tour: 0, faq: 0 },
    flowLoaded: false,
  }

  // Load one flow at the tour and read the DOM counts before the timed passes.
  window.scrollTo(0, 0)
  await sleep(SETTLE)
  results.dom.top = countNodes()

  const tourEl = sections.find((entry) => entry.key === 'tour')
  if (tourEl) tourEl.el.scrollIntoView({ block: 'start', behavior: 'instant' })
  results.flowLoaded = await waitFor(flowLoaded, 4000)
  await sleep(SETTLE)
  results.dom.tour = countNodes()

  const faqEl = sections.find((entry) => entry.key === 'faq')
  if (faqEl) faqEl.el.scrollIntoView({ block: 'start', behavior: 'instant' })
  await sleep(SETTLE)
  results.dom.faq = countNodes()

  window.scrollTo(0, 0)
  await sleep(SETTLE)

  const observe = (type, onEntry) => {
    if (!('PerformanceObserver' in window)) return null
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) onEntry(entry)
    })
    try {
      observer.observe({ type })
    } catch {
      try {
        observer.observe({ entryTypes: [type] })
      } catch {
        observer.disconnect()
        return null
      }
    }
    return observer
  }

  let cls = 0
  const clsObserver = observe('layout-shift', (entry) => {
    if (!entry.hadRecentInput) cls += entry.value
  })

  const longTasks = []
  const longObserver = observe('longtask', (entry) => longTasks.push(entry.duration))

  const runPass = async () => {
    window.scrollTo(0, 0)
    await sleep(SETTLE)

    const enter = new Map()
    const painted = new Map()
    const frameTimes = []

    await new Promise((resolve) => {
      let startT = null
      const tick = (time) => {
        if (startT === null) startT = time
        frameTimes.push(time)

        const maxScroll = Math.max(
          0,
          Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) - window.innerHeight,
        )
        const wanted = ((time - startT) / 1000) * SPEED
        const y = Math.min(maxScroll, wanted)
        window.scrollTo(0, y)

        for (const entry of sections) {
          const key = entry.key
          if (painted.has(key)) continue
          const rect = entry.el.getBoundingClientRect()
          const top = Math.max(0, rect.top)
          const bottom = Math.min(window.innerHeight, rect.bottom)
          if (!enter.has(key) && rect.top <= window.innerHeight && rect.bottom > 0) enter.set(key, time)
          if (!enter.has(key)) continue
          if (bottom <= top) continue
          const left = Math.max(0, rect.left)
          const right = Math.min(window.innerWidth, rect.right)
          if (right <= left) continue
          const node = document.elementFromPoint((left + right) / 2, (top + bottom) / 2)
          if (node && entry.el.contains(node)) painted.set(key, time)
        }

        const reachedBottom = wanted >= maxScroll
        if (reachedBottom || time - startT >= MAX_RUN) {
          resolve()
          return
        }
        requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })

    const deltas = []
    for (let at = 1; at < frameTimes.length; at += 1) deltas.push(frameTimes[at] - frameTimes[at - 1])

    const sectionTimes = {}
    for (const entry of sections) {
      const started = enter.get(entry.key)
      const done = painted.get(entry.key)
      sectionTimes[entry.key] = started != null && done != null ? done - started : null
    }

    return { deltas, frameCount: frameTimes.length, sections: sectionTimes }
  }

  const allDeltas = []
  for (let pass = 0; pass < PASSES; pass += 1) {
    const run = await runPass()
    allDeltas.push(...run.deltas)
    results.passes.push({
      frames: {
        count: run.frameCount,
        p50: percentile(run.deltas, 0.5),
        p95: percentile(run.deltas, 0.95),
        max: run.deltas.length === 0 ? null : Math.max(...run.deltas),
      },
      sections: run.sections,
    })
    await sleep(SETTLE)
  }

  clsObserver?.disconnect()
  longObserver?.disconnect()
  results.cls = round(cls)

  results.frames.count = results.passes.reduce((sum, pass) => sum + pass.frames.count, 0)
  results.frames.p50 = percentile(allDeltas, 0.5)
  results.frames.p95 = percentile(allDeltas, 0.95)
  results.frames.max = allDeltas.length === 0 ? null : Math.max(...allDeltas)

  results.longTasks.count = longTasks.length
  results.longTasks.totalMs = round(longTasks.reduce((sum, duration) => sum + duration, 0))
  results.longTasks.maxMs = round(longTasks.length === 0 ? 0 : Math.max(...longTasks))

  for (const entry of sections) {
    const perPass = results.passes.map((pass) => pass.sections[entry.key])
    const present = perPass.filter((value) => value != null)
    results.sections[entry.key] = { passes: perPass.map(round), p50: round(percentile(present, 0.5)) }
  }

  for (const element of document.querySelectorAll('*')) {
    const style = getComputedStyle(element)
    const blur = style.backdropFilter || style.webkitBackdropFilter || 'none'
    if (blur && blur !== 'none') results.backdropFilter += 1
    const willChange = style.willChange
    if (willChange && willChange !== 'auto' && willChange !== 'normal') results.willChange += 1
  }

  if (typeof document.getAnimations === 'function') {
    for (const animation of document.getAnimations()) {
      if (animation.playState === 'running') results.runningAnimations += 1
      const timing = animation.effect && typeof animation.effect.getComputedTiming === 'function'
        ? animation.effect.getComputedTiming()
        : null
      if (timing && timing.iterations === Infinity) results.infiniteAnimations += 1
    }
  }

  html.style.scrollBehavior = originalBehavior
  window.scrollTo(0, originalScroll)

  const forJson = {
    ...results,
    passes: results.passes.map((pass) => ({
      frames: {
        count: pass.frames.count,
        p50: round(pass.frames.p50),
        p95: round(pass.frames.p95),
        max: round(pass.frames.max),
      },
      sections: Object.fromEntries(Object.entries(pass.sections).map(([key, value]) => [key, round(value)])),
    })),
    frames: {
      count: results.frames.count,
      p50: round(results.frames.p50),
      p95: round(results.frames.p95),
      max: round(results.frames.max),
    },
  }

  console.log('measure-scroll ' + JSON.stringify(forJson))
  console.table(
    forJson.passes.map((pass, index) => ({
      pass: index + 1,
      frames: pass.frames.count,
      p50: pass.frames.p50,
      p95: pass.frames.p95,
      max: pass.frames.max,
    })),
  )

  return forJson
})()
