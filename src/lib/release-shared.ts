/**
 * Release asset rules shared by the build and the live hero module.
 * Pure on purpose: the client imports it, so it pulls in no build-time code.
 */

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
