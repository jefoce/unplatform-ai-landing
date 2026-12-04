// Source: VideoGen/src/core/providers/r2.ts,
// VideoGen/src/features/settings/SecretSection.tsx and
// VideoGen/src/features/settings/SettingsBody.tsx.
// docs/user/CLOUDFLARE-R2.md holds the Cloudflare pages.
import type { Flow } from '../types'
import { windowBodyCrop, withCrop } from '../window'

const videoSettings = ['15s', '16:9', '1080p', 'Audio on']

const base = {
  model: 'Seedance 2.5',
  price: '$3.00',
  prompt: '',
  settings: videoSettings,
  references: null,
  listPrice: null,
  discount: null,
}

const NOT_SET = 'Not set'

const r2Panel = {
  panel: 'r2' as const,
  title: 'Cloudflare R2',
  description: 'optional: needed for video/audio refs on some models',
  fields: [
    { label: 'Account ID', placeholder: NOT_SET },
    { label: 'Access key ID', placeholder: NOT_SET },
    { label: 'Secret access key', placeholder: NOT_SET },
    { label: 'Bucket', placeholder: NOT_SET },
  ],
  links: ['Buckets', 'API tokens', 'Setup guide'],
  note: 'R2 needs all four fields',
}

/**
 * Create the R2 bucket and a scoped token.
 */
export const createTheBucket: Flow = {
  slug: 'bucket',
  label: 'Create bucket',
  time: 'about 5 minutes',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'turn-on-r2',
      label: 'Turn on R2',
      need: 'Cloudflare account',
      caption: 'Open R2 Object Storage and press Add R2 subscription to my account. Cloudflare asks for a card even on the free tier.',
      region: 'window',
      screen: 'cloudflare',
      crop: windowBodyCrop,
      shot: 'cloudflare-r2-step-1',
      focus: 'add-subscription',
      window: { ...base, progress: null },
    }),
    withCrop({
      id: 'open-r2',
      label: 'Open R2',
      need: 'Cloudflare account',
      caption: 'The R2 overview shows the free monthly usage and the Create bucket button.',
      region: 'window',
      screen: 'cloudflare',
      crop: windowBodyCrop,
      shot: 'cloudflare-r2-step-2',
      focus: 'create-bucket-button',
      window: { ...base, progress: null },
    }),
    withCrop({
      id: 'new-bucket',
      label: 'New bucket',
      need: 'Cloudflare account',
      caption: 'Name the bucket unplatform-ai, keep the location automatic and the storage class standard.',
      region: 'window',
      screen: 'cloudflare',
      crop: windowBodyCrop,
      shot: 'cloudflare-r2-step-3',
      focus: 'bucket-form',
      window: { ...base, progress: null },
    }),
    withCrop({
      id: 'lifecycle-rule',
      label: 'Add a rule',
      need: 'Cloudflare account',
      caption: 'Add a lifecycle rule for the refs prefix that deletes objects after 30 days.',
      region: 'window',
      screen: 'cloudflare',
      crop: windowBodyCrop,
      shot: 'cloudflare-r2-lifecycle-rule',
      focus: 'lifecycle-form',
      window: { ...base, progress: null },
    }),
    withCrop({
      id: 'copy-the-name',
      label: 'Copy the name',
      need: 'Cloudflare account',
      caption: 'Paste the bucket name into the Bucket field.',
      region: 'settings',
      screen: 'app',
      scene: 'settings',
      focus: 'settings-fields',
      window: {
        ...base,
        progress: null,
        setup: {
          ...r2Panel,
          fields: [
            { label: 'Account ID', placeholder: NOT_SET },
            { label: 'Access key ID', placeholder: NOT_SET },
            { label: 'Secret access key', placeholder: NOT_SET },
            { label: 'Bucket', value: 'unplatform-ai' },
          ],
        },
      },
    }),
  ],
}
