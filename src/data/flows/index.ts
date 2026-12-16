import type { Topic } from './types'
import { addYourOpenRouterKey } from './start/add-your-openrouter-key'
import { installOnYourOs } from './start/install-on-your-os'
import { yourFirstVideo } from './start/your-first-video'
import { thePromptBar } from './image/the-prompt-bar'
import { toolsInImage } from './image/tools-in-image'
import { imageReferences } from './image/references'
import { magicMask } from './tools/magic-mask'
import { removeBackground } from './tools/remove-background'
import { cleanUp } from './tools/clean-up'
import { restore } from './tools/restore'
import { blurBackground } from './tools/blur-background'
import { depthMap } from './tools/depth-map'
import { smoothMotion } from './tools/smooth-motion'
import { modelDownload } from './tools/model-download'
import { upscale } from './tools/upscale'
import { versions } from './tools/versions'
import { frames } from './video/frames'
import { toolsInVideo } from './video/tools-in-video'
import { videoToolMode } from './video/video-tool-mode'
import { settingsAndPrice } from './video/settings-and-price'
import { referencesAndImageInPrompt } from './video/references-and-image-in-prompt'
import { installTheComfyuiNode } from './local/install-the-comfyui-node'
import { addAnEndpoint } from './local/add-an-endpoint'
import { shareOverLan } from './local/share-over-lan'
import { fixedIp } from './local/fixed-ip'
import { useYourOwnWorkflow } from './local/use-your-own-workflow'
import { masksInComfyui } from './local/masks-in-comfyui'
import { filtersAndFavorites } from './library/filters-and-favorites'
import { selectManyAndExport } from './library/select-many-and-export'
import { whereYourFilesLive } from './library/where-your-files-live'
import { storageSettings } from './library/storage-settings'
import { whySomeVideoModelsNeedIt } from './r2/why-some-video-models-need-it'
import { createTheBucket } from './r2/create-the-bucket'
import { pasteTheKeys } from './r2/paste-the-keys'

export const flowsEyebrow = 'How the app works'
export const flowsTitle = 'See how it works'
export const flowsIntro =
  'Every image and video stays on your computer with its settings and the real cost. Pick a topic, then a flow. Each flow has a few short steps and shows the app at each one.'
export const topicsLabel = 'Topics'
export const subtopicsLabel = 'Flows'
export const needLabel = 'You need'
export const captionLabel = 'Current step'
export const emptyTopicMessage = 'Flows for this topic are on the way.'
export const commandHint = 'Click the command to select all of it.'
export const flowStepsLabel = (label: string): string => `${label} steps`

/**
 * Ordered topics and their flows.
 * A topic without flows keeps its badge and shows an empty shell.
 */
export const topics: Topic[] = [
  {
    slug: 'start',
    label: 'Start',
    flows: [installOnYourOs, addYourOpenRouterKey, yourFirstVideo],
  },
  {
    slug: 'video',
    label: 'Video',
    flows: [frames, referencesAndImageInPrompt, settingsAndPrice, toolsInVideo, videoToolMode],
  },
  { slug: 'image', label: 'Image', flows: [thePromptBar, imageReferences, toolsInImage] },
  {
    slug: 'tools',
    label: 'Tools',
    flows: [
      upscale,
      removeBackground,
      cleanUp,
      restore,
      blurBackground,
      depthMap,
      smoothMotion,
      modelDownload,
      magicMask,
      versions,
    ],
  },
  {
    slug: 'local',
    label: 'Local',
    flows: [
      installTheComfyuiNode,
      addAnEndpoint,
      shareOverLan,
      fixedIp,
      useYourOwnWorkflow,
      masksInComfyui,
    ],
  },
  {
    slug: 'library',
    label: 'Library',
    flows: [filtersAndFavorites, selectManyAndExport, whereYourFilesLive, storageSettings],
  },
  {
    slug: 'r2',
    label: 'Cloud storage (optional)',
    flows: [whySomeVideoModelsNeedIt, createTheBucket, pasteTheKeys],
  },
]
