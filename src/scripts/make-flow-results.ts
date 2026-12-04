/**
 * Writes the result placeholders and the hero posters from the source stills.
 * A plain scaled copy at 1x and 2x in AVIF and WebP, no overlay or artwork.
 */
import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const SNOWBOARD = fileURLToPath(new URL('../../../examples/video_2.png', import.meta.url))
const CABIN = fileURLToPath(new URL('../../../examples/video_1.png', import.meta.url))
const RESULTS_DIR = new URL('../assets/flows/', import.meta.url).pathname
const HERO_DIR = new URL('../../public/app/hero/', import.meta.url).pathname

// One base name per result step. The 2x AVIF stays under 180 KB.
const RESULTS = [
  'upscale-find-version-result',
  'remove-background-see-result-result',
  'blur-background-see-result-result',
  'clean-up-see-result-result',
  'model-download-see-result-result',
  'restore-see-result-result',
  'smooth-motion-see-result-result',
  'mask-apply-mask-result',
  'versions-open-versions-result',
  'video-tools-open-preview-result',
  'image-tools-open-preview-result',
]

const WIDTHS = [
  { suffix: '1x', width: 640, cap: 40 * 1024 },
  { suffix: '2x', width: 1280, cap: 180 * 1024 },
]

/**
 * Resizes one source and writes its AVIF and WebP pair at each width.
 * The AVIF stays within the cap at the documented quality, or fails loudly.
 */
async function encode(source: Buffer, outDir: string, base: string): Promise<void> {
  for (const { suffix, width, cap } of WIDTHS) {
    const pixels = await sharp(source).resize({ width }).toBuffer()
    let avif
    for (let quality = 60; quality >= 40; quality -= 2) {
      const bytes = await sharp(pixels).avif({ quality, effort: 6 }).toBuffer()
      avif = { bytes, quality }
      if (bytes.length <= cap) break
    }
    if (!avif || avif.bytes.length > cap) throw new Error(`${base}-${suffix} avif over ${cap}`)
    const webp = await sharp(pixels).webp({ quality: 82, effort: 6 }).toBuffer()
    await writeFile(`${outDir}${base}-${suffix}.avif`, avif.bytes)
    await writeFile(`${outDir}${base}-${suffix}.webp`, webp)
    const meta = await sharp(pixels).metadata()
    console.log(`${base}-${suffix} ${meta.width}x${meta.height} avif ${avif.bytes.length}B q${avif.quality} webp ${webp.length}B`)
  }
}

const snowboard = await sharp(SNOWBOARD).toBuffer()

for (const base of RESULTS) {
  await encode(snowboard, RESULTS_DIR, base)
}

// The hero history rows, one source still each.
const HERO = [
  { source: snowboard, base: 'poster' },
  { source: await sharp(CABIN).toBuffer(), base: 'poster-cabin' },
]

for (const { source, base } of HERO) {
  await encode(source, HERO_DIR, base)
}
