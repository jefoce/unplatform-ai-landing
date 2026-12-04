/*
 * ComfyUI canvases built from the real node definitions.
 * Geometry follows `LiteGraphGlobal.ts` and `LGraphNode.ts` in the ComfyUI
 * frontend: node width 250, title bar 30, title 14 px Inter normal, widget
 * row 20 with a 4 px gap, widget text 12 px Inter normal, socket dot 4 and
 * corner radius 8. UPAI strings are laid out at 250 so none wraps or
 * ellipsises.
 * Sources:
 * - unplatform-ai-provider-node/workflows/ideogram-4-upai.json, positions and widget values
 * - unplatform-ai-provider-node/workflows/qwen-2-1-mask-edit-upai.json, mask graph
 * - comfyui-dev/nodes.py, comfyui-dev/comfy_extras/nodes_custom_sampler.py, nodes_flux.py
 * - comfyui-dev/custom_nodes/ComfyUI-KJNodes/nodes/sharpen_nodes.py
 * - examples/ideogram-4-workflow.png, node titles
 */

export interface ComfySlot {
  label: string
  type: string
}

export interface ComfyWidget {
  label: string
  value: string
}

export interface ComfyNodeSpec {
  id: string
  title: string
  badge?: string
  count?: number
  x: number
  y: number
  width: number
  inputs: ComfySlot[]
  outputs: ComfySlot[]
  widgets: ComfyWidget[]
  publish?: boolean
}

export interface ComfyLinkSpec {
  from: string
  to: string
  fromSlot: number
  toSlot: number
  type: string
}

export interface ComfyGraphSpec {
  title: string
  nodes: ComfyNodeSpec[]
  links: ComfyLinkSpec[]
  width?: number
}

/**
 * Slot colours from the ComfyUI Dark (Default) theme, colorPaletteTheme.
 */
const COMFY_SLOT_COLORS: Record<string, string> = {
  MODEL: '#b39ddb',
  CLIP: '#ffd500',
  VAE: '#ff6e6e',
  CONDITIONING: '#ffa931',
  LATENT: '#ff9cf9',
  IMAGE: '#64b5f6',
  MASK: '#81c784',
  NOISE: '#b0b0b0',
  GUIDER: '#66ffff',
  SAMPLER: '#ecb4b4',
  SIGMAS: '#cdffcd',
}

export const comfySlotColor = (type: string): string => {
  return Object.hasOwn(COMFY_SLOT_COLORS, type) ? COMFY_SLOT_COLORS[type] : '#8a8a8a'
}

export const COMFY_TITLE_H = 30
export const COMFY_ROW_H = 20
export const COMFY_WIDGET_H = 20
export const COMFY_WIDGET_GAP = 4
export const COMFY_PAD = 8
export const COMFY_PUBLISH_H = 20
export const COMFY_SOCKET = 4
export const COMFY_RADIUS = 8

/* The UPAI graph is one 250 px node plus a socket-label gutter each side. */
export const COMFY_NODE_W = 250
export const COMFY_GRAPH_W = 390

/* The older demo graphs keep their compact 148 px nodes. */
const NODE_W = 148
const NODE_STEP = NODE_W + 12
const GRAPH_W = NODE_STEP * 3 + NODE_W

const socket = (label: string, type: string): ComfySlot => ({ label, type })
const widget = (label: string, value: string): ComfyWidget => ({ label, value })

export const comfyNodeHeight = (node: ComfyNodeSpec): number => {
  const rows = Math.max(node.inputs.length, node.outputs.length)
  const publish = node.publish === true ? COMFY_PUBLISH_H : 0
  const widgets = node.widgets.length * (COMFY_WIDGET_H + COMFY_WIDGET_GAP)
  return COMFY_TITLE_H + rows * COMFY_ROW_H + widgets + publish + COMFY_PAD
}

export const comfySocketY = (node: ComfyNodeSpec, index: number): number => {
  return node.y + COMFY_TITLE_H + index * COMFY_ROW_H + COMFY_ROW_H / 2
}

type NodeSeed = Omit<ComfyNodeSpec, 'x' | 'y' | 'width'>

/**
 * Stacks one column at a fixed x and returns nodes with their computed y.
 */
const column = (x: number, width: number, startY: number, gap: number, seeds: NodeSeed[]): ComfyNodeSpec[] => {
  let y = startY
  return seeds.map((seed) => {
    const node: ComfyNodeSpec = { ...seed, x, y, width }
    y += comfyNodeHeight(node) + gap
    return node
  })
}

