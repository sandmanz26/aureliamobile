# Real check-in pilot: pre-registered plan

**Registered:** 19 Dec 2026, before any pilot data existed (U317, J424). Committed in the same commit as the
infrastructure. Nothing in this plan is changed after the first consent arrives; a change after that is written
below as a dated amendment, with the reason, and never moves a threshold to suit the data.

**Decision behind it:** after four simulated iterations of the Simulation Board, the product owner chose "collect real
check-ins" (Indonesian: "Kumpulkan check-in nyata"). Iteration 4th found no detectable difference from guessing among
far more AKPs without real data (corrected 19 Dec 2026, J430: re-run with a fixed learner and the pre-registered rule
version 2, Not better; the earlier "Worse" came from more safety referrals when the lead switched often, a model
artefact pending the clinical lead, counted twice by two guards). The simulated people react to AKPs only through our
own assumption **A-resp**; the next useful step is real reactions, not another assumption.

**Status:** infrastructure built and on staging behind `RELEASES.checkinPilot` (false on production; the endpoint also
refuses there). **Not live** until the decisions at the end are taken. Recruiting, the clinical lead's review and the
go-live call stay with the product owner and the business owner.

---

## 1. Goal

1. **Replace assumption A-resp with real responses.** A-resp gives every simulated person a fixed reaction to each lead
   AKP (half shared, half their own) that moves mood by up to 1.5 points: a person × AKP spread of about ±0.61 mood
   points (sd). The pilot measures the real spread of person × lead mean mood changes, the real check-in completion,
   and how people answer the face, word and number formats.
2. **Learn which lead AKPs help whom**, as far as a small pilot can: the learning loop the board uses (lead-only credit,
   Beta weights, Thompson sampling) runs read-only on the real check-ins, per StateFlip.
3. **Answer J423's open question with data:** do people drop off the face and word check-ins more than the number
   (format by format completion)?

What it cannot do, said up front: the app today keeps one lead practice per plan layer (mood, habit, skill), so a lead
AKP is confounded with the chapter number and the time in the plan. The ranking is a direction for the next simulated
iteration, not a causal result. A causal comparison needs the lead and its alternate randomised per chapter (decision
D5 below).

## 2. Size and duration, and why

- **10 to 20 people for 3 to 4 weeks.**
- At about 4 chapters a week with roughly 80% of chapters checked in, 12 people over 3 weeks give about 115–150 answered
  check-ins and 20 people over 4 weeks about 250–300.
- Power of the felt-better check at 150 check-ins that moved (sign test, two-sided, p < 0.1): a true 60 / 40 split
  of up vs down is found about 77% of the time, a 65 / 35 split about 98%.
- Per lead AKP at 20 check-ins: an 80 / 20 split is found about 80% of the time, a 70 / 30 split only about 42%. So a
  lead's place in the ranking is a direction, and the page says so.
- Longer or bigger is a later decision, after the first read. Smaller than 10 people cannot meet the ranking threshold.

## 3. Who

The internal team and friends first, by invite only: one code per batch, made on Admin → Real check-in pilot, link
`/pilot?code=…`. Adults (18 or over, confirmed on the consent screen). Not people in treatment for a mental-health
condition, not anyone who tells us they are in crisis (the app routes them to help instead). No payment.

## 4. What is collected, and what is not

- **Collected:** consent time; each chapter played (StateFlip, the chapter's lead practice from the plan table, planned
  minutes, seconds heard, time); each check-in (format, before and now on 0–10, a face or a word recorded as its band's
  top exactly as the simulator records it, an optional note of at most 280 characters, time); the invite code.
- **Never collected:** name, email, phone number, contacts, location, IP address (rate limits use the participant id and
  the code, not the address). The participant id is random (`p-` + 20 characters), made on the person's own phone.
