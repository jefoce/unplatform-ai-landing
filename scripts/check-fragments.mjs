import { readFileSync, readdirSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { gzipSync } from 'node:zlib'

// Fails when a flow fragment grows more than 10 percent over the gzip size
// recorded in scripts/fragment-baseline.json at the start of this round.
// Reads dist/, so run it after a build.

const DIST = 'dist/flows'
const BASELINE = 'scripts/fragment-baseline.json'
const LIMIT = 1.1

const baseline = JSON.parse(readFileSync(BASELINE, 'utf8'))
const files = []

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) walk(path)
    else if (entry.name.endsWith('.html')) files.push(path)
  }
}

walk(DIST)
files.sort()
const keys = new Set()
let failed = false
console.log('fragment                       baseline  gzip  ceiling')
for (const path of files) {
  const key = relative(DIST, path).split(sep).join('/')
  keys.add(key)
  const size = gzipSync(readFileSync(path)).length
  const base = baseline[key]
  if (base === undefined) {
    console.log(`${key.padEnd(30)} ${'new'.padStart(8)} ${String(size).padStart(5)} ${'-'.padStart(8)} OVER`)
    failed = true
    continue
  }
  const ceiling = Math.floor(base * LIMIT)
  const over = size > ceiling
  const line = `${key.padEnd(30)} ${String(base).padStart(8)} ${String(size).padStart(5)} ${String(ceiling).padStart(8)}`
  console.log(over ? `${line} OVER` : line)
  if (over) failed = true
}

for (const key of Object.keys(baseline)) {
  if (!keys.has(key)) console.log(`${key}: missing from dist/flows`)
}

if (failed) {
  console.log('fail: a fragment is over its baseline plus 10 percent')
  process.exitCode = 1
} else {
  console.log(`pass: ${files.length} fragments within baseline plus 10 percent`)
}
