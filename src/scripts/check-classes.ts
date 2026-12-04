import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'

const SNAPSHOT = 'src/app-snapshot'
const SCENES = 'src/components/scenes'
const SCREEN = 'src/components/scenes/AppScreenVideo.astro'
const PART_DIRS = ['src/components/scenes/app-video', 'src/components/scenes/parts']
const RENDER = 'src/components/scenes/render.ts'

const tagPattern = /<([a-zA-Z][\w:-]*)([^<>]*?data-src="([^"]+)"[^<>]*?)>/gs
const staticClassPattern = /\bclass="([^"]*)"/
const mappedClassPattern = /\bclass=\{mapViewportUnits\(\s*(['"])([\s\S]*?)\1\s*\)\}/g
const literalPattern = /'([^']*)'|"([^"]*)"/g
const sceneTagPattern = /<(\/?)([a-zA-Z][\w:-]*)([^<>]*?)(\/?)>/gs
const voidTags = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])

/**
 * Landing-own wrappers inside an app slide. check:coverage allows only these.
 * Each entry is a tag followed by the class names it must carry.
 */
export const FIXED_WRAPPERS = [
  'div.tour-zoom-layer',
  'div.tour-zoom-content',
  'div.absolute.inset-0.z-50',
  'div.tour-popover-anchor',
  'div.tour-focus',
  'span.tour-status-slot',
  'div.tour-row-details',
  'div.tour-image-row',
  'div.tour-image-bar-shell',
  'picture',
  'source',
] as const

interface AstroElement {
  tag: string
  source?: string
  parentSource?: string
}

interface SnapshotFile {
  text: string
  sourceFile: ts.SourceFile
}

let checked = 0
const failures: string[] = []
const snapshots = new Map<string, SnapshotFile | null>()

const lineAt = (text: string, index: number): number => {
  return text.slice(0, index).split('\n').length
}

const lineCount = (text: string): number => {
  return text.split('\n').length
}

const walk = (dir: string): string[] => {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return walk(path)
    return entry.name.endsWith('.astro') ? [path] : []
  })
}

const walkText = (dir: string): string[] => {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return walkText(path)
    return entry.name.endsWith('.ts') ? [path] : []
  })
}

/**
 * Returns the class literal bodies inside class={cn(...)}.
 */
const cnBodies = (attrs: string): string[] => {
  const marker = 'class={cn('
  const bodies: string[] = []
  let search = 0
  while (true) {
    const start = attrs.indexOf(marker, search)
    if (start < 0) return bodies
    let index = start + marker.length
    let depth = 1
    let quote = ''
    const begin = index
    for (; index < attrs.length; index += 1) {
      const char = attrs[index]
      if (quote !== '') {
        if (char === '\\') {
          index += 1
          continue
        }
        if (char === quote) quote = ''
        continue
      }
      if (char === "'" || char === '"' || char === '`') {
        quote = char
        continue
      }
      if (char === '(') depth += 1
      if (char === ')') {
        depth -= 1
        if (depth === 0) {
          bodies.push(attrs.slice(begin, index))
          break
        }
      }
    }
    if (index >= attrs.length) return bodies
    search = index + 1
  }
}

/**
 * Reads the snapshot source for a data-src path.
 */
const readSnapshot = (path: string): SnapshotFile | null => {
  if (snapshots.has(path)) return snapshots.get(path) ?? null
  let text: string | null = null
  try {
    text = readFileSync(`${SNAPSHOT}/${path}`, 'utf8')
  } catch {
    try {
      text = readFileSync(`${SNAPSHOT}/sources/${path}.txt`, 'utf8')
    } catch {
      text = null
    }
  }
  const snapshot =
    text === null
      ? null
      : {
          text,
          sourceFile: ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX),
        }
  snapshots.set(path, snapshot)
  return snapshot
}

/**
 * Lists the scene elements with a data-src.
 * Each keeps its nearest data-src parent.
 */