- **Safety:** a note is screened on the phone (the app's own screen, `screenBriefV11`) and again on the server. A note
  with a crisis or care word is never stored as text: only the flag (`crisis` or `care`) is kept, and the person sees
  Get help now.

## 5. Metrics and the verdict rule

The Simulation Board's metrics where a 3 to 4 week pilot can measure them (names and targets from the brain's metric
registry, Admin → Product goals): **felt better** (share of check-ins with now above before), **activation** (played
chapter 1 on the day of consent), **D7** (played a chapter on day 8 or later, among people 8+ days in), **chapters per
active week**. Plus check-in completion (check-ins ÷ chapters played), formats used, and the A-resp comparison.

**Felt better** uses the board's verdict rule as it was when this plan was registered (`pilotPlan.ts` `p`, rule version
1): more check-ins up than down, median change above 0, two-sided sign test p < 0.1. (The board moved to rule version 2
with p < 0.05 in J430; this pre-registered threshold does not move.) **Felt worse** is the mirror and needs the same evidence. Anything else reads "not clear
yet".

**Retention is now a co-primary on the board (J434, 20 Dec 2026).** The product owner decided that from Iteration 7th
the Simulation Board judges a change on mood **and** retention (rule version 3,
`docs/simulation/board/series-b/prereg/J434-rule-v3.md`); retention there is **chapters played per person**. The pilot
already records every chapter played with its time (§4), so the same count can be read per participant, and D7 and
chapters per active week stay as registered. Nothing in this plan's thresholds or its felt-better rule changes. What the
pilot does **not** capture yet for the board's retention measure, listed as decision D6 below and not built:

- **A fixed window.** Participants join on different days and the pilot has no journey end, so "chapters played" is only
  comparable within the same number of days after consent (for example the first 21 days).
- **Why a journey ended.** The board's count ends at a StateFlip, a stop after too many missed days in a row, or a
  safety pause. The pilot logs plays only: it does not log a chapter offered and missed, so a stop cannot be told from a
  person who was never reminded, and a crisis or care flag is not recorded as a pause of the plan.
