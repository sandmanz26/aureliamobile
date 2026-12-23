# Aurelia — for a backend engineer

> **Superseded as the endpoint specification by [`api/API-CONTRACT.md`](api/API-CONTRACT.md)** and [`api/openapi.yaml`](api/openapi.yaml) (Nov 2026, against production). This file is still the best explanation of *why* the domain shapes are the way they are.

> **Mini backend (J470, prepared, not deployed):** [`mini-backend/`](../mini-backend/README.md) is the thin backend for the one-person 30-chapter test and the pilot, built on these contracts (OpenAPI subset, Postgres schema, tested coach-turn skeleton, decisions, safety, costs, rollout).

**There is no backend.** Both clients are frontend-only, running on mock data
compiled into the bundle. This document is the specification for the backend
that has to exist, written from what the product already does — every screen,
every state, every figure it shows — rather than from a wishlist.

Read it as: *here is what the clients will call, and here is why each field is
shaped the way it is.* Where a decision has not been made, it says so and does
not invent one.

> **Status** Written 20 Sep 2026 against `mobile_app` @ `e4fc580` and
> `web_app` @ `4dfaa4b`. Kept identical on all three branches.

---

## 0 · Read this first

| Fact | Consequence for you |
| --- | --- |
| One app per git branch | `web_app` = React client + admin CMS · `admin_cms` = identical copy · `mobile_app` = Flutter. There is no `main`/`master` with everything in it. |
| All data is `const` in the bundle | `src/lib/*.ts` (web) and `lib/core/data/*.dart` (Flutter) are the entire "database". 26 sessions, 2 challenges, a notification feed, 6 signal sources. |
| Every figure is invented | "18.5k plays", "−43% stress", "1,323 credits" came from nobody's measurement. They are deliberately specific so a demo can be reasoned about. Do not treat them as seed data with meaning. |
| The two clients must agree | The web app is the reference implementation. Any API you design is consumed by both, and a field that only one can use is a bug in the design. |
| Exactly one server endpoint exists | `api/config.ts` on `web_app` — the demo feature-flag store. It is not part of the product. See §8. |

---

## 1 · The domain, as the clients already model it

