import { DOCKED_PANEL_EDGE_GAP, DOCKED_PANEL_WIDTH } from '@/core/constants'
import { KIND_TITLE } from '@/core/media/media-kinds'
import { MEDIA_KINDS, type MediaKind } from '@/core/media/media-types'
import { BUILTIN_MODELS } from '@/core/models/builtin-models'
import { getPreset, VIDEO_PRESETS } from '@/core/presets'
import { primaryBinding } from '@/core/presets/common/bindings'
import { DEFAULT_IMAGE_PRESET_ID, findImagePreset, IMAGE_PRESETS } from '@/core/presets/image'
import type { ImagePreset } from '@/core/presets/image/types'
import { followSuccessorId } from '@/core/presets/model-successors'
import { formatUsd } from '@/core/pricing/format'
import { imageQuoteContext, quoteWithFallback } from '@/core/pricing/quote'
import { joinWords, plural } from '@/core/text'
import { discountLabel as formatDiscountLabel } from '@/ui/Price'
import { asset } from '../../lib/asset'
import type { CropRect, FlowRegion, FlowScreen, FlowStep } from './types'

export type FlowMediaKey = 'snowboard' | 'cabin'

export interface FlowMedia {
  src: string
  width: number
  height: number
  alt: string
}

export const tourMedia: Record<FlowMediaKey, FlowMedia> = {
  snowboard: {
    src: asset('/app/hero/poster-1x.webp'),
    width: 640,
    height: 357,
    alt: 'A snowboarder carving through powder at golden hour, from the app history',
  },
  cabin: {
    src: asset('/app/hero/poster-cabin-1x.webp'),
    width: 640,
    height: 357,
    alt: 'A man holding a snowboard by a cabin at blue hour, from the app history',
  },
}

const MIB = 1024 * 1024

/**
 * Built-in model archive size in MiB, from the pinned app data.
 */
export function formatMib(bytes: number): string {
  return `${(bytes / MIB).toFixed(1)} MiB`
}

/**
 * One built-in model by id from the pinned app data.
 */
export function builtinModel(id: string) {
  const model = BUILTIN_MODELS.find((entry) => entry.id === id)
  if (model === undefined) throw new Error(`Missing built-in model ${id}`)
  return model
}

/**
 * Archive size of one built-in model by id.
 */
export function builtinModelBytes(id: string): number {
  return builtinModel(id).archiveBytes
}

/*
 * Measured from VideoGen docs/images/screenshot.png, a 3404x2334 capture of the
 * app at device ratio 2. The window surface runs 112..3291 x 74..2183 and its
 * corner arcs fit a 21 device px radius, so every device value below is halved.
 *   window      3180x2110 device -> 1590x1055 css
 *   titlebar    74..129          -> 28
 *   params      144..784 x 146..1561 -> 320 wide, 707 tall (self-start)
 *   gap        784..799          -> 8
 *   feed        800..3259        -> 1230 wide, 1011 tall
 *   toolbar     148..260         -> 56
 *   media       842..2721 x 268..1325 -> 940 x 528.75 (16/9)
 *   details     2746..3225       -> 240 wide (DETAILS_MIN_WIDTH)
 *   row pitch   268..1376        -> 554: media 528.75 plus mb-5 and pt-1
 * Shell sums to 16 + 320 + 8 + 1230 + 16 = 1590 and 28 + 8 + 1011 + 8 = 1055.
 * There is no rail column in the reference: references live in the params
 * column, so the shell holds params, feed and the per-row details panel.
 */
const chrome = { height: 28, radius: 10, dot: 11, dotGap: 9, dotInset: 8, titleSize: 12 }
const shell = { padX: 16, padY: 8, gap: 8 }

// The review sizes modals against a 1440 px window, whose frame height is 955.
const reviewWindow = { width: 1440, height: Math.round((1055 * 1440) / 1590) }

const atReviewWindow = (width: number, height: number): { width: number; height: number } => ({
  width: Math.round((width * 1590) / reviewWindow.width),
  height: Math.round((height * 1590) / reviewWindow.width),
})

const modalMaxHeight = Math.round(reviewWindow.height * 0.85)

/**
 * Dialog sizes the app uses at a 1440 px window, in frame pixels.
 * Modal.tsx sets the base 900 wide and 85vh. SettingsModal, the docked
 * MediaPicker and MediaPreviewModal override the rest.
 */
