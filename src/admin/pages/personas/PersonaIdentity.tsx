import { ArrowRight, Fingerprint, type LucideIcon, BrainCircuit, Megaphone, Smartphone, Sprout, Store } from 'lucide-react'
import { useMemo } from 'react'
import { Panel } from '../../components/ui'
import { IDENTITY_DIMENSIONS, identitiesV4, identitySummary, type Archetype, type IdentityKey, type IdentityV4 } from '../../data/personaIdentityV4'
import { generatePersonasV4 } from '../../data/personasV4'

/*
 * Personas, item 5 of the Monday list made visible (U162, J216; foundation
 * audit P0-9). Each of the 1,000 made-up people has a 12-part Wellness
 * Identity (the Grand 12 of his workbook) and a mindspace across wellness,
 * product, business and brand. Until U162 both showed only inside one
 * person's drawer; here they are on the page itself: a summary visual for the
 * Summary tab and a full section for Detail. All of it is read from
 * personaIdentityV4.ts; nothing is typed in.
 */

const ARCH_FILL: Record<Archetype, string> = { Achiever: 'bg-adm-s1', Seeker: 'bg-adm-s2', Explorer: 'bg-adm-s3', Guardian: 'bg-adm-s4', Rebuilder: 'bg-adm-ink-2', Caregiver: 'bg-adm-axis' }
const ARCHETYPES: Archetype[] = ['Achiever', 'Seeker', 'Explorer', 'Guardian', 'Rebuilder', 'Caregiver']
const pct = (k: number, n: number) => `${Math.round((k / Math.max(1, n)) * 100)}%`

const MIND: { key: keyof IdentityV4['mindspace']; label: string; icon: LucideIcon }[] = [
  { key: 'wellness', label: 'Wellness', icon: Sprout },
  { key: 'product', label: 'Product', icon: Smartphone },
  { key: 'business', label: 'Business', icon: Store },
  { key: 'brand', label: 'Brand', icon: Megaphone },
]

function useIdentityFacts() {
  return useMemo(() => {
    const ids = [...identitiesV4().values()]
    const people = new Map(generatePersonasV4().map((p) => [p.id, p]))
    const top = (key: IdentityKey, k = 3) => {
      const m = new Map<string, number>()
      for (const x of ids) m.set(x.dims[key].value, (m.get(x.dims[key].value) ?? 0) + 1)
      return { distinct: m.size, values: [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, k) }
    }
    const s = identitySummary()
    const commonest = ARCHETYPES.reduce((a, b) => ((s.archetype[b] ?? 0) > (s.archetype[a] ?? 0) ? b : a))
    // The example: the first person (by id) of the commonest archetype with no risk flag and a filled wellness mindspace.
    const example = ids.filter((x) => x.archetype === commonest && !people.get(x.id)?.riskFlag).sort((a, b) => a.id.localeCompare(b.id))[0]
    return { ids, s, top, example, exampleName: example ? people.get(example.id)?.name ?? example.id : '' }
  }, [])
}