These are not proposals. They are the shapes the UI reads today, field for
field, in `lib/core/data/sessions.dart` and `src/lib/sessions/data.ts`
(split from the query functions in `src/lib/sessions/queries.ts` on `web_app`
— see that branch's README for why; the shapes below are unaffected).

### 1.1 Session

The central object. A session is a generated audio meditation with a
structure, a provenance chain, and reported outcomes.

```
Session
  slug             string      stable id, used in every URL: /play/{slug}
  title            string
  photo            enum key    into a fixed cover-photo map, NOT a URL (see §6)
  gradient         [color]     painted under the photo; the floor, not a fallback
  description      string      one line, shown on cards
  summary          string      a paragraph, shown on detail and the player sheet
  author           string      display name
  authorPhoto      enum key    creator portrait
  authorRole       string      e.g. "Community creator · 34 published sessions"
  plays            string      PRE-FORMATTED: "18.5k", not 18500
  recreated        string      PRE-FORMATTED: "1.5k"
  minutes          int         nominal length
  seconds          int         the m:ss remainder the design shows
  category         string      one of 5: Meditations, Music, Energy, Sleep, Calm
  intent           string      the creator's stated goal, one sentence
  outcome          [Outcome]   self-reported effects — see the warning below
  layers           [SoundLayer]
  chapters         [Chapter]
  personalization  [LabelValue]
  commonChanges    [LabelValue]  what recreators most often change, with a share
  lineage          [LineageStep] provenance, oldest first
  safety           [string]    disclaimers shown on detail
  shelves          [enum]      community | picked | impact — which rows it appears on
  published        bool        false = a draft, visible only to its author
```

```
Outcome      { label, value, note }    e.g. Stress / "−43%" / "self-reported, first week"
SoundLayer   { id, name, detail, level }   level is 0–100, how present in the mix
Chapter      { label, minutes, detail }
LabelValue   { label, value }
LineageStep  { title, author, note }
```

**`plays` and `recreated` are strings, and that is a decision to revisit.** The
clients render them verbatim because the design specifies "18.5k", not 18500.
A real API should return integers and let the clients format — but then both
clients need the same abbreviation rule, or the same session reads differently
on each. Pick one and put it in the API contract.

**`outcome` is self-reported and must stay labelled as such.** Every value
carries a `note` saying where it came from, and the PRD makes this a
requirement rather than a nicety: presenting "−43% stress" unqualified next to
a wellness claim is a regulatory problem. Your API must carry the provenance
string, not just the number.

**`totalMinutes` is derived, not stored.** It is the sum of `chapters[].minutes`.
The clients compute it. If your API returns both a length and chapters, they
will disagree eventually.

### 1.2 Derived, not stored

Three things the clients compute. Decide deliberately whether the backend takes
them over — each has a reason for being derived.

| Value | Rule | Why derived |
| --- | --- | --- |
| `isRecreated` | `lineage.length > 2` | Every session starts from an Aurelia starter template. Two steps = an original; a third means a person stood between. A stored flag would drift from the chain it describes. |
| `totalMinutes` | `sum(chapters.minutes)` | One source for a duration. |
| tags on the player | slug + category + layer names + personalization labels | Adding a `tags` field would mean editing 26 entries to say what the other fields already say. |

### 1.3 Person

Assembled from published sessions, never stored as its own list.

```
Person { name, slug, photo, role, sessions[], isSelf }
```

A creator with no published sessions has no profile. This is deliberate: a
separate people table drifts from the sessions table. If your backend has a
users table (it will), the *profile* endpoint should still project from
published work rather than from a denormalised counter — or you will ship a
profile claiming 34 sessions next to a shelf showing 4.

**Drafts must never swell a published count.** `kPublishedSessions` vs
`kSessions` in Flutter, `PUBLISHED_SESSIONS` vs `SESSIONS` on web. Every public
surface reads the published list. Only "Created by you" on the Sessions screen
reads the whole thing.

### 1.4 Version / cut

The cockpit produces versions of a session. Today this lives in memory in
`ChatSessionController` (Flutter) / `ChatSessionContext` (web).

```
DraftVersion { id, label, change, at, slug }
```

- `label` is the human name: "Sleep meditation v1.2" → "v1.3".
- `change` is what produced it, **in the user's own words**.
- `slug` is the catalogue session this cut stands in for (nothing is really
  generated yet — see §5).

**Version labels bump off the newest version, not the current one.** Revert to
v1.2 with a v1.4 in the list and the next change is v1.5, not a second v1.3.
History stays a list, not a tree. That is the right shape for a demo and the
only one a single progress card can point at honestly — but a real system may
want a tree, and if it does, the UI needs redesigning first.

### 1.5 Publish state

```
publishSession(slug)    → published = true
unpublishSession(slug)  → published = false
isPublished(session)    → thisRunsRecord[slug] ?? session.published
```

A **map**, not a set of published slugs: a catalogue session that shipped
published has to be able to go the other way. Your API needs both directions.

The cockpit's menu derives its label from two values:

| `publishedVersionId` | vs `currentVersionId` | Menu shows |
| --- | --- | --- |
| null | — | **Publish** |
| equal | — | *nothing* — a button that would do nothing is worse than no button |
| different | — | **Republish** |
| any non-null | — | plus **Unpublish** |

So the API must be able to answer "which cut is live", not just "is it live".

### 1.6 Challenge

```
Challenge
  slug, title, summary, photo, gradient
  joined          string    pre-formatted, "2.3k" or "0"
  points          int       what finishing is worth, in coins
  endsInDays, totalDays, minutesPerDay
  yourDay         int?      null = the current user has not joined
  leaderboard     [Contender]
  sessionSlugs    [string]  sessions made for this challenge

Contender { rank, sessionSlug, creator, creatorPhoto, plays, trend }
```

**The board ranks sessions, not people.** What competes is the work; the
creator is credited beside it. `trend` is `up | down | null`, and null on the
podium because the top three show no arrow.

One of the two challenges is deliberately empty — `joined: "0"`, no
leaderboard, no sessions — so the day-one state of a challenge exists in the
data rather than only in someone's imagination.

### 1.7 Credits

```
CreditEntry { id, who, what, age, amount }
INVITE_LINK, INVITE_REWARD = 500, TOTAL_CREDITS = "1,323"
```

**The coin economy has exactly one defined rule: the referral reward.** Earning
and spending are otherwise unspecified — see §9. Do not design a ledger schema
until that is answered, because the answer determines whether entries are
immutable postings or mutable balances.

### 1.8 Notification

```
Notification { id, actor, actorPhoto, action, age, bucket, sessionSlug, sessionPhoto }
```

`age` is pre-formatted ("1s", "2m", "3h", "2d") and `bucket` groups the feed
(Today / Yesterday / Earlier). Both should become server-side timestamps with
client-side formatting — same argument as `plays`.

### 1.9 Signal source (the consent surface)

```
SignalSource { id, name, group, icon, defaultOn, reads }
```

`reads` is the sentence saying *what Aurelia actually reads from it*. This is
not marketing copy; it is the consent record. If your backend stores consent,
it must store the text the user consented to, versioned — not a boolean.

---

### 1.10 Chapter (contract draft, U170)

The business owner's one unit. A chapter is a short audio sitting (3–8
minutes) and, at the same time, a step of progress towards a StateFlip, a
learning event (the check-in after it tells the AI which AKPs worked), a unit
of cost (cost per chapter → cost per StateFlip → per 1,000 won flips) and a
habit. The shape lives in `src/admin/data/chapters.ts` (type `Chapter`,
tests in `chapters.test.ts` and `harmony.test.ts`); the admin draws it at
`/admin/chapters` (staging only). **Draft: nothing here is stored or sent yet.**

