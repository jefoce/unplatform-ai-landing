/**
 * Camera numbers shared with the demo video pipeline.
 * The move is an ease-in-out whose velocity is zero at both ends.
 */

export const ZOOM_MIN = 1
export const ZOOM_MAX = 2.2
export const PHONE_ZOOM_MAX = 4.5

/**
 * Promotion ceiling, not a framing zoom value. At or below it the blurred
 * content keeps its will-change hint, above it the layer is too large.
 */
export const LOW_ZOOM_MAX = 1.5

/**
 * Fraction of the frame that a new target must leave before the camera moves.
 */
export const DEAD_ZONE = 0.7

/**
 * Padding around the target inside the framed view, in layer pixels.
 */
export const TARGET_PADDING = 32

/**
 * Time a new screen sits at full view before its camera zooms in.
 */
export const CAMERA_DELAY_MS = 300

/**
 * Typing pace and bounds for one caption, in milliseconds.
 */
export const TYPE_MS_PER_CHAR = 1000 / 30
export const TYPE_MS_MIN = 300
export const TYPE_MS_MAX = 3200

/**
 * Reading hold after the caption has typed, in milliseconds.
 */
export const READ_MS_BASE = 600
export const READ_MS_PER_WORD = 220

/**
 * The move lasts 600 ms, exactly 18 steps of the 30 Hz tour clock.
 */
export const CAMERA_SETTLE_MS = 600

/**
 * Peak motion blur during a camera move, in layer pixels.
 */
export const CAMERA_BLUR_MAX = 1.6

// Ease-in-out cubic. Its derivative is zero at both ends and peaks at the middle.
const easeInOut = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

/**
 * Eased position at elapsed ms, 0 to 1.
 * The compositor animation samples it, so the layer follows this exact curve.
 */
export const cameraProgress = (elapsedMs: number): number => {
  const t = Math.min(1, Math.max(0, elapsedMs / CAMERA_SETTLE_MS))
  return easeInOut(t)
}

/**
 * Keyframes that carry the eased move to the compositor.
 * More steps would not be visible at the 600 ms settle.
 */
export const CAMERA_FRAME_STEPS = 60

const BLUR_STOPS = 8
const blurSpeeds = Array.from({ length: BLUR_STOPS }, (_, at) => {
  if (at === 0 || at === BLUR_STOPS - 1) return 0
  const ms = (at / (BLUR_STOPS - 1)) * CAMERA_SETTLE_MS
  return cameraProgress(ms + 1) - cameraProgress(ms)
})
const blurPeak = Math.max(...blurSpeeds)
const blurSamples = blurSpeeds.map((speed) => (speed / blurPeak) * CAMERA_BLUR_MAX)

/**
 * Motion blur in px at a normalized time over the settle, 0 at both ends.
 * The same eight samples the old keyframe animation used.
 */
export const blurAt = (progress: number): number => {
  const stops = Math.min(1, Math.max(0, progress)) * (BLUR_STOPS - 1)
  const at = Math.floor(stops)
  const next = Math.min(BLUR_STOPS - 1, at + 1)
  return blurSamples[at] + (blurSamples[next] - blurSamples[at]) * (stops - at)
}

