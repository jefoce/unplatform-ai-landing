import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, posix } from 'node:path'
import { VIEW_STORE, pureViewStore } from './pure-view-store.mjs'

// Copies the app modules the landing imports, plus their transitive app imports,
// into src/app-snapshot. Regenerates the theme and glass utilities from the same
// pinned commit. The app repo is only read through git, never checked out.

const args = process.argv.slice(2)

function arg(name) {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args[i + 1] : undefined
}

const REPO = arg('repo') ?? '../VideoGen'
const TAG_ARG = arg('tag')
const BRANCH_ARG = arg('branch')
const COMMIT_ARG = arg('commit')
const SNAPSHOT = 'src/app-snapshot'
const LANDING_SRC = 'src'
const EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.astro', '.css', '.json']

// Class constants and tiny presentational components the app screen imports
// without the landing adding its own import here.
const EXTRA_MODULES = [
  '@/core/brand-icons',
  '@/core/edits/edit-stack-types',
  '@/core/feed/history-filters',
  '@/core/mask/prompt',
  '@/core/presets/model-successors',
  '@/core/pricing/format',
  '@/core/pricing/from-price',
  '@/features/generator/generate/GenerateButton',
  '@/features/generator/model/ModelBadge',
  '@/features/generator/references/ReferenceCounters',
  '@/features/history/actions/CardActionButton',
  '@/features/history/actions/card-action-styles',
  '@/features/history/details/EditStripRow',
  '@/features/history/details/EditStripMeta',
  '@/features/history/details/EditStripOpenButton',
  '@/features/history/details/PromptSlot',
  '@/features/shared/GenerateActionLabel',
  '@/features/shared/GeneratePriceBlock',
  '@/features/shared/ModelIcon',
  '@/features/tools/blur-focus-row',
  '@/features/tools/mask/mask-area-pill',
  '@/features/tools/mask/mask-doc',
  '@/features/tools/blur-panel',
  '@/features/tools/depth-panel',
  '@/features/tools/model-option',
  '@/features/tools/model-option-list',
  '@/features/tools/model-option-row',
  '@/features/tools/option-row',
  '@/features/tools/panel-layout',
  '@/features/tools/panel-source-row',
  '@/features/tools/panel-tool-choice',
  '@/features/tools/panel-tool-option',
  '@/features/tools/panel-tool-options',
  '@/features/tools/panels/use-blur-panel',
  '@/features/tools/panels/use-depth-panel',
  '@/features/tools/panels/use-restore-panel',
  '@/features/tools/restore-custom-rows',
  '@/features/tools/restore-panel',
  '@/features/tools/restore-row',
  '@/features/tools/restore-rows',
  '@/features/tools/restore-status',
  '@/features/tools/tool-download-section',
  '@/features/tools/tool-group-header',
  '@/features/tools/tool-source-rows',
  '@/features/tools/tool-sources',
  '@/features/tools/use-builtin-models',
  '@/features/history/list/CardVignette',
  '@/features/history/list/ZoomSlider',
  '@/features/history/list/tile-radius',
  '@/features/history/status/GraceCancel',
  '@/features/history/status/PendingEffect',
  '@/features/history/status/StatusPill',
  '@/features/media-picker/tiles/MediaTile',
  '@/features/media-picker/tiles/MediaTileBadges',
  '@/features/media-picker/tiles/MediaTileControls',
  '@/features/media-picker/tiles/MediaTilePreview',
  '@/features/media-picker/references/reference-versions',
  '@/ui/EndpointBadge',
  '@/ui/Price',
  '@/ui/ProgressBar',
  '@/ui/RatioIcon',
  '@/ui/Slider',
  '@/ui/Tooltip',
  '@/ui/accent-button',
  '@/ui/Button',
  '@/ui/MaskVersionEditButton',
  '@/ui/Chip',
  '@/ui/SegmentedControl',
  '@/ui/Spinner',
  '@/lib/mask-version-edit',
]

