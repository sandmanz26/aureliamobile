// Element versions (U194, J264): one registry of what version each main admin
// page or section is on, when it changed, which update did it, and what came
// before, so the business owner can see "what was the previous one, what is
// the newest" on the element itself. Filled from docs/UPDATE-LOG.md; a new
// update to a listed page adds a line at the top of its history here.
//
// Version numbers are ours: v1 is the page as first shipped, each later
// update that changed what the page shows is the next number. Where a page
// has its own named versions (AKP proposal 1.0 / 2.0, design v6 / v7) the
// entry links to the other one instead of inventing numbers.

export interface VersionStep {
  version: string
  /** ISO date of the update (YYYY-MM-DD). */
  date: string
  /** The update-log id, e.g. U193. */
  uid: string
  /** One line: what changed. */
  change: string
}

export interface ElementVersion {
  /** A route (/admin/personas) or a section id (personas.audience). */
  key: string
  name: string
  /** Newest first; [0] is the current version. */
  history: VersionStep[]
  /** Another page that holds the previous (or next) version, where one exists. */
  related?: { label: string; to: string }[]
}

export const ELEMENT_VERSIONS: ElementVersion[] = [
  {
    key: '/admin/predictions',
    name: 'Predictions',
    history: [
      { version: 'v1', date: '2026-12-10', uid: 'U251', change: 'Product, Wellness and Business forecast over the roadmap phases with ranges, drivers and the chance of each target; every feature ranked against the targets with a pick-and-see selector; cost and output per 1,000 sessions, StateFlips and sign-ups.' },
    ],
  },
  {
    key: '/admin/reports/buyer-agent',
    name: 'Buyer agent report',
    history: [
      { version: 'v2', date: '2026-12-04', uid: 'U197', change: 'Buyer agent v2: 195 clusters × 5 personas with a StateFlip, time, emotional state, anchored price, three offers and margin; a v1 ↔ v2 switch and “What changed from v1”.' },
      { version: 'v1', date: '2026-11-24', uid: 'U116', change: 'Buyer agent report: every buyer test (1 to 9 by U164) with inputs, results and decisions.' },
    ],
  },
  {
    key: '/admin/personas',
    name: 'Personas',
    history: [
      { version: 'v6', date: '2026-12-08', uid: 'U224', change: 'Reading pass: who they are first (four key facts, four people to open), the long description behind a disclosure, more room in the Audience CNN tree, “What changed from v4” as a labelled table.' },
      { version: 'v5', date: '2026-12-04', uid: 'U206', change: 'Persona set v5 (staging, the default there): 1,000 people made from his 195 Audience CNN clusters, with onboarding answers that place each back in its type, states, StateFlips and a buyer side; a v4 ↔ v5 switch and “What changed from v4”.' },
      { version: 'v4', date: '2026-12-04', uid: 'U194', change: 'Audience CNN on top: his segments → persona clusters → behavioural states, onboarding and scripts, with our draft mapping.' },
      { version: 'v3', date: '2026-11-29', uid: 'U162', change: 'The 12 Wellness Identity dimensions and a mindspace per persona shown on the page itself.' },
      { version: 'v2', date: '2026-11-25', uid: 'U134', change: 'Persona set v4: 1,000 seeded people from cited figures (sets v1 and v2 kept).' },
      { version: 'v1', date: '2026-11-18', uid: 'U096', change: 'First Personas page: 300 synthetic personas, role-play prompts and panels.' },
    ],
  },
  {
    key: 'personas.v5',
    name: 'Persona set v5',
    history: [
      { version: 'v1', date: '2026-12-04', uid: 'U206', change: 'First version: 1,000 people allocated over his 195 clusters by segment share, Entropy Gain and Utility Index; his states for 21 clusters, drafted ones (ours) for the rest.' },
    ],
  },
  {
    key: 'personas.audience',
    name: 'Audience CNN',
    history: [
      { version: 'v1', date: '2026-12-04', uid: 'U194', change: 'His workbook imported: 33 segment types, 195 clusters (215 rows), 139 behavioural states, 15 onboarding questions, 11 script examples.' },
    ],
  },
  {
    key: '/admin/akps',
    name: 'AKPs',
    history: [
      { version: 'v7', date: '2026-12-04', uid: 'U204', change: 'Foundation 1,000 review count no longer counts a replaced draft as reviewed (0, not 1); the Tree view text drops "staging only".' },
      { version: 'v6', date: '2026-12-04', uid: 'U190', change: 'Graph StateFlip picker as group → StateFlip; panning no longer crashes; the rail matches ?family.' },
      { version: 'v5', date: '2026-12-04', uid: 'U184', change: 'PathAtlas and Brand workbook rows as AKPs on both sites (4,058 in all); Tree view on staging, on production since U200.' },
      { version: 'v4', date: '2026-12-03', uid: 'U181', change: 'One universal naming on every AKP (e.g. WL-MET-012), Function → Dimension → Layer.' },
      { version: 'v3', date: '2026-11-28', uid: 'U150', change: 'Catalogue 1,046 → 3,106 across Wellness, Product, Business and Brand.' },
      { version: 'v2', date: '2026-11-28', uid: 'U149', change: 'Editable AKPs and the AKP graph (add, edit, link, revert).' },
      { version: 'v1', date: '2026-11-27', uid: 'U141', change: 'First draft catalogue of 1,046 AKPs (637 from his workbooks).' },
    ],
    related: [{ label: 'AKP proposal 2.0', to: '/admin/akp-proposal-2' }],
  },
  {
    key: '/admin/akp-proposal',
    name: 'AKP proposal 1.0',
    history: [
      { version: '1.0 (simpler)', date: '2026-12-02', uid: 'U177', change: 'Made short: Before → After at a glance, what stays, D1–D7; the rest in one Details.' },
      { version: '1.0', date: '2026-12-02', uid: 'U174', change: 'The proposal: 4 functions + Analysis, one 8-field AKP, 16 build steps → 8.' },
    ],
    related: [{ label: 'Newer: AKP proposal 2.0', to: '/admin/akp-proposal-2' }],
  },
  {
    key: '/admin/akp-proposal-2',
    name: 'AKP proposal 2.0',
    history: [
      { version: '2.0', date: '2026-12-04', uid: 'U184', change: "BEFORE is exactly 1.0's AFTER; Business segments inside every Business branch." },
      { version: '2.0', date: '2026-12-03', uid: 'U179', change: 'Before = 1.0, after = 2.0 with his 2–3 Dec feedback (naming, knowledge trees, Brand media).' },
    ],
    related: [{ label: 'Newer: AKP proposal 2.1', to: '/admin/akp-proposal-2-1' }, { label: 'Previous: AKP proposal 1.0', to: '/admin/akp-proposal' }],
  },
  {
    key: '/admin/akp-proposal-2-1',
    name: 'AKP proposal 2.1',
    history: [
      { version: 'v2.5', date: '2026-12-04', uid: 'U207', change: 'Visual pass: section titles answer his five questions (Business 18, Script 1,147 in 4 layers, inside Music/Image/Video/Voice, 9 prompt slots, script and video build); one colour per function, layer and diff mark; icons per section, function, media and build step; long text behind More.' },
      { version: 'v2.4', date: '2026-12-04', uid: 'U204', change: 'No file name in the Business mapping note.' },
      { version: 'v2.3', date: '2026-12-04', uid: 'U205', change: 'The page is the proposal: Q&A block removed; before → after like-for-like (26 → 39 dimensions, + Sub-branch level, each tree marked deeper / changed / unchanged); Build and Defaults moved below as reference.' },
      { version: 'v2.2', date: '2026-12-04', uid: 'U201', change: 'Reads on a phone: the AFTER card shows each answer inline (Wellness accordion, Business chips, build flow, defaults), BEFORE folds to one line; example script for sleep chapter 7.' },
      { version: 'v2.1', date: '2026-12-04', uid: 'U199', change: 'His four questions answered: Wellness third level, 18 drafted Business dimensions, how a session is built, our defaults.' },
      { version: '2.0', date: '2026-12-04', uid: 'U184', change: "Was AKP proposal 2.0: BEFORE is 1.0's AFTER; Business segments inside every Business branch." },
    ],
    related: [{ label: 'Previous: AKP proposal 2.0', to: '/admin/akp-proposal-2' }, { label: 'AKP proposal 1.0', to: '/admin/akp-proposal' }],
  },
  {
    key: '/admin/stateflips',
    name: 'StateFlips',
    history: [
      { version: 'v6', date: '2026-12-04', uid: 'U204', change: 'AKP status line adds the replaced drafts, so it sums to the total.' },
      { version: 'v5', date: '2026-12-03', uid: 'U182', change: 'Time per StateFlip in the list (minutes, listens, days to flip).' },
      { version: 'v4', date: '2026-11-29', uid: 'U165', change: 'Sleep: every chapter and its AKPs, score before → after per chapter.' },
      { version: 'v3', date: '2026-11-29', uid: 'U162', change: 'One model for chance, chapters and cost per StateFlip everywhere.' },
      { version: 'v2', date: '2026-11-27', uid: 'U141', change: '125 StateFlips (25 per dimension).' },
      { version: 'v1', date: '2026-11-27', uid: 'U140', change: 'First page: the sleep StateFlip, chapters, chance and the cohort over time.' },
    ],
  },
  {
    key: '/admin/chapters',
    name: 'Chapters',
    history: [
      { version: 'v3', date: '2026-12-04', uid: 'U204', change: 'Plain wording for the price option and the score curve; no file names in the text.' },
      { version: 'v2', date: '2026-12-03', uid: 'U182', change: 'Chapter time model and the Coach Planner game plan (3 StateFlips, re-plan after check-ins).' },
      { version: 'v1', date: '2026-12-01', uid: 'U170', change: 'The chapter as the one unit: five layers, cost per chapter, the Coach Planner simulator.' },
    ],
    related: [{ label: 'v7 before / after (Coach Planner in the app)', to: '/admin/versions/v7' }],
  },
  {
    key: '/admin/session-builder',
    name: 'How a session is built',
    history: [
      { version: 'v3', date: '2026-12-04', uid: 'U204', change: 'Internal update ids removed from the PathAtlas lines.' },
      { version: 'v2', date: '2026-12-04', uid: 'U185', change: 'Voice, Music, Image, Video and Assembly after Script, with the Production Brief.' },
      { version: 'v1', date: '2026-11-28', uid: 'U148', change: 'Meta → Path → Script, 16 steps, with a worked sleep example.' },
    ],
  },
  {
    key: '/admin/roadmap',
    name: 'Roadmap',
    history: [
      { version: 'v4', date: '2026-12-10', uid: 'U256', change: 'Export PDF: a report for the business owner (cover, summary, the timeline on a landscape page, two pages per phase, Aurelia Pro, marketing per phase, risks and worst-case branches, milestones, targets, decisions and assumptions), and Download CSV for the milestones and the targets, which open in Excel or Google Sheets.' },
      { version: 'v3', date: '2026-12-10', uid: 'U255', change: 'Aurelia Pro, corporate wellness, as a planned track: a fifth swimlane with its own gate at each phase end on the desktop Gantt and the phone timeline; per phase the offer (team plans, HR dashboard with aggregate anonymous wellbeing, single sign-on, HR reporting, burnout and stress StateFlips, manager resources, privacy guarantees, EAP handoff), the buyer and company size, price ranges against named competitors, the sales motion from design partners to paid pilots to contracts, gate KPIs, dependencies, team and budget; B2B go-to-market, three Pro worst cases, Pro targets per phase from the product goals, and an HR dashboard mock plan.' },
      { version: 'v2', date: '2026-12-09', uid: 'U234', change: 'Roadmap v2: six views behind a sticky switcher remembered in the address (Timeline, Phases, Marketing, Risks and branches, Milestones, Metrics). The timeline is a Gantt with the critical path and its arrows on desktop and a vertical timeline with gates and indented branches on a phone. Per phase: budget range, hiring by role and week, KPIs at the gate with the line below which we branch, and what we will not do. Owner role per workstream, dependencies, a go-to-market plan per phase, a worst-case decision tree with early warnings, owners and cost, a month-by-month table with what each item waits for, and targets per phase. Tables stack as cards on a phone; nothing under 13px.' },
      { version: 'v1', date: '2026-12-09', uid: 'U232', change: 'Roadmap proposal: where we are (real readiness against design), four phases with goal, deliverables per lane, team, duration range, exit criteria and gate, a swimlane timeline with a worst-case branch at every gate, marketing per phase with personas and funnel targets, risks and assumptions, seven decisions and the next two weeks.' },
    ],
  },
  {
    key: '/admin/brain-dashboard',
    name: 'Dashboard',
    history: [
      { version: 'v5', date: '2026-12-09', uid: 'U239', change: 'A third headline number, simulation quality: how satisfied the 1,000 simulated persona agents are with their StateFlip and chapters, scored on fit to the need, effort, safety, perceived progress and would-continue. Its “i” opens per persona type scores, the criteria, the weakest types and what would raise it. Labelled simulated, not real users, and counted in neither readiness number.' },
      { version: 'v4', date: '2026-12-09', uid: 'U235', change: 'Dense ops layout: two headline numbers side by side, model thinking readiness (AKP base, StateFlips, personas, AI Judge, recommendation, simulator, brain design) and production readiness (real side only, the knowledge base excluded so nothing counts twice), each with its own breakdown; compact tiles in a multi-column grid; blockers, trend and overview in a side column.' },
      { version: 'v3', date: '2026-12-09', uid: 'U233', change: 'AKP readiness redefined as readiness for the backend team to consume the AKP base: ten checks on the records (schema, ids, naming, orphans, taxonomy, duplicates, StateFlip coverage, JSON contract, version fingerprint, chapter data) with engineering steps as levers; “What AKP covers”; review and evidence moved to a collapsed validation checklist that does not count.' },
      { version: 'v2', date: '2026-12-09', uid: 'U231', change: 'The admin type scale; one line under the gauge on what the real number counts, with an “i” for how it is reached (weight × real score per dimension); “AKP readiness” after the hero (tiers, evidence, review, naming, orphans, StateFlip and chapter-plan coverage), sharing the Knowledge base score so it is counted once.' },
      { version: 'v1', date: '2026-12-08', uid: 'U226', change: 'How ready the AI brain is for the real market: real readiness and design maturity from ten dimensions, a drawer per dimension, the blockers by impact, the overview of everything and the trend.' },
    ],
  },
  {
    key: '/admin/dictionary',
    name: 'Dictionary',
    history: [
      { version: 'v3', date: '2026-12-09', uid: 'U231', change: 'Redesigned for clarity: each word a card (term, one sentence, the example as a quote), topic chips with icons in a sticky bar with the search, clear group headers, a drawer with the full meaning, where it is used and related words; key facts removed; the AKP 3.0 words (sub-branch, phase, tier, evidence level, review status) added.' },
      { version: 'v2', date: '2026-12-08', uid: 'U224', change: 'Reading pass: key facts, rows with one sentence and an example, A–Z order, the detail in a drawer.' },
      { version: 'v1', date: '2026-11-29', uid: 'U163', change: 'Dictionary: 28 words in six groups, each with an icon, the shared meaning, an example and where it appears; searchable.' },
    ],
  },
  {
    key: '/admin/command-center',
    name: 'Command Center',
    history: [
      { version: 'v1', date: '2026-12-04', uid: 'U198', change: 'MVP targets, minimum viable feature set over the AKPs, AKP readiness, levers, launch blockers.' },
    ],
  },
  {
    key: '/admin/api-hub',
    name: 'API Hub',
    history: [
      { version: 'v7', date: '2026-12-09', uid: 'U231', change: 'The admin type scale; tiles exactly 4 a row on desktop, 2 on a tablet, 1 on a phone, titles wrap; a vendor initial leads every supplier row; every drawer header has its icon beside the title.' },
      { version: 'v6', date: '2026-12-08', uid: 'U227', change: 'The middle ground: compact tiles (about 240 × 150, 32px icon, what the task does, the default with its price per chapter, status counts), an "All suppliers" table grouped by task (rows open the supplier card), and the matrix and tournament cards with a sentence and key values (champion and price per task).' },
      { version: 'v5', date: '2026-12-08', uid: 'U225', change: 'Make it breathe: title, one line and seven task tiles (icon, colour, supplier count, planned default). Suppliers, the full supplier card, the function matrix and the tournament simulation open in one drawer; status and label notes behind the "i".' },
      { version: 'v4', date: '2026-12-08', uid: 'U224', change: 'Reading pass: key facts first, suppliers as rows per task with the full card in a drawer, the function table as a matrix that opens the words, scoring and limits behind a disclosure.' },
      { version: 'v3', date: '2026-12-04', uid: 'U204', change: '"Balanced preset" explained as the Cost report\'s middle price option.' },
      { version: 'v2', date: '2026-12-04', uid: 'U203', change: '"In use (model default)" renamed "Planned default · not connected": no supplier is connected.' },
      { version: 'v1', date: '2026-12-04', uid: 'U196', change: 'Every AI model supplier per task, with the AI-model tournament simulation (A47).' },
    ],
  },
  {
    key: '/admin/akp-3',
    name: 'AKP 3.0',
    history: [
      { version: 'v4 · final', date: '2026-12-09', uid: 'U242', change: 'Visual redesign: a hero with the thesis and four headline figures; one colour and icon per function, tier, severity and status; the tier split as a donut and stacked bars (also per function); 2.1 → 3.0 as before/after cards with deltas; concerns as status cards (fixed / partly); red-team findings as a severity-coloured list; the tree as a coloured hierarchy. Detail moved into one drawer and disclosures; nothing removed.' },
      { version: 'v3 · final', date: '2026-12-09', uid: 'U240', change: 'A JSON export of every record with its JSON Schema (download links here and on the Dashboard); the 383 orphans mapped by meaning (119, each with its score) or retired (264). Core 1,549 / extended 1,534 / dormant 975; backend readiness 84 → 95.' },
      { version: 'v2 · final', date: '2026-12-09', uid: 'U239', change: 'What is better than before: 2.1 against 3.0 like for like (naming, ids, tiers, AKPs offered, orphans, duplicates, StateFlip coverage, Business dimensions, evidence), the backend score with its ten checks, each of the business owner’s earlier concerns with what 3.0 changes and what is still open, and the open items (review, evidence, safety list, export, orphans) as information only.' },
      { version: 'v1 · final', date: '2026-12-08', uid: 'U223', change: 'AKP 3.0, final: 2.1 after the red team. Core 1,549 / extended 1,415 / dormant 1,094; naming v2 adopted (2,642 ids, 2,601 names); evidence and review fields; Business in 16 dimensions; Marketing inside Brand; Phase for chapter stages.' },
    ],
  },
  {
    key: '/admin/akp-explorer',
    name: 'AKP Explorer',
    history: [
      { version: 'v1', date: '2026-12-05', uid: 'U218', change: 'Graph explorer with media, layer, function, source, usage and connection filters, stat tiles, minimap and snapshots; AKP Health Monitor; AKP Version History with a version diff and per-AKP ids.' },
    ],
  },
  {
    key: '/admin/akp-insights',
    name: 'AKP Insights',
    history: [
      { version: 'v1', date: '2026-12-05', uid: 'U213', change: 'Sleep outcome, top AKP drivers (modelled attribution), AKPs per chapter across five media, the AKP journey, the causal network by chapter, and the AI Judge with synergy pairs.' },
    ],
  },
  {
    key: '/admin/big-picture',
    name: 'Big picture',
    history: [
      { version: 'v4', date: '2026-12-04', uid: 'U204', change: 'Wellness counts its Identity AKPs (2,338, as on AKPs), so the five functions add up to the total.' },
      { version: 'v3', date: '2026-12-04', uid: 'U193', change: 'Level labels and groups on every tree; One chapter, DOJO and Other words added.' },
      { version: 'v2', date: '2026-12-04', uid: 'U192', change: 'Node-and-branch trees: the whole system, one StateFlip, the dimensions.' },
      { version: 'v1', date: '2026-12-04', uid: 'U191', change: 'His vocabulary as diagrams: AKP → Chapter → StateFlip → Tournament.' },
    ],
  },
  {
    key: 'admin.help',
    name: 'Help drawer',
    history: [
      { version: 'v2', date: '2026-12-04', uid: 'U204', change: 'Operations pages say they are sample data.' },
      { version: 'v1', date: '2026-12-04', uid: 'U189', change: 'A Help button in the header explains the current page for a new user.' },
    ],
  },
  {
    key: '/admin/versions/v6',
    name: 'Design v6 before / after',
    history: [
      { version: 'v6', date: '2026-12-04', uid: 'U188', change: 'Decision boxes hidden: he decides in chat.' },
      { version: 'v6', date: '2026-12-03', uid: 'U178', change: 'Data sources as one list with a connect flow; Progress analytics from the AI brain.' },
    ],
    related: [{ label: 'Next: v7 before / after', to: '/admin/versions/v7' }],
  },
  {
    key: '/admin/versions/v7',
    name: 'Design v7 before / after',
    history: [
      { version: 'v7', date: '2026-12-04', uid: 'U188', change: 'Decision boxes hidden: he decides in chat.' },
      { version: 'v7', date: '2026-12-03', uid: 'U182', change: 'v6 + the Coach Planner: up to 3 StateFlips with game plans.' },
    ],
    related: [{ label: 'Previous: v6 before / after', to: '/admin/versions/v6' }],
  },
]

export const versionOf = (key: string): ElementVersion | undefined => {
  const k = key.length > 1 ? key.replace(/\/$/, '') : key
  return ELEMENT_VERSIONS.find((e) => e.key === k)
}

/** "4 Dec" from "2026-12-04". */
export function shortDate(iso: string): string {
  const [, m, d] = iso.split('-').map(Number)
  return `${d} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]}`
}

/** The chip's text: "v4 · 4 Dec · was v3". */
export function tagLabel(e: ElementVersion): string {
  const [now, prev] = e.history
  const was = prev && prev.version !== now.version ? ` · was ${prev.version}` : ''
  return `${now.version} · ${shortDate(now.date)}${was}`
}
