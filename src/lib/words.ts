/*
 * Decorative word field for the hero gutters. Eight fixed rows, one word per
 * side per row, mirrored around the card centre. The words are hand-set in
 * site.ts. The layout is seeded and built at build time, so the same commit
 * always renders the same positions.
 */

import { wordFieldRows } from '../content/site'

export const FIELD_MIN_WIDTH = 1440
export const FIELD_HEIGHT = 1000
export const CARD_WIDTH = 1024
export const MIN_CLEARANCE = 8
export const ROWS = 8
export const MAX_WORDS = ROWS * 2
export const DEFAULT_SEED = 0x51d3
export const JITTER_X = 8
export const JITTER_ROTATION = 3

const WIDTHS = [FIELD_MIN_WIDTH, 1920, 2560] as const
const EDGE_MARGIN = 4
const LINE_HEIGHT = 1.1
const WIDTH_SAFETY = 1.02

/**
 * Rank 1 to 8, largest to smallest, top to bottom.
 * Both sides of a row share the size.
 */
export const RANK_FONT_SIZE = [18, 16, 15, 14, 13, 12, 11, 10] as const

/**
 * Rank 1 to 8 opacity. Both sides of a row share it.
 * Rank 1 is faintest so the field recedes behind the card.
 */
export const RANK_OPACITY = [0.42, 0.54, 0.92, 0.66, 0.42, 0.28, 0.22, 0.22] as const

export const WORD_ROWS = wordFieldRows

/*
 * Advance widths per em, read from the self-hosted woff2 files with the
 * default weight. The rendered weights are lighter, so these stay an upper
 * bound. The layout only needs a conservative box, never a pixel match.
 */
const BRICOLAGE_RATIO: Record<string, number> = {
  '0': 0.67, '1': 0.36, '2': 0.613, '3': 0.611, '4': 0.638, '5': 0.615,
  ' ': 0.223, '.': 0.252, B: 0.692, C: 0.685, F: 0.601, G: 0.729,
  I: 0.303, K: 0.697, L: 0.509, M: 0.955, N: 0.79, O: 0.725, P: 0.654,
  R: 0.688, S: 0.658, T: 0.579, U: 0.733, V: 0.682, W: 1.001,
  X: 0.719, Y: 0.662, a: 0.595, b: 0.648, c: 0.571, d: 0.649, e: 0.587,
  f: 0.408, g: 0.607, h: 0.643, i: 0.286, k: 0.605, l: 0.283, m: 0.963,
  n: 0.643, o: 0.612, p: 0.648, r: 0.446, s: 0.549, t: 0.406, u: 0.634,
  v: 0.585, w: 0.881, x: 0.587, y: 0.608,
}

type Side = 'left' | 'right'

export interface Placement {
  text: string
  row: number
  side: Side
  rank: number
  fontSize: number
  opacity: number
  center: number // card edge to the rotated box centre
  gap: number // card edge to the rotated box near edge
  width: number // rotated bounding box width
  height: number // rotated bounding box height
  boxTop: number // rotated bounding box top
  cssTop: number // css top of the unrotated box
  cssNear: number // css offset from the card edge to the unrotated box
  rotation: number
  jitterX: number
}

interface RowSpec {
  row: number
  left: string
  right: string
}

interface Draft extends Placement {
  rawWidth: number
  rawHeight: number
}

function rowSpecs(): RowSpec[] {
  return WORD_ROWS.map(([left, right], row) => ({ row, left, right }))
}

