/**
 * Admin page help (U189, J252): the text behind the header's "Help" drawer.
 * The product owner found many admin elements confusing for a new user, so
 * every page gets a plain explanation one tap away instead of more text on
 * the page itself. Pages without an entry fall back to their sidebar hint
 * plus the general part, so nothing opens empty.
 *
 * Plain data, kept out of the component so it can be tested.
 */
export interface PageHelp {
  /** One or two sentences: what the page is for. */
  what: string
  /** How to read or use it, step by step. */
  how?: string[]
  /** Words on the page that need a meaning. */
  terms?: [term: string, meaning: string][]
  /** What is real and what is sample, or a common trap. */
  note?: string
}

/** Shared by every page: the admin's own furniture. */
export const GENERAL_HELP: [string, string][] = [
  ['Updated <date>', 'When this site was last deployed. If it is older than a change you expect, the deploy has not finished yet, or the app is waiting for you to tap Reload.'],
  ['Data is mock', 'There is no backend yet. Every number is sample or simulated unless the page says it was measured.'],
  ['Done · Partly · Missing', 'Green = works today, amber = exists in part, grey or red = not built yet.'],
  ['AKP', 'A building block of knowledge the AI uses: a technique, a voice style, a music mood, a brand message.'],
  ['StateFlip', 'The product promise: one bad state turned into a good one, e.g. "can’t sleep" → "sleeps well".'],
  ['Chapter', 'One short audio session on the way to a StateFlip. Several chapters make one flip.'],
  ['Staging / Production', 'Staging is the rehearsal site where new work lands first; production is what everyone sees.'],
]

