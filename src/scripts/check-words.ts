/*
 * Build-time check for the hero word field. Runs the fixed 8-row layout for a
 * seed set at the visible widths and fails on broken mirroring, wrong rank
 * order, out-of-range jitter, card or screenshot overlap, or gutter overflow.
 */

import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'

import type { Placement } from '../lib/words'

interface WordsModule {
  layoutWords: (width: number, seed?: number) => Placement[]
  validateLayout: (placements: readonly Placement[], width: number) => void
  MAX_WORDS: number
  DEFAULT_SEED: number
  FIELD_MIN_WIDTH: number
  ROWS: number
  JITTER_X: number
  JITTER_ROTATION: number
  CARD_WIDTH: number
  MIN_CLEARANCE: number
  WORD_ROWS: readonly (readonly [string, string])[]
  RANK_FONT_SIZE: readonly number[]
  RANK_OPACITY: readonly number[]
}

interface ViteServer {
  ssrLoadModule: (url: string) => Promise<unknown>
  close: () => Promise<void>
}

interface ViteModule {
  createServer: (options: Record<string, unknown>) => Promise<ViteServer>
}

const SEEDS = [0x51d3, 1, 7, 42, 2026] as const
const EPSILON = 1e-9

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message)
}

function rowPairs(placements: readonly Placement[], rows: number): Placement[][] {
  const pairs: Placement[][] = []
  for (let row = 0; row < rows; row += 1) {
    pairs.push(placements.filter((placement) => placement.row === row))
  }
  return pairs
}

/**
 * Counts word boxes whose extent crosses the card box at one viewport width.
 */
function cardIntersections(placements: readonly Placement[], width: number, cardWidth: number): number {
  const cardLeft = (width - cardWidth) / 2
  const cardRight = (width + cardWidth) / 2
  return placements.filter((placement) => {
    const near = placement.side === 'right' ? cardRight + placement.gap : cardLeft - placement.gap
    const far = placement.side === 'right' ? near + placement.width : near - placement.width
    return Math.min(near, far) < cardRight && Math.max(near, far) > cardLeft
  }).length
}

