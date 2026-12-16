import type { StatusHelpKey } from '@/core/status-help'

export const NEED_KINDS = [
  'OpenRouter key or ComfyUI',
  'OpenRouter key',
  'GPU with ComfyUI',
  'Router admin access',
  'Cloudflare account',
  'Built-in models',
] as const

export type NeedKind = (typeof NEED_KINDS)[number]

export const FLOW_TONES = ['accent', 'gray', 'red'] as const

export type FlowTone = (typeof FLOW_TONES)[number]

export const SETTINGS_PANELS = ['custom', 'r2', 'storage', 'openrouter'] as const

export type SettingsPanel = (typeof SETTINGS_PANELS)[number]

export const TOPIC_SLUGS = ['start', 'video', 'image', 'tools', 'local', 'library', 'r2'] as const

export type TopicSlug = (typeof TOPIC_SLUGS)[number]

export const FLOW_SLUGS = [
  'install',
  'openrouter',
  'first-video',
  'frames',
  'video-tools',
  'tools-in-panel',
  'references-and-image-in-prompt',
  'settings-and-price',
  'the-prompt-bar',
  'references',
  'image-tools',
  'upscale',
  'remove-background',
  'clean-up',
  'restore',
  'blur-background',
  'depth-map',
  'smooth-motion',
  'model-download',
  'mask',
  'versions',
  'comfyui-node',
  'endpoint',
  'own-workflow',
  'masks',
  'share-over-lan',
  'fixed-ip',
  'filters',
  'select-export',
  'files',
  'storage',
  'why-r2',
  'bucket',
  'keys',
] as const

export type FlowSlug = (typeof FLOW_SLUGS)[number]

export const sceneNames = [
  'generator',
  'image-bar',
  'preview',
  'tools-menu',
  'upscale-popover',
  'matting-popover',
  'mask-editor',
  'clean-up',
  'restore',
  'blur',
  'depth',
  'smooth',
  'download-dialog',
  'picker',
  'settings',
  'history-filter',
  'os-install',
  'openrouter-key-page',
  'openrouter-mgmt-page',
  'cloudflare-r2-on',
  'cloudflare-r2-bucket',
  'cloudflare-r2-token',
  'comfy-manager',
  'comfy-workflow',
  'comfy-terminal',
  'comfy-settings',
  'comfy-config',
  'terminal',
  'mac-address',
  'private-address',
  'router-address',
  'router-settings',
  'finder',
] as const

export type SceneName = (typeof sceneNames)[number]

/**
 * App scenes keep the window frame. External scenes are one plain box.
 */
export const SCENE_KINDS = ['app', 'external'] as const

export type SceneKind = (typeof SCENE_KINDS)[number]

/**
 * Logical screen a step belongs to. Steps on one screen carry the camera.
 */
export const FLOW_SCREENS = ['app', 'openrouter', 'cloudflare', 'comfyui', 'os'] as const

export type FlowScreen = (typeof FLOW_SCREENS)[number]

/**
 * Mask editor keys from the app's KEY_BINDINGS.
 */
export const MASK_SHORTCUTS = ['S', 'B', 'E', 'H'] as const

export type MaskShortcut = (typeof MASK_SHORTCUTS)[number]

export const providerShotIds = [
  'openrouter-api-key',
  'openrouter-mgmt-key',
  'cloudflare-r2-step-1',
  'cloudflare-r2-step-2',
  'cloudflare-r2-step-3',
  'cloudflare-r2-api-step-1',
  'cloudflare-r2-api-step-2',
  'cloudflare-r2-api-step-3',
  'cloudflare-r2-api-step-4',
  'cloudflare-r2-lifecycle-rule',
] as const

export type ProviderShot = (typeof providerShotIds)[number]

export interface CropRect {
  x: number
  y: number
  width: number
  height: number
}

export interface FlowProgress {
  value: number
  label: string
  status: string
  help: StatusHelpKey
  tone: FlowTone
}

export interface FlowReferences {
  image: number
  video: number
  audio: number
  version?: number
}

export interface FlowSettingsField {
  label: string
  value?: string
  hint?: string
  placeholder?: string
  note?: string
}

/**
 * One row of the app's ComfyUI endpoint list.
 */
export interface FlowSettingsEndpoint {
  badge: string
  label: string
  status: string
  tone: 'ok' | 'warn' | 'muted'
  summary: string
}

export interface FlowSettingsRow {
  title: string
  meta: string
  state: string
}

