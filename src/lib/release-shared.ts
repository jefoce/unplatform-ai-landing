/**
 * Release asset rules shared by the build and the live hero module.
 * Pure on purpose: the client imports it, so it pulls in no build-time code.
 */

export const CACHE_PREFIX = 'unplatform.live.v1.'

export const REPO_SLUG = 'jefoce/unplatform-ai'

export const DOWNLOAD_PREFIX = `https://github.com/${REPO_SLUG}/releases/download/`

export const INSTALL_KEYS = ['macos', 'windows', 'deb', 'rpm', 'appimage'] as const

export type InstallKey = (typeof INSTALL_KEYS)[number]

export const SUFFIX_PATTERNS = {
  macos: /-macos-arm64\.dmg$/i,
  windows: /-windows-x64-setup\.exe$/i,
  deb: /-linux-x64\.deb$/i,
  rpm: /-linux-.*\.rpm$/i,
  appimage: /-linux-.*\.AppImage$/i,
} satisfies Record<InstallKey, RegExp>

export interface AssetLink {
  name: string
  bytes: number
  url: string
}

export type InstallAssets = Record<InstallKey, AssetLink | null>

/**
 * Picks the first asset that matches each install suffix.
 * A key with no match stays null.
 */
export function matchInstallAssets(assets: readonly AssetLink[]): InstallAssets {
  const out = {} as InstallAssets
  for (const key of INSTALL_KEYS) {
    out[key] = assets.find((asset) => SUFFIX_PATTERNS[key].test(asset.name)) ?? null
  }
  return out
}

/**
 * Formats a byte count as MiB for the install rows.
 * The release API reports bytes, so the label is always computed.
 */
export function formatBytes(bytes: number): string {
  const mib = bytes / 1024 / 1024
  return `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(mib)} MiB`
}

/**
 * Plain number to 999, then one decimal with a k.
 * Shared by the build card and the live star update.
 */
export function formatStars(count: number): string {
  if (count < 1000) return String(count)
  return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}k`
}

export function releaseDate(date: string): string {
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })
    .format(new Date(`${date}T00:00:00Z`))
}

export function releaseTag(value: unknown): string | null {
  return typeof value === 'string' && /^v?\d{1,8}\.\d{1,8}\.\d{1,8}$/.test(value) ? value : null
}

export function releaseUrl(tag: string): string {
  return `https://github.com/${REPO_SLUG}/releases/tag/${tag}`
}

export function parseAsset(tag: string, value: unknown): AssetLink | null {
  if (!value || typeof value !== 'object') return null
  const { name, size, browser_download_url: url } = value as Record<string, unknown>
  if (typeof name !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9._+-]{0,254}$/.test(name)) return null
  if (typeof size !== 'number' || !Number.isSafeInteger(size) || size <= 0) return null
  const canonical = `${DOWNLOAD_PREFIX}${tag}/${name}`
  if (url !== canonical) return null
  return { name, bytes: size, url: canonical }
}
