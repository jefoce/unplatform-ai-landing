/**
 * One fixed-step clock for the tour's frame path.
 * Steps at 30 Hz, drops late frames instead of catching up, and pauses when the
 * document is hidden or reduced motion is requested.
 */

export type ClockStep = (now: number) => void

const STEP_MS = 1000 / 30

const steps: ClockStep[] = []
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
let frame = 0
let running = false
let last = 0
let accumulator = 0
let elapsed = 0

const isPaused = (): boolean => document.hidden || reduce.matches

const loop = (timestamp: number): void => {
  frame = 0
  if (!running || isPaused()) return
  const delta = last === 0 ? 0 : timestamp - last
  last = timestamp
  accumulator += delta
  if (accumulator >= STEP_MS) {
    // Run one step and drop the rest, so a late frame never catches up.
    accumulator %= STEP_MS
    elapsed += STEP_MS
    for (let at = 0; at < steps.length; at += 1) steps[at](elapsed)
  }
  if (running) frame = requestAnimationFrame(loop)
}

/**
 * Resumes the clock when it can run and has a subscriber.
 */
export const start = (): void => {
  if (running || steps.length === 0 || isPaused()) return
  running = true
  last = 0
  accumulator = 0
  frame = requestAnimationFrame(loop)
}

/**
 * Stops the clock without dropping subscribers.
 */
export const stop = (): void => {
  running = false
  last = 0
  if (frame !== 0) cancelAnimationFrame(frame)
  frame = 0
}

/**
 * Current logical time in ms. It only moves on a step, so it pauses with the clock.
 */
export const now = (): number => elapsed

/**
 * Adds a step callback. Returns the function that removes it.
 * The clock stops itself when the last subscriber leaves.
 */
export const subscribe = (step: ClockStep): (() => void) => {
  steps.push(step)
  start()
  return () => {
    const at = steps.indexOf(step)
    if (at >= 0) steps.splice(at, 1)
    if (steps.length === 0) stop()
  }
}

const onVisibility = (): void => {
  if (isPaused()) stop()
  else start()
}

const onReduce = (): void => {
  if (isPaused()) stop()
  else start()
}

document.addEventListener('visibilitychange', onVisibility)
reduce.addEventListener('change', onReduce)
