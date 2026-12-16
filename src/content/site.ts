/**
 * Single source of truth for landing copy and links.
 * Edit here, not in the components.
 */

import { BUILTIN_MODELS } from '@/core/models/builtin-models'

import { asset } from '../lib/asset'
import { readFaqTables, type FaqTable } from '../lib/faq-tables'
import {
  formatMib,
  modelTierLabels,
  newestPresetTitles,
  toolsCopy,
  videoPrice,
  videoPreset,
} from '../data/flows/window'

/**
 * Unique preset titles the app picker still shows, image then video.
 * Shared by the model strip and the FAQ, so both match the app.
 */
export const MODEL_TITLES = Array.from(new Set(newestPresetTitles))

/**
 * One hero field row from left to right.
 * Rank 1 comes first and each rank steps down in size.
 */
export type WordRow = readonly [left: string, right: string]

export const wordFieldRows = [
  ['Open source', 'ComfyUI as models'],
  ['Remove background', 'Upscale 4x'],
  ['GPT Image 2.x', 'Wan 3.0'],
  ['Your own key', 'Magic mask'],
  ['Seedance 2.x', 'Seedream 5'],
  ['Restore faces', 'All content as reference'],
  ['Nano Banana 2.x', 'No markup'],
  ['Blur background', 'Smooth motion'],
] as const satisfies readonly WordRow[]

export const appName = 'Unplatform AI'
export const license = 'AGPL-3.0-only'
export const tagline = 'Every AI video and image model. One app. No platform in between.'
export const subline =
  'Your OpenRouter key or your own GPU. No subscription, no markup, files stay on your computer.'

export const description =
  'Open-source desktop app for AI images and videos. Pay only the model price through your own OpenRouter key: no subscription, no markup, no tracking.'
export const ogTitle = 'Unplatform AI · free from any platform'
export const disclaimer = 'Not affiliated with any commercial AI video platform.'
export const noticesLabel = 'Third-party notices'
export const noticesUrl =
  'https://github.com/jefoce/unplatform-ai-landing/blob/HEAD/THIRD_PARTY_NOTICES.md'

export const repoSlug = 'jefoce/unplatform-ai'
export const repoUrl = `https://github.com/${repoSlug}`
export const releasesUrl = `${repoUrl}/releases/latest`
export const providerNodeUrl = 'https://github.com/jefoce/unplatform-ai-provider-node'
export const comfyTitle = 'Run your own models with ComfyUI'
export const comfyText =
  'Install the Unplatform AI node pack. Every workflow you save becomes a model in the app, next to the API models.'
export const comfyLinkLabel = 'ComfyUI node on GitHub'
export const whatWeMadeUrl = 'https://www.whatwemade.app/p/unplatform-ai'
export const redditUrl = 'https://www.reddit.com/r/UnplatformAI/'
export const kofiUrl = 'https://ko-fi.com/jefoce'
export const socialLinks = [
  { label: 'GitHub', href: repoUrl },
  { label: 'ComfyUI Node', href: providerNodeUrl },
  { label: 'Ko-fi', href: kofiUrl },
]
export const footerLinks = [
  socialLinks[0],
  { label: 'Releases', href: releasesUrl },
  ...socialLinks.slice(1),
  { label: 'WhatWeMade', href: whatWeMadeUrl },
  { label: 'Reddit', href: redditUrl },
]
export const projectLinksLabel = 'Project links'

export interface DownloadTarget {
  label: string
  href: string
  os: string
  arch: string
  primary: boolean
}

/**
 * Every link opens the Releases page, where the installer per platform lives.
 * macOS takes the .dmg, Windows the -setup.exe, Linux the .deb or .rpm.
 */
export const downloadTargets: DownloadTarget[] = [
  { label: 'macOS .dmg', href: releasesUrl, os: 'macOS', arch: 'arm64', primary: true },
  { label: 'Windows .exe', href: releasesUrl, os: 'Windows', arch: 'x64', primary: false },
  {
    label: 'Linux .deb / .rpm or AppImage',
    href: releasesUrl,
    os: 'Linux',
    arch: 'x64',
    primary: false,
  },
]