const IDEOGRAM_NODES: NodeSeed[] = [
  {
    id: 'UPAISettings',
    title: 'UPAI Settings',
    inputs: [],
    outputs: [socket('width', 'INT'), socket('height', 'INT'), socket('seed', 'INT')],
    widgets: [widget('default_resolution', '2K'), widget('default_aspect_ratio', '1:1')],
  },
  {
    id: 'UPAIModel',
    title: 'UPAI Model',
    inputs: [],
    outputs: [socket('model', 'UPAI_MODEL')],
    widgets: [widget('id', 'ideogram-4'), widget('name', 'Ideogram 4'), widget('kind', 'image')],
    publish: true,
  },
  {
    id: 'UPAIPrompt',
    title: 'UPAI Prompt',
    inputs: [],
    outputs: [socket('prompt', 'STRING'), socket('negative', 'STRING')],
    widgets: [widget('text', 'a red fox'), widget('required', 'true')],
  },
]

const conditionNodes: NodeSeed[] = [
  {
    id: 'UNETLoader',
    title: 'Conditional UNET',
    inputs: [],
    outputs: [socket('MODEL', 'MODEL')],
    widgets: [widget('unet_name', 'ideogram4_fp8_scaled.safetensors'), widget('weight_dtype', 'default')],
  },
  {
    id: 'UNETLoaderNeg',
    title: 'Unconditional UNET',
    inputs: [],
    outputs: [socket('MODEL', 'MODEL')],
    widgets: [
      widget('unet_name', 'ideogram4_unconditional_fp8_scaled.safetensors'),
      widget('weight_dtype', 'default'),
    ],
  },
  {
    id: 'CLIPLoader',
    title: 'Load CLIP',
    inputs: [],
    outputs: [socket('CLIP', 'CLIP')],
    widgets: [
      widget('clip_name', 'qwen3vl_8b_fp8_scaled.safetensors'),
      widget('type', 'ideogram4'),
      widget('device', 'default'),
    ],
  },
  {
    id: 'VAELoader',
    title: 'Load VAE',
    inputs: [],
    outputs: [socket('VAE', 'VAE')],
    widgets: [widget('vae_name', 'flux2-vae.safetensors')],
  },
  {
    id: 'CLIPTextEncode',
    title: 'CLIP Text Encode (Positive Prompt)',
    inputs: [socket('clip', 'CLIP'), socket('text', 'STRING')],
    outputs: [socket('CONDITIONING', 'CONDITIONING')],
    widgets: [],
  },
  {
    id: 'ConditioningZeroOut',
    title: 'Conditioning Zero Out',
    inputs: [socket('conditioning', 'CONDITIONING')],
    outputs: [socket('CONDITIONING', 'CONDITIONING')],
    widgets: [],
  },
]

const samplingNodes: NodeSeed[] = [
  {
    id: 'ModelSamplingAuraFlow',
    title: 'ModelSamplingAuraFlow',
    inputs: [socket('model', 'MODEL')],
    outputs: [socket('MODEL', 'MODEL')],
    widgets: [widget('shift', '5.00')],
  },
  {
    id: 'CFGOverride',
    title: 'CFG Override',
    inputs: [socket('model', 'MODEL')],
    outputs: [socket('MODEL', 'MODEL')],
    widgets: [widget('cfg', '3.0'), widget('start_percent', '0.700'), widget('end_percent', '1.000')],
  },
  {
    id: 'DualModelGuider',
    title: 'Dual Model CFG Guider',
    badge: 'BETA',
    inputs: [socket('model', 'MODEL'), socket('positive', 'CONDITIONING'), socket('negative', 'CONDITIONING')],
    outputs: [socket('GUIDER', 'GUIDER')],
    widgets: [widget('cfg', '5.0')],
  },
  {
    id: 'BasicScheduler',
    title: 'BasicScheduler',
    inputs: [socket('model', 'MODEL')],
    outputs: [socket('SIGMAS', 'SIGMAS')],
    widgets: [widget('scheduler', 'simple'), widget('steps', '48')],
  },
  {
    id: 'EmptyFlux2LatentImage',
    title: 'Empty Flux 2 Latent',
    inputs: [],
    outputs: [socket('LATENT', 'LATENT')],
    widgets: [widget('width', '1024'), widget('height', '1024')],
  },
  {
    id: 'KSamplerSelect',
    title: 'KSamplerSelect',
    inputs: [],
    outputs: [socket('SAMPLER', 'SAMPLER')],
    widgets: [widget('sampler_name', 'euler')],
  },
  {
    id: 'RandomNoise',
    title: 'RandomNoise',
    inputs: [],
    outputs: [socket('NOISE', 'NOISE')],
    widgets: [widget('noise_seed', '0')],
  },
]

