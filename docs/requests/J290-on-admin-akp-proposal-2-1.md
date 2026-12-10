# J290 · On /admin/akp-proposal-2-1

| | |
| --- | --- |
| **Date** | 2026-12-04 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J290 in `docs/WORK-JOURNAL.md` |
| **Update** | U207 (`60dd8bc`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner on /admin/akp-proposal-2-1: too text-heavy, use colour and icons, and let the section titles answer the business owner's five questions on 2.0 (Business 18 from Figma Make, what's inside Script, inside music/image, the dynamic prompt, how a script or video is built).

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

AKP proposal 2.1 visual pass (J290, the product owner: "use colour so it isn't dizzying, too text-heavy, use icons"; "use the titles to answer the business owner's 5 questions"). No Q&A cards: the section titles are the answers, numbers read from the data: "26 → 39 dimensions: Wellness one level deeper, Business 5 → 18" · "Business now has 18 dimensions: drafted from your ReadMe, Brand workbook and funnel" · "Wellness, opened up: Script holds 1,147 AKPs in 4 layers" · "Inside Music, Image, Video and Voice: 533 AKPs, layer by layer" · "How the dynamic prompt is built: 9 slots, refilled per person and chapter" · "How a script and a video are built: sleep chapter 7, start to finish" · "10 defaults we follow unless you say otherwise". Each section a tinted band with a left accent and a Lucide icon; one colour per concept (2.0 function colours, one per universal layer, diff pills deeper green / changed orange / draft amber / unchanged grey / empty dashed, one per script phase); icons per function, media type and build step; a 5-tile jump row under the header; Business as 3 stat tiles + cards with source chips; Wellness split into Script (open) + Goals/Person context, and the four media as cards with a layer-mix bar; prompt slots as cards coloured by source (person / plan), filled prompt behind More; build steps with icons, chapter detail behind a disclosure; example script with phase bands, hourglass pauses, microphone cues, AKP chips without ids. Before → after unchanged in structure (like-for-like). Checked at 402px and 1280px in dark and light, no horizontal scroll. Element version v2.5. Revert: `git revert 60dd8bc`.

Journal record:

Done as U207 (staging; not pushed, Vercel deploy limit): titles are the answers, one colour per concept, icons per section/function/media/step, long text behind More. Interpretation: Q&A cards stay removed (J284); Goals and Person context sit with Script so the media title's count covers only the four media.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`. Not `web_prod` yet (on request).

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `60dd8bc` 2026-12-04 code / content commit recorded in the update log (U207)
- `50341b2` 2026-12-04 Merge proposal 2.1 visual pass (U207/J290) into web_app
- `ebbbc81` 2026-12-04 Logs U207 / J290: proposal 2.1 visual pass

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-04 — AKP proposal 2.1: titles answer his five questions, colour and icons (U207, J290)"
- `docs/update-log/patches/U207-60dd8bc.patch`
