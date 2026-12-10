import { INSTALL_KEYS, matchInstallAssets, type InstallAssets } from './release-shared'
import { loadRelease } from './release'

export { formatBytes, type InstallAssets } from './release-shared'

/**
 * Maps each install row to its release asset by name.
 * A missing or unmatched asset stays null, so the row drops its size.
 */
async function resolveInstallAssets(): Promise<InstallAssets> {
  const release = await loadRelease()
  const assets = matchInstallAssets(release.assets)

  if (release.assets.length === 0) {
    console.warn(`release-assets: ${release.source} source has no assets, install rows show no size`)
    return assets
  }

  for (const key of INSTALL_KEYS) {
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
