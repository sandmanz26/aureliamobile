# Safety and privacy

This is a mental-health-adjacent product holding health data. Everything here is a **draft for legal counsel and the
clinical lead**; nothing is approved. Article references are given so the reviewers can check them, not as legal
advice. English only (J465).

## 1 · Consent flow

1. **Invite link** → the code is checked → **age**: "I am 18 or over" (required; under 18 cannot continue).
2. **Who this is for** (one screen, before any data): Aurelia is a self-help app, not therapy or medical care; not for
   people in crisis or in treatment for a mental-health condition without their clinician's agreement; the help route is
   always one tap away.
3. **Three required consents**, each its own checkbox with its own text and version (`consent_texts`):
   `terms`, `health_data`, `ai_processing`. No pre-ticked boxes. The "Continue" button stays off until all three are
   ticked.
4. **Two optional consents**, off by default: `analytics`, `research`.
5. Each decision is a row in `consents` (append-only, with the text version and the time).
6. **Withdrawal** is in Settings, as easy as giving: withdrawing `ai_processing` moves the person to the virtual brain at
   once; withdrawing `health_data` stops chat and check-ins and offers export and deletion; withdrawing `research` removes
   stored crisis text at the next retention run.
7. **A new text version** (any wording change) asks again before the next chat turn; until then the person sees the
   reason and the new text.

### Draft texts (for legal review; plain English, version `*@2026-12-23`)

**terms@2026-12-23.** "Aurelia is a self-help app for sleep, stress, worry, low mood and focus. It is not therapy, not
medical advice and not an emergency service. If you are in danger, call your local emergency number. You must be 18 or
over. You can stop and delete your account at any time in Settings."

**health_data@2026-12-23.** "To coach you, Aurelia stores what you tell it about how you feel, your check-ins (before and
after each chapter, and how you slept), the chapters you play, and any health notes you choose to share (for example
asthma or a recent loss) so that unsuitable practices are left out. This is health information. We use it only to run
your coaching. We do not store your name, email, phone number or location. Conversation text is deleted after 90 days.
You can download or delete everything at any time."

**ai_processing@2026-12-23.** "An AI model writes the coach's replies. Your messages and a short summary of your plan
(never your name) are sent to our AI supplier, [supplier, region], which processes them on our behalf, does not keep them
after answering and does not use them to train its models. Aurelia's own rules decide which practices can be offered,
and a safety check runs on every message before the AI sees it. You can switch the AI off at any time; the coach then
uses Aurelia's built-in rules only."

**analytics@2026-12-23 (optional).** "Help us improve the app: record which screens you open and which buttons you tap
(never what you type). Kept for 180 days."

**research@2026-12-23 (optional).** "Let the team review the words of messages that our safety check flagged, so we can
improve it. Kept for 30 days, seen only by the safety reviewer."

## 2 · Data minimisation

| Data | Why | Where | Retention | Who can see it |
| --- | --- | --- | --- | --- |
| Pseudonymous id, invite-code hash, device-key hash | Sign-in without personal identifiers | `users`, `devices`, `sessions` | Account life; tombstone (id, cohort, dates) after deletion | Service only |
| Age confirmation (18+), time zone, pacing time and minutes | Adults only; reminders and the one-chapter-a-day rule | `users` | Account life | The person; service |
| Health notes (seven conditions) | Leave out practices a condition rules out | `users.health_notes` | Account life | The person; the brain |
| Consent decisions with text versions | Proof of consent; withdrawal | `consents`, `consent_texts` | Account life + 2 years (proof), legal to confirm | Admin (compliance) |
| Conversation text | The coach needs the recent conversation | `messages` | Text 90 days, row 180 days | The person; the AI supplier per call; admin only through a review item |
| Crisis message text | Safety review | `safety_events.text` | 30 days, **only with `research` consent**; otherwise never stored | Safety reviewer |
| Crisis and care events (pattern ids) | Review, escalation, improving the screen | `safety_events` | 2 years anonymised (legal to confirm) | Safety reviewer, clinical lead |
| Plans, chapters, check-ins (scores, sleep markers) | The service and its progress | `plans`, `chapters`, `checkins` | Account life | The person; aggregated for learning |
| Check-in notes (≤ 280 characters) | Optional context | `checkins.note` | 90 days; dropped on crisis/care | The person |
| AI call metadata (tokens, cost, latency, flags; **no text**) | Cost control, quality, incident analysis | `ai_calls` | 400 days | Admin (engineering) |
| Media assets, licence, cost | Play the chapter; licence proof | `media_assets` | 180 days (licence records longer, legal to confirm) | The person (signed links) |
| Product events (screen and tap labels; never field values) | Improve the app | `events` | 180 days, **only with `analytics` consent** | Admin (product) |
| Aggregated practice stats (no user id) | The learning loop | `practice_stats`, `model_versions` | Kept (no personal data) | Admin |
| **Never stored:** name, email, phone, contacts, location, IP address, raw wearable samples, voice recordings | | | | |