export const dialogSizes = {
  modal: atReviewWindow(900, modalMaxHeight),
  settings: atReviewWindow(560, modalMaxHeight),
  picker: atReviewWindow(560, 720),
  preview: atReviewWindow(1392, 907),
} as const
const params = { width: 320, height: 707, radius: 20, padX: 8, padTop: 12 }
const feed = { width: 1230, radius: 20, border: 1, toolbar: 56, body: 953, padX: 16, rowPadTop: 4, rowPadLeft: 4, rowGap: 20, rowPitch: 554 }
const media = { width: 940, aspect: 16 / 9, radius: 16 }
const meta = { width: 240, radius: 16, pad: 12, padBottom: 16, gap: 12 }

/*
 * Footprints inside the params column, taken from the app classes: header h-12,
 * mb-6.25, ModeTabs h-10 + mb-4, upload box p-4 with an aspect-square grid (129)
 * or FrameSlots (146), PromptField min-h-40 with a 6 line editor (222), model
 * trigger px-4 py-3 over two lines (62), settings row h-10, footer h-12 + py-3.
 */
const blocks = {
  header: 48,
  headerGap: 25,
  modes: 40,
  modesGap: 16,
  upload: { frames: 146, references: 129 },
  uploadGap: 16,
  prompt: { empty: 210, filled: 222 },
  model: 62,
  modelGap: 16,
  settings: 40,
  settingsGap: 8,
  footerPad: 12,
  generate: 48,
}

export const tourGeometry = {
  width: shell.padX * 2 + params.width + shell.gap + feed.width,
  height: chrome.height + shell.padY * 2 + feed.border * 2 + feed.toolbar + feed.body,
  chrome,
  shell,
  params,
  feed,
  media,
  meta,
  blocks,
}

// ImagePromptBar.tsx: max-w-220 shell in a bottom-4 row, 132 px tall.
const imageBar = { bottom: 16, height: 132 }
const pickerScale = tourGeometry.width / reviewWindow.width
// data-src ui/DockedPanel.tsx:13 MAX_PANEL_HEIGHT = 720
const pickerMaxHeight = 720 * pickerScale
// data-src ui/DockedPanel.tsx:14 SIDE_OFFSET = 8
const pickerSideOffset = 8 * pickerScale
const pickerTopGap = (DOCKED_PANEL_EDGE_GAP + 8) * pickerScale
const pickerAnchorTop = tourGeometry.height - imageBar.bottom - imageBar.height
const pickerWidth = Math.min(
  DOCKED_PANEL_WIDTH * pickerScale,
  tourGeometry.width - DOCKED_PANEL_EDGE_GAP * 2 * pickerScale,
)
const pickerHeight = Math.min(pickerMaxHeight, pickerAnchorTop - pickerTopGap)

/**
 * Image-tab picker box in frame px, centred on the prompt bar.
 * The top gap only shows when the panel is shorter than its 720 cap.
 */
export const imagePickerBox = {
  x: (tourGeometry.width - pickerWidth) / 2,
  y: pickerAnchorTop - pickerSideOffset - pickerHeight,
  width: pickerWidth,
  height: pickerHeight,
}

/**
 * Tour window custom properties, rendered once by FlowsSection.
 */
export const tourStyle = [
  `--tour-w:${tourGeometry.width}px`,
  `--tour-h:${tourGeometry.height}px`,
  `--tour-ratio:${tourGeometry.width} / ${tourGeometry.height}`,
  `--tour-chrome:${chrome.height}px`,
  `--tour-dot:${chrome.dot}px`,
  `--tour-dot-gap:${chrome.dotGap}px`,
  `--tour-dot-inset:${chrome.dotInset}px`,
  `--tour-title-size:${chrome.titleSize}px`,
  `--tour-r-window:${chrome.radius}px`,
  `--tour-shell-x:${shell.padX}px`,
  `--tour-shell-y:${shell.padY}px`,
  `--tour-shell-gap:${shell.gap}px`,
  `--tour-params-pad:${params.padX}px`,
  `--tour-toolbar:${feed.toolbar}px`,
  `--tour-feed-pad:${feed.padX}px`,
  `--tour-row-gap:${feed.rowGap}px`,
  `--tour-row-pt:${feed.rowPadTop}px`,
  `--tour-row-pl:${feed.rowPadLeft}px`,
  `--tour-media-w:${media.width}px`,
  `--tour-media-aspect:${media.aspect}`,
  `--tour-meta-w:${meta.width}px`,
  `--tour-r-tile:${media.radius}px`,
  `--tour-b-header:${blocks.header}px`,
  `--tour-b-header-gap:${blocks.headerGap}px`,
  `--tour-b-modes:${blocks.modes}px`,
  `--tour-b-modes-gap:${blocks.modesGap}px`,
  `--tour-b-upload-frames:${blocks.upload.frames}px`,
  `--tour-b-upload-references:${blocks.upload.references}px`,
  `--tour-b-upload-gap:${blocks.uploadGap}px`,
  `--tour-b-model-gap:${blocks.modelGap}px`,
  `--tour-b-settings-gap:${blocks.settingsGap}px`,
  `--tour-b-prompt-empty:${blocks.prompt.empty}px`,
  `--tour-b-prompt-filled:${blocks.prompt.filled}px`,
  `--tour-b-model:${blocks.model}px`,
  `--tour-b-settings:${blocks.settings}px`,
  `--tour-b-generate:${blocks.generate}px`,
  `--tour-b-footer:${blocks.footerPad}px`,
].join(';')