const outputNodes: NodeSeed[] = [
  {
    id: 'SamplerCustomAdvanced',
    title: 'SamplerCustomAdvanced',
    inputs: [socket('noise', 'NOISE'), socket('guider', 'GUIDER'), socket('latent_image', 'LATENT')],
    outputs: [socket('output', 'LATENT'), socket('denoised_output', 'LATENT')],
    widgets: [],
  },
  {
    id: 'VAEDecode',
    title: 'VAE Decode',
    inputs: [socket('samples', 'LATENT'), socket('vae', 'VAE')],
    outputs: [socket('IMAGE', 'IMAGE')],
    widgets: [],
  },
  {
    id: 'ImageSharpenKJ',
    title: 'Image Sharpen KJ',
    badge: 'KJNodes',
    inputs: [socket('image', 'IMAGE')],
    outputs: [socket('IMAGE', 'IMAGE')],
    widgets: [widget('method', 'rcas'), widget('strength', '0.55')],
  },
  {
    id: 'UPAIOutput',
    title: 'UPAI Output',
    inputs: [socket('model', 'UPAI_MODEL'), socket('images', 'IMAGE')],
    outputs: [],
    widgets: [widget('format', 'png'), widget('preview', 'true')],
  },
]

const ideogramNodes = [
  ...column(0, NODE_W, 0, 4, IDEOGRAM_NODES),
  ...column(NODE_STEP, NODE_W, 0, 4, conditionNodes),
  ...column(NODE_STEP * 2, NODE_W, 0, 4, samplingNodes),
  ...column(NODE_STEP * 3, NODE_W, 0, 4, outputNodes),
]

const IDEOGRAM_LINKS: ComfyLinkSpec[] = [
  { from: 'UNETLoader', to: 'ModelSamplingAuraFlow', fromSlot: 0, toSlot: 0, type: 'MODEL' },
  { from: 'UNETLoaderNeg', to: 'DualModelGuider', fromSlot: 0, toSlot: 0, type: 'MODEL' },
  { from: 'CLIPLoader', to: 'CLIPTextEncode', fromSlot: 0, toSlot: 0, type: 'CLIP' },
  { from: 'UPAIPrompt', to: 'CLIPTextEncode', fromSlot: 0, toSlot: 1, type: 'STRING' },
  { from: 'VAELoader', to: 'VAEDecode', fromSlot: 0, toSlot: 1, type: 'VAE' },
  { from: 'ModelSamplingAuraFlow', to: 'CFGOverride', fromSlot: 0, toSlot: 0, type: 'MODEL' },
  { from: 'CFGOverride', to: 'DualModelGuider', fromSlot: 0, toSlot: 0, type: 'MODEL' },
  { from: 'CLIPTextEncode', to: 'DualModelGuider', fromSlot: 0, toSlot: 1, type: 'CONDITIONING' },
  { from: 'CLIPTextEncode', to: 'ConditioningZeroOut', fromSlot: 0, toSlot: 0, type: 'CONDITIONING' },
  { from: 'ConditioningZeroOut', to: 'DualModelGuider', fromSlot: 0, toSlot: 2, type: 'CONDITIONING' },
  { from: 'DualModelGuider', to: 'SamplerCustomAdvanced', fromSlot: 0, toSlot: 1, type: 'GUIDER' },
  { from: 'BasicScheduler', to: 'SamplerCustomAdvanced', fromSlot: 0, toSlot: 2, type: 'SIGMAS' },
  { from: 'EmptyFlux2LatentImage', to: 'SamplerCustomAdvanced', fromSlot: 0, toSlot: 2, type: 'LATENT' },
  { from: 'KSamplerSelect', to: 'SamplerCustomAdvanced', fromSlot: 0, toSlot: 0, type: 'SAMPLER' },
  { from: 'RandomNoise', to: 'SamplerCustomAdvanced', fromSlot: 0, toSlot: 0, type: 'NOISE' },
  { from: 'SamplerCustomAdvanced', to: 'VAEDecode', fromSlot: 0, toSlot: 0, type: 'LATENT' },
  { from: 'VAEDecode', to: 'ImageSharpenKJ', fromSlot: 0, toSlot: 0, type: 'IMAGE' },
  { from: 'ImageSharpenKJ', to: 'UPAIOutput', fromSlot: 0, toSlot: 1, type: 'IMAGE' },
  { from: 'UPAIModel', to: 'UPAIOutput', fromSlot: 0, toSlot: 0, type: 'UPAI_MODEL' },
  { from: 'UPAISettings', to: 'EmptyFlux2LatentImage', fromSlot: 0, toSlot: 0, type: 'INT' },
  { from: 'UPAISettings', to: 'EmptyFlux2LatentImage', fromSlot: 1, toSlot: 1, type: 'INT' },
]

