import { execFileSync } from 'node:child_process'
import { mkdirSync, unlinkSync } from 'node:fs'
import { join, resolve } from 'node:path'
import sharp from 'sharp'

// Use frames captured by render-comfy-frames.ts in an sRGB Chrome session.
// node scripts/encode-comfy-loop.mjs [--frames <dir>] [--out <dir>]
const args = process.argv.slice(2)
function arg(name) {
  const index = args.indexOf(`--${name}`)
  return index >= 0 ? args[index + 1] : undefined
}

const frames = resolve(arg('frames') ?? process.env.FRAMES_DIR ?? `${process.env.TMPDIR ?? '/tmp'}/review6/frames`)
const out = resolve(arg('out') ?? 'public/app/comfy')
mkdirSync(out, { recursive: true })

// The matrix converts RGB to limited-range YUV. The transfer still describes
// the sRGB source pixels, including the dark UI and the bright node accents.
const tags = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'iec61966-2-1', '-color_range', 'tv']
function run(args) {
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...args], { stdio: 'inherit' })
}

for (const scale of [1, 2]) {
  const width = 936 * scale
  const height = 718 * scale
  const name = join(out, `comfy-loop-${scale}x`)
  const temp = name + '.tmp.webm'
  const filter = `scale=${width}:${height}:out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd+full_chroma_int`
  await sharp(join(frames, 'frame-00000.png'))
    .resize(width, height, { fit: 'fill' })
    .avif({ quality: 65, chromaSubsampling: '4:4:4' })
    .toFile(join(out, `comfy-loop-poster-${scale}x.avif`))

  run([
    '-framerate', '30', '-i', join(frames, 'frame-%05d.png'),
    '-filter_complex', `[0:v]${filter},format=yuv420p,split=2[h264][vp9]`,
    '-map', '[h264]', '-c:v', 'libx264', '-crf', scale === 1 ? '23' : '28',
    '-preset', 'slow', '-profile:v', 'high', '-tune', 'animation',
    '-x264-params', 'zones=0,1,q=14', ...tags, name + '.tmp.mp4',
    '-map', '[vp9]', '-c:v', 'libvpx-vp9', '-crf', scale === 1 ? '32' : '40',
    '-b:v', '0', '-row-mt', '1', '-threads', '6', '-speed', '2', temp,
  ])
  // Set both the H.264 VUI and the MP4 container, since libx264 can omit the transfer.
  run(['-i', name + '.tmp.mp4', '-c', 'copy', '-bsf:v',
    'h264_metadata=colour_primaries=1:transfer_characteristics=13:matrix_coefficients=1:video_full_range_flag=0',
    ...tags, '-movflags', '+faststart', name + '.mp4'])
  unlinkSync(name + '.tmp.mp4')
  // libvpx can drop transfer metadata. Write the container tags without re-encoding.
  run(['-i', temp, '-c', 'copy', ...tags, name + '.webm'])
  unlinkSync(temp)
}
