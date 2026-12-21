import sys, re
root, sha = sys.argv[1], sys.argv[2]
D = root + '/docs/'

U = (f"| U250 | `{sha}` | 2026-12-10 | v9 dialog, shifts and chapter chart (J339), product owner, staging only, v9 only (explicit mobile change). "
     "**Ask:** (1) in the v8 → v9 dialog put each screen's changes next to its screenshot instead of below; (2) redesign Progress \"Your shifts\" into something more modern; "
     "(3) replace the line chart with one block per chapter, every block tappable for its detail (bottom sheet on a phone, popover on desktop). "
     "**Interpretation:** per-preview `changes: string[]` (2–4 short bullets) in `versions.ts`; when every slide of a version has them (`hasPerScreenChanges`, only v9) the slide is a 140px screenshot with the screen name and bullets beside it, the Before / After toggle stays at every width and the grouped list under the carousel is dropped (intro sentence and sticky Cancel / Switch kept); v8 and earlier unchanged. "
     "Shifts: a 2-column grid of tiles (ring in the StateFlip colour with the % inside, full label on two lines, weekly delta pill, selected tile tinted and outlined). "
     "Chart: one rounded block per chapter, height = score; done solid, now ringed with \"Now\", forecast hatched and dashed-outlined up to the goal chapter, dashed goal line. "
     "Detail: chapter, day, score and change, check-in face, session and AKPs played (sleep only: the sleep chapter plan; other StateFlips say there is no plan per chapter), minutes (`chapterMinutes`); forecast adds the likely range (model at pace × BAND) and what to do. Portalled, focus trapped, Escape closes and returns focus, \"Example\" kept. "
     "Forecast days assume one chapter a day (labelled). "
     "**Files:** `src/versions/versions.ts`, `VersionPreviews.tsx`, `VersionSwitcher.tsx`, `previews.test.ts`, `src/lib/progressV9.ts` (`ChapterV9`, `chapterDetails`), `progressV9.test.ts`, `src/components/wellness/ProgressInsightsV9.tsx`, `src/designsystem/catalogue.ts`, `public/versions/v9/progress.webp`. "
     "**Before → after:** dialog: screenshot pair + caption + grouped bullets → screenshot with its own bullets beside it; shifts: rows with a thin bar → ring tiles; chart: line with faces → tappable chapter blocks with a detail sheet / popover. "
     f"**Revert:** `git revert --no-commit {sha}` then `git checkout HEAD -- docs/`. |")
J = ("| J339 | 2026-12-10 | Code | Product owner (explicit mobile change, v9 only): v8 → v9 dialog with each screen's changes beside its screenshot; \"Your shifts\" redesigned; the line chart replaced by one block per chapter with a detail on tap. "
     "Done as U250 (staging): per-preview `changes` and a side-by-side slide for v9 only (grouped list dropped, intro and sticky footer kept); shifts as a 2-column grid of ring tiles; a chapter block chart (done solid, now ringed, forecast hatched to the goal line) whose blocks open a portalled bottom sheet at 402 and a popover at 1280 (score and change, check-in, session and AKPs, minutes, forecast range and what to do), data from `progressV9.ts` `chapterDetails`, tested. v1–v8 unchanged. |")

def add_row_after(text, anchor_prefix, row):
    lines = text.split('\n')
    idx = max(i for i, l in enumerate(lines) if l.startswith(anchor_prefix))
    lines.insert(idx + 1, row)
    return '\n'.join(lines)

p = D + 'UPDATE-LOG.md'; s = open(p).read(); s = add_row_after(s, '| U249 |', U); open(p, 'w').write(s)
p = D + 'WORK-JOURNAL.md'; s = open(p).read(); s = add_row_after(s, '| J338 |', J); open(p, 'w').write(s)