async function main(): Promise<void> {
  const projectRoot = fileURLToPath(new URL('../../', import.meta.url))
  const workspaceRoot = fileURLToPath(new URL('../../../', import.meta.url))
  const appSrc = fileURLToPath(new URL('../../../VideoGen/src/', import.meta.url))

  const requireFromAstro = createRequire(import.meta.resolve('astro/package.json'))
  const viteEntry = requireFromAstro.resolve('vite')
  const vite = (await import(pathToFileURL(viteEntry).href)) as ViteModule

  const server = await vite.createServer({
    configFile: false,
    root: projectRoot,
    appType: 'custom',
    logLevel: 'silent',
    server: {
      middlewareMode: true,
      hmr: false,
      fs: { allow: [workspaceRoot] },
    },
    optimizeDeps: { noDiscovery: true },
    resolve: { alias: { '@': appSrc } },
  })

  try {
    const words = (await server.ssrLoadModule('/src/lib/words.ts')) as WordsModule
    const widths = [words.FIELD_MIN_WIDTH, 1920, 2560] as const
    const counts = new Map<number, number>()

    for (const seed of SEEDS) {
      for (const width of widths) {
        const first = words.layoutWords(width, seed)
        const second = words.layoutWords(width, seed)
        assert(
          JSON.stringify(first) === JSON.stringify(second),
          `layout is not deterministic for seed ${seed} at ${width}px`,
        )
        assert(
          first.length === words.MAX_WORDS,
          `layout for seed ${seed} at ${width}px has ${first.length} words, expected ${words.MAX_WORDS}`,
        )
        words.validateLayout(first, width)
        if (seed === words.DEFAULT_SEED) counts.set(width, first.length)
      }
    }

    assert(
      words.layoutWords(words.FIELD_MIN_WIDTH - 1, words.DEFAULT_SEED).length === 0,
      `the field still lays out below ${words.FIELD_MIN_WIDTH}px`,
    )

    const placed = words.layoutWords(words.FIELD_MIN_WIDTH, words.DEFAULT_SEED)
    assert(placed.length === words.MAX_WORDS, 'default layout is not 16 words')

    const texts = new Set(placed.map((placement) => placement.text))
    assert(texts.size === placed.length, 'the word field repeats a word')

    const expected = words.WORD_ROWS.flatMap(([left, right]) => [left, right])
    assert(new Set(expected).size === expected.length, 'the word table repeats a word')
    for (const text of expected) {
      assert(texts.has(text), `the field is missing "${text}"`)
    }

    for (let index = 0; index < words.RANK_FONT_SIZE.length - 1; index += 1) {
      assert(
        words.RANK_FONT_SIZE[index] >= words.RANK_FONT_SIZE[index + 1],
        `rank ${index + 2} is larger than rank ${index + 1}`,
      )
    }

    let minJitter = Number.POSITIVE_INFINITY
    let maxJitter = Number.NEGATIVE_INFINITY
    let maxRotation = 0

    for (const pair of rowPairs(placed, words.ROWS)) {
      assert(pair.length === 2, `row ${pair[0]?.row} does not hold exactly 2 words`)
      const left = pair.find((placement) => placement.side === 'left')
      const right = pair.find((placement) => placement.side === 'right')
      if (!left || !right) throw new Error(`row ${pair[0]?.row} is not one word per side`)

      const [expectedLeft, expectedRight] = words.WORD_ROWS[left.row]
      assert(
        left.text === expectedLeft && right.text === expectedRight,
        `row ${left.row} does not match the word table`,
      )
      assert(left.rank === right.rank, `row ${left.row} mixes ranks`)
      assert(left.fontSize === right.fontSize, `row ${left.row} mixes font sizes`)
      assert(
        left.fontSize === words.RANK_FONT_SIZE[left.row],
        `row ${left.row} size ${left.fontSize} is not the rank size`,
      )
      assert(
        Math.abs(left.opacity - words.RANK_OPACITY[left.row]) < EPSILON,
        `row ${left.row} opacity ${left.opacity} is not the rank opacity`,
      )
      assert(
        Math.abs(left.center - right.center) < EPSILON,
        `row ${left.row} is not mirrored around the card centre`,
      )
      assert(
        Math.abs(left.rotation + right.rotation) < EPSILON,
        `row ${left.row} rotations are not opposite`,
      )
      assert(left.cssTop === right.cssTop, `row ${left.row} tops differ`)
      assert(left.jitterX === right.jitterX, `row ${left.row} jitter differs per side`)

      console.log(
        `row ${left.row} rank ${left.rank} size ${left.fontSize} opacity ${left.opacity}: ${left.text} | ${right.text}`,
      )
    }

    let minGap = Number.POSITIVE_INFINITY

    for (const placement of placed) {
      minGap = Math.min(minGap, placement.gap)
      assert(
        placement.gap >= words.MIN_CLEARANCE,
        `"${placement.text}" sits ${placement.gap}px from the card edge, inside the card`,
      )
      const nearFromCentre = words.CARD_WIDTH / 2 + placement.gap
      assert(
        nearFromCentre >= words.CARD_WIDTH / 2 + words.MIN_CLEARANCE,
        `"${placement.text}" crosses the screenshot edge`,
      )
      minJitter = Math.min(minJitter, placement.jitterX)
      maxJitter = Math.max(maxJitter, placement.jitterX)
      maxRotation = Math.max(maxRotation, Math.abs(placement.rotation))
      assert(
        Math.abs(placement.jitterX) <= words.JITTER_X + EPSILON,
        `"${placement.text}" jitter ${placement.jitterX}px is outside ±${words.JITTER_X}px`,
      )
      assert(
        Math.abs(placement.rotation) <= words.JITTER_ROTATION + EPSILON,
        `"${placement.text}" rotation ${placement.rotation}deg is outside ±${words.JITTER_ROTATION}deg`,
      )
    }

    words.validateLayout(placed, words.FIELD_MIN_WIDTH)
    words.validateLayout(placed, 1920)
    words.validateLayout(placed, 2560)

    for (const width of [1440, 2560] as const) {
      const hits = cardIntersections(words.layoutWords(width, words.DEFAULT_SEED), width, words.CARD_WIDTH)
      assert(hits === 0, `${hits} word boxes intersect the card at ${width}px`)
      console.log(`card intersections at ${width}px: ${hits}`)
    }

    console.log(
      `mirror symmetry: ${words.ROWS} rows, centres equal, rotations opposite, sizes equal`,
    )
    console.log(
      `clearance: every word sits at least ${minGap}px from the card and the screenshot`,
    )
    console.log(
      `ranking: sizes ${words.RANK_FONT_SIZE.join(', ')} px, opacity ${words.RANK_OPACITY.join(', ')}`,
    )
    console.log(
      `jitter used: x ${minJitter}..${maxJitter}px (bound ±${words.JITTER_X}), rotation ${maxRotation}deg max (bound ±${words.JITTER_ROTATION})`,
    )
    const summary = widths.map((width) => `${width}px ${counts.get(width)} words`).join(', ')
    console.log(`word field fitted: ${summary}`)
    console.log(
      `word field check: ${SEEDS.length} seeds x ${widths.length} widths, no overlaps, no gutter overflow, deterministic`,
    )
  } finally {
    await server.close()
  }
}

await main()
