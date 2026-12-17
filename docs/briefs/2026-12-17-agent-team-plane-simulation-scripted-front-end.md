# Business-owner chat — 2026-12-17 (night): chapters, AI agent team, plane simulation, front end vs backend

Relayed by the product owner (screenshots of a WhatsApp discussion between the product owner and the business owner). Understanding only; nothing built.

## Agreed / stated by the business owner

| # | Point |
|---|---|
| 1 | **Remove the chat (ask bar) under Profile / Me.** |
| 2 | **A chapter is an audiobook, not a video.** Made of images, script, voice, music — produced by the backend. The front end shows the chapters made inside a session "in a management way", so the user can follow and feels coached along the way. |
| 3 | **Video only on popular sessions** (those that get regenerated), to make the app feel high quality; video costs too much time and money initially. |
| 4 | **When the AI offers an audiobook:** not on every chat. First reasoning about the need with follow-up questions "as a real doctor would", then prepare a chapter audiobook to start the need → goal. The AI can also create an artistic image to inspire progress. |
| 5 | **AI chat = an AI agent team** with roles and responsibilities (doing actions, tasks), scored on who drives users most to chapter StateFlips. Examples named: a consulting/diagnosis agent (asks current condition like a doctor), reminders/notifications "right on time" agents, device/data-source agents. |
| 6 | **"Change this session" sheet** (Visual / Sound / Movement… "Based on your diagnosis", "+3% expected", Why?): the user gets inspired to choose from AI recommendations = AKPs, in high context of the current chapter build-up. Items shown today ("Increase yellow") are dummy; real ones are dynamic context commands. |
| 7 | **The core gap: "we've done a good job until chapter 1, then nothing more happens."** No guidance/coaching for chapter 2, no insights from chapter 1 as a hook. The AI chat must guide here. |
| 8 | **Coach + doctor model:** "When I go to a doctor or coach they run me all the way to the StateFlip; our AI must mimic this." Example: user says "I'm already ok" → AI checks device data; options: (1) finish the session to accomplishment, (2) "there is an improvement we can do… here is a way to win this". |
| 9 | **Agent team needs chapter plans across Mood → Habit → Skill** milestones, with strategies and tactics to win them toward the StateFlip, utilised by features in the app. |
| 10 | **Insights inside the chat** like a coach ("Slow breathing helps you most" with bars; "Less coffee, better sleep" cards from the About → Insights tab) — appear in chat, then the AI says "let's keep this and add X to the next chapter". Data sources nudge in chat ("your data sources are not connected… link here"); after connecting: "we could add zen meditation because of your sleep patterns". Insight boxes pop up and go away — fluid, natural, inside and between chapters. Expect 20–30 such inputs along the way to a StateFlip. |
| 11 | **Plane simulation model** must figure out scope, amount and effectiveness of actions inside the Mood / Habit / Skill milestones; e.g. StateFlip X = 18 chapters × 5 actions = 90 actions; "if the AI brain predicts 25 chapters, how many actions between them, what they are, how outlined". "Each chapter instance needs actions." Every simulation improves the AI brain. |
| 12 | **Free text vs choices:** the business owner says random input is key ("user has to express"; standard in all AI apps); the product owner explained the MVP front end can only follow programmatic choices. Both agreed: **dynamic logic needs a backend**; with a prompt-engineering team after MVP validation. |

## Product owner's positions (agreed by the business owner: "Cool", "Great")

- **The plane simulation runs in an AI environment (an artifact or chat session), not in the front end.** The front end only shows a **scripted process** — "a film, not a live conversation".
- **Script one full story** in the front end, e.g. "Less coffee, better sleep": it shows up in the chat, then continues inside and between chapters from Mood to Habit to Skill — feels real in a demo as long as the script is followed; live once the backend exists. Too much scripting in the front end hurts code quality.
- **Output for the business owner: a report for every progress / iteration with clear UI/UX components** (prototypable). Example: iteration 1 — 100 users with persona "under 45" find it hard to talk to the AI, score 4/10 → AI helps fix the AKPs → iteration 2 — same 100 users score 6/10.
- Naming: **"actions"** — each chapter instance needs actions.
- Next sprint will be heavy.

## Implications for our work (not decided)

- Simulation Alpha (O69) = a AI-environment simulator with iteration reports, not app code.
- Front end: one scripted end-to-end story (chapter 1 → insights in chat → chapter 2 … Mood → Habit → Skill), extending the v14 prototype scenario graph.
- Remove the ask bar on Me (v14).
- Sessions show their chapters as a followable list ("management way").