const astroElements = (text: string): AstroElement[] => {
  const bodyStart = text.startsWith('---') ? text.indexOf('\n---', 3) : -1
  const offset = bodyStart < 0 ? 0 : text.indexOf('\n', bodyStart + 1) + 1
  const body = text.slice(offset)
  const stack: AstroElement[] = []
  const elements: AstroElement[] = []
  for (const match of body.matchAll(sceneTagPattern)) {
    const [, closing, tag, attrs, selfClosing] = match
    if (closing === '/') {
      for (let index = stack.length - 1; index >= 0; index -= 1) {
        if (stack[index].tag === tag) {
          stack.length = index
          break
        }
      }
      continue
    }
    const source = attrs.match(/data-src="([^"]+)"/)?.[1]
    const parentSource = [...stack].reverse().find((element) => {
      return element.source !== undefined
    })?.source
    const element = { tag, source, parentSource }
    elements.push(element)
    const isSelfClosing = selfClosing === '/' || voidTags.has(tag.toLowerCase())
    if (!isSelfClosing) stack.push(element)
  }
  return elements.filter((element) => {
    return element.source !== undefined
  })
}

/**
 * Finds the deepest node at a line.
 */
const nodeAtLine = (sourceFile: ts.SourceFile, line: number): ts.Node | undefined => {
  const starts = sourceFile.getLineStarts()
  const lineStart = starts[line - 1]
  if (lineStart === undefined) return undefined
  const lineEnd = starts[line] ?? sourceFile.end
  const lineText = sourceFile.text.slice(lineStart, lineEnd)
  // Skip the indentation so the node is the code on the line, not the whitespace.
  const position = lineStart + (lineText.length - lineText.trimStart().length)
  let found: ts.Node | undefined
  const visit = (node: ts.Node): void => {
    if (position < node.pos || position >= node.end) return
    found = node
    ts.forEachChild(node, visit)
  }
  visit(sourceFile)
  return found
}

const isJsxElement = (node: ts.Node): node is ts.JsxElement | ts.JsxSelfClosingElement => {
  return ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)
}

/**
 * Collects only the classes that always render. A conditional class such as
 * `isAudio && "aspect-[2.12/1]"` depends on state the landing may not show.
 */
const unconditionalStrings = (node: ts.Node, out: string[]): void => {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    out.push(node.text)
    return
  }
  if (ts.isTemplateExpression(node)) {
    if (node.templateSpans.length === 0) out.push(node.head.text)
    return
  }
  if (ts.isJsxExpression(node)) {
    if (node.expression) unconditionalStrings(node.expression, out)
    return
  }
  if (ts.isParenthesizedExpression(node)) {
    unconditionalStrings(node.expression, out)
    return
  }
  if (ts.isCallExpression(node)) {
    for (const argument of node.arguments) unconditionalStrings(argument, out)
  }
}

/**
 * Reads the always-on class values of one JSX opening element.
 */
const jsxClasses = (node: ts.JsxElement | ts.JsxSelfClosingElement): string[] => {
  const opening = ts.isJsxElement(node) ? node.openingElement : node
  const out: string[] = []
  for (const property of opening.attributes.properties) {
    if (!ts.isJsxAttribute(property)) continue
    const name = property.name.getText()
    if (name !== 'className' && name !== 'class') continue
    if (property.initializer) unconditionalStrings(property.initializer, out)
  }
  return out
}

/**
 * Reads the static text labels a JSX element renders directly.
 */
const jsxLabels = (node: ts.JsxElement): string[] => {
  const out: string[] = []
  for (const child of node.children) {
    if (ts.isJsxText(child)) {
      const label = child.text.replace(/\s+/g, ' ').trim()
      if (label !== '') out.push(label)
      continue
    }
    if (ts.isJsxExpression(child) && child.expression && ts.isStringLiteral(child.expression)) {
      out.push(child.expression.text)
    }
  }
  return out
}

const tokens = (values: string[]): Set<string> => {
  return new Set(values.flatMap((value) => value.split(/\s+/)).filter(Boolean))
}