// App files the tool and parts scenes mirror. Copied as raw text under
// sources/ so those scenes can carry data-src without being imported.
const SOURCE_ONLY = [
  'core/brand-icons.ts',
  'core/brands.ts',
  'core/presets/model-successors.ts',
  'core/pricing/format.ts',
  'core/pricing/from-price.ts',
  'features/history/details/DetailsPanelHeader.tsx',
  'features/history/details/EditStripMeta.tsx',
  'features/history/details/EditStripOpenButton.tsx',
  'features/history/details/VersionPrice.tsx',
  'features/media-picker/references/ReferenceVersionRow.tsx',
  'features/shared/GenerateActionLabel.tsx',
  'features/shared/GeneratePriceBlock.tsx',
  'features/shared/ModelIcon.tsx',
  'features/tools/depth-panel.tsx',
  'features/tools/panels/use-depth-panel.ts',
  'features/tools/tool-download-section.tsx',
  'ui/Price.tsx',
  'ui/warning-surface.ts',
  'features/tools/restore-panel.tsx',
  'features/tools/restore-rows.tsx',
  'features/tools/restore-row.tsx',
  'features/tools/option-row.tsx',
  'features/tools/tool-panel-footer.tsx',
  'features/tools/panel-tool-choice.tsx',
  'features/tools/panels/use-restore-panel.ts',
  'features/tools/smooth-panel.tsx',
  'features/tools/smooth-mode-row.tsx',
  'features/tools/smooth-mode-rows.tsx',
  'features/tools/panels/use-smooth-panel.ts',
  'core/tools/smooth-motion-rules.ts',
  'features/tools/blur-panel.tsx',
  'features/tools/blur-focus-row.tsx',
  'features/tools/panels/use-blur-panel.ts',
  'features/tools/panel-layout.ts',
  'features/tools/model-option-list.tsx',
  'features/tools/tool-source-rows.tsx',
  'features/tools/restore-custom-rows.tsx',
  'features/tools/restore-status.tsx',
  'features/tools/tool-group-header.tsx',
  'features/tools/panel-source-row.tsx',
  'features/tools/panel-tool-options.tsx',
  'features/tools/panel-tool-option.tsx',
  'features/tools/tool-sources.tsx',
  'features/tools/use-builtin-models.ts',
  'ui/Slider.tsx',
  'ui/form/Switch.tsx',
  'features/tools/clean-up/clean-up-body.tsx',
  'features/tools/clean-up/clean-up-footer.tsx',
  'features/tools/clean-up/clean-up-engine-picker.tsx',
  'features/tools/clean-up/clean-up-actions.tsx',
  'features/tools/clean-up/clean-up-stage.tsx',
  'features/tools/mask/mask-area-brush.tsx',
  'features/tools/mask/mask-area-controls.tsx',
  'features/tools/mask/mask-area-geometry.ts',
  'features/tools/mask/mask-area-hit.ts',
  'features/tools/mask/mask-area-layer.tsx',
  'features/tools/mask/mask-area-model.ts',
  'features/tools/mask/mask-area-pill.ts',
  'features/tools/mask/mask-area-popover.tsx',
  'features/tools/mask/mask-area-rect-thumb.tsx',
  'features/tools/mask/mask-area-rect.tsx',
  'features/tools/mask/mask-doc.ts',
  'features/tools/mask/mask-editor-overlays.tsx',
  'features/tools/mask/mask-layer-reference.tsx',
  'features/tools/mask/mask-layer-swatch.tsx',
  'features/tools/mask/mask-magic-outline.tsx',
  'features/tools/mask/use-area-text.ts',
  'ui/MaskVersionEditButton.tsx',
  'features/tools/mask/mask-edit-body.tsx',
  'features/tools/mask/edit-stage.tsx',
  'features/tools/mask/mask-edit-stage.tsx',
  'features/tools/mask/mask-toolbar.tsx',
  'features/tools/mask/mask-tool-buttons.tsx',
  'features/tools/mask/mask-brush-controls.tsx',
  'features/tools/mask/mask-refine-popover.tsx',
  'features/tools/mask/mask-edit-actions.tsx',
  'features/tools/mask/mask-edit-footer.tsx',
  'features/tools/mask/mask-action-bar.tsx',
  'features/tools/mask/mask-layers-list.tsx',
  'features/tools/mask/mask-layer-row.tsx',
  'features/tools/mask/use-mask-editor.ts',
  'features/tools/model-select.tsx',
  'features/tools/model-option-row.tsx',
  'features/tools/model-option.tsx',
  'features/media-picker/picker/MediaPicker.tsx',
  'features/media-picker/picker/PickerTabs.tsx',
  'features/media-picker/picker/PickerBody.tsx',
  'features/media-picker/picker/PickerContent.tsx',
  'features/media-picker/picker/PickerStaticTab.tsx',
  'features/media-picker/uploads/UploadsGrid.tsx',
  'features/media-picker/uploads/UploadTile.tsx',
  'features/media-picker/tiles/MediaTile.tsx',
  'features/media-picker/tiles/MediaTileBadges.tsx',
  'features/media-picker/tiles/tile-classes.ts',
  'ui/DockedPanel.tsx',
  'features/preview/MediaPreviewModal.tsx',
  'features/preview/PreviewHeader.tsx',
  'features/preview/PreviewBody.tsx',
  'features/preview/PreviewMeta.tsx',
  'features/preview/PreviewFooter.tsx',
  'features/preview/PreviewActionButton.tsx',
  'features/preview/StageImage.tsx',
  'features/preview/PreviewAudio.tsx',
  'features/preview/PreviewAudioWave.tsx',
  'ui/Modal.tsx',
  'features/tools/tools-menu.tsx',
  'features/tools/tools-menu-item.tsx',
  'features/tools/tools-menu-row.tsx',
  'features/tools/tool-menu-items.tsx',
  'features/history/details/VersionList.tsx',
  'features/history/details/EditStripThumb.tsx',
  'features/history/list/HistoryModal.tsx',
  'features/history/list/FeedSection.tsx',
  'features/history/list/MasonryGrid.tsx',
  'features/workspace/WorkspaceIsland.tsx',
  'features/workspace/IslandTabs.tsx',
  'features/history/list/ViewToggle.tsx',
  'features/history/list/ImageTileMedia.tsx',
  'features/history/list/ZoomSlider.tsx',
  'features/history/list/JobsTrigger.tsx',
  'ui/SegmentedControl.tsx',
  'features/image-generator/ImagePromptBar.tsx',
  'features/image-generator/ImagePromptControls.tsx',
  'features/image-generator/options/ImageOptionsRow.tsx',
  'features/image-generator/ImageCountStepper.tsx',
  'features/image-generator/ToolImagePromptBar.tsx',
  'features/image-generator/ImagePromptAddButtons.tsx',
  'features/image-generator/LiquidGenerate.tsx',
  'features/image-generator/liquid-shape.ts',
  'features/generator/prompt/ClearDraftButton.tsx',
  'ui/OptionPopover.tsx',
  'ui/Chip.tsx',
  'features/generator/generate/GenerateButton.tsx',
  'features/image-generator/ImageReferences.tsx',
  'features/image-generator/ImageReferenceItem.tsx',
  'features/generator/references/MaskReferenceCard.tsx',
  'features/history/selection/SelectionToolbar.tsx',
  'features/history/selection/SelectionToolbarActions.tsx',
  'features/history/selection/SelectionStack.tsx',
  'features/history/selection/selection-action-classes.ts',
  'features/history/selection/SelectionUpscaleAction.tsx',
  'features/history/status/ActiveStatus.tsx',
  'features/history/status/GraceCancel.tsx',
  'features/history/status/status-tone.ts',
  'features/history/filters/FilterChoice.tsx',
  'features/history/filters/FilterChoices.tsx',
  'features/history/filters/FilterForm.tsx',
  'features/history/filters/HistoryFilterForm.tsx',
  'features/history/filters/OriginFilterChoice.tsx',
  'features/generator/frames/FrameSlot.tsx',
  'features/generator/frames/FrameSlotCard.tsx',
  'features/generator/frames/FrameSlots.tsx',
  'features/settings/CustomEndpointSection.tsx',
  'features/settings/EndpointForm.tsx',
  'features/settings/EndpointIdentityFields.tsx',
  'features/settings/EndpointMenu.tsx',
  'features/settings/EndpointPriceField.tsx',
  'features/settings/EndpointRow.tsx',
  'features/settings/EndpointTestResult.tsx',
  'features/settings/EngineSection.tsx',
  'features/settings/KeyLimitHint.tsx',
  'features/settings/ProviderLinkButton.tsx',
  'features/settings/SecretField.tsx',
  'features/settings/SecretFields.tsx',
  'features/settings/SecretSection.tsx',
  'features/settings/SettingsBody.tsx',
  'features/settings/SettingsModal.tsx',
  'features/settings/TestMessageLine.tsx',
  'features/settings/endpoint-draft.ts',
  'features/settings/settings-store.ts',
  'features/settings/storage-section.tsx',
  'features/settings/storage-summary.tsx',
  'features/settings/use-endpoint-test.ts',
  'features/settings/use-endpoints-draft.ts',
  'features/settings/use-secret-actions.ts',
  'features/settings/use-secrets.ts',
  'features/settings/use-settings-draft.ts',
]

