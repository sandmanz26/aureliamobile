## 2 · Standing rules from the product owner, with their intent

Nothing here is optional. Each rule says what it is and why the product owner
wants it.

1. **Answer the product owner in Indonesian**, short, with the decisions that are
   still theirs at the end. *Intent:* the product owner reads fast and decides in
   chat. Deliverables for others (pages, PDFs, documents, commit messages) are in
   English.
2. **Production moves only on request.** `web_prod` moves only when the product
   owner writes an explicit "naikan ke prod" in this request. A screenshot taken
   from production is not a request. Never push `web_prod` on judgement; never
   commit on it; if `--ff-only` fails, stop and say so. *Intent:* production is
   what real people see; the owner controls when. New app work lands behind a
   `RELEASES` flag, off for production; shipping is setting the flag to `true`.
3. **The mobile layout below `lg:` (the 402px frame) is frozen** unless the user
   explicitly asks for a mobile change. Desktop work goes in `lg:` utilities only
   and every desktop change is checked at 402px. *Intent:* the mobile web layout
   was tuned over many rounds and is the reference for the Flutter app.
4. **Pages are production-level.** No internal memos, notes to us, draft
   messages, copy-to-WhatsApp blocks, ids (U / J / O / A numbers) or file paths on
   a page the business owner reads. Messages for him go in chat. *Intent:* he
   reads the admin on his phone and judges it as a product, not a work log.
5. **Like-for-like comparisons, no false precision, depth over surface.** Numbers
   must match their labels and be read from the data, never typed in; no
   fractional people; simulated buyer findings (for example "language") are
   commercial signals, not insights, so lead with therapeutic and causal drivers
   (A90). *Intent:* he wants depth (therapeutic, causal) and distrusts decoration.
6. **Think as head of product, design, wellness, marketing, analysis and AI
   engineering.** Every element earns its place; reconsider each one rather than
   just placing it. *Intent:* the product owner delegates the judgement.
7. **Save every business-owner chat to `docs/briefs/`** (dated) and add its
   A-rows to `docs/briefs/EUGENE-CONTEXT.md` §0 and its timeline row to §3. New
   questions for him go only in `docs/OPEN-QUESTIONS.md`. *Intent:* nothing he
   says is lost, and the admin's "Your asks" page is parsed from §0.
8. **Update `src/admin/data/brainReadiness.ts` whenever the AI brain changes**:
   judgements, weights, and append to `READINESS_HISTORY` (the test fails until
   the last entry matches the computed scores). *Intent:* the Dashboard's
   readiness numbers must never lag the model.
9. **Every request gets the full record:** its own file `docs/requests/J###-<slug>.md`
   (J348, see rule 19), a J-entry (`WORK-JOURNAL.md`, copied to
   HANDOFF §17.1); every code or docs change also a U-entry (`UPDATE-LOG.md`, copied
   to §17.2) plus a patch in `docs/update-log/patches/U###-<sha>.patch`; a
   `CHANGE-LOG.md` entry with a true "Reached:" line; HANDOFF §4 rewritten with its
   "State as of" line moved; `AI-KNOWLEDGE.md` updated with "Covers up to" moved.
   *Intent:* any agent can reconstruct what happened and revert one update.
   `src/guides/records.test.ts` fails `npm run check` when one is missing.
10. **Every update names its goal, baseline and "done when" (A55).** Each feature
    or change names the goal it moves from the product goals tree, its baseline,
    the expected range and a "done when"; when met, write the next iteration;
    when not, write what changes. *Intent:* nothing ships "because it is nice".
11. **Targets live only in `src/admin/data/productGoals.ts`.** A new metric
    target is never typed into a page or a second module: the Business funnel,
    roadmap, AI brain, What's next, Feature review and Predictions read it from
    there, and a test fails if one drifts or a literal target appears.
    `productGoals.ts` must stay import-free except the cost model (a cycle
    otherwise); live values go in `productGoalsLive.ts`.
12. **New design versions ship previews.** Each version's `versions.ts` entry has
    `previews` (key, screen, before, after, caption; for per-screen bullets
    `changes`) plus its own 402px captures in `public/versions/vN/<key>.webp`
    listed in `CAPTURED` (WebP of about 150 KB or less, enforced), so the "What
    changes" dialog shows before / after screenshots. *Intent:* switching
    versions must not be confusing.
13. **New files in `src/components/` need a catalogue entry** in
    `src/designsystem/catalogue.ts` in the same commit (`catalogue.test.ts` fails
    otherwise; it did for CollectibleCardV8 after U228). A new shared component
    should also get a story on `storybook` soon after.
14. **The commit trailer.** End every commit message with the attribution lines
    the session gives (a `Co-Authored-By:` line and a `Claude-Session:` line).
    Never name an AI model in commits or documents.
15. **Remind the product owner later about the Figma patterns.** The lead's Figma
    design patterns for the v8 swipe cards are deferred (J311); raise it again
    when v8 or v9 cards are worked on.
16. **If something already done is asked for again, defer to what exists** and
    say so; do not redo it (J267). Check `HANDOFF.md` §17 and the admin first.
17. **The product owner prefers background agents**, and a cheaper model for
    documentation-only tasks. Run long builds as background agents on their own
    worktrees and reserve the strongest model for design, models and code.
19. **Every request or change has its own `.md` file (owner, 10 Dec 2026, J348).**
    `docs/requests/J###-<short-slug>.md`, one per journal entry, with the U### in
    its header when code changed, in the fixed template of `docs/requests/README.md`
    (original request, interpretation and assumptions, what was done, files and
    pages, staging location in words, goal / baseline / done when, results and
    numbers, verification, commits, open questions, related research, reports and
    patches). Created in the same push as the J-entry, listed in
    `docs/requests/INDEX.md` newest first. J001 to J299 are generated stubs; J300
    on are detailed. `records.test.ts` fails when a journal id from J300 on has no
    file or is missing from the index. *Intent:* other people and agents can read
    exactly what was asked and done without the chat.
18. Also standing: write "the business owner" and "the product owner", never a
    personal name; no Prettier; never print the site-lock password; hidden prep
    work (`/simulator`, `/admin/next`) stays hidden and is linked from nowhere;
    the business owner decides in chat, so approval boxes stay hidden
    (`RELEASES.approvalSections` is false); check the admin in dark mode
    (`npm run qa:contrast` must report 0); the AKP "readiness" is readiness for
    the backend to consume the data, never human validation (he will not do
    reviews); every figure is labelled simulated, assumed, computed or measured.