| Field | Meaning |
| --- | --- |
| `id` | `CH-<stateFlipId>-<nnn>`, e.g. `CH-SF-PHY-01-007` |
| `stateFlipId` | The StateFlip it works towards (only `SF-PHY-01`, sleep, has chapters today) |
| `number` | 1-based position in the person's plan |
| `step` | `X` / `Y` / `Z`: the step the chapter's stretch leads to |
| `causalLayer` | `mood` / `habit` / `skill` (DOJO layers; set by the score before) |
| `minutes` | 3–8. Assumption: chapter 1 = 3, mood 4, habit 6, skill 8 |
| `scoreBefore`, `scoreAfter`, `uplift` | Sleep score 0–100 from the one model (`trajectory`); replaced by real check-ins |
| `progressToTarget` | Share of the way from 25 to 85, 0–1 |
| `reaches` | The step this chapter crosses into, or null |
| `layers` | `script`, `voice`, `music`, `image`, `video`: each `{ media, akps: [{id, name, role}], cost, note? }`; cost in USD for one person (estimate, Balanced preset of the Cost report); video is 0 (audio-first MVP) |
| `totalCost` | Sum of the five layer costs |
| `prompt` | The assembled prompt text (deterministic from AKPs, step and minutes); labelled draft |
| `checkIn` | `{ when, questions: [{id, question, unit}], signal }`: the four sleep markers (latency, wakings, hours, energy) |
| `status` | `draft` → `generated` → `played` → `checked-in` |

Example (chapter 7 of sleep, start score 25):

```json
{
  "id": "CH-SF-PHY-01-007",
  "stateFlipId": "SF-PHY-01",
  "number": 7,
  "step": "X",
  "causalLayer": "mood",
  "minutes": 4,
  "scoreBefore": 38.73,
  "layers": {
    "script": {
      "media": "script",
      "akps": [
        {
          "id": "WS-BL-02",
          "name": "Relaxation Routines",
          "role": "Leads"
        },
        {
          "id": "WS-F11",
          "name": "Breathing Techniques",
          "role": "Supports"
        }
      ],
      "cost": 0.0134
    },
    "voice": {
      "media": "voice",
      "akps": [
        {
          "id": "WN-PC03",
          "name": "110 words a minute",
          "role": "Voice"
        }
      ],
      "cost": 0.1008
    },
    "music": {
      "media": "music",
      "akps": [
        {
          "id": "WM-MM4",
          "name": "Tempo slowing",
          "role": "Music"
        }
      ],
      "cost": 0.08
    },
    "image": {
      "media": "image",
      "akps": [
        {
          "id": "WI-LFT1",
          "name": "Low-key lighting",
          "role": "Image"
        }
      ],
      "cost": 0.0335
    },
    "video": {
      "media": "video",
      "akps": [],
      "cost": 0,
      "note": "Audio-first: no video in the MVP."
    }
  },
  "scoreAfter": 41.02,
  "uplift": 2.29,
  "progressToTarget": 0.267,
  "reaches": null,
  "totalCost": 0.2277,
  "prompt": "DRAFT PROMPT, NOT SENT. Sleep StateFlip (SF-PHY-01), chapter 7.\nGoal: calm the evening and lower arousal before bed. Heading for step X. The listener's sleep score is 38.7 of 100.\nLength: 4 minutes, spoken slowly (about 105 words a minute).\n1. Script: write it around Relaxation Routines [WS-BL-02]; Breathing Techniques [WS-F11].\n2. Voice: read it as 110 words a minute [WN-PC03].\n3. Music: underscore with Tempo slowing [WM-MM4].\n4. Image: one cover in the style of Low-key lighting [WI-LFT1].\n5. Video: none (audio-first MVP).\nClose by inviting tomorrow morning's check-in.",
  "checkIn": {
    "when": "The morning after the chapter, before the next one (about 20 seconds).",
    "questions": [
      {
        "id": "latency"
      },
      {
        "id": "wakings"
      },
      {
        "id": "hours"
      },
      {
        "id": "energy"
      }
    ],
    "signal": "Sleep score = the four answers, each out of 25. Worse, same or better than before tells the Coach Planner how to re-plan."
  },
  "status": "draft"
}
```

**Pipeline.** AKPs (five layers) → one prompt → suppliers (script: LLM; voice:
TTS; music; image; video off) → each returns a file → the backend assembles
the files into one audio session (an "audiobook" chapter) → the app plays it →
the morning check-in is stored against the chapter id and its AKP ids, which is
how the AI learns which AKPs work.

**Coach Planner.** `gamePlan({startScore, minutesPerDay, daysPerWeek, busyDays, stage})`
returns the chapters, total minutes, the day-by-day schedule, cost and the
model's chance; `replan(plan, 'worse'|'same'|'better', atChapter)` compresses
(skip every 5th remaining), swaps (next 3 change lead script AKP) or extends
(a repeat after every 4 remaining). The pacing and re-plan rules are
assumptions until real check-ins; the backend should own them once it stores
check-ins.

**Totals.** 42 chapters, 273 minutes, $0.16–$0.38 a chapter, $13.16 for one
person's whole journey; with the model's chapters played (27.5) and chance
(49%) that is $17.65 per StateFlip. The one model prices 10-minute chapters
($0.47) and gets $26.46; `harmony.test.ts` checks both use the same formula.

### 1.11 Media production framework (contract draft, U185)

