import type { FlowStep, ProviderShot, SceneName } from './types'

export const providerSites = ['openrouter.ai', 'Cloudflare dashboard'] as const

export type ProviderSite = (typeof providerSites)[number]

export interface ProviderScene {
  scene: SceneName
  site: ProviderSite
  controls: readonly string[]
}

/**
 * One simplified HTML scene per external screenshot.
 * Screenshot sources live in VideoGen/docs/images, named after each shot id.
 * Controls are the ones the step names, transcribed from the screenshot.
 */
export const providerShots = {
  'openrouter-api-key': {
    scene: 'openrouter-key-page',
    site: 'openrouter.ai',
    controls: ['API keys', 'New key', 'Name', 'Expiration', 'Credit limit', 'Create'],
  },
  'openrouter-mgmt-key': {
    scene: 'openrouter-mgmt-page',
    site: 'openrouter.ai',
    controls: ['Management keys', 'New key', 'Create a Management Key', 'Name', 'Expiration', 'Create'],
  },
  'cloudflare-r2-step-1': {
    scene: 'cloudflare-r2-on',
    site: 'Cloudflare dashboard',
    controls: ['R2 Object Storage', 'Add R2 subscription to my account', 'Total Due Now'],
  },
  'cloudflare-r2-step-2': {
    scene: 'cloudflare-r2-bucket',
    site: 'Cloudflare dashboard',
    controls: ['R2 Object Storage', 'Create bucket', 'free monthly usage'],
  },
  'cloudflare-r2-step-3': {
    scene: 'cloudflare-r2-bucket',
    site: 'Cloudflare dashboard',
    controls: ['Create a bucket', 'Bucket name', 'Location', 'Automatic', 'Default Storage Class', 'Standard', 'Create bucket'],
  },
  'cloudflare-r2-lifecycle-rule': {
    scene: 'cloudflare-r2-bucket',
    site: 'Cloudflare dashboard',
    controls: ['Object Lifecycle Rules', 'Rule name', 'prefix', 'Delete uploaded objects after', 'Days', 'Save changes'],
  },
  'cloudflare-r2-api-step-1': {
    scene: 'cloudflare-r2-token',
    site: 'Cloudflare dashboard',
    controls: ['Account API tokens', 'Create Token'],
  },
  'cloudflare-r2-api-step-2': {
    scene: 'cloudflare-r2-token',
    site: 'Cloudflare dashboard',
    controls: ['Token name', 'R2 Buckets', 'unplatform-ai', 'Read', 'Edit'],
  },
  'cloudflare-r2-api-step-3': {
    scene: 'cloudflare-r2-token',
    site: 'Cloudflare dashboard',
    controls: ['Review token', 'Permission policies', 'Read', 'Write', 'Create token'],
  },
  'cloudflare-r2-api-step-4': {
    scene: 'cloudflare-r2-token',
    site: 'Cloudflare dashboard',
    controls: ['Token created successfully', 'Account ID', 'Access Key ID', 'Secret Access Key', 'Done'],
  },
} satisfies Record<ProviderShot, ProviderScene>

export interface ProviderSceneEntry extends ProviderScene {
  shot: ProviderShot
}

/**
 * Reads the scene, site and transcribed controls for a provider step.
 */
export function providerScene(step: FlowStep): ProviderSceneEntry {
  const shot = step.shot
  if (shot === undefined) throw new Error(`Provider scene step ${step.id} has no shot`)
  return { shot, ...providerShots[shot] }
}