export const platformsLine = 'macOS (Apple Silicon) · Windows 10/11 · Linux (glibc 2.35+)'

const priceMonth = new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })

/**
 * Settings and price of the hero result, read from the video preset.
 * The price is the Wan 3.0 fallback SKU, never typed by hand.
 */
export const heroCaption = `${videoPreset.duration.default} seconds, ${videoPreset.defaultAspectRatio}, ${videoPreset.defaultResolution}, ${videoPreset.audio.default ? 'with audio' : 'without audio'}. About ${videoPrice(videoPreset.duration.default, videoPreset.defaultResolution)} estimate, ${priceMonth}, at the ${videoPreset.title} fallback rate.`

export const downloadLabel = 'Download'
export const platformsLabel = 'Platforms'

export const mediaTabs = [
  { value: 'video', label: 'Video' },
  { value: 'image', label: 'Image' },
] as const

/**
 * Soon segments in the hero pill. Not tabs, not clickable.
 */
export const mediaSoonLabels = ['Audio · soon', '3D · soon'] as const

/**
 * Supplied app icon, copied from examples/app-icon.png.
 */
export const logoPath: string | null = asset('/app/icon/icon.png')

export const releasesTitle = 'Releases'
export const releasesNowTitle = 'Now'
export const releasesNextTitle = 'Next'
export const releasesNextLabel = 'What I am building'
export const releasesNextCaption = 'Ideas for next releases. Not promises.'
export const releasesEmpty = 'No release found yet.'
export const releaseLinkLabel = 'View release'

/**
 * Roadmap and idea words from the app plans.
 * The user edits this list before publishing.
 */
export const releasesNextWords = [
  'Character presets',
  'Prompt presets',
  'Workflow options',
  'Audio',
  'Editor',
  'Track separation',
  '3D motion',
  'Mac MLX',
  'Send to editor',
  'Google Drive',
  'Skills',
  'Prompt enhancement',
  'MCP',
  'Built-in simple workflows',
  'More APIs: fal, Replicate',
] as const

export const faqTitle = 'FAQ'

/**
 * The exact README command for clearing the macOS quarantine flag.
 * The install flow and the FAQ render this same string.
 */
export const macQuarantineCommand = 'xattr -dr com.apple.quarantine "/Applications/Unplatform AI.app"'

// Download card copy from review_v3 item 3, matching the README install steps.
export const installCommandLine = 'After moving the app to Applications, run this once.'
export const downloadToastText =
  'Downloading. On macOS, run the command below after you move the app to Applications.'
export const copyLabel = 'Copy'
export const closeLabel = 'Close'

interface FaqLink {
  label: string
  href: string
}

export interface FaqItem {
  question: string
  answer?: string
  command?: string
  link?: FaqLink
  links?: FaqLink[]
  table?: FaqTable
}

const faqTables = readFaqTables(repoSlug)

const TOOL_MODEL_ROLES = [
  { role: 'matting', label: toolsCopy.matting },
  { role: 'upscale', label: toolsCopy.upscale },
  { role: 'clean_up', label: toolsCopy.cleanUp },
  { role: 'restore', label: toolsCopy.restore },
  { role: 'depth', label: toolsCopy.depthMap },
  { role: 'interpolate', label: toolsCopy.smoothMotion },
  { role: 'segment', label: toolsCopy.mask },
] as const

/**
 * Tier label from the app map, one model when the tool has a single pack.
 */
function tierLabel(tier: string | undefined): string {
  if (tier === undefined) return 'One model'

  return modelTierLabels[tier as keyof typeof modelTierLabels] ?? tier
}

const faceDetector = BUILTIN_MODELS.find((model) => model.role === 'face_detect')

// tool-sources.tsx TIER_RANK at 24deb5a5, then the restore tiers in row order.
const TIER_RANK: Record<string, number> = {
  fast: 0,
  balanced: 1,
  quality: 2,
  anime: 3,
  faces: 4,
  denoise: 5,
  colorize: 6,
}

