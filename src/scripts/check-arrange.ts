/**
 * Compares the built DOM order and nesting of the elements that carry a
 * data-src or data-render with the JSX order and nesting at the app pin.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'
import { appSourceFile, importsOf } from './check-source.ts'

interface Part {
  label: string
  file: string
  fn: string
  root: 'render' | 'details'
}

const DETAILS = 'features/history/details/DetailsPanel.tsx'
const PARTS: Part[] = [
  { label: 'mask-edit-body.tsx', file: 'features/tools/mask/mask-edit-body.tsx', fn: 'MaskEditBody', root: 'render' },
  { label: 'clean-up-body.tsx', file: 'features/tools/clean-up/clean-up-body.tsx', fn: 'CleanUpBody', root: 'render' },
  { label: 'DetailsPanel.tsx videoBody', file: DETAILS, fn: 'videoBody', root: 'details' },
  { label: 'DetailsPanel.tsx imageBody', file: DETAILS, fn: 'imageBody', root: 'details' },
  { label: 'HistoryModal.tsx', file: 'features/history/list/HistoryModal.tsx', fn: 'HistoryModal', root: 'render' },
  { label: 'ModelPickerContent.tsx', file: 'features/generator/model/ModelPickerContent.tsx', fn: 'ModelPickerContent', root: 'render' },
  { label: 'FilterForm.tsx', file: 'features/history/filters/FilterForm.tsx', fn: 'FilterForm', root: 'render' },
]

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])
const SKIP = new Set(['script', 'style', 'template'])
const TAG = /<(\/?)([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/g
const ATTR = /([\w:-]+)(?:="([^"]*)")?/g

interface Ref {
  file: string
  line: number
  component: string | null
  parent: number
}

interface Node {
  file: string
  start: number
  end: number
  tag: string
  parent: Node | null
  order: number
}

const lineOf = (source: ts.SourceFile, position: number): number => {
  return source.getLineAndCharacterOfPosition(position).line + 1
}

function findFunction(source: ts.SourceFile, name: string): ts.FunctionLikeDeclaration | null {
  let found: ts.FunctionLikeDeclaration | null = null
  const visit = (node: ts.Node): void => {
    if (found !== null) return
    if (ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node) || ts.isArrowFunction(node)) {
      const own = ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node) ? node.name?.getText(source) : undefined
      if (own === name) {
        found = node
        return
      }
    }
    if (ts.isVariableDeclaration(node) && node.name.getText(source) === name) {
      const init = node.initializer
      if (init !== undefined && (ts.isArrowFunction(init) || ts.isFunctionExpression(init))) {
        found = init
        return
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return found
}

function findReturn(fn: ts.FunctionLikeDeclaration): ts.Expression | null {
  if (fn.body === undefined) return null
  if (!ts.isBlock(fn.body)) return fn.body
  let found: ts.Expression | null = null
  let hasJsx = false
  const visit = (node: ts.Node): void => {
    if (ts.isReturnStatement(node) && node.expression !== undefined) {
      const jsx = containsJsx(node.expression)
      if (jsx) {
        found = node.expression
        hasJsx = true
      } else if (!hasJsx) {
        found = node.expression
      }
      return
    }
    if (ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node) || ts.isArrowFunction(node)) return
    ts.forEachChild(node, visit)
  }
  visit(fn.body)
  return found
}

function containsJsx(expression: ts.Expression): boolean {
  let found = false
  const visit = (node: ts.Node): void => {
    if (found) return
    if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node) || ts.isJsxFragment(node)) {
      found = true
      return
    }
    ts.forEachChild(node, visit)
  }
  visit(expression)
  return found
}

function buildTree(part: Part): Node[] {
  const nodes: Node[] = []
  const seen = new Set<string>()
  const source = appSourceFile(part.file)
  if (source === null) return nodes
  const fn = findFunction(source, part.fn)
  if (fn === null) return nodes
  const returned = findReturn(fn)
  if (returned === null) return nodes
  walkExpression(returned, part.file, null, seen, nodes)
  nodes.forEach((node, order) => {
    node.order = order
  })
  return nodes
}

function walkExpression(
  expression: ts.Expression | ts.Node,
  file: string,
  parent: Node | null,
  seen: Set<string>,
  nodes: Node[],
): void {
  if (ts.isJsxElement(expression)) {
    walkElement(expression, file, parent, seen, nodes)
    return
  }
  if (ts.isJsxSelfClosingElement(expression)) {
    walkSelfClosing(expression, file, parent, seen, nodes)
    return
  }
  if (ts.isJsxFragment(expression)) {
    for (const child of expression.children) walkChild(child, file, parent, seen, nodes)
    return
  }
  if (ts.isArrowFunction(expression) || ts.isFunctionExpression(expression) || ts.isFunctionDeclaration(expression)) return
  ts.forEachChild(expression, (child) => {
    walkExpression(child, file, parent, seen, nodes)
  })
}

function walkChild(
  child: ts.JsxChild,
  file: string,
  parent: Node | null,
  seen: Set<string>,
  nodes: Node[],
): void {
  if (ts.isJsxElement(child) || ts.isJsxSelfClosingElement(child) || ts.isJsxFragment(child)) {
    walkExpression(child, file, parent, seen, nodes)
    return
  }
  if (ts.isJsxExpression(child) && child.expression !== undefined) {
    walkExpression(child.expression, file, parent, seen, nodes)
  }
}

function walkElement(
  node: ts.JsxElement,
  file: string,
  parent: Node | null,
  seen: Set<string>,
  nodes: Node[],
): void {
  const source = appSourceFile(file)
  if (source === null) return
  const tag = node.openingElement.tagName.getText(source)
  const own: Node = {
    file,
    start: lineOf(source, node.getStart(source)),
    end: lineOf(source, node.getEnd()),
    tag,
    parent,
    order: 0,
  }
  nodes.push(own)
  const component = componentFile(file, tag, seen)
  if (component !== null) expandComponent(component, own, seen, nodes)
  for (const child of node.children) walkChild(child, file, own, seen, nodes)
}

function walkSelfClosing(
  node: ts.JsxSelfClosingElement,
  file: string,
  parent: Node | null,
  seen: Set<string>,
  nodes: Node[],
): void {
  const source = appSourceFile(file)
  if (source === null) return
  const tag = node.tagName.getText(source)
  const own: Node = {
    file,
    start: lineOf(source, node.getStart(source)),
    end: lineOf(source, node.getEnd()),
    tag,
    parent,
    order: 0,
  }
  nodes.push(own)
  const component = componentFile(file, tag, seen)
  if (component !== null) expandComponent(component, own, seen, nodes)
}

function componentFile(file: string, tag: string, seen: Set<string>): string | null {
  if (tag === '' || tag[0] !== tag[0].toUpperCase()) return null
  const resolved = importsOf(file).get(tag)
  if (resolved === undefined) return null
  const key = `${resolved}#${tag}`
  if (seen.has(key)) return null
  return resolved
}

function expandComponent(file: string, parent: Node, seen: Set<string>, nodes: Node[]): void {
  const key = `${file}#${parent.tag}`
  seen.add(key)
  const source = appSourceFile(file)
  if (source === null) return
  const fn = findFunction(source, parent.tag)
  if (fn === null) return
  const returned = findReturn(fn)
  if (returned === null) return
  walkExpression(returned, file, parent, seen, nodes)
}

function mapLine(nodes: Node[], file: string, line: number): Node | null {
  let best: Node | null = null
  for (const node of nodes) {
    if (node.file !== file) continue
    if (line < node.start || line > node.end) continue
    if (best === null || node.end - node.start < best.end - best.start) best = node
  }
  return best
}

function readRefs(): Ref[] {
  const html = htmlFiles(OUT_DIR)
    .map((file) => readFileSync(file, 'utf8'))
    .join('\n')
  const refs: Ref[] = []
  const stack: { tag: string; ref: number }[] = []
  let skipDepth = 0
  for (const match of html.matchAll(TAG)) {
    const [, slash, rawTag, rawAttrs, selfClose] = match
    const tag = (rawTag ?? '').toLowerCase()
    if (slash === '/') {
      for (let index = stack.length - 1; index >= 0; index -= 1) {
        if (stack[index]?.tag !== tag) continue
        if (SKIP.has(tag) && skipDepth > 0) skipDepth -= 1
        stack.length = index
        break
      }
      continue
    }
    const values = new Map<string, string>()
    for (const attr of (rawAttrs ?? '').matchAll(ATTR)) values.set(attr[1] ?? '', attr[2] ?? '')
    const skipping = skipDepth > 0 || SKIP.has(tag)
    if (SKIP.has(tag)) skipDepth += 1
    let ref = -1
    if (!skipping) {
      const source = values.get('data-src') ?? ''
      const render = values.get('data-render') ?? ''
      let file = ''
      let line = 0
      if (source !== '') {
        const at = source.lastIndexOf(':')
        if (at > 0) {
          file = source.slice(0, at)
          line = Number(source.slice(at + 1))
        }
        if (file !== '' && Number.isFinite(line)) {
          ref = refs.length
          refs.push({ file, line, component: null, parent: nearest(stack) })
        }
      }
      if (ref === -1 && render !== '') {
        const hash = render.indexOf('#')
        if (hash > 0) {
          ref = refs.length
          refs.push({ file: render.slice(0, hash), line: 0, component: render.slice(hash + 1), parent: nearest(stack) })
        }
      } else if (ref !== -1 && render !== '') {
        refs[ref]!.component = render.slice(render.indexOf('#') + 1)
      }
    }
    if (VOID.has(tag) || selfClose === '/') continue
    stack.push({ tag, ref })
  }
  return refs
}

function nearest(stack: { tag: string; ref: number }[]): number {
  for (let index = stack.length - 1; index >= 0; index -= 1) {
    const ref = stack[index]?.ref ?? -1
    if (ref !== -1) return ref
  }
  return -1
}

function htmlFiles(dir: string): string[] {
  const files: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) files.push(...htmlFiles(path))
    else if (entry.name.endsWith('.html')) files.push(path)
  }
  return files
}

function isDescendant(refs: Ref[], index: number, root: number): boolean {
  let parent = refs[index]?.parent ?? -1
  while (parent !== -1) {
    if (parent === root) return true
    parent = refs[parent]?.parent ?? -1
  }
  return false
}

function rootIndices(refs: Ref[], part: Part): number[] {
  const roots: number[] = []
  refs.forEach((ref, index) => {
    if (part.root === 'render' && ref.component === part.fn && ref.file === part.file) roots.push(index)
    if (part.root === 'details' && ref.file === DETAILS && ref.line === 222) roots.push(index)
  })
  return roots
}

interface Mapped {
  ref: Ref
  node: Node
}

function checkInstance(nodes: Node[], refs: Ref[], indices: number[]): string[] {
  const failures: string[] = []
  const mapped: Mapped[] = []
  const cursors = new Map<string, number>()
  for (const index of indices) {
    const ref = refs[index]
    if (ref === undefined) continue
    let node: Node | null = null
    if (ref.component !== null && ref.line === 0) {
      const candidates = nodes.filter((item) => item.file === ref.file)
      const cursor = cursors.get(ref.file) ?? 0
      node = candidates[cursor] ?? null
      cursors.set(ref.file, cursor + 1)
    } else if (ref.line > 0) {
      node = mapLine(nodes, ref.file, ref.line)
    }
    if (node !== null) mapped.push({ ref, node })
  }
  if (mapped.length === 0) return failures
  for (let index = 1; index < mapped.length; index += 1) {
    const before = mapped[index - 1]!
    const now = mapped[index]!
    if (now.node.order >= before.node.order) continue
    failures.push(
      `${describe(before.ref)} appears before ${describe(now.ref)}, the source has ${describeNode(now.node)} before ${describeNode(before.node)}`,
    )
    break
  }
  const set = new Set(mapped.map((entry) => entry.node))
  const byRef = new Map(mapped.map((entry) => [entry.ref, entry.node]))
  for (const entry of mapped) {
    let expected = entry.node.parent
    while (expected !== null && !set.has(expected)) expected = expected.parent
    let dom = refs[entry.ref.parent]
    let domNode: Node | undefined
    while (dom !== undefined) {
      domNode = byRef.get(dom)
      if (domNode !== undefined) break
      dom = refs[dom.parent]
    }
    if (expected !== (domNode ?? null)) {
      failures.push(
        `${describe(entry.ref)} sits under ${domNode === undefined ? 'nothing' : describeNode(domNode)}, the source has it under ${describeNode(expected)}`,
      )
      break
    }
  }
  return failures
}

function describe(ref: Ref): string {
  return ref.line > 0 ? `${ref.file}:${ref.line}` : `${ref.file}#${ref.component ?? '?'}`
}

function describeNode(node: Node | null): string {
  if (node === null) return 'the root'
  return `${node.file}:${node.start} <${node.tag}>`
}

const OUT_DIR = process.argv[2] ?? 'dist'
const refs = readRefs()
const reported = new Set<string>()
let checked = 0
for (const part of PARTS) {
  const nodes = buildTree(part)
  if (nodes.length === 0) {
    const message = `${part.label}: source unavailable at the pin`
    if (!reported.has(message)) {
      reported.add(message)
      console.log(`fail: ${message}`)
    }
    continue
  }
  const roots = rootIndices(refs, part)
  if (roots.length === 0) {
    const message = `${part.label}: no data-src/data-render elements found`
    if (!reported.has(message)) {
      reported.add(message)
      console.log(`fail: ${message}`)
    }
    continue
  }
  for (const root of roots) {
    const indices = [root, ...refs.map((_, index) => index).filter((index) => index !== root && isDescendant(refs, index, root))]
    const failures = checkInstance(nodes, refs, indices)
    checked += 1
    for (const failure of failures) {
      const message = `${part.label}: ${failure}`
      if (reported.has(message)) continue
      reported.add(message)
      console.log(`fail: ${message}`)
    }
  }
}

console.log(`arrangement check: ${PARTS.length} parts, ${checked} instances read, ${reported.size} failures`)
if (reported.size > 0) process.exitCode = 1
