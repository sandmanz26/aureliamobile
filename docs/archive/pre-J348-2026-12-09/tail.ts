/* ======================================================== AKP readiness */

/**
 * AKP readiness (U232, J321): readiness for the backend team to consume the
 * AKP knowledge base. The score is `akpBackendReadiness()` (ten checks on the
 * AKP 3.0 records) and IS the Knowledge base dimension's real score, so the
 * dashboard shows it twice and counts it once. Review status, evidence level,
 * a safety list and chapter content input are a validation checklist:
 * information only, never scored, never a blocker or a lever.
 */
export interface ValidationItem {
  id: 'review' | 'evidence' | 'safety' | 'chapters'
  title: string
  status: string
  line: string
}

export interface AkpReadiness {
  /** 0–100, the Knowledge base dimension's real score. */
  score: number
  built: number
  weight: number
  dimension: DimensionId
  criteria: AkpBackendReadiness['criteria']
  /** What to do next: engineering steps, biggest gain first, in knowledge-base points. */
  levers: AkpBackendReadiness['levers']
  /** What AKP covers: information only. */
  covers: {
    total: number
    functions: { name: string; count: number }[]
    subBranches: number
    tiers: { core: number; extended: number; dormant: number }
    flips: number
    chapterPlans: number
    fields: { name: string; what: string }[]
  }
  /** Not counted. */
  validation: ValidationItem[]
}

/** What one AKP record holds, in plain words. */
export const AKP_RECORD_FIELDS: { name: string; what: string }[] = [
  { name: 'Id', what: 'A stable id: function, dimension and number' },
  { name: 'Name', what: 'Four words or fewer, sentence case' },
  { name: 'Function and dimension', what: 'Wellness, Product, Business, Brand or Analysis, and the area inside it' },
  { name: 'Sub-branch', what: 'The Wellness sub-branch or the Business dimension code' },
  { name: 'Layer', what: 'Outcome, mechanism, method, technique, skill, person context or signal' },
  { name: 'Media', what: 'Script, voice, music, image or video, for a media AKP' },
  { name: 'Tier', what: 'Core, extended or dormant, with the reason' },
  { name: 'Links', what: 'The StateFlips it serves and the chapters it is used in' },
  { name: 'Earlier ids', what: 'The sheet id and the previous id, kept so nothing is lost' },
]

export function akpReadiness(f: BrainFacts = brainFacts(), cfg: ReadinessConfig = READINESS_CONFIG): AkpReadiness {
  const s = akp3Summary()
  const rows = akp3()
  const b = akpBackendReadiness()
  const k = score(f, cfg).dimensions.find((d) => d.id === 'knowledge')!
  const gain = (pts: number) => score({ ...f, akpBackendScore: Math.min(100, f.akpBackendScore + pts) }, cfg).dimensions.find((d) => d.id === 'knowledge')!.real - k.real
  const reviewed = s.byReview.reviewed + s.byReview.approved
  return {
    score: k.real,
    built: k.built,
    weight: k.weight,
    dimension: 'knowledge',
    criteria: b.criteria,
    levers: b.levers.map((l) => ({ ...l, points: gain(l.points) })),
    covers: {
      total: s.total,
      functions: s.byFunction.map((x) => ({ name: x.fn, count: x.total })),
      subBranches: new Set(rows.filter((r) => r.fn === 'Wellness' && r.sub).map((r) => r.sub)).size,
      tiers: { core: s.byTier.core, extended: s.byTier.extended, dormant: s.byTier.dormant },
      flips: f.flips,
      chapterPlans: f.flipsWithPlan,
      fields: AKP_RECORD_FIELDS,
    },
    validation: [
      { id: 'review', title: 'Expert review of core AKPs', status: `${fmt(reviewed)} of ${fmt(s.byTier.core)} reviewed`, line: 'A wellness expert reads the core: name, definition, source and claim.' },
      { id: 'evidence', title: 'Evidence sources', status: `${fmt(s.byEvidence['evidence-backed'])} evidence-backed, ${fmt(s.byEvidence['practice-based'])} practice-based, ${fmt(s.byEvidence.draft)} draft`, line: 'A published source named on the AKP itself, where one exists.' },
      { id: 'safety', title: 'Contraindications and safety list', status: 'Not started', line: 'Which techniques to avoid, and for whom; no AKP carries this yet.' },
      { id: 'chapters', title: 'Chapter content input', status: `${fmt(f.flipsWithPlan)} of ${fmt(f.flips)} StateFlips`, line: 'The business owner’s content for each chapter; sleep has it.' },
    ],
  }
}
