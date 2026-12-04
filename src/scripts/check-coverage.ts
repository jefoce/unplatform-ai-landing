/**
 * Counts every element inside an app scene in the check build and fails unless
 * all are covered. Fails when a fixed wrapper paints past its initial value.
 */
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'
import { appSourceFile } from './check-source.ts'
import { FIXED_WRAPPERS } from './check-classes.ts'

interface Scene {
  covered: number
  total: number
}

interface Frame {
  tag: string
  scene: string | null
  renderCover: boolean
  skip: boolean
  classes: Set<string>
  style: string
  source: string | undefined
}

const DIST = 'dist'
const VOID = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'source',
  'track',
  'wbr',
])
const SKIP_TAGS = new Set(['script', 'style', 'template'])
const TAG = /<(\/?)([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/g
const ATTR = /([\w:-]+)(?:="([^"]*)")?/g

const read = (path: string): string => readFileSync(path, 'utf8')

const htmlFiles = (dir: string): string[] => {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return htmlFiles(path)
    return entry.name.endsWith('.html') ? [path] : []
  })
}

interface Attributes {
  values: Map<string, string>
  classes: Set<string>
}

const attributes = (source: string): Attributes => {
  const values = new Map<string, string>()
  for (const match of source.matchAll(ATTR)) values.set(match[1], match[2] ?? '')
  return { values, classes: new Set((values.get('class') ?? '').split(/\s+/).filter(Boolean)) }
}

const isFixed = (tag: string, classes: Set<string>): boolean => {
  return FIXED_WRAPPERS.some((selector) => {
    const [name, ...required] = selector.split('.')
    if (name.toLowerCase() !== tag.toLowerCase()) return false
    return required.every((token) => classes.has(token))
  })
}

const isSprite = (tag: string, attrs: Attributes): boolean => {
  if (tag.toLowerCase() !== 'svg') return false
  if (attrs.values.get('aria-hidden') !== 'true') return false
  return /position\s*:\s*absolute/.test(attrs.values.get('style') ?? '')
}

// A landing-own wrapper carries layout only. These categories paint.
const PAINT = /^(?:color$|background(?:-|$)|border(?:-|$)|outline(?:-|$)|box-shadow$|text-shadow$|padding(?:-|$)|font(?:-|$)|text-decoration|fill$|stroke(?:-|$)|opacity$|filter$|backdrop-filter$|mask(?:-|$)|clip-path$|accent-color$|caret-color$|list-style|column-rule)/
const INITIAL = new Set(['initial', 'unset', 'inherit', 'none', 'normal', 'transparent', 'auto'])

interface Wrapper {
  tag: string
  classes: Set<string>
  style: string
}

const wrappers: Wrapper[] = []
const standIns: (Wrapper & { source: string })[] = []
interface Candidate extends Wrapper {
  source: string
  want: string
  depth: number
}
const candidates: Candidate[] = []

const scenes = new Map<string, Scene>()
const stack: Frame[] = []

const current = (): Frame => stack[stack.length - 1] ?? { tag: '', scene: null, renderCover: false, skip: false, classes: new Set(), style: '', source: undefined }