export const ideogramGraph: ComfyGraphSpec = {
  title: 'ideogram-4',
  width: GRAPH_W,
  nodes: ideogramNodes,
  links: IDEOGRAM_LINKS,
}

const maskNodes = [
  ...column(
    0,
    NODE_W,
    0,
    16,
    [
      {
        id: 'UPAIModel',
        title: 'UPAI Model',
        inputs: [],
        outputs: [socket('model', 'UPAI_MODEL')],
        widgets: [widget('id', 'qwen-2-1-mask-edit'), widget('name', 'Qwen 2.1 Mask Edit')],
        publish: true,
      },
      {
        id: 'UPAIImageRef',
        title: 'UPAI Image Ref 1',
        inputs: [],
        outputs: [socket('image', 'IMAGE'), socket('mask', 'MASK')],
        widgets: [widget('index', '1'), widget('required', 'true')],
      },
    ],
  ),
  ...column(
    NODE_STEP,
    NODE_W,
    0,
    16,
    [
      {
        id: 'UPAIMask',
        title: 'UPAI Mask 1',
        inputs: [],
        outputs: [socket('mask', 'MASK')],
        widgets: [widget('index', '1'), widget('grow', '0')],
      },
      {
        id: 'GrowMaskWithBlur',
        title: 'MASK FEATHER',
        inputs: [socket('mask', 'MASK')],
        outputs: [socket('mask', 'MASK')],
        widgets: [widget('expand', '0'), widget('blur_radius', '4')],
      },
    ],
  ),
  ...column(
    NODE_STEP * 2,
    NODE_W,
    0,
    16,
    [
      {
        id: 'InpaintModelConditioning',
        title: 'INPAINT CONDITIONING',
        inputs: [
          socket('positive', 'CONDITIONING'),
          socket('negative', 'CONDITIONING'),
          socket('image', 'IMAGE'),
          socket('mask', 'MASK'),
        ],
        outputs: [socket('latent', 'LATENT')],
        widgets: [widget('noise_mask', 'true')],
      },
      {
        id: 'KSampler',
        title: 'SAMPLE',
        inputs: [socket('model', 'MODEL'), socket('latent_image', 'LATENT')],
        outputs: [socket('LATENT', 'LATENT')],
        widgets: [widget('steps', '20'), widget('cfg', '2.5')],
      },
    ],
  ),
  ...column(
    NODE_STEP * 3,
    NODE_W,
    0,
    16,
    [
      {
        id: 'VAEDecodeMask',
        title: 'DECODE',
        inputs: [socket('samples', 'LATENT'), socket('vae', 'VAE')],
        outputs: [socket('IMAGE', 'IMAGE')],
        widgets: [],
      },
      {
        id: 'UPAIOutputMask',
        title: 'UPAI Output',
        inputs: [socket('model', 'UPAI_MODEL'), socket('images', 'IMAGE')],
        outputs: [],
        widgets: [widget('format', 'png')],
      },
    ],
  ),
]