// Raw colours a scene may only keep when the app has the same class at the pin.
const RAW_COLOUR =
  /(?<![\w/.-])(?:bg-(?:black|white)\/[\w./[\]-]+|#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\))/g

/**
 * Finds the JSX element a line belongs to.
 * Returns undefined on a text or string line.
 */
const jsxElementAt = (sourceFile: ts.SourceFile, line: number): ts.Node | undefined => {
  let node = nodeAtLine(sourceFile, line)
  while (node !== undefined && !isJsxElement(node)) {
    node = node.parent
  }
  return node
}

/**
 * Checks that a parent data-src points to an ancestor.
 */
const checkStructure = (
  target: string,
  line: number,
  tag: string,
  source: string,
  parentSource: string | undefined,
): boolean => {
  const childPath = source.replace(/:\d+$/, '')
  const childLine = Number(source.slice(childPath.length + 1))
  const parentPath = parentSource?.replace(/:\d+$/, '')
  if (parentSource === undefined || parentPath !== childPath) return true
  const snapshot = readSnapshot(childPath)
  if (snapshot === null) return false
  const node = nodeAtLine(snapshot.sourceFile, childLine)
  if (node === undefined) {
    failures.push(`${target}:${line} <${tag}> -> ${source} has no node at that line`)
    return false
  }
  const element = jsxElementAt(snapshot.sourceFile, childLine)
  if (element === undefined) {
    // Fallback: a text or string line carries no element of its own.
    console.log(`${target}:${line} <${tag}> -> ${source} text line, parent skipped`)
    return true
  }
  const parentLine = Number(parentSource.slice(parentPath.length + 1))
  if (jsxElementAt(snapshot.sourceFile, parentLine) === undefined) {
    // Fallback: a class table line supplies the class, not the element.
    console.log(`${target}:${line} <${tag}> -> ${parentSource} class value, parent skipped`)
    return true
  }
  const ancestors: ts.Node[] = []
  let ancestor = element.parent
  while (ancestor !== undefined) {
    if (isJsxElement(ancestor)) ancestors.push(ancestor)
    ancestor = ancestor.parent
  }
  const lineOf = (position: number): number => {
    return snapshot.sourceFile.getLineAndCharacterOfPosition(position).line + 1
  }
  const inside = ancestors.some((candidate) => {
    const opening = ts.isJsxElement(candidate) ? candidate.openingElement : candidate
    return parentLine >= lineOf(opening.getStart(snapshot.sourceFile)) && parentLine <= lineOf(opening.end)
  })
  if (inside) return true
  // Fallback: a parent element declared below the child is its render site.
  if (parentLine > lineOf(element.end)) {
    console.log(`${target}:${line} <${tag}> -> ${source} rendered later, parent accepted`)
    return true
  }
  failures.push(`${target}:${line} <${tag}> -> ${source} parent ${parentSource} is not its JSX ancestor`)
  return false
}

/**
 * The hero Download is the only control that keeps the app's large button box.
 * Any other element pairing h-16 with text-lg is a size leak.
 */
const checkDownloadSize = (): void => {
  const files: string[] = []
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (entry.name.endsWith('.html')) files.push(full)
    }
  }
  try {
    walk('dist')
  } catch {
    return
  }
  let allowed = 0
  for (const file of files) {
    const html = readFileSync(file, 'utf8')
    for (const match of html.matchAll(/<[a-zA-Z][^>]*>/g)) {
      const tag = match[0]
      const classes = /\bclass="([^"]*)"/.exec(tag)?.[1] ?? ''
      if (!/(^|\s)h-16(\s|$)/.test(classes)) continue
      if (!/(^|\s)text-lg(\s|$)/.test(classes)) continue
      if (/\bdata-download\b/.test(tag)) {
        allowed += 1
        continue
      }
      failures.push(`${file} h-16 text-lg outside [data-download]: ${tag.slice(0, 140)}`)
    }
  }
  console.log(`download size: ${allowed} allowed, ${failures.length} failed`)
}