function git(argv) {
  return execFileSync('git', ['-C', REPO, ...argv], { encoding: 'utf8' })
}

// Reads the checked-out branch. A detached HEAD has no branch name, so fail
// rather than record a snapshot with no branch.
function currentBranch() {
  const name = git(['rev-parse', '--abbrev-ref', 'HEAD']).trim()
  if (!name || name === 'HEAD') {
    throw new Error(
      `${REPO} has a detached HEAD. Check out the branch to pin before running sync:app.`,
    )
  }
  return name
}

// Records the branch it read as well as the commit, so a later round can tell
// which branch the snapshot came from before the branch merges.
function resolvePin() {
  if (TAG_ARG) return { ref: TAG_ARG, branch: currentBranch() }
  if (BRANCH_ARG) return { ref: BRANCH_ARG, branch: BRANCH_ARG }
  if (COMMIT_ARG) return { ref: COMMIT_ARG, branch: currentBranch() }
  const branch = currentBranch()
  return { ref: branch, branch }
}

const { ref: pinRef, branch } = resolvePin()
const commit = git(['rev-parse', `${pinRef}^{commit}`]).trim()
const date = git(['log', '-1', '--format=%cI', commit]).trim()
const appFiles = new Set(
  git(['ls-tree', '-r', '--name-only', commit])
    .split('\n')
    .filter(Boolean),
)

