/**
 * Renders the ComfyUI loop frame by frame through the debug Chrome on CDP.
 * Seeks every Web Animation per frame so the output is deterministic.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { withPage } from '../lib/cdp.ts'

const CDP = process.env.CDP_URL ?? 'http://127.0.0.1:9222'
const PREVIEW = process.env.PREVIEW_URL ?? 'http://127.0.0.1:4321'
const OUT = process.env.FRAMES_DIR ?? `${process.env.TMPDIR ?? '/tmp'}/review6/frames`
const FPS = Number(process.env.FPS ?? 30)
const WIDTH = 1200
const HEIGHT = 920
const SCALE = 2

interface Timing {
  count: number
  duration: number
}

/**
 * Turns a hex token from the built page into CDP channel values.
 * Throws when the token is not a 3 or 6 digit hex colour.
 */
function parseHex(hex: string): { r: number; g: number; b: number } {
  const value = hex.replace('#', '')
  const full = value.length === 3 ? [...value].map((channel) => channel + channel).join('') : value
  if (!/^[0-9a-f]{6}$/i.test(full)) throw new Error(`--color-page-2 is not a hex colour: ${hex}`)
  return { r: parseInt(full.slice(0, 2), 16), g: parseInt(full.slice(2, 4), 16), b: parseInt(full.slice(4, 6), 16) }
}

const TIMING = `(() => {
  const animations = document.getAnimations()
  let duration = 0
  for (const animation of animations) {
    const value = Number(animation.effect?.getComputedTiming().duration ?? 0)
    if (Number.isFinite(value)) duration = Math.max(duration, value)
  }
  return { count: animations.length, duration }
})()`

const seek = (ms: number): string => `(async () => {
  const animations = document.getAnimations()
  for (const animation of animations) {
    animation.pause()
    animation.currentTime = ${ms}
  }
  await Promise.all(animations.map((animation) => animation.ready))
  return animations.length
})()`

async function main(): Promise<void> {
  mkdirSync(OUT, { recursive: true })
  await withPage(CDP, async (page) => {
    await page.send('Emulation.setDeviceMetricsOverride', {
      width: WIDTH,
      height: HEIGHT,
      deviceScaleFactor: SCALE,
      mobile: false,
    })
    await page.goto(`${PREVIEW}/`, WIDTH, HEIGHT)
    const pageColor = await page.evaluate<string>(`(async () => {
      for (let attempt = 0; attempt < 20; attempt += 1) {
        const value = getComputedStyle(document.documentElement).getPropertyValue('--color-page-2').trim()
        if (value) return value
        await new Promise((resolve) => setTimeout(resolve, 50))
      }
      return ''
    })()`)
    await page.send('Emulation.setDefaultBackgroundColorOverride', {
      color: { ...parseHex(pageColor), a: 1 },
    })
    await page.goto(`${PREVIEW}/app/hero/comfyui-hero.svg`, WIDTH, HEIGHT)
    // Do not bake the display's wide-gamut RGB values into sRGB video frames.
    if (await page.evaluate<boolean>("matchMedia('(color-gamut: p3)').matches")) {
      throw new Error('Launch capture Chrome with --force-color-profile=srgb')
    }
    const timing = await page.evaluate<Timing>(TIMING)
    const frames = Math.round((timing.duration / 1000) * FPS)
    console.log(`anims: ${timing.count}, duration: ${timing.duration} ms, fps: ${FPS}, frames: ${frames}`)
    let bytes = 0
    const started = Date.now()
    for (let index = 0; index < frames; index += 1) {
      await page.evaluate(seek((index / FPS) * 1000))
      const shot = await page.send<{ data: string }>('Page.captureScreenshot', {
        format: 'png',
        fromSurface: true,
        captureBeyondViewport: false,
      })
      const data = Buffer.from(shot.data, 'base64')
      writeFileSync(join(OUT, `frame-${String(index).padStart(5, '0')}.png`), data)
      bytes += data.length
    }
    const seconds = ((Date.now() - started) / 1000).toFixed(1)
    console.log(`rendered ${frames} frames, ${(bytes / 1024 / 1024).toFixed(1)} MiB in ${seconds} s`)
    console.log(`frames dir: ${OUT}`)
  })
}

await main()
