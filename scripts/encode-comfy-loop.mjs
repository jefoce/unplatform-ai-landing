import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync, unlinkSync } from 'node:fs'
import { join, resolve } from 'node:path'

// Encodes the rendered ComfyUI frames into the 2x WebM and MP4 pair. Both files
// convert RGB to YUV with an explicit BT.709 matrix, limited range, matching tags.
// Frames come from src/scripts/render-comfy-frames.ts.
//
// Usage: node scripts/encode-comfy-loop.mjs [--frames <dir>] [--out <dir>]

const args = process.argv.slice(2)

function arg(name) {
  const index = args.indexOf(`--${name}`)
  return index >= 0 ? args[index + 1] : undefined
}

const FRAMES = resolve(arg('frames') ?? `${process.env.TMPDIR ?? '/tmp'}/review6/frames`)
const OUT = resolve(arg('out') ?? 'public/app/comfy')
const FPS = 30
const WIDTH = 1872
const HEIGHT = 1436

if (!readdirSync(FRAMES).some((name) => name.endsWith('.png'))) {
  throw new Error(`no PNG frames in ${FRAMES}`)
}
mkdirSync(OUT, { recursive: true })

const input = join(FRAMES, 'frame-%05d.png')
const filter = `scale=${WIDTH}:${HEIGHT}:out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd+full_chroma_int`
const tags = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv']
const mp4 = join(OUT, 'comfy-loop-2x.mp4')
const webm = join(OUT, 'comfy-loop-2x.webm')
const webmTemp = join(OUT, '.comfy-loop-2x.tmp.webm')

const mp4Args = [
  '-y',
  '-framerate',
  String(FPS),
  '-i',
  input,
  '-vf',
  filter,
  '-c:v',
  'libx264',
  '-crf',
  '28',
  '-preset',
  'slow',
  '-pix_fmt',
  'yuv420p',
  '-profile:v',
  'high',
  '-tune',
  'animation',
  '-x264-params',
  'colorprim=bt709:transfer=bt709:colormatrix=bt709',
  ...tags,
  '-movflags',
  '+faststart',
  mp4,
]

const webmArgs = [
  '-y',
  '-framerate',
  String(FPS),
  '-i',
  input,
  '-vf',
  filter,
  '-c:v',
  'libvpx-vp9',
  '-crf',
  '40',
  '-b:v',
  '0',
  '-pix_fmt',
  'yuv420p',
  '-row-mt',
  '1',
  webmTemp,
]

// libvpx drops the primaries and transfer tags, so a remux writes them from the
// container. The copy leaves the encoded frames untouched.
const remuxArgs = ['-y', '-i', webmTemp, '-c', 'copy', ...tags, webm]

function run(argv) {
  console.log(`ffmpeg ${argv.join(' ')}`)
  execFileSync('ffmpeg', argv, { stdio: 'inherit' })
}

run(mp4Args)
run(webmArgs)
run(remuxArgs)
unlinkSync(webmTemp)
