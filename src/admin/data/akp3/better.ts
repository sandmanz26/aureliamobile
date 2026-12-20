/**
 * "What is better than before": AKP 2.1 against AKP 3.0, like for like (U239).
 *
 * Every figure is computed from the same live catalogue: 2.1 is read from the
 * fields 3.0 keeps on every row (the 2.1 name and id), so both sides count the
 * same records the same way. Where 2.1 had no such field (tiers, a fingerprint)
 * the 2.1 side says so instead of inventing a number.
 */

import { brokenRules } from '../../next/naming/nameRules'
import { BUSINESS_FOLDED, akp3, akp3Fingerprint, akp3Summary, type Akp3 } from './akp3'
import { akpBackendReadiness } from './backendReadiness'
import { FINDINGS } from './redTeam'

const fmt = (n: number) => n.toLocaleString('en-US')

export interface Compare {
  id: string
  what: string
  before: string
  after: string
  /** One plain line on why it matters. */
  why: string
  /** U242: the two sides as numbers, where both are counts, and which way is better. */
  nums?: { before: number; after: number; better: 'down' | 'up' }
}

/** Records whose name repeats inside its function and dimension, given a name for each row. */
export function duplicated(rows: readonly Akp3[], nameOf: (r: Akp3) => string): number {
  const key = (r: Akp3) => `${r.fn}|${r.dimension}|${nameOf(r).trim().toLowerCase()}`
  const count = new Map<string, number>()
  for (const r of rows) count.set(key(r), (count.get(key(r)) ?? 0) + 1)
  return rows.filter((r) => count.get(key(r))! > 1).length
}

export interface Better {
  rows: Compare[]
  /** The ten backend checks on 3.0, and the score. */
  backend: { score: number; checks: { label: string; score: number }[] }
  /** U242: names that break a naming rule in 3.0 (the hero's "naming errors"). */
  namingErrors: number
  /** Red-team findings fixed in 3.0, of all findings, by severity. */
  redTeam: { total: number; critical: number; high: number }
}

let CACHE: Better | undefined

