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

## Deploying

`.github/workflows/deploy.yml` publishes `dist` to GitHub Pages on every push to
`main`. The project page lives at
`https://jefoce.github.io/unplatform-ai-landing/`.

Two one-time steps in the repo settings:

1. `Settings` -> `Pages` -> `Build and deployment` -> `Source: GitHub Actions`.
2. `Settings` -> `Environments` -> `github-pages` -> `Deployment branches: main`.
   GitHub creates the environment on the first deploy, so the second step is a
   check that `main` is allowed.

The workflow reads `origin` and `base_path` from `actions/configure-pages`, so
the same commit deploys to `https://jefoce.github.io/unplatform-ai-landing/`
today and to `https://unplatform.app` after the custom domain is attached, with
no config edit. `astro.config.mjs` falls back to `https://jefoce.github.io` and
`/unplatform-ai-landing` when an output is empty, and treats an empty
`base_path` as the domain root.

Set the custom domain under `Settings` -> `Pages` -> `Custom domain` and point
its DNS at GitHub Pages.

CI runs `pnpm build`, `pnpm check:static` and `pnpm check:css`. The browser
gates in `pnpm check` are excluded: they need `pnpm preview` and Chrome on the
CDP port, which the runner does not provide.
