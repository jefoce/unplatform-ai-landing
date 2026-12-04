import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { VIEW_STORE, pureViewStore } from './pure-view-store.mjs'

// Local only: the app repo must be reachable. Reports snapshot files that differ
// from the same path at the SOURCE pin. Pass --tag to compare against a tag.
// Never writes anything.

const args = process.argv.slice(2)

function arg(name) {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args[i + 1] : undefined
}

const SNAPSHOT = 'src/app-snapshot'
const sourceText = readFileSync(join(SNAPSHOT, 'SOURCE'), 'utf8')
const sourceRepo = /^repo:\s*(.+)$/m.exec(sourceText)?.[1]?.trim()
const sourceCommit = /^commit:\s*(.+)$/m.exec(sourceText)?.[1]?.trim()
const REPO = arg('repo') ?? sourceRepo
if (!REPO) throw new Error('No repo. Pass --repo or add a repo line to src/app-snapshot/SOURCE')

const listed = sourceText
  .split('\n')
  .map((line) => line.trim())
  .filter((line) => line.startsWith(`${SNAPSHOT}/`))

function git(argv) {
  return execFileSync('git', ['-C', REPO, ...argv], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  })
}

const pin = arg('commit') ?? sourceCommit
if (!pin) throw new Error('No pin. Add a commit line to src/app-snapshot/SOURCE or pass --commit')
const tag = arg('tag')
const target = tag ?? pin
const differing = []

for (const snapshotPath of listed) {
  const appPath = `src/${snapshotPath.slice(`${SNAPSHOT}/`.length)}`
  let tagged
  try {
    tagged = git(['show', `${target}:${appPath}`])
  } catch {
    differing.push(`${snapshotPath} (missing at ${target})`)
    continue
  }
  let expected
  try {
    expected = appPath === VIEW_STORE ? pureViewStore(tagged) : tagged
  } catch {
    differing.push(`${snapshotPath} (cannot apply the snapshot transform)`)
    continue
  }
  if (expected !== readFileSync(snapshotPath, 'utf8')) differing.push(snapshotPath)
}

// Compares the pinned pending utilities with the app globals at the same pin.
function pendingUtilities(css) {
  const start = css.indexOf('/* Pending card effect')
  const end = css.indexOf('/* status:end */')
  if (start < 0 || end < 0) return null
  return css.slice(start, end).trim()
}

const appCss = git(['show', `${target}:src/app/globals.css`])
const glassCss = readFileSync('src/styles/glass.css', 'utf8')
const glassStart = glassCss.indexOf('/* Pending utilities from')
const glassEnd = glassCss.indexOf('/* Landing layer')
const glassPending =
  glassStart < 0 || glassEnd < 0 ? null : glassCss.slice(glassCss.indexOf('\n', glassStart) + 1, glassEnd).trim()
const appPending = pendingUtilities(appCss)

if (appPending === null || glassPending !== appPending) {
  differing.push('src/styles/glass.css (pending utilities)')
}

if (differing.length === 0) {
  const where = tag ? `tag ${tag} (pin ${pin})` : `pin ${pin}`
  console.log(`In sync with ${REPO} ${where}: ${listed.length} files and the pending utilities`)
} else {
  console.log(`Differs from ${REPO} ${target}: ${differing.length} of ${listed.length} files`)
  for (const file of differing) console.log(file)
  process.exitCode = 1
}