const MASK_LINKS: ComfyLinkSpec[] = [
  { from: 'UPAIImageRef', to: 'UPAIMask', fromSlot: 0, toSlot: 0, type: 'IMAGE' },
  { from: 'UPAIMask', to: 'GrowMaskWithBlur', fromSlot: 0, toSlot: 0, type: 'MASK' },
  { from: 'UPAIImageRef', to: 'InpaintModelConditioning', fromSlot: 0, toSlot: 2, type: 'IMAGE' },
  { from: 'GrowMaskWithBlur', to: 'InpaintModelConditioning', fromSlot: 0, toSlot: 3, type: 'MASK' },
  { from: 'InpaintModelConditioning', to: 'KSampler', fromSlot: 0, toSlot: 1, type: 'LATENT' },
  { from: 'KSampler', to: 'VAEDecodeMask', fromSlot: 0, toSlot: 0, type: 'LATENT' },
  { from: 'VAEDecodeMask', to: 'UPAIOutputMask', fromSlot: 0, toSlot: 1, type: 'IMAGE' },
  { from: 'UPAIModel', to: 'UPAIOutputMask', fromSlot: 0, toSlot: 0, type: 'UPAI_MODEL' },
  { from: 'InpaintModelConditioning', to: 'KSampler', fromSlot: 0, toSlot: 0, type: 'CONDITIONING' },
]

export const maskGraph: ComfyGraphSpec = {
  title: 'qwen-2-1-mask-edit',
  width: GRAPH_W,
  nodes: maskNodes,
  links: MASK_LINKS,
}

/**
 * The model-loading cluster as one subgraph block. The five nodes behind it
 * are Load Checkpoint, CLIP Text Encode, Empty Latent Image, KSampler and
 * VAE Decode, hence the count chip.
 */
const modelLoad: NodeSeed = {
  id: 'ModelLoad',
  title: 'Model load',
  count: 5,
  inputs: [socket('STRING', 'STRING'), socket('INT', 'INT'), socket('INT', 'INT')],
  outputs: [socket('IMAGE', 'IMAGE')],
  widgets: [],
}

/**
 * The four UPAI nodes plus the collapsed model-loading block, one per row.
 * The graph is one 250 px node wide, so the viewBox is 390 with a gutter for
 * the socket labels.
 */
const ownNodes: ComfyNodeSpec[] = column(70, COMFY_NODE_W, 0, 16, [
  IDEOGRAM_NODES[0],
  IDEOGRAM_NODES[2],
  modelLoad,
  {
    ...IDEOGRAM_NODES[1],
    widgets: [widget('id', 'upscale-and-mask'), widget('name', 'Upscale and mask'), widget('kind', 'image')],
  },
  outputNodes[3],
])

const OWN_LINKS: ComfyLinkSpec[] = [
  { from: 'UPAIPrompt', to: 'ModelLoad', fromSlot: 0, toSlot: 0, type: 'STRING' },
  { from: 'UPAISettings', to: 'ModelLoad', fromSlot: 0, toSlot: 1, type: 'INT' },
  { from: 'UPAISettings', to: 'ModelLoad', fromSlot: 1, toSlot: 2, type: 'INT' },
  { from: 'ModelLoad', to: 'UPAIOutput', fromSlot: 0, toSlot: 1, type: 'IMAGE' },
  { from: 'UPAIModel', to: 'UPAIOutput', fromSlot: 0, toSlot: 0, type: 'UPAI_MODEL' },
]

export const ownWorkflowGraph: ComfyGraphSpec = {
  title: 'own-workflow',
  width: COMFY_GRAPH_W,
  nodes: ownNodes,
  links: OWN_LINKS,
}

export const comfyGraph = (name: 'ideogram' | 'mask' | 'own'): ComfyGraphSpec => {
  if (name === 'mask') return maskGraph
  if (name === 'own') return ownWorkflowGraph
  return ideogramGraph
}

/**
 * Bezier path between an output socket and an input socket.
 */
export const comfyLinkPath = (graph: ComfyGraphSpec, link: ComfyLinkSpec): string | null => {
  const from = graph.nodes.find((node) => node.id === link.from)
  const to = graph.nodes.find((node) => node.id === link.to)
  if (!from || !to) return null
  const x1 = from.x + from.width
  const y1 = comfySocketY(from, link.fromSlot)
  const x2 = to.x
  const y2 = comfySocketY(to, link.toSlot)
  const bend = Math.max(24, Math.abs(x2 - x1) * 0.45)
  return `M${x1},${y1} C${x1 + bend},${y1} ${x2 - bend},${y2} ${x2},${y2}`
}

export const comfyGraphHeight = (graph: ComfyGraphSpec): number => {
  return Math.max(...graph.nodes.map((node) => node.y + comfyNodeHeight(node)))
}
