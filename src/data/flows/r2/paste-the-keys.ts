// Source: VideoGen/src/core/providers/r2.ts,
// VideoGen/src/features/settings/SecretSection.tsx,
// VideoGen/src/features/settings/SecretField.tsx,
// VideoGen/src/features/settings/SettingsBody.tsx and
// VideoGen/src/features/settings/use-secrets.ts.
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

const shownFields = [
  { label: 'Account ID', value: 'a1b2c3', note: 'Unsaved change' },
  { label: 'Access key ID', value: 'AKIAEXAMPLE', note: 'Unsaved change' },
  { label: 'Secret access key', value: '••••••••••••', note: 'Unsaved change' },
  { label: 'Bucket', value: 'unplatform-ai', note: 'Unsaved change' },
]

const storedFields = shownFields.map((field) => ({ ...field, note: 'Stored' }))

/* The bucket name survives the bucket flow, the three keys are still empty. */
const bucketFields = [
  { label: 'Account ID', placeholder: NOT_SET },
  { label: 'Access key ID', placeholder: NOT_SET },
  { label: 'Secret access key', placeholder: NOT_SET },
  { label: 'Bucket', value: 'unplatform-ai' },
]

/**
 * Enter the R2 keys and test the bucket.
 */
export const pasteTheKeys: Flow = {
  slug: 'keys',
  label: 'Paste keys',
  time: 'about 1 minute',
  verifiedAgainst: '24deb5a5',
  steps: [
    withCrop({
      id: 'new-token',
      label: 'New token',
      need: 'Cloudflare account',
      caption: 'Open Account API tokens and press Create Token.',
      region: 'window',
      screen: 'cloudflare',
      crop: windowBodyCrop,
      shot: 'cloudflare-r2-api-step-1',
      focus: 'create-token-button',
      window: { ...base, progress: null },
    }),
    withCrop({
      id: 'scope-token',
      label: 'Scope the token',
      need: 'Cloudflare account',
      caption: 'Choose R2 Buckets, pick the bucket and give it read and edit access.',
      region: 'window',
      screen: 'cloudflare',
      crop: windowBodyCrop,
      shot: 'cloudflare-r2-api-step-2',
      focus: 'token-access',
      window: { ...base, progress: null },
    }),
    withCrop({
      id: 'review-token',
      label: 'Review token',
      need: 'Cloudflare account',
      caption: 'The review shows the bucket with read and write access.',
      region: 'window',
      screen: 'cloudflare',
      crop: windowBodyCrop,
      shot: 'cloudflare-r2-api-step-3',
      focus: 'review-permissions',
      window: { ...base, progress: null },
    }),
    withCrop({
      id: 'copy-keys',
      label: 'Copy the keys',
      need: 'Cloudflare account',
      caption: 'The dialog shows the account ID, the access key and the secret once. Copy them now.',
      region: 'window',
      screen: 'cloudflare',
      crop: windowBodyCrop,
      shot: 'cloudflare-r2-api-step-4',
      focus: 'token-created-dialog',
      window: { ...base, progress: null },
    }),
    withCrop({
      id: 'open-r2',
      label: 'Open Cloudflare R2',
      need: 'Cloudflare account',
      caption: 'The Cloudflare R2 section shows the bucket name filled and the three key fields empty.',
      region: 'settings',
      screen: 'app',
      scene: 'settings',
      focus: 'settings-fields',
      window: { ...base, progress: null, setup: { ...r2Panel, fields: bucketFields } },
    }),
    withCrop({
      id: 'paste-fields',
      label: 'Paste the four fields',
      need: 'Cloudflare account',
      caption: 'The fields hold the account ID, access key, secret and bucket name.',
      region: 'settings',
      screen: 'app',
      scene: 'settings',
      focus: 'settings-fields',
      window: { ...base, progress: null, setup: { ...r2Panel, fields: shownFields } },
    }),
    withCrop({
      id: 'save',
      label: 'Save',
      need: 'Cloudflare account',
      caption: 'Save is lit once every required field has a value.',
      region: 'settings',
      screen: 'app',
      scene: 'settings',
      focus: 'settings-dialog',
      window: {
        ...base,
        progress: null,
        setup: {
          ...r2Panel,
          fields: storedFields,
          note: 'Stored 0 B of 8 GB',
          isSaveEnabled: true,
        },
      },
    }),
    withCrop({
      id: 'test',
      label: 'Test',
      need: 'Cloudflare account',
      caption: 'Test uploads a file, reads it back and deletes it.',
      region: 'settings',
      screen: 'app',
      scene: 'settings',
      focus: 'settings-dialog',
      window: {
        ...base,
        progress: null,
        setup: {
          ...r2Panel,
          fields: storedFields,
          note: 'Stored 0 B of 8 GB',
          testLines: ['Upload, read, delete OK'],
          isSaveEnabled: true,
        },
      },
    }),
  ],
}
