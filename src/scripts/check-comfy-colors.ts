/**
 * Compares the ComfyUI video and poster variants with the SVG at frame zero.
 * Chrome seeks the video to zero, draws it on a canvas and samples the same
 * 20 flat points as the frame. Fails when a channel is more than 6 off.
 */
import sharp from 'sharp'
import { assertFreshPreview, withPage } from '../lib/cdp.ts'

const CDP = process.env.CDP_URL ?? 'http://127.0.0.1:9222'
const PREVIEW = process.env.PREVIEW_URL ?? 'http://127.0.0.1:4321'
const WIDTH = 1872
const HEIGHT = 1436
const FRAME_WIDTH = 1200
const FRAME_HEIGHT = 920
const POINTS = 20
const THRESHOLD = 6

interface Rgb {
  r: number
  g: number
  b: number
}

interface Point extends Rgb {
  x: number
  y: number
}

const SEEK_ZERO = `(async () => {
  const animations = document.getAnimations()
  for (const animation of animations) {
    animation.pause()
    animation.currentTime = 0
  }
  await Promise.all(animations.map((animation) => animation.ready))
  return animations.length
})()`

/**
 * Turns a hex token from the built page into CDP channel values.
 * Throws when the token is not a 3 or 6 digit hex colour.
 */
function parseHex(hex: string): Rgb {
  const value = hex.replace('#', '')
  const full = value.length === 3 ? [...value].map((channel) => channel + channel).join('') : value
  if (!/^[0-9a-f]{6}$/i.test(full)) throw new Error(`--color-page-2 is not a hex colour: ${hex}`)
  return { r: parseInt(full.slice(0, 2), 16), g: parseInt(full.slice(2, 4), 16), b: parseInt(full.slice(4, 6), 16) }
}

// Picks one point per cell where a 9 by 9 box is one colour. The most saturated
// candidate wins so the accent and node title bars are compared, not just fills.
function pickFlatPoints(raw: Buffer, width: number, height: number): Point[] {
  const half = 4
  const step = 6
  const cols = 5
  const rows = 4
  const cellW = width / cols
  const cellH = height / rows
  const best = new Map<number, Point & { distance: number; saturation: number }>()
  for (let y = half; y < height - half; y += step) {
    for (let x = half; x < width - half; x += step) {
      const i = (y * width + x) * 3
      const r = raw[i] ?? 0
      const g = raw[i + 1] ?? 0
      const b = raw[i + 2] ?? 0
      let flat = true
      for (let dy = -half; dy <= half && flat; dy += 1) {
        for (let dx = -half; dx <= half; dx += 1) {
          const j = ((y + dy) * width + (x + dx)) * 3
          if (raw[j] !== r || raw[j + 1] !== g || raw[j + 2] !== b) {
            flat = false
            break
          }
        }
      }
      if (!flat) continue
      const col = Math.min(cols - 1, Math.floor(x / cellW))
      const row = Math.min(rows - 1, Math.floor(y / cellH))
      const key = row * cols + col
      const distance = (x - (col + 0.5) * cellW) ** 2 + (y - (row + 0.5) * cellH) ** 2
      const saturation = Math.max(r, g, b) - Math.min(r, g, b)
      const current = best.get(key)
      const better =
        !current ||
        saturation > current.saturation ||
        (saturation === current.saturation && distance < current.distance)
      if (better) best.set(key, { x, y, r, g, b, distance, saturation })
    }
  }
  return [...best.values()].map(({ x, y, r, g, b }) => ({ x, y, r, g, b }))
}

const SAMPLE = (points: Point[], file: string): string => `(async () => {
  const points = ${JSON.stringify(points)}
  const video = document.createElementNS('http://www.w3.org/1999/xhtml', 'video')
  video.muted = true
  video.playsInline = true
  video.preload = 'auto'
  video.style.cssText = 'position:fixed;inset:0;opacity:0;pointer-events:none'
  document.body.append(video)
  const response = await fetch('${PREVIEW}/app/comfy/${file}')
  if (!response.ok) throw new Error('video fetch ' + response.status)
  video.src = URL.createObjectURL(await response.blob())
  const started = video.play()
  started.catch(() => {})
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      const error = video.error
      reject(new Error('video decode timed out: ' + (error ? error.code + ' ' + error.message : 'no error')))
    }, 10000)
    video.addEventListener('loadeddata', () => {
      clearTimeout(timer)
      resolve()
    }, { once: true })
    video.addEventListener('error', () => {
      clearTimeout(timer)
      const error = video.error
      reject(new Error('video decode failed: ' + (error ? error.code + ' ' + error.message : 'unknown')))
    }, { once: true })
    video.load()
  })
  video.pause()
  video.currentTime = 0
  await new Promise((resolve) => {
    if (video.readyState >= 2) resolve()
    else video.addEventListener('seeked', resolve, { once: true })
    setTimeout(resolve, 1500)
  })
  await new Promise((resolve) => setTimeout(resolve, 100))
  const canvas = document.createElementNS('http://www.w3.org/1999/xhtml', 'canvas')
  canvas.width = ${WIDTH}
  canvas.height = ${HEIGHT}
  const context = canvas.getContext('2d', { colorSpace: 'srgb' })
  if (!context) throw new Error('no 2d context')
  context.drawImage(video, 0, 0, ${WIDTH}, ${HEIGHT})
  video.remove()
  URL.revokeObjectURL(video.src)
  return points.map(({ x, y }) => {
    const data = context.getImageData(x, y, 1, 1).data
    return [data[0], data[1], data[2]]
  })
})()`