The business owner's 1 Dec ask: the script is only the foundation; voice,
music, image and video need "a similar process", it all "becomes a big
prompt", goes to API suppliers, and "our backend assembl[es] then files into
audiobook session". Staging shows it at `/admin/session-builder` (flag
`RELEASES.mediaFrameworks`); the data and the **TypeScript types to mirror**
are in `src/admin/data/mediaFrameworks.ts` (`ProductionBrief`, `BriefLayer`,
`BriefSegment`, `SupplierRequest`, `SupplierResponse`, `TimelineClip`). Draft:
nothing is generated today.

**Frameworks.** After Script's 16 steps: Voice (6: persona and casting →
prosody and pacing → pauses/silence map → pronunciation and emphasis → TTS
render spec → QA), Music (6: outcome → tempo/key/arc per phase → instrumentation
→ ducking under voice → render spec → QA), Image (5: visual outcome → palette,
lighting, framing → composition per phase → render spec → QA), Video (5:
narrative (yes/no) → motion synced to breath → loops and transitions → render
spec → QA). Each step names its inputs, the AKP layers it reads (counted from
the catalogue), output, quality check and status. Wellness: 22 steps, 17
partly (AKPs exist), 5 missing, 0 exist; Brand: 9 partly, 13 missing.

**Production Brief (one per chapter).** Fields:

| Field | Type | Notes |
| --- | --- | --- |
| `briefVersion` | `"pb-0.1"` | bump on breaking change |
| `purpose` | `"wellness" \| "brand"` | brand = ads/posts per channel |
| `chapterId`, `stateFlipId`, `chapterNumber` | string, string, int | as §1.10 |
| `step`, `causalLayer` | `X\|Y\|Z`, `mood\|habit\|skill` | |
| `durationS` | int | chapter minutes × 60 |
| `listener` | `{scoreBefore, expectedScoreAfter, locale, context}` | context = only consented profile fields |
| `layers` | `Record<script\|voice\|music\|image\|video, {media, enabled, supplier, akps[{id,uId,name,role}], spec{…}, costUsd}>` | `spec` is per media |
| `timeline` | `[{phase, startS, endS, words, wpm, musicBpm, duckDb, image}]` | phases arrive / practise / settle / close |
| `safety` | `{contentRules[], stopIf[], ageMin}` | |
| `cost` | `{byMedia, totalUsd}` | equals the §1.10 chapter cost (tested) |
| `checkIn` | `{when, questionIds[]}` | |
| `prompt` | string | the readable "one big prompt" |

Example (sleep chapter 7, abridged): `{"briefVersion":"pb-0.1","chapterId":"CH-SF-PHY-01-007","step":"X","causalLayer":"mood","durationS":240,"layers":{"voice":{"enabled":true,"supplier":"tts","akps":[{"id":"WN-PC03","uId":"WL-TEC-108","name":"110 words a minute","role":"Voice"}],"spec":{"wpm":105,"silenceS":112,"format":"wav 48 kHz mono","loudnessLufs":-19},"costUsd":0.1008},"music":{"supplier":"music-generation","akps":[{"uId":"WL-MEC-024","name":"Tempo slowing"}],"spec":{"bpmStart":66,"bpmEnd":52,"vocals":false,"duckUnderSpeechDb":-18}},"video":{"enabled":false}},"cost":{"totalUsd":0.22765}}`.
The full JSON is on the page (Readable / JSON toggle).

**Supplier request / response (generic, no vendor in the contract).**
`SupplierRequest {requestId, briefId, chapterId, media, supplier: llm|tts|music-generation|image-generation|video-generation, input (layer spec + AKP uIds), idempotencyKey, maxCostUsd}` →
`SupplierResponse {requestId, status: ok|failed|rejected-by-safety, asset?{assetId, url, mime, durationS?, width?, height?}, costActualUsd, supplierRef, error?{code, retryable}}`.
Order: script (LLM) first; voice, music, image in parallel on the script; video only when `enabled`.

**Assembly timeline.** Tracks `voice`, `music`, `visual`, `markers`, each a
`TimelineClip {track, startS, endS, ref, gainDb?, note?}`. Music bed runs the
whole chapter, −18 dB under speech, −8 dB in silences, 3 s fade; a marker and
an image per phase. Output: one mixed file (−16 LUFS stereo) + a manifest of
asset ids and markers for the player.

**Errors, retries, QA gates.** Each media has a QA step that must pass before
assembly (voice: speech-to-text WER < 3%, length ±5%; music: tempo/loudness in
plan, no vocals; image: safety, no text/faces; video: photosensitivity, loop
seams). Retryable errors (timeout, 429, 5xx): two retries with backoff, same
`idempotencyKey`. `rejected-by-safety`: no retry with the same prompt; flag for
review. Total actual cost over `maxCostUsd` stops the chapter.

**Results flow back.** Store per chapter: asset ids, durations, `costActualUsd`
per media and supplier, QA results. The morning check-in is stored against the
chapter id and the brief's AKP uIds; Analysis compares actual to estimated cost
and credits AKPs, and the AKP tournament ranks them.

## 2 · Endpoints the clients imply

