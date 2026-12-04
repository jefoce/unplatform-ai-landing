import { loadRelease, type ReleaseAsset } from './release'

export interface InstallAssets {
  macos: ReleaseAsset | null
  windows: ReleaseAsset | null
  deb: ReleaseAsset | null
  rpm: ReleaseAsset | null
  appimage: ReleaseAsset | null
}

type InstallKey = keyof InstallAssets

const PATTERNS = {
  macos: /-macos-arm64\.dmg$/i,
  windows: /-windows-x64-setup\.exe$/i,
  deb: /-linux-x64\.deb$/i,
  rpm: /-linux-.*\.rpm$/i,
  appimage: /-linux-.*\.AppImage$/i,
} satisfies Record<InstallKey, RegExp>

function pick(assets: readonly ReleaseAsset[], pattern: RegExp): ReleaseAsset | null {
  return assets.find((asset) => pattern.test(asset.name)) ?? null
}

/**
 * Maps each install row to its release asset by name.
 * A missing or unmatched asset stays null, so the row drops its size.
 */
async function resolveInstallAssets(): Promise<InstallAssets> {
  const release = await loadRelease()
  const assets: InstallAssets = {
    macos: pick(release.assets, PATTERNS.macos),
    windows: pick(release.assets, PATTERNS.windows),
    deb: pick(release.assets, PATTERNS.deb),
    rpm: pick(release.assets, PATTERNS.rpm),
    appimage: pick(release.assets, PATTERNS.appimage),
  }

  if (release.assets.length === 0) {
    console.warn(`release-assets: ${release.source} source has no assets, install rows show no size`)
    return assets
  }

  for (const key of Object.keys(PATTERNS) as InstallKey[]) {
    if (!assets[key]) console.warn(`release-assets: no release asset matches ${key}`)
  }
  return assets
}

let pending: Promise<InstallAssets> | undefined

/**
 * Resolves the install asset map once per build.
 * The release fetch runs first, so the sizes share its fallback path.
 */
export function loadInstallAssets(): Promise<InstallAssets> {
  pending ??= resolveInstallAssets()
  return pending
}

/**
 * Formats a byte count as MiB for the install rows.
 * The release API reports bytes, so the label is always computed.
 */
export function formatBytes(bytes: number): string {
  const mib = bytes / 1024 / 1024
  return `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(mib)} MiB`
}
