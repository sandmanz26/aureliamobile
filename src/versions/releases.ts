/**
 * Changes that are on staging but not yet on production (U066).
 *
 * The owner keeps the documents at /wiki identical on both sites, which means
 * `web_prod` is fast-forwarded whenever they change, and those pushes carry
 * every app change on staging with them. So new app work lands switched on for
 * staging and off for production. Shipping one to production is a request
 * like any other: set it to `true` here (and say so in the logs).
 *
 * Every design version gets these: they are not a version of their own.
 */
// Every release is on for production since J083 ("nyalakan semua ke production").
// A new one that should wait imports BUILD from '../lib/build' and uses
// BUILD.environment !== 'production'. Since J153 nothing is waiting.

import { BUILD } from '../lib/build'

export const RELEASES = {
  /** Figma "Changes" (16906:4947) item 1: one Chapter card + a Review sheet instead of the fanned deck. */
  chapterCard: true,
  /** Figma item 2: Personal journeys on Explore, and the story page (16906:8333). */
  personalJourneys: true,
  /** Figma Daily (16906:5362) + Journal (16906:5450). On both sites: the owner asked for staging and production (J079). */
  dailyCheckIn: true,
  /** Figma Player (16906:5328): back, share, play, the cue and the scrubber, nothing else. On both sites (J080). */
  simplePlayer: true,
  /** Figma Analysis (16906:5168): mood-face chart, "What helped me?" as a list, no Next chapter. On both sites (J082). */
  analysisV2: true,
  /** The session's About page (Chapters, Social Impact, Journal, Insights) in every version, v4+ included (J083). */
  aboutPage: true,
  /** Tags, review and coverage in Admin → User journey (U089, merged into that page in U092). On both sites since J153 (owner: staging and production). */
  journeyTags: true,
  /** Desktop sidebar that folds to an icon rail and expands again (U091, Eugene). On both sites since J153. */
  sidebarRail: true,
  /** Admin → AI brain → Personas (U096): the made-up research people (1,000 in persona set v4 since U141; tests 1–7 used the earlier 300). On both sites since J153. */
  personas: true,
  /** Admin → Reports → Buyer agent runs, older version (U101): the first demo run on ten personas. On both sites since J153. */
  buyerAgent: true,
  /** Admin → AI brain → Business funnel (U108): Eugene's stages as the market-fit scoreboard. On both sites (J153). */
  businessFunnel: true,
  /** Admin → Reports (U116, J167): the Buyer agent report and the Combination report, each with a source graph. On both sites since J173. */
  reports: true,
  /** Admin → AI brain → Therapeutic map and Wellness map (U131, J183). On both sites since U144. */
  therapeuticMaps: true, // released to production 27 Nov 2026 (U144)
  /** Admin → Reports → Number checks (U135, J186): every report number traced to its data and formula. On both sites since U144. */
  reportMetrics: true, // released to production 27 Nov 2026 (U144)
  /** Admin → AI brain → StateFlips (U140, J202): the sleep StateFlip, transparent chapters and chance, the cohort over time. On both sites since U144. */
  stateFlips: true, // released to production 27 Nov 2026 (U144)
  /**
   * Admin menu review (U142, J203): the sidebar regrouped around the owners' work (Start here, AI brain,
   * Reports & decisions, Research, Operations — sample data, Wiki), a Summary | Detail tab on the lab and
   * report pages, and the audit's phase 1 quick wins (no design picker on /admin, compact header, sentence-case
   * stat labels, a 12px text floor, no automatic tour, labelled details buttons). On both sites since U144.
   */
  adminNav2: true, // released to production 27 Nov 2026 (U144)
  /** Buyer agent report → Summary: every buyer test newest first, each opening a drawer (U164, J220). Staging only until asked. */
  buyerTestList: true, // released to production 4 Dec 2026 (U200, J276)
  /** Buyer agent report → a v1 ↔ v2 switch and Buyer agent v2 (U197, J270): cluster × persona buyers on today's variables. Staging only until asked. */
  buyerAgentV2: true, // released to production 4 Dec 2026 (U200, J276)
  /** Retreat landing wireframes /landing1, /landing2, /landing3 (U167, J223): three lo-fi directions for the free 8-week retreat. On production since U168 (J224, on request). */
  retreatLanding: true,
  /** Retreat landing v4 /landing4 (U173, J231): v1's Night to Dawn with the Aurelia brand and Justine's real photo. On production since U175 (J233, on request). */
  retreatLandingV4: true,
  /**
   * Challenges in the consumer app (U169, J225): the business owner asked to remove them from the MVP
   * ("we wait with this feature"). Off on both sites: Explore's Monthly Challenge card and the challenge
   * notifications are hidden in every design version. /challenge/:slug and Admin → Challenges stay
   * reachable by URL. Set to `true` to bring every entry point back.
   */
  challenges: false,
  /** Admin → AI brain → Chapters (U170, J226): the chapter as the one unit (progress, learning, cost, habit), its five layers, cost per chapter and the Coach Planner simulator. Staging only until asked. */
  chapters: true, // released to production 4 Dec 2026 (U200, J276)
  /** Admin → AI brain → AKP proposal (U174, J232): the business owner's ask to simplify AKPs, as a proposal for approval; changes nothing in the AKP system. On production since U176 (J234, on request). */
  akpProposal: true,
  /** Design v6 (U178, J237): Data sources as one list with a connect flow, Progress analytics from the AI brain, and Admin → v6 before / after. Staging only until asked. */
  uiV6: BUILD.environment !== 'production',
  /** Design v7 (U182, J241): v6 + the Coach Planner (up to 3 StateFlips in parallel, each with a game plan predicted by the AI brain and re-planned after every daily check-in), and Admin → v7 before / after. Staging only until asked. */
  uiV7: BUILD.environment !== 'production',
  /** Design v8 (U222, J311): v7 + a card-based, simple consumer experience (the "Your journey" story, the recommended-needs swipe deck, short copy on Plan and Data sources), and Admin → v8 before / after with each feature wired to an MVP metric target. Staging only until asked. */
  uiV8: BUILD.environment !== 'production',
  /** Design v9 (A93): v8 + simplicity. Onboarding in three questions, no coins, one Progress view, sharing only from the journey story, and about half the words on the main screens. Admin → v9 before / after. Staging only until asked. */
  uiV9: BUILD.environment !== 'production',
  /** Design v10 (U261, J350): v9 + the seven approved features on screen (first chapter in three minutes, safety and Get help now, a plan for every brief, the check-in that steers, pace and one reminder, proactive chat from the plans, the monthly recap). Admin → v10 before / after. Staging only until asked. */
  uiV10: BUILD.environment !== 'production',
  /** Design v11: v10 + the market-validation UX (rhythm without guilt, welcome back, a reminder that learns your hour, the mood change after each chapter with the reason, a Plus offer at the value moment with a 7-day trial, indirect crisis phrases caught, help on the check-in, and honest offline states). Staging only until asked. */
  uiV11: BUILD.environment !== 'production',
  /** Design v12.1–12.4: four warmth explorations on top of v11 (Hearth, Dawn, Letter, Garden), each its own style and layout, with a shared welcome, a soft close after a chapter, what helped you and gentle milestones (docs/research/v12-warmth-explorations.md). Staging only until asked. */
  uiV12: BUILD.environment !== 'production',
  /** Design v13: branched cleanly from v8 (without v9–v12 overrides), adding subtle signed-in Identity AKP personalized H1 hints on Create, the "Start from a feeling" section on Home, and Spotify-style track numbers on Library and Recent lists. Staging only until asked. */
  uiV13: BUILD.environment !== 'production',
  /** Design v14 (U285): v13 with a new Progress: one answer, one thing to do, ask, and three quiet rows. Staging only until asked. */
  uiV14: BUILD.environment !== 'production',
  /** Design v15: v14 + guided journeys (a kickstart to the first StateFlip, milestones with insights from the check-ins, proactive coaching on Create, Progress and in chat, and journey events in click insights). Staging only until asked. */
  uiV15: BUILD.environment !== 'production',
  /** Design v16 (U371, J483): v15 + what the simulations found: the first question on Create, tonight's chapter within thumb reach, Skip at the bottom, a health card with taps, larger tap targets and plainer labels. Staging only until asked. */
  uiV16: BUILD.environment !== 'production',
  /** Design v17 (U372, J484): a free redesign after a UX audit: Tonight as the home, three tabs (Tonight, Journey, Me), no floating ask. Staging only until asked. */
  uiV17: BUILD.environment !== 'production',
  /** Design v18 (U376, J489): built on v15 after an audit of v15 alone: a living light, motion with meaning, gentle sound made in the browser, and the plan's own moments (the plan reveal, the check-in, the milestone) as interactions. Staging only until asked. */
  uiV18: BUILD.environment !== 'production',
  /** Design v19 (U388, J504): v18 plus the brain's own plan for each night (brain v6: 40 guided practices, repeated before they change, short after hard nights), eight health notes that can be changed in Me, and a StateFlip read from the person's own check-ins. Staging only until asked. */
  uiV19: BUILD.environment !== 'production',
  /** Design v20 (U391, J506): v19 plus what the evidence and other apps do well: a reminder in one tap, something for right now, a word after the check-in, the night asked about in the morning, a week in view, and three nights in a week instead of in a row. Staging only until asked. */
  uiV20: BUILD.environment !== 'production',
  /** Design v21 (U392, J510): v20 plus micro-interactions: answers that respond, a sheet that slides, a breathing ring for the three minutes, the week as seven days. Staging only until asked. */
  uiV21: BUILD.environment !== 'production',
  /** Design v22 (U398, J521): v21 plus what the blind comparison with design 8 showed: the next thing to do is a button with words on Today, Journey and in the chat, and the look's four colours are design-system tokens. Staging only until asked. */
  uiV22: BUILD.environment !== 'production',
  /** Design v23 (U399, J522): design 8 again, in its own style and design system, plus the changes that were asked for by screenshot: the film on Discover, a calm Progress with You and Others, the player from the business owner's markup, a floating ask, Sessions and Data sources in Me. Staging only until asked. */
  uiV23: BUILD.environment !== 'production',
  /** Design v24 (U400, J523): v23 plus what the simulations and evaluations found, in design 8's style: help first when typed words read as risk, help in reach, health notes, a chapter that is a real practice and ends on time, larger tap targets, care between chapters, nothing invented on screen. Staging only until asked. */
  uiV24: BUILD.environment !== 'production',
  /** The chat's interactions and Admin → Interaksi (U383, J502): practices, pages, messages, reminders and more, by rule, in the chat of design v18. Staging only until asked. */
  interactions: BUILD.environment !== 'production',
  /** Admin → AI brain → AKP proposal 2.0 (U179, J238): proposal 1.0 before → 2.0 after, with the business owner's 2–3 Dec feedback (universal naming, knowledge trees, Brand media for marketing, before/after rule). On production since U180 (J239, on request). */
  akpProposal2: true,
  /** Admin → AI brain → AKP proposal 2.1 (U199, J275): the business owner's four questions on 2.0 answered on the page (Wellness third level, 18 drafted Business dimensions, how a session and its prompt are built, our defaults). Staging only until asked. */
  akpProposal21: true, // released to production 4 Dec 2026 (U200, J276)
  /** The AKP update's DATA (U184, J244; split from akpUpdate): PathAtlas methods, techniques and frameworks plus the Brand & Marketing workbook's 215 rows as AKPs, the superseded-draft marks and Path steps 5–7's new status. On both sites: the product owner's "AKP matters must go to production, but anything UI stays as is". Off, the catalogue is proposal 1.0's 3,106. */
  akpImportData: true,
  /** The AKP update's UI (U183, J242; data split out in U184): the List / Tree / Media pipeline toggle and AkpTreeView on /admin/akps. Staging only until asked. */
  akpUpdate: true, // released to production 4 Dec 2026 (U200, J276)
  /** Admin → How a session is built → Voice, Music, Image, Video and Assembly stages, the Production Brief and the media pipeline (U185, J246). Staging only until asked. */
  mediaFrameworks: true, // released to production 4 Dec 2026 (U186, J247)
  /** "Ready for your approval" and "Your decisions" on the proposal and before/after pages (U188, J249): hidden on both sites; the business owner answers in chat. */
  approvalSections: false,
  /** Admin header "Help" button: a drawer explaining the current page for a new user (U189, J252). Staging only until asked. */
  adminHelp: true, // released to production 4 Dec 2026 (U200, J276)
  /** Admin → AI brain → Big picture (U191, J259): the business owner's vocabulary as diagrams (AKP → chapter → StateFlip → tournament, score, layer, dimension). Staging only until asked. */
  bigPicture: true, // released to production 4 Dec 2026 (U200, J276)
  /** Admin → AI brain → Command Center (U198, J271; A49): MVP targets, the minimum viable feature set over the AKPs, AKP readiness and launch blockers. Staging only until asked. */
  commandCenter: true, // released to production 4 Dec 2026 (U200, J276)
  /** Admin → Reports → Competitors (U195, J265; A13): Calm, Headspace and Waking Up against Aurelia, with a Google Analytics note (A14). Staging only until asked. */
  competitorsReport: true, // released to production 4 Dec 2026 (U200, J276)
  /** Admin → AI brain → API Hub (U196, J269; A48 + A47): every AI model supplier per task, and the AI-model tournament simulation. Staging only until asked. */
  apiHub: true, // released to production 4 Dec 2026 (U200, J276)
  /** Version label on admin pages and sections (U194, J264): a "v4 · 4 Dec · was v3" chip that opens the element's version history, from `src/admin/data/elementVersions.ts`. Staging only until asked. */
  elementVersions: true, // released to production 4 Dec 2026 (U200, J276)
  /** Admin → Personas → Audience CNN (U194, J264): the business owner's segments → persona clusters → behavioural states, with our draft mapping. Staging only until asked. */
  audienceCnn: true, // released to production 4 Dec 2026 (U200, J276)
  /** Admin → Personas → persona set v5 (U206, J289): 1,000 people generated from the business owner's Audience CNN clusters, with a v4 ↔ v5 switch and "What changed from v4". Staging only until asked. */
  personasV5: BUILD.environment !== 'production',
  /** Admin → Prepared for approval (U211, J295): /admin/next, work prepared for the business owner's yes (universal naming v2, the chapter model explained, the feature analysis on 2.1, buyer agent v3). On both sites but linked from no menu: reachable by URL only, and it reads the live data without changing it. */
  nextPrep: true,
  /** /simulator (U210, J294): how Aurelia works, end to end, for clients and investors. On both sites; hidden by not being linked anywhere, behind the site lock, not indexed. */
  simulator: true,
  /** Admin → AI brain → AKP Insights (U213, J298): which AKPs drive the sleep StateFlip's uplift (modelled attribution), AKPs per chapter across the five media, the AKP journey, the causal network by chapter, and how the AI Judge picks and finds synergies. Staging only until asked. */
  akpInsights: BUILD.environment !== 'production',
  /** StateFlip depth (U217, J304; asks A3, A52, A31): a trajectory with sliders for every StateFlip (StateFlips → Any StateFlip and each drawer), cost and predicted uplift for each chapter with today vs the repetitions proposal, and the Cost report's three metric lines over chapters or calendar weeks. Views over the one model only; no live number changes. Staging only until asked. */
  stateFlipDepth: BUILD.environment !== 'production',
  /** Admin → Chapters → Repetition (A76): the chapter repetition model borrowed from training (dose, frequency, overload, spaced revisits, deloads, belts, minimum dose, streak tolerance), its schedule for sleep and the default for the others, linear vs repetition like for like, and repeat markers in the Wellness simulator's chapter plan. Staging only until asked. */
  chapterRepetition: BUILD.environment !== 'production',
  /** Admin → AI brain → AKP Explorer (U218, J305; A37): the whole catalogue as a filterable graph (media, layer, function, source, usage, connection type) with saved snapshots, an AKP health monitor and the catalogue's version history. Staging only until asked. */
  akpExplorer: BUILD.environment !== 'production',
  /** Admin → AI brain → AKP 3.0 (U223, J312): the red-team roast of AKP 2.1 and the final structure it produced (3.0 ids and names, core / extended / dormant, evidence and review fields). On: the old AKP proposals 1.0, 2.0 and 2.1 leave the menu and redirect to /admin/akp-3, and AKPs, Explorer, Insights and Big picture show 3.0 ids and names. A view layer: the live AKP data is unchanged. Staging only until asked. */
  akp3: BUILD.environment !== 'production',
  /** Admin → AI brain → Dashboard (U226, J315): how ready the AI brain is for the real market (built vs real, ten dimensions, the blockers) and the overview of everything. Model in src/admin/data/brainReadiness.ts. Staging only until asked. */
  brainDashboard: BUILD.environment !== 'production',
  /** Admin → AI brain → Roadmap: the head-of-product roadmap proposal for the business owner (phases and gates, swimlane timeline with worst-case branches, marketing per phase, risks, decisions, next two weeks). Staging only until asked. */
  roadmap: BUILD.environment !== 'production',
  /** Admin → Wellness model → Wellness simulator: pick a persona or set criteria and see what Aurelia would give that person (StateFlips, AKPs, chapter plan, journey, simulated outcome, safety). Pure view over the one model in src/admin/data/wellnessSim.ts. Staging only until asked. */
  wellnessSim: BUILD.environment !== 'production',
  /** Admin → Overview → Feature review: a simulated, two-round review of the consumer app's features with persona set v5 and the AI brain's models, and what to build, improve or remove. Staging only until asked. */
  featureReview: BUILD.environment !== 'production',
  /** Proactive chat (U243, J332; A94): in design v8+ Aurelia speaks first when the chat opens: what the connected Data sources noticed (example readings), what it means, two or three things to play and quick replies. Staging only until asked. */
  proactiveChat: BUILD.environment !== 'production',
  /** Admin → Overview → What's next: internal findings, a competitor scan, the prioritised next features with full specs, and draft scripts from the AI brain. Staging only until asked. */
  whatsNext: BUILD.environment !== 'production',
  /** Admin → Overview → Journey graph (U290, J387): the v14 journey prototype's scenario graph drawn as the product sitemap from the first visit to the StateFlip and beyond, with drop-offs, milestones, a sample path and the simulated conversion pathway. Data in src/v14/proto/scenarioGraph.ts. Staging only until asked. */
  journeyGraph: BUILD.environment !== 'production',
  /** Admin → Overview → Product goals (U249): the North Star, the metric tree with targets per phase, the feature loop on What's next and the Goals strip on the Dashboard. Staging only until asked. */
  productGoals: BUILD.environment !== 'production',
  /** Admin → Overview → Predictions (U251; A51, A1, A5, A59): Product, Wellness and Business forecast over the roadmap phases with ranges, drivers and the chance of each target (targets from productGoals.ts); features ranked against the targets with a pick-and-see selector; the per-1,000 lens on the Dashboard too. Simulated. Staging only until asked. */
  brainPredict: BUILD.environment !== 'production',
  /** Admin → Integrations → AI speed and quality (A32, O25): the generation pipeline per session with its latency budget against 30–60 s, the suppliers per step, caching, the streaming-level quality bars and the fallback. Model in src/admin/data/aiSpeedQuality.ts. Staging only until asked. */
  aiSpeedQuality: BUILD.environment !== 'production',
  /** Champions (A50): the AKP tournament's winner per StateFlip slot (practice, voice, music, image), simulated. Admin → AI brain → Champions, champion badges in the Wellness simulator, a Dashboard tile. Model in src/admin/data/champions.ts. Staging only until asked. */
  champions: BUILD.environment !== 'production',
  /** Admin → Dashboard (U263, J352): simulated market validation (a 30-day journey for the 1,000 agents, calibrated to published benchmarks, with a PDF), UX readiness of design v10, persona satisfaction and feature readiness. Models in src/admin/data/marketValidation.ts, uxReadiness.ts, personaSatisfaction.ts, featureReadiness.ts. Staging only until asked. */
  dashValidation: BUILD.environment !== 'production',
  /** Admin → Wellness model → Simulation Board (U292, J398): the main place to read a simulation iteration (iteration 1: 10 personas, every chapter, the business owner's actions, AKPs, rules and rolls), with a phone replay per chapter. Data from docs/simulation/board/v4, lazy-loaded. Staging only until asked. */
  simulationBoard: BUILD.environment !== 'production',
  /** Admin → Chapters → Bad states (U296, J402; option B): each StateFlip's difficulty and calibrated speed, its severity bands and triggers, and what still needs sign-off. Model in src/admin/data/badStates.ts. Staging only until asked. */
  badStates: BUILD.environment !== 'production',
  /** Admin → AI brain → Data sources (U299): the business owner's data-sources brief as the brain's model (registry, unified signals, rules, consent, removed list). Model in src/admin/data/sourceRegistry.ts, signals.ts, signalRules.ts, dataConsent.ts. Staging only until asked. */
  brainDataSources: BUILD.environment !== 'production',
  /** Admin → AI brain → Data sources · impact: one card per source with what it can do (signals → rules), what that changes in a chapter, and what it did for the Series B personas (simulated). For the business owner. Model in src/admin/data/sourceImpact.ts. Staging only until asked. */
  sourceImpact: BUILD.environment !== 'production',
  /** Admin → Wellness model → Causal AI & AKPs (U309, J415): the plain-words explainer of how the AI brain learns which AKPs help (the causal chain, the loop, lead-only credit, what we can and cannot say) with live numbers from the Simulation Board. Text also in docs/simulation/causal-ai-and-akps.md. Staging only until asked. */
  causalAiDoc: BUILD.environment !== 'production',
  /**
   * Real check-in pilot (U317, J424; the product owner's "Kumpulkan check-in nyata" after Iteration 4th): an invite-only
   * pilot on staging. /pilot?code=… (consent in plain words), the face / word / number check-in after each chapter of
   * design v15 with an optional note (safety words store only a flag), Delete my data in Settings, /api/pilot (reads need
   * PILOT_ADMIN_TOKEN) and Admin → Wellness model → Real check-in pilot. Plan: docs/pilot/REAL-CHECKIN-PILOT.md.
   * Never on production: the endpoint also refuses there.
   */
  checkinPilot: BUILD.environment !== 'production',
  /** Admin → Simulation Board → a persona's Character sheet (U352, J459): every attribute and status of a persona, like a character in a game (Big Five, AI interaction, app use, texting, life, status in the chosen iteration, compare two). Data read from the persona files by src/admin/data/simulation/personaSheet.ts. Staging only until asked. */
  personaSheet: BUILD.environment !== 'production',
  /** Admin → Simulation Board → Iteration 9b (U357, J466): an exploratory benchmark, n = 3, not the 9th: the 8th's virtual brain beside a coach played by an LLM agent, side by side, with the blind judge, the gate and the token cost. Data in src/admin/data/simulation/iteration9b.json. Staging only. */
  sim9b: BUILD.environment !== 'production',
  /** Admin → Simulation Board → Iteration 9c (U362, J472): exploratory, n = 5, not the 9th: personas played by an AI (separate agents, closed loop) against the virtual brain only, an AI alone and the AI with brain v3, plus the scripted persona beside the AI + brain coach; judge, checks, crisis timeline and cost. Data in src/admin/data/simulation/iteration9c.json. Staging only. */
  sim9c: BUILD.environment !== 'production',
  /** Admin → Simulation Board → Iteration 9d (U364, J474): exploratory, seven people, two seeds, not the 9th: the AI + brain coach on prompt-v3 and brain v4 (with the 9d patch layer) against 9c's prompt-v2 and brain v3, plus the AI alone; 9c's findings one by one, judge, gate, checks, the crisis timeline, the 30-turn reads and cost. Data in src/admin/data/simulation/iteration9d.json. Staging only. */
  sim9d: BUILD.environment !== 'production',
  /** Admin → Simulation Board → Iteration 9th (U366, J477): the AI + brain coach on prompt-v4, twenty AI-played people, against 9d's saved runs for seven of them. Data in src/admin/data/simulation/iteration9.json. Staging only. */
  sim9: BUILD.environment !== 'production',
  /** Admin → Simulation Board → Iteration 10th (U367, J478): the 9th's findings fixed in prompt-v5, the same twenty people and week, plus a second week for seven. Data in src/admin/data/simulation/iteration10.json. Staging only. */
  sim10: BUILD.environment !== 'production',
  /** Admin → Simulation Board → Iteration 11th (U378, J492): the same twenty people and the AI coach (prompt-v6) moving through the whole app, not only the chat. Data in src/admin/data/simulation/iteration11.json. Staging only. */
  sim11: BUILD.environment !== 'production',
} as const
