import { mkdir, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import sharp from 'sharp'

const WIDTH = 1280
const HEIGHT = 800
const GAP = 24
// Antialiasing and image compression move single channels a little. Only a
// larger delta counts as a real difference.
const MAX_DELTA = 16

const args = process.argv.slice(2)
const paths = args.filter((arg) => !arg.startsWith('--'))
const outArg = args.find((arg) => arg.startsWith('--out='))
if (paths.length !== 2) {
  console.error('usage: node scripts/compare-screen.mjs <app.png> <landing.png> [--out=<dir>]')
  process.exit(1)
}
const outDir = outArg ? outArg.slice('--out='.length) : join(process.env.TMPDIR ?? tmpdir(), 'review6', 'b3')
await mkdir(outDir, { recursive: true })

/**
 * Loads one image at exactly 1280x800 and returns its raw RGB pixels.
 */
async function load(path) {
  const { data } = await sharp(path)
    .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'center' })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  return data
}

const appPixels = await load(paths[0])
const landingPixels = await load(paths[1])
const pixelCount = WIDTH * HEIGHT
const differing = new Uint8Array(pixelCount)
let diffCount = 0
let minX = WIDTH
let minY = HEIGHT
let maxX = -1
let maxY = -1
let deltaSum = 0

for (let index = 0; index < pixelCount; index += 1) {
  const offset = index * 3
  const dr = Math.abs(appPixels[offset] - landingPixels[offset])
  const dg = Math.abs(appPixels[offset + 1] - landingPixels[offset + 1])
  const db = Math.abs(appPixels[offset + 2] - landingPixels[offset + 2])
  const delta = Math.max(dr, dg, db)
  deltaSum += delta
  if (delta <= MAX_DELTA) continue
  differing[index] = 1
  diffCount += 1
  const x = index % WIDTH
  const y = Math.floor(index / WIDTH)
  if (x < minX) minX = x
  if (y < minY) minY = y
  if (x > maxX) maxX = x
  if (y > maxY) maxY = y
}

const percent = (diffCount / pixelCount) * 100
const meanDelta = deltaSum / pixelCount
const bounds = maxX < 0
  ? { x: 0, y: 0, width: 0, height: 0 }
  : { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 }

// Diff per cell of a 4x4 grid. The screenshot is a scale substitution, so a
// connected-component map would merge the whole screen into one region.
const GRID_COLS = 4
const GRID_ROWS = 4
const regions = []
for (let row = 0; row < GRID_ROWS; row += 1) {
  for (let col = 0; col < GRID_COLS; col += 1) {
    const x0 = Math.round((col * WIDTH) / GRID_COLS)
    const x1 = Math.round(((col + 1) * WIDTH) / GRID_COLS)
    const y0 = Math.round((row * HEIGHT) / GRID_ROWS)
    const y1 = Math.round(((row + 1) * HEIGHT) / GRID_ROWS)
    let count = 0
    for (let y = y0; y < y1; y += 1) {
      for (let x = x0; x < x1; x += 1) {
        count += differing[y * WIDTH + x]
      }
    }
    regions.push({
      x: x0,
      y: y0,
      width: x1 - x0,
      height: y1 - y0,
      pixels: count,
      percent: (count / ((x1 - x0) * (y1 - y0))) * 100,
    })
  }
}
regions.sort((a, b) => b.pixels - a.pixels)

// Side by side, app on the left and the landing render on the right.
const panelGap = Buffer.from(
  `<svg width="${GAP}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg"><rect width="${GAP}" height="${HEIGHT}" fill="#0f1113"/></svg>`,
)
const appPanel = await sharp(paths[0]).resize(WIDTH, HEIGHT, { fit: 'cover', position: 'center' }).png().toBuffer()
const landingPanel = await sharp(paths[1]).resize(WIDTH, HEIGHT, { fit: 'cover', position: 'center' }).png().toBuffer()
await sharp({
  create: { width: WIDTH * 2 + GAP, height: HEIGHT, channels: 3, background: { r: 15, g: 17, b: 19 } },
})
  .composite([
    { input: appPanel, left: 0, top: 0 },
    { input: panelGap, left: WIDTH, top: 0 },
    { input: landingPanel, left: WIDTH + GAP, top: 0 },
  ])
  .png()
  .toFile(join(outDir, 'side-by-side.png'))

// The app in dim grey, every differing pixel in red.
const diffPixels = Buffer.alloc(pixelCount * 3)
for (let index = 0; index < pixelCount; index += 1) {
  const offset = index * 3
  if (differing[index]) {
    diffPixels[offset] = 255
    diffPixels[offset + 1] = 45
    diffPixels[offset + 2] = 85
    continue
  }
  const grey = Math.round((appPixels[offset] * 0.299 + appPixels[offset + 1] * 0.587 + appPixels[offset + 2] * 0.114) * 0.5)
  diffPixels[offset] = grey
  diffPixels[offset + 1] = grey
  diffPixels[offset + 2] = grey
}
await sharp(diffPixels, { raw: { width: WIDTH, height: HEIGHT, channels: 3 } }).png().toFile(join(outDir, 'diff.png'))
await writeFile(
  join(outDir, 'diff-stats.json'),
  JSON.stringify({ size: { width: WIDTH, height: HEIGHT }, diffCount, percent, meanDelta, bounds, regions: regions.slice(0, 6) }, null, 2),
)

console.log(`size        ${WIDTH}x${HEIGHT}`)
console.log(`differing   ${diffCount} px (${percent.toFixed(2)}%)`)
console.log(`mean delta  ${meanDelta.toFixed(2)}`)
console.log(`bounds      x=${bounds.x} y=${bounds.y} w=${bounds.width} h=${bounds.height}`)
console.log(`regions     ${regions.length}`)
for (const [index, region] of regions.slice(0, 8).entries()) {
  console.log(`  ${index + 1}. x=${region.x} y=${region.y} w=${region.width} h=${region.height} diff=${region.pixels}px (${region.percent.toFixed(1)}% of cell)`)
}
console.log(`wrote       ${join(outDir, 'side-by-side.png')}`)
console.log(`wrote       ${join(outDir, 'diff.png')}`)
