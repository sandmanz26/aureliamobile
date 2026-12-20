# J426 · Design v15: the ask as a floating button, Social Impact in Progress, and a calmer Create top

| | |
| --- | --- |
| **Date** | 2026-12-19 |
| **Requested by** | The product owner (item 1 and the "looks odd" in item 3); the business owner, relayed by the product owner (item 2, and "stateflips is an internal name" in item 3) |
| **Kind** | Code (consumer, design v15 only, staging) |
| **Journal** | J426 in `docs/WORK-JOURNAL.md` |
| **Update** | U319 (`1d4666d`) in `docs/UPDATE-LOG.md` |

## Original request

Three items, worked in the background, for design v15 only:

1. The product owner (Indonesian, paraphrased): "I want the concept to be a floating button; when clicked, then the
   text input box appears." The v14/v15 ask bar docked above the tab bar on Create, Discover, Progress and Me should
   become a floating button that opens into the field.
2. The business owner, on a screenshot of a session's About page (Chapters / Social Impact / Journal tabs; Earnings
   2,521, Times played 124k, Recreated 9.8k, a Community feed): "I sense social impact should be moved to Progress
   somehow with smart UX because it's social progress (how much I have helped others) vs current progress (how much I
   have helped myself). Make a task." Not done before this request.
3. On a screenshot of the v15 Create top (a "START HERE · Start your first StateFlip · Two questions, then tonight's
   first chapter · Start →" card above the Aurelia mark, the demo name in the hero line, the headline and the
   composer): the business owner, "Top section.. stateflips is an internal name"; the product owner, "this looks a
   bit odd, re-examine it."

## Interpretation and assumptions

- v15 only (`useV15()`, `RELEASES.uiV15`, CSS under `:root[data-ui-version='15']`). v1 to v14 and production unchanged.
- "The same input pill" means the v14 bar's words per menu and its mic. Send carries the typed text.
- "Me" keeps the button because the product owner listed all four menus now. The business owner's earlier ask to
  remove the ask on Me (A130, O75) is still open; the button there is one line to remove when O75 is decided.
- The "Prototype" pill over the About title in screenshot 1 was the v14 journey prototype's top tag ("Prototype ·
  simulated responses, no backend"), started from "Try the journey" on Me, which v15 still offered. It is ours and
  below `lg`, so v15 no longer offers or mounts the prototype (v15 has its own start, `/start`).
- The Others figures are the same mock the About page shows, summed; labelled Example.

## What was done

