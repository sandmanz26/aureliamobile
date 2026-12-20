/**
 * Deep Competitive Intelligence & Market Research dataset for Admin → Reports →
 * Competitor research (2025–2026 landscape across 4 arenas: Legacy Meditation
 * Libraries, Adaptive Audio, Wearable Biofeedback, and AI-Native Companions).
 *
 * Publicly reported company metrics, pricing, and market benchmarks are clearly
 * attributed to their published sources; strategic implications map directly to
 * Aurelia's AKP 3.0, StateFlip, and generative multi-chapter audio architecture.
 */

export type CompetitorArena =
  | 'meditation'
  | 'adaptive-audio'
  | 'wearable'
  | 'ai-companion'

export type CapabilityLevel = 'strong' | 'partial' | 'none'

export interface CompetitorProfile {
  id: string
  name: string
  arena: CompetitorArena
  arenaLabel: string
  tagline: string
  pricing: string
  annualAnchorUsd: number
  scaleAndTraction: string
  aiAndPersonalization: string
  wearableAndAudio: string
  strengths: string
  gapsAndComplaints: string
  /** 0–100 coordinates on the 2×2 strategic positioning map. */
  position: {
    /** X: 0 = Static Content Library, 100 = Real-Time Adaptive Intervention */
    adaptivity: number
    /** Y: 0 = Insight / Chat Only, 100 = Embodied Audio + Somatic Outcome */
    embodiment: number
  }
  pillars: {
    sensing: CapabilityLevel
    aiMemory: CapabilityLevel
    generativeAudio: CapabilityLevel
    outcomeJourney: CapabilityLevel
  }
  sources: { title: string; url: string }[]
}

export interface MacroBenchmark {
  id: string
  label: string
  value: string
  detail: string
  source: string
}

export interface PlaybookTrack {
  id: 'moat' | 'gaps' | 'pricing'
  badge: string
  tone: 'good' | 'serious' | 'info'
  title: string
  items: { heading: string; detail: string }[]
}

export const RESEARCH_UPDATED = '14 Dec 2026'
export const RESEARCH_DOC_PATH = 'docs/research/competitor-research-2026.md'

export const ARENA_META: Record<CompetitorArena, { label: string; short: string; summary: string }> = {
  meditation: {
    label: 'Legacy Meditation Libraries',
    short: 'Meditation',
    summary: 'High-production static catalogs pivoting toward employers, health plans, and chat sidekicks.',
  },
  'adaptive-audio': {
    label: 'Adaptive Audio & Guided Plans',
    short: 'Adaptive Audio',
    summary: 'Algorithmic soundscapes and modular meditation plans that personalize sound or sequence, but not both.',
  },
  wearable: {
    label: 'Wearable Biofeedback & AI Coaches',
    short: 'Wearables',
    summary: 'Best-in-class sleep, HRV, and strain sensing with AI coaching — stopping at insight without an audio intervention.',
  },
  'ai-companion': {
    label: 'AI-Native Wellness Companions',
    short: 'AI Companions',
    summary: 'Voice/text reflective mentors with long-term memory and early clinical studies, lacking somatic audio and wearable loops.',
  },
}

export const MACRO_BENCHMARKS: readonly MacroBenchmark[] = [
  {
    id: 'market-size',
    label: 'Mental health apps market (2025–2026)',
    value: '$7.5B – $8.7B',
    detail: 'Projected to exceed $25B by the early 2030s at 14–17% CAGR as consumers shift toward personalized mental fitness.',
    source: 'Fortune Business Insights / Grand View estimates',
  },
  {
    id: 'ai-companion-market',
    label: 'AI wellness & companion segment',
    value: '$8.4B – $17.2B',
    detail: 'Rapid maturation from novelty chat toward structured psychological frameworks, voice mode, and persistent memory.',
    source: 'SNS Insider / GM Insights (2025–2026)',
  },
  {
    id: 'annual-churn',
    label: 'Category average churn',
    value: '~8.8%/mo (66.6%/yr)',
    detail: '22% churn during rough/low-energy cycles when rigid streaks break — validating Aurelia’s Gentle Mode pacing.',
    source: 'RetentionCheck digital wellness benchmarks (2026)',
  },
  {
    id: 'success-paradox',
    label: 'The “Success Paradox” churn driver',
    value: '31% leave feeling better',
    detail: 'Nearly a third of users cancel once initial symptoms ease — proving static libraries lack structured Mood → Habit → Skill graduation.',
    source: 'RetentionCheck mental wellness cohort study (2026)',
  },
]