const isMain = process.argv[1]?.endsWith('check-classes.ts') ?? false
if (isMain) {
  for (const scene of walk(SCENES)) {
    const text = readFileSync(scene, 'utf8')
    for (const match of text.matchAll(/\bclass:list\b/g)) {
      failures.push(`${scene}:${lineAt(text, match.index ?? 0)} class:list is not allowed, use cn(...)`)
    }
  }

  const partFiles = PART_DIRS.flatMap((dir) => {
    return readdirSync(dir)
      .filter((name) => {
        return name.endsWith('.astro')
      })
      .map((name) => {
        return join(dir, name)
      })
  })

  // PanelHeader offsets that cancel padding it no longer sits inside on the landing.
  const SKIPPED_TOKENS = new Set(['-mx-2', '-mt-3.25', 'mb-6.25'])

  const sceneFiles = readdirSync(SCENES)
    .filter((name) => name.endsWith('.astro'))
    .map((name) => join(SCENES, name))
  const targets = [...new Set([SCREEN, ...sceneFiles, ...partFiles, RENDER])]
  const copyCorpus = [...walkText('src/data'), ...walkText('src/content')]
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n')

  for (const target of targets) {
    const text = readFileSync(target, 'utf8')
    const astro = target.endsWith('.astro')
    const elements = astro ? astroElements(text) : []
    const allowedLines: string[] = []
    for (const match of text.matchAll(tagPattern)) {
      const [whole, tag, attrs, source] = match
      const sourceIndex = whole.indexOf(`data-src="${source}"`)
      const line = lineAt(text, (match.index ?? 0) + sourceIndex)
      checked += 1

      const snapshotPath = source.replace(/:\d+$/, '')
      const sourceLineText = source.slice(snapshotPath.length + 1)
      const sourceLine = Number(sourceLineText)
      const snapshot = readSnapshot(snapshotPath)

      if (snapshot === null) {
        failures.push(`${target}:${line} <${tag}> -> ${source} missing snapshot file`)
        continue
      }

      if (!Number.isInteger(sourceLine) || sourceLine < 1 || sourceLine > lineCount(snapshot.text)) {
        failures.push(`${target}:${line} <${tag}> -> ${source} line does not exist at the pin`)
        continue
      }

      allowedLines.push(snapshot.text.split('\n')[sourceLine - 1] ?? '')

      if (astro) {
        const element = elements.find((candidate) => {
          return candidate.source === source && candidate.tag === tag
        })
        if (element === undefined) {
          failures.push(`${target}:${line} <${tag}> -> ${source} is not an element with a data-src`)
          continue
        }
        if (!checkStructure(target, line, tag, source, element.parentSource)) continue
      }

      const literals: string[] = []
      const staticClass = attrs.match(staticClassPattern)
      if (staticClass) {
        literals.push(staticClass[1])
      }
      for (const mapped of attrs.matchAll(mappedClassPattern)) {
        literals.push(mapped[2] ?? '')
      }
      for (const body of cnBodies(attrs)) {
        for (const literal of body.matchAll(literalPattern)) {
          literals.push(literal[1] ?? literal[2] ?? '')
        }
      }

      if (literals.length === 0) {
        failures.push(`${target}:${line} <${tag}> -> ${source} has no class string`)
        continue
      }

      const astroTokens = tokens(literals)
      const node = jsxElementAt(snapshot.sourceFile, sourceLine)

      if (node !== undefined && isJsxElement(node)) {
        const missingClasses = [...tokens(jsxClasses(node))].filter((token) => {
          // The landing scales the window and splits the panel header out of its padded
          // body, so the app's container variant and padding offsets do not apply.
          return !astroTokens.has(token) && !SKIPPED_TOKENS.has(token) && !token.startsWith('max-compact:')
        })
        if (missingClasses.length > 0) {
          failures.push(
            `${target}:${line} <${tag}> -> ${source} missing classes: ${missingClasses.join(' ')}`,
          )
          continue
        }

        if (ts.isJsxElement(node)) {
          const missingLabels = jsxLabels(node).filter((label) => {
            return !text.includes(label) && !copyCorpus.includes(label)
          })
          if (missingLabels.length > 0) {
            failures.push(
              `${target}:${line} <${tag}> -> ${source} missing labels: ${missingLabels.map((value) => JSON.stringify(value)).join(', ')}`,
            )
            continue
          }
        }
      } else {
        // A data-src on a class table or render call has no JSX node of its own.
        const missing = literals.filter((literal) => {
          return literal !== '' && !snapshot.text.includes(literal)
        })
        if (missing.length > 0) {
          failures.push(
            `${target}:${line} <${tag}> -> ${source} not found: ${missing.map((value) => JSON.stringify(value)).join(', ')}`,
          )
          continue
        }
      }

      console.log(`${target}:${line} <${tag}> -> ${source} ok`)
    }

    // Raw colours are only legal when the app has the same class at the element's source line.
    for (const match of text.matchAll(RAW_COLOUR)) {
      const token = match[0]
      if (allowedLines.some((allowed) => allowed.includes(token))) continue
      failures.push(`${target}:${lineAt(text, match.index ?? 0)} raw colour not at the source line: ${token}`)
    }
  }

  checkDownloadSize()

  for (const failure of failures) {
    console.error(failure)
  }

  console.log(`${checked} elements checked, ${failures.length} failed`)

  if (failures.length > 0) {
    process.exitCode = 1
  }
}