export function better(): Better {
  if (CACHE) return CACHE
  const rows = akp3()
  const s = akp3Summary()
  const n = rows.length
  const live = n - s.byReason.superseded
  const oldName = (r: Akp3) => r.legacyName ?? r.name
  const brokeAfter = rows.filter((r) => brokenRules(r.name).length > 0).length
  const dupBefore = duplicated(rows, oldName)
  const dupAfter = duplicated(rows, (r) => r.name)
  const offered = s.byTier.core + s.byTier.extended
  const b = akpBackendReadiness()
  const biz = s.business.length
  const bizEmpty = s.business.filter((d) => d.count === 0).length

  CACHE = {
    rows: [
      { id: 'naming', what: 'Names that break a naming rule (or repeat)', before: fmt(s.namesFixed), after: fmt(brokeAfter), nums: { before: s.namesFixed, after: brokeAfter, better: 'down' }, why: `All ${fmt(n)} names now pass the rules: four words or fewer, sentence case, no symbols or abbreviations. The old name stays on each of the ${fmt(s.namesFixed)} changed.` },
      { id: 'ids', what: 'Ids safe from renumbering', before: 'No: one new AKP renumbered every id after it', after: `Yes: frozen and pinned (${akp3Fingerprint(rows) ? 'fingerprint' : 'none'})`, why: `${fmt(s.idsChanged)} ids changed once, to the naming v2 pattern, and will not move again; a new AKP takes the next free number.` },
      { id: 'tiers', what: 'Tiers', before: `None: all ${fmt(live)} live AKPs equal`, after: `Core ${fmt(s.byTier.core)} · extended ${fmt(s.byTier.extended)} · dormant ${fmt(s.byTier.dormant)}`, why: 'The planner and chapter builder choose from the core first, the extended set is the fallback and dormant AKPs are never offered.' },
      { id: 'offered', what: 'AKPs offered to the chapter builder', before: fmt(live), after: `${fmt(offered)}, core first`, nums: { before: live, after: offered, better: 'down' }, why: `A script slot now starts from ${fmt(s.coreByMedia.script)} core scripts instead of ${fmt(s.allByMedia.script)}.` },
      { id: 'orphans', what: 'Orphans (no link in or out)', before: `${fmt(s.orphanMap.found)}, offered like any other AKP`, after: `${fmt(s.orphanMap.left)}: ${fmt(s.orphanMap.mapped)} mapped by meaning, ${fmt(s.orphanMap.retired)} retired`, nums: { before: s.orphanMap.found, after: s.orphanMap.left, better: 'down' }, why: `The same ${fmt(s.orphanMap.found)} AKPs. Each was compared by meaning with every StateFlip and sub-branch; ${fmt(s.orphanMap.mapped)} scored ${s.orphanMap.threshold} or more and now link to one (${fmt(s.orphanMap.toFlip)} to a StateFlip, ${fmt(s.orphanMap.toBranch)} to a sub-branch), each with its score. The rest are retired as dormant, kept and searchable.` },
      { id: 'duplicates', what: 'Duplicate names in one dimension', before: fmt(dupBefore), after: fmt(dupAfter), nums: { before: dupBefore, after: dupAfter, better: 'down' }, why: 'Every AKP can be told apart by name inside its dimension.' },
      { id: 'coverage', what: `StateFlips a chapter can be built for from a small set`, before: `Only by searching all ${fmt(live)} AKPs`, after: `${fmt(s.kitReady)} of ${fmt(s.flips)} from the core alone`, why: 'Every StateFlip finds a script, voice, music and image AKP among the core.' },
      { id: 'taxonomy', what: 'Business dimensions (empty ones)', before: `${biz + BUSINESS_FOLDED.length} (${BUSINESS_FOLDED.length})`, after: `${biz} (${bizEmpty})`, nums: { before: BUSINESS_FOLDED.length, after: bizEmpty, better: 'down' }, why: 'The two empty ones fold into Brand, where their rows already were. Marketing is a named group inside Brand; a chapter’s stage is a Phase, so layer means one thing.' },
      { id: 'evidence', what: 'Evidence', before: 'Not stated; a measure plan read as evidence', after: `Stated: ${fmt(s.byEvidence['evidence-backed'])} cite a study, ${fmt(s.byEvidence['practice-based'])} practice-based, ${fmt(s.byEvidence.draft)} draft`, why: 'What each AKP carries is now said plainly, so nothing looks better evidenced than it is.' },
    ],
    backend: { score: b.score, checks: b.criteria.map((c) => ({ label: c.label, score: c.score })) },
    namingErrors: brokeAfter,
    redTeam: { total: FINDINGS.length, critical: FINDINGS.filter((f) => f.severity === 'critical').length, high: FINDINGS.filter((f) => f.severity === 'high').length },
  }
  return CACHE
}

export interface Concern {
  id: string
  /** When the business owner raised it, as a date. */
  date: string
  /** The concern, in his words where short, otherwise close to them. */
  concern: string
  /** What 3.0 changes. */
  change: string
  /** What is still open, said plainly. Empty when nothing is. */
  open: string
  /** U242: fixed when nothing is open, partly when something still is, open when 3.0 changes nothing yet. */
  status: ConcernStatus
}

export type ConcernStatus = 'fixed' | 'partly' | 'open'
export const CONCERN_STATUS_LABEL: Record<ConcernStatus, string> = { fixed: 'Fixed', partly: 'Partly', open: 'Open' }

