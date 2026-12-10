import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * The two README tables the FAQ renders, parsed at build time.
 * The source is the pinned copy in src/app-snapshot.
 */

export interface FaqCellLink {
  label: string
  href: string
}

export type FaqCellPart = string | FaqCellLink

/**
 * One cell is text plus any links, kept in reading order.
 */
export type FaqCell = FaqCellPart[]

export interface FaqTable {
  id: 'statuses' | 'errors' | 'tools'
  headers: string[]
  rows: FaqCell[][]
}

export interface FaqTables {
  statuses: FaqTable
  errors: FaqTable
}

const SNAPSHOT = join(process.cwd(), 'src/app-snapshot')
const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g

function pinnedCommit(): string {
  const source = readFileSync(join(SNAPSHOT, 'SOURCE'), 'utf8')

  return /^commit:\s*(\S+)$/m.exec(source)?.[1] ?? 'main'
}

/**
 * Table lines under one `## heading`, stopping at the next heading.
 */
function sectionLines(readme: string, heading: string): string[] {
  const lines = readme.split('\n')
  const start = lines.findIndex((line) => line.trim() === `## ${heading}`)
  if (start < 0) throw new Error(`README section not found: ${heading}`)

  const table: string[] = []
  for (const line of lines.slice(start + 1)) {
    if (line.trim().startsWith('|')) {
      table.push(line.trim())
      continue
    }
    if (table.length > 0) break
  }

  return table
}

/**
 * Bullet lines under one `## heading`, stopping at the next heading.
 */
function sectionBullets(readme: string, heading: string): string[] {
  const lines = readme.split('\n')
  const start = lines.findIndex((line) => line.trim() === `## ${heading}`)
  if (start < 0) throw new Error(`README section not found: ${heading}`)

  const bullets: string[] = []
  for (const line of lines.slice(start + 1)) {
    const trimmed = line.trim()
    if (trimmed.startsWith('## ')) break
    const match = /^-\s+(.*)$/.exec(trimmed)
    if (match) bullets.push(match[1])
    else if (bullets.length > 0 && trimmed !== '') break
  }

  return bullets
}

/**
 * Splits an error bullet into what the reader sees and what to do.
 */
function splitBullet(text: string): [string, string] {
  const sentence = /^(.+?\.)\s+(.*)$/.exec(text)
  if (sentence) return [sentence[1], sentence[2]]

  const colon = /^([^:]+:)\s*(.*)$/.exec(text)
  if (colon) return [colon[1], colon[2]]

  return [text, '']
}

function splitRow(line: string): string[] {
  const cells = line.split('|')
  cells.shift()
  if (cells.length > 0 && cells[cells.length - 1].trim() === '') cells.pop()

  return cells.map((cell) => cell.trim())
}

function parseCell(raw: string, repoSlug: string, commit: string): FaqCell {
  const parts: FaqCellPart[] = []
  let last = 0
  for (const match of raw.matchAll(LINK)) {
    const index = match.index ?? 0
    if (index > last) parts.push(raw.slice(last, index))
    const path = match[2]
    const href = path.startsWith('http')
      ? path
      : `https://github.com/${repoSlug}/blob/${commit}/${path}`
    parts.push({ label: match[1], href })
    last = index + match[0].length
  }
  if (last < raw.length) parts.push(raw.slice(last))

  return parts
}

function buildTable(
  id: FaqTable['id'],
  lines: string[],
  repoSlug: string,
  commit: string,
): FaqTable {
  const grid = lines.map(splitRow)
  if (grid.length < 2) throw new Error('README table has no body')

  return {
    id,
    headers: grid[0],
    rows: grid.slice(2).map((row) => row.map((cell) => parseCell(cell, repoSlug, commit))),
  }
}

function bulletTable(
  id: FaqTable['id'],
  bullets: string[],
  repoSlug: string,
  commit: string,
): FaqTable {
  if (bullets.length === 0) throw new Error('README section has no bullets')

  return {
    id,
    headers: ['What you see', 'What to do'],
    rows: bullets.map((line) => {
      return splitBullet(line).map((cell) => parseCell(cell, repoSlug, commit))
    }),
  }
}

/**
 * Reads both tables from the pinned README copy.
 * Callers pass the app repo slug so links stay absolute.
 */
export function readFaqTables(repoSlug: string): FaqTables {
  const readme = readFileSync(join(SNAPSHOT, 'README.md'), 'utf8')
  const commit = pinnedCommit()

  return {
    statuses: buildTable('statuses', sectionLines(readme, 'What the statuses mean'), repoSlug, commit),
    errors: bulletTable('errors', sectionBullets(readme, 'If something goes wrong'), repoSlug, commit),
  }
}
