# UI Playground: rebuild and republish (U288, J384)

The "Aurelia UI Playground" artifact (https://claude.ai/artifact/62vDe6yiBnSiBnBBYvVrsq)
is two things published together:

| Published path | What it is | Source here |
| --- | --- | --- |
| page (`index.html`) | the shell: v13/v14 picker, tab shortcuts, controls, Ask Claude, versions, compare | `scripts/playground/shell.html` |
| `app/**` | the real app, built in playground mode | `npm run build:playground` → `dist-playground/` |
| `state.json` | saved versions and dev requests, written by the page itself | created once as `{"versions":[],"requests":[],"savedAt":0}` |

Capabilities: `{sample: {}, artifact: {}}`. No `assets`: the cover photos are bundled files.

## What playground mode changes (all behind `VITE_PLAYGROUND=1`, `src/playground/mode.ts`)

- `base: './'`, output `dist-playground/`, no service worker (`VitePWA disable`), admin and wiki code in
  two lazy chunks (`pg-admin`, `pg-docs`) so the bundle stays under 255 files.
- HashRouter; the design version comes from `?ui=13|14` (`readVersion`), default 14.
- No site lock, no staging bar, no `/api` (the flag query is disabled; compiled defaults apply),
  no click insights, no annotations. Signed in as the demo user; onboarding seeded (`seed.ts`).
- `unsplash()` returns `./pg-img/<id>-<w>x<h>.jpg`; `fetch-images.mjs` downloads exactly those crops
  (list in `images.json`, refreshed by `discover-images.mjs`).
- `PlaygroundBridge` takes overrides by `postMessage` (`pg:overrides`, `pg:navigate`, `pg:hello`) or from
  `localStorage` (`aurelia.playground.overrides:<frame name>`), applies them (`overrides.ts`) and posts
  `pg:state` back: route, copy keys with their text, section keys, tokens with their values.
- Keys live in the components as inert attributes: `data-pg="screen.block.field"` (copy) and
  `data-pg-section="screen.block"` (show / hide / order). They do nothing outside this mode.

## Rebuild

```bash
npm run build:playground          # tsc -b, vite build, public files, path fixes, cover photos
# after the v13/v14 screens change which photos they use:
npx vite preview --outDir dist-playground --port 4890 &
PLAYWRIGHT=/path/to/playwright/index.mjs node scripts/playground/discover-images.mjs http://localhost:4890
npm run build:playground
```

The build also rewrites root-relative paths ("/audio/…", "/media/…", CSS `url(/fonts/…)`) to relative
ones, and escapes U+FFFD in JS (the artifact store refuses text files containing it).

## Republish (from a Claude session with the Artifact tool)

1. Put the files in one folder, e.g. `<scratch>/pgsite/`: `aurelia-ui-playground.html` = `shell.html`,
   `app/` = a copy of `dist-playground/`, `state.json` only for a brand-new artifact.
2. Read the live artifact first (`action: "read"`). Never overwrite `state.json` on the live one: it holds
   the business owner's saved versions.
3. `node scripts/playground/publish-list.mjs previous-list.json > list.json` lists the files, and the
   old hashed chunks to remove as `null`.
4. Publish with `url`, `file_path` = the shell, `root` = the folder, `files` = the additions. One publish
   takes at most 255 entries, so send removals in a second publish. Files left out are kept.
5. Check it: open the artifact; the phone shows the app, the four shortcuts move it, the Look tab
   changes the gold.

When the page saves a version it publishes only `state.json` (files form), so `app/` stays as it is.
Where the files form is refused it republishes the whole page in the tool's own skeleton with the state
embedded; files left out of that publish are kept too.

## Verify

Pixel comparison recipe used for U288 (scripts in the session scratchpad, described here):
the staging build (`VITE_SITE_PASSWORD=<throwaway> npx vite build`, `vite preview`, signed in through
`/login`, mouse moved off the page, staging bar removed) against the phone frame of the shell at
402 x 874, diffed per pixel. Expected differences only: the rotating headline word and the typewriter
placeholder on Create (timers), and re-encoded cover photos (JPEG crops instead of the CDN's AVIF/WebP).