- **A comparison.** Rule version 3 compares paired arms; the pilot is one arm, so its retention is descriptive (a
  baseline for the board's personas), not a verdict.

**Safety pauses are read per chapter played on the board (J438, 20 Dec 2026; open item O81 decided).** The product owner
delegated the choice to the lead ("the best, and in line with the business owner's goal"); the lead chose a rate: rule
version 3.1 guards **safety pauses ÷ chapters played** (per arm and seed), with the raw count shown beside it, because a
count rises whenever more people keep playing and so read a retention gain as harm. The clinical lead confirms it under
O79 (a note, not a blocker). For the pilot this changes nothing collected and no stop rule (§7): every care or crisis flag
still stops the person's plan on its own. If the pilot reports pauses, it reports both, the count and pauses per chapter
played, the latter only once a pause of the plan is logged (D6).

## 6. Thresholds: enough data to rank

Until all of these are met, the page shows **"n = X check-ins, too few to rank"** and no ranking:

- at least **150 answered check-ins** with a known lead AKP;
- from at least **10 participants** with **3 or more** such check-ins each;
- at least **14 days** after the first consent.

A lead AKP gets a row in the ranking only with **20 answered check-ins from at least 5 participants**. The Thompson
draw shown ("if it chose now") is one seeded draw among the ranked leads of a StateFlip, for illustration; nothing it
computes reaches the app.

The same numbers are constants in `src/admin/data/pilot/pilot.ts` (`PILOT_PLAN`); a test fails if this file and the
code disagree.

## 7. Stop rules

- **Any crisis flag:** the clinical lead is told the same day and reviews the safety route before anyone else is invited.
- **Two or more crisis flags in the pilot, or any harm reported:** pause the pilot (revoke every code) until the clinical
  lead and the business owner decide.
- **Felt worse** (more check-ins down than up, sign test p < 0.1) after 60 answered check-ins: pause and review.
- **A participant asks to stop:** their data is deleted the same day (Settings → Delete my data, or by their pilot id).
- The product owner or the business owner can stop the pilot at any time by revoking the codes.

## 8. Consent, privacy and retention

- One consent screen in plain words: what is collected, what is never collected, that this is not medical care, Get help
  now, how to stop and delete. Agreeing (18 or over) is a checkbox; nothing is sent before it.
- **Delete my data** sits in Settings while the person is in the pilot; it deletes every event of that id on the server,
  then the id on the phone. Deletions are counted (the count only).
- **Retention:** the data is kept for the pilot plus 30 days for the analysis, then deleted from the store. The export
  (pseudonymous ids only) is kept only as long as the analysis needs it and is never shared outside the team.
- **Reads are never open.** `/admin` has no sign-in (a known P0), so every read of the pilot's data needs the pilot admin
  token, checked on the server against `PILOT_ADMIN_TOKEN`, never built into the app; the admin page keeps it only in
  the tab's sessionStorage. Without the token or a KV store the endpoint stores nothing and says `configured: false`.
- Keys are scoped per deployment like `/api/config`, so staging never writes where production reads.

## 9. Analysis, written before the data

1. Report the stats as they land (participants, check-ins per day, completion, formats, flags).
2. Felt better / worse / not clear by the rule in section 5, once 60 check-ins are in, and again at the end.
3. When the thresholds in section 6 are met: the learning loop's ranking per StateFlip with each weight's 90% band, and
   the real person × lead spread against A-resp's ±0.61.
4. Feed the real spread back into the simulator as a new, labelled reality ("A-real"), and rerun Iteration 4th's
   comparison under it. A result under A-real is the first one that does not rest on our own assumption.
5. Report what did not work, as it lands. No threshold, rule or metric is changed after the first consent.

## 10. Decisions needed

- **D1 · Recruiting (product owner, business owner):** who is invited, how many per batch, when the first batch starts.
- **D2 · Clinical lead review:** the safety rule (the crisis and care words, Get help now, the stop rules) before go-live;
  and J423's question on the face and word check-ins (do they lose information we need for safety, and should the
  number stay on every check-in?).
- **D3 · Staging Vercel project:** set `PILOT_ADMIN_TOKEN` (a random string of at least 24 characters, shared only with
  the people who read the data) and connect a KV store (`KV_REST_API_URL`, `KV_REST_API_TOKEN`) if it is not connected.
- **D4 · The site lock:** participants need the staging password to reach `/pilot`. Share it with them, or decide to
  exempt `/pilot` and the check-in from the lock.
- **D5 · Randomised alternate (optional, later):** to learn which AKP helps causally, randomise each chapter between the
  plan's lead and its alternate. Changes the product; needs the clinical lead.
- **D6 · Retention as the board measures it (J434, open):** choose the window (for example chapters played in the first
  21 days after consent), and decide whether the pilot should log a chapter offered and missed, and a plan paused for
  safety, so a stop can be told apart. Not built; nothing is logged beyond §4 until decided.

## Amendments

- **19 Dec 2026 (J430), wording only, before any consent:** the "Decision behind it" paragraph said Iteration 4th
  showed that more AKPs make the result worse. That overclaimed: after the adversarial review of Iteration 4th and its
  pre-registered re-run it reads "no detectable difference". No threshold, metric or rule of this plan changed; the
  felt-better p stays 0.1 although the board's own rule moved to 0.05.
- **20 Dec 2026 (J434), a note only, before any consent:** the board's verdict rule version 3 makes retention (chapters
  played per person) a co-primary from Iteration 7th. §5 says what the pilot can already count and what it cannot (D6).
  No threshold, metric or rule of this plan changed.
- **20 Dec 2026 (J438), a note only, before any consent:** O81 decided: the board's safety-pause guard is a rate per
  chapter played (rule version 3.1), the count beside it; the clinical lead to confirm under O79. §5 says what it means for
  the pilot. No threshold, metric, stop rule or rule of this plan changed.
