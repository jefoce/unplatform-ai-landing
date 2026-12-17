import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Standalone CI checkouts have no sibling app. Keep a dated release snapshot with the site.
export function readLatestRelease() {
  for (const path of ['../VideoGen/CHANGELOG.md', 'src/data/release-fallback.md']) {
    const file = resolve(process.cwd(), path)
    if (!existsSync(file)) continue
    const sections = readFileSync(file, 'utf8').split(/^##[ \t]+/m).slice(1)
    for (const section of sections) {
      const [heading, ...lines] = section.split(/\r?\n/)
      const match = /^(\d+\.\d+\.\d+) - (\d{4}-\d{2}-\d{2})$/.exec(heading.trim())
      const body = lines.join('\n').trim()
      if (match && body) return { version: match[1], date: match[2], body }
    }
  }
  return null
}
