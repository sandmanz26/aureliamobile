// The learning job (nightly, `POST /v1/internal/jobs/learning`): check-ins →
// practice stats → Beta posteriors → a NEW model version. It never edits the
// active version in place; activating a version and rolling back are separate,
// explicit steps (model_versions.status), so a bad night can be undone by
// pointing back at the previous id.
//
// Pure: the inputs and the clock are passed in; the output is the row to store.

import type { Catalogue } from '../brain/catalogue.js'
import type { PracticeForAi } from '../brain/tools.js'
import type { Evidence, Posterior } from './bandit.js'
import { PRIORS, posteriorOf, seededRandom, seedOf, thompsonRank } from './bandit.js'
import type { CheckInFact, PracticeStat } from './stats.js'
import { practiceStats } from './stats.js'

export interface ModelVersion {
  id: string
  kind: 'bandit-weights'
  parentId: string | null
  createdAt: string
  /** Inputs that make it reproducible. */
  inputs: { checkIns: number; people: number; brainVersion: string; priors: Record<Evidence, Posterior> }
  stats: PracticeStat[]
  /** `${family}|${practiceId}` → posterior. */
  posteriors: Record<string, Posterior>
  /** Stage the loop is allowed to act at (LEARNING-LOOP.md); below it the version is shadow-only. */
  stage: 1 | 2 | 3 | 4
  status: 'shadow' | 'candidate'
}

/** Minimum real data before the bandit may reorder offers for real people (LEARNING-LOOP.md). */
export const STAGE_GATES = { banditPeople: 10, banditCheckIns: 100, personalPeople: 30, predictionPeople: 100 } as const

export function runLearningJob(input: { facts: readonly CheckInFact[]; catalogue: Catalogue; parentId: string | null; id: string; now: string }): ModelVersion {
  const stats = practiceStats(input.facts.filter((f) => input.catalogue.practices[f.practiceId]))
  const posteriors: Record<string, Posterior> = {}
  for (const s of stats) {
    const evidence = evidenceOf(input.catalogue, s.family, s.practiceId)
    posteriors[`${s.family}|${s.practiceId}`] = posteriorOf(PRIORS[evidence], s.successes, s.failures)
  }
  const people = new Set(input.facts.map((f) => f.userId)).size
  const checkIns = input.facts.length
  const canBandit = people >= STAGE_GATES.banditPeople && checkIns >= STAGE_GATES.banditCheckIns
  return {
    id: input.id,
    kind: 'bandit-weights',
    parentId: input.parentId,
    createdAt: input.now,
    inputs: { checkIns, people, brainVersion: input.catalogue.brain, priors: PRIORS },
    stats,
    posteriors,
    stage: canBandit ? 2 : 1,
    status: canBandit ? 'candidate' : 'shadow',
  }
}

function evidenceOf(cat: Catalogue, family: string, practiceId: string): Evidence {
  const row = (cat.needMap[family] ?? []).find(([id]) => id === practiceId)
  return row?.[2] ?? cat.practices[practiceId]?.e ?? 'emerging'
}

/**
 * The ranking the coach turn uses (`TurnDeps.rank`). With no active version, or
 * a shadow one, it returns the brain's own order unchanged.
 */
export function rankerFor(version: ModelVersion | null, family: string, seedParts: string[]): (allowed: PracticeForAi[]) => PracticeForAi[] {
  if (!version || version.status === 'shadow') return (allowed) => allowed
  const map = new Map<string, Posterior>()
  for (const [key, p] of Object.entries(version.posteriors)) {
    const [fam, id] = key.split('|')
    if (fam === family) map.set(id, p)
  }
  return (allowed) => thompsonRank(allowed, map, seededRandom(seedOf(version.id, family, ...seedParts)))
}
