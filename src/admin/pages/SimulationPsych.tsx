import PSYCH_FILE from '../../../docs/simulation/board/series-b/lib/world/persona-psychology.json'
import { InfoTip } from './SimulationInfoTip'

/**
 * J448: each persona's psychology on the board's person card: the MBTI type as a label, the Big Five as mini-bars (the
 * operative variables), and the AI-interaction profile in a few words. The data and the formula live in
 * docs/simulation/board/series-b/lib/world/persona-psychology.json (assumption A-psych, OFF in iterations 1st to 8th).
 */
type Trait = 'O' | 'C' | 'E' | 'A' | 'N'
type Profile = {
  mbti: string
  why: string
  flag?: string
  bigFive: Record<Trait, number>
  ai: { trust: number; disclosure: number; longWords: number; repetition: number; triggers: string[]; note: string; writesFirst: number }
  params: { derived: { opensChapter: number } }
}
type PsychFile = {
  caveat: string
  people: Record<string, Profile>
  coverage: { types: string[]; of: number; missing: string[]; spread: Record<Trait, { min: number; max: number }> }
}
const PSYCH = PSYCH_FILE as unknown as PsychFile
const TRAITS: [Trait, string][] = [['O', 'Openness'], ['C', 'Conscientiousness'], ['E', 'Extraversion'], ['A', 'Agreeableness'], ['N', 'Neuroticism']]
const level = (x: number) => (x < 0.4 ? 'low' : x < 0.6 ? 'medium' : 'high')
const pct = (x: number) => `${Math.round(x * 100)}%`

const psychOf = (id: string): Profile | null => PSYCH.people[id] ?? null

export function PersonaPsych({ id }: { id: string }) {
  const p = psychOf(id)
  if (!p) return null
  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-12 gap-y-4 text-12 text-adm-ink-2" data-sim-psych={id}>
      <span className="inline-flex items-center gap-4">
        <span className="rounded-4 bg-adm-ink px-6 py-1 text-11 font-semibold tracking-wide text-adm-surface">{p.mbti}</span>
        <InfoTip label="personality">
          <span className="block">{p.why}</span>
          {p.flag && <span className="mt-4 block">{p.flag}</span>}
          <span className="mt-4 block text-adm-muted">{PSYCH.caveat} Assumed for a fictional persona, not measured (A-psych, off in 1st to 8th).</span>
        </InfoTip>
      </span>
      <span className="inline-flex items-end gap-4" role="img" aria-label={`Big Five: ${TRAITS.map(([k, n]) => `${n} ${p.bigFive[k]}`).join(', ')}`}>
        {TRAITS.map(([k, n]) => (
          <span key={k} className="flex flex-col items-center gap-1" title={`${n} ${p.bigFive[k]} of 100`}>
            <span className="flex h-16 w-8 items-end overflow-hidden rounded-2 bg-adm-line">
              <span className="block w-full bg-adm-s1" style={{ height: `${p.bigFive[k]}%` }} />
            </span>
            <span className="text-[9px] leading-none text-adm-muted">{k}</span>
          </span>
        ))}
      </span>
      <span>
        <b className="font-medium text-adm-ink">With AI</b> trust {level(p.ai.trust)} · shares {level(p.ai.disclosure)} · writes first {pct(p.ai.writesFirst)} · long text over {p.ai.longWords} words
        <InfoTip label="with AI">
          <span className="block">{p.ai.note}</span>
          <span className="mt-4 block">Drops off on: {p.ai.triggers.join('; ')}.</span>
          <span className="mt-4 block">Repetition sensitivity {level(p.ai.repetition)}. Would open a chapter first: {pct(p.params.derived.opensChapter)} (for future iterations).</span>
        </InfoTip>
      </span>
    </div>
  )
}

/** One line: MBTI types covered of 16 and each trait's spread across the ten. */
export function PsychCoverageLine() {
  const c = PSYCH.coverage
  return (
    <p className="mt-6 text-11 text-adm-muted" data-sim-psych-coverage>
      Personality: {c.types.length} of {c.of} MBTI types · {TRAITS.map(([k]) => `${k} ${c.spread[k].min}–${c.spread[k].max}`).join(' · ')}
      <InfoTip label="personality coverage">
        Missing types: {c.missing.join(', ')}. No one is low in neuroticism (all ten start from a bad state). {PSYCH.caveat}
      </InfoTip>
    </p>
  )
}