function readApp(path) {
  return git(['show', `${commit}:${path}`])
}

function importSpecifiers(text) {
  const specs = new Set()
  const re =
    /(?:import|export)\b[^;'"]*?from\s*['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)|import\s*['"]([^'"]+)['"]|require\s*\(\s*['"]([^'"]+)['"]\s*\)/g
  let m
  while ((m = re.exec(text))) specs.add(m[1] ?? m[2] ?? m[3] ?? m[4])
  return [...specs]
}

function resolveApp(spec, importer) {
  let base
  if (spec.startsWith('@/')) base = `src/${spec.slice(2)}`
  else if (spec.startsWith('.')) base = posix.join(posix.dirname(importer), spec)
  else return null
  base = base.replace(/[?#].*$/, '')
  const candidates = [
    base,
    ...EXTENSIONS.map((e) => base + e),
    ...EXTENSIONS.map((e) => `${base}/index${e}`),
  ]
  return candidates.find((c) => appFiles.has(c)) ?? null
}

function landingRoots() {
  const paths = execFileSync('git', ['ls-files', LANDING_SRC], { encoding: 'utf8' })
    .split('\n')
    .filter((f) => /\.(ts|tsx|js|jsx|mjs|astro|css)$/.test(f))
    .filter((f) => !f.startsWith(`${SNAPSHOT}/`))
  const roots = []
  for (const file of paths) {
    const text = readFileSync(file, 'utf8')
    for (const spec of importSpecifiers(text)) {
      if (spec.startsWith('@/')) roots.push({ spec, from: file })
    }
  }
  return roots
}

// The app view store pulls zustand, which the landing does not ship. Keep only
// the pure table helpers the history media needs. See pure-view-store.mjs.

function collectModules() {
  const collected = new Map()
  const seen = new Set()
  const queue = [
    ...landingRoots(),
    ...EXTRA_MODULES.map((spec) => ({ spec, from: 'src/entry.ts' })),
  ]
  while (queue.length) {
    const { spec, from } = queue.shift()
    const resolved = resolveApp(spec, from)
    if (!resolved) throw new Error(`Cannot resolve ${spec} imported by ${from}`)
    if (seen.has(resolved)) continue
    seen.add(resolved)
    const text = resolved === VIEW_STORE ? pureViewStore(readApp(resolved)) : readApp(resolved)
    collected.set(resolved, text)
    for (const child of importSpecifiers(text)) {
      if (child.startsWith('@/') || child.startsWith('.')) {
        queue.push({ spec: child, from: resolved })
      }
    }
  }
  return collected
}

// Raw app text for every file named by a data-src marker in the landing scenes.
// The class check reads these copies, so it never needs the app repo.
function collectReferences() {
  const references = new Set()
  const marker = /data-src="([^":]+):\d+"/g
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name)
      if (entry.isDirectory()) {
        walk(path)
        continue
      }
      if (!entry.name.endsWith('.astro') && !entry.name.endsWith('.ts')) continue
      const text = readFileSync(path, 'utf8')
      for (const match of text.matchAll(marker)) references.add(match[1])
    }
  }
  walk('src/components/scenes')
  return [...references].sort()
}