function ArchetypeBar({ s }: { s: ReturnType<typeof identitySummary> }) {
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className="flex h-14 min-w-0 overflow-hidden rounded-full bg-adm-hover" role="img" aria-label={`Archetype mix: ${ARCHETYPES.map((a) => `${a} ${s.archetype[a] ?? 0}`).join(', ')}`}>
        {ARCHETYPES.map((a) => (
          <span key={a} className={ARCH_FILL[a]} style={{ width: pct(s.archetype[a] ?? 0, s.people) }} />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-12 gap-y-4 text-12 text-adm-ink-2">
        {ARCHETYPES.map((a) => (
          <li key={a} className="inline-flex items-center gap-4">
            <span className={`size-8 shrink-0 rounded-2 ${ARCH_FILL[a]}`} aria-hidden="true" />
            {a} <span className="tabular-nums text-adm-ink">{s.archetype[a] ?? 0}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function MindspaceGrid({ id, name }: { id: IdentityV4; name: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <p className="text-12 text-adm-ink-2">
        Mindspace of one person, <span className="font-medium text-adm-ink">{name}</span> ({id.archetype}):
      </p>
      <ul className="grid min-w-0 gap-6 sm:grid-cols-2" data-mindspace>
        {MIND.map((m) => {
          const Icon = m.icon
          return (
            <li key={m.key} className="flex min-w-0 gap-8 rounded-8 border border-adm-line bg-adm-surface p-10">
              <Icon size={16} strokeWidth={1.75} aria-hidden="true" className="mt-2 shrink-0 text-adm-ink-2" />
              <span className="flex min-w-0 flex-col gap-2">
                <span className="text-12 font-semibold text-adm-ink">{m.label}</span>
                <span className="text-12 text-adm-ink-2">{id.mindspace[m.key].headline}</span>
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** Summary tab: archetype mix, the 12 dimensions as a strip, and one person's mindspace. */
export function PersonaIdentityVisual() {
  const f = useIdentityFacts()
  return (
    <section className="flex min-w-0 flex-col gap-12" data-identity-visual>
      <h3 className="flex items-center gap-8 text-13 font-semibold text-adm-ink">
        <Fingerprint size={16} strokeWidth={1.75} aria-hidden="true" className="text-adm-ink-2" />
        Every one of the {f.s.people.toLocaleString('en-US')} has a 12-part wellness identity and a mindspace
      </h3>
      <ArchetypeBar s={f.s} />
      <ol className="grid min-w-0 grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6" aria-label="The 12 wellness identity dimensions, with the commonest value" data-identity-strip>
        {IDENTITY_DIMENSIONS.map((d, i) => {
          const t = f.top(d.key, 1).values[0]
          return (
            <li key={d.key} className="flex min-w-0 flex-col gap-2 rounded-8 border border-adm-line bg-adm-bg p-8">
              <span className="text-11 text-adm-muted">
                {i + 1}. {d.name.replace(/ \(Governance\)$/, '')}
              </span>
              <span className="truncate text-12 font-medium text-adm-ink" title={t?.[0]}>
                {t?.[0]}
              </span>
              <span className="text-11 tabular-nums text-adm-ink-2">{pct(t?.[1] ?? 0, f.s.people)} of people</span>
            </li>
          )
        })}
      </ol>
      {f.example && <MindspaceGrid id={f.example} name={f.exampleName} />}
    </section>
  )
}

const AI_SYSTEM: { title: string; text: string }[] = [
  { title: 'State', text: 'Their condition in five dimensions (scores 0–100) and their 12-part identity: what they want, how they feel, how they learn, what helps them, what to avoid.' },
  { title: 'What updates it', text: 'Each check-in moves the condition by the marker change; the identity’s meta dimension keeps a version and how uncertain it still is (today: v1 for everyone).' },
  { title: 'What it predicts', text: 'Their StateFlip, its chance it works and chapters (StateFlips model), whether they would pay (buyer tests 8 and 9), and the AKPs their chapter is built from.' },
]

/** Detail tab: every dimension's spread, the archetype and value mix, one mindspace, and the persona as an AI system. */
export function PersonaIdentitySection() {
  const f = useIdentityFacts()
  const mix = (title: string, m: Record<string, number>) => (
    <div className="flex min-w-0 flex-col gap-4">
      <h4 className="text-12 font-semibold text-adm-ink">{title}</h4>
      <ul className="flex flex-col gap-2 text-12 text-adm-ink-2">
        {Object.entries(m)
          .sort((a, b) => b[1] - a[1])
          .map(([k, v]) => (
            <li key={k} className="grid grid-cols-[minmax(0,110px)_minmax(0,1fr)_40px] items-center gap-6">
              <span className="truncate">{k}</span>
              <span className="h-6 rounded-full bg-adm-hover">
                <span className="block h-6 rounded-full bg-adm-s1" style={{ width: pct(v, f.s.people) }} />
              </span>
              <span className="text-right tabular-nums">{v}</span>
            </li>
          ))}
      </ul>
    </div>
  )
  return (
    <section id="identity" className="scroll-mt-16">
      <Panel title="Wellness identity and mindspace, all 1,000 people" description="The 12 dimensions of the business owner’s Wellness Identity workbook (Grand 12), worked out for each made-up person from their life, condition and answers, and the mindspace each person has across wellness, product, business and brand. Open any person below for theirs in full.">
        <div className="grid min-w-0 gap-16 lg:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-10">
            <h3 className="text-13 font-semibold text-adm-ink">Archetypes</h3>
            <ArchetypeBar s={f.s} />
            <div className="grid min-w-0 gap-12 sm:grid-cols-3">
              {mix('How they learn', f.s.cogStyle)}
              {mix('What they value', f.s.value)}
              {mix('Spiritual language', f.s.spiritual)}
            </div>
            <p className="text-12 text-adm-ink-2">
              {f.s.flagged} people carry at least one identity flag (a contraindication or a risk sensitivity) that rules some chapters out. {f.s.incoherent} identities contradict their person.
            </p>
          </div>
          {f.example && <MindspaceGrid id={f.example} name={f.exampleName} />}
        </div>
        <h3 className="text-13 font-semibold text-adm-ink">The 12 dimensions: the three commonest values of each</h3>
        <ol className="grid min-w-0 gap-8 md:grid-cols-2 xl:grid-cols-3" data-identity-dimensions>
          {IDENTITY_DIMENSIONS.map((d, i) => {
            const t = f.top(d.key)
            return (
              <li key={d.key} className="flex min-w-0 flex-col gap-4 rounded-8 border border-adm-line p-10">
                <span className="flex items-baseline justify-between gap-6">
                  <span className="text-12 font-semibold text-adm-ink">
                    {i + 1}. {d.name}
                  </span>
                  <span className="shrink-0 text-11 text-adm-muted">
                    {d.akp} · {t.distinct} values
                  </span>
                </span>
                <ul className="flex flex-col gap-2 text-12 text-adm-ink-2">
                  {t.values.map(([v, n]) => (
                    <li key={v} className="grid grid-cols-[minmax(0,1fr)_40px] items-center gap-6">
                      <span className="flex min-w-0 flex-col gap-2">
                        <span className="truncate" title={v}>
                          {v}
                        </span>
                        <span className="h-4 rounded-full bg-adm-hover">
                          <span className="block h-4 rounded-full bg-adm-s2" style={{ width: pct(n, f.s.people) }} />
                        </span>
                      </span>
                      <span className="text-right tabular-nums">{pct(n, f.s.people)}</span>
                    </li>
                  ))}
                </ul>
              </li>
            )
          })}
        </ol>
        <h3 className="flex items-center gap-8 text-13 font-semibold text-adm-ink">
          <BrainCircuit size={16} strokeWidth={1.75} aria-hidden="true" className="text-adm-ink-2" />
          Each persona as its own AI system (his words, 26 Nov): what exists today
        </h3>
        <ol className="grid min-w-0 gap-8 lg:grid-cols-[1fr_auto_1fr_auto_1fr] lg:items-stretch" data-ai-system>
          {AI_SYSTEM.map((x, i) => (
            <li key={x.title} className="contents">
              <span className="flex min-w-0 flex-col gap-4 rounded-8 border border-adm-line bg-adm-bg p-10">
                <span className="text-12 font-semibold text-adm-ink">{x.title}</span>
                <span className="text-12 text-adm-ink-2">{x.text}</span>
              </span>
              {i < AI_SYSTEM.length - 1 && <ArrowRight size={16} aria-hidden="true" className="hidden self-center text-adm-muted lg:block" />}
            </li>
          ))}
        </ol>
        <p className="text-12 text-adm-muted">The state and the predictions are computed today; the update rule is written but runs only when real check-ins exist, so no persona learns yet.</p>
      </Panel>
    </section>
  )
}
