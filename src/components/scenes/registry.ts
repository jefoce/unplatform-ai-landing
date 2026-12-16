import type { AstroComponentFactory } from 'astro/runtime/server/index.js'
import { providerShots } from '../../data/flows/provider-shots'
import type { FlowStep, SceneKind, SceneName } from '../../data/flows/types'
import CloudflareR2Bucket from './external/CloudflareR2Bucket.astro'
import CloudflareR2On from './external/CloudflareR2On.astro'
import CloudflareR2Token from './external/CloudflareR2Token.astro'
import OpenRouterKeyPage from './external/OpenRouterKeyPage.astro'
import OpenRouterMgmtPage from './external/OpenRouterMgmtPage.astro'
import ComfyConfig from './ComfyConfig.astro'
import ComfyManagerPanel from './ComfyManagerPanel.astro'
import ComfyTerminal from './ComfyTerminal.astro'
import ComfyUnplatformSettings from './ComfyUnplatformSettings.astro'
import ComfyWorkflow from './ComfyWorkflow.astro'
import Terminal from './Terminal.astro'
import FinderWindow from './external/FinderWindow.astro'
import MacAddress from './external/MacAddress.astro'
import PrivateAddress from './external/PrivateAddress.astro'
import RouterAddress from './external/RouterAddress.astro'
import RouterSettings from './external/RouterSettings.astro'
import CleanUp from './CleanUp.astro'
import Depth from './Depth.astro'
import DownloadDialog from './DownloadDialog.astro'
import Generator from './Generator.astro'
import HistoryFilter from './HistoryFilter.astro'
import ImageBar from './ImageBar.astro'
import MaskEditor from './MaskEditor.astro'
import MattingPopover from './MattingPopover.astro'
import OsInstall from './OsInstall.astro'
import Picker from './Picker.astro'
import Preview from './Preview.astro'
import Restore from './Restore.astro'
import Settings from './Settings.astro'
import Smooth from './Smooth.astro'
import Blur from './Blur.astro'
import ToolsMenu from './ToolsMenu.astro'
import UpscalePopover from './UpscalePopover.astro'

export const sceneComponents: Record<SceneName, AstroComponentFactory> = {
  generator: Generator,
  'image-bar': ImageBar,
  preview: Preview,
  'tools-menu': ToolsMenu,
  'upscale-popover': UpscalePopover,
  'matting-popover': MattingPopover,
  'mask-editor': MaskEditor,
  'clean-up': CleanUp,
  restore: Restore,
  blur: Blur,
  depth: Depth,
  smooth: Smooth,
  'download-dialog': DownloadDialog,
  'history-filter': HistoryFilter,
  settings: Settings,
  picker: Picker,
  'os-install': OsInstall,
  'openrouter-key-page': OpenRouterKeyPage,
  'openrouter-mgmt-page': OpenRouterMgmtPage,
  'cloudflare-r2-on': CloudflareR2On,
  'cloudflare-r2-bucket': CloudflareR2Bucket,
  'cloudflare-r2-token': CloudflareR2Token,
  'comfy-manager': ComfyManagerPanel,
  'comfy-workflow': ComfyWorkflow,
  'comfy-terminal': ComfyTerminal,
  'comfy-settings': ComfyUnplatformSettings,
  'comfy-config': ComfyConfig,
  terminal: Terminal,
  'mac-address': MacAddress,
  'private-address': PrivateAddress,
  'router-address': RouterAddress,
  'router-settings': RouterSettings,
  finder: FinderWindow,
}

/**
 * Scenes that draw a page outside the app. Everything else is an app scene.
 * The ComfyUI scenes join this list when their plain box lands.
 */
export const externalScenes = [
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
] as const satisfies readonly SceneName[]

export type ExternalScene = (typeof externalScenes)[number]

/**
 * App scenes that open over the studio instead of replacing it.
 */
export const overlayScenes = [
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
] as const satisfies readonly SceneName[]

export type OverlayScene = (typeof overlayScenes)[number]

const isOverlayScene = (name: SceneName): boolean => {
  return (overlayScenes as readonly SceneName[]).includes(name)
}

/**
 * True when the step draws an overlay over an app base.
 */
export const stepHasOverlay = (step: FlowStep): boolean => {
  return isOverlayScene(sceneNameForStep(step))
}

const isExternalScene = (name: SceneName): boolean => {
  return (externalScenes as readonly SceneName[]).includes(name)
}

/**
 * Picks the scene a step renders. An explicit scene wins, then the window shape.
 */
export const sceneNameForStep = (step: FlowStep): SceneName => {
  if (step.shot !== undefined) return providerShots[step.shot].scene
  if (step.scene !== undefined) return step.scene
  if (step.window.picker) return 'picker'
  if (step.window.install) return 'os-install'
  if (step.window.setup && step.region === 'settings') return 'settings'
  if (step.window.history && Object.keys(step.window.history).some((key) => HISTORY_FIELDS.has(key))) {
    return 'history-filter'
  }
  if (step.kind === 'image') return 'image-bar'
  return 'generator'
}

const HISTORY_FIELDS = new Set(['view', 'filter', 'likedOnly', 'isSelecting', 'selection', 'storage'])

export const sceneForStep = (step: FlowStep): AstroComponentFactory => {
  return sceneComponents[sceneNameForStep(step)]
}

/**
 * App scenes keep the title bar, external scenes drop it.
 */
export const sceneKind = (step: FlowStep): SceneKind => {
  return isExternalScene(sceneNameForStep(step)) ? 'external' : 'app'
}