export const EXECUTIVE_TAKEAWAYS: readonly string[] = [
  'Zero competitors close all four loops (Biometric Sensing + Conversational AI Memory + Generative Voice/Audio + Outcome Journey). Every incumbent owns at most two pillars.',
  'Legacy giants (Calm ~$210M ARR; Headspace 4,500+ enterprise orgs) are migrating aggressively to employer/health-plan B2B while consumer libraries suffer content fatigue and trial-billing backlash.',
  'AI in meditation today is a bolt-on chat concierge (Headspace Ebb) recommending static tracks — not generating a bespoke chapter tailored to tonight’s state.',
  'Wearable leaders (Oura Advisor + Symptom Radar; WHOOP Coach) proved consumers love proactive strain warnings, yet stop short of generating the 8-minute audio intervention that resolves the strain.',
  'AI-native reflection apps (Rosebud, Ash) show strong 30-day retention and early clinical credibility (PHQ-9 studies) by pairing long-term memory with voice — a benchmark Aurelia can surpass by turning memory into embodied audio.',
  'Optimal US consumer pricing sits in the $69–$99/yr sweet spot: anchored at Calm/Headspace ($69.99/yr), below Waking Up ($129–149/yr) and WHOOP ($199+/yr), paired with zero-surprise trial reminders.',
]