const cropTop = chrome.height + shell.padY
const cropMediaWidth = feed.width - feed.padX * 2 - meta.width - 12

/*
 * One rect per live region, in window design px. History steps use the feed
 * rect, since the history feed is the feed region.
 */
const crops: Record<FlowRegion, CropRect> = {
  params: { x: shell.padX, y: cropTop, width: params.width, height: params.height },
  feed: { x: shell.padX + params.width + shell.gap, y: cropTop, width: feed.width, height: feed.border * 2 + feed.toolbar + feed.body },
  meta: {
    x: shell.padX + params.width + shell.gap + feed.width - feed.padX - meta.width,
    y: cropTop + feed.toolbar + feed.rowPadTop,
    width: meta.width,
    height: Math.round((cropMediaWidth * 9) / 16),
  },
  settings: { x: shell.padX, y: cropTop, width: params.width + shell.gap + feed.width, height: params.height },
  window: { x: 0, y: 0, width: shell.padX * 2 + params.width + shell.gap + feed.width, height: chrome.height + shell.padY * 2 + feed.border * 2 + feed.toolbar + feed.body },
}

/**
 * Window content without the titlebar, in frame pixels.
 * Provider screenshots fill this box so their height matches an app scene.
 */
export const windowBodyCrop: CropRect = {
  x: 0,
  y: chrome.height,
  width: tourGeometry.width,
  height: tourGeometry.height - chrome.height,
}

/**
 * Right edge of the stage, where the Tools popovers open on mobile.
 */
export const popoverCrop: CropRect = {
  x: shell.padX + crops.feed.width - 358,
  y: crops.feed.y,
  width: 358,
  height: crops.feed.height,
}

/**
 * One crop per logical screen for the desktop frame. App steps show the full
 * window, an external screen shows its whole body. The camera frames the target.
 */
export const screenCrops: Record<FlowScreen, CropRect> = {
  app: crops.window,
  openrouter: windowBodyCrop,
  cloudflare: windowBodyCrop,
  comfyui: windowBodyCrop,
  os: windowBodyCrop,
}

/**
 * One live region as a crop rectangle in window design px.
 */
export function cropForRegion(region: FlowRegion): CropRect {
  return crops[region]
}

export function cropForScreen(screen: FlowScreen): CropRect {
  return screenCrops[screen]
}

/**
 * Fills the crop from the live region of a step.
 */
export function withCrop(step: Omit<FlowStep, 'crop'> & { crop?: CropRect }): FlowStep {
  return { ...step, crop: step.crop ?? cropForRegion(step.region) }
}

export const previousStepLabel = 'Previous step'
export const nextStepLabel = 'Next step'
export const tourPlayLabel = 'Play flow'
export const tourPauseLabel = 'Pause flow'
export const tourWindowTitle = 'Unplatform AI'
export const promptLabel = 'Prompt'
// PromptField.tsx, the video editor placeholder.
export const promptPlaceholder = 'Describe the video. Refer to inputs as Image 1, Video 1, or Audio 1'
// ImagePromptControls.tsx, the image bar placeholder.
export const imagePromptPlaceholder = 'Describe the scene you imagine'
export const imageReferencesLabel = 'Add references'
export const imageMaskLabel = 'Mask'
// ClearDraftButton.tsx, the bar icon label.
export const clearDraftLabel = 'Clear prompt and inputs'
// MaskReferenceCard.tsx, the badge beside the mask preview.
export const maskCardLabel = 'MASK'
export const generateLabel = 'Generate'
export const generateBusyLabel = 'Generating'
export const modelLabel = 'Model'
const presetDiscount = 0 // preset pricing has no discount at the pinned app commit
export const discountLabel = formatDiscountLabel(presetDiscount)
export const listPrice: string | null = null
export const randomLabel = 'Random'
export const audioOnLabel = 'On'
export const historyTitle = 'History'
export const historyViews = ['List', 'Grid', 'Masonry']
export const filtersLabel = 'Filter'
// CreditsBadge.tsx:22, the no-credits text.
export const creditsLabel = '--'
export const workspaceTabs = [
  { value: 'video', label: 'Video' },
  { value: 'image', label: 'Image' },
] as const
export const recordDate = 'October 21, 2026, 09:20'
export const recordDuration = '4:33'
export const snowboardPrompt =
  'The man from @Image 1 snowboards down the pine slope from @Image 2 at golden hour, carving toward the camera with a wide spray of powder. Low tracking shot, 35mm, warm backlight through the trees.'