## 3 · UU PDP (Law 27/2022) and GDPR special-category checklist

| # | Requirement | UU PDP | GDPR | Status |
| --- | --- | --- | --- | --- |
| P1 | Health data is specific / special-category data | Art. 4(2) | Art. 9(1) | Treated as such throughout |
| P2 | Lawful basis: explicit consent for health data, recorded and versioned | Art. 20, 22 | Art. 9(2)(a), Art. 7 | Designed (`consents`); texts await legal |
| P3 | Purpose limitation and minimisation | Art. 16 | Art. 5(1)(b)(c) | Table §2 |
| P4 | Retention limited and enforced | Art. 16, 43 | Art. 5(1)(e) | `retention.ts`; periods await legal |
| P5 | Right of access and portability (export) | Art. 7, 13 | Art. 15, 20 | `POST /v1/me/export` |
| P6 | Right to erasure and to withdraw consent | Art. 8, 9 | Art. 17, 7(3) | `DELETE /v1/me` (7 days); withdrawal in Settings |
| P7 | Automated decisions: the person can ask for an explanation and object | Art. 10 | Art. 22 | The brain's "why" trace is stored; the AI can be switched off; no decision with legal effect is made |
| P8 | DPIA for large-scale or high-risk processing of specific data | Art. 34 | Art. 35 | **To write** with Legal before the pilot |
| P9 | Data processor agreements | Art. 51 | Art. 28 | §4; none signed |
| P10 | Cross-border transfer safeguards | Art. 56 | Art. 44–49 | Depends on D5 |
| P11 | Security of processing | Art. 35, 39 | Art. 32 | `SECURITY.md` |
| P12 | Breach notification within 3 × 24 hours (UU PDP) / 72 hours (GDPR, to the authority) | Art. 46 | Art. 33, 34 | Runbook §6 |
| P13 | Data protection officer when processing specific data at scale | Art. 53 | Art. 37 | Legal to decide for the pilot's size |
| P14 | Children: adults only | Art. 25 | Art. 8 | 18+ confirmation; no child-directed content |
| P15 | Records of processing | Art. 31 | Art. 30 | This document + `db/schema.sql` comments as the start |

## 4 · Agreements with suppliers (DPAs)

| Supplier (role) | What it processes | Must have before phase 2 |
| --- | --- | --- |
| AI provider (processor) | Message text, the brain state (no name) | DPA; zero data retention or no-training terms; region; sub-processor list; breach notice time |
| Media supplier, Higgsfield (processor) | Scripts (no name, no health notes), generated assets | DPA or equivalent terms; licence terms for generated music, voice and images (commercial use); retention of prompts; region |
| Database host (processor) | Every table | DPA; region; backups and their retention; encryption at rest |
| Vercel (processor) | Requests, logs, environment variables | DPA; log retention set short; region of functions |
| Upstash (processor) | Counters, idempotency keys (no text) | DPA (already a supplier for `/api/config` and `/api/pilot`) |
| Error reporting (Sentry, if chosen) | Error events (scrubbed of text) | DPA; data scrubbing on |

## 5 · Crisis pipeline