**1. The ask as a floating button (`src/v15/AskFabV15.tsx`, `src/v15/askFab.ts`).** A 56px gold-gradient circle with
Lucide's sparkle (the business owner's A120 asked for one sparkle trigger for the chat), bottom-right above the tab bar
(80px plus the safe area), through a portal (the routed page's transform would pin a `fixed` element to the page box).
A tap opens the v14 pill out of the button towards the left (scaleX from the right, 380ms; reduced motion: no
transform), with that menu's placeholder, focused, and the mic; with text typed the mic becomes Send. Send or Enter
opens `/chat?state=sent&from=<menu>&ask=<text>`: **the text is sent as the first message**, because the person already
pressed Send once; landing with the words still in the chat field (`state=empty&ask=`, the hero's behaviour) would ask
them to press it twice. Nothing typed opens the clean chat with `from=<menu>`, as the bar did. The button turns into an
X; the X, a tap outside or Escape closes it and focus returns to the button; Tab cycles inside while open. Every v14
rule is kept: hidden while another field has focus or the keyboard is up (its own field does not hide it), while any
dialog / `aria-modal` / the feeling bar / `[data-ask-dock-hide]` is on screen (an open field closes), on Create until
the hero composer has scrolled away, and on Data sources opened from the chat. It rises above the floating player
(164px) and, measured live, above the review-annotations pen when that flag is on and they meet (it stacks 12px above).
With the keyboard up, the open field rides on it (visual viewport). `aria-label`, `aria-expanded`, `aria-controls`,
44px+ targets, 16px input text (no iOS zoom). A 72px spacer (88 on desktop) keeps the last row of a page clear of it.
Desktop: the same button, bottom-right of the content column (24px; 112px over the floating player), the field up to
480px. Click insights: `data-ask-fab` and `data-ask-dock` on it, `shell.askfab`, events `feat.use f=ask.fab`,
`ask.fab.send`, `ask.voice`.

**2. Social Impact in Progress: You and Others (`src/v15/impact.ts`, `src/v15/ImpactV15.tsx`).** The Progress home now
reads in two parts on one scroll, headed **You** ("How you've helped yourself": the plan, milestones, the story and
the rows) and **Others** ("How your sessions helped other people"). Others is a compact card: one sentence ("Your
sessions were played 164k times."), three figures (times played, recreated, coins earned, from the sessions you made
and published, summed so they agree with each About page), two community lines and "See your impact" → its own view
(`/wellness`, tab Others, "Your impact on others"): the sentence, the figures, every community line, and each shared
session (opens that session's About → Social Impact). Nothing published, or `?demo=new`: the Figma empty state "See
Your Social Impact" with Share a session (→ Sessions). Community lines name what one person did ("Dolores slept better
after Dolphins frequency"), never a rank (the v5 decision; tested).

*Why not a You / Others switch at the top:* v14's Progress was chosen from five concepts precisely for having no tabs
(one answer, rows behind it; A103, A106, A111). A switch would hide the person's own progress behind a control, put
two equal peers where one matters more (how I am doing comes first), and for most new people open onto an empty
half. Two headed parts keep the hierarchy, still name the two kinds of progress as the business owner framed them,
and the full Others view is one tap away.

*The About page's Social Impact tab stays* as that one session's view (the per-session question, "how is this one
doing"), and in v15 gains a line on your own sessions: "This session only. All your sessions together are in
Progress." → Progress → Others.

**3. Create top and the internal name.** "StateFlip" no longer appears in v15 consumer copy: **"plan"** everywhere
(Start your first plan, Your first plan, Your plan, How does a plan work?), the app's word already ("This plan starts
with...", "a plan for every brief"); the fifth milestone "Flipped" is now **"Arrived"** ("This is the change you came
for."). Admin pages keep the internal term. Create before a plan has begun: **no card above the hero**; the mark, the
headline and the composer are the one first thing, and under the composer one quieter pill, "New here? Start with
two questions →" (`/start`). *Why not the start card as the hero:* the composer is Create's identity in every version
and the path for people who arrive knowing what they want; the start is for people without words yet, the same job the
feelings row does, so it belongs beside them, not above the brand. Someone new is no longer greeted with the demo
account's name (the hero line and "your evening suggestions" drop it until a plan has begun). Once a plan has begun,
the coach card (Play tonight) and the next milestone stay above the hero as before. **Progress** no longer repeats the
Create card: before a plan it shows a preview, "Your path shows here", the five milestones still to come, and Start
your first plan. The prototype pill: gone in v15 (above).

Also: the v15 "What changes" dialog (two new previews, Ask button and Progress · Others, Create redone; kick-plan and
progress-path re-captured with the new words) and Admin → Changelog → v15 updated.

## Files and pages touched

New: `src/v15/AskFabV15.tsx`, `src/v15/askFab.ts`, `src/v15/askFab.test.ts`, `src/v15/impact.ts`,
`src/v15/impact.test.ts`, `src/v15/ImpactV15.tsx`, `public/versions/v15/{ask-fab,create-start,progress-others}.webp`.
Changed: `src/layouts/AppLayout.tsx`, `src/styles/motion.css`, `src/v14/ProgressHomeV14.tsx`,
`src/v13/ProgressV13.tsx`, `src/pages/WellnessPage.tsx`, `src/pages/ProgressPage.tsx`, `src/pages/HomePage.tsx`,
`src/v15/JourneyV15.tsx`, `coach.ts`, `CoachOpenerV15.tsx`, `milestones.ts`, `events.ts`, `KickstartV15.tsx`,
`MilestonePathV15.tsx`, `JourneyFunnelsV15.tsx`, `v15.test.ts`, `src/v14/proto/ProtoEntryV14.tsx`,
`ProtoMountV14.tsx`, `src/versions/versions.ts`, `src/admin/pages/V15BeforeAfterPage.tsx`,
`public/versions/v15/{kick-plan,progress-path}.webp`. No admin simulation file.

## Staging location

StagingBar → v15 → sign in → Create (scroll past the hero), Discover, Progress, Me: the sparkle button. Progress →
Others (scroll), See your impact; `/wellness?demo=new` for the empty state. Create top first-run vs `?journey=tonight`.
Staging only; production untouched.

## Goal, baseline and "done when"

Done when: the four menus show the button and it opens, sends, closes and steps aside as the bar did; Progress tells
You and Others with an empty state; no "StateFlip" in v15 consumer copy; Create's first-run top has one primary
action; v14 and below unchanged. Met (verification below). Not measured with people.

## Results and numbers

Others, mock and labelled Example: 4 published sessions of the demo account, 164k plays, 12.9k recreated, 10.1k coins
(4 × the About page's 2,521).

## Verification

- `npm run typecheck`, `npm run lint`: pass. `npx vitest run --maxWorkers=2`: 214 files, 1,486 passed, 1 skipped, 1 failed under load (`iteration3.test.ts`, a simulation test this change does not touch; 13 of 13 pass when run alone). `npm run build`:
  pass. New tests: `askFab.test.ts` (5), `impact.test.ts` (4).
- Playwright on the dev server (throwaway site password), v15 at 402, 375 and 1280: the button on all four menus
  (hidden on Create until the hero scrolls away), opens focused with the right placeholder, Escape closes and returns
  focus, a tap outside closes, Tab cycles inside; typed "Why was Tuesday harder?" on Progress → Enter →
  `/chat?state=sent&from=progress&ask=…`, the message in the thread; another field focused hides it; a dialog hides
  and closes it; Data sources from the chat has none; annotations flag on: pen at 742–782, button lifted to 674–730;
  floating player attribute: the button rises (654). Progress: You / Others, See your impact → "Your impact on
  others", a session row → its About social tab → the new line → back to Others; `?demo=new` → empty state → Share a
  session → `/sessions`. Create first-run: no card, the start pill, no demo name; `?journey=tonight`: coach card, no
  pill.
- v14 at 402, 375 and 1280 before vs after (Create, scrolled Create, Discover, Progress, Me, About social): SSIM 1.0 on
  the static screens; the small differences on Create are the typewriter placeholder, and Discover's were a loading
  skeleton in one capture.

## Open questions

- O75 (A130): the business owner asked to remove the ask on Me; v15 now has the button there because the product owner
  listed Me. One decision for both.
- The floating player offset is the v14 bar's figure; checked with the attribute, not with a real player card.
- Storybook follow-up: `AskFabV15` and `ImpactV15` (`ImpactCardV15`, `ImpactDetailV15`, `SocialEmptyV15`) need stories
  on the `storybook` branch.

## Related documents

`J385-v14-one-ask-bar-every-menu.md` (the bar this replaces in v15); `J388` (design v15); `J401` (v15 player);
`docs/briefs/2026-12-16-coach-loop-song-ux-universal-chat.md` (A120); `docs/briefs/EUGENE-CONTEXT.md` A167, A168.
