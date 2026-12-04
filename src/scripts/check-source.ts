/**
 * Reads a pinned app source file. The snapshot wins, and the app repo at the
 * recorded commit supplies the files the landing does not vendor.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { posix } from 'node:path'
import ts from 'typescript'

const SNAPSHOT = 'src/app-snapshot/sources'
const SOURCE = 'src/app-snapshot/SOURCE'
const EXTENSIONS = ['.tsx', '.ts', '/index.tsx', '/index.ts']

const cache = new Map<string, string | null>()
const parsed = new Map<string, ts.SourceFile>()

interface Pin {
  repo: string
  commit: string
}

function readPin(): Pin {
  const text = readFileSync(SOURCE, 'utf8')
  const repo = /^repo:\s*(.+)$/m.exec(text)?.[1]?.trim() ?? ''
  const commit = /^commit:\s*([0-9a-f]+)$/m.exec(text)?.[1] ?? ''
  return { repo, commit }
}

const pin = readPin()

export function readAppSource(file: string): string | null {
  if (cache.has(file)) return cache.get(file) ?? null
  const snapshot = `${SNAPSHOT}/${file}.txt`
  let text: string | null = null
  if (existsSync(snapshot)) {
    text = readFileSync(snapshot, 'utf8')
  } else if (pin.repo !== '' && pin.commit !== '') {
    try {
      text = execFileSync('git', ['-C', pin.repo, 'show', `${pin.commit}:src/${file}`], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      })
    } catch {
      text = null
    }
  }
  cache.set(file, text)
  return text
}

export function hasAppSource(file: string): boolean {
  return readAppSource(file) !== null
}

export function appSourceFile(file: string): ts.SourceFile | null {
  const text = readAppSource(file)
  if (text === null) return null
  const cached = parsed.get(file)
  if (cached !== undefined) return cached
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  parsed.set(file, source)
  return source
}

/**
 * Resolves a module specifier from one app file to a snapshot path.
 */
export function resolveAppImport(from: string, specifier: string): string | null {
  let base: string
  if (specifier.startsWith('@/')) base = specifier.slice(2)
  else if (specifier.startsWith('.')) base = posix.normalize(posix.join(posix.dirname(from), specifier))
  else return null
  for (const extension of EXTENSIONS) {
    const candidate = `${base}${extension}`
    if (hasAppSource(candidate)) return candidate
  }
  return null
}

/**
 * Maps each locally imported name to the app file it comes from.
 */
export function importsOf(file: string): Map<string, string> {
  const source = appSourceFile(file)
  const imports = new Map<string, string>()
  if (source === null) return imports
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement)) continue
    if (!ts.isStringLiteral(statement.moduleSpecifier)) continue
    const specifier = statement.moduleSpecifier.text
    const clause = statement.importClause
    if (clause === undefined) continue
    if (clause.name !== undefined) {
      const resolved = resolveAppImport(file, specifier)
      if (resolved !== null) imports.set(clause.name.text, resolved)
    }
    const bindings = clause.namedBindings
    if (bindings === undefined) continue
    if (ts.isNamespaceImport(bindings)) continue
    for (const element of bindings.elements) {
      const resolved = resolveAppImport(file, specifier)
      if (resolved !== null) imports.set(element.name.text, resolved)
    }
  }
  return imports
}
