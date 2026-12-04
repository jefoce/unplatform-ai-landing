/**
 * Camera profiler for the built tour page, pasted into the DevTools console.
 * Plays ten moves through the tour's own step buttons and prints the frame rate,
 * distinct camera transforms, long tasks and the frame delta p50 and p95.
 */
;(async () => {
  const side = document.querySelector('[data-side]:not([hidden])')
  const buttons = side ? [...side.querySelectorAll('[data-step]')] : []
  if (buttons.length < 2) {
    console.warn('measure-camera: no tour steps found on this page')
    return null
  }

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
  const layer = () => {
    const visible = [...document.querySelectorAll('[data-slide]')].find((slide) => !slide.hidden)
    return visible ? visible.querySelector('[data-zoom]') : null
  }
  const transform = () => {
    const target = layer()
    if (!target) return 'none'
    return getComputedStyle(target).transform
  }

  const frames = []
  const samples = []
  const longTasks = []
  let running = true

  const observer = 'PerformanceObserver' in window
    ? new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.duration > 50) longTasks.push({ start: entry.startTime, duration: entry.duration })
        }
      })
    : null
  try {
    observer?.observe({ entryTypes: ['longtask'] })
  } catch {
    // Long task entries are not reported in every Chrome build.
  }

  const sample = (time) => {
    if (!running) return
    frames.push(time)
    samples.push({ time, transform: transform() })
    requestAnimationFrame(sample)
  }

  const start = performance.now()
  requestAnimationFrame(sample)

  let index = buttons.findIndex((button) => button.getAttribute('aria-current') === 'step')
  for (let move = 0; move < 10; move += 1) {
    index = (index + 1) % buttons.length
    buttons[index].click()
    await sleep(1000)
  }

  running = false
  await sleep(50)
  observer?.disconnect()

  const finish = performance.now()
  const seconds = new Map()
  for (const entry of samples) {
    const second = Math.floor((entry.time - start) / 1000)
    const bucket = seconds.get(second) ?? { frames: 0, transforms: new Set() }
    bucket.frames += 1
    bucket.transforms.add(entry.transform)
    seconds.set(second, bucket)
  }

  const deltas = []
  for (let at = 1; at < frames.length; at += 1) deltas.push(frames[at] - frames[at - 1])
  deltas.sort((a, b) => a - b)
  const percentile = (fraction) => {
    if (deltas.length === 0) return null
    return deltas[Math.min(deltas.length - 1, Math.floor(fraction * deltas.length))]
  }

  console.log(`measure-camera: 10 moves in ${Math.round(finish - start)} ms`)
  for (const [second, bucket] of [...seconds].sort((a, b) => a[0] - b[0])) {
    console.log(`  second ${second}: ${bucket.frames} rAF, ${bucket.transforms.size} distinct transforms`)
  }
  console.log(`  frame delta p50 ${percentile(0.5)} ms, p95 ${percentile(0.95)} ms`)
  console.log(`  long tasks over 50 ms: ${longTasks.length}`)
  for (const task of longTasks) {
    console.log(`    ${task.duration.toFixed(1)} ms at ${Math.round(task.start)} ms`)
  }

  return {
    moves: 10,
    seconds: [...seconds].map(([second, bucket]) => ({
      second,
      frames: bucket.frames,
      transforms: bucket.transforms.size,
    })),
    p50: percentile(0.5),
    p95: percentile(0.95),
    longTasks,
  }
})()
