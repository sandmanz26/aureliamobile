# Google Analytics against our admin (A14)

The business owner's ask (chat of 24 Nov 2026, 18.17; combined task list **H**; EUGENE-CONTEXT §0 row A14):
*"Google Analytics against our admin. Research which of GA's most prominent features the admin is missing."*
The foundation audit (`docs/briefs/2026-11-28-foundation-audit.md`, P2-6) and product opportunities 1.10
narrowed it to: **a GA4 event ↔ metric ↔ admin page map**, because the funnel metrics need a real event source
the day users arrive, and click insights only records taps. Written 4 Dec 2026.

## 1. What we have today

- **No Google Analytics.** No `gtag`, no GA script, no measurement ID anywhere in `src/`, `index.html` or
  `vercel.json`. The CSP in `vercel.json` (`script-src 'self'`, `connect-src 'self' https://images.unsplash.com`)
  would block GA if someone added the tag.
- **Our own click insights** (`src/demo/insights/`, `/api/clicks`, reviewed at `/__demo/insights`, `?heatmap`
  on any URL): `view` and `click` events with the element (kind, section, selector), position on it, state,
  timing, rage/dead taps and what happened in the next 700ms. Labels and positions only, **never field values**.
  Stored in our Upstash KV, scoped per deployment, on by default (`clickInsights` flag).
- **The admin funnels** (Business funnel, Therapeutic funnel, Reports) read **simulated** cohorts and the
  feedback group's sample data. `businessFunnel.ts` already marks the gaps: "needs session-end events; click
  insights records taps, not listening".

## 2. What GA4 measures that we do not

| GA4 feature | Do we have it? | Worth it for Aurelia? |
| --- | --- | --- |
| Acquisition: source / medium / campaign (UTM), referrer, channel grouping | No | **Yes**: which creator, ad or post brings people to a landing page is the retreat's whole question. |
| Google Ads, Search Console, YouTube linking; conversion import to ads | No | Yes, once there is paid traffic. |
| Audience: country, language, device, browser, new vs returning | Partly (device width only) | Useful for landing pages. |
| Real-time report | No | Nice to have. |
| Explorations: funnel, path, segment overlap, cohort retention | No (our funnels are simulated) | Retention cohorts yes; better built on our own events. |
| Predictive audiences (churn, purchase probability) | No | Needs volume we will not have for months. |
| BigQuery export of raw events | No | Good escape hatch later. |
| Consent mode, data retention controls | No | Required if we use GA in the EU/UK. |

## 3. What our admin and insights do that GA4 does not

- **Element-level taps with intent signals**: rage and dead taps, what the tap did in 700ms, heatmaps per screen.
  GA4's enhanced measurement does not record taps on arbitrary elements.
- **Design-version scoping** (staging v1–v7): every event carries the UI version.
- **Therapeutic metrics**: check-in before/after, chapter completion, StateFlip progress. These are ours by
  definition; GA has no concept of them and **should not**: health-adjacent data must not go to Google.
- **Per-deployment separation** (staging vs production) without filters.
- **No third party, no cookie**: nothing leaves our infrastructure.

## 4. Event map: GA4 ↔ our metrics ↔ admin page

GA4 recommended event names are used where one exists (`page_view`, `sign_up`, `login`, `begin_checkout`,
`purchase`, `generate_lead`); the rest are custom. **Therapeutic rows stay in our own events only.**

