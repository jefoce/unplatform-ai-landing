# AGENTS.md

Rules for coding agents working on the Unplatform AI landing page.

## What this is

- **Stack:** a static Astro 5 site with Tailwind v4. It ships no framework runtime to the browser: zero islands and one small inline module for the tour.
- **Source of the app components:** vendored into `src/app-snapshot`, reached through the `@/*` alias. They are copied from the app repo at one pinned commit by `pnpm sync:app`. **Never edit them by hand.**
- **Flow data:** lives in `src/data/flows`, never in `src/content`. Astro auto-generates a content collection for folders under `src/content` and warns when it finds no Markdown.
- **Location later:** the project moves into the app repo as `src-landing`. Keep paths and aliases in one place (`astro.config.mjs`, `tsconfig.json`), so the move is a config change.
- **Plans:** `docs/review_v*.md` hold the current plan. They're git-ignored. Read the newest one before starting.

## App snapshot

- **Build path:** the build reads only `src/app-snapshot`, never a sibling app repo. A machine without the app repo still builds.
- **Pinned commit:** `src/app-snapshot/SOURCE` records the repo path, the commit and the file list. Bump it by re-running the sync, never by editing a vendored file.
- **Sync:** `pnpm sync:app` takes `--repo` (default `../VideoGen`) and `--commit` or `--tag`. It copies every app module the landing imports plus their transitive app imports, then regenerates `tokens.css` and `glass.css`.
- **Drift check:** `pnpm check:app-sync` compares the snapshot with the app's current release tag. Local only, it needs the app repo.
- **Read-only source:** never write into `../VideoGen`. The script reads it through `git show`, it never checks it out.

## Before saying done

```bash
ASTRO_TELEMETRY_DISABLED=1 pnpm build
pnpm check:static   # astro check and tsc --noEmit, no Chrome
pnpm check          # also the browser gates, needs pnpm preview and Chrome on the CDP port
```

- **Look at the result:**
  - `pnpm preview`
  - screenshots at 1440x900 and 390x844 of every changed section
  - check that nothing overflows horizontally
- **Report:** say what you verified and what you didn't. Measured numbers say "measured", guesses say "estimate".
- **Page weight:** report it for changes that add assets or scripts (first paint, raw and transferred).

## Sandbox

- `ASTRO_TELEMETRY_DISABLED=1` on every Astro command.
- Temp files go to `$TMPDIR`, never into the project or `~/.cache`.
- **No network** to GitHub or Hugging Face from the sandbox. Anything that needs it is a step for the user, listed in the report.
- **Writes:** only inside this project.

## Live data

- **Two GitHub API requests at runtime** are the only allowed external requests. They fire after the `load` event from the idle callback, with `credentials: 'omit'` and `cache: 'no-cache'`:
  - `https://api.github.com/repos/jefoce/unplatform-ai` for the star count.
  - `https://api.github.com/repos/jefoce/unplatform-ai/releases/latest` for release metadata, Markdown notes and the five asset links.
- **Fallback order** is live data, then the last validated encrypted localStorage entry, then build values. Keep stars, release details and individual installers independent.

## Git

- **Commit messages:** `TYPE: Message`, imperative, completing "If applied, this commit will ...", no trailing period, no task or review ids.
  - **Types:** FEAT, FIX, PERF, DOCS, STYLE, REFACTOR, TEST, CHORE, BUILD, TEXT (copy only).
  - **Size:** one commit per item, and bulk tool runs get their own commit.
- **Never push,** force push, tag, create releases, open pull requests or change remotes unless the user asks for that exact action in the current message.
- **Before saying done:** `git status` is clean except untracked review files.

## Performance budget (hard)

- **JavaScript:**
  - 0 islands, 0 external scripts
  - inline JS at most 4 KB gzip in total
  - no animation libraries
- **CSS:** one CSS asset.
- **Fonts:** self-hosted. Inter for titles and body, Bricolage only for links and meta labels. No external font requests.
- **Images:** AVIF and WebP with `srcset`, and a fallback under 600 KB. The hero image gets `fetchpriority="high"`. Everything below the first screen is `loading="lazy"`.
- **First paint at 1440x900:** at most 250 KB transferred.
- **No layout shift:** every image and media box has its intrinsic size.

## Motion

- **Frame clock:** the tour camera, blur and typing run on one fixed-step 30 Hz clock (`src/lib/frame-clock.ts`). It drops late frames, never catches up, and pauses on `document.hidden` and reduced motion. Nothing else requests a frame for the tour.
- **What animates:** only `transform` and `opacity`, plus the tour's `filter: blur()` exception. Never animate `backdrop-filter`, `width`, `height` or `top` and `left`.
- **Blur exception:** each tick writes one `filter: blur()` on the zoom content, peaking at 1.6 px. It is the only animated filter and is off under reduced motion.
- **Focus ring:** one inline SVG `rect` per slide inside the zoom layer, 2 px with `vector-effect="non-scaling-stroke"`. Measure it once per step, never inside a tick.
- **How:**
  - scroll effects use CSS scroll-driven animations, never scroll listeners
- **Reduced motion:** every animation has a `prefers-reduced-motion: reduce` path that is static or instant.
- **Never in the way:** motion must never move content the user is reading or clicking, and decorative layers are `aria-hidden` and `pointer-events: none`.
- **Strip exception:** the model strip is decorative but takes hover to pause its scroll, so its wrapper keeps pointer events while the tilted band stays `pointer-events: none`.

## Design

- **Tokens:**
  - colors, radii and glass come from the app tokens in `src/styles/tokens.css`, generated from the pinned `globals.css` by `pnpm sync:app`
  - no new hex values in components
  - never hand-edit `tokens.css` or `glass.css`. Re-run the sync to refresh them.
- **Glass:** one large glass surface on the first screen. Small glass reads (notch, chips) are fine. Every glass surface has a solid fallback for no `backdrop-filter`, `prefers-reduced-transparency` and `prefers-contrast: more`.
- **No dashed borders. No focus rings:** keyboard focus uses the `:focus-visible` hover style.
- **Contrast:** text contrast is at least 4.5:1 on the real composite, checked in screenshots.
- **App miniatures:** use the real app components and classes, rendered at build time (`renderToStaticMarkup`). Neutral placeholder blocks copy the real box sizes. No invented UI.

## Content

- **Where copy lives:** all copy and links in `src/content/` (`site.ts`, `tour.ts`, `flows/`). Components hold no text.
- **Style:**
  - plain English, short sentences, starting with the verb in steps
  - no hype words, no em dashes or semicolons in prose, straight quotes
- **Claims:** only true ones. Model names, prices and versions come from the app's data at build time, never typed by hand. Prices say "estimate" with the date.
- **Brands:** model names are allowed. Service logos only next to their setup step, monochrome, following each brand's usage rules. No logos of model makers.
- **No fake testimonials,** reviews or numbers.

## TypeScript

- **Types:**
  - no `any`: use `unknown` plus a type guard
  - string unions come from one `as const` array, and never `enum`
  - flat object types, with each nested shape named
  - `satisfies` for literal config tables
- **Naming:** booleans start with `is`, `has`, `can`, `should` or `did`.
- **Dependencies:** don't add one for something the platform or an installed package already does. Remove unused ones.

## Accessibility

- **Semantics:** landmarks and one `h1`. Each section has a heading.
- **Tour:** step controls are real buttons with `aria-current="step"`. Typed captions keep the full text in a visually hidden sibling.
- **Keyboard:** everything works by keyboard, and the deep links (`#topic/subtopic/step`) work on load.