p = D + 'HANDOFF.md'; s = open(p).read()
s = add_row_after(s, '| J338 |', J)
s = add_row_after(s, '| U249 |', U)
s = s.replace('**State as of J338 / U249** (9 Dec 2026).', '**State as of J339 / U250** (10 Dec 2026).')
latest = ("**Latest (J339 / U250, 10 Dec, staging only, v9 only, explicit mobile change):** the v8 → v9 \"What changes\" dialog puts each screen's own 2–4 bullets beside a 140px screenshot (`VersionPreview.changes`, `hasPerScreenChanges`; the grouped list is dropped for v9 only; v8 and earlier unchanged). v9 Progress: \"Your shifts\" is a 2-column grid of ring tiles (full labels, delta pill, selected tile outlined); the chart is one block per chapter (done solid, now ringed, forecast hatched to a dashed goal line), every block opens a portalled, focus-trapped bottom sheet at phone width or a popover from `lg:` with the chapter's day, score and change, check-in face, session and AKPs (sleep only), minutes, and for forecast the likely range and what to do (`chapterDetails` in `src/lib/progressV9.ts`). `public/versions/v9/progress.webp` re-captured.\n\n**Before that (J338 / U249, 9 Dec, staging only, admin):**")
s = s.replace('**Latest (J338 / U249, 9 Dec, staging only, admin):**', latest, 1)
s = s.replace('**Numbering as of 9 Dec 2026:** last U = **U249**, last J = **J338** (', '**Numbering as of 10 Dec 2026:** last U = **U250**, last J = **J339** (U250/J339: v9 dialog bullets beside each screenshot, shift tiles, chapter block chart with detail sheet; ', 1)
open(p, 'w').write(s)

p = D + 'AI-KNOWLEDGE.md'; s = open(p).read()
s = s.replace('**Covers up to J338** · updated 9 Dec 2026', '**Covers up to J339** · updated 10 Dec 2026')
k = ("- v9 dialog, shifts and chapter chart (U250, J339, staging, v9 only): a `VersionPreview` may carry `changes` (2–4 short bullets); when every slide of a version has them (`hasPerScreenChanges`, v9 only today) the dialog shows each screenshot (140px) with its bullets beside it and drops the grouped list; give a future version's previews `changes` to get the same. "
     "v9 Progress: shift tiles (ring + full two-line label + delta pill) and one block per chapter; every block opens `ChapterDetail` (bottom sheet below `lg:`, popover from `lg:`, both portalled, z 1100, focus trapped). Per-chapter data is `chapterDetails` in `src/lib/progressV9.ts`: past from check-ins (day, face; earlier chapters may have no check-in), forecast at one chapter a day with the BAND range; AKPs per chapter exist only for sleep. The palm-tree button bottom-left in dev screenshots is the TanStack devtools, not the app.\n")
s = s.replace('- Product goals (U249, J338,', k + '- Product goals (U249, J338,', 1)
open(p, 'w').write(s)

p = D + 'CHANGE-LOG.md'; s = open(p).read()
entry = ("### 2026-12-10 — v9: changes beside each preview, shift tiles, chapter block chart (U250, J339)\n\n"
         "Design v9 only (explicit mobile change; v1–v8 unchanged). The v8 → v9 \"What changes\" dialog shows each screen's own 2–4 bullets next to a smaller screenshot instead of a caption and a grouped list below. v9 Progress: \"Your shifts\" is a 2-column grid of tiles with a progress ring, the full label and a weekly delta pill; the line chart is replaced by one rounded block per chapter (done solid, now highlighted, forecast hatched up to the goal line), each opening a bottom sheet on a phone or a popover on desktop with that chapter's day, score and change, check-in, what was played, minutes, and for forecast chapters the likely range and what to do. Example labelling kept.\n\n"
         "Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.\n\n")
s = s.replace('### 2026-12-09 — Product goals: North Star', entry + '### 2026-12-09 — Product goals: North Star', 1)
open(p, 'w').write(s)