export interface FlowSettingsSummary {
  label: string
  value: string
}

/**
 * Settings panel shown inside the window for setup steps.
 */
export interface FlowSettings {
  panel: SettingsPanel
  title: string
  description?: string
  links?: string[]
  addLabel?: string
  badge?: string
  fields?: FlowSettingsField[]
  isTesting?: boolean
  testLines?: string[]
  note?: string
  warning?: string
  rows?: FlowSettingsRow[]
  endpoints?: FlowSettingsEndpoint[]
  summary?: FlowSettingsSummary[]
  isSaveEnabled?: boolean
}

export interface FlowHistoryFilter {
  status?: string
  mode?: string
  model?: string
  resolution?: string
  aspect?: string
  audio?: string
}

/**
 * History toolbar and card state for library steps.
 */
export interface FlowHistory {
  view?: 'list' | 'grid' | 'masonry'
  filterCount?: number
  isFilterOpen?: boolean
  query?: string
  likedOnly?: boolean
  editedOnly?: boolean
  filter?: FlowHistoryFilter
  selection?: number
  isMenuOpen?: boolean
  isRunning?: boolean
  isJobsOpen?: boolean
}

/**
 * One structured version row when the scene shows edit stack details.
 */
export interface FlowPreviewVersionRow {
  id?: string
  label: string
  size: string
  fromNumber?: number
  isChild?: boolean
  isMaskEdit?: boolean
  isCover?: boolean
  isCurrent?: boolean
  price?: string
}

/**
 * Preview modal state shared by the preview, Tools menu and popover scenes.
 * Version rows are labelled from the app edit stack, one based.
 */
export interface FlowPreviewState {
  versions: string[]
  version?: number
  cover?: number
  rows?: FlowPreviewVersionRow[]
}

/**
 * Upscale panel state. The scale is the selected target.
 */
export interface FlowUpscaleState {
  scale: 2 | 4
  tier?: 'fast' | 'quality' | 'anime'
  isTierOpen?: boolean
  isCapped?: boolean
  isDownloading?: boolean
  isRunning?: boolean
}

/**
 * Remove background panel state.
 */
export interface FlowMattingState {
  edge: 'soft' | 'hard'
  tier?: 'fast' | 'balanced' | 'quality'
  isTierOpen?: boolean
  isRunning?: boolean
  isDone?: boolean
}

/**
 * Clean up editor state: engine and the masked run.
 */
export interface FlowCleanUpState {
  engine: 'fast' | 'quality'
  isRunning?: boolean
  isDone?: boolean
}

/**
 * Restore panel state: the chosen row and its first-use download.
 */
export interface FlowRestoreState {
  kind: 'faces' | 'denoise' | 'colorize'
  isRunning?: boolean
  isDone?: boolean
  isDownloading?: boolean
}

/**
 * Depth map panel state: detail row, invert switch and first-use download.
 */
export interface FlowDepthState {
  detail: 'standard' | 'high'
  isInvert?: boolean
  isRunning?: boolean
  isDone?: boolean
}

/**
 * Blur background panel state. The strength and focus are slider values.
 */
export interface FlowBlurState {
  strength: number
  focus?: number
  isAutoFocus?: boolean
  isRunning?: boolean
  isDone?: boolean
}

/**
 * Smooth motion panel state. The source rate decides the disabled row.
 */
export interface FlowSmoothState {
  mode: '2x' | '4x' | 'slow'
  sourceFps?: number
  isRunning?: boolean
  isDone?: boolean
}

/**
 * Download dialog state for the model first-use flow.
 */
export interface FlowDownloadState {
  title: string
  modelIds: readonly string[]
  isDownloading?: boolean
}

export type FlowMaskTool = 'segment' | 'brush' | 'circle' | 'rectangle' | 'erase' | 'hand'

/**
 * One mask area on the stage with its own text and optional reference.
 */
export interface FlowMaskArea {
  shape?: 'rect' | 'brush'
  rect: { x: number; y: number; w: number; h: number }
  hasRef?: boolean
  isSelected?: boolean
  isTextOpen?: boolean
  prompt?: string
}

/**
 * Mask editor state: active tool, open Refine popover and refs panel.
 */
export interface FlowMaskState {
  tool: FlowMaskTool
  isRefineOpen?: boolean
  isApplying?: boolean
  isDirty?: boolean
  region?: number
  refs?: boolean
  width?: number
  height?: number
  versionLabel?: string
  areas?: FlowMaskArea[]
  activeArea?: number
}

