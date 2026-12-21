# PLAYGROUND BRANCH — read this first (overrides everything below)

You are on **`eugene-playground`**: the business owner's own sandbox for trying UI
changes with Claude, like a normal user asking for a change ("make this chip gold",
"move Data sources under Me", "simpler Progress"). Changes here are real code and
show up on this branch's Vercel preview after each push.

**Rules for this branch**
- Commit and push **only** to `eugene-playground` (`git push -u origin eugene-playground`).
  Never push `web_app`, `admin_cms` or `web_prod`; never merge into them. The product
  owner decides what is carried over to staging.
- Do what is asked directly; don't ask for confirmation on visual changes. Keep it simple.
- Work in the newest design versions (v14/v15, `?` picker in the staging bar). It is fine
  to change any version here, including the mobile layout below `lg:` — the freeze rule
  does not apply on this branch.
- Stay on brand: white / warm off-white, espresso text, gold gradient
  #FFE682 → #F2B705 → #FF881B, Mulish. Use the existing tokens and components.
- Before each push run `npm run typecheck` and `npm run build`; if it fails, fix it.
- The record-keeping below (WORK-JOURNAL, UPDATE-LOG, HANDOFF, patches, CHANGE-LOG) is
  **not required** here. Instead append one line per change to `docs/PLAYGROUND-LOG.md`
  (date, what was asked, what changed, commit).
- After pushing, tell the person which screen to open and what changed, in plain words.
- No secrets, no site-lock password in replies or files.

---