Nothing here exists. This is the surface the screens already need.

### 2.1 Auth

| Route | Notes |
| --- | --- |
| `POST /auth/sign-up` | email, password, consent flags. The sign-up form has a special-category consent checkbox — see §7. |
| `POST /auth/sign-in` | |
| `POST /auth/forgot-password` | **Must not reveal whether an address is registered.** The confirmation copy is identical either way, and the PRD names this as a decision, not an oversight. |
| `POST /auth/reset-password` | Token in the link. Expired/used tokens have no designed state yet (§9). |
| `POST /auth/sso` | Verify a Google/Apple id token server-side. See §3. |
| `POST /auth/sign-out` | |
| `DELETE /account` | The screen exists; the confirmation state does not. |

**Session lifetime is unanswered.** Both clients hold "signed in" as a boolean
in memory and start signed out on every launch. That is a demo setting with an
expiry date, not the session model. You are choosing it.

### 2.2 Catalogue

| Route | Notes |
| --- | --- |
| `GET /sessions?shelf=&category=` | Shelves: `community`, `picked`, `impact`. Categories: the five above plus "All". |
| `GET /sessions/{slug}` | The full record in §1.1. |
| `GET /sessions/mine` | Published **and** drafts — the only surface that returns unpublished work. |
| `GET /people/{slug}` | Projected from published sessions. |
| `GET /creators` | "Trusted Creators" on Explore. Ranking input undefined (§9). |

Three shelves — "Picked for You", "Trusted Creators", "Sessions with Biggest
Impact" — **each imply a ranking with no defined input set.** The last is built
on self-reported outcome figures, which is a weak basis for a shelf with that
title. Flagged as P2 in the PRD; it is your problem the moment the endpoint is
real.

### 2.3 The cockpit (the actual product)

This is the loop the whole app exists for, and it is the least specified.

| Route | Notes |
| --- | --- |
| `POST /threads` | Start a session-building conversation. |
| `POST /threads/{id}/messages` | Text or voice. Returns Aurelia's reply. |
| `POST /threads/{id}/build` | Apply the chosen changes, produce a new cut. |
| `GET /threads/{id}/versions` | The cut list. |
| `POST /sessions/{slug}/publish` / `unpublish` | §1.5. |

**The reply engine is a keyword matcher, and it is honest about that.**
`replies.ts` / `replies.dart` holds ~20 rules matched in order, first match
wins, with a fallback that says it took a note rather than pretending to
understand. When a model sits behind this, the contract the clients depend on
is the *shape*, not the text:

```
Reply {
  text      string
  proposes  bool        hand over the recommendation deck
  changes   bool        this produces a new cut
  prompts   [string]?   questions offered instead of an answer
}
```

`changes: true` is the one that matters most: it means the client must show a
new version. Saying "adding white noise underneath" over a card still naming
the previous cut is the app claiming to have done something it did not do.

**Generation has no failure state designed.** Not timeout, not rejection, not
offline. The cockpit *is* the product and its only failure mode is undesigned —
top of the list in PRD §07. Do not ship the endpoint before that conversation
happens.

### 2.4 Playback

| Route | Notes |
| --- | --- |
| `GET /sessions/{slug}/audio` | Today: one 10-second bed, `assets/audio/session-bed.wav`, byte for byte the same file on both clients. |
| `GET /sessions/{slug}/versions/{id}/audio` | **Each cut is its own recording.** The clients key the deck on `slug#versionId` precisely so pressing play on v1.2 does not keep playing v1.3. |
| `POST /sessions/{slug}/plays` | Nothing counts plays today. |

Clip length is read off the engine, not assumed — the bed is 10s and a real
session will not be. Your API should still return a duration so a player can
draw a bar before the first byte arrives.

### 2.5 Challenges, credits, notifications

| Route | Notes |
| --- | --- |
| `GET /challenges`, `GET /challenges/{slug}` | |
| `POST /challenges/{slug}/join` | **Joining does not change state in either client yet.** Publish does; Join does not. |
| `GET /credits`, `GET /credits/history` | |
| `GET /notifications` | Bucketed feed. |
| `GET /signals`, `PUT /signals/{id}` | The consent toggles. |

---

## 3 · SSO — the seam is built, the verification is not

`lib/core/auth/sso.dart` (Flutter) defines `SsoProvider.signIn(provider)`
returning an `SsoAccount { provider, id, email, name, photo, idToken }`, with
three distinct failures: `cancelled`, `network`, `rejected`. A
`DummySsoProvider` returns a fixed account after ~900 ms. Nothing talks to
Google or Apple.

Two things for you, both in `docs/SSO.md`:

**Apple's email is not an identifier.** It is sent once, on first
authorisation, and may be a private relay address that stops working if the
user disconnects the app. **Accounts must key off the provider's stable id.**
The dummy returns a relay address on purpose so nobody writes code assuming
otherwise.

**A signed-in state is currently a client-side claim.** The id token is what a
backend verifies, and there is no backend to verify it — the same limitation
the email-and-password path already has.

---

## 4 · Admin (`/admin` on the web branches)