async function main(): Promise<void> {
  await assertFreshPreview(PREVIEW)
  await withPage(CDP, async (page) => {
    await page.send('Emulation.setDeviceMetricsOverride', {
      width: FRAME_WIDTH,
      height: FRAME_HEIGHT,
      deviceScaleFactor: 2,
      mobile: false,
    })
    await page.goto(`${PREVIEW}/`, FRAME_WIDTH, FRAME_HEIGHT)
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
    await page.goto(`${PREVIEW}/app/hero/comfyui-hero.svg`, FRAME_WIDTH, FRAME_HEIGHT)
    await page.evaluate(SEEK_ZERO)
    const shot = await page.send<{ data: string }>('Page.captureScreenshot', {
      format: 'png',
      fromSurface: true,
      captureBeyondViewport: false,
    })
    const { data, info } = await sharp(Buffer.from(shot.data, 'base64'))
      .resize(WIDTH, HEIGHT, { fit: 'fill', kernel: 'lanczos3' })
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })
    if (info.width !== WIDTH || info.height !== HEIGHT) {
      throw new Error(`frame is ${info.width}x${info.height}, expected ${WIDTH}x${HEIGHT}`)
    }
    const points = pickFlatPoints(data, WIDTH, HEIGHT)
    if (points.length < POINTS) throw new Error(`found ${points.length} flat points, need ${POINTS}`)
    await page.goto(`${PREVIEW}/`, FRAME_WIDTH, FRAME_HEIGHT)
    await page.send('Page.bringToFront')
    const files = ['1x', '2x'].flatMap(size => [
      `comfy-loop-${size}.webm`, `comfy-loop-${size}.mp4`, `comfy-loop-poster-${size}.avif`,
    ])
    for (const file of files) {
      console.log(file)
      const sampled = file.endsWith('.avif')
        ? await page.evaluate<number[][]>(`(async () => {
            const image = new Image()
            image.src = '/app/comfy/${file}'
            await image.decode()
            const canvas = document.createElement('canvas')
            canvas.width = ${WIDTH}
            canvas.height = ${HEIGHT}
            const ctx = canvas.getContext('2d', { colorSpace: 'srgb' })
            ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
            return ${JSON.stringify(points)}.map(({ x, y }) => Array.from(ctx.getImageData(x,y,1,1).data))
          })()`)
        : await page.evaluate<number[][]>(SAMPLE(points, file))
      let maxR = 0
      let maxG = 0
      let maxB = 0
      console.log('  #     x     y   frame          video          dR dG dB')
      for (const [index, point] of points.entries()) {
        const value = sampled[index]
        if (!value || value.length < 3) throw new Error('Missing decoded colour sample')
        const [vr, vg, vb] = value
        const dr = Math.abs(point.r - vr)
        const dg = Math.abs(point.g - vg)
        const db = Math.abs(point.b - vb)
        maxR = Math.max(maxR, dr)
        maxG = Math.max(maxG, dg)
        maxB = Math.max(maxB, db)
        const frame = `${point.r},${point.g},${point.b}`.padEnd(13)
        const video = `${vr},${vg},${vb}`.padEnd(13)
        console.log(
          `${String(index + 1).padStart(3)} ${String(point.x).padStart(5)} ${String(point.y).padStart(5)}   ${frame} ${video} ${String(dr).padStart(2)} ${String(dg).padStart(2)} ${String(db).padStart(2)}`,
        )
      }
      const max = Math.max(maxR, maxG, maxB)
      console.log(`points: ${points.length}, max delta r ${maxR}, g ${maxG}, b ${maxB}, overall ${max}`)
      if (max > THRESHOLD) {
        console.log(`fail: max channel delta ${max} is over ${THRESHOLD}`)
        process.exitCode = 1
      } else {
        console.log(`pass: every channel within ${THRESHOLD}`)
      }
    }
  }, { newWindow: true })
}

await main()
