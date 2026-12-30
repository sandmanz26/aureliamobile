import {
  Waypoints,
  ArrowRightLeft,
  Clapperboard,
  BadgeDollarSign,
  BookA,
  Blocks,
  BellRing,
  BookMarked,
  BookOpen,
  Bot,
  Calculator,
  ClipboardList,
  Coins,
  CreditCard,
  Filter,
  FlaskRound,
  Handshake,
  HeartPulse,
  Layers,
  LayoutGrid,
  Lightbulb,
  ListChecks,
  Map as MapIcon,
  Megaphone,
  MessageSquare,
  Route,
  Scale,
  Settings,
  ShieldAlert,
  ShieldCheck,
  ShoppingCart,
  Smile,
  SlidersHorizontal,
  Tags,
  Trophy,
  Radio,
  UserRound,
  Workflow,
  BrainCircuit,
  ChevronRight,
  Compass,
  ExternalLink,
  FileChartColumn,
  FileText,
  FlaskConical,
  LayoutDashboard,
  Menu,
  Rocket,
  Search,
  Server,
  TrendingUp,
  Users,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { ClipboardCheck, Gauge, GitCompareArrows, Milestone, Network, Plug, Share2, Swords, Target, Crosshair, Dices } from 'lucide-react'
import { Suspense, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { navActive } from './navMatch'
import { z } from 'zod'
import { AureliaLogo } from '../components/ui/AureliaLogo'
import { BuildBadge } from '../components/ui/BuildBadge'
import { PageHelpButton } from './components/PageHelp'
import { BUILD } from '../lib/build'
import { PageSkeleton } from '../components/ui/PageSkeleton'
import { useFeatureFlags } from '../demo/FeatureFlags'
import { readJson, writeJson } from '../lib/storage'
import { RELEASES } from '../versions/releases'
import { AdminDataProvider } from './data/AdminDataContext'

interface NavItem {
  to: string
  label: string
  /** Only the index route needs exact matching. */
  end?: boolean
  /** Flag id in the /__demo registry — lets a walkthrough hide this module. */
  flag: string
  /** adminNav2: a small frame label shown above this item (AI brain: Wellness, Product, Business, Brand). */
  sub?: string
  /** adminNav2: planned, not built; shown greyed with "coming", not a link. */
  coming?: boolean
  /** adminNav2: leaves the admin shell (the wiki); shown with an arrow-out icon. */
  external?: boolean
  /** adminNav2: one line shown as the link's tooltip. */
  hint?: string
  /** adminNav2 (U143): off the rail; found by search, shown while it is the current page, cross-linked from its sibling. */
  hidden?: boolean
}

interface NavGroup {
  section: string
  icon: LucideIcon
  items: NavItem[]
  /** adminNav2: one line under the group heading (and its tooltip). */
  description?: string
  /** adminNav2: open until someone folds it. */
  defaultOpen?: boolean
  /** adminNav2: a single link with no heading (Start here). */
  flat?: boolean
  /** adminNav2: quieter heading (Operations — sample data). */
  quiet?: boolean
  /** adminNav2 (U143): a small chip beside the heading. */
  chip?: string
  /** adminNav2 (U160): a quiet label and rule above this section, starting a new block of the rail. */
  divider?: string
}

/** Since U123 the icons sit on the top-level entries (groups and Dashboard); nested items have none. */
const NAV: NavGroup[] = [
  { section: 'Overview', icon: LayoutDashboard, items: [{ to: '/admin', label: 'Dashboard', end: true, flag: 'admin' }] },
  {
    section: 'People',
    icon: Users,
    items: [
      { to: '/admin/users', label: 'Users', flag: 'adminUsers' },
      { to: '/admin/outcomes', label: 'Well-being outcomes', flag: 'adminOutcomes' },
      { to: '/admin/roles', label: 'Roles & permissions', flag: 'adminRoles' },
    ],
  },
  {
    // "Product lab" since U096: the team's own research and planning tools.
    // The feedback groups moved in from the old Experimentation group in U123.
    section: 'Product lab',
    icon: FlaskConical,
    // Tags, review and coverage are tabs inside User journey (U092).
    items: [
      // Since U129 the latest feedback group is Reports → UX feedback report; v1 keeps its route, off the menu.
      ...(RELEASES.reports
        ? []
        : [
            { to: '/admin/experimentation', label: 'Feedback group · v1', end: true, flag: 'adminExperimentation' },
            { to: '/admin/experimentation/v2', label: 'Feedback group · v2', flag: 'adminExperimentation' },
          ]),
      { to: '/admin/user-journey', label: 'User journey', flag: 'adminUserJourney' },
      // On both sites since J153 (RELEASES).
      ...(RELEASES.personas ? [{ to: '/admin/personas', label: 'Personas', flag: 'adminPersonas' }] : []),
      ...(RELEASES.businessFunnel ? [{ to: '/admin/business-funnel', label: 'Business funnel', flag: 'adminBusinessFunnel' }] : []),
      // U131 (J183): staging only (RELEASES).
      ...(RELEASES.therapeuticMaps
        ? [
            { to: '/admin/therapeutic-map', label: 'Therapeutic map', flag: 'adminTherapeuticMap' },
            { to: '/admin/healing-map', label: 'Wellness map', flag: 'adminHealingMap' },
          ]
        : []),
      // U140 (J202): staging only (RELEASES).
      { to: '/admin/akps', label: 'AKPs', flag: 'admin', hint: 'The building blocks, the Foundation 1,000 marked: read, edit, link, see in a graph and download (xlsx, CSV)' },
      // U213 (J298): staging only (RELEASES).
      ...(RELEASES.akpInsights ? [{ to: '/admin/akp-insights', label: 'AKP Insights', flag: 'admin', hint: 'Which AKPs drive the sleep StateFlip: what each adds, AKPs per chapter across the five media, the AKP journey and the causal network' }] : []),
      // U218 (J305): staging only (RELEASES).
      ...(RELEASES.akpExplorer ? [{ to: '/admin/akp-explorer', label: 'AKP Explorer', flag: 'admin', hint: 'Every AKP as a graph with filters and snapshots, the catalogue health monitor and its version history' }] : []),
      ...(RELEASES.champions ? [{ to: '/admin/champions', label: 'Champions', flag: 'admin', hint: 'The AKP that wins each StateFlip slot in the AKP tournament, with its effectiveness and challengers (simulated)' }] : []),
      // U223 (J312): staging only (RELEASES). Replaces AKP proposal 1.0, 2.0 and 2.1 in the menu.
      ...(RELEASES.akp3 ? [{ to: '/admin/akp-3', label: 'AKP 3.0', flag: 'admin', hint: 'The final AKP structure after the red team: core, extended and dormant, the 3.0 names and ids, evidence levels and what changed from 2.1' }] : []),
      // U174 (J232): staging only (RELEASES).
      ...(RELEASES.akpProposal && !RELEASES.akp3 ? [{ to: '/admin/akp-proposal', label: 'AKP proposal', flag: 'adminAkpProposal', hint: 'Proposal for approval: 4 functions + Analysis, one AKP shape, 16 build steps to 8' }] : []),
      // U179 (J238): staging only (RELEASES).
      ...(RELEASES.akpProposal2 && !RELEASES.akp3 ? [{ to: '/admin/akp-proposal-2', label: 'AKP proposal 2.0', flag: 'adminAkpProposal2', hint: 'Before 1.0 → after 2.0: one naming for all four functions, each as a knowledge tree, Brand media for marketing' }] : []),
      // U199 (J275): staging only (RELEASES).
      ...(RELEASES.akpProposal21 && !RELEASES.akp3 ? [{ to: '/admin/akp-proposal-2-1', label: 'AKP proposal 2.1', flag: 'adminAkpProposal21', hint: 'Before 2.0 → after 2.1: Business 18 dimensions (draft), Wellness one level deeper, inside the media, the dynamic prompt, how a script and video are built' }] : []),
      ...(RELEASES.stateFlips ? [{ to: '/admin/stateflips', label: 'StateFlips', flag: 'adminStateFlips' }] : []),
      ...(RELEASES.stateFlips
        ? [
            { to: '/admin/session-builder', label: 'How a session is built', flag: 'adminSessionBuilder' },
            { to: '/admin/therapeutic-funnel', label: 'Therapeutic funnel', flag: 'adminTherapeuticFunnel' },
          ]
        : []),
      // Buyer agent results (/admin/buyer-agent) is off the menu since U123; the route stays and Reports links to it.
    ],
  },
  {
    // U116 (J167): readable reports for the business owner, each showing its sources. Staging only (RELEASES).
    section: 'Reports',
    icon: FileChartColumn,
    items: RELEASES.reports
      ? [
          { to: '/admin/reports', label: 'Overview', end: true, flag: 'adminReportsOverview' },
          { to: '/admin/reports/buyer-agent', label: 'Buyer agent report', flag: 'adminReportBuyerAgent' },
          { to: '/admin/reports/ux-feedback', label: 'UX feedback report', flag: 'adminReportUxFeedback' },
          { to: '/admin/reports/combination', label: 'Combination report', flag: 'adminReportCombination' },
          { to: '/admin/reports/cost', label: 'Cost report', flag: 'adminReportCost' },
          { to: '/admin/reports/b2b2c', label: 'B2B2C report', flag: 'adminReportB2b2c' },
          // U195 (J265, A13): staging only (RELEASES).
          ...(RELEASES.competitorsReport
            ? [
                { to: '/admin/reports/competitor-research', label: 'Competitor research', flag: 'adminReportCompetitors' },
                { to: '/admin/reports/competitors', label: 'Competitors', flag: 'adminReportCompetitors' },
              ]
            : []),
          // U135 (J186): staging only (RELEASES).
          ...(RELEASES.reportMetrics ? [{ to: '/admin/reports/metrics', label: 'Number checks', flag: 'adminReportMetrics' }] : []),
        ]
      : [],
  },
  ...(RELEASES.uiV13 || RELEASES.uiV6
    ? [
        {
          section: 'Changelog',
          icon: GitCompareArrows,
          flat: true,
          items: [{ to: '/admin/changelog', label: 'Changelog', flag: 'admin', hint: 'All design versions (v14, v13, v10, v9, v8, v7, v6) with visual before/after screens and UI states' }],
        },
      ]
    : []),
  {
    section: 'Content',
    icon: FileText,
    items: [
      { to: '/admin/sessions', label: 'Sessions', flag: 'adminSessions' },
      { to: '/admin/challenges', label: 'Challenges', flag: 'adminChallenges' },
      { to: '/admin/moderation', label: 'Moderation', flag: 'adminModeration' },
    ],
  },
  {
    section: 'Intelligence',
    icon: BrainCircuit,
    items: [
      { to: '/admin/ai', label: 'AI monitoring', flag: 'adminAi' },
      { to: '/admin/cockpit-rules', label: 'Cockpit rules', flag: 'adminCockpitRules' },
    ],
  },
  {
    section: 'Revenue',
    icon: TrendingUp,
    items: [
      { to: '/admin/revenue', label: 'Revenue', flag: 'adminRevenue' },
      { to: '/admin/pricing', label: 'Pricing', flag: 'adminPricing' },
      { to: '/admin/payments', label: 'Payments', flag: 'adminPayments' },
      { to: '/admin/coins', label: 'Coins & rewards', flag: 'adminCoins' },
    ],
  },
  {
    section: 'Growth',
    icon: Rocket,
    items: [
      { to: '/admin/experiments', label: 'Experiments', flag: 'adminExperiments' },
      { to: '/admin/notifications', label: 'Notifications', flag: 'adminNotifications' },
    ],
  },
  {
    section: 'Platform',
    icon: Server,
    items: [
      { to: '/admin/compliance', label: 'Compliance', flag: 'adminCompliance' },
      { to: '/admin/signal-sources', label: 'Signal sources', flag: 'adminSignalSources' },
      { to: '/admin/audit', label: 'Audit log', flag: 'adminAudit' },
      { to: '/admin/settings', label: 'Settings', flag: 'adminSettings' },
      // Outside the admin shell: the team wiki at /wiki.
      { to: '/wiki/admin', label: 'Wiki', flag: 'admin' },
    ],
  },
]

/**
 * adminNav2 (U142, J203): the menu grouped by what the owners do, after the
 * menu review in docs/briefs/2026-11-27-menu-review.md. Same routes as NAV,
 * none removed: the sample-data CMS modules fold under Operations, the two
 * near-duplicates are labelled "older version", and the wiki links leave the
 * shell. Staging only (RELEASES.adminNav2); production keeps NAV.
 */
/** U157 (J212): one icon per page in the rail, so each item is recognisable at a glance. */
const ITEM_ICONS: Record<string, LucideIcon> = {
  '/admin/ai-brain': LayoutGrid,
  '/admin/stateflips': ArrowRightLeft,
  '/admin/chapters': Clapperboard,
  '/admin/akps': Blocks,
  '/admin/akp-insights': Waypoints,
  '/admin/akp-explorer': Share2,
  '/admin/akp-3': Layers,
  '/admin/akp-proposal': Lightbulb,
  '/admin/akp-proposal-2': Lightbulb,
  '/admin/akp-proposal-2-1': Lightbulb,
  '/admin/dictionary': BookA,
  '/admin/session-builder': Workflow,
  '/admin/therapeutic-funnel': HeartPulse,
  '/admin/personas': UserRound,
  '/admin/user-journey': Route,
  '/admin/business-funnel': Filter,
  '/admin/healing-map': MapIcon,
  '/admin/therapeutic-map': MapIcon,
  '/admin/brand': Megaphone,
  '/admin/akps?family=brand#akp-all': Megaphone,
  '/admin/reports': LayoutGrid,
  '/admin/reports/buyer-agent': ShoppingCart,
  '/admin/reports/ux-feedback': MessageSquare,
  '/admin/reports/combination': Layers,
  '/admin/reports/cost': BadgeDollarSign,
  '/admin/api-hub': Plug,
  '/admin/ai-speed-quality': Gauge,
  '/admin/champions': Trophy,
  '/admin/roadmap': Milestone,
  '/admin/journey-graph': Route,
  '/admin/wellness-simulator': FlaskConical,
  '/admin/feature-review': ClipboardCheck,
  '/admin/command-center': Target,
  '/admin/big-picture': Network,
  '/admin/back-office': LayoutGrid,
  '/admin/brain-dashboard': Gauge,
  '/admin/product-goals': Crosshair,
  '/admin/predictions': Dices,
  '/admin/reports/b2b2c': Handshake,
  '/admin/reports/competitor-research': Compass,
  '/admin/reports/competitors': Swords,
  '/admin/reports/metrics': Calculator,
  '/admin/changelog': GitCompareArrows,
  '/admin/versions/v6': GitCompareArrows,
  '/admin/versions/v7': GitCompareArrows,
  '/admin/versions/v8': GitCompareArrows,
  '/admin/versions/v9': GitCompareArrows,
  '/admin/versions/v13': GitCompareArrows,
  '/admin/buyer-agent': ShoppingCart,
  '/wiki/research': FlaskRound,
  '/wiki/b2b2c': Handshake,
  '/admin/experimentation': FlaskConical,
  '/admin/experimentation/v2': FlaskConical,
  '/admin/users': Users,
  '/admin/outcomes': Smile,
  '/admin/roles': ShieldCheck,
  '/admin/sessions': ListChecks,
  '/admin/challenges': Trophy,
  '/admin/moderation': ShieldAlert,
  '/admin/ai': Bot,
  '/admin/cockpit-rules': SlidersHorizontal,
  '/admin/revenue': TrendingUp,
  '/admin/pricing': Tags,
  '/admin/payments': CreditCard,
  '/admin/coins': Coins,
  '/admin/experiments': Scale,
  '/admin/notifications': BellRing,
  '/admin/compliance': ClipboardList,
  '/admin/signal-sources': Radio,
  '/admin/audit': FileText,
  '/admin/settings': Settings,
}

const NAV2: NavGroup[] = [
  {
    section: 'Start here',
    icon: Compass,
    flat: true,
    items: [{ to: '/admin', label: 'Start here', end: true, flag: 'admin', hint: 'Where the work is, and which figures are sample data' }],
  },
  ...(RELEASES.uiV13 || RELEASES.uiV10 || RELEASES.uiV9 || RELEASES.uiV8 || RELEASES.uiV7 || RELEASES.uiV6
    ? [
        {
          section: 'Changelog',
          icon: GitCompareArrows,
          flat: true,
          chip: RELEASES.uiV15 ? 'v15' : RELEASES.uiV14 ? 'v14' : RELEASES.uiV13 ? 'v13' : undefined,
          items: [
            {
              to: '/admin/changelog',
              label: 'Changelog',
              flag: 'admin',
              hint: 'All design versions (v14, v13, v10, v9, v8, v7, v6) with visual before/after screens and UI states',
            },
          ],
        },
      ]
    : []),
  // U235 (J324): two levels only. The long "AI brain" group is split into
  // Overview, Knowledge, Wellness model, People and market and Integrations;
  // every page has its own icon; the Operations divider (a third level) is
  // gone; the operations groups say "sample data" in their descriptions.
  {
    section: 'Overview',
    icon: LayoutDashboard,
    description: 'How ready the AI brain is, the path to market and the MVP feature set',
    defaultOpen: true,
    items: [
      ...(RELEASES.brainDashboard ? [{ to: '/admin/brain-dashboard', label: 'Dashboard', flag: 'admin', hint: 'How ready the AI brain is for the real market, what blocks it, and everything behind it' }] : []),
      ...(RELEASES.productGoals ? [{ to: '/admin/product-goals', label: 'Product goals', flag: 'admin', hint: 'The North Star, the metric tree and a target for every phase; which features move each goal' }] : []),
      ...(RELEASES.brainPredict ? [{ to: '/admin/predictions', label: 'Predictions', flag: 'admin', hint: 'Product, Wellness and Business forecast with ranges and the chance of each target; features ranked; cost and output per 1,000 sessions' }] : []),
      ...(RELEASES.roadmap ? [{ to: '/admin/roadmap', label: 'Roadmap', flag: 'admin', hint: 'The proposed path from prototype to market: phases, gates, worst-case branches, marketing and the next two weeks' }] : []),
      ...(RELEASES.journeyGraph ? [{ to: '/admin/journey-graph', label: 'Journey graph', flag: 'admin', hint: 'The product sitemap from the first visit to the StateFlip: every moment, choice, drop-off and milestone of the v14 prototype, with a sample path' }] : []),
      ...(RELEASES.whatsNext ? [{ to: '/admin/whats-next', label: 'What’s next', flag: 'admin', hint: 'What to build next and why: our own data, competitors, detailed feature specs and draft scripts' }] : []),
      ...(RELEASES.featureReview ? [{ to: '/admin/feature-review', label: 'Feature review', flag: 'admin', hint: 'The app’s features walked through by personas and the AI brain’s models: what to build, improve or remove' }] : []),
      ...(RELEASES.commandCenter ? [{ to: '/admin/command-center', label: 'Command Center', flag: 'admin', hint: 'The smallest feature set that reaches the MVP targets, and the AKPs behind it' }] : []),
      { to: '/admin/ai-brain', label: 'AI brain model', flag: 'adminAiBrain', hint: 'The five functions as one model: targets, share of each target reached, feature ranking' },
      ...(RELEASES.brainDataSources ? [{ to: '/admin/brain-data-sources', label: 'Data sources', flag: 'admin', hint: 'Wearables and apps the AI brain can read: the approved list, the signals, what each changes, consent and the removed list' }] : []),
      ...(RELEASES.sourceImpact ? [{ to: '/admin/source-impact', label: 'Data sources · impact', flag: 'admin', hint: 'Each source in plain words: what it lets the brain do, what it changes for the person, and what it did in the simulation' }] : []),
      ...(RELEASES.bigPicture ? [{ to: '/admin/big-picture', label: 'Big picture', flag: 'admin', hint: 'The vocabulary as diagrams: AKP, chapter, StateFlip, tournament, score, layer, dimension' }] : []),
    ],
  },
  {
    section: 'Knowledge',
    icon: BrainCircuit,
    description: 'What the AI knows: the AKP base and the words used here',
    items: [
      ...(RELEASES.akp3 ? [{ to: '/admin/akp-3', label: 'AKP 3.0', flag: 'admin', hint: 'The final AKP structure after the red team: core, extended and dormant, the 3.0 names and ids, evidence levels and what changed from 2.1' }] : []),
      ...(RELEASES.akpExplorer ? [{ to: '/admin/akp-explorer', label: 'AKP Explorer', flag: 'admin', hint: 'Every AKP as a graph with filters and snapshots, the catalogue health monitor and its version history' }] : []),
      ...(RELEASES.champions ? [{ to: '/admin/champions', label: 'Champions', flag: 'admin', hint: 'The AKP that wins each StateFlip slot in the AKP tournament, with its effectiveness and challengers (simulated)' }] : []),
      ...(RELEASES.akpInsights ? [{ to: '/admin/akp-insights', label: 'AKP Insights', flag: 'admin', hint: 'Which AKPs drive the sleep StateFlip: what each adds, AKPs per chapter across the five media, the AKP journey and the causal network' }] : []),
      { to: '/admin/akps', label: 'AKPs', flag: 'admin', hint: 'The building blocks, the Foundation 1,000 marked: read, edit, link, see in a graph and download (xlsx, CSV)' },
      { to: '/admin/akps?family=brand#akp-all', label: 'Brand AKPs (drafted)', flag: 'admin', hint: 'Brand AKPs drafted from his marketing ReadMe types; his marketing sheet will replace them. No brand targets yet' },
      ...(RELEASES.akpProposal && !RELEASES.akp3 ? [{ to: '/admin/akp-proposal', label: 'AKP proposal', flag: 'adminAkpProposal', hint: 'Proposal for approval: 4 functions + Analysis, one AKP shape, 16 build steps to 8' }] : []),
      ...(RELEASES.akpProposal2 && !RELEASES.akp3 ? [{ to: '/admin/akp-proposal-2', label: 'AKP proposal 2.0', flag: 'adminAkpProposal2', hint: 'Before 1.0 → after 2.0: one naming for all four functions, each as a knowledge tree, Brand media for marketing' }] : []),
      ...(RELEASES.akpProposal21 && !RELEASES.akp3 ? [{ to: '/admin/akp-proposal-2-1', label: 'AKP proposal 2.1', flag: 'adminAkpProposal21', hint: 'Before 2.0 → after 2.1: Business 18 dimensions (draft), Wellness one level deeper, inside the media, the dynamic prompt, how a script and video are built' }] : []),
      { to: '/admin/dictionary', label: 'Dictionary', flag: 'admin', hint: 'Plain meanings of AKP, StateFlip, chapter and the other words used here' },
    ],
  },
  {
    section: 'Wellness model',
    icon: HeartPulse,
    description: 'StateFlips, chapters and how a session is built',
    items: [
      ...(RELEASES.stateFlips ? [{ to: '/admin/stateflips', label: 'StateFlips', flag: 'adminStateFlips', hint: 'The product: a bad state turned into a good one. Sleep in full and all 125 StateFlips' }] : []),
      ...(RELEASES.simulationBoard ? [{ to: '/admin/simulation', label: 'Simulation Board', flag: 'admin', hint: 'Iteration 1st: 10 simulated people through every chapter, with the chat replayed per chapter and what the AI brain did behind it' }] : []),
      ...(RELEASES.simulationBoard && RELEASES.personaSheet ? [{ to: '/admin/simulation/personas', label: 'Personas', flag: 'admin', hint: 'The made-up people of the Simulation Board: search, filter, a plain summary of each and every attribute one tap deeper' }] : []),
      ...(RELEASES.simulationBoard ? [{ to: '/admin/app-exploration', label: 'App exploration · prep', flag: 'admin', hint: 'Preparation, not an iteration: the real app replaying a dry run, the app map and the readiness list' }] : []),
      ...(RELEASES.interactions ? [{ to: '/admin/interaksi', label: 'Interaksi', flag: 'admin', hint: 'Every answer the chat can give, live: what a person says, what they get, when not, and a box to try a sentence' }] : []),
      ...(RELEASES.checkinPilot ? [{ to: '/admin/pilot', label: 'Real check-in pilot', flag: 'admin', hint: 'The invite-only pilot on staging: invite codes, real check-ins (pseudonymous), the learning loop on real data, the pre-registered plan. Needs the pilot admin token' }] : []),
      ...(RELEASES.causalAiDoc ? [{ to: '/admin/causal-ai', label: 'Causal AI & AKPs', flag: 'admin', hint: 'How the AI brain learns which AKPs help: the causal chain, the loop, lead-only credit, what we can and cannot say, live numbers' }] : []),
      ...(RELEASES.wellnessSim ? [{ to: '/admin/wellness-simulator', label: 'Wellness simulator', flag: 'admin', hint: 'Pick a person and see what Aurelia would give them: StateFlips, AKPs, plan, journey and a simulated outcome' }] : []),
      ...(RELEASES.chapters ? [{ to: '/admin/chapters', label: 'Chapters', flag: 'adminChapters', hint: 'One chapter = progress, learning, cost and habit: its five layers, cost per chapter, and the Coach Planner' }] : []),
      ...(RELEASES.stateFlips
        ? [
            { to: '/admin/session-builder', label: 'How a session is built', flag: 'adminSessionBuilder', hint: 'Meta → Path → Script: 16 steps from goal and person to a script, with a worked sleep example' },
            { to: '/admin/therapeutic-funnel', label: 'Therapeutic funnel', flag: 'adminTherapeuticFunnel', hint: 'Per StateFlip: has the problem → flip → stays good, with drop-offs and levers' },
          ]
        : []),
      ...(RELEASES.therapeuticMaps
        ? [
            { to: '/admin/healing-map', label: 'Wellness map', flag: 'adminHealingMap', hint: 'Which building blocks help which state, and how it learns' },
            // Older version: off the rail since U143; the Wellness map links to it and search finds it.
            { to: '/admin/therapeutic-map', label: 'Therapeutic map (older version)', flag: 'adminTherapeuticMap', hidden: true, hint: 'The first state-to-technique map; the Wellness map replaces it' },
          ]
        : []),
    ],
  },
  {
    section: 'People and market',
    icon: Users,
    description: 'Personas, the user journey and the business funnel',
    items: [
      ...(RELEASES.personas ? [{ to: '/admin/personas', label: 'Personas', flag: 'adminPersonas', hint: 'Made-up research people the tests run on' }] : []),
      { to: '/admin/user-journey', label: 'User journey', flag: 'adminUserJourney', hint: 'When people reach for Aurelia, and what serves each moment' },
      ...(RELEASES.businessFunnel ? [{ to: '/admin/business-funnel', label: 'Business funnel', flag: 'adminBusinessFunnel', hint: 'How many people get from first visit to paying' }] : []),
    ],
  },
  {
    section: 'Integrations',
    icon: Plug,
    description: 'AI model suppliers and the tournament between them',
    items: [
      ...(RELEASES.apiHub ? [{ to: '/admin/api-hub', label: 'API Hub', flag: 'admin', hint: 'All our AI model suppliers per task, and the AI-model tournament that picks between them' }] : []),
      ...(RELEASES.aiSpeedQuality ? [{ to: '/admin/ai-speed-quality', label: 'AI speed and quality', flag: 'admin', hint: 'Can a session be made in 30–60 s at streaming quality: latency budget, suppliers, caching, quality bars, fallback' }] : []),
    ],
  },
  {
    section: 'Reports',
    icon: FileChartColumn,
    description: 'One report per decision, each with its sources',
    items: RELEASES.reports
      ? [
          { to: '/admin/reports', label: 'Overview', end: true, flag: 'adminReportsOverview', hint: 'Every report, and the loop from sources to decisions' },
          { to: '/admin/reports/buyer-agent', label: 'Buyer agent', flag: 'adminReportBuyerAgent', hint: 'Would simulated buyers pay, and at what price' },
          { to: '/admin/reports/ux-feedback', label: 'UX feedback', flag: 'adminReportUxFeedback', hint: 'What the feedback group says about the app' },
          { to: '/admin/reports/combination', label: 'Combination', flag: 'adminReportCombination', hint: 'Journey, personas and buyers read together' },
          { to: '/admin/reports/cost', label: 'Cost', flag: 'adminReportCost', hint: 'What one user costs to serve, and the cost per StateFlip' },
          { to: '/admin/reports/b2b2c', label: 'B2B2C', flag: 'adminReportB2b2c', hint: 'Which partner channels to test first' },
          // U204 (J283): was only in the old menu, so the new rail never reached it.
          ...(RELEASES.competitorsReport
            ? [
                {
                  to: '/admin/reports/competitor-research',
                  label: 'Competitor research',
                  flag: 'adminReportCompetitors',
                  hint: 'Deep 2025–2026 competitive intelligence across 4 wellness arenas with A4 PDF export',
                },
                {
                  to: '/admin/reports/competitors',
                  label: 'Competitors',
                  flag: 'adminReportCompetitors',
                  hint: 'Calm, Headspace and Waking Up compared with Aurelia',
                },
              ]
            : []),
          ...(RELEASES.reportMetrics ? [{ to: '/admin/reports/metrics', label: 'Number checks', flag: 'adminReportMetrics', hint: 'Each report number traced to its data and formula' }] : []),
          ...(RELEASES.buyerAgent ? [{ to: '/admin/buyer-agent', label: 'Buyer agent runs (older version)', flag: 'adminBuyerAgent', hidden: true, hint: 'Every buyer agent run in full; the Buyer agent report summarises it' }] : []),
        ]
      : [],
  },
  {
    section: 'Research',
    icon: BookOpen,
    description: 'The desk research behind the reports (wiki)',
    items: [
      { to: '/wiki/research', label: 'Research', flag: 'admin', external: true, hint: 'The desk research behind the reports, in the wiki' },
      { to: '/wiki/b2b2c', label: 'B2B2C research', flag: 'admin', external: true, hint: 'Partner-channel research, in the wiki' },
    ],
  },
  // U160 (J216): the product owner asked for the four Back office groups as
  // rail sections of their own (folded by default, marked sample data),
  // instead of one Back office entry. /admin/back-office stays as a page.
  {
    section: 'People and safety',
    icon: ShieldCheck,
    description: 'Accounts, roles, moderation, compliance and the audit log (sample data)',
    items: [
      { to: '/admin/users', label: 'Users', flag: 'adminUsers', hint: 'Every account and its activity' },
      { to: '/admin/roles', label: 'Roles & permissions', flag: 'adminRoles', hint: 'What each staff role may see and change' },
      { to: '/admin/moderation', label: 'Moderation', flag: 'adminModeration', hint: 'Reported sessions and comments waiting for a decision' },
      { to: '/admin/compliance', label: 'Compliance', flag: 'adminCompliance', hint: 'Consent, data requests and policy checks' },
      { to: '/admin/audit', label: 'Audit log', flag: 'adminAudit', hint: 'Who changed what, and when' },
    ],
  },
  {
    section: 'Content',
    icon: ListChecks,
    description: 'Sessions, challenges, notifications and check-in outcomes (sample data)',
    items: [
      { to: '/admin/sessions', label: 'Sessions', flag: 'adminSessions', hint: 'The published session catalogue' },
      { to: '/admin/challenges', label: 'Challenges', flag: 'adminChallenges', hint: 'Group challenges and their rules' },
      { to: '/admin/notifications', label: 'Notifications', flag: 'adminNotifications', hint: 'Reminders and messages sent to people' },
      { to: '/admin/outcomes', label: 'Well-being outcomes', flag: 'adminOutcomes', hint: 'Check-in results across people' },
    ],
  },
  {
    section: 'Money',
    icon: BadgeDollarSign,
    description: 'Revenue, pricing, payments and coins (sample data)',
    items: [
      { to: '/admin/revenue', label: 'Revenue', flag: 'adminRevenue', hint: 'Income over time and by plan' },
      { to: '/admin/pricing', label: 'Pricing', flag: 'adminPricing', hint: 'Plans and prices per market' },
      { to: '/admin/payments', label: 'Payments', flag: 'adminPayments', hint: 'Charges, refunds and failures' },
      { to: '/admin/coins', label: 'Coins & rewards', flag: 'adminCoins', hint: 'The coin balance and what it buys' },
    ],
  },
  {
    section: 'AI and platform',
    icon: Bot,
    description: 'AI monitoring, cockpit rules, signal sources, A/B experiments and settings (sample data)',
    items: [
      { to: '/admin/ai', label: 'AI monitoring', flag: 'adminAi', hint: 'Requests, cost and errors of the AI suppliers' },
      { to: '/admin/cockpit-rules', label: 'Cockpit rules', flag: 'adminCockpitRules', hint: 'The rules the session chat follows' },
      { to: '/admin/signal-sources', label: 'Signal sources', flag: 'adminSignalSources', hint: 'Wearables and other data connected' },
      { to: '/admin/experiments', label: 'A/B experiments', flag: 'adminExperiments', hint: 'Running tests and their results' },
      { to: '/admin/settings', label: 'Settings', flag: 'adminSettings', hint: 'Admin-wide settings' },
      { to: '/admin/back-office', label: 'All operations modules', flag: 'admin', hidden: true, hint: 'The operations modules on one page' },
    ],
  },
  {
    section: 'Wiki',
    icon: BookMarked,
    flat: true,
    items: [{ to: '/wiki/admin', label: 'Team wiki', flag: 'admin', external: true, hint: 'Guides, the PRD, the API contract and research' }],
  },
]

const MENU: NavGroup[] = RELEASES.adminNav2 ? NAV2 : NAV

/** The group and item for the current page (the compact header's trail). */
function trailFor(pathname: string, search: string) {
  for (const group of MENU)
    for (const item of group.items) if (!item.coming && !item.external && matches(item, pathname, search)) return { group: group.section, item: item.label, hint: item.hint }
  return null
}

const OpenSections = z.array(z.string())
const FoldState = z.record(z.string(), z.boolean())
const FOLD_KEY = 'aurelia.admin.nav2Open'
const OPEN_KEY = 'aurelia.admin.navOpen'

const ALL_ITEMS: NavItem[] = MENU.flatMap((g) => g.items)

/** U190: the query counts too (navMatch.ts), so Brand AKPs and AKPs are never both current. */
function matches(item: NavItem, pathname: string, search = '') {
  return navActive(item, pathname, search, ALL_ITEMS)
}

function isTypingTarget(el: EventTarget | null) {
  if (!(el instanceof HTMLElement)) return false
  return el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)
}

/**
 * The admin menu, grouped. Each group folds (U090: the full list of 22
 * modules was taller than the screen): the group holding the current page is
 * always open, and the groups someone opened stay open in this browser.
 * Overview has one item (Dashboard) and no heading.
 *
 * U123: a search box on top filters by item label or group name and opens
 * every matching group; `/` focuses it, Esc clears, arrows walk the results
 * and Enter opens one (Enter in the box opens the first).
 */
function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const { isEnabled } = useFeatureFlags()
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const [opened, setOpened] = useState<string[]>(() => readJson(OPEN_KEY, OpenSections, []))
  const [folds, setFolds] = useState<Record<string, boolean>>(() => readJson(FOLD_KEY, FoldState, {}))
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const q = query.trim().toLowerCase()
  const groups = MENU.map((group) => {
    const enabled = group.items.filter(
      (item) => isEnabled(item.flag) && (!item.coming || q === '') && (!item.hidden || q !== '' || matches(item, pathname, search)),
    )
    const sectionHit = q !== '' && group.section.toLowerCase().includes(q)
    return {
      ...group,
      // U152: the hint is searched too, so “sleep”, “AKP” or “cost per” find the page that holds them.
      items: q === '' || sectionHit ? enabled : enabled.filter((item) => item.label.toLowerCase().includes(q) || (item.hint ?? '').toLowerCase().includes(q)),
    }
  }).filter((group) => group.items.length > 0)

  // `/` focuses the search box when nothing editable has focus. Both the
  // sidebar and the drawer mount this; only the visible box takes it.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || isTypingTarget(e.target)) return
      const input = inputRef.current
      if (!input || input.offsetParent === null) return
      e.preventDefault()
      input.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function toggle(section: string, isOpen: boolean) {
    if (RELEASES.adminNav2) {
      const nextFolds = { ...folds, [section]: !isOpen }
      setFolds(nextFolds)
      writeJson(FOLD_KEY, nextFolds)
      return
    }
    const next = isOpen ? opened.filter((x) => x !== section) : [...opened, section]
    setOpened(next)
    writeJson(OPEN_KEY, next)
  }

  function links() {
    return Array.from(navRef.current?.querySelectorAll<HTMLAnchorElement>('a[data-nav-item]') ?? [])
  }

  function onPick() {
    setQuery('')
    onNavigate?.()
  }

  function onInputKey(e: ReactKeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape') {
      e.preventDefault()
      setQuery('')
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      links()[0]?.focus()
    } else if (e.key === 'Enter' && q) {
      const first = groups.flatMap((g) => g.items).find((item) => !item.coming)
      if (first) {
        e.preventDefault()
        navigate(first.to)
        onPick()
      }
    }
  }

  function onNavKey(e: ReactKeyboardEvent<HTMLElement>) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Escape') return
    const all = links()
    const i = all.indexOf(document.activeElement as HTMLAnchorElement)
    if (i < 0) return
    e.preventDefault()
    if (e.key === 'Escape') {
      setQuery('')
      inputRef.current?.focus()
    } else if (e.key === 'ArrowDown') all[Math.min(i + 1, all.length - 1)]?.focus()
    else if (i === 0) inputRef.current?.focus()
    else all[i - 1]?.focus()
  }

  const link = (item: NavItem, Icon?: LucideIcon) =>
    item.coming ? (
      <span key={item.to} aria-disabled="true" className="flex items-center justify-between gap-10 rounded-8 px-10 py-6 text-13 text-white/70" title="Planned, not built yet">
        {item.label}
        <span className="rounded-full border border-white/15 px-6 text-12 text-white/70">coming</span>
      </span>
    ) : (
    <Link
      key={item.to}
      to={item.to}
      aria-current={matches(item, pathname, search) ? 'page' : undefined}
      data-nav-item=""
      onClick={onPick}
      title={item.hint}
      className={
        `flex items-center gap-10 rounded-8 px-10 py-6 text-13 transition-colors ${
          matches(item, pathname, search) ? 'bg-white/12 font-medium text-white' : 'text-white/65 hover:bg-white/6 hover:text-white'
        }`}
    >
      {Icon && <Icon size={15} aria-hidden="true" />}
      <span className="min-w-0 flex-1">{item.label}</span>
      {item.external && <ExternalLink size={12} aria-label="opens the wiki" className="shrink-0 text-white/60" />}
    </Link>
  )

  if (RELEASES.adminNav2) {
    // U143 (J204): the tidied rail. One 36px row height, 12px padding, no
    // indentation or guide lines; sections are small muted labels with space
    // between them, each folding with a chevron. The Team wiki lives in the
    // rail footer (AdminLayout) and only joins the list while searching.
    const visible = q === '' ? groups.filter((g) => g.section !== 'Wiki') : groups
    // U155 (J211): parents and children read as two levels. A section heading
    // carries its icon in small caps; its pages sit indented under the label
    // text, behind a faint guide line, in sentence case. Start here is a
    // top-level page, so it keeps the heading's size and its icon.
    const row = 'flex items-center gap-10 rounded-8 outline-none focus-visible:ring-2 focus-visible:ring-adm-gold/70'
    const item2 = (item: NavItem, Icon?: LucideIcon, chip?: string) => {
      const top = !!Icon
      const size = top ? `${row} h-40 px-12 text-[15px] font-semibold` : `${row} h-34 pl-12 pr-12 text-[14px] font-medium`
      const ChildIcon = top ? undefined : ITEM_ICONS[item.to]
      return item.coming ? (
        <span key={item.to} aria-disabled="true" className={`${size} text-white/70`} title="Planned, not built yet">
          {ChildIcon && <ChildIcon size={16} aria-hidden="true" className="shrink-0" />}
          <span className="truncate">{item.label} · coming soon</span>
        </span>
      ) : (
        <Link
          key={item.to}
          to={item.to}
          aria-current={matches(item, pathname, search) ? 'page' : undefined}
          data-nav-item=""
          onClick={onPick}
          title={item.hint ? `${item.label}: ${item.hint}` : item.label}
          className={
            `${size} relative transition-colors ${
              matches(item, pathname, search)
                ? 'bg-white/10 font-semibold text-white before:absolute before:inset-y-8 before:left-0 before:w-2 before:rounded-full before:bg-adm-gold'
                : top
                  ? 'text-white hover:bg-white/6'
                  : 'text-white/70 hover:bg-white/6 hover:text-white'
            }`}
        >
          {Icon && <Icon size={18} aria-hidden="true" className="shrink-0 text-adm-gold" />}
          {ChildIcon && <ChildIcon size={16} aria-hidden="true" className="shrink-0 opacity-80" />}
          <span className="min-w-0 flex-1 truncate">{item.label}</span>
          {chip && (
            <span className="shrink-0 rounded-full bg-adm-gold/20 px-7 py-1 text-[11px] font-semibold leading-none text-adm-gold">
              {chip}
            </span>
          )}
          {item.external && <ExternalLink size={13} aria-label="opens the wiki" className="shrink-0 text-white/65" />}
        </Link>
      )
    }
    return (
      <div className="flex flex-col">
        <div className="px-12 pt-12">
          <label className="flex h-36 items-center gap-8 rounded-8 bg-white/6 px-12 text-white/70 focus-within:bg-white/10 focus-within:text-white/80 focus-within:ring-2 focus-within:ring-adm-gold/70">
            <Search size={14} aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onInputKey}
              placeholder="Search menu"
              aria-label="Search the admin menu"
              className="min-w-0 flex-1 bg-transparent text-13 text-white outline-none placeholder:text-white/65 [&::-webkit-search-cancel-button]:hidden"
            />
            {query ? (
              <button type="button" aria-label="Clear search" onClick={() => setQuery('')} className="text-white/70 hover:text-white">
                <X size={13} />
              </button>
            ) : (
              <kbd className="rounded-4 border border-white/15 px-4 font-sans text-12 text-white/65">/</kbd>
            )}
          </label>
        </div>
        <nav ref={navRef} onKeyDown={onNavKey} aria-label="Admin" className="flex flex-col px-12 pb-16 pt-12">
          {visible.length === 0 && <p className="px-12 py-8 text-13 text-white/70">No page matches “{query.trim()}”. Try a page name, like StateFlips, AKP or Cost.</p>}
          {visible.map((group) => {
            // A section folds open by default only while no section holds the page (Start here, the wiki).
            const anyCurrent = visible.some((g) => !g.flat && g.items.some((item) => matches(item, pathname, search)))
            if (group.flat) return <div key={group.section} className={`flex flex-col ${group.section === 'Changelog' ? 'mt-4' : group.section !== 'Start here' ? 'mt-12' : ''}`}>{group.items.map((item) => item2(item, group.icon, group.chip))}</div>
            const current = group.items.some((item) => matches(item, pathname, search))
            const isOpen = q !== '' || current || (folds[group.section] ?? (!anyCurrent && !!group.defaultOpen))
            const locked = q !== '' || current
            return (
              <section key={group.section} className="mt-12 flex flex-col" aria-label={group.section}>
                {group.divider && (
                  <p className="mb-8 mt-12 border-t border-white/10 px-12 pt-16 text-12 font-medium text-white/70">{group.divider}</p>
                )}
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-disabled={locked || undefined}
                  onClick={() => !locked && toggle(group.section, isOpen)}
                  aria-description={group.description}
                  className={`flex h-36 items-center gap-10 rounded-8 px-12 text-left text-14 font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-adm-gold/70 ${locked ? 'cursor-default' : 'hover:bg-white/6'}`}
                >
                  {group.icon && <group.icon size={18} aria-hidden="true" className="shrink-0 text-adm-gold" />}
                  <span className="shrink-0">{group.section}</span>
                  {group.chip && <span className="min-w-0 truncate rounded-full bg-white/8 px-6 text-11 font-medium leading-[18px] text-white/60">{group.chip}</span>}
                  <ChevronRight size={14} aria-hidden="true" className={`ml-auto shrink-0 transition-transform ${isOpen ? 'rotate-90' : ''} ${locked ? 'opacity-40' : ''}`} />
                </button>
                {isOpen && (
                  <div className="ml-21 mt-2 flex flex-col border-l border-white/12 pl-8">
                    {group.items.map((item) => item2(item))}
                  </div>
                )}
              </section>
            )
          })}
        </nav>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      <div className="px-12 pt-12">
        <label className="flex items-center gap-8 rounded-8 bg-white/6 px-10 py-6 text-white/65 focus-within:bg-white/10 focus-within:text-white/80 focus-within:ring-2 focus-within:ring-adm-gold/70">
          <Search size={14} aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKey}
            placeholder="Search menu"
            aria-label="Search the admin menu"
            className="min-w-0 flex-1 bg-transparent text-13 text-white outline-none placeholder:text-white/60 [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button type="button" aria-label="Clear search" onClick={() => setQuery('')} className="text-white/65 hover:text-white">
              <X size={13} />
            </button>
          ) : (
            <kbd className={`rounded-4 border border-white/15 px-4 font-sans ${RELEASES.adminNav2 ? 'text-12' : 'text-10'} text-white/60`}>/</kbd>
          )}
        </label>
      </div>
      <nav ref={navRef} onKeyDown={onNavKey} className="flex flex-col gap-2 px-12 py-12">
        {groups.length === 0 && <p className="px-10 py-6 text-13 text-white/70">No page matches “{query.trim()}”. Try a page name, like StateFlips, AKP or Cost.</p>}
        {groups.map((group) => {
          if (group.section === 'Overview' || group.flat)
            return (
              <div key={group.section} className="mb-6 flex flex-col">
                {group.items.map((item) => link(item, group.icon))}
              </div>
            )
          const Icon = group.icon
          const current = group.items.some((item) => matches(item, pathname, search))
          const isOpen = q !== '' || current || (RELEASES.adminNav2 ? (folds[group.section] ?? !!group.defaultOpen) : opened.includes(group.section))
          const locked = q !== '' || current
          return (
            <div key={group.section} className="flex flex-col">
              <button
                type="button"
                aria-expanded={isOpen}
                disabled={locked}
                onClick={() => toggle(group.section, isOpen)}
                title={group.description}
                className={`flex items-center justify-between gap-10 rounded-8 px-10 py-6 text-left text-13 font-medium ${group.quiet ? 'text-white/60' : 'text-white/80'} hover:bg-white/6 hover:text-white disabled:cursor-default disabled:hover:bg-transparent disabled:hover:text-white/80`}
              >
                <span className="flex items-center gap-10">
                  <Icon size={15} aria-hidden="true" />
                  {group.section}
                </span>
                <span className="flex items-center gap-6">
                  {!isOpen && !RELEASES.adminNav2 && <span className="text-11 font-medium tabular-nums text-white/30">{group.items.length}</span>}
                  <ChevronRight size={13} className={`text-white/60 transition-transform ${isOpen ? 'rotate-90' : ''}`} aria-hidden="true" />
                </span>
              </button>
              {RELEASES.adminNav2 && group.description && isOpen && q === '' && (
                <p className="mb-4 ml-[35px] pr-8 text-12 leading-snug text-white/65">{group.description}</p>
              )}
              {isOpen && (
                <div className="mb-6 ml-[17px] flex flex-col gap-1 border-l border-white/10 pl-6">
                  {group.items.map((item, i) => (
                    <div key={item.to} className="flex flex-col">
                      {RELEASES.adminNav2 && item.sub && item.sub !== group.items[i - 1]?.sub && (
                        <span className="px-10 pb-2 pt-6 text-12 font-medium text-white/60">{item.sub}</span>
                      )}
                      {link(item)}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </nav>
    </div>
  )
}

/** adminNav2 (U143): the Team wiki and who is signed in. The build badge stays in the staging bar only. */
function RailFooter({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex flex-col gap-4 border-t border-white/8 px-12 py-12">
      <NavLink
        to="/wiki/admin"
        onClick={onNavigate}
        title="Team wiki: guides, the PRD, the API contract and research"
        className="flex h-36 items-center gap-10 rounded-8 px-12 text-13 text-white/75 outline-none transition-colors hover:bg-white/6 hover:text-white focus-visible:ring-2 focus-visible:ring-adm-gold/70"
      >
        <BookMarked size={16} aria-hidden="true" className="shrink-0" />
        <span className="min-w-0 flex-1 truncate">Team wiki</span>
        <ExternalLink size={13} aria-label="opens the wiki" className="shrink-0 text-white/65" />
      </NavLink>
      <div className="flex items-center gap-10 px-12 pt-4">
        <span aria-hidden="true" className="flex size-24 shrink-0 items-center justify-center rounded-full bg-white/10 text-11 font-semibold text-white">W</span>
        <span className="min-w-0 truncate text-12 font-medium text-white">Werner S.</span>
        <span className="ml-auto shrink-0 text-12 text-white/70">Super Admin</span>
      </div>
    </div>
  )
}

export function AdminLayout() {
  // J533: design 24's rounder corners and tidied text are for the consumer app; the admin marks itself out of them.
  useEffect(() => {
    document.documentElement.setAttribute('data-admin', '')
    return () => document.documentElement.removeAttribute('data-admin')
  }, [])
  const [open, setOpen] = useState(false)
  const { pathname, search } = useLocation()
  const nav2 = RELEASES.adminNav2
  const trail = nav2 ? trailFor(pathname, search) : null

  return (
    <div className="adm-root flex min-h-screen bg-adm-bg" data-nav2={nav2 ? '' : undefined}>
      <aside className="sticky top-[var(--staging-bar,0px)] hidden h-[calc(100dvh-var(--staging-bar,0px))] w-[232px] shrink-0 flex-col self-start bg-adm-sidebar lg:flex">
        <div className="flex h-56 items-center gap-8 border-b border-white/8 px-20">
          <AureliaLogo iconSize={22} markOnly />
          <span className="text-13 font-semibold text-white">Aurelia Admin</span>
        </div>
        <div className="flex-1 overflow-y-auto">
          <SidebarNav />
        </div>
        {nav2 ? (
          <RailFooter />
        ) : (
          <div className="border-t border-white/8 px-20 py-12">
            <p className="text-12 font-medium text-white">Werner S.</p>
            <p className="text-11 text-white/65">Super Admin</p>
            <div className="mt-10">
              <BuildBadge dark />
            </div>
          </div>
        )}
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="relative flex h-full w-[232px] flex-col bg-adm-sidebar">
            <div className="flex h-56 items-center justify-between border-b border-white/8 px-20">
              <span className="flex items-center gap-8 text-13 font-semibold text-white">
                {nav2 && <AureliaLogo iconSize={22} markOnly />}
                Aurelia Admin
              </span>
              <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="text-white/60">
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <SidebarNav onNavigate={() => setOpen(false)} />
            </div>
            {nav2 && <RailFooter onNavigate={() => setOpen(false)} />}
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className={`flex shrink-0 items-center gap-12 border-b border-adm-line bg-adm-surface px-16 lg:px-24 ${nav2 ? 'h-48' : 'h-56'}`}>
          <button
            type="button"
            aria-label="Open admin menu"
            onClick={() => setOpen(true)}
            className="flex size-32 items-center justify-center rounded-8 text-adm-ink lg:hidden"
          >
            <Menu size={18} />
          </button>
          {nav2 ? (
            <div className="flex min-w-0 flex-1 items-center justify-between gap-8">
              <span className="truncate text-[14px] text-adm-muted">
                {trail && trail.group !== trail.item ? (
                  <>
                    {trail.group} <span aria-hidden="true">›</span> <span className="font-medium text-adm-ink">{trail.item}</span>
                  </>
                ) : (
                  <span className="font-medium text-adm-ink">{trail?.item ?? 'Admin'}</span>
                )}
              </span>
              <span className="flex shrink-0 items-center gap-6">
              {RELEASES.adminHelp && <PageHelpButton pathname={pathname} title={trail?.item ?? 'Admin'} hint={trail?.hint} />}
              <span className="hidden sm:contents"><UpdatedChip /></span>
              <span
                className="shrink-0 rounded-full bg-adm-hover px-8 py-2 text-12 font-medium text-adm-ink-2"
                title={`${BUILD.label}: there is no backend yet, so every figure in the admin is mock or simulated unless a page says it was measured.`}
              >
                Data is mock
              </span>
              </span>
            </div>
          ) : (
            <span className="text-12 text-adm-muted">
              Environment: <span className="font-medium text-adm-ink">{BUILD.label}</span> · Data is mock · <UpdatedChip plain />
            </span>
          )}
        </header>

        <main className={`flex flex-1 flex-col p-16 lg:px-24 lg:py-20 ${nav2 ? 'gap-12 lg:pt-16' : 'gap-16'}`}>
          <AdminDataProvider>
            <Suspense fallback={<PageSkeleton />}>
              <Outlet />
            </Suspense>
          </AdminDataProvider>
        </main>
      </div>
    </div>
  )
}

/** U187 (J248), time added in U202 (J279): when this deployment was last built, in the viewer's local time, in the header so it shows on a phone too (the sidebar badge is hidden below lg). */
function UpdatedChip({ plain = false }: { plain?: boolean }) {
  const d = new Date(BUILD.builtAt)
  const text = Number.isNaN(d.getTime()) ? null : `${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}, ${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`
  if (!text) return null
  const title = `Last updated ${d.toLocaleString('en-GB')} · ${BUILD.label} · ${BUILD.commit}`
  if (plain) return <span title={title}>Updated {text}</span>
  return (
    <span title={title} className="shrink-0 rounded-full bg-adm-hover px-8 py-2 text-12 font-medium text-adm-ink-2">
      Updated {text}
    </span>
  )
}