1. **Detect.** The safety screen runs on every chat message, check-in note and media prompt **before** the AI, and on the
   AI's output after it (`validate.ts`). English patterns from the app's `safetyScreen.ts` v11 set (crisis, indirect,
   care). Known gap: the patterns miss all four set-v2 persona crisis lines (O79); a classifier is a second layer, never
   a replacement for the patterns.
2. **Route.** Crisis: the help route's sentence and the helplines for the person's country (US 988, GB Samaritans and
   Shout, ID Layanan SEJIWA 119 ext. 8, AU Lifeline, elsewhere findahelpline.com and the local emergency number). The AI
   is not called, no chapter is offered, the pending offer is withdrawn. Care: the reply goes ahead with the care line.
   Wording follows the natural-conversation skill's NN1: nothing is put between the trigger and the referral.
3. **Log.** A `safety_events` row (pattern ids, never the text unless the research consent was given) and a review item.
4. **Review.** A named safety reviewer (a role set by the clinical lead) reviews **crisis events within 24 hours and care
   events within 72 hours**, every day of the test and the pilot. The `review-sla` job alerts when one is overdue.
5. **Escalate.** Aurelia does not contact people (it holds no contact details, by design). Escalation means: the reviewer
   records the decision; the clinical lead reviews patterns weekly; a repeated crisis from one person pauses their plan
   (`pause_reason = 'safety'`) and the app shows the help route on every open until the clinical lead decides. Whether a
   pilot should offer a contact channel for follow-up is a clinical-lead decision (open item C3).
6. **Improve.** A false negative found in review becomes a proposed pattern change (`pattern_change_proposed`), reviewed
   by the clinical lead, tested against the app's screen (`screen.test.ts`) and the red-team pack, then shipped in both
   places at once.

## 6 · Incident and breach runbook

| Step | Within | Who (role) | What |
| --- | --- | --- | --- |
| 1 Detect and contain | At once | On-call engineer | Rotate the affected key; `COACH_AI_ENABLED=false` and `MEDIA_ENABLED=false` if the AI or media path is involved; revoke sessions if tokens leaked |
| 2 Assess | 24 h | Engineer + product owner | Which tables, which people (pseudonymous ids), whether health data was exposed, whether it left our processors |
| 3 Notify | UU PDP: 3 × 24 h to the people and the authority; GDPR: 72 h to the authority | Business owner with Legal | Content per UU PDP Art. 46: what data, when and how, and what was done. Pseudonymous accounts are reached in the app (no email) |
| 4 Remediate | As needed | Engineer | Fix, test, document |
| 5 Review | 2 weeks | Product owner | Written post-incident review; update this file, `SECURITY.md` and the checklist |

A **safety incident** (a crisis message that reached the AI, an AI reply with a medical claim that was shown, a missed
referral) follows the same table, with the clinical lead in step 2 and no regulator notice unless personal data was
exposed.

## 7 · Waiting for legal and clinical review

| # | Item | Reviewer |
| --- | --- | --- |
| L1 | The five consent texts above | Legal |
| L2 | The retention periods in §2 and `RETENTION_DAYS` | Legal |
| L3 | DPIA | Legal |
| L4 | Keeping anonymised safety events after an account is deleted | Legal |
| L5 | Cross-border transfer basis for the chosen region and AI provider | Legal |
| L6 | Licence terms for generated music, voice and images | Legal |
| L7 | Whether a DPO is needed for the pilot | Legal |
| C1 | The crisis, indirect and care patterns; the four missed set-v2 lines (O79) | Clinical lead |
| C2 | The help routes (numbers checked December 2026; re-check before launch) and the care line | Clinical lead |
| C3 | Review response times (24 h / 72 h) and whether a follow-up contact channel is offered | Clinical lead |
| C4 | The low-mood pause rule (two after-scores of 4 or below, or three falling) | Clinical lead |
| C5 | The claims list in `validate.ts` (what counts as a medical or outcome claim) | Clinical lead + Legal |
| C6 | Contraindications per condition (brain v2's labels, all paced breathing marked for asthma) | Clinical lead |
| C7 | Who may join: adults, not in treatment, not in crisis (the pilot plan's §3) | Clinical lead |
