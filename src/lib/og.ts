/**
 * Builds public/og.png once from the field gradient, the app icon and the
 * hero video still. Same inputs give the same bytes, so a rerun is safe.
 * Run with `pnpm og`.
 */

import { readFile, stat } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'
import sharp from 'sharp'

interface ViteServer {
  ssrLoadModule: (url: string) => Promise<unknown>
  close: () => Promise<void>
}

interface ViteModule {
  createServer: (options: Record<string, unknown>) => Promise<ViteServer>
}

interface SiteCopy {
  appName: string
  subline: string
}

interface ReleaseModule {
  loadRelease: () => Promise<{ version: string | null }>
}

const WIDTH = 1200
const HEIGHT = 630

const root = fileURLToPath(new URL('../..', import.meta.url))
const snapshot = `${root}src/app-snapshot`

// The app modules behind site.ts use the @ alias, so load them through Vite.
const requireFromAstro = createRequire(import.meta.resolve('astro/package.json'))
const viteEntry = requireFromAstro.resolve('vite')
const vite = (await import(pathToFileURL(viteEntry).href)) as ViteModule

const server = await vite.createServer({
  configFile: false,
  root,
  appType: 'custom',
  logLevel: 'silent',
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  resolve: { alias: { '@': snapshot } },
})

async function loadInputs(): Promise<SiteCopy & { release: { version: string | null } }> {
  try {
    const site = (await server.ssrLoadModule('/src/content/site.ts')) as SiteCopy
    const releaseModule = (await server.ssrLoadModule('/src/lib/release.ts')) as ReleaseModule
    return { ...site, release: await releaseModule.loadRelease() }
  } finally {
    await server.close()
  }
}

const { appName, subline, release } = await loadInputs()

const iconFile = `${root}public/app/icon/icon.png`
const shotFile = `${root}src/assets/flows/video-tools-open-preview-result-2x.avif`
const outFile = `${root}public/og.png`

const shotWidth = 700
const shotMeta = await sharp(shotFile).metadata()
const shotHeight = Math.round((shotWidth * (shotMeta.height ?? 714)) / (shotMeta.width ?? 1280))
const shotX = WIDTH - 56 - shotWidth
const shotY = HEIGHT - 56 - shotHeight

const [icon, shot] = await Promise.all([
  readFile(iconFile).then((buffer) => `data:image/png;base64,${buffer.toString('base64')}`),
  sharp(shotFile)
    .png()
    .toBuffer()
    .then((buffer) => `data:image/png;base64,${buffer.toString('base64')}`),
])

const [subFirst, ...subRest] = subline.split('. ')
const subLines = [`${subFirst}.`, subRest.join('. ')].filter((line) => line.trim().length > 0)
const subLineHeight = 28

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    <linearGradient id="field" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#60ad21"/>
      <stop offset="0.55" stop-color="#37632b"/>
      <stop offset="1" stop-color="#265c1c"/>
    </linearGradient>
    <radialGradient id="glow-a" cx="0.18" cy="0.12" r="0.42">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.28"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow-b" cx="0.85" cy="0.9" r="0.45">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.14"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="icon-clip">
      <rect x="56" y="56" width="64" height="64" rx="14"/>
    </clipPath>
    <clipPath id="shot-clip">
      <rect x="${shotX + 4}" y="${shotY + 4}" width="${shotWidth}" height="${shotHeight}" rx="10"/>
    </clipPath>
  </defs>

  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#field)"/>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#glow-a)"/>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#glow-b)"/>

  <image href="${icon}" x="56" y="56" width="64" height="64" clip-path="url(#icon-clip)"/>

  <g font-family="Helvetica Neue, Helvetica, Arial, sans-serif" fill="#ffffff">
    <text x="56" y="300" font-size="46" font-weight="600" letter-spacing="-1">${appName}</text>
    ${subLines
      .map(
        (line, index) =>
          `<text x="56" y="${348 + index * subLineHeight}" font-size="20" fill-opacity="0.82">${line}</text>`,
      )
      .join('\n    ')}
    <text x="56" y="${348 + subLines.length * subLineHeight + 12}" font-family="ui-monospace, Menlo, monospace" font-size="13" letter-spacing="2" fill-opacity="0.72">VERSION ${release.version ?? ''}</text>
  </g>

  <rect x="${shotX}" y="${shotY}" width="${shotWidth + 8}" height="${shotHeight + 8}" rx="14" fill="#0b1205" fill-opacity="0.35" stroke="#ffffff" stroke-opacity="0.2"/>
  <image href="${shot}" x="${shotX + 4}" y="${shotY + 4}" width="${shotWidth}" height="${shotHeight}" clip-path="url(#shot-clip)"/>
</svg>`

await sharp(Buffer.from(svg))
  .png({ palette: true, quality: 82, effort: 10, compressionLevel: 9 })
  .toFile(outFile)

const meta = await sharp(outFile).metadata()
const { size } = await stat(outFile)
console.log(`og.png ${meta.width}x${meta.height} ${Math.round(size / 1024)} KiB`)