export const recordSecond = {
  model: 'Seedance 2.5',
  price: '$2.31',
  prompt:
    'Start from the frame. Blue hour by the cabin, light snow falling. He turns back to the camera with a tired smile, snowboard at his side. Slow push-in, 50mm, warm window light on his face.',
  settings: ['720p', '10s', '16:9', 'Audio on'],
}
export const generatorTabs = [
  { value: 'frames', label: 'Frames' },
  { value: 'references', label: 'References' },
] as const

/**
 * App presets used by the authored flows.
 * Prices below are computed from the fallback SKUs in core/presets.
 */
export const videoPreset = getPreset('wan-3.0')

/**
 * Video presets without deprecated entries, as the app picker shows them.
 */
export const liveVideoPresets = VIDEO_PRESETS.filter((preset) => preset.deprecated !== true)

/**
 * Preset titles the app picker still shows, image then video.
 * A newer version deprecates its predecessor, the same rule as ModelPicker.tsx.
 */
export const newestPresetTitles = [
  ...IMAGE_PRESETS.filter((preset) => preset.deprecated !== true),
  ...liveVideoPresets,
].map((preset) => preset.title)

/**
 * Count and noun for one kind.
 * Audio stays uncountable, as the app does.
 */
function kindCount(kind: MediaKind, count: number): string {
  if (kind === 'audio') return `${String(count)} audio`

  return plural(count, kind)
}

/**
 * Reference limit line, as ReferencesEmpty.tsx builds it.
 */
export const referenceLimitLabel = `Up to ${joinWords(
  MEDIA_KINDS.filter((kind) => {
    return videoPreset.references[kind] > 0
  }).map((kind) => {
    return kindCount(kind, videoPreset.references[kind])
  }),
  'and',
)}`

function imagePresetFor(id: string): ImagePreset {
  const liveId = followSuccessorId({
    startId: id,
    find: findImagePreset,
    defaultId: DEFAULT_IMAGE_PRESET_ID,
  })
  const preset = findImagePreset(liveId)
  if (preset === null) throw new Error(`Missing image preset ${liveId}`)
  return preset
}

export const imagePreset = imagePresetFor('gemini-3.1-flash-image')
export const multiImagePreset = imagePresetFor('seedream-5-0-lite')
// PromptField.tsx shows every mention as its slot label.
export const imageRefLabel = `${KIND_TITLE.image} 1`

/**
 * USD label for one Wan 3.0 run at the given duration and resolution.
 */
export function videoPrice(duration: number, resolution: string): string {
  const quote = quoteWithFallback({
    preset: videoPreset,
    binding: primaryBinding(videoPreset),
    ctx: {
      kind: 'video',
      duration,
      resolution,
      aspect: videoPreset.defaultAspectRatio,
      audio: videoPreset.audio.supported,
      hasVideoInput: false,
      referenceSeconds: 0,
    },
  })
  if (quote === null) throw new Error('Wan 3.0 has no fallback price')
  return formatUsd(quote.total)
}

/**
 * USD label for an image run at the preset defaults.
 */
export function imagePrice(preset: ImagePreset, count = 1): string {
  const quote = quoteWithFallback({
    preset,
    binding: primaryBinding(preset),
    ctx: imageQuoteContext(preset, {
      count,
      aspectRatio: preset.defaultAspectRatio,
      resolution: preset.defaultResolution,
      quality: preset.defaultQuality,
      background: preset.defaultBackground,
      references: [],
      promptChars: 0,
    }),
  })
  if (quote === null) throw new Error(`${preset.title} has no fallback price`)
  return formatUsd(quote.total)
}

