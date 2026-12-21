> **Status:** §4 rewritten 4 Dec 2026 (J292) and rewritten again with every
> request. `web_app` = `admin_cms` is staging; `web_prod` is production and may
> lag. **§17 is the complete ledger of every request (J) and every code change
> (U)**, kept current in the same push as the work. If the branch heads have
> moved, trust `git log` and the logs (§9) over any prose.

### Start here for a new agent (the first 10 minutes)

1. **Get the real branch.** A fresh container can open on a near-empty scaffold
   branch: `git fetch origin && git checkout -B web_app origin/web_app && npm install`.
2. **Read, in this order:** `CLAUDE.md` → `docs/AI-KNOWLEDGE.md` (short, the
   standing rules, people, words, numbers, traps) → this file's §4 (state now)
   → `docs/WORK-JOURNAL.md` Open items → `docs/OPEN-QUESTIONS.md` (what we ask
   the business owner) → `docs/briefs/EUGENE-CONTEXT.md` §0 (every ask of the
   business owner, with status). Then the section your task touches.
3. **Verify state, do not trust prose:**
   - `git log --oneline -1 origin/web_app origin/admin_cms origin/web_prod` (web_app and admin_cms must be equal);
   - what is actually deployed: `gh api repos/sandmanz26/aureliamobile/commits/$(git rev-parse origin/web_prod)/statuses --jq '.[] | "\(.context) \(.state) \(.description) \(.created_at)"'` (newest first; project `aureliaprod` = production, `aureliamobile` = staging; "Deployment rate limited" means the site still serves an older build);
   - which features are on where: `src/versions/releases.ts` (table in §4).
4. **Next ids:** the highest `| J### |` in WORK-JOURNAL.md and `| U### |` in UPDATE-LOG.md, plus one. Check both before writing; parallel agents take ids too.
5. **Checks under the memory limit:** `npm run check` can be killed for memory. Run `npm run typecheck`, `npm run lint`, then `npx vitest run --maxWorkers=2` (or a subset first: `npx vitest run --maxWorkers=2 src/guides src/admin/data/aiBrain.test.ts src/admin/data/ownerAsks.test.ts`). `src/guides/records.test.ts` fails if §4's "State as of" line, §17 or AI-KNOWLEDGE's "Covers up to" is behind.
6. **Avoid the shared-ref trap.** Several agents (and worktrees) share the `web_app` ref, and a commit from an index based on an older HEAD silently reverts others' work. Work in your own worktree on your own branch (`git worktree add ../wt-uNNN -b uNNN origin/web_app`), then `git fetch && git merge origin/web_app` before pushing, resolve log conflicts by keeping both rows, and check `git show --stat HEAD` before logging.
7. **Log every request in the same commit:** J row (WORK-JOURNAL) + its copy in §17.1, §4 rewritten with its "State as of" line, AI-KNOWLEDGE updated and "Covers up to" moved; code also gets a U entry, a patch in `docs/update-log/patches/`, a CHANGE-LOG entry and a §17.2 row. Write "the business owner", never a personal name.
8. **Push once per request, batched:** `git push origin web_app web_app:admin_cms`. Vercel rate-limits deploys (J287). **Never push `web_prod`** unless the product owner explicitly asks in this request; then `git push origin web_app:web_prod` (fast-forward only) and check the statuses above.
9. **Never print or write the site-lock password.** It lives only in `src/demo/siteLock.ts`.
10. **Answer the product owner in Indonesian**, short, with the decisions still theirs at the end.