// Splits a stylesheet into top-level statements and blocks, ignoring comments.
function parseTop(css) {
  const nodes = []
  let i = 0
  const n = css.length
  const skipComment = (at) => {
    if (css[at] === '/' && css[at + 1] === '*') {
      const end = css.indexOf('*/', at + 2)
      return end < 0 ? n : end + 2
    }
    return at
  }
  while (i < n) {
    while (i < n && /\s/.test(css[i])) i++
    if (i >= n) break
    if (css[i] === '/' && css[i + 1] === '*') {
      i = skipComment(i)
      continue
    }
    const start = i
    let j = i
    while (j < n) {
      if (css[j] === '/' && css[j + 1] === '*') {
        j = skipComment(j)
        continue
      }
      if (css[j] === '"' || css[j] === "'") {
        const q = css[j]
        j++
        while (j < n && css[j] !== q) {
          if (css[j] === '\\') j++
          j++
        }
        j++
        continue
      }
      if (css[j] === '{' || css[j] === ';') break
      j++
    }
    if (css[j] === ';') {
      nodes.push({ prelude: css.slice(start, j).trim(), text: css.slice(start, j + 1).trim(), block: false })
      i = j + 1
      continue
    }
    let depth = 1
    let k = j + 1
    while (k < n && depth > 0) {
      if (css[k] === '/' && css[k + 1] === '*') {
        k = skipComment(k)
        continue
      }
      if (css[k] === '"' || css[k] === "'") {
        const q = css[k]
        k++
        while (k < n && css[k] !== q) {
          if (css[k] === '\\') k++
          k++
        }
        k++
        continue
      }
      if (css[k] === '{') depth++
      else if (css[k] === '}') depth--
      k++
    }
    nodes.push({ prelude: css.slice(start, j).trim(), text: css.slice(start, k).trim(), block: true })
    i = k
  }
  return nodes
}

function sliceBetween(text, start, end) {
  const a = text.indexOf(start)
  const b = text.indexOf(end)
  if (a < 0 || b < 0) throw new Error(`Missing markers ${start} / ${end}`)
  return text.slice(a + start.length, b).trim()
}