export const COMPETITOR_PROFILES: readonly CompetitorProfile[] = [
  {
    id: 'calm',
    name: 'Calm',
    arena: 'meditation',
    arenaLabel: ARENA_META.meditation.label,
    tagline: 'Celebrity sleep stories & employer Calm Health',
    pricing: '$14.99/mo · $69.99/yr · Family $99.99/yr',
    annualAnchorUsd: 69.99,
    scaleAndTraction: '~3.5M active subscribers; ~$210M ARR estimate; 39M+ covered lives via Calm Health (expanded to UK & Canada).',
    aiAndPersonalization: 'Basic goal questionnaire and algorithmic shelf recommendations; no headline generative AI companion or custom session synthesis.',
    wearableAndAudio: 'High-production static studio catalog (Sleep Stories, soundscapes, Calm Sleep app); limited closed-loop biometric adaptation.',
    strengths: 'Unmatched consumer brand recall, celebrity narration quality, strong enterprise distribution via Calm Health.',
    gapsAndComplaints: 'Static content feels repetitive after 2–3 months; persistent Trustpilot complaints about silent auto-renewal after 7-day trials.',
    position: { adaptivity: 20, embodiment: 74 },
    pillars: { sensing: 'none', aiMemory: 'none', generativeAudio: 'none', outcomeJourney: 'partial' },
    sources: [
      { title: 'Business of Apps: Calm data', url: 'https://www.businessofapps.com/data/calm-statistics/' },
      { title: 'Calm Health global expansion', url: 'https://health.calm.com/resources/blog/calm-health-expands-globally-starting-with-uk-and-canada/' },
      { title: 'Sacra: Calm revenue analysis', url: 'https://www.sacra.com/c/calm' },
    ],
  },
  {
    id: 'headspace',
    name: 'Headspace + Ebb AI',
    arena: 'meditation',
    arenaLabel: ARENA_META.meditation.label,
    tagline: 'Mindfulness library + Ebb empathetic AI companion & therapy',
    pricing: '$12.99/mo · $69.99/yr · Family $99.99/yr',
    annualAnchorUsd: 69.99,
    scaleAndTraction: '200 countries; 4,500+ enterprise organizations; 168M sessions and 11.5M+ minutes logged with Ebb AI; US insurance-covered therapy.',
    aiAndPersonalization: 'Ebb AI companion supports real-time voice + text mode and cross-session memory, recommending relevant tracks from Headspace’s catalog.',
    wearableAndAudio: 'Pre-recorded courses, sleepcasts, focus music, and Apple Watch companion; Ebb does not synthesize bespoke audio chapters.',
    strengths: 'Warm accessible UX, deep clinical/employer credibility, clear non-therapist safety handoff and human clinical step-up.',
    gapsAndComplaints: 'Ebb is bolted beside a fixed library; consumers report repetition and friction from frequent upsells toward coaching/therapy.',
    position: { adaptivity: 54, embodiment: 64 },
    pillars: { sensing: 'partial', aiMemory: 'strong', generativeAudio: 'none', outcomeJourney: 'partial' },
    sources: [
      { title: 'Headspace pricing & plans', url: 'https://www.headspace.com/subscriptions' },
      { title: 'Headspace 2025 Year in Review (Ebb)', url: 'https://www.headspace.com/articles/headspace-2025-year-in-review' },
      { title: 'Ebb voice & memory launch', url: 'https://www.businesswire.com/news/home/20251208896917/en' },
    ],
  },
  {
    id: 'wakingup',
    name: 'Waking Up',
    arena: 'meditation',
    arenaLabel: ARENA_META.meditation.label,
    tagline: 'Secular mindfulness curriculum & philosophy',
    pricing: '$19.99/mo · $129.99–$149.99/yr · Free scholarship',
    annualAnchorUsd: 139.99,
    scaleAndTraction: 'Premium niche leader; 50,000+ active member forum; recurring Wirecutter top pick with high word-of-mouth trust.',
    aiAndPersonalization: 'Fixed 28-day introductory course + curated theory talks; minimal personalization and no AI assistant.',
    wearableAndAudio: 'Studio-recorded voice lessons and long-form interviews; zero wearable integration or adaptive audio.',
    strengths: 'Highest price integrity ($130–$150/yr), teaches “why it works” on Day 1, and “free if you cannot afford it” builds deep brand trust.',
    gapsAndComplaints: 'Philosophically dense for stressed beginners seeking quick sleep or nervous-system relief; no adaptive pacing.',
    position: { adaptivity: 14, embodiment: 56 },
    pillars: { sensing: 'none', aiMemory: 'none', generativeAudio: 'none', outcomeJourney: 'strong' },
    sources: [
      { title: 'Waking Up official site', url: 'https://www.wakingup.com' },
      { title: 'Waking Up 14-day trial & scholarship', url: 'https://www.wakingup.com/14-day-trial' },
    ],
  },
  {
    id: 'endel',
    name: 'Endel',
    arena: 'adaptive-audio',
    arenaLabel: ARENA_META['adaptive-audio'].label,
    tagline: 'Algorithmic psychoacoustic soundscapes synced to biometrics',
    pricing: 'Freemium · ~$34.99/yr · Lifetime ~$124.99',
    annualAnchorUsd: 34.99,
    scaleAndTraction: 'Category pioneer in generative ambient soundscapes with major artist collaborations and Apple Watch / Health Connect integrations.',
    aiAndPersonalization: 'Real-time sound engine dynamically adapts tempo, frequencies, and layers using live HR/HRV, circadian rhythm, and weather.',
    wearableAndAudio: 'True real-time generative instrumental audio + wearable reactivity — but zero spoken guidance, coaching, or emotional check-ins.',
    strengths: 'Effortless zero-friction background utility for focus/sleep; proves consumers understand and pay for real-time adaptive audio.',
    gapsAndComplaints: 'Purely ambient background layer — cannot address cognitive racing thoughts, emotional context, or structured habit formation.',
    position: { adaptivity: 84, embodiment: 72 },
    pillars: { sensing: 'strong', aiMemory: 'none', generativeAudio: 'partial', outcomeJourney: 'none' },
    sources: [
      { title: 'Endel soundscape science', url: 'https://endel.io' },
      { title: 'Endel Apple Watch & HRV integration', url: 'https://www.futurepedia.io/tool/endel' },
    ],
  },
  {
    id: 'balance',
    name: 'Balance',
    arena: 'adaptive-audio',
    arenaLabel: ARENA_META['adaptive-audio'].label,
    tagline: 'Modular personalized 10-day meditation plans',
    pricing: '$11.99/mo · $69.99/yr · Lifetime $399.99',
    annualAnchorUsd: 69.99,
    scaleAndTraction: 'Award-winning personalized meditation app (Google Play Best App alumnus) widely praised for onboarding UX and modular plan pacing.',
    aiAndPersonalization: 'Assembles custom 10-day Foundation plans and single sessions from pre-recorded voice modules based on daily check-in questions.',
    wearableAndAudio: 'High-polish human voice clips stitched dynamically; no generative voice synthesis, conversational chat, or biometric adaptation.',
    strengths: 'Best-in-class daily check-in feedback loop that makes users feel remembered without overwhelming UI complexity.',
    gapsAndComplaints: 'Stitched pre-recorded audio hits a combinatorial ceiling after a few weeks; cannot respond to free-form life events or rough weeks dynamically.',
    position: { adaptivity: 62, embodiment: 76 },
    pillars: { sensing: 'partial', aiMemory: 'partial', generativeAudio: 'none', outcomeJourney: 'strong' },
    sources: [
      { title: 'Balance meditation app', url: 'https://balanceapp.com' },
      { title: 'Balance App Store pricing', url: 'https://apps.apple.com/us/app/balance-meditation-sleep/id1361356590' },
    ],
  },
  {
    id: 'oura',
    name: 'Oura (Advisor + Symptom Radar)',
    arena: 'wearable',
    arenaLabel: ARENA_META.wearable.label,
    tagline: 'Proactive biometric ring + AI health advisor & strain detection',
    pricing: '$5.99/mo · $59/yr (+ $299–$499 ring hardware)',
    annualAnchorUsd: 59,
    scaleAndTraction: 'Leading consumer smart-ring ecosystem; millions of rings sold with industry-benchmark sleep, readiness, and resilience scoring.',
    aiAndPersonalization: 'Oura Advisor pairs long-term biometric history with conversational AI guidance; Symptom Radar flags early physical strain proactively.',
    wearableAndAudio: 'Gold-standard passive sleep/HRV/temperature sensing; minimal small library of static breathwork/audio — no generative session engine.',
    strengths: 'Effortless passive data capture and calm, non-alarmist Symptom Radar UX that drives daily morning opens.',
    gapsAndComplaints: 'Requires expensive ring hardware; tells you “your readiness dropped” but leaves you to find your own way to actually settle tonight.',
    position: { adaptivity: 78, embodiment: 28 },
    pillars: { sensing: 'strong', aiMemory: 'strong', generativeAudio: 'none', outcomeJourney: 'partial' },
    sources: [
      { title: 'Oura Advisor & Membership', url: 'https://ouraring.com/oura-experience' },
      { title: 'Oura Symptom Radar overview', url: 'https://ouraring.com/blog/symptom-radar/' },
    ],
  },
  {
    id: 'whoop',
    name: 'WHOOP (Coach + Journal)',
    arena: 'wearable',
    arenaLabel: ARENA_META.wearable.label,
    tagline: 'High-performance strain, recovery & behavior-impact AI coach',
    pricing: 'One $199/yr · Peak $239/yr · Life $359/yr (band incl.)',
    annualAnchorUsd: 239,
    scaleAndTraction: 'Premium biometric subscription powerhouse; strong athlete & executive retention anchored by WHOOP Journal impact correlations.',
    aiAndPersonalization: 'WHOOP Coach answers questions over live strain/recovery history; Peak/Life add real-time Stress Monitor and Healthspan metrics.',
    wearableAndAudio: 'Continuous 24/7 wearable sensing with behavior-impact math; zero guided sleep audio, meditation, or somatic voice sessions.',
    strengths: 'Proves consumers will pay $200+/yr when data translates into personalized “what actually moves my recovery” insights.',
    gapsAndComplaints: 'High-intensity athletic framing can trigger score anxiety (orthosomnia) for everyday stressed users seeking calm.',
    position: { adaptivity: 72, embodiment: 18 },
    pillars: { sensing: 'strong', aiMemory: 'strong', generativeAudio: 'none', outcomeJourney: 'partial' },
    sources: [
      { title: 'WHOOP membership tiers (One / Peak / Life)', url: 'https://www.whoop.com/us/en/membership/' },
      { title: 'WHOOP Coach AI overview', url: 'https://www.whoop.com/us/en/thelocker/introducing-whoop-coach/' },
    ],
  },
  {
    id: 'rosebud-ash',
    name: 'Rosebud & Ash (AI Companions)',
    arena: 'ai-companion',
    arenaLabel: ARENA_META['ai-companion'].label,
    tagline: 'Long-term memory AI journaling & clinical-adjacent voice companions',
    pricing: '~$12.99–$19.99/mo · ~$89–$149/yr',
    annualAnchorUsd: 109,
    scaleAndTraction: 'Rosebud ($6M seed; 500M+ words journaled; 75% report 30-day improvement); Ash (6–12 mo longitudinal academic PHQ-9 studies).',
    aiAndPersonalization: 'Deep cross-session memory, emotional word-pattern extraction, weekly reflection reports, and low-latency empathetic voice dialogue.',
    wearableAndAudio: 'Text and conversational voice therapy-style dialogue; no wearable biofeedback integration and no soothing soundscape/sleep audio.',
    strengths: 'High perceived empathy, strong weekly pattern insights, and pioneering longitudinal clinical-adjacent outcome validation.',
    gapsAndComplaints: 'Pure talk/typing demands cognitive energy at bedtime when exhausted users simply want to close their eyes and be guided to sleep.',
    position: { adaptivity: 80, embodiment: 34 },
    pillars: { sensing: 'none', aiMemory: 'strong', generativeAudio: 'none', outcomeJourney: 'partial' },
    sources: [
      { title: 'Rosebud AI journal & metrics', url: 'https://www.rosebud.app' },
      { title: 'Ash longitudinal mental health research', url: 'https://www.talktoash.com' },
      { title: 'TechCrunch: Rosebud seed funding', url: 'https://techcrunch.com' },
    ],
  },
]

