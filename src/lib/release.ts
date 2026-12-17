import { parseAsset, releaseTag, releaseUrl } from './release-shared'
import { repoSlug, repoUrl } from '../content/site'
import { readLatestRelease } from './changelog'

const API_URL = `https://api.github.com/repos/${repoSlug}/releases/latest`
const REPO_API_URL = `https://api.github.com/repos/${repoSlug}`
const TIMEOUT_MS = 4000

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
  body: string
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

async function fromGithub(): Promise<Release | null> {
  try {
    const response = await fetch(API_URL, {
      headers: GITHUB_HEADERS,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!response.ok) throw new Error(`GitHub answered ${String(response.status)}`)

    const data: unknown = await response.json()
    if (!isGithubRelease(data) || data.prerelease) return null

    const tag = releaseTag(data.tag_name)
    if (!tag || !data.body?.trim() || !Number.isFinite(Date.parse(data.published_at))) return null
    return {
      version: tag.replace(/^v/, ''),
      date: data.published_at.slice(0, 10),
      body: data.body.trim(),
      url: releaseUrl(tag),
      assets: Array.isArray(data.assets) ? data.assets.flatMap(item => parseAsset(tag, item) ?? []) : [],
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
    return { version: null, date: null, body: '', url: null, assets: [], source: 'none' }
  }

  return {
    version: entry.version,
    date: entry.date,
    body: entry.body,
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