const scan = (html: string): void => {
  for (const match of html.matchAll(TAG)) {
    const [, slash, rawTag, rawAttrs, selfClose] = match
    const tag = rawTag.toLowerCase()
    if (slash === '/') {
      for (let index = stack.length - 1; index >= 0; index -= 1) {
        if (stack[index].tag !== tag) continue
        stack.length = index
        break
      }
      continue
    }
    const parent = current()
    const attrs = attributes(rawAttrs)
    const skip = parent.skip || SKIP_TAGS.has(tag) || isSprite(tag, attrs)
    const isSceneRoot = !skip && attrs.values.get('data-app') === 'true' && parent.scene === null
    const hasRender = attrs.values.has('data-render')
    const renderCover = parent.renderCover || hasRender
    let scene = parent.scene

    if (isSceneRoot) {
      scene = attrs.values.get('data-scene') ?? (attrs.values.has('data-app-screen') ? 'hero' : 'app')
      scenes.set(scene, scenes.get(scene) ?? { covered: 0, total: 0 })
    } else if (parent.scene !== null && !skip) {
      const entry = scenes.get(parent.scene)
      if (entry !== undefined) {
        entry.total += 1
        const fixed = isFixed(tag, attrs.classes)
        const covered = parent.renderCover || hasRender || attrs.values.has('data-src') || fixed
        if (covered) entry.covered += 1
        if (fixed) wrappers.push({ tag, classes: attrs.classes, style: attrs.values.get('style') ?? '' })
        const source = attrs.values.get('data-src')
        if (source !== undefined && (attrs.classes.has('fixed') || attrs.classes.has('absolute'))) {
          standIns.push({ tag, classes: attrs.classes, style: attrs.values.get('style') ?? '', source })
        }
        if (source !== undefined) {
          const at = source.lastIndexOf(':')
          const wants = at > 0 ? positionedZAncestors(source.slice(0, at), Number(source.slice(at + 1))) : []
          if (wants.length > 0) {
            for (let index = stack.length - 1; index >= 0; index -= 1) {
              const frame = stack[index]
              if (frame === undefined || frame.scene !== scene) break
              if (frame.source !== undefined) continue
              candidates.push({
                tag: frame.tag,
                classes: frame.classes,
                style: frame.style,
                source,
                want: wants[0] ?? '',
                depth: stack.length - index,
              })
            }
          }
        }
      }
    }

    if (VOID.has(tag) || selfClose === '/') continue
    stack.push({ tag, scene, renderCover, skip, classes: attrs.classes, style: attrs.values.get('style') ?? '', source: attrs.values.get('data-src') })
  }
}

interface Decl {
  prop: string
  value: string
}

/**
 * Reads a simple class selector such as `.tour-dialog` or `.hover:hover`.
 * Complex selectors are skipped, the wrapper's own base classes decide.
 */