export const PAGE_HELP: Record<string, PageHelp> = {
  '/admin': {
    what: 'The front door of the admin: where the work is and which figures are sample data.',
    how: ['Open a section in the left menu (on a phone: the ☰ button).', 'Start with AI brain → Dictionary if a word is unfamiliar.'],
  },
  '/admin/command-center': {
    what: 'The one screen for “what is the smallest set of features that reaches the MVP targets, and how close are we?”, with the AKPs each feature needs.',
    how: ['Read the summary first, then the targets.', 'Move the effort budget and the weights: the set, the curve and the AKP counts recompute.', 'Each chosen feature shows how many AKPs are behind it, how many are in the Foundation 1,000 and how many are reviewed.'],
    note: 'Simulated: lifts are the AI brain’s assumptions and buyer-agent runs. The business owner’s figure is 10,087 AKPs; the catalogue holds 4,058.',
  },
  '/admin/akp-insights': {
    what: 'Which AKPs drive the sleep StateFlip (25 → 85): what it takes one person, what each AKP adds to the score, how many AKPs a chapter uses across script, voice, music, image and video, how the mix moves across the chapters, and how the AI Judge would pick and find synergies.',
    how: ['Read the outcome tiles first: listening time, days, chapters, cost and chance, all from the one model.', 'The top drivers list ranks AKPs by the score points credited to them; tap Show all for every AKP.', 'In the causal network, press play or drag the slider: the active AKPs and their links move from mood to skill. Filter by media or layer; the list under it says what each AKP adds in that chapter.'],
    terms: [['Points', 'Sleep-score points a chapter adds (its uplift), shared among that chapter’s AKPs by role.'], ['Phase', 'The chapter stage: Mood, Habit or Skill (proposed name; other pages say causal layer).'], ['Underused', 'An AKP used in fewer than 5 chapters.'], ['AI Judge', 'The future backend part that picks AKPs per slot and learns from check-ins.']],
    note: 'Modelled: the split of each chapter’s uplift among its AKPs is an assumption until real check-ins exist. Only sleep has AKPs planned per chapter. Video is 0 because sleep chapters are audio-first.',
  },
  '/admin/akp-3': {
    what: 'AKP 3.0, the final AKP structure: proposal 2.1 after a red-team roast. Every AKP in one tier (core, extended or dormant), with its 3.0 id and name, an evidence level and a review state, and the findings that led to each change.',
    how: ['The four figures at the top are the headline; the gold bar under them is the tier split. Each function keeps one colour and icon across the page.', 'Tap a before/after card or a concern card for the full text in a drawer; a concern’s pill says fixed or partly.', 'Open a function in Structure for its dimensions; the gold part of each bar is the core.', 'Tap a red-team finding (coloured by severity) for its evidence and the fix applied.', 'The AKPs page lists every AKP with its 3.0 id and filters for tier and evidence; the older ids are in each drawer.'],
    terms: [['Core', 'Used by a chapter, the StateFlip route, his wired-in workbook rows, a StateFlip’s chapter kit, or a function’s floor of 20.'], ['Dormant', 'Kept but not offered: superseded, no link in or out, or a media AKP nothing uses.'], ['Evidence-backed', 'Names a published source on the AKP itself. None does yet.'], ['Phase', 'A chapter’s stage: Mood, Habit or Skill. Layer is only an AKP’s depth.']],
    note: 'A view over the live catalogue: the data keeps its old ids and names, and nothing here is reviewed yet.',
  },
  '/admin/akp-explorer': {
    what: 'Every AKP in one place, three ways: a graph you can filter (Graph explorer), a health check of the whole catalogue (Health monitor), and how the catalogue grew to its size (Version history).',
    how: ['Graph explorer: pick media, layers, functions, source, how many StateFlips an AKP serves, and connection types; the tiles and the graph follow. Save snapshot keeps the filter set in this browser; Restore brings it back.', 'In the graph (computer), colour is the media and shape the layer; drag from one AKP to another to link them, click one to read or edit it. On a phone the graph is a list with the same filters.', 'Health monitor: each check says how many AKPs fail it, good / warning / critical; Show the AKPs lists them.', 'Version history: the dated steps, a comparison of two versions by function and layer, and one AKP’s ids from old to new.'],
    terms: [['Cross-modality link', 'A link between two AKPs of different media, e.g. a script block that drives a music block.'], ['Underused', 'A media AKP serving one StateFlip or none and used in no planned chapter.'], ['Orphan', 'An AKP with no link in or out.'], ['Evidence', 'The AKP’s signal: the science named in the sheet or how its effect would be read.'], ['Prepared · not live', 'Work waiting for your approval; nothing in the catalogue has changed.']],
    note: 'Every count is computed from the catalogue as it is now, with the admin’s edits. The graph draws at most 60 AKPs, the most linked inside the filters. No AKP has been reviewed yet.',
  },
  '/admin/big-picture': {
    what: 'The business owner’s vocabulary drawn as one system: AKP, Definition, chapter, StateFlip, tournament, score, layer and dimension.',
    how: ['Read top to bottom: one sentence first, then each word, then the whole system.', 'Each colour stands for one idea and stays the same in every section.'],
    note: 'The sleep score’s start (25), target (85) and pace are planning assumptions, not measured.',
  },
  '/admin/interaksi': {
    what: 'Every answer the chat can give, grouped by what the person needs. The page is drawn from the same list the chat picks from, so it cannot describe something the chat does not do.',
    how: ['Type a sentence in "Try a sentence" to see which answer it gets and the words that decided it.', 'Each preview is the real card on an example person. Tap it: nothing you do here is kept, and pages made here say Example.', 'Under each answer: when it appears, when it must not, what it uses, whether AI is needed and the tests that hold it.'],
    terms: [['Works now', 'It does what it says in design v18 on staging.'], ['Example only', 'It shows how it would look; the result is not real.'], ['Not yet', 'Not built, with what it waits for.']],
    note: 'Set rules, not AI. On 68 new sentences the rules gave a right answer to 44, said they did not understand 17 and were wrong on 7.',
  },
  '/admin/wellness-simulator': {
    what: 'If a person with these criteria comes, what will they get from Aurelia: the StateFlips, the AKPs, the chapter plan, the journey, the media and a draft sound script per chapter, a simulated outcome and the safety notes. Version 2 adds the media and the script.',
    how: ['Pick a persona preset or change any field; everything below updates at once.', 'Tap an AKP for why it was picked. Excluded AKPs are listed with the reason.', 'The phone shows the first session card the person would see.', 'Media and sound script: the first three chapters are open, the rest fold away. Each shows the voice, music, ambience and image, a timeline of the four lanes, and a timestamped draft script; Copy script and Download .txt export it.', 'Reference sound plays the bed the catalogue sessions play over. It is bundled with the app; the real audio is generated by the backend.'],
    terms: [['Core first', 'Core AKPs are offered before extended ones; dormant ones never.'], ['Draft plan', 'Only sleep has a chapter template today; other StateFlips are planned from the chapter model and marked draft.'], ['Draft template script', 'Lines built from the practice AKP name and description and fixed templates per segment (arrival, core practice, integration, close), then adjusted for the safety flags. Not final AI-generated content.']],
    note: 'Deterministic: the same criteria always give the same result. Outcomes are simulated, not measured. The safety rules, tempos, keys and script templates are ours, to review with a wellness lead.',
  },
  '/admin/roadmap': {
    what: 'Our proposed path from today’s prototype to a product real people use and pay for: four phases, each ending in a go / no-go gate.',
    how: ['Start with "Where we are today", then pick a view from the switcher; the address remembers it, so a link opens the same view.', 'Timeline: four swimlanes with the critical path outlined, a gate at the end of each phase with its earliest and latest week, and the worst-case branches below. On a phone it reads top to bottom. Tap a phase or a branch for the detail.', 'Phases gives each phase in depth (deliverables, gate KPIs, team and hiring, budget, what we will not do); Marketing the go-to-market; Risks and branches the decision tree; Milestones what ships each month and what it waits for; Metrics the targets per phase.', 'Aurelia Pro, the corporate wellness track, is the fifth lane: its own gate at each phase end, a card per phase under Phases (tap for offer, buyer, pricing, sales motion, gate KPIs, dependencies, team and budget, and the HR dashboard mock plan), B2B go-to-market under Marketing, its worst cases under Risks and its seat targets under Metrics.', 'Export PDF (next to the title) opens the whole roadmap as a report for the business owner: print it or save it as a PDF. Milestones and Metrics each have a Download CSV that opens in Excel or Google Sheets.'],
    terms: [['Gate', 'A go / no-go decision at the end of a phase, with its rule set in advance.'], ['Seat activation', 'Of the seats an employer invites, the share used within 30 days. HR sees shares for groups of 10 or more, never a person.'], ['Design partner', 'An early employer that pilots Aurelia Pro free in exchange for feedback and a case study.'], ['Branch', 'The contingency path we take if a gate’s worst case happens.'], ['Critical path', 'The chain of work where a week late is a week late at the gate.']],
    note: 'Durations are ranges and the timeline draws their middle. Funnel targets are the Business funnel’s own; headcounts are assumptions, not hires.',
  },
  '/admin/feature-review': {
    what: 'A simulated review of every consumer app feature, existing and recommended: where it lives, the problem, persona scores with reasons, a spec, and its impact on a product goal from 2,000 simulated draws, with mockup plans for the top features and a printable report.',
    how: ['Statistical impact maps each feature’s mean uplift against effort, shows its range across the draws and adds the top features up per goal.', 'Every feature, ranked by impact: today’s value, the expected value with its likely range, the effect and the chance of reaching the target. Tap a feature for its screens, versions, persona reasons, spec, sensitivity and mockup.', 'Mockup plans sketch the top features as phone wireframes with numbered callouts and a flow; where design v9 already has it, a real screenshot.', 'Export PDF opens the report for the business owner; print it or save it as a PDF.'],
    terms: [['Uplift', 'The assumed change to a goal, in percentage points.'], ['Likely range', 'The 10th to 90th percentile of the simulated draws.'], ['Effect size', 'Cohen’s h between today’s value and today’s value plus the mean uplift: under 0.2 is very small.'], ['Sensitivity', 'Which assumption moves the expected value most.']],
    note: 'Simulated, not real users. Scores are our judgement; targets are the product goals’ closed pilot targets; uplifts, the simulated → real gap and effort are assumptions.',
  },
  '/admin/brain-dashboard': {
    what: 'The AI brain in one view. It leads with how ready the AI brain is for the real market, then shows what blocks it and the main counts behind it.',
    how: ['The ring is real-market readiness: what works with real people or real data. The bar beside it is design maturity: what exists as a design, a model or a simulation.', 'Each of the ten tiles is one dimension. The big number is real and the faint bar is design. Tap a tile to see its indicators, how each is computed, our judgement where data cannot decide, and what would raise it.', '"What blocks the market" lists the work that would move real readiness most. The points come from rerunning the model with that work done.', 'The tiles under "Everything at a glance" open their pages. The "i" explains the method.'],
    terms: [['Real', 'Works with real people or real data.'], ['Design', 'Exists as a design, a model or a simulation.'], ['Judgement', 'Our own score where the data cannot decide, always shown with its reason.']],
    note: 'Most indicators are computed from the live data. Weights and judgement scores are ours, kept in one config and reviewed whenever the AI brain changes.',
  },
  '/admin/ai-speed-quality': {
    what: 'Whether one personal session can be made in 30–60 seconds at streaming-level sound quality, and what it costs: the pipeline per session, the latency budget per step, the suppliers that fit, caching, the quality bars and the fallback.',
    how: ['Read the four key facts: time to a ready session (P50 and P95), time to the first audio heard, and cost per session.', 'Switch configuration to compare Fast, Balanced and Premium. In the bar chart the solid bar is P50, the faint bar P95, the dashed line the 60 s ceiling; outlined steps are the critical path.', 'Suppliers lists the API Hub’s suppliers fastest first, with the cost of a 10-minute chapter.', 'Quality bars, the voice rubric and the QA checklist define what a session must pass; Fallback says what plays when the budget is missed.'],
    note: 'Modelled. A few latencies are vendor claims (linked); the rest are our assumptions until measured. Costs come from the Cost report’s model. No supplier is called.',
  },
  '/admin/champions': {
    what: 'The AKP tournament’s winners: for every StateFlip and slot (practice, voice, music, image), the AKP with the best evidence-weighted simulated uplift, its effectiveness and its challengers.',
    how: ['Key facts: how many champions, how often a champion beats its closest challenger, how often it tops the whole field, and how many slots had only one candidate.', 'Top champions per slot lists the clearest wins; tap one for why it won.', 'Every champion is the full list; pick a slot to filter, tap a row for the challengers.'],
    note: 'Simulated on the model, not measured on people. The prototype’s 127 champions at 94% are shown beside ours only for comparison.',
  },
  '/admin/api-hub': {
    what: 'Every AI model supplier we price, per task (script, voice, music, image, video, analysis, embeddings), and the AI-model tournament (A47) that would pick between them, as a simulation.',
    how: ['Each tile is one task: what it does in our pipeline, how many suppliers, the planned default with its cost per chapter, and the status counts. Tap a tile for its suppliers.', '"All suppliers" lists every supplier by task with vendor, price and status; tap a row for its source, pipeline step and integration checklist.', '"Who uses what" shows which function uses each task as coloured dots; Matrix opens the table and each use in words.', 'The tournament card shows each task’s champion and its cost per chapter; Open simulation and move the quality vs cost slider to see the champions and costs change. The "i" explains the statuses and figure labels.'],
    note: 'No supplier is connected yet. Quality scores are assumptions; prices are list prices; costs are computed with the Cost report’s model.',
  },
  '/admin/dictionary': {
    what: 'Plain meanings of every word used across the admin.',
    how: ['Search, or switch between By topic and A–Z.', 'Each row has one line and an everyday example; tap it for the full meaning and where it is used.'],
  },
  '/admin/predictions': {
    what: 'Product, Wellness and Business forecast the same way: a range for each roadmap phase, what drives it and the chance of reaching each target. Then which features raise that chance, and what 1,000 sessions buy.',
    how: ['Read the four key facts first.', 'In each forecast row the coloured bar is the likely range, the dark tick the most likely value and the dashed line the target; tap a row for its drivers.', 'Tick features in the selector to see the chance change.', 'Per 1,000 switches between our model and the business owner’s plan.'],
    terms: [['Simulated', 'From buyer or persona agents, or the StateFlips model: synthetic people, not real ones.'], ['Chance', 'The share of 2,000 simulated draws in which the target is reached.'], ['Session', 'One chapter played.'], ['StateFlip won', 'A person who reaches the good state.']],
    note: 'Targets come from Product goals. Nothing here is measured on real people; the simulated → real gap and the feature uplifts are our assumptions.',
  },
  '/admin/ai-brain': {
    what: 'Everything the AI knows, in one picture: the five functions (Wellness, Product, Business, Brand, Analysis), their targets, and how far each target is reached.',
    how: ['Read the top line first: it says how many StateFlips and AKPs exist.', 'Each card links to the page with the detail.'],
    note: 'The share of a target reached is a model estimate, not measured on users.',
  },
  '/admin/akps': {
    what: 'The full AKP catalogue: every building block the AI can use, with search, filters and download.',
    how: [
      'Use the filters (Function, Dimension, Layer) to narrow the list; the count updates as you go.',
      'Tap a row to see the AKP in full: what it is, where it came from, and what it links to.',
      'Download gives the current filtered list as Excel or CSV.',
    ],
    terms: [
      ['Universal ID', 'The new name, e.g. WL-MET-012 = Wellness · Method · number 12. Old IDs are kept beside it.'],
      ['Function', 'Wellness (makes the session), Product, Business, Brand (sells Aurelia), Analysis (reads signals).'],
      ['Layer', 'How deep the block sits: Outcome → Mechanism → Method → Technique → Skill, plus Person context and Signal.'],
      ['Foundation 1,000', 'The first thousand AKPs to build with, marked with a star.'],
    ],
    note: 'Nothing old was deleted: 3,106 original AKPs plus 952 imported (PathAtlas and the Brand workbook).',
  },
  '/admin/akp-proposal': {
    what: 'Proposal 1.0 for how AKPs should be organised: before on the left, after on the right.',
    how: ['Read each row left to right: today → proposed.', 'Answer or comment in chat; nothing changes until it is agreed.'],
  },
  '/admin/akp-proposal-2': {
    what: 'Proposal 2.0: what changes on top of 1.0. The left side is exactly 1.0, the right side is 2.0.',
    how: ['Read before → after per row.', 'The tree shows each function as branches with their AKPs.', '"Details" at the bottom holds the full glossary and every tree.'],
    terms: [['B2C / B2B / B2B2C', 'Who buys: a person, a company, or a person through a partner (clinic, insurer). They sit inside Business.']],
  },
  '/admin/akp-proposal-2-1': {
    what: 'Proposal 2.1: what changes on top of 2.0. Before is exactly 2.0, after is 2.1, in the same frame.',
    how: ['Before → after: same headline, level chain, four trees and Analysis; each tree says deeper, changed or unchanged.', 'Wellness: tap a dimension or a layer to fold it; each sub-branch shows 3 real AKPs.', 'Business: 18 dimensions we drafted until his own list arrives; counts are today’s Business AKPs.', 'The last section holds a message ready to copy.'],
    terms: [['Slot', 'A gap in the prompt template ({score}, {lead_akp}…) refilled for every person and chapter.']],
  },
  '/admin/stateflips': {
    what: 'All 125 StateFlips: the bad state, the good state, and how a person moves between them. Sleep is worked out in full.',
    how: ['Pick a StateFlip to open it.', 'The score line shows the start (bad) and the target (good); X, Y and Z are the steps on the way.'],
    terms: [['Mood · Habit · Skill', 'The three stages a person passes: feel better now, do it regularly, then do it on their own.']],
  },
  '/admin/chapters': {
    what: 'What one chapter is: its layers, how long it takes, what it costs, and the Coach Planner that schedules chapters.',
    how: ['Read the time model: minutes per chapter, how often it is repeated, days to the flip.', 'The planner shows up to three StateFlips in parallel and re-plans after each check-in.'],
    note: 'Days and costs are model estimates.',
  },
  '/admin/session-builder': {
    what: 'How one session is made, step by step: Meta → Path → Script, then Voice → Music → Image → Video → Assembly.',
    how: [
      'Summary shows how many steps are finished; Detail lists each step with its status.',
      'The worked example is chapter 1 (or 7) of the sleep StateFlip.',
      'Wellness / Brand switches between a healing session and marketing content.',
    ],
    terms: [['Production Brief', 'The one instruction the backend will receive to produce a session: script, voice, music, image and timing together.']],
    note: 'Most media steps are Partly or Missing because there is no backend yet.',
  },
  '/admin/therapeutic-funnel': {
    what: 'Per StateFlip: how many people have the problem, reach the flip, and stay well, with where they drop off.',
    how: ['Read top to bottom; the biggest drop is the first thing to fix.'],
    note: 'Simulated numbers.',
  },
  '/admin/personas': {
    what: 'Made-up research people the simulated tests run on. Not real users.',
    how: [
      'The set switch picks the people. On staging it opens on set v5: 1,000 people made from the business owner\'s Audience CNN clusters. Set v4 (1,000 from our life situations) is unchanged.',
      'Read “What changed from v4” first: the same six measures for both sets.',
      'Filter people by segment, cluster or area; tap one for every field, each marked his, ours or computed. “Clusters → people” shows how many people each cluster got.',
    ],
    terms: [
      ['Fallback', 'No word in the cluster matched a StateFlip, so the person gets the most common StateFlip of the cluster\'s area.'],
      ['Placed in', 'The type his 15 onboarding questions put the person in, by our rule; it must equal the cluster\'s own type.'],
    ],
    note: 'Assumption until the business owner answers: his clusters are the targeting layer and people are made from them.',
  },
  '/admin/user-journey': {
    what: 'The moments in a day when people reach for Aurelia, and what serves each moment.',
    how: ['Use "Guide" on the page for a short tour.'],
  },
  '/admin/business-funnel': {
    what: 'How many people get from first visit to paying, step by step.',
    how: ['Use "Guide" on the page for a short tour.'],
    note: 'Simulated numbers.',
  },
  '/admin/healing-map': { what: 'Which building blocks help which state, and how the map learns from check-ins.' },
  '/admin/reports': { what: 'Every report in one place, and the loop from sources to decisions.', how: ['Tap a report card to open it; tap any number to see where it comes from.'] },
  '/admin/reports/buyer-agent': {
    what: 'Would simulated buyers pay, and at what price.',
    how: [
      'The v1 / v2 switch at the top picks the model. v1 is every buyer test up to test 9, unchanged; ?v=1 opens it.',
      'v2 makes 975 buyers (195 Audience CNN clusters × 5 personas) with a problem StateFlip, time a day, an emotional state from doubtful to trusting and a price anchored on Calm, Headspace and Waking Up.',
      'Read “What changed from v1” first, then the price test, offers, objections and the ranking by margin × likelihood. Every assumption is labelled ours or source.',
    ],
    terms: [['Margin × likelihood', 'Chance to buy × (a year of revenue − the cost of serving one StateFlip), averaged over the buyers.']],
    note: 'AI-simulated buyers, not real customers.',
  },
  '/admin/reports/ux-feedback': { what: 'What the feedback group says about the app, grouped by theme.' },
  '/admin/reports/combination': { what: 'Journey, personas and buyer results read together, to find where they agree.' },
  '/admin/reports/cost': { what: 'What one user costs to serve (AI, voice, music, image), and the cost per StateFlip.', note: 'Supplier prices are list prices; usage is modelled.' },
  '/admin/reports/b2b2c': { what: 'Which partner channels (clinics, insurers, employers) to test first, and why.' },
  '/admin/reports/competitor-research': {
    what: 'Deep 2025–2026 competitive intelligence across 4 wellness arenas (8 rivals vs Aurelia), including macro retention benchmarks, positioning map, 4-pillar capability matrix, and A4 PDF export.',
    how: ['Filter competitors by arena or inspect the 2×2 whitespace quadrant.', 'Click Export PDF in the top right to open the print-ready A4 executive report.'],
    note: 'Public company disclosures, pricing audits, and published 2025–2026 market reports.',
  },
  '/admin/reports/competitors': { what: 'Calm, Headspace and Waking Up compared with Aurelia: where we differ, where we are behind, what to borrow.', how: ['Read the summary first; scroll the table sideways on a phone.'], note: 'Public information; company figures are their own claims or estimates.' },
  '/admin/reports/metrics': { what: 'Every number used in the reports, traced to its data and formula, so any figure can be checked.' },
  '/admin/versions/v6': {
    what: 'Design version 6 of the app, before → after: Data sources as one list, and Progress analytics.',
    how: ['Compare each pair of screens; reply in chat with what to keep or change.'],
    note: 'v6 is on staging only.',
  },
  '/admin/versions/v7': {
    what: 'Design version 7 of the app, before → after: the Coach Planner.',
    how: ['Compare each pair of screens; reply in chat with what to keep or change.'],
    note: 'v7 is on staging only.',
  },
  '/admin/changelog': {
    what: 'Unified visual Changelog for every design release (v13, v10, v9, v8, v7, v6), with live before/after comparisons and interactive UI state screenshots.',
    how: ['Use the version pills at the top to switch between releases.', 'On v13, inspect every UI state visually or click Export PDF to save an A4 review brief.'],
    note: 'Staging only.',
  },
  '/admin/versions/v13': {
    what: 'Design version 13 visual before/after review with live 402×874 mobile UI state screenshots, rationale, UX impact, and market validation lift.',
    how: ['Scroll through each workstream’s visual UI states or jump directly to the live routes.', 'Click Export PDF to save a clean light-mode A4 visual brief.'],
    note: 'v13 is on staging only.',
  },
}