/**
 * Built-in tools and their model sizes, built from the pinned app data.
 */
const toolFaqTable: FaqTable = {
  id: 'tools',
  headers: ['Tool', 'Options', 'Download size'],
  rows: TOOL_MODEL_ROLES.map(({ role, label }) => {
    const models = BUILTIN_MODELS.filter((model) => model.role === role).sort((a, b) => {
      return (TIER_RANK[a.tier ?? ''] ?? 7) - (TIER_RANK[b.tier ?? ''] ?? 7)
    })
    const options = models.map((model) => tierLabel(model.tier))
    const sizes = models.map((model) => {
      return model.tier === undefined
        ? formatMib(model.archiveBytes)
        : `${tierLabel(model.tier)} ${formatMib(model.archiveBytes)}`
    })
    if (role === 'restore' && faceDetector !== undefined) {
      sizes[0] = `${sizes[0]} plus ${formatMib(faceDetector.archiveBytes)} detector`
    }

    return [[label], [options.join(', ')], [sizes.join(' · ')]]
  }),
}

/**
 * Answers come from the app README and the user docs.
 * The macOS command lives in the Start install flow, so the answer links there.
 */
export const faqItems: FaqItem[] = [
  {
    question: 'Where are my keys stored?',
    answer:
      'In your system keychain: macOS Keychain, Windows Credential Manager or your Linux keyring. No account is needed, and no server of ours sees them.',
  },
  {
    question: 'Where are my files?',
    answer:
      'Everything is in the hidden .unplatform-ai folder in your home folder: videos, images, models, edits, masks, uploads, data, the cache and the runtime. To back up or move to a new computer, copy the whole folder, then enter your keys again.',
  },
  {
    question: 'Why does macOS warn me, and what do I run?',
    answer:
      'The app has no paid code signing certificate yet, so macOS asks more than usual and every unsigned update counts as a new app. Run this in Terminal before the first launch. If macOS still blocks it, use System Settings > Privacy & Security > Open Anyway.',
    command: macQuarantineCommand,
    link: { label: 'Open the macOS install step', href: '#start/install/3' },
  },
  {
    question: 'Do I need a GPU?',
    answer:
      'No. OpenRouter models run on the provider machines. The built-in tools run on your computer CPU or GPU and download each model the first time you use it. Only ComfyUI models need your own GPU setup.',
  },
  {
    question: 'Can I run ComfyUI on another computer?',
    answer:
      'Start ComfyUI on the local network with python main.py --listen 0.0.0.0, then use its LAN address in the app endpoint, for example http://192.168.1.20:8188/upai. Turn on LAN access in the pack settings and set an API token, since with LAN access on and no token anyone who can reach the port can upload files and run workflows. Never open the port to the internet. For remote access, use a private tunnel such as Tailscale or an SSH tunnel.',
    links: [
      { label: 'Share over the network', href: '#local/share-over-lan/1' },
      { label: 'Fixed IP on your router', href: '#local/fixed-ip/1' },
    ],
  },
  {
    question: 'Which models are supported?',
    answer: `The hosted pickers list these models: ${MODEL_TITLES.join(', ')}. Prices come live from OpenRouter. The built-in tools use their own models, listed in Which tools run on my computer?. Local ComfyUI models appear when you add an endpoint in Settings.`,
    link: { label: 'See the Video flows', href: '#video' },
  },
  {
    question: 'Which tools run on my computer?',
    answer:
      'Upscale, Remove background, Clean up, Restore, Blur background, Depth map, Smooth motion and Mask edit. They run on your computer and download their model on first use. Models are kept in ~/.unplatform-ai/models. Settings > Storage removes them.',
    table: toolFaqTable,
  },
  {
    question: 'What the statuses mean',
    table: faqTables.statuses,
  },
  {
    question: 'Something went wrong?',
    table: faqTables.errors,
  },
]
