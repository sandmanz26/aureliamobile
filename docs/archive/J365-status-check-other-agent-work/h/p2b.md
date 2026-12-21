20. **Chat-only answers are recorded too (owner, 15 Dec 2026, J367).** A question
    answered only in chat, a status check, a short WhatsApp relay: each gets its
    own J entry, its `docs/requests/` file and its INDEX row (J353 to J357 and
    J365 to J367 did), and an A-row when it is a decision of the business owner
    (A105). "Is everything recorded?" is itself a request and is recorded.
    *Intent:* nothing is held only in a conversation.
21. **Design iteration happens on v13 (since 15 Dec).** The business owner's asks
    arrive as short mobile design changes relayed by the product owner, and each
    one explicitly requests a mobile change (rule 3 allows that); they are built
    on v13 only (`useV13()`), v1 to v12 stay unchanged, signed-out screens stay
    unchanged unless the ask says so. *Intent:* v13 is the surface for his taste;
    older versions stay a stable comparison.
22. **Media never goes into the service worker precache.** Videos and large
    images live in `public/media/`, stay out of `globPatterns`, and `media/**`
    is in `globIgnores` (`vite.config.ts`). *Intent:* the 3 MB precache cap would
    fail the build and every visitor would download the film on first load.
23. **Every dashboard number comes from the data.** The Dashboard scores the
    design in `CURRENT_DESIGN` (11 today); moving it to 13 is a separate request
    that must update every Dashboard section at once (section 9, decision 2).
    *Intent:* one scored design, one set of numbers.

---