const selectorClasses = (selector: string): { tag: string | null; classes: string[] } | null => {
  if (/[\s>+~]/.test(selector)) return null
  const tag = selector.match(/^[a-zA-Z][\w-]*/)?.[0]?.toLowerCase() ?? null
  let rest = tag === null ? selector : selector.slice(tag.length)
  rest = rest.replace(/::?[a-zA-Z-]+(\([^)]*\))?$/, '')
  if (rest === '') return null
  const pattern = /\.((?:\\.|[^.\s,:#[\](){}])+)/g
  const classes: string[] = []
  let consumed = ''
  for (const match of rest.matchAll(pattern)) {
    classes.push((match[1] ?? '').replace(/\\(.)/g, '$1'))
    consumed += match[0]
  }
  return consumed === rest ? { tag, classes } : null
}

/**
 * Builds the class-to-declaration map from the one built stylesheet.
 */
const stylesheet = (): Map<string, Decl[]> => {
  const rules = new Map<string, Decl[]>()
  let css = ''
  try {
    const dir = join(DIST, '_astro')
    for (const name of readdirSync(dir)) {
      if (name.endsWith('.css')) css += readFileSync(join(dir, name), 'utf8')
    }
  } catch {
    return rules
  }
  for (const block of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selector = (block[1] ?? '').trim()
    if (selector.startsWith('@')) continue
    const declarations: Decl[] = []
    for (const part of (block[2] ?? '').split(';')) {
      const at = part.indexOf(':')
      if (at < 0) continue
      declarations.push({ prop: part.slice(0, at).trim(), value: part.slice(at + 1).trim() })
    }
    for (const one of selector.split(',')) {
      const parsed = selectorClasses(one.trim())
      if (parsed === null) continue
      for (const name of parsed.classes) {
        const key = parsed.tag === null ? `.${name}` : `${parsed.tag}.${name}`
        rules.set(key, [...(rules.get(key) ?? []), ...declarations])
      }
    }
  }
  return rules
}

const paintFailures = (): string[] => {
  const rules = stylesheet()
  const failures: string[] = []
  const seen = new Set<string>()
  for (const wrapper of wrappers) {
    const declarations: Decl[] = []
    for (const name of wrapper.classes) {
      declarations.push(...(rules.get(`.${name}`) ?? []))
      declarations.push(...(rules.get(`${wrapper.tag}.${name}`) ?? []))
    }
    for (const part of wrapper.style.split(';')) {
      const at = part.indexOf(':')
      if (at > 0) declarations.push({ prop: part.slice(0, at).trim(), value: part.slice(at + 1).trim() })
    }
    for (const { prop, value } of declarations) {
      if (!PAINT.test(prop)) continue
      if (INITIAL.has(value.toLowerCase())) continue
      const key = `${wrapper.tag}.${[...wrapper.classes].sort().join('.')}|${prop}=${value}`
      if (seen.has(key)) continue
      seen.add(key)
      failures.push(`wrapper paints: <${wrapper.tag} class="${[...wrapper.classes].join(' ')}"> ${prop}: ${value}`)
    }
  }
  return failures
}

/**
 * Reads the class tokens of the app element cited by a data-src value.
 * A wrapper that mirrors a positioned element must keep its z-index.
 */
const innermostElement = (
  source: ts.SourceFile,
  line: number,
): ts.JsxElement | ts.JsxSelfClosingElement | null => {
  let best: ts.JsxElement | ts.JsxSelfClosingElement | null = null
  let bestSpan = Number.POSITIVE_INFINITY
  const visit = (node: ts.Node): void => {
    if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
      const start = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1
      const end = source.getLineAndCharacterOfPosition(node.getEnd()).line + 1
      if (line >= start && line <= end) {
        const span = end - start
        if (span < bestSpan) {
          best = node
          bestSpan = span
        }
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return best
}

const elementTokens = (
  source: ts.SourceFile,
  element: ts.JsxElement | ts.JsxSelfClosingElement,
): Set<string> | null => {
  const opening = ts.isJsxElement(element) ? element.openingElement : element
  for (const property of opening.attributes.properties) {
    if (!ts.isJsxAttribute(property)) continue
    const name = property.name.getText(source)
    if (name !== 'className' && name !== 'class') continue
    const tokens = new Set<string>()
    const collect = (node: ts.Node): void => {
      if (ts.isStringLiteralLike(node)) {
        for (const token of node.text.split(/\s+/)) if (token !== '') tokens.add(token)
      }
      ts.forEachChild(node, collect)
    }
    if (property.initializer !== undefined) collect(property.initializer)
    return tokens
  }
  return null
}

const appClassTokens = (file: string, line: number): Set<string> | null => {
  const source = appSourceFile(file)
  if (source === null) return null
  const element = innermostElement(source, line)
  if (element === null) return null
  return elementTokens(source, element)
}

/**
 * Z-indexes of the positioned JSX ancestors, nearest first.
 */
const positionedZAncestors = (file: string, line: number): string[] => {
  const source = appSourceFile(file)
  if (source === null) return []
  const element = innermostElement(source, line)
  if (element === null) return []
  const wants: string[] = []
  let node: ts.Node | undefined = element.parent
  while (node !== undefined) {
    if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tokens = elementTokens(source, node)
      if (tokens !== null && (tokens.has('fixed') || tokens.has('absolute'))) {
        const z = zIndexOf(tokens)
        if (z !== null) wants.push(z)
      }
    }
    node = node.parent
  }
  return wants
}

const zIndexOf = (tokens: Set<string>): string | null => {
  for (const token of tokens) {
    if (token === 'z-auto') return 'auto'
    const numeric = /^z-(\d+)$/.exec(token)
    if (numeric !== null) return numeric[1] ?? null
    const arbitrary = /^z-\[(.+)\]$/.exec(token)
    if (arbitrary !== null) return arbitrary[1] ?? null
    const named = /^z-([a-z][\w-]*)$/.exec(token)
    if (named !== null) return named[1] ?? null
  }
  return null
}

const declarationsOf = (wrapper: Wrapper, rules: Map<string, Decl[]>): Decl[] => {
  const declarations: Decl[] = []
  for (const name of wrapper.classes) {
    declarations.push(...(rules.get(`.${name}`) ?? []))
    declarations.push(...(rules.get(`${wrapper.tag}.${name}`) ?? []))
  }
  for (const part of wrapper.style.split(';')) {
    const at = part.indexOf(':')
    if (at > 0) declarations.push({ prop: part.slice(0, at).trim(), value: part.slice(at + 1).trim() })
  }
  return declarations
}

const landingZ = (wrapper: Wrapper, rules: Map<string, Decl[]>): string => {
  let value = 'auto'
  for (const declaration of declarationsOf(wrapper, rules)) {
    if (declaration.prop === 'z-index') value = declaration.value
  }
  return value
}

const landingPosition = (wrapper: Wrapper, rules: Map<string, Decl[]>): string => {
  if (wrapper.classes.has('fixed')) return 'fixed'
  if (wrapper.classes.has('absolute')) return 'absolute'
  let value = ''
  for (const declaration of declarationsOf(wrapper, rules)) {
    if (declaration.prop === 'position') value = declaration.value
  }
  return value
}

const zIndexFailures = (): string[] => {
  const rules = stylesheet()
  const failures: string[] = []
  const seen = new Set<string>()
  for (const wrapper of standIns) {
    const at = wrapper.source.lastIndexOf(':')
    if (at <= 0) continue
    const file = wrapper.source.slice(0, at)
    const line = Number(wrapper.source.slice(at + 1))
    if (!Number.isFinite(line)) continue
    const tokens = appClassTokens(file, line)
    if (tokens === null) continue
    if (!tokens.has('fixed') && !tokens.has('absolute')) continue
    const want = zIndexOf(tokens)
    if (want === null) continue
    const got = landingZ(wrapper, rules)
    if (got === want) continue
    const key = `${wrapper.tag}.${[...wrapper.classes].sort().join('.')}|${got}|${want}|${wrapper.source}`
    if (seen.has(key)) continue
    seen.add(key)
    failures.push(
      `wrapper z-index: <${wrapper.tag} class="${[...wrapper.classes].join(' ')}"> has ${got}, app has ${want} for ${wrapper.source}`,
    )
  }
  const groups = new Map<string, Candidate>()
  for (const candidate of candidates) {
    const position = landingPosition(candidate, rules)
    if (position !== 'fixed' && position !== 'absolute') continue
    const current = groups.get(candidate.source)
    if (current === undefined || candidate.depth < current.depth) groups.set(candidate.source, candidate)
  }
  for (const [source, wrapper] of groups) {
    const got = landingZ(wrapper, rules)
    if (got === wrapper.want) continue
    const key = `${wrapper.tag}.${[...wrapper.classes].sort().join('.')}|${got}|${wrapper.want}`
    if (seen.has(key)) continue
    seen.add(key)
    failures.push(
      `wrapper z-index: <${wrapper.tag} class="${[...wrapper.classes].join(' ')}"> has ${got}, app has ${wrapper.want} for ${source}`,
    )
  }
  return failures
}

for (const file of htmlFiles(DIST)) scan(read(file))

const rows = [...scenes.entries()].sort(([a], [b]) => a.localeCompare(b))

for (const [scene, entry] of rows) {
  console.log(`${scene.padEnd(24)} ${entry.covered} of ${entry.total}`)
}

const covered = rows.reduce((sum, [, entry]) => sum + entry.covered, 0)
const total = rows.reduce((sum, [, entry]) => sum + entry.total, 0)
const percent = total === 0 ? 0 : Math.round((covered / total) * 100)
console.log(`\n${covered} of ${total} elements covered, ${percent} percent`)

const painting = paintFailures()
for (const failure of painting) console.error(failure)
const zIndex = zIndexFailures()
for (const failure of zIndex) console.error(failure)

const below = rows.filter(([, entry]) => entry.covered !== entry.total)
if (below.length > 0 || rows.length === 0 || painting.length > 0 || zIndex.length > 0) {
  process.exitCode = 1
}