/**
 * U204 (J283): the operations modules (People and safety, Content, Money, AI
 * and platform) are sample data for a backend that does not exist. Their help
 * fell back to the sidebar hint alone ("Every account and its activity"),
 * which read as if the accounts were real; it now says so.
 */
export const SAMPLE_PAGES = new Set([
  '/admin/users', '/admin/roles', '/admin/moderation', '/admin/compliance', '/admin/audit',
  '/admin/sessions', '/admin/challenges', '/admin/notifications', '/admin/outcomes',
  '/admin/revenue', '/admin/pricing', '/admin/payments', '/admin/coins',
  '/admin/ai', '/admin/cockpit-rules', '/admin/signal-sources', '/admin/experiments', '/admin/settings', '/admin/back-office',
])
export const SAMPLE_NOTE = 'Sample data: there is no backend yet, so no account, payment, request or result on this page is real.'

/** The help for a path: its own entry, else the sidebar hint (with the sample-data note on operations pages). */
export function helpFor(pathname: string, hint?: string): PageHelp | null {
  const path = pathname.replace(/\/+$/, '') || '/admin'
  if (PAGE_HELP[path]) return PAGE_HELP[path]
  if (!hint) return null
  return SAMPLE_PAGES.has(path) ? { what: hint, note: SAMPLE_NOTE } : { what: hint }
}