/**
 * Settings chips for the image preset defaults, skipping a hidden control.
 */
export const imageSettings = [
  imagePreset.defaultAspectRatio,
  ...(imagePreset.defaultResolution === null ? [] : [imagePreset.defaultResolution]),
  ...(imagePreset.defaultQuality === null ? [] : [imagePreset.defaultQuality]),
]

/**
 * Settings chips for the multi-image preset, skipping a hidden control.
 */
export const multiImageSettings = [
  multiImagePreset.defaultAspectRatio,
  ...(multiImagePreset.defaultResolution === null ? [] : [multiImagePreset.defaultResolution]),
  ...(multiImagePreset.defaultQuality === null ? [] : [multiImagePreset.defaultQuality]),
]

// MediaPreviewModal.tsx, PreviewHeader.tsx, PreviewFooter.tsx and EditStrip.tsx.
export const previewCopy = {
  fileName: 'snowboard-powder.png',
  fileKind: 'Image',
  fileSize: '2.4 MB',
  fileSize2: '2048 × 1152',
  videoFileName: 'snowboard-powder.mp4',
  videoFileKind: 'Video',
  videoMeta: '5s',
  versionsLabel: 'Versions',
  versions: ['V1 · Original', 'V2 · Upscale 4x', 'V3 · Remove background'],
  coverLabel: 'Cover',
  actions: [
    { label: 'Insert in prompt', tone: 'primary' },
    { label: 'Remove', tone: 'danger' },
    { label: 'Select', tone: 'ghost' },
  ],
} as const

// ToolsMenu.tsx and ToolsMenuItem.tsx.
export const toolsCopy = {
  label: 'Tools',
  upscale: 'Upscale',
  matting: 'Remove background',
  mask: 'Mask',
  cleanUp: 'Clean up',
  restore: 'Restore',
  blurBackground: 'Blur background',
  depthMap: 'Depth map',
  smoothMotion: 'Smooth motion',
} as const

// UpscalePanel.tsx.
export const upscaleCopy = {
  label: 'Upscale',
  modelLabel: 'Upscale model',
  model: 'Real-ESRGAN',
  targetLabel: 'Target',
  targets: [
    { value: 2, label: '2x', detail: '2 times the source size', result: 'Result 4096 × 2304' },
    { value: 4, label: '4x', detail: '4 times the source size', result: 'Result 8192 × 4608' },
  ],
  cancel: 'Cancel',
  run: 'Upscale',
  progressLabel: 'Upscale progress',
} as const

// MattingPopover.tsx and MattingOptions.tsx.
export const mattingCopy = {
  label: 'Remove background',
  modelLabel: 'Background remover model',
  model: 'RMBG-1.4',
  edgeLabel: 'Edge',
  edges: [
    { value: 'soft', label: 'Soft edge', detail: 'Feathered alpha from the mask' },
    { value: 'hard', label: 'Hard edge', detail: 'Binary alpha cut at the midpoint' },
  ],
  cancel: 'Cancel',
  close: 'Close',
  run: 'Remove',
  refine: 'Refine',
  progressLabel: 'Remove background',
} as const

// model-types.ts, MODEL_TIER_IDS_BY_ROLE: matting tiers in menu order.
// model-select.tsx MODEL_TIER_LABELS at 24deb5a5.
export const modelTierLabels = {
  fast: 'Fast',
  balanced: 'Balanced',
  anime: 'Anime',
  quality: 'Quality',
  faces: 'Faces',
  denoise: 'Denoise',
  colorize: 'Colorize',
} as const

export const mattingTiers = [
  { value: 'fast', label: modelTierLabels.fast },
  { value: 'balanced', label: modelTierLabels.balanced },
  { value: 'quality', label: modelTierLabels.quality },
] as const

// model-types.ts, MODEL_TIER_IDS_BY_ROLE: upscale tiers in menu order.
export const upscaleTiers = [
  { value: 'fast', label: modelTierLabels.fast },
  { value: 'quality', label: modelTierLabels.quality },
  { value: 'anime', label: modelTierLabels.anime },
] as const

// CleanUpEnginePicker.tsx and clean-up-footer.tsx.
export const cleanUpCopy = {
  label: 'Clean up',
  engineLabel: 'Engine',
  engines: [
    { value: 'fast', label: 'Fast' },
    { value: 'quality', label: 'Quality' },
  ],
  cancel: 'Cancel',
  run: 'Apply',
  progressLabel: 'Clean up',
} as const