Eighteen modules exist as screens: Dashboard, Users, Sessions, Challenges, AI
Monitoring, Cockpit Rules, Payments, Revenue, Pricing, Coins, Moderation,
Compliance, Signal Sources, Roles, Experiments, Notifications, Audit,
Settings.

> ### `/admin` has no authentication of any kind.
> Every module is reachable by typing its URL. This is the P0 in the PRD and it
> is in the code, not just the document. It needs real auth, roles and an audit
> trail before the backend exists, not after — the Roles and Audit screens are
> already drawn and will imply capabilities the API must actually enforce.

### 4.1 Users, Sessions and Challenges are the three with real mutations

Three admin screens now hold working write actions, not just read-only
tables: inviting/suspending/role-changing a user, editing or
publishing/unpublishing a session, and creating/editing/deleting a
challenge. All three are implemented as mock state in
`src/admin/data/AdminDataContext.tsx` — one React context the admin shell
provides, holding `users`, `sessions` and `challenges` plus one named
mutator per action (`inviteUser`, `setUserRole`, `toggleSuspendUser`,
`saveSession`, `toggleSessionStatus`, `saveChallenge`, `deleteChallenge`).

**This is the intended integration seam, not a prototype to throw away.**
Every admin page calls these named functions instead of touching array
state inline, so wiring a real backend is swapping what is inside each
function body — add an API call, update state from the response (or
refetch) — without touching a single page component. None of the screens
know or care whether `saveSession` is a local `setState` or a `PATCH`
behind a promise.

```
AdminUser
  id, name, email, role, status ('active'|'suspended'|'pending'),
  plan ('free'|'plus'|'pro'), coins, sessionsCreated, country,
  joinedAt, lastActiveAt

ContentSession (admin view)
  id, title, author, authorId, type, status
  ('published'|'draft'|'under_review'|'removed'),
  plays, recreations, durationMin, moodDelta, createdAt

Challenge (admin view) — same shape as §1.6, writable:
  slug, title, summary, photo, gradient, joined, points,
  endsInDays, totalDays, minutesPerDay, yourDay, leaderboard,
  sessionSlugs, rewards[{ rank, coins, prize }]

CoinTx    { id, user, userId, type, reason, amount, balanceAfter, at }
AuditEntry { id, actor, actorId, actorRole, action, target, ip, result, at }
```

