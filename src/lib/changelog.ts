import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

/**
 * Path from the project root.
 * The app repo sits next to this one until the move.
 */
const CHANGELOG_PATH = resolve(process.cwd(), '../VideoGen/CHANGELOG.md')
const VERSION_HEADING = /^##\s+(\d+\.\d+\.\d+)\s*-\s*(.+?)\s*$/
const BULLET = /^\s*[-*]\s+(.+)$/
const MAX_LINES = 3
const INTERNAL_LINE = /^(The docs cover|Internal\b)/
// The app dropped RMBG, so this line stays hidden until the app CHANGELOG removes it.
const STALE_LINE = /RMBG/

export interface ChangelogRelease {
  version: string
  date: string
  lines: string[]
}

/**
 * Removes markdown links, emphasis and inline code.
 * Shared with the release note parser.
 */
export function stripMarkup(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`]/g, '')
    .trim()
}

export function firstSentence(text: string): string {
  const match = /^.+?[.!?](?=\s|$)/.exec(text)

  return match?.[0] ?? text
}

function isDated(date: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(date)
}

/**
 * Reads the newest dated heading that is not unreleased.
 * Returns null when the changelog has no dated release.
 */
export function readLatestRelease(): ChangelogRelease | null {
  const lines = readFileSync(CHANGELOG_PATH, 'utf8').split(/\r?\n/)

  for (let index = 0; index < lines.length; index++) {
    const heading = VERSION_HEADING.exec(lines[index])
    if (!heading) continue

    const version = heading[1]
    const date = heading[2]
    if (date.toLowerCase() === 'unreleased' || !isDated(date)) continue

    const bullets: string[] = []
    for (let cursor = index + 1; cursor < lines.length; cursor++) {
      if (/^##\s/.test(lines[cursor])) break

      const match = BULLET.exec(lines[cursor])
      if (!match) continue

      const text = firstSentence(stripMarkup(match[1]))
      if (INTERNAL_LINE.test(text) || STALE_LINE.test(text)) continue

      bullets.push(text)

      if (bullets.length === MAX_LINES) break
    }

    if (bullets.length === 0) continue

    return { version, date, lines: bullets }
  }

  return null
}
