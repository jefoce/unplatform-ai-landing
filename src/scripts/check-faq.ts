/*
 * Compares the two README tables with the built FAQ.
 * Parses the pinned snapshot README and dist/index.html on its own, so the
 * check is independent of the build-time parser.
 */

import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = process.cwd()
const README = join(ROOT, 'src/app-snapshot/README.md')
const HTML = join(ROOT, 'dist/index.html')
const REPO = 'https://github.com/jefoce/unplatform-ai/blob/'

interface ExpectedTable {
  id: 'statuses' | 'errors'
  heading: string
  bullets?: boolean
}

const TABLES: ExpectedTable[] = [
  { id: 'statuses', heading: 'What the statuses mean' },
  { id: 'errors', heading: 'If something goes wrong', bullets: true },
]

function normalize(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}

function stripMarkdownLinks(text: string): string {
  return text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
}

function readmeGrid(heading: string): string[][] {
  const lines = readFileSync(README, 'utf8').split('\n')
  const start = lines.findIndex((line) => line.trim() === `## ${heading}`)
  if (start < 0) throw new Error(`README section not found: ${heading}`)

  const rows: string[][] = []
  for (const line of lines.slice(start + 1)) {
    if (line.trim().startsWith('|')) {
      const cells = line.trim().split('|')
      cells.shift()
      if (cells.length > 0 && cells[cells.length - 1].trim() === '') cells.pop()
      rows.push(cells.map((cell) => normalize(stripMarkdownLinks(cell))))
      continue
    }
    if (rows.length > 0) break
  }
  if (rows.length < 2 || !rows[1].every((cell) => /^:?-+:?$/.test(cell))) {
    throw new Error(`README table is not a header, separator and body: ${heading}`)
  }

  return [rows[0], ...rows.slice(2)]
}

function splitBullet(text: string): [string, string] {
  const sentence = /^(.+?\.)\s+(.*)$/.exec(text)
  if (sentence) return [sentence[1], sentence[2]]

  const colon = /^([^:]+:)\s*(.*)$/.exec(text)
  if (colon) return [colon[1], colon[2]]

  return [text, '']
}

function readmeBulletGrid(heading: string): string[][] {
  const lines = readFileSync(README, 'utf8').split('\n')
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

  return [
    ['What you see', 'What to do'],
    ...bullets.map((line) => splitBullet(line).map((cell) => normalize(stripMarkdownLinks(cell)))),
  ]
}

function decode(text: string): string {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
}

function htmlTable(html: string, id: string): { cells: string[][]; hrefs: string[] } {
  const table = new RegExp(`<table[^>]*data-faq="${id}"[^>]*>([\\s\\S]*?)</table>`).exec(html)
  if (!table) throw new Error(`built FAQ has no ${id} table`)

  const cells = [...table[1].matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((row) =>
    [...row[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((cell) =>
      normalize(decode(cell[1].replace(/<[^>]+>/g, ''))),
    ),
  )
  const hrefs = [...table[1].matchAll(/href="([^"]+)"/g)].map((match) => match[1])

  return { cells, hrefs }
}

const html = readFileSync(HTML, 'utf8')
const mismatches: string[] = []
const counts: string[] = []

for (const { id, heading, bullets } of TABLES) {
  const expected = bullets ? readmeBulletGrid(heading) : readmeGrid(heading)
  const rendered = htmlTable(html, id)

  if (rendered.cells.length !== expected.length) {
    mismatches.push(`${id}: ${rendered.cells.length} rendered rows, ${expected.length} in README`)
  }
  expected.forEach((row, rowIndex) => {
    row.forEach((cell, cellIndex) => {
      const actual = rendered.cells[rowIndex]?.[cellIndex]
      if (actual !== cell) {
        mismatches.push(`${id} row ${rowIndex + 1} cell ${cellIndex + 1}: "${actual ?? 'missing'}" != "${cell}"`)
      }
    })
    if ((rendered.cells[rowIndex]?.length ?? 0) !== row.length) {
      mismatches.push(`${id} row ${rowIndex + 1}: ${rendered.cells[rowIndex]?.length ?? 0} cells, ${row.length} in README`)
    }
  })

  for (const href of rendered.hrefs) {
    if (!href.startsWith(REPO)) mismatches.push(`${id}: link is not an absolute app repo URL: ${href}`)
  }

  counts.push(`${id} ${expected.length - 1} rows`)
}

if (mismatches.length > 0) {
  console.log(`FAQ tables differ from README: ${mismatches.length} mismatches`)
  for (const mismatch of mismatches) console.log(mismatch)
  process.exitCode = 1
} else {
  console.log(`FAQ tables match README: ${counts.join(', ')}, 0 mismatches`)
}
