/**
 * Post-build HTML pass for the production bundle.
 * Strips check-only data-src, shares a repeated scene base inside a flow, and
 * folds repeated lucide icons into one SVG sprite per file.
 * Run with CHECK_BUILD=1 to keep data-src for the DOM checks.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const DIST = process.argv[2] ?? 'dist'
const KEEP_DATA_SRC = process.env.CHECK_BUILD === '1'

interface Span {
  start: number
  end: number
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

function findBlocks(html: string, marker: string): Span[] {
  const blocks: Span[] = []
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
    blocks.push({ start, end })
    cursor = end
  }
  return blocks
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

function normaliseBase(html: string): string {
  return html
    .replace(/\sdata-focus-id="[^"]*"/g, '')
    .replace(/\sdata-focus-target="[^"]*"/g, '')
    .replace(/\sdata-focus="[^"]*"/g, '')
    .replace(/\sdata-dim(?:="[^"]*")?/g, '')
    .replace(/\sstyle="[^"]*"/g, '')
    .replace(/\shidden(?:="[^"]*")?/g, '')
    .replace(/\saria-current="[^"]*"/g, '')
    .replace(/\s+/g, ' ')
    .replace(/>\s+</g, '><')
    .trim()
}

// Attributes on the base wrapper may grow, so match its classes, not the markup.
const WRAPPER = /<div\b[^>]*class="absolute inset-0 flex isolate"[^>]*>/g

interface SlideBase {
  wrapper: Span | null
  base: Span | null
  key: string
}

function slideBase(html: string, slide: Span): SlideBase {
  WRAPPER.lastIndex = slide.start
  const wrapper = WRAPPER.exec(html)
  if (wrapper === null || wrapper.index >= slide.end) return { wrapper: null, base: null, key: '' }
  const wrapperStart = wrapper.index
  const baseStart = wrapperStart + wrapper[0].length
  if (!/^<div\b[^>]*\sdata-base(?:\s|>)/.test(html.slice(baseStart))) {
    return { wrapper: null, base: null, key: '' }
  }
  const baseEnd = findElementEnd(html, baseStart)
  if (baseEnd === -1) return { wrapper: null, base: null, key: '' }
  const wrapperEnd = baseEnd + '</div>'.length
  return {
    wrapper: { start: wrapperStart, end: wrapperEnd },
    base: { start: baseStart, end: baseEnd },
    key: normaliseBase(html.slice(baseStart, baseEnd)),
  }
}

function shareBases(html: string): string {
  const panels = findBlocks(html, 'class="flow-panel"')
  const edits: { start: number; end: number; text: string }[] = []

  for (const panel of panels) {
    const slides = findBlocks(html, 'class="tour-slide"').filter(
      (slide) => slide.start >= panel.start && slide.end <= panel.end,
    )
    const bases = slides.map((slide) => slideBase(html, slide))
    const runs: { id: string; members: number[] }[] = []
    let run: { id: string; members: number[] } | null = null
    for (let i = 0; i < slides.length; i += 1) {
      const current = bases[i]
      const previous = i > 0 ? bases[i - 1] : null
      const shared =
        run !== null && previous !== null && current.base !== null && current.key === previous.key
      if (shared && run) {
        run.members.push(i)
        continue
      }
      run = current.base !== null ? { id: `r${i}`, members: [i] } : null
      if (run) runs.push(run)
    }
    for (const group of runs) {
      if (group.members.length < 2) continue
      for (const member of group.members) {
        const wrapper = bases[member].wrapper
        if (!wrapper) continue
        const openEnd = html.indexOf('>', wrapper.start)
        if (openEnd === -1 || openEnd >= wrapper.end) continue
        edits.push({
          start: openEnd,
          end: openEnd,
          text: ` data-base-run="${group.id}" data-base-slot`,
        })
        const base = bases[member].base
        if (member !== group.members[0] && base) {
          edits.push({ start: base.start, end: base.end, text: '' })
        }
      }
    }
  }

  if (edits.length === 0) return html
  let out = html
  for (const edit of edits.sort((a, b) => b.start - a.start)) {
    out = out.slice(0, edit.start) + edit.text + out.slice(edit.end)
  }
  return out
}

const LUCIDE = /<svg\b[^>]*\bclass="lucide lucide-([a-z0-9-]+)[^"]*"[^>]*>([\s\S]*?)<\/svg>/g

function spriteIcons(html: string): string {
  const icons = new Map<string, string>()
  const replaced = html.replace(LUCIDE, (match, name: string, inner: string) => {
    if (!icons.has(name)) icons.set(name, inner)
    const openEnd = match.indexOf('>')
    const open = match.slice(0, openEnd + 1).replace(' xmlns="http://www.w3.org/2000/svg"', '')
    return `${open}<use href="#i-${name}"></use></svg>`
  })
  if (icons.size === 0) return html
  const symbols = [...icons]
    .map(([name, inner]) => `<symbol id="i-${name}" viewBox="0 0 24 24">${inner}</symbol>`)
    .join('')
  const sprite = `<svg aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden">${symbols}</svg>`
  if (replaced.includes('<body')) {
    return replaced.replace(/<body\b[^>]*>/, (body) => `${body}${sprite}`)
  }
  const firstSlide = replaced.search(/<div class="tour-slide"/)
  if (firstSlide === -1) return replaced
  const openEnd = replaced.indexOf('>', firstSlide)
  return replaced.slice(0, openEnd + 1) + sprite + replaced.slice(openEnd + 1)
}

for (const file of readHtmlFiles(DIST)) {
  const original = readFileSync(file, 'utf8')
  let html = original
  if (!KEEP_DATA_SRC) {
    html = html
      .replace(/\s+data-src="[^"]*"/g, '')
      .replace(/\s+data-render="[^"]*"/g, '')
      .replace(/\s+data-scene="[^"]*"/g, '')
  }
  if (file.startsWith(join(DIST, 'flows'))) html = shareBases(html)
  html = spriteIcons(html)
  if (html !== original) writeFileSync(file, html)
}

console.log(`optimize: ${KEEP_DATA_SRC ? 'kept data-src' : 'stripped data-src'}, bases shared, icons sprited`)