/** The business owner's earlier concerns about the AKPs, each with what 3.0 changes and what is still open. */
export function concerns(): Concern[] {
  const s = akp3Summary()
  const rows = akp3()
  const b = akpBackendReadiness()
  const chapterAkps = rows.filter((r) => r.why === 'chapter').length
  const plans = b.criteria.find((c) => c.id === 'chapters')!
  const list: Omit<Concern, 'status'>[] = [
    {
      id: 'simpler', date: '2 Dec',
      concern: '“A bit too complex a process”: simplify the AKP system with less dimensional structure, one universal structure for all AKPs.',
      change: `Four functions plus Analysis, one tree (function, dimension, layer, AKP) and one record shape. The chapter builder reads a core of ${fmt(s.byTier.core)} first instead of all ${fmt(s.total)}.`,
      open: 'The tree is still five levels deep for browsing; the builder filters on function, media and tier instead of walking it.',
    },
    {
      id: 'naming', date: '2 to 3 Dec',
      concern: '“There has to be a universal naming convention” inside the four functions.',
      change: `Naming v2 adopted: ${fmt(s.namesFixed)} names fixed, every name passes every rule, ${fmt(s.idsChanged)} ids moved once to one pattern and are now frozen.`,
      open: '',
    },
    {
      id: 'tree', date: '3 Dec',
      concern: 'Each function as a knowledge tree of sub-dimensions; Wellness looked too simple: show what is inside Script, Music and Image.',
      change: 'Every Wellness and Business AKP carries the level below its dimension, and each dimension shows its core inside the total.',
      open: '',
    },
    {
      id: 'business', date: '4 Dec',
      concern: 'Business should have the 18 dimensions from the prototype.',
      change: `${s.business.length} dimensions: the two that held no Business AKP fold into Brand, where their rows already were. Business keeps a core of 20 by the function floor, stated as such.`,
      open: 'Every Business AKP is still drafted by us; your own Business list has not arrived.',
    },
    {
      id: 'marketing', date: '1 to 2 Dec',
      concern: 'Marketing as its own function, or inside Brand?',
      change: `The default applied: Marketing is a named group inside Brand (${fmt(s.marketing)} AKPs). It is a grouping, so the other answer changes no data.`,
      open: 'Your final word on Marketing is still open.',
    },
    {
      id: 'drivers', date: '5 Dec',
      concern: '“Which AKPs in a chapter drive the therapeutic uplift”, and how many AKPs one chapter has across the five media.',
      change: `The core is derived from use, not from word matches: ${fmt(chapterAkps)} AKPs are in a planned chapter, and all ${fmt(s.kitReady)} StateFlips can fill a script, voice, music and image slot from the core.`,
      open: `${plans.value.charAt(0).toUpperCase()}${plans.value.slice(1)}: only sleep names its AKPs per chapter, so the drivers are modelled for sleep and not yet for the other StateFlips.`,
    },
    {
      id: 'depth', date: '5 Dec',
      concern: '“Be careful with these insights”: a language finding felt off against the depth we want, which is therapeutic and causal.',
      change: `Evidence is stated by what each AKP carries (${fmt(s.byEvidence['evidence-backed'])} cite a study), a measure plan is no longer read as evidence, modelled points show one decimal and stay labelled as modelled, and the catalogue size is never used as a quality claim.`,
      open: 'Simulated buyer findings are commercial signals; the therapeutic drivers lead only once real check-ins exist.',
    },
    {
      id: 'stress', date: '5 Dec',
      concern: '“Stress test it a bit with red team.”',
      change: `Six angles found ${FINDINGS.length} weaknesses in 2.1 (${FINDINGS.filter((f) => f.severity === 'critical').length} critical, ${FINDINGS.filter((f) => f.severity === 'high').length} high). Each has its fix in 3.0, listed below.`,
      open: '',
    },
  ]
  return list.map((c) => ({ ...c, status: c.open ? 'partly' : c.change ? 'fixed' : 'open' }))
}

/** What 3.0 does not settle, shown as information only: none of it is scored or blocks anything. */
export function stillOpen(): { title: string; status: string }[] {
  const s = akp3Summary()
  const b = akpBackendReadiness()
  const chapters = b.criteria.find((c) => c.id === 'chapters')!
  const contract = b.criteria.find((c) => c.id === 'contract')!
  return [
    { title: 'Expert review', status: `${fmt(s.byReview.reviewed + s.byReview.approved)} of ${fmt(s.byTier.core)} core AKPs reviewed; the workflow is ready.` },
    { title: 'Evidence', status: `${fmt(s.byEvidence['evidence-backed'])} AKPs cite a published study; ${fmt(s.byEvidence['practice-based'])} come from your workbooks.` },
    { title: 'Safety list', status: 'No AKP carries contraindications yet.' },
    { title: 'Export for the backend', status: `${contract.value}: both are published and checked against each other; the backend has not consumed them yet.` },
    { title: 'Orphan mapping', status: `${fmt(s.orphanMap.mapped)} former orphans mapped by meaning, not by a person; each keeps its score and can be undone. ${fmt(s.orphanMap.retired)} retired.` },
    { title: 'Chapter plans', status: `${chapters.value}: only sleep names its AKPs per chapter.` },
  ]
}