export const AURELIA_BENCHMARK = {
  name: 'Aurelia (Target Model)',
  position: { adaptivity: 93, embodiment: 92 },
  pillars: {
    sensing: 'strong' as CapabilityLevel,
    aiMemory: 'strong' as CapabilityLevel,
    generativeAudio: 'strong' as CapabilityLevel,
    outcomeJourney: 'strong' as CapabilityLevel,
  },
}

export const AURELIA_PLAYBOOK: readonly PlaybookTrack[] = [
  {
    id: 'moat',
    badge: 'Defend & Deepen Moat',
    tone: 'good',
    title: 'Own the 4-Pillar Closed Loop Nobody Else Ships',
    items: [
      {
        heading: 'From biometric strain straight into a bespoke 8-minute audio chapter',
        detail: 'Where Oura & WHOOP stop at text alerts and Endel plays instrumental soundscapes, Aurelia converts check-in + wearable strain directly into a spoken + ambient chapter tuned via AKP 3.0.',
      },
      {
        heading: 'Solve the 31% “Success Paradox” via Mood → Habit → Skill graduation',
        detail: 'Instead of trapping members in a repetitive library until they cancel once they feel better, Aurelia celebrates mastery of Sleep and seamlessly invites the next StateFlip (Unwind, Morning Clarity, Resilience).',
      },
      {
        heading: 'Gentle Mode protects the 22% who churn during rough weeks',
        detail: 'Auto-shortening chapters to 8 min and removing punitive streaks during dips directly addresses the #2 retention leak in digital wellness.',
      },
    ],
  },
  {
    id: 'gaps',
    badge: 'Close Credibility Gaps',
    tone: 'serious',
    title: 'Eliminate Trust & Proof Barriers Before Scaling Paid Acquisition',
    items: [
      {
        heading: 'Publish real longitudinal check-in outcomes (Ash & Rosebud benchmark)',
        detail: 'Turn daily pre/post check-ins and 30-day comfort index shifts into a transparent outcomes sheet before pitching employers, insurers, or retreat partners.',
      },
      {
        heading: 'Zero-surprise billing & 1-tap cancel (fix Calm/Headspace’s #1 complaint)',
        detail: 'Send a clear reminder 48 hours before any trial converts and make cancellation effortless — turning billing trust into organic referral leverage.',
      },
      {
        heading: 'Crystal-clear safety handover & non-therapist boundaries (Ebb benchmark)',
        detail: 'Keep crisis routing fast, warm, and transparent so users and B2B buyers trust AI voice interactions.',
      },
    ],
  },
  {
    id: 'pricing',
    badge: 'Pricing & Go-To-Market',
    tone: 'info',
    title: 'Anchor Smartly Between Libraries and Wearables',
    items: [
      {
        heading: 'Consumer Plus target: $79–$99/yr ($12.99/mo) with free starter chapters',
        detail: 'Sits cleanly above static $69.99 libraries (justified by bespoke generative audio + AI planner) while remaining 30–60% below Waking Up ($139.99) and WHOOP ($199–$359).',
      },
      {
        heading: 'Add a “Need support? Free access” scholarship tier (Waking Up lesson)',
        detail: 'Builds outsized brand goodwill and organic community advocacy at negligible marginal inference cost.',
      },
      {
        heading: 'B2B2C Creator & Retreat wedge before heavy Enterprise HR sales',
        detail: 'Calm Health & Headspace own slow enterprise RFP cycles; Aurelia’s Creator recreation lineage + Retreat packs create a capital-efficient distribution moat.',
      },
    ],
  },
]
