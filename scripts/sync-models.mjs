// Read only the picker catalog from a trusted app commit. The UI snapshot has its own pin.
import { execFileSync } from 'node:child_process'
import { registerHooks, stripTypeScriptTypes } from 'node:module'
import { posix } from 'node:path'
import { writeFileSync } from 'node:fs'

const repo = process.argv[2] ?? '../VideoGen'
const git = (...args) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8' })
const commit = git('rev-parse', '--verify', (process.argv[3] ?? 'HEAD') + '^{commit}').trim()
const files = new Set(git('ls-tree', '-r', '--name-only', commit, 'src').split('\n'))
const read = path => git('show', commit + ':' + path)

// Resolve extensionless TypeScript imports without checking out or editing the app.
registerHooks({
  resolve(spec, context, next) {
    const parent = context.parentURL ?? ''
    if (spec.startsWith('@/') || (parent.startsWith('app:') && spec.startsWith('.'))) {
      const base = spec.startsWith('@/') ? 'src/' + spec.slice(2) : posix.join(posix.dirname(parent.slice(4)), spec)
      const file = [base, base + '.ts', base + '/index.ts'].find(path => files.has(path))
      if (!file) throw new Error('Missing preset import: ' + base)
      return { shortCircuit: true, url: 'app:' + file }
    }
    return next(spec, parent.startsWith('app:') ? { ...context, parentURL: import.meta.url } : context)
  },
  load(url, context, next) {
    if (!url.startsWith('app:')) return next(url, context)
    return { shortCircuit: true, format: 'module', source: stripTypeScriptTypes(read(url.slice(4))) }
  },
})

const { VIDEO_PRESETS } = await import('@/core/presets')
const { IMAGE_PRESETS } = await import('@/core/presets/image')
const { fromPrice } = await import('@/core/pricing/from-price')
const { formatStartPrice } = await import('@/core/pricing/format')
const active = preset => preset.deprecated !== true
const images = IMAGE_PRESETS.filter(active).map(preset => preset.title)
const videos = VIDEO_PRESETS.filter(active).map(preset => {
  const { id, title, family, icon } = preset
  const rate = fromPrice({ kind: 'video', preset })
  const price = rate ? formatStartPrice({ ...rate, unit: rate.isPerSecond ? 'second' : 'image' }) : 'Price unknown'
  return { id, title, family, icon, price }
})
if (!images.length || !videos.length) throw new Error('Empty model catalog')
writeFileSync('src/data/active-models.json', JSON.stringify({ commit, images, videos }, null, 2) + '\n')
writeFileSync('public/app/brand-icons/meta.svg', read('public/brand-icons/meta.svg'))
console.log(images, videos.map(model => model.title))