// RestoreRows.tsx and restore-row.tsx.
export const restoreCopy = {
  label: 'Restore',
  rows: [
    {
      value: 'faces',
      title: 'Faces',
      description: 'Repairs human faces. Not for stylized or masked faces.',
      modelId: 'gfpgan-1-4',
    },
    {
      value: 'denoise',
      title: 'Denoise',
      description: 'Remove noise and grain',
      modelId: 'nafnet-sidd',
    },
    {
      value: 'colorize',
      title: 'Colorize',
      description: 'Add color to a black and white photo',
      modelId: 'ddcolor-tiny',
    },
  ],
  detectorId: 'yunet',
  cancel: 'Cancel',
  run: 'Restore',
  progressLabel: 'Restore',
} as const

// BlurPanel.tsx and tool-catalog.ts.
// tool-catalog.ts and VideoToolSettings.tsx at 24deb5a5.
export const panelToolCopy = {
  upscale: {
    label: 'Upscale',
    verb: 'Upscale',
    optionLabel: 'Target',
    optionValue: '2x',
    description: 'Enlarge an image or video.',
  },
  remove_background: {
    label: 'Remove background',
    verb: 'Remove background',
    optionLabel: 'Edge',
    optionValue: 'Soft',
    description: 'Cut the subject out of its background.',
  },
  smooth_motion: {
    label: 'Smooth motion',
    verb: 'Smooth motion',
    optionLabel: 'Mode',
    optionValue: '2x',
    description: 'Interpolate frames into smoother motion.',
  },
} as const

// depth-panel.tsx and core/tools/depth-map.ts.
export const depthCopy = {
  label: 'Depth map',
  detailLabel: 'Detail',
  details: [
    { value: 'standard', label: 'Standard', description: 'Faster, fewer depth steps' },
    { value: 'high', label: 'High', description: 'Larger input side, finer depth' },
  ],
  invertLabel: 'Invert',
  downloadTitle: 'Download Depth map model?',
  modelId: 'depth-anything-3-small',
  cancel: 'Cancel',
  progressLabel: 'Depth map',
} as const

export const blurCopy = {
  label: 'Blur background',
  strengthLabel: 'Blur',
  cancel: 'Cancel',
  run: 'Apply',
  progressLabel: 'Blur background',
} as const

// SmoothPanel.tsx and smooth-mode-row.tsx.
export const smoothCopy = {
  label: 'Smooth motion',
  subtitle: 'Frame interpolation',
  modes: [
    { value: '2x', label: '2x', description: 'Double the frame rate', factor: 2 },
    { value: '4x', label: '4x', description: 'Quadruple the frame rate', factor: 4 },
    { value: 'slow', label: 'Slow motion', description: 'Slow motion removes the sound', factor: 1 },
  ],
  capLabel: 'Over 120 fps',
  maxFps: 120,
  cancel: 'Cancel',
  run: 'Smooth',
  progressLabel: 'Smooth motion',
} as const

// download-models-dialog.tsx.
export const downloadCopy = {
  run: 'Download and run',
  cancel: 'Cancel',
  note: 'Saved to ~/.unplatform-ai/models. You can delete it in Settings > Storage.',
  progressLabel: 'Downloading models...',
} as const

// MaskToolbar.tsx, MaskToolButtons.tsx, MaskEditActions.tsx and MaskRefPanel.tsx.
export const maskCopy = {
  label: 'Mask',
  tools: [
    { value: 'segment', label: 'Segment' },
    { value: 'brush', label: 'Brush' },
    { value: 'circle', label: 'Circle' },
    { value: 'rectangle', label: 'Rectangle' },
    { value: 'erase', label: 'Erase' },
    { value: 'hand', label: 'Hand' },
  ],
  refine: 'Refine',
  refineLabel: 'Refine mask',
  grow: 'Grow',
  shrink: 'Shrink',
  feather: 'Feather',
  invert: 'Invert mask',
  clear: 'Clear mask',
  undo: 'Undo',
  redo: 'Redo',
  radius: '16px',
  hardness: '85%',
  regionLabel: 'Region 1',
  refs: [
    { label: 'Image 2', area: 'Area 1' },
    { label: 'Image 3', area: 'Unlinked' },
  ],
  versionLabel: 'V2 · Remove background',
  editMask: 'Edit mask',
  footer: '2048 × 1152 px · editing V2 · Remove background',
  cancel: 'Cancel',
  export: 'Export mask',
  apply: 'Apply',
} as const
