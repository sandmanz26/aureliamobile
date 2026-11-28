# scripts/qa

Checks that drive the real app in a browser. They are not part of `npm run check`
(they need a Chromium and take minutes), so run them before shipping visual work.

## Contrast sweep (U161, J216)

```bash
npm run qa:contrast -- --lock=/path/to/lock.json
```

Builds a staging-flag preview (`VERCEL_ENV=preview VERCEL_GIT_COMMIT_REF=web_app`),
serves it with `vite preview` on port 4611, and checks the WCAG contrast of every
visible text node, SVG `<text>` included, against the background actually painted
under it. It covers every `/admin` route from `src/App.tsx` (Summary and
`?tab=detail`; Detail is skipped on pages without the Summary | Detail tabs) and
every `/wiki` document, in light and dark (`prefers-color-scheme`), at 1440px.
Exits 1 if anything fails; the full result is JSON at `--out`.

How it measures: the page is scrolled a screen at a time; for each text node the
script takes the point at its start, asks `elementsFromPoint` for what is painted
there, and composes the background colours (and SVG shape fills) top to bottom,
with opacity. Thresholds are 4.5:1, or 3:1 for large text (24px, or 18.66px bold).
Text over a gradient or an image is reported as `unknowns`, not checked.

Skipped on purpose: disabled controls and `aria-disabled` items (WCAG exempts
inactive components), and anything inside `[data-qa-specimen]`: the live
consumer-app components and colour ramps on the wiki's Design system page, which
show the Figma colours as they are.

Options:

| Option | Default | |
| --- | --- | --- |
| `--lock=<file>` | `$SITE_LOCK_FILE` | JSON `{ "key": "...", "cands": ["..."] }`: the site-lock storage key and candidate values, tried in turn. Never printed. |
| `--base=<url>` | (builds and serves) | Sweep a server that is already running. |
| `--no-build` | | Serve the existing `--outDir` without rebuilding. |
| `--outDir=<dir>` | `<tmp>/claude-0/sweep` | Where the preview build goes. |
| `--only=<text>` | | Only routes containing this text, e.g. `--only=reports`. |
| `--theme=light\|dark` | both | One theme. |
| `--out=<file>` | `<tmp>/aurelia-qa/contrast.json` | The JSON result. |
| `--show=<n>` | 8 | Failures printed per page. |
| `--playwright=<path>`, `--chromium=<path>` | `/opt/node22/...`, `/opt/pw-browsers/chromium` | Where Playwright and Chromium live. |

Fixing a failure: change the token, not the element. Admin text in a status or
series hue uses the `-ink` tokens in `src/admin/admin.css` (`adm-good-ink`,
`adm-critical-ink`, `adm-serious-ink`, `adm-info-ink`), which have light and dark
values; the mark colours (`adm-good`, `adm-s1`, ...) are for fills only. Wiki text
in the accent hue uses `--gd-accent-ink` / `--gd-warn-ink` in `src/guides/guides.css`.
Text on a coloured cell is the admin ink on a shade capped at 70%, or
`adm-on-solid` on `adm-s1-solid`. Never a fixed hex or `text-white`.
