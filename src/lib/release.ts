import { repoSlug, repoUrl } from '../content/site'
import { firstSentence, readLatestRelease, stripMarkup } from './changelog'

const API_URL = `https://api.github.com/repos/${repoSlug}/releases/latest`
const REPO_API_URL = `https://api.github.com/repos/${repoSlug}`
const TIMEOUT_MS = 4000
const MAX_LINES = 3
const BULLET = /^\s*[-*]\s+(.+)$/
const GITHUB_HEADERS = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'unplatform-ai-landing',
} as const

export type ReleaseSource = 'github' | 'changelog' | 'none'

export interface ReleaseAsset {
  name: string
  bytes: number
  url: string
}

export interface Release {
  version: string | null
  date: string | null
  lines: string[]
  url: string | null
  assets: ReleaseAsset[]
  source: ReleaseSource
}

interface GithubRelease {
  tag_name: string
  published_at: string
  body: string | null
  html_url: string
  prerelease: boolean
  assets: unknown
}

/**
 * Narrows the GitHub release payload before any field is read.
 * The API response is untrusted input, like any other network body.
 */
function isGithubRelease(value: unknown): value is GithubRelease {
  if (typeof value !== 'object' || value === null) return false

  const record = value as Record<string, unknown>
  return (
    typeof record.tag_name === 'string' &&
    typeof record.published_at === 'string' &&
    (typeof record.body === 'string' || record.body === null) &&
    typeof record.html_url === 'string' &&
    typeof record.prerelease === 'boolean'
  )
}

/**
 * Keeps an asset only when its size is a finite number of bytes.
 * A changed size format drops the asset, so the row shows no number.
 */
interface GithubAsset {
  name: string
  size: number
  browser_download_url: string
}

function isGithubAsset(value: unknown): value is GithubAsset {
  if (typeof value !== 'object' || value === null) return false

  const record = value as Record<string, unknown>
  return (
    typeof record.name === 'string' &&
    typeof record.size === 'number' &&
    Number.isFinite(record.size) &&
    typeof record.browser_download_url === 'string' &&
    record.browser_download_url.startsWith('https://github.com/')
  )
}

function tagVersion(tag: string): string | null {
  const match = /^v?(\d+\.\d+\.\d+)$/.exec(tag.trim())

  return match?.[1] ?? null
}

function isoDate(value: string): string | null {
  const match = /^\d{4}-\d{2}-\d{2}/.exec(value)

  return match?.[0] ?? null
}

function addLine(lines: string[], raw: string): void {
  const text = firstSentence(stripMarkup(raw))
  if (text.length === 0 || text.includes('http') || lines.includes(text)) return
  lines.push(text)
}

/**
 * Takes up to three short lines from a release body.
 * Bullets win over paragraphs, so the notes read like a changelog.
 */
function releaseLines(body: string): string[] {
  const lines: string[] = []
  const rows = body.split(/\r?\n/)

  for (const row of rows) {
    const bullet = BULLET.exec(row)
    if (bullet) addLine(lines, bullet[1])
    if (lines.length === MAX_LINES) return lines
  }

  for (const row of rows) {
    const text = row.trim()
    if (text.length === 0 || /^[#>*_-]/.test(text)) continue
    addLine(lines, text)
    if (lines.length === MAX_LINES) break
  }

  return lines
}

async function fromGithub(): Promise<Release | null> {
  try {
    const response = await fetch(API_URL, {
      headers: GITHUB_HEADERS,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!response.ok) throw new Error(`GitHub answered ${String(response.status)}`)

    const data: unknown = await response.json()
    if (!isGithubRelease(data) || data.prerelease) return null

    const version = tagVersion(data.tag_name)
    if (!version) return null

    return {
      version,
      date: isoDate(data.published_at),
      lines: releaseLines(data.body ?? ''),
      url: data.html_url,
      assets: Array.isArray(data.assets)
        ? data.assets.filter(isGithubAsset).map((asset) => ({
            name: asset.name,
            bytes: asset.size,
            url: asset.browser_download_url,
          }))
        : [],
      source: 'github',
    }
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error)
    console.warn(`release: GitHub API unavailable (${reason})`)
    return null
  }
}

function fromChangelog(): Release {
  const entry = readLatestRelease()
  if (!entry) {
    console.warn('release: no dated CHANGELOG section, the block shows no release')
    return { version: null, date: null, lines: [], url: null, assets: [], source: 'none' }
  }

  return {
    version: entry.version,
    date: entry.date,
    lines: entry.lines,
    url: `${repoUrl}/releases/tag/v${entry.version}`,
    assets: [],
    source: 'changelog',
  }
}

let pending: Promise<Release> | undefined

/**
 * Resolves the latest release once per build.
 * The GitHub API wins. The app CHANGELOG is the offline fallback.
 */
export function loadRelease(): Promise<Release> {
  pending ??= resolveRelease()
  return pending
}

async function resolveRelease(): Promise<Release> {
  const github = await fromGithub()
  if (github) {
    console.info(`release: ${github.version ?? ''} from the GitHub API`)
    return github
  }

  const fallback = fromChangelog()
  if (fallback.source === 'changelog') {
    console.info(`release: ${fallback.version ?? ''} from the app CHANGELOG`)
  }
  return fallback
}

interface GithubRepo {
  stargazers_count: number
}

function isGithubRepo(value: unknown): value is GithubRepo {
  if (typeof value !== 'object' || value === null) return false

  const record = value as Record<string, unknown>
  return typeof record.stargazers_count === 'number' && Number.isFinite(record.stargazers_count)
}

async function fromGithubRepo(): Promise<number | null> {
  try {
    const response = await fetch(REPO_API_URL, {
      headers: GITHUB_HEADERS,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!response.ok) throw new Error(`GitHub answered ${String(response.status)}`)

    const data: unknown = await response.json()
    if (!isGithubRepo(data)) return null

    return Math.max(0, Math.floor(data.stargazers_count))
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error)
    console.warn(`stars: GitHub API unavailable (${reason})`)
    return null
  }
}

let pendingStars: Promise<number | null> | undefined

/**
 * Resolves the repo star count once per build.
 * Returns null when the API fails, so the link shows the icon alone.
 */
export function loadStars(): Promise<number | null> {
  pendingStars ??= fromGithubRepo()
  return pendingStars
}
