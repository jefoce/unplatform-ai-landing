/**
 * Fails the build when a flow step renders the same slide as the one before it.
 * A step that holds on purpose sets `isHold` and is exempt.
 */
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

interface Slide {
  html: string
  hasHold: boolean
}

interface Panel {
  topic: string
  slug: string
  slides: Slide[]
}

function findElementEnd(html: string, start: number): number {
  const tags = /<div\b[^>]*>|<\/div>/g
  tags.lastIndex = start
  let depth = 0
  let match = tags.exec(html)
  while (match !== null) {
    if (match[0].startsWith('</')) depth -= 1
    else if (!match[0].endsWith('/>')) depth += 1
    if (depth === 0) return match.index + match[0].length
    match = tags.exec(html)
  }
  return -1
}

function findBlocks(html: string, marker: string): string[] {
  const blocks: string[] = []
  let cursor = 0
  while (cursor < html.length) {
    const at = html.indexOf(marker, cursor)
    if (at === -1) break
    const start = html.lastIndexOf('<div', at)
    if (start === -1) {
      cursor = at + marker.length
      continue
    }
    const end = findElementEnd(html, start)
    if (end === -1) break
    blocks.push(html.slice(start, end))
    cursor = end
  }
  return blocks
}

function normalise(html: string): string {
  return html
    .replace(/\shidden(?=[\s>])/g, '')
    .replace(/\sdata-base-change="[^"]*"/g, '')
    .replace(/\s+/g, ' ')
    .replace(/>\s+</g, '><')
    .trim()
}

function slideHash(html: string): string {
  return createHash('sha256').update(normalise(html)).digest('hex').slice(0, 12)
}

function readHtmlFiles(dir: string): string[] {
  const files: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) files.push(...readHtmlFiles(path))
    else if (entry.name.endsWith('.html')) files.push(path)
  }
  return files
}

function readPanel(block: string): Panel | null {
  const topic = /data-topic="([^"]+)"/.exec(block)?.[1]
  const slug = /data-flow="([^"]+)"/.exec(block)?.[1]
  if (topic === undefined || slug === undefined) return null
  const slides = findBlocks(block, 'class="tour-slide"').map((html) => ({
    html,
    hasHold: /data-hold="true"/.test(html),
  }))
  return { topic, slug, slides }
}

const DIST = process.argv[2] ?? 'dist'
let steps = 0
let holds = 0
const failures: string[] = []

for (const file of readHtmlFiles(DIST)) {
  for (const block of findBlocks(readFileSync(file, 'utf8'), 'class="flow-panel"')) {
    const panel = readPanel(block)
    if (panel === null) continue
    panel.slides.forEach((slide, index) => {
      steps += 1
      if (slide.hasHold) holds += 1
      if (index === 0) return
      const before = panel.slides[index - 1]
      if (slideHash(before.html) !== slideHash(slide.html)) return
      if (slide.hasHold) return
      failures.push(`${panel.topic}/${panel.slug} step ${index + 1} matches step ${index}`)
    })
  }
}

console.log(
  `step hash: ${steps} steps checked, ${holds} holds, ${failures.length} failures`,
)
for (const failure of failures) console.log(`fail: ${failure}`)
if (failures.length > 0) process.exitCode = 1
