import { readFileSync, readdirSync, type Dirent } from 'node:fs'
import { join } from 'node:path'

const DIST = 'dist'
const CSS_DIR = join(DIST, '_astro')
const FLOWS_DIR = join(DIST, 'flows')

/*
 * Non-utility tokens: icon markup, variant markers, tour hooks, data hooks.
 */
const EXEMPT = [/^lucide/, /^group\//, /^peer/, /^tour-/, /^data-/]

/**
 * Walks a directory and returns every file with the given suffix.
 */
const walk = (dir: string, suffix: string): string[] => {
  let entries: Dirent[]
  try {
    entries = readdirSync(dir, { withFileTypes: true })
  } catch {
    return []
  }
  return entries.flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return walk(path, suffix)
    return entry.name.endsWith(suffix) ? [path] : []
  })
}

/**
 * Turns a raw CSS escape sequence into the class token it stands for.
 */
const unescapeToken = (raw: string): string => {
  return raw
    .replace(/\\([0-9a-fA-F]{1,6})[ \t\r\n\f]?/g, (_, hex: string) => {
      return String.fromCodePoint(parseInt(hex, 16))
    })
    .replace(/\\(.)/gs, '$1')
}

/**
 * Collects every class token the built CSS defines a selector for.
 */
const cssTokens = (): Set<string> => {
  const files = readdirSync(CSS_DIR).filter((name) => name.endsWith('.css'))
  let css = files.map((name) => readFileSync(join(CSS_DIR, name), 'utf8')).join('\n')
  css = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const out = new Set<string>()
  for (const match of css.matchAll(/([^{}]+)\{/g)) {
    const prelude = match[1].trim()
    if (prelude.startsWith('@')) continue
    for (const selector of prelude.split(/(?<!\\),/)) {
      for (const token of selector.matchAll(/\.((?:\\.|[A-Za-z0-9_-])+)/g)) {
        out.add(unescapeToken(token[1]))
      }
    }
  }
  return out
}

interface Fragment {
  file: string
  value: string
}

/**
 * Collects class tokens from one HTML file, keeping the class attribute they came from.
 */
const htmlTokens = (file: string, out: Map<string, Fragment>): void => {
  const html = readFileSync(file, 'utf8')
  for (const attr of html.matchAll(/\bclass=(?:"([^"]*)"|'([^']*)')/g)) {
    const value = attr[1] ?? attr[2] ?? ''
    for (const token of value.split(/\s+/).filter(Boolean)) {
      if (!out.has(token)) out.set(token, { file, value })
    }
  }
}

const isMain = process.argv[1]?.endsWith('check-css.ts') ?? false
if (isMain) {
  const defined = cssTokens()
  const seen = new Map<string, Fragment>()
  htmlTokens(join(DIST, 'index.html'), seen)
  for (const file of walk(FLOWS_DIR, '.html')) htmlTokens(file, seen)

  const missing = [...seen.entries()].filter(([token]) => {
    return !defined.has(token) && !EXEMPT.some((pattern) => pattern.test(token))
  })

  for (const [token, fragment] of missing) {
    console.error(`missing rule: ${token}  <- ${fragment.file} class="${fragment.value}"`)
  }

  console.log(`${seen.size} tokens in HTML, ${defined.size} in CSS, ${missing.length} missing`)

  if (missing.length > 0) process.exitCode = 1
}
