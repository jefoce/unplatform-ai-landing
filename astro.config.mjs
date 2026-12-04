import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'astro/config'

// The app modules are vendored into src/app-snapshot by `pnpm sync:app`.
const APP_SNAPSHOT = fileURLToPath(new URL('./src/app-snapshot', import.meta.url))
const LANDING_SRC = fileURLToPath(new URL('./src', import.meta.url))

/*
 * Site origin and base path. GitHub Pages serves the project page under the
 * repo name. A custom domain sets SITE_URL and BASE_PATH=/ instead.
 */
const FALLBACK_SITE_URL = 'https://jefoce.github.io'
const FALLBACK_BASE_PATH = '/unplatform-ai-landing'

// Fails the build when two neighbouring steps render the same slide, then trims
// the HTML the browser is served. CHECK_BUILD=1 keeps the check-only attributes.
const stepCheck = {
  name: 'step-check',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const out = fileURLToPath(dir)
      execFileSync(process.execPath, ['src/scripts/check-steps.ts', out], { stdio: 'inherit' })
      execFileSync(process.execPath, ['src/scripts/optimize-build.ts', out], { stdio: 'inherit' })
    },
  },
}

export default defineConfig({
  site: process.env.SITE_URL ?? FALLBACK_SITE_URL,
  base: process.env.BASE_PATH ?? FALLBACK_BASE_PATH,
  // The check build writes to its own directory so the production dist stays intact.
  outDir: process.env.BUILD_DIR ?? './dist',
  integrations: [stepCheck],
  // Topic fragments live at /flows/<topic>.html so the client fetches them as plain files.
  build: { format: 'file' },
  vite: {
    plugins: [tailwindcss()],
    // Keep the small hero and ComfyUI scripts external instead of inlining them.
    build: { assetsInlineLimit: (filePath) => (filePath.includes('ComfyBlock') || filePath.includes('Hero') ? false : undefined) },
    esbuild: { jsx: 'automatic', jsxImportSource: 'react' },
    resolve: {
      alias: {
        '@': APP_SNAPSHOT,
        '@landing': LANDING_SRC,
      },
    },
  },
})