/**
 * One row of the reference version chip, in the app's pinned order.
 */
export interface FlowVersionRow {
  label: string
  size: string
  isMaskEdit?: boolean
}

/**
 * Version chip state of the generations tab. The open chip pins the selected
 * row first, as use-record-versions does.
 */
export interface FlowPickerVersions {
  chipVersion: number
  rows: FlowVersionRow[]
  isOpen?: boolean
}

/**
 * Picker tabs, selection and footer state.
 */
export interface FlowPickerState {
  tab?: 'uploads' | 'generations' | 'liked'
  selected?: number[]
  pending?: { name: string; progress: number }[]
  kind?: 'image' | 'video'
  durationSec?: number
  versions?: FlowPickerVersions
}

/**
 * Installer surface state. The platform card is the one in view.
 */
export interface FlowInstallState {
  platform: 'macos' | 'windows' | 'linux'
  isOpened?: boolean
  isBlocked?: boolean
}

/**
 * Image prompt bar switches that the window state cannot carry.
 */
export interface FlowBarState {
  mask?: boolean
}

export const COMFY_GRAPHS = ['ideogram', 'mask', 'own'] as const

export type ComfyGraph = (typeof COMFY_GRAPHS)[number]

export const COMFY_PANELS = ['manager', 'restart'] as const

export type ComfyPanel = (typeof COMFY_PANELS)[number]

/**
 * Which ComfyUI canvas a step shows.
 * `panel` swaps the node menu for the Manager or restart panel.
 */
export interface FlowComfyState {
  graph: ComfyGraph
  panel?: ComfyPanel
}

export type FlowPanelToolKind = 'upscale' | 'remove_background' | 'smooth_motion'

/**
 * Tool mode in the video panel: the input slot and the tool settings.
 */
export interface FlowPanelToolState {
  kind: FlowPanelToolKind
  scale?: 2 | 4
  edge?: 'soft' | 'hard'
  mode?: '2x' | '4x' | 'slow'
  isRunning?: boolean
}

export interface FlowWindowState {
  model: string
  price: string
  prompt: string
  settings: string[]
  references: FlowReferences | null
  referencesPending?: number
  progress: FlowProgress | null
  count?: number
  bar?: FlowBarState
  tab?: 'frames' | 'references'
  tool?: 'Tools' | 'Upscale' | 'Remove background' | 'Mask'
  toolMode?: FlowPanelToolState
  isToolPickerOpen?: boolean
  listPrice?: string | null
  discount?: string | null
  history?: FlowHistory
  setup?: FlowSettings
  preview?: FlowPreviewState
  upscale?: FlowUpscaleState
  matting?: FlowMattingState
  cleanUp?: FlowCleanUpState
  restore?: FlowRestoreState
  depth?: FlowDepthState
  blur?: FlowBlurState
  smooth?: FlowSmoothState
  download?: FlowDownloadState
  mask?: FlowMaskState
  picker?: FlowPickerState
  install?: FlowInstallState
  canvas?: FlowComfyState
}

/**
 * App column that renders live components for a step.
 */
export const FLOW_REGIONS = ['params', 'feed', 'meta', 'settings', 'window'] as const

export type FlowRegion = (typeof FLOW_REGIONS)[number]

/**
 * Result still shown in place of an invented frame.
 * `avifSrcSet` and `webpSrcSet` carry 1x and 2x candidates, `src` is the fallback.
 */
export interface FlowResult {
  avifSrcSet?: string
  webpSrcSet?: string
  src: string
  width: number
  height: number
  alt: string
}

export interface FlowCommandRow {
  label: string
  commands: string[]
}

export interface FlowStep {
  id: string
  label: string
  need?: NeedKind
  caption: string
  region: FlowRegion
  screen: FlowScreen
  window: FlowWindowState
  crop: CropRect
  baseChange?: string
  scene?: SceneName
  shot?: ProviderShot
  focus?: string
  shortcut?: MaskShortcut
  isHold?: boolean
  command?: string
  commandRows?: FlowCommandRow[]
  commandResult?: string
  kind?: 'video' | 'image'
  logo?: 'comfyui'
  result?: FlowResult
}

export interface Flow {
  slug: FlowSlug
  label: string
  time: string
  steps: FlowStep[]
  verifiedAgainst?: string
}

export interface Topic {
  slug: TopicSlug
  label: string
  flows: Flow[]
}
