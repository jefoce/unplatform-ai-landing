import { readFileSync, readdirSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { gzipSync } from 'node:zlib'

// Fails when the heaviest step file of a flow grows more than 10 percent over
// the gzip size of that flow's old single fragment, recorded in
// scripts/fragment-baseline.json at the start of this round.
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

// One directory per flow holds its step files. A step file is one slide.
const byFlow = new Map()
for (const path of files) {
  const parts = relative(DIST, path).split(sep)
  if (parts.length !== 3) continue
  const flowKey = `${parts[0]}/${parts[1]}`
  const stepFile = parts[2]
  const step = Number(stepFile.replace(/\.html$/, ''))
  const list = byFlow.get(flowKey) ?? []
  list.push({ stepFile, step, size: gzipSync(readFileSync(path)).length })
  byFlow.set(flowKey, list)
}

let failed = false
console.log('flow                           baseline  maxstep  ceiling  file')
for (const key of Object.keys(baseline).sort()) {
  const flowKey = key.replace(/\.html$/, '')
  const base = baseline[key]
  const list = byFlow.get(flowKey)

  if (!list || list.length === 0) {
    console.log(`${flowKey.padEnd(30)} ${String(base).padStart(8)} ${'missing'.padStart(7)} ${'-'.padStart(8)}`)
    failed = true
    continue
  }

  const steps = list.map((entry) => entry.step).sort((a, b) => a - b)
  const contiguous = steps.every((step, at) => step === at + 1)
  if (!contiguous) {
    console.log(`${flowKey.padEnd(30)} ${String(base).padStart(8)} ${'steps'.padStart(7)} ${'-'.padStart(8)} GAP ${steps.join(',')}`)
    failed = true
    continue
  }

  const heaviest = list.reduce((a, b) => (b.size > a.size ? b : a))
  const ceiling = Math.floor(base * LIMIT)
  const over = heaviest.size > ceiling
  const line = `${flowKey.padEnd(30)} ${String(base).padStart(8)} ${String(heaviest.size).padStart(7)} ${String(ceiling).padStart(8)}  ${heaviest.stepFile}`
  console.log(over ? `${line} OVER` : line)
  if (over) failed = true
}

for (const flowKey of byFlow.keys()) {
  if (!(`${flowKey}.html` in baseline)) {
    console.log(`${flowKey}: not in the baseline`)
    failed = true
  }
}

if (failed) {
  console.log('fail: the heaviest step file is over its flow baseline plus 10 percent')
  process.exitCode = 1
} else {
  const stepCount = [...byFlow.values()].reduce((sum, list) => sum + list.length, 0)
  console.log(`pass: ${stepCount} step files across ${byFlow.size} flows within baseline plus 10 percent`)
}
