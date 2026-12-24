# J499 · Coach chat artifact: Send looked dead

| | |
| --- | --- |
| **Date** | 2026-12-24 |
| **Requested by** | The product owner |
| **Kind** | Code (prototype) |
| **Journal** | J499 in `docs/WORK-JOURNAL.md` |
| **Update** | U381 (`1c25d81`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "Why can I not click Send? Please do it in the background." With a screenshot: “hi” in the box and a grey line that the AI is not available in this view.

## Interpretation and assumptions

Send worked; the page had no AI and showed it badly.

## What was done

**Send in the coach chat artifact looked dead.** The view had no AI, and the page said so only in a grey line that wrongly blamed a permission. It now reaches for the AI at every Send, says the real reason in the chat, keeps the text, and can offer one brain-chosen practice without AI. The 1.5-second cut-off from J491 is gone. The artifact is public now (it was private at J496); the agent did not change that. Not confirmed in the owner’s own view.

## Files and pages

`docs/prototypes/coach-chat-artifact/` (`coach-v6.mjs`, its test, `index.html`, `README.md`).

## Where to see it on staging

Not on staging. https://claude.ai/artifact/DQBRtcSD3EjSDqk3ohn4UE

## Goal, baseline, done when

- **Goal:** Send answers, or says why it cannot.
- **Baseline:** text back in the box, a grey line with the wrong advice.
- **Done when:** the owner sends a message and gets a reply.

## Results

The fix is live. The owner has not tried it yet.

## Verification

30 unit tests; driven at 402px with a stand-in AI: missing, late, refused, failing, and crisis lines without AI. Not checked: the owner’s view, real AI on the live page.

## Commits

`1c25d81`

## Open questions

- Should the page stay public?
- Does Send work in the owner’s own view?

## Related documents

`docs/requests/J491-coach-chat-artifact-v6.md`
