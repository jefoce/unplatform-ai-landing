# unplatform-ai-landing

Standalone Astro landing site. It renders the app's real components from a
vendored copy in `src/app-snapshot`, reached through the `@` alias:

```ts
import { Spinner } from '@/ui/Spinner'
```

The app repo is not on the build path. A machine without it still builds.

## App snapshot

`src/app-snapshot` holds the app modules the landing imports plus their
transitive app imports, copied at one pinned commit. `src/app-snapshot/SOURCE`
records the repo path, the commit, the date and the file list. Never edit the
vendored files by hand.

Refresh the snapshot from the app repo:

```sh
pnpm sync:app --commit <sha>
pnpm sync:app --tag v0.6.0
```

`--repo` defaults to `../VideoGen`. The script resolves the pin to a tag when
one is given or when `v0.6.0` exists, otherwise to the commit argument. It reads
every file with `git show`, so the app working tree is never checked out or
written to. It also regenerates `src/styles/tokens.css` and
`src/styles/glass.css` from that commit's `src/app/globals.css`. Both files are
generated: never edit them by hand.

Check the snapshot against the app's current release tag (local only, needs the
app repo):

```sh
pnpm check:app-sync
```

## Paths

- `astro.config.mjs`: `@` -> `./src/app-snapshot`, `@landing` -> `./src`
- `tsconfig.json`: the `@/*` path entry
- `src/styles/global.css`: `@source` points at the snapshot and the landing
  folders

No absolute path is committed. The repo is passed as an argument.

## Commands

```sh
pnpm install
pnpm dev
pnpm build
pnpm preview
pnpm sync:app
pnpm check:app-sync
```

## Model catalog

Run `pnpm sync:models` with Node 24 to refresh the active image and video
presets from the committed HEAD of `../VideoGen`. For another trusted checkout
or revision use `pnpm sync:models ../VideoGen <commit>`. This executes the
app's preset and pricing modules. Review the generated catalog and Meta icon
before committing. Normal builds use the checked-in data without the app repo.

## Live data

After the page loads, the hero module asks GitHub for the current star count and
the latest release. These are the only external runtime requests:

- `https://api.github.com/repos/jefoce/unplatform-ai` for the star count.
- `https://api.github.com/repos/jefoce/unplatform-ai/releases/latest` for the
  version, release date, full Markdown notes and five installer links.

Both run after the `load` event from the idle callback, with
`credentials: 'omit'` and `cache: 'no-cache'`, and time out after four seconds.
The star count uses the encrypted cache before the first live response.
Release details and each installer use live data first, then the last
valid live value, then the rendered build. A missing installer can therefore
point to an earlier release. Version, date, notes and the release link always
update together. The Markdown parser loads on demand when notes differ from
the build. Raw HTML and remote images are disabled. Only selected links in
the project repository are clickable.

The browser encrypts each public cache entry in `localStorage` with AES-GCM
using a non-extractable key in IndexedDB. This detects edits to storage alone.
Code with page access can still read displayed data and use the key. Without
Web Crypto or storage access the page uses live data and the build.

For builds without GitHub access, the latest dated entry comes from
`../VideoGen/CHANGELOG.md` or the standalone `src/data/release-fallback.md`
snapshot. Update that snapshot when preparing a new offline release.

## Deploying

`.github/workflows/deploy.yml` builds the site in this repo, then pushes `dist`
to the `gh-pages` branch of another repo with plain git. No third-party deploy
action is involved. The default target is `jefoce/unplatform-ai`, served at
`https://unplatform.app`.

Three one-time steps:

1. Create a fine-grained personal access token with `Contents: read and write`
   on the target repo, then save it as the `DEPLOY_TOKEN` secret under
   `Settings` -> `Secrets and variables` -> `Actions` in this repo.
2. In the target repo, set `Settings` -> `Pages` -> `Build and deployment` ->
   `Source: Deploy from a branch`, branch `gh-pages`, folder `/ (root)`.
3. Move the custom domain to the target repo under `Settings` -> `Pages` ->
   `Custom domain`, and point its DNS at GitHub Pages. This repo keeps no Pages
   settings.

The custom domain is stored as `dist/CNAME` from `public/CNAME` so the deploy
keeps it. If the domain changes, edit `public/CNAME` and the Pages field, then
re-run.

The workflow reads three optional repo variables, each with a default:

- `PAGES_REPO`: target repo as `owner/name`, default `jefoce/unplatform-ai`.
- `SITE_URL`: absolute origin, default `https://unplatform.app`.
- `PAGES_BASE_PATH`: base path, default empty.

The base rule follows from `astro.config.mjs`: leave `PAGES_BASE_PATH` empty
with the custom domain, and set it to `/unplatform-ai` when serving from the
`github.io` project page without one. An empty base builds for the domain root,
and a base prefixes every asset path.

CI runs `pnpm build`, `pnpm check:static` and `pnpm check:css`. The browser
gates in `pnpm check` are excluded: they need `pnpm preview` and Chrome on the
CDP port, which the runner does not provide.

If this repo is private, each run spends its included Actions minutes. Public
repos run free. A private target repo also needs a plan that includes GitHub
Pages for private repos.