function hash32(input: string): number {
  let hash = 2166136261
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

/**
 * Small deterministic PRNG. Same seed, same sequence on every build.
 */
function mulberry32(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

function round2(value: number): number {
  return Number(value.toFixed(2))
}

function estimateWidth(text: string, fontSize: number): number {
  let em = 0
  for (const char of text) em += BRICOLAGE_RATIO[char] ?? 0.62
  return Math.ceil(em * fontSize * WIDTH_SAFETY)
}

function gutterWidth(width: number): number {
  return Math.max(0, (width - CARD_WIDTH) / 2)
}

function xRange(placement: Placement): [number, number] {
  if (placement.side === 'left') {
    return [-(placement.gap + placement.width), -placement.gap]
  }
  return [placement.gap, placement.gap + placement.width]
}

function overlaps(first: Placement, second: Placement): boolean {
  const [firstStart, firstEnd] = xRange(first)
  const [secondStart, secondEnd] = xRange(second)
  const horizontal =
    firstStart < secondEnd + MIN_CLEARANCE &&
    secondStart < firstEnd + MIN_CLEARANCE
  const vertical =
    first.boxTop < second.boxTop + second.height + MIN_CLEARANCE &&
    second.boxTop < first.boxTop + first.height + MIN_CLEARANCE
  return horizontal && vertical
}

/**
 * Throws when a box leaves the gutter, leaves the field or gets closer than
 * the clearance to another word. Called for every width at build time.
 */
export function validateLayout(placements: readonly Placement[], width: number): void {
  const gutter = gutterWidth(width)
  for (let index = 0; index < placements.length; index += 1) {
    const placement = placements[index]
    if (placement.gap < MIN_CLEARANCE) {
      throw new Error(
        `word field: "${placement.text}" sits ${placement.gap}px from the card edge at ${width}px`,
      )
    }
    if (placement.gap + placement.width + EDGE_MARGIN > gutter) {
      throw new Error(
        `word field: "${placement.text}" crosses the gutter edge at ${width}px`,
      )
    }
    if (placement.boxTop < 0 || placement.boxTop + placement.height > FIELD_HEIGHT) {
      throw new Error(
        `word field: "${placement.text}" leaves the field at ${width}px`,
      )
    }
    for (let other = index + 1; other < placements.length; other += 1) {
      if (overlaps(placement, placements[other])) {
        throw new Error(
          `word field: "${placement.text}" overlaps "${placements[other].text}" at ${width}px`,
        )
      }
    }
  }
}

function buildDrafts(seed: number): Draft[] {
  const drafts: Draft[] = []

  for (const spec of rowSpecs()) {
    const random = mulberry32(hash32(`${seed}:row:${spec.row}`))
    const jitterX = round2(random() * 2 * JITTER_X - JITTER_X)
    const rotation = round2(random() * 2 * JITTER_ROTATION - JITTER_ROTATION)
    const rank = spec.row + 1
    const fontSize = RANK_FONT_SIZE[spec.row]
    const opacity = RANK_OPACITY[spec.row]
    const rowCenter = (spec.row + 0.5) * (FIELD_HEIGHT / ROWS)

    const sides: [Side, string][] = [
      ['left', spec.left],
      ['right', spec.right],
    ]
    for (const [side, text] of sides) {
      const rawWidth = estimateWidth(text, fontSize)
      const rawHeight = Math.ceil(fontSize * LINE_HEIGHT)
      const sideRotation = side === 'left' ? rotation : -rotation
      const radians = (Math.abs(sideRotation) * Math.PI) / 180
      const width = Math.ceil(rawWidth * Math.cos(radians) + rawHeight * Math.sin(radians))
      const height = Math.ceil(rawWidth * Math.sin(radians) + rawHeight * Math.cos(radians))
      const extraX = (width - rawWidth) / 2
      const extraY = (height - rawHeight) / 2
      const cssTop = round2(rowCenter - rawHeight / 2)

      drafts.push({
        text,
        row: spec.row,
        side,
        rank,
        fontSize,
        opacity,
        center: 0,
        gap: 0,
        width,
        height,
        boxTop: round2(cssTop - extraY),
        cssTop,
        cssNear: round2(extraX),
        rotation: sideRotation,
        jitterX,
        rawWidth,
        rawHeight,
      })
    }
  }

  return drafts
}

function buildPlacements(seed: number): Placement[] {
  const drafts = buildDrafts(seed)
  const maxWidth = Math.max(...drafts.map((draft) => draft.width))
  const gutter = gutterWidth(FIELD_MIN_WIDTH)
  const baseCenter = gutter - EDGE_MARGIN - JITTER_X - maxWidth / 2

  return drafts.map((draft) => {
    const center = round2(baseCenter + draft.jitterX)
    const gap = round2(center - draft.width / 2)
    return {
      ...draft,
      center,
      gap,
      cssNear: round2(gap + (draft.width - draft.rawWidth) / 2),
    }
  })
}

/**
 * Returns the 16 placements for the field, or nothing below the cut-off width.
 * Every box is validated against the 1440 gutter, the narrowest that shows it.
 */
export function layoutWords(width: number, seed: number = DEFAULT_SEED): Placement[] {
  if (width < FIELD_MIN_WIDTH) return []
  const placements = buildPlacements(seed)
  for (const candidate of WIDTHS) {
    if (candidate <= width) validateLayout(placements, candidate)
  }
  return placements
}