function generateTokens(appCss) {
  const nodes = parseTop(appCss)
  const norm = (s) => s.replace(/\s+/g, ' ').trim()
  const picked = [
    ...nodes.filter((n) => n.block && norm(n.prelude).startsWith('@theme')),
    ...nodes.filter((n) => n.block && /^:root\[data-glass='[^']+'\]$/.test(norm(n.prelude))),
    ...nodes.filter(
      (n) =>
        n.block &&
        norm(n.prelude).startsWith('@media (prefers-reduced-transparency: reduce)') &&
        n.text.includes('--blur-island') &&
        n.text.includes(':root'),
    ),
  ]
  const header = [
    '/*',
    ` * Generated by pnpm sync:app from ${REPO} src/app/globals.css at ${commit}.`,
    ' * Do not edit by hand. Re-run pnpm sync:app to refresh it.',
    ' */',
  ].join('\n')
  return `${header}\n\n${picked.map((n) => n.text).join('\n\n')}\n`
}

function generateGlass(appCss) {
  const nodes = parseTop(appCss)
  const norm = (s) => s.replace(/\s+/g, ' ').trim()
  const wanted = new Set([
    '@utility glass',
    '@utility glass-control',
    '@utility glass-warning',
    '@property --ring-angle',
    '@utility accent-surface',
    '@keyframes accent-ring-spin',
  ])
  const preludes = new Map()
  for (const n of nodes) preludes.set(norm(n.prelude), n)

  const app = []
  for (const prelude of [
    '@custom-variant windows (&:where([data-os=\'windows\'] *))',
    ":root[data-glass='full'] [data-glass-refract]",
    '@utility glass',
    '@utility glass-control',
    '@utility glass-warning',
    '@property --ring-angle',
    '@utility accent-surface',
    '@keyframes accent-ring-spin',
    '@custom-variant linux (&:where([data-os=\'linux\'] *))',
    ":root[data-os='linux']",
    ":root[data-os='linux'] [class*='backdrop-blur']",
  ]) {
    const node = preludes.get(prelude)
    if (node) app.push(node.text)
  }
  const accentMotion = nodes.find(
    (n) => n.block && norm(n.prelude).startsWith('@media (prefers-reduced-motion: no-preference)') && n.text.includes('.accent-surface'),
  )
  if (accentMotion) app.push(accentMotion.text)

  const statusRaw = sliceBetween(appCss, '/* status:start */', '/* status:end */')
  const pendingStart = statusRaw.indexOf('/* Pending card effect')
  const pendingText = statusRaw.slice(pendingStart).trimEnd()
  const status = parseTop(statusRaw.slice(0, pendingStart)).filter(
    (n) => norm(n.prelude) !== '*' && norm(n.prelude) !== '::-webkit-scrollbar',
  )
  const pendingIndex = appCss.indexOf('/* Pending card effect')
  const pendingLine = appCss.slice(0, pendingIndex).split('\n').length
  const pendingEndLine = pendingLine + pendingText.split('\n').length - 1

  const landing = [
    `.hero-field {
  --glass-pill: 999px;
  --glass-card-blur: 14px;
  --glass-card-saturate: 160%;
  --glass-card-brightness: 0.92;
  --glass-card-tint: rgb(8 26 12 / 0.42);
  --glass-card-tint-strong: rgb(8 26 12 / 0.58);
  --glass-card-solid: rgb(8 26 12 / 0.94);
  --glass-card-sheen: linear-gradient(
    135deg,
    rgb(255 255 255 / 0.3),
    rgb(255 255 255 / 0.06) 30%,
    transparent 58%
  );
  --glass-card-edge: rgb(255 255 255 / 0.26);
  --glass-card-edge-top: rgb(255 255 255 / 0.55);
  --glass-card-lift: 0 24px 60px -12px rgb(0 0 0 / 0.45);
  --glass-card-radius: 26px;
}

.glass-card {
  position: relative;
  isolation: isolate;
  border: 1px solid var(--glass-card-edge);
  border-radius: var(--glass-card-radius);
  background-color: var(--glass-card-tint);
  -webkit-backdrop-filter: blur(var(--glass-card-blur)) saturate(var(--glass-card-saturate))
    brightness(var(--glass-card-brightness));
  backdrop-filter: blur(var(--glass-card-blur)) saturate(var(--glass-card-saturate))
    brightness(var(--glass-card-brightness));
  box-shadow: var(--glass-card-lift);
}

.glass-card::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background: var(--glass-card-sheen);
  mix-blend-mode: screen;
  opacity: 0.4;
  pointer-events: none;
}

.glass-card::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: inherit;
  padding: 1px;
  background: linear-gradient(
    170deg,
    var(--glass-card-edge-top),
    var(--glass-card-edge) 28%,
    rgb(255 255 255 / 0.08) 64%,
    rgb(255 255 255 / 0.03)
  );
  -webkit-mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  mask-composite: exclude;
  pointer-events: none;
}

.glass-chip {
  border: 1px solid var(--glass-card-edge);
  border-radius: var(--glass-pill);
  background-color: var(--glass-card-tint-strong);
}

@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .glass-card,
  .glass-chip {
    background-color: var(--glass-card-solid);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
}

@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  .glass-card,
  .glass-chip {
    background-color: var(--glass-card-solid);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
}`,
  ]

  return [
    '/*',
    ` * Generated by pnpm sync:app from ${REPO} src/app/globals.css at ${commit}.`,
    ' * The first section is the app glass, accent-surface and status utilities.',
    ' * Do not edit by hand. Re-run pnpm sync:app to refresh it.',
    ' */',
    '',
    '/* App utilities from the pinned commit. */',
    ...app.map((t) => `\n${t}`),
    '',
    '/* Status utilities from the pinned commit. */',
    ...status.map((n) => `\n${n.text}`),
    '',
    `/* Pending utilities from src/app/globals.css lines ${pendingLine}-${pendingEndLine} at ${commit}. */`,
    '',
    pendingText,
    '',
    '/* Landing layer: the hero field and its one big glass card. */',
    landing[0],
    '',
  ].join('\n')
}

// One row per flow file, so a flow verified against another pin shows up here.
function flowRows() {
  const root = 'src/data/flows'
  const order = (name) => {
    const text = readFileSync(join(root, 'types.ts'), 'utf8')
    const body = text.match(new RegExp(`export const ${name} = \\[([\\s\\S]*?)\\]`))?.[1] ?? ''
    return [...body.matchAll(/'([^']+)'/g)].map((match) => match[1])
  }
  const topicOrder = order('TOPIC_SLUGS')
  const flowOrder = order('FLOW_SLUGS')
  const rank = (list, value) => {
    const at = list.indexOf(value)
    return at < 0 ? list.length : at
  }
  const rows = []
  for (const topic of readdirSync(root, { withFileTypes: true })) {
    if (!topic.isDirectory()) continue
    for (const name of readdirSync(join(root, topic.name))) {
      if (!name.endsWith('.ts')) continue
      const text = readFileSync(join(root, topic.name, name), 'utf8')
      const slug = text.match(/^ {2}slug: '([^']+)'/m)?.[1]
      if (!slug) continue
      const verified = text.match(/^ {2}verifiedAgainst: '([^']+)'/m)?.[1] ?? ''
      const steps = text.match(/^ {6}id: '/gm)?.length ?? 0
      rows.push({ topic: topic.name, slug, steps, verified })
    }
  }
  return rows.sort(
    (a, b) =>
      rank(topicOrder, a.topic) - rank(topicOrder, b.topic) ||
      rank(flowOrder, a.slug) - rank(flowOrder, b.slug),
  )
}