| Funnel | Our metric (admin) | Event | Where it should be counted | Admin page |
| --- | --- | --- | --- | --- |
| Business | Landing visit by source | `page_view` + UTM | **GA4** | Business funnel → Retreat |
| Business | Retreat sign-up / lead | `generate_lead` | **GA4** (+ ours) | Business funnel → Retreat |
| Business | Hears a session on the first visit (activation) | `session_start_play` (custom) | Ours | Business funnel |
| Business | Signs up | `sign_up` | Both (GA4 for attribution) | Business funnel |
| Business | Finishes their own first session (completion) | `session_complete` (custom) | Ours | Business funnel |
| Business | Hits the free limit in week one | `free_limit_reached` (custom) | Ours | Business funnel |
| Business | Chooses Plus at the limit | `begin_checkout`, `purchase` | Both (GA4 for ad conversion value) | Business funnel, Cost report |
| Business | Back after a week / a month (D7, D30) | derived from our events | Ours | Business funnel |
| Business | "Very disappointed" (Sean Ellis) | survey answer | Ours | Business funnel |
| Therapeutic | Has the problem → starts a StateFlip | `stateflip_start` | **Ours only** | Therapeutic funnel |
| Therapeutic | Chapter 1 … Z done | `chapter_complete` | **Ours only** | Therapeutic funnel, Chapters |
| Therapeutic | Feels better after a session | `checkin` (before/after score) | **Ours only** | Therapeutic funnel, Healing map |
| Therapeutic | The flip / stays good | `stateflip_reached`, follow-up check-ins | **Ours only** | Therapeutic funnel, StateFlips |

## 5. Privacy and consent

- **GA sends data to Google** (IP-derived location, device, cookie/client ID). In the EU/UK this needs **opt-in
  consent before the tag loads** (GDPR + ePrivacy/PECR); Google's Consent Mode v2 is required for ads features
  in the EEA. So GA on our pages means **a consent banner**, which we do not have.
- **Health-adjacent data must never go to GA**: no feeling words, check-in scores, StateFlip names or anything
  typed. Google's own terms forbid sending health information and PII. Our insights already store no field
  values; keep GA to page views and marketing conversions.
- **CSP must change**: `script-src` and `connect-src` would need `https://www.googletagmanager.com`,
  `https://*.google-analytics.com` and `https://*.analytics.google.com`. The CSP lives in `vercel.json`, which is
  static and shared by staging and production, so it cannot widen "only when GA is enabled" without splitting
  the config. This is why no loader was added (see §7).
- Privacy policy and cookie notice must name Google as a processor.

## 6. Recommended setup

1. **GA4 for acquisition only**: the landing pages (`/landing1`–`/landing4`, the retreat page) and the public
   front door, with UTM-tagged links per creator. Events: `page_view`, `generate_lead`, `sign_up`, later
   `purchase`. Consent banner first; Consent Mode v2 "denied" by default.
2. **Our own events for everything inside the app**: extend click insights with the custom events in §4
   (`session_start_play`, `session_complete`, `free_limit_reached`, `stateflip_start`, `chapter_complete`,
   `checkin`), stored server-side once the backend exists. The admin funnels switch from simulated to measured
   by reading these.
3. **Join the two by a first-party id** passed on sign-up (`utm_source` kept with the account), not by sending
   in-app data to Google.
4. Alternative if consent is a blocker: a cookieless EU-hosted tool (Plausible, Fathom) for landing traffic; no
   banner needed in most readings, fewer features.

## 7. What was built, and why not more

No GA loader was added. It is not clearly safe today: the CSP is static and shared between staging and
production, there is no consent banner, and no property ID exists. A loader that "does nothing without
`VITE_GA_MEASUREMENT_ID`" would still need a wider CSP for everyone to work when it is set. The Competitors
report page links here instead.

## 8. Decisions for the business owner

1. **Do we want GA4 at all**, or a cookieless tool (Plausible/Fathom) for the landing pages?
2. **The GA4 property and measurement ID** (who owns the Google account).
3. **Consent**: add a consent banner (and which markets: EU/UK yes?), and update the privacy policy.
4. **Which pages**: landing pages only (recommended), or also the app's public front door.
5. **Which conversions** count for ads: lead, sign-up, purchase.

## Sources

- GA4 recommended events: https://support.google.com/analytics/answer/9267735
- GA4 enhanced measurement: https://support.google.com/analytics/answer/9216061
- Google Consent Mode v2: https://developers.google.com/tag-platform/security/guides/consent
- GA4 CSP guidance: https://developers.google.com/tag-platform/security/guides/csp
- Google Analytics policy against PII: https://support.google.com/analytics/answer/6366371
- ICO, cookies and similar technologies (UK PECR): https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guide-to-pecr/cookies-and-similar-technologies/
- Our code: `src/demo/insights/`, `api/clicks.ts`, `src/admin/data/businessFunnel.ts`, `vercel.json`.