**`authorId`, `userId` and `actorId` are the decision to carry forward.**
Each of `ContentSession`, `CoinTx` and `AuditEntry` used to hold only a
free-text name (`author`, `user`, `actor`) generated independently of the
`AdminUser` rows, so two mock datasets could name the same person without
actually referring to the same account — harmless for a table, but the kind
of thing that silently breaks the moment anything needs to join across
them (a user's own detail page, in this case). They were changed to carry
the real foreign key alongside the display name. **Your schema should do
the same from day one** — model these as a user id with a denormalised
name for display, never a name the client has to match against a user
table by string equality.

Endpoints these three screens imply, none of which exist:

| Route | Notes |
| --- | --- |
| `POST /admin/users/invite` | name, email, role → a `pending` account. |
| `PATCH /admin/users/{id}` | `{ role }` or `{ status }` — role change and suspend/reactivate are two independent writes today. |
| `GET /admin/users/{id}` | The detail screen's aggregate: the user row plus their sessions, coin ledger and audit history. Today the client assembles this client-side by filtering `sessions`/`coinTx`/`auditLog` on `authorId`/`userId`/`actorId` — your endpoint should do the join server-side instead of shipping three full collections to filter in the browser. |
| `PATCH /admin/sessions/{id}` | title, type, durationMin, status. |
| `POST /admin/sessions/{id}/publish` / `unpublish` | The same publish state as §1.5, from the operator side. |
| `POST /admin/challenges` | Create. |
| `PATCH /admin/challenges/{slug}` | Edit copy, pacing, rewards. Leaderboard and `sessionSlugs` are not sent — those are written by play, not by this form. |
| `DELETE /admin/challenges/{slug}` | |

### 4.2 Cockpit Rules and Signal Sources read the clients' own data, not a parallel mock

Every other admin module (Users, Sessions, Payments, Revenue, …) is backed
by its own independently-seeded mock in `src/admin/data/` — deliberately:
an operator reviewing 68 accounts or 54 sessions is reviewing *platform
scale*, which the handful of named sessions in the consumer demo was never
meant to represent. Cockpit Rules and Signal Sources are the two exceptions,
on purpose: they are the admin's window onto mechanics that exist exactly
once in the product, so they import the real arrays directly —
`src/lib/replies.ts`'s `RULES`/`FALLBACK` and `src/lib/signals.ts`'s
`SIGNAL_SOURCES` — rather than a second, parallel copy that could drift
from what the chat cockpit and My Wellness actually run.

**Cockpit Rules** is the admin view onto `replyTo()`'s keyword matcher —
today's entire "AI": ~20 rules, first match wins, order is priority.

```
Rule   { id, test: RegExp, reply: Reply }
Reply  { text, proposes?, changes?, prompts? }
```

The trigger pattern (`test`) is shown but is deliberately **not** editable
from this screen — it is the live regex `replyTo()` runs, and a typo here
would silently stop a rule firing with nothing in the UI to catch it. Only
`reply.text`, `.proposes`, `.changes` and `.prompts` are editable — the
words Aurelia says and what saying them commits the cockpit to. When a real
model sits behind the cockpit (§2.3), this whole page's reason for existing
changes: it becomes a prompt/behaviour console instead of a rule table, and
the trigger-pattern column goes away. Implied route, none of which exist
today: `PATCH /admin/cockpit-rules/{id}` — `{ text, proposes, changes,
prompts }`.

**Signal Sources** is the admin view onto the six My Wellness integrations
and — more importantly — **the consent text each one shows a member before
they agree to it.**

```
SignalSource { id, name, group ('Biological'|'Cognitive'|'Atmospheric'),
               icon, defaultOn, reads }
```

`reads` is not a summary for this page — per §1.9, it is the literal
sentence a member consents to, so editing it here is a legal action, not
copywriting. §1.9's warning applies directly: if your backend stores
consent, store the text version the member actually saw, not a boolean that
silently means something different after the next edit. Implied routes:
`POST /admin/signal-sources` (add an integration), `PATCH
/admin/signal-sources/{id}` (name, group, `reads`, `defaultOn`), `DELETE
/admin/signal-sources/{id}`.

---

## 5 · What is mock, precisely

| Looks real | Actually |
| --- | --- |
| 26 sessions with full structure | compile-time constants |
| Play counts, recreations, outcomes | invented, deliberately specific |
| Audio playback | one 10-second bed, looped, for every session |
| Voice memo | **the mic is real**; the transcript is a fixed sample string |
| Google / Apple sign-in | two real paths, a dummy behind both |
| Publish / unpublish | a map held in memory for the run |
| Cover art | hotlinked from Unsplash at runtime |
| Credit balance and history | constants |

**The microphone is the one genuinely real input.** `VoiceCapture` opens the
device, the level meter is drawn from actual amplitude, the clip is written to
disk and plays back in the thread. Only the words under it are fake. Wiring a
speech service replaces `_transcribe` in `voice_recorder.dart` and nothing
else.

---

## 6 · Media: the part that will bite

**Cover art is hotlinked from Unsplash at runtime**, keyed by a `photo` enum
rather than a URL. Every card layers that photo over a token gradient, and the
gradient is the floor, not a fallback — a card with no network still reads as
designed.

Consequences:

1. **An app showing flat gradients is not broken; it has no network.** This is
   the single most common false bug report on this codebase.
2. Your API should return real image URLs *and* the gradient pair, because the
   clients will keep painting the gradient underneath.
3. Hotlinking a third-party CDN is fine for a demo and not for production
   (PRD P2). You are inheriting an image pipeline: upload, resize, cache,
   rights.
4. Flutter's `Image.network` has an in-memory cache only — no disk cache — so
   scrolling away and back re-downloads. The usual fix pulls in native plugins,
   which the mobile app has been careful about. Worth it when the artwork is
   ours.

---

## 6a · External data sources (U299, J405)

The business owner's brief (`docs/briefs/2026-12-17-data-sources-open-api.md`) approves seven connectors: Apple Health and Google Health Connect first, then Garmin, Fitbit, Samsung Health, Strava and Todoist. The model is in code and tested: registry `src/admin/data/sourceRegistry.ts`, unified signals and normalisers `src/admin/data/signals.ts`, rules `signalRules.ts`, consent `dataConsent.ts`, API `signalsForPerson` / `decideFromSignals` from `src/brain`. Full write-up: `docs/research/data-sources-model.md`.

What you must build: a native iOS and Android app for HealthKit, Health Connect and Samsung Health (no web path exists); OAuth apps for Fitbit, Strava, Todoist (and Whoop, Google Calendar, Oura if approved); Garmin partner approval; webhooks and scheduled sync feeding a worker that runs the normalisers and stores only daily summaries (`Reading`: signal, value, day, source, syncedAt); per-source consent (not connected, connected, paused, disconnected, deleted) the brain checks before every read. Never store raw samples, task text or event titles. Field names for Garmin and Samsung in `signals.ts` are illustrative until checked against the partner documentation.

## 7 · Privacy, consent and the things a lawyer will ask about

This is a **mental-health product**. Four items are already live decisions in
the UI:

1. **Special-category data.** Mood, sleep, voice recordings and biometrics.
   The sign-up checkbox is not sufficient; PRD P1 says this needs legal review.
   Your schema will hold this data — design retention and deletion before the
   first row.
2. **Consent text is versioned data, not a boolean.** See §1.9.
3. **Password reset must not reveal registration.** §2.1.
4. **The leaderboard is public by default.** The PRD calls this out explicitly
   as a decision about a mental-health product rather than a detail. Whether a
   challenge participant must appear publicly is open (§9).

---

## 8 · The one existing endpoint, and why it is not a model

`web_app/api/config.ts` — the demo feature-flag store.

```
GET  /api/config  → { configured: bool, flags: { [id]: bool } | null }
POST /api/config  → replaces the flag set
```

Backed by Upstash Redis over its REST API (`KV_REST_API_URL` +
`KV_REST_API_TOKEN`, injected by Vercel). With those absent it returns
`configured: false` and the client falls back to compiled defaults.

> **`/api/config` is unauthenticated.** Anyone who finds it can POST a new flag
> set, including the site lock. Narrow by design — it only stores booleans —
> but it is not a pattern to copy, and the site lock in front of the app is a
> courtesy, not a control: the check runs in the browser and the password is
> inlined into the JavaScript bundle.

### 8.1 `/api/pilot` — the real check-in pilot (U317, J424; staging only)

The first endpoint that holds data from real people, so it is built differently from `/api/config`: **every read needs
a server-side secret**. Plan: `docs/pilot/REAL-CHECKIN-PILOT.md`. Code: `api/pilot.ts`, rules in `api/_lib/pilot.ts`
(tests `api/_lib/pilot.test.ts`), client shapes `src/pilot/shape.ts`, fetchers `src/api/pilot.ts`.

```
POST   /api/pilot  { code, pid, event }           participant: one consent | chapter | checkin event
DELETE /api/pilot  { pid }  (or ?pid=)            participant: delete every event of that id
GET    /api/pilot  header x-pilot-admin-token      admin: { codes, participants: [{ pid, events }], deleted }
POST   /api/pilot  { admin: 'create-code', label? } | { admin: 'revoke-code', code }   admin, same header
```

- **Configured** only with KV (`KV_REST_API_URL`, `KV_REST_API_TOKEN`) **and** `PILOT_ADMIN_TOKEN` of 24+ characters,
  and never on production (the bare, unscoped key means production: the endpoint refuses). Otherwise every call answers
  `{ configured: false, kv, token, production, stored: false }` and touches nothing.
- **Shapes** (Zod, strict: an extra field such as `email` is a 400). `pid` = `p-` + 20 base32 characters, made on the
  device. `code` = 8 characters without look-alikes, made on the server. Events:
  `consent { at, v: 1 }`, `chapter { at, ch, flip: sleep|stress|worry|mood|none, lead, minutes, listened }`,
  `checkin { at, ch, format: face|word|number, before 0–10, after 0–10, note? ≤ 280, safety?: crisis|care }`. A face or a
  word is sent as its band's top (2, 4, 6, 8, 10), as the simulator records it. Stored as the event plus `code` and the
  server time `t`.
- **Rules:** a valid, unrevoked code; consent before any other event; 60 events per participant per hour and 600 per code
  per hour; 3,000 events per participant; events older than 30 days refused; a note matching the crisis or care words
  (the same as the app's `screenBriefV11`, a test checks they agree) is dropped and only the flag stored.
- **Admin token:** compared in constant time (hashed first); 20 failed tries a minute → 429. The admin page asks for it,
  keeps it in sessionStorage only and sends it as the header. It is never in the bundle.
- **Keys** (scoped like `/api/config`): `aurelia:pilot:<branch>:codes` (hash), `…:people` (set), `…:events:<pid>`
  (list), `…:deleted` (count), `…:rl:*` (rate windows).
- **No name, email, contact, location or IP** is stored; rate limits use the id and the code.
- **For the real backend:** this is the shape a check-in service needs (pseudonymous subject, consent event first,
  delete-by-subject, a safety flag instead of text, admin reads behind auth). Replace the token with real admin auth.

---

## 9 · Decisions you are blocked on

From PRD §09, unchanged and unanswered:

1. **What is the real session lifetime?** "Signed out every launch" is a demo
   setting.
2. **What earns a coin, and what spends one?** Blocks the ledger schema.
3. **What does the free tier cap, and what does paying remove?** The cockpit
   pauses after 3 sends today — a number chosen for a demo, not a plan. No
   pricing model exists anywhere (P0).
4. **Must a challenge participant appear on the public leaderboard?**
5. **What happens to sessions personalised on a signal the user has since
   switched off?** Regenerate, freeze, or warn — all three are defensible and
   the data model differs for each.
6. **Who owns a recreated session, and what share of its coins reaches the
   original creator, through how many generations of lineage?** Lineage is a
   chain, not a single parent, so this is a graph-payout question.

Plus one you inherit outright: **the referral reward on sign-up alone is
trivially farmable** with disposable email. It needs an activation trigger, a
per-account cap and a self-referral check.

---

## 10 · Where to read further

| File | On branch | What it holds |
| --- | --- | --- |
| `docs/PRD.md` | all three | Product requirements and every "why" behind a behaviour. Identical on all branches by rule. |
| `docs/SSO.md` | `mobile_app` | The SSO seam, packages, entitlements, and what verification needs. |
| `docs/FOR-MOBILE.md` | all three | The Flutter client in detail. |
| `docs/FOR-AI-AGENT.md` | all three | Orientation for an automated agent, including the traps. |
| `CLAUDE.md` | each branch | That branch's own engineering notes. Different per branch — read the one you are on. |
| `src/lib/*.ts` | `web_app` | The entire mock dataset, heavily commented. |
| `lib/core/data/*.dart` | `mobile_app` | The same dataset in Dart. |