// The audit comes from the same pin and files the sync just wrote.
function writeSyncAudit(list) {
  const flows = flowRows()
  const stale = flows.filter((flow) => !flow.verified || !commit.startsWith(flow.verified))
  const match = (flow) => (flow.verified && commit.startsWith(flow.verified) ? 'yes' : 'no')
  const lines = [
    '# Sync audit',
    '',
    'Generated by `pnpm sync:app`. Do not edit by hand.',
    '',
    '| Pin | Branch | Date | Modules | Flows |',
    '| --- | --- | --- | --- | --- |',
    `| \`${commit.slice(0, 8)}\` | \`${branch}\` | ${date} | ${list.length} | ${flows.length} |`,
    '',
    '## Flows',
    '',
    '| Topic | Flow | Steps | verifiedAgainst | Matches pin |',
    '| --- | --- | --- | --- | --- |',
    ...flows.map(
      (flow) =>
        `| ${flow.topic} | ${flow.slug} | ${flow.steps} | ${flow.verified ? `\`${flow.verified}\`` : 'missing'} | ${match(flow)} |`,
    ),
    '',
    '## Modules',
    '',
    `${list.length} files copied from the pin.`,
    '',
    '| Module |',
    '| --- |',
    ...list.map((path) => `| \`${path}\` |`),
    '',
  ]
  writeFileSync('docs/sync-audit.md', lines.join('\n'))
  console.log(
    `Wrote docs/sync-audit.md: ${flows.length} flows, ${list.length} modules, ${stale.length} on an older pin`,
  )
}

const modules = collectModules()

rmSync(SNAPSHOT, { recursive: true, force: true })
for (const [appPath, text] of [...modules].sort(([a], [b]) => a.localeCompare(b))) {
  const target = join(SNAPSHOT, appPath.replace(/^src\//, ''))
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, text)
}

const references = [...new Set([...collectReferences(), ...SOURCE_ONLY])].sort()
for (const appPath of references) {
  const target = join(SNAPSHOT, 'sources', `${appPath}.txt`)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, readApp(`src/${appPath}`))
}

const globals = readApp('src/app/globals.css')
const glassCss = generateGlass(globals)
mkdirSync('src/styles', { recursive: true })
writeFileSync('src/styles/tokens.css', generateTokens(globals))
writeFileSync('src/styles/glass.css', glassCss)

// Root files the landing parses at build time. They stay out of the module
// list, which maps every entry to a src/ path.
writeFileSync(join(SNAPSHOT, 'README.md'), readApp('README.md'))

const list = [...modules.keys()].sort().map((p) => `${SNAPSHOT}/${p.replace(/^src\//, '')}`)
const source = [
  `repo: ${REPO}`,
  `branch: ${branch}`,
  `commit: ${commit}`,
  `date: ${date}`,
  `files: ${list.length}`,
  `readme: README.md`,
  '',
  ...list,
  '',
].join('\n')
writeFileSync(join(SNAPSHOT, 'SOURCE'), source)

writeSyncAudit(list)

console.log(`Pinned ${pinRef} at ${commit} (${date})`)
console.log(`Copied ${list.length} modules into ${SNAPSHOT}`)
