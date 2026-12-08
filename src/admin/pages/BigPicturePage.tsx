import {
  ArrowDown,
  ArrowRight,
  BookCheck,
  Blocks,
  ChefHat,
  Gauge,
  Headphones,
  Layers,
  Megaphone,
  RefreshCw,
  Repeat,
  Swords,
  Trophy,
  UserRound,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/ui'
import { akps, akpSummary } from '../data/akps'
import { sleepChapterPlan } from '../data/sleepChapterPlan'
import { BAD_SCORE, DOJO_LINKS, GOOD_SCORE, LAYER_TEXT, MARKERS, MILESTONES } from '../data/stateFlipSleep'
import { STATEFLIP_DIMENSIONS } from '../data/stateFlips'
import { shownName } from '../data/akp3/display'

/**
 * Big picture (U191, J259): the business owner's vocabulary on one page, as
 * diagrams. One colour per concept, used the same way in every section:
 * Definition amber, AKP blue, Chapter green, StateFlip violet, Tournament
 * orange, Score pink. Numbers are read from the data modules.
 */

type Concept = 'definition' | 'akp' | 'chapter' | 'stateflip' | 'tournament' | 'score'

const C: Record<Concept, { label: string; icon: LucideIcon; dot: string; tint: string; ink: string; line: string }> = {
  definition: { label: 'Definition', icon: BookCheck, dot: 'bg-adm-s4', tint: 'bg-adm-s4/10', ink: 'text-adm-ink', line: 'border-adm-s4/50' },
  akp: { label: 'AKP', icon: Blocks, dot: 'bg-adm-s1', tint: 'bg-adm-s1/10', ink: 'text-adm-info-ink', line: 'border-adm-s1/40' },
  chapter: { label: 'Chapter', icon: Headphones, dot: 'bg-adm-s3', tint: 'bg-adm-s3/10', ink: 'text-adm-good-ink', line: 'border-adm-s3/45' },
  stateflip: { label: 'StateFlip', icon: RefreshCw, dot: 'bg-adm-s5', tint: 'bg-adm-s5/10', ink: 'text-adm-s5', line: 'border-adm-s5/40' },
  tournament: { label: 'Tournament', icon: Swords, dot: 'bg-adm-s2', tint: 'bg-adm-s2/10', ink: 'text-adm-serious-ink', line: 'border-adm-s2/45' },
  score: { label: 'Score', icon: Gauge, dot: 'bg-adm-s6', tint: 'bg-adm-s6/10', ink: 'text-adm-s6', line: 'border-adm-s6/40' },
}

const n = (x: number) => x.toLocaleString('en-GB')

function Chip({ c, children }: { c: Concept; children?: ReactNode }) {
  const k = C[c]
  const Icon = k.icon
  return (
    <span className={`inline-flex items-center gap-4 whitespace-nowrap rounded-full border px-8 py-2 text-12 font-semibold ${k.tint} ${k.line} ${k.ink}`}>
      <Icon size={13} aria-hidden />
      {children ?? k.label}
    </span>
  )
}

function Proposal({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-6 rounded-full border border-dashed border-adm-ink-2/50 bg-adm-surface px-10 py-4 text-12 text-adm-ink">
      <span className="font-semibold">Proposed:</span> {children}
    </span>
  )
}

function Section({ num, title, lead, children }: { num: number; title: string; lead: string; children: ReactNode }) {
  return (
    <section className="mt-32 lg:mt-48" aria-labelledby={`bp-${num}`}>
      <div className="flex items-baseline gap-10">
        <span className="text-12 font-semibold tabular-nums text-adm-muted">{String(num).padStart(2, '0')}</span>
        <h2 id={`bp-${num}`} className="text-17 font-semibold text-adm-ink">{title}</h2>
      </div>
      <p className="mt-4 max-w-[640px] text-13 text-adm-ink-2">{lead}</p>
      <div className="mt-16">{children}</div>
    </section>
  )
}

function Arrow({ down }: { down?: boolean }) {
  const Icon = down ? ArrowDown : ArrowRight
  return <Icon size={16} className="shrink-0 text-adm-muted" aria-hidden />
}

/* ------------------------------------------------------------------ 1 Hero */

const CHAIN: { c: Concept; plain: string }[] = [
  { c: 'akp', plain: 'the ingredients' },
  { c: 'chapter', plain: 'one meal' },
  { c: 'stateflip', plain: 'the whole programme' },
  { c: 'tournament', plain: 'finds the best recipe' },
]

const KITCHEN: { c: Concept; is: string }[] = [
  { c: 'akp', is: 'Ingredients and base recipes' },
  { c: 'definition', is: 'The official ingredient list, with measures' },
  { c: 'chapter', is: 'One meal' },
  { c: 'stateflip', is: 'An 8-week diet programme' },
  { c: 'tournament', is: 'A cook-off judged by customers' },
]

function Hero() {
  return (
    <div className="rounded-16 border border-adm-line bg-adm-surface p-16 lg:p-24">
      <p className="text-17 font-semibold leading-snug text-adm-ink lg:text-21">
        AKPs are the ingredients, a chapter is one meal, a StateFlip is the whole programme, a tournament finds the best recipe.
      </p>
      <ol className="mt-20 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] lg:items-stretch">
        {CHAIN.map((s, i) => {
          const k = C[s.c]
          const Icon = k.icon
          return (
            <li key={s.c} className="contents">
              <div className={`flex items-center gap-10 rounded-12 border p-12 ${k.tint} ${k.line}`}>
                <span className={`flex size-32 shrink-0 items-center justify-center rounded-full text-white ${k.dot}`}>
                  <Icon size={16} aria-hidden />
                </span>
                <span>
                  <span className={`block text-15 font-semibold ${k.ink}`}>{k.label}</span>
                  <span className="block text-12 text-adm-ink-2">{s.plain}</span>
                </span>
              </div>
              {i < CHAIN.length - 1 && (
                <span className="flex justify-center lg:items-center">
                  <span className="lg:hidden"><Arrow down /></span>
                  <span className="hidden lg:inline"><Arrow /></span>
                </span>
              )}
            </li>
          )
        })}
      </ol>
      <div className="mt-20 rounded-12 bg-adm-hover p-12">
        <p className="flex items-center gap-6 text-12 font-semibold uppercase tracking-wide text-adm-muted">
          <ChefHat size={14} aria-hidden /> If Aurelia were a restaurant
        </p>
        <ul className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5">
          {KITCHEN.map((r) => (
            <li key={r.c} className="flex flex-col gap-6 rounded-8 bg-adm-surface p-10">
              <Chip c={r.c} />
              <span className="text-13 text-adm-ink">{r.is}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- 2 Words */

function WordCard({ c, quote, plain, example, where, status, children }: {
  c: Concept
  quote?: string
  plain: string
  example: ReactNode
  where?: { to: string; label: string }
  status: ReactNode
  children?: ReactNode
}) {
  const k = C[c]
  return (
    <article className={`flex min-w-0 flex-col rounded-12 border-t-4 border-x border-b border-adm-line bg-adm-surface p-16 ${k.line.replace('border-', 'border-t-')}`}>
      <div className="flex flex-wrap items-center gap-8">
        <Chip c={c} />
        {quote && <span className="text-12 italic text-adm-muted">“{quote}”</span>}
      </div>
      <p className="mt-10 text-14 font-semibold text-adm-ink">{plain}</p>
      <div className="mt-8 text-13 text-adm-ink-2"><span className="font-semibold text-adm-ink">Example: </span>{example}</div>
      {children}
      <dl className="mt-12 grid grid-cols-[auto_1fr] gap-x-10 gap-y-4 border-t border-adm-line pt-10 text-12">
        <dt className="text-adm-muted">Status</dt>
        <dd className="text-adm-ink">{status}</dd>
        {where && (
          <>
            <dt className="text-adm-muted">See it</dt>
            <dd><Link to={where.to} className="font-semibold text-adm-info-ink underline underline-offset-2">{where.label} →</Link></dd>
          </>
        )}
      </dl>
    </article>
  )
}

const CH_SEQ = [
  { ch: 'ch 1', what: 'Calm the mind' },
  { ch: 'ch 2', what: 'Go a bit deeper' },
  { ch: 'ch 10', what: 'Build the routine' },
  { ch: 'ch 30+', what: 'On your own' },
]

function Words({ s, chapters }: { s: ReturnType<typeof akpSummary>; chapters: number }) {
  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
      <WordCard
        c="definition"
        quote="define the first 1,000 AKPs"
        plain="Fix the official building blocks before the AI builds anything from them."
        example={<>WL-TEC-045 “4-7-8 breathing”: breathe in for 4, hold for 7, out for 8.</>}
        where={{ to: '/admin/akps', label: 'AKPs (Foundation filter)' }}
        status={<>{n(s.total)} AKPs · Foundation {n(s.foundation)} marked · <strong>{n(s.foundationReviewed)} reviewed</strong> by the business owner</>}
      />
      <WordCard
        c="akp"
        plain="One building block the AI can use: a technique, a voice, a piece of music, an image."
        example="4-7-8 breathing (a technique), a warm female voice, a slow piano track, a dusk lake photo."
        where={{ to: '/admin/akps', label: 'AKPs' }}
        status={<>{n(s.total)} in the catalogue, all drafts until the Definition is reviewed</>}
      />
      <WordCard
        c="chapter"
        plain="One 3–8 minute audio session, made of about 5 AKPs, with a check-in after it."
        example="Lead technique + support + voice + music + image = one wind-down chapter."
        where={{ to: '/admin/chapters', label: 'Chapters' }}
        status={<>Planned, not produced. The sleep plan needs about {chapters} chapters.</>}
      >
        <div className="mt-12 flex flex-wrap gap-4" aria-label="The five parts of a chapter">
          {['Lead technique', 'Support', 'Voice', 'Music', 'Image'].map((p) => (
            <span key={p} className="rounded-4 bg-adm-s1/10 px-6 py-2 text-11 font-medium text-adm-info-ink">{p}</span>
          ))}
        </div>
        <ol className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-4">
          {CH_SEQ.map((x) => (
            <li key={x.ch} className="rounded-8 bg-adm-s3/10 p-8">
              <span className="block text-11 font-semibold text-adm-good-ink">{x.ch}</span>
              <span className="block text-12 text-adm-ink">{x.what}</span>
            </li>
          ))}
        </ol>
      </WordCard>
      <WordCard
        c="stateflip"
        plain="Moving a person from a bad state to a good state."
        example={<>Bad sleep ({BAD_SCORE} of 100) → good sleep ({GOOD_SCORE} of 100).</>}
        where={{ to: '/admin/stateflips', label: 'StateFlips' }}
        status={<>{n(s.flips)} defined (5 areas × 25). Sleep is worked out in full.</>}
      />
      <div className="lg:col-span-2">
        <WordCard
          c="tournament"
          plain="A fair contest that finds what works best. There are two kinds."
          example="See the two kinds below."
          status={<>Cannot run until there are real users. “127 champions, 94%” in the prototype is an example, not a result.</>}
        >
          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2">
            <div className="rounded-8 bg-adm-s2/10 p-10">
              <p className="text-12 font-semibold text-adm-serious-ink">AKP tournament</p>
              <div className="mt-6 flex items-center gap-6">
                {['A', 'B', 'C'].map((x) => (
                  <span key={x} className="flex size-24 items-center justify-center rounded-full bg-adm-surface text-11 font-semibold text-adm-ink">{x}</span>
                ))}
                <Arrow />
                <span className="inline-flex items-center gap-4 rounded-full bg-adm-s2 px-8 py-2 text-11 font-semibold text-white"><Trophy size={12} aria-hidden /> Champion</span>
              </div>
              <p className="mt-6 text-12 text-adm-ink-2">3 breathing techniques, each tried on a different group. The one that helps most wins.</p>
            </div>
            <div className="rounded-8 bg-adm-s2/10 p-10">
              <p className="text-12 font-semibold text-adm-serious-ink">AI-model tournament</p>
              <div className="mt-6 grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-4 text-11 text-adm-ink">
                <span>Quality</span><span className="h-6 rounded-full bg-adm-s2/70" style={{ width: '80%' }} />
                <span>Cost</span><span className="h-6 rounded-full bg-adm-s2/35" style={{ width: '45%' }} />
              </div>
              <p className="mt-6 text-12 text-adm-ink-2">Voice suppliers compared on quality against cost.</p>
            </div>
          </div>
        </WordCard>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- 3 Score */

const STAGE_TONE: Record<string, string> = { mood: 'bg-adm-s6/25', habit: 'bg-adm-s6/45', skill: 'bg-adm-s6/70' }

function Score({ chapters }: { chapters: number }) {
  const pct = (x: number) => `${x}%`
  return (
    <div className="rounded-16 border border-adm-line bg-adm-surface p-16 lg:p-24">
      {/* the bar */}
      <div className="relative pt-24 pb-8">
        <div className="relative h-16 overflow-hidden rounded-full bg-adm-hover">
          <div className="absolute inset-y-0 bg-adm-s6/15" style={{ left: pct(BAD_SCORE), width: pct(GOOD_SCORE - BAD_SCORE) }} />
          {MILESTONES.map((m, i) => {
            const from = i === 0 ? BAD_SCORE : MILESTONES[i - 1].threshold
            return <div key={m.id} className={`absolute inset-y-0 ${STAGE_TONE[m.layer]}`} style={{ left: pct(from), width: pct(m.threshold - from) }} />
          })}
        </div>
        {/* start marker */}
        <div className="absolute top-0 -translate-x-1/2 text-center" style={{ left: pct(BAD_SCORE) }}>
          <span className="block rounded-4 bg-adm-ink px-4 text-11 font-semibold text-adm-surface">{BAD_SCORE}</span>
        </div>
        {MILESTONES.map((m) => (
          <div key={m.id} className="absolute top-0 -translate-x-1/2" style={{ left: pct(m.threshold) }}>
            <span className="block rounded-4 bg-adm-s6 px-4 text-11 font-semibold text-white">{m.id}</span>
          </div>
        ))}
        <div className="mt-4 flex justify-between text-11 tabular-nums text-adm-muted"><span>0</span><span>50</span><span>100</span></div>
      </div>

      <ol className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <li className="rounded-8 border border-adm-line p-10">
          <span className="text-11 font-semibold text-adm-muted">Start · {BAD_SCORE}</span>
          <span className="block text-13 font-semibold text-adm-ink">Bad sleep</span>
          <span className="block text-12 text-adm-ink-2">Where a typical person begins.</span>
        </li>
        {MILESTONES.map((m) => (
          <li key={m.id} className="rounded-8 bg-adm-s6/10 p-10">
            <span className="text-11 font-semibold text-adm-s6">{m.id} · {m.threshold} · {LAYER_TEXT[m.layer].name}</span>
            <span className="block text-13 font-semibold text-adm-ink">{m.title}</span>
          </li>
        ))}
      </ol>

      <p className="mt-20 text-12 font-semibold uppercase tracking-wide text-adm-muted">The daily check-in: 4 questions × 25 points</p>
      <ul className="mt-8 grid grid-cols-2 gap-8 lg:grid-cols-4">
        {MARKERS.map((m) => (
          <li key={m.id} className="rounded-8 bg-adm-hover p-10">
            <span className="block text-13 font-semibold text-adm-ink">{m.label}</span>
            <span className="mt-6 flex h-6 overflow-hidden rounded-full bg-adm-surface"><span className="w-1/4 bg-adm-s6" /></span>
            <span className="mt-4 block text-11 text-adm-muted">up to 25 points</span>
          </li>
        ))}
      </ul>

      <div className="mt-16 flex flex-wrap items-center gap-8 text-12 text-adm-ink-2">
        <span className="rounded-full bg-adm-hover px-8 py-2">Based on ISI, PSQI and the National Sleep Foundation (Ohayon 2017)</span>
        <span className="rounded-full bg-adm-s3/10 px-8 py-2 text-adm-good-ink">About {chapters} chapters from a start of {BAD_SCORE}</span>
      </div>
      <p className="mt-12 rounded-8 border border-adm-warning/60 bg-adm-warning/10 p-10 text-12 text-adm-ink">
        <strong>Assumption, not measured:</strong> the start of {BAD_SCORE}, the target of {GOOD_SCORE} and how fast a person climbs are chosen for planning. Real check-ins will replace them.
      </p>
    </div>
  )
}

/* ---------------------------------------------------------------- 4 Layer */

const TREE: { name: string; ex?: string }[] = [
  { name: 'Outcome', ex: 'sleeps well' },
  { name: 'Mechanism', ex: 'the body calms down' },
  { name: 'Method', ex: 'relaxation routines' },
  { name: 'Technique', ex: '4-7-8 breathing' },
  { name: 'Skill', ex: 'settles back after waking' },
]

function LayerTwo() {
  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
      <div className="rounded-12 border border-adm-line bg-adm-surface p-16">
        <div className="flex items-center gap-8"><Chip c="akp">AKP layer</Chip><span className="text-12 text-adm-muted">depth in the knowledge tree</span></div>
        <ol className="mt-12 flex flex-col gap-4">
          {TREE.map((t, i) => (
            <li key={t.name} className="flex items-center gap-8" style={{ paddingLeft: i * 14 }}>
              <span className="rounded-4 bg-adm-s1/10 px-8 py-4 text-12 font-semibold text-adm-info-ink">{t.name}</span>
              <span className="min-w-0 text-12 text-adm-ink-2">{t.ex}</span>
            </li>
          ))}
        </ol>
        <p className="mt-10 text-12 text-adm-muted">Plus two side branches: Person context and Signal.</p>
      </div>
      <div className="rounded-12 border border-adm-line bg-adm-surface p-16">
        <div className="flex items-center gap-8"><Chip c="chapter">Chapter stage</Chip><span className="text-12 text-adm-muted">the person’s journey</span></div>
        <ol className="mt-12 flex items-end gap-6">
          {(['mood', 'habit', 'skill'] as const).map((l, i) => (
            <li key={l} className="flex flex-1 flex-col">
              <span className="rounded-t-8 bg-adm-s3/20" style={{ height: 28 + i * 28 }} />
              <span className="mt-6 text-13 font-semibold text-adm-ink">{LAYER_TEXT[l].name}</span>
              <span className="text-11 text-adm-muted">{LAYER_TEXT[l].pace}</span>
            </li>
          ))}
        </ol>
        <div className="mt-12"><Proposal>call the chapter one <strong>Stage</strong></Proposal></div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------ 5 Dimension */

const AREA_EXAMPLE: Record<string, string> = {
  PHY: 'bad sleep → good sleep',
  EMO: 'anxious → secure',
  MEN: 'overthinking → clear mind',
  REL: 'lonely → connected',
  SPI: 'lost → purpose',
}

const BRANCHES = ['Goals', 'Script', 'Voice', 'Music', 'Image', 'Video']

function DimPanel({ num, title, tone, children }: { num: number; title: string; tone: string; children: ReactNode }) {
  return (
    <div className={`min-w-0 rounded-12 border border-adm-line bg-adm-surface p-16 border-l-4 ${tone}`}>
      <p className="text-12 font-semibold text-adm-muted">#{num}</p>
      <p className="text-15 font-semibold text-adm-ink">{title}</p>
      <div className="mt-10">{children}</div>
    </div>
  )
}

const LOOKUP: [string, string][] = [
  ['“the physical dimension”, “emotional”, “125 StateFlips”', '#1 Wellness area'],
  ['“Wellness → Script”, “the Voice dimension”', '#2 AKP branch'],
  ['“her dimensions”, “the persona’s traits”', '#3 Wellness Identity trait'],
  ['“the 13 / 18 dimensions”, “UI dimension”', '#4 Product dimension'],
]

function Dimension({ flips }: { flips: number }) {
  return (
    <>
      <div className="mb-12"><Tree root={dimensionTree()} label="Dimension as a tree" levels={['The word', 'Meaning', 'Its values']} /></div>
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        <DimPanel num={1} title="Wellness area" tone="border-l-adm-s5">
          <p className="text-12 text-adm-ink-2">5 areas × 25 = {flips} StateFlips.</p>
          <ul className="mt-8 flex flex-col gap-4">
            {STATEFLIP_DIMENSIONS.map((d) => (
              <li key={d.code} className="flex items-center gap-8 text-12">
                <span className="w-36 shrink-0 rounded-4 bg-adm-s5/10 py-2 text-center font-semibold text-adm-s5">{d.code}</span>
                <span className="w-80 shrink-0 text-adm-ink">{d.label}</span>
                <span className="min-w-0 text-adm-ink-2">{AREA_EXAMPLE[d.code] ?? ''}</span>
              </li>
            ))}
          </ul>
        </DimPanel>
        <DimPanel num={2} title="AKP branch" tone="border-l-adm-s1">
          <div className="flex flex-wrap items-center gap-6 text-12">
            <span className="rounded-4 bg-adm-s1/10 px-6 py-2 font-semibold text-adm-info-ink">Function</span><Arrow />
            <span className="rounded-4 bg-adm-s1/20 px-6 py-2 font-semibold text-adm-info-ink">Branch</span><Arrow />
            <span className="rounded-4 bg-adm-s1/30 px-6 py-2 font-semibold text-adm-info-ink">Layer</span>
          </div>
          <p className="mt-6 text-12 text-adm-ink-2">e.g. Wellness → Script → Technique</p>
          <p className="mt-10 text-12 font-semibold text-adm-ink">Wellness branches</p>
          <div className="mt-4 flex flex-wrap gap-4">
            {BRANCHES.map((b) => <span key={b} className="rounded-full border border-adm-s1/40 px-8 py-2 text-11 text-adm-info-ink">{b}</span>)}
          </div>
          <p className="mt-8 text-12 text-adm-ink-2">Business has B2C, B2B and B2B2C inside.</p>
        </DimPanel>
        <DimPanel num={3} title="Wellness Identity" tone="border-l-adm-s6">
          <p className="text-12 text-adm-ink-2">12 traits that describe a person or a persona.</p>
          <div className="mt-8 flex flex-wrap gap-6" aria-hidden>
            {Array.from({ length: 12 }, (_, i) => <span key={i} className="flex size-28 items-center justify-center rounded-full bg-adm-s6/12 text-adm-s6"><UserRound size={12} /></span>)}
          </div>
          <Link to="/admin/personas" className="mt-8 inline-block text-12 font-semibold text-adm-info-ink underline underline-offset-2">Personas →</Link>
        </DimPanel>
        <DimPanel num={4} title="Product dimensions" tone="border-l-adm-s4">
          <p className="text-12 text-adm-ink-2">The aspects of app design that Product AKPs use.</p>
          <div className="mt-8 flex items-end gap-12">
            <span><span className="block text-24 font-semibold tabular-nums text-adm-ink">13</span><span className="text-11 text-adm-muted">UI/UX sheet</span></span>
            <span><span className="block text-24 font-semibold tabular-nums text-adm-ink">18</span><span className="text-11 text-adm-muted">prototype</span></span>
          </div>
        </DimPanel>
      </div>
      <div className="mt-12"><Proposal>Area · Branch · Identity trait · Product dimension</Proposal></div>
      <div className="mt-16 overflow-hidden rounded-12 border border-adm-line bg-adm-surface">
        <div className="grid grid-cols-[1fr_auto] gap-8 bg-adm-hover px-12 py-8 text-11 font-semibold uppercase tracking-wide text-adm-muted">
          <span>If he says “dimension” and…</span><span>he means</span>
        </div>
        <ul>
          {LOOKUP.map(([say, mean]) => (
            <li key={mean} className="grid grid-cols-[1fr_auto] items-center gap-8 border-t border-adm-line px-12 py-8 text-12">
              <span className="min-w-0 text-adm-ink-2">{say}</span>
              <span className="whitespace-nowrap font-semibold text-adm-ink">{mean}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

/* ---------------------------------------------------------------- 6 Canvas */

function Node({ c, icon: Icon, title, sub, className = '' }: { c?: Concept; icon?: LucideIcon; title: string; sub: string; className?: string }) {
  const k = c ? C[c] : null
  const I = Icon ?? k?.icon ?? UserRound
  return (
    <div className={`min-w-0 rounded-12 border p-10 ${k ? `${k.tint} ${k.line}` : 'border-adm-line bg-adm-hover'} ${className}`}>
      <p className={`flex items-center gap-6 text-13 font-semibold ${k ? k.ink : 'text-adm-ink'}`}><I size={14} aria-hidden /> {title}</p>
      <p className="mt-2 text-12 text-adm-ink-2">{sub}</p>
    </div>
  )
}

function Canvas() {
  return (
    <div className="rounded-16 border border-adm-line bg-adm-surface p-16 lg:p-24">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_auto_1fr_auto_1fr] lg:items-center">
        <Node title="Person" sub="Described by 12 identity traits, has a problem in an Area" />
        <span className="flex justify-center"><span className="lg:hidden"><Arrow down /></span><span className="hidden lg:inline"><Arrow /></span></span>
        <Node c="stateflip" title="StateFlip" sub="The problem as bad → good, e.g. bad sleep → good sleep" />
        <span className="flex justify-center"><span className="lg:hidden"><Arrow down /></span><span className="hidden lg:inline"><Arrow /></span></span>
        <Node c="chapter" title="Chapters" sub="Solved one 3–8 min session at a time" />
      </div>
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_auto_1fr_auto_1fr] lg:items-center">
        <Node c="akp" icon={Layers} title="AKP tree" sub="Function → Branch → Layer" />
        <span className="flex justify-center"><span className="lg:hidden"><Arrow down /></span><span className="hidden lg:inline"><Arrow /></span></span>
        <Node c="akp" title="AKPs" sub="About 5 per chapter" />
        <span className="flex justify-center"><span className="lg:hidden"><Arrow down /></span><span className="hidden lg:inline"><Arrow /></span></span>
        <Node c="score" icon={Repeat} title="Check-ins → Score" sub="After each chapter, the 0–100 score moves" />
      </div>
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <Node c="tournament" title="Tournament" sub="Compares results and picks the winning AKPs" />
        <Node icon={Megaphone} title="Brand AKPs sell it" sub="Ads, landing pages, posts" />
        <Node icon={Blocks} title="Wellness AKPs make it" sub="Script, voice, music, image, video" />
      </div>
      <p className="mt-12 text-12 text-adm-muted">The loop: the score shows what worked, the tournament keeps it, the next chapters use it.</p>
    </div>
  )
}

/* ------------------------------------------------------------ Node trees */

/**
 * Node-and-branch trees (U192, J260). One data shape, two drawings: left →
 * right with drawn connectors from `lg:`, an indented top → down tree with
 * vertical connectors below it, so the 402px frame never scrolls sideways.
 * Every node starts expanded; tapping one with children folds them.
 */
interface TNode {
  id: string; label: string; sub?: string; c?: Concept; children?: TNode[]
  /** A tiny type tag on the node, where the label alone does not say what it is (U193). */
  tag?: string
  /** A name for this node's children as a group, drawn as a tinted band (U193). */
  group?: string
}

/** Level labels (U193): one name per depth, root first; desktop column width per depth. */
const COL = 196

function count(t: TNode): number {
  return (t.children ?? []).reduce((k, ch) => k + 1 + count(ch), 0)
}

function Pill({ t, open, onToggle, stack }: { t: TNode; open: boolean; onToggle: () => void; stack?: boolean }) {
  const k = t.c ? C[t.c] : null
  const has = !!t.children?.length
  const full = t.sub ? `${t.label} · ${t.sub}` : t.label
  const cls = `inline-flex max-w-full items-center gap-6 border ${t.sub && (stack || t.sub.length > 28) ? 'rounded-12' : 'rounded-full'} px-10 py-4 text-left text-12 ${k ? `${k.tint} ${k.line}` : 'border-adm-line bg-adm-surface'}`
  const body = (
    <>
      <span className={`size-8 shrink-0 rounded-full ${k ? k.dot : 'bg-adm-ink-2'}`} aria-hidden />
      <span className="min-w-0">
        <span className={`font-semibold ${k ? k.ink : 'text-adm-ink'}`}>{t.label}</span>
        {t.sub && (stack ? <span className="block text-11 text-adm-ink-2">{t.sub}</span> : <span className="text-adm-ink-2"> · {t.sub}</span>)}
        {t.tag && <span className="ml-4 rounded-4 bg-adm-hover px-4 align-middle text-10 font-semibold tracking-wide text-adm-muted uppercase">{t.tag}</span>}
        {has && !open && <span className="ml-4 rounded-full bg-adm-hover px-6 text-11 text-adm-muted">+{count(t)}</span>}
      </span>
    </>
  )
  return has
    ? <button type="button" title={full} aria-expanded={open} onClick={onToggle} className={`${cls} cursor-pointer hover:border-adm-ink-2/60`}>{body}</button>
    : <span title={full} className={cls}>{body}</span>
}

function useFold() {
  const [shut, setShut] = useState<Set<string>>(() => new Set())
  const toggle = (id: string) => setShut((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })
  return { isOpen: (id: string) => !shut.has(id), toggle }
}

type Fold = ReturnType<typeof useFold>

/** Desktop: the node in a fixed-width column, a stub, then its children stacked with a spine. */
function Wide({ t, f }: { t: TNode; f: Fold }) {
  const open = f.isOpen(t.id)
  const kids = open ? t.children ?? [] : []
  const list = (
    <ul className="flex flex-col">
      {kids.map((ch) => (
        <li key={ch.id} className="relative py-3 pl-20 before:absolute before:top-1/2 before:left-0 before:h-px before:w-20 before:bg-adm-ink-2/40 after:absolute after:top-0 after:bottom-0 after:left-0 after:w-px after:bg-adm-ink-2/40 first:after:top-1/2 last:after:bottom-1/2 only:after:hidden">
          <Wide t={ch} f={f} />
        </li>
      ))}
    </ul>
  )
  return (
    <div className="flex items-center">
      <div className="flex shrink-0 items-center" style={{ width: COL }}>
        <Pill t={t} open={open} onToggle={() => f.toggle(t.id)} stack />
        {kids.length > 0 && <span className="h-px min-w-0 flex-1 bg-adm-ink-2/40" aria-hidden />}
      </div>
      {kids.length > 0 && (
        <>
          <span className="h-px w-20 shrink-0 bg-adm-ink-2/40" aria-hidden />
          {t.group
            ? (
              <div className="rounded-12 bg-adm-hover/60 py-4 pr-8">
                <p className="pb-2 pl-20 text-10 font-semibold tracking-wide text-adm-muted uppercase">{t.group}</p>
                {list}
              </div>
            )
            : list}
        </>
      )}
    </div>
  )
}

/** Small caps level name, used inline on mobile and as column heads on desktop. */
function LevelLabel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`block text-10 font-semibold tracking-wide text-adm-muted uppercase ${className}`}>{children}</span>
}

/** Mobile: an indented tree, a vertical spine per level, a tick per child, the level named above each list. */
function Tall({ t, f, levels, depth }: { t: TNode; f: Fold; levels?: string[]; depth: number }) {
  const open = f.isOpen(t.id)
  const kids = open ? t.children ?? [] : []
  const next = levels?.[depth + 1]
  return (
    <>
      {depth === 0 && levels?.[0] && <LevelLabel className="mb-4">{levels[0]}</LevelLabel>}
      <Pill t={t} open={open} onToggle={() => f.toggle(t.id)} />
      {kids.length > 0 && (
        <div className={`ml-8 ${t.group ? 'mt-6 rounded-12 bg-adm-hover/60 pr-6 pb-4' : ''}`}>
          {(next || t.group) && (
            <p className="pt-6 pl-16">
              {next && <LevelLabel>{next}</LevelLabel>}
              {t.group && <span className="block text-11 text-adm-ink-2">{t.group}</span>}
            </p>
          )}
          <ul className="flex flex-col">
            {kids.map((ch) => (
              <li key={ch.id} className="relative pt-6 pl-16 before:absolute before:top-[18px] before:left-0 before:h-px before:w-12 before:bg-adm-ink-2/40 after:absolute after:top-0 after:bottom-0 after:left-0 after:w-px after:bg-adm-ink-2/40 last:after:bottom-auto last:after:h-[18px]">
                <Tall t={ch} f={f} levels={levels} depth={depth + 1} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}

function Tree({ root, label, levels }: { root: TNode; label: string; levels?: string[] }) {
  const f = useFold()
  return (
    <figure aria-label={label} className="rounded-16 border border-adm-line bg-adm-surface p-12 lg:p-20">
      <div className="lg:hidden"><Tall t={root} f={f} levels={levels} depth={0} /></div>
      <div className="hidden overflow-x-auto lg:block">
        {levels && (
          <div className="mb-10 flex gap-40 border-b border-adm-line pb-6" aria-hidden>
            {levels.map((l) => <div key={l} className="shrink-0" style={{ width: COL }}><LevelLabel>{l}</LevelLabel></div>)}
          </div>
        )}
        <Wide t={root} f={f} />
      </div>
      <figcaption className="mt-10 text-11 text-adm-muted">Tap a node with branches to fold or unfold it.</figcaption>
    </figure>
  )
}

/** The first AKP name in a family's layer, so the examples are real. */
const firstIn = (family: string, layer: string) => {
  const a = akps().find((x) => x.family === family && x.layer === layer)
  return a ? shownName(a) : layer
}

function systemTree(s: ReturnType<typeof akpSummary>): TNode {
  const fam = s.byFamily
  const wellness: TNode[] = [
    { id: 'goal', label: 'Goals', sub: n(fam.goal), c: 'stateflip', tag: 'what to reach' },
    { id: 'script', label: 'Script', sub: n(fam.script), c: 'akp' },
    { id: 'voice', label: 'Voice', sub: n(fam.voice), c: 'akp' },
    {
      id: 'music', label: 'Music', sub: n(fam.music), c: 'akp',
      children: [{
        id: 'm-out', label: 'Outcome', sub: firstIn('music', 'Musical Outcomes'), c: 'akp', tag: 'e.g.',
        children: [{
          id: 'm-met', label: 'Method', sub: firstIn('music', 'Compositional Methods'), c: 'akp',
          children: [{ id: 'm-tec', label: 'Technique', sub: firstIn('music', 'Musical Techniques'), c: 'akp' }],
        }],
      }],
    },
    { id: 'image', label: 'Image', sub: n(fam.image), c: 'akp' },
    { id: 'video', label: 'Video', sub: n(fam.video), c: 'akp' },
  ]
  return {
    id: 'brain', label: 'Aurelia AI brain', sub: `${n(s.total)} AKPs`, c: 'definition',
    children: [
      // U204: Identity AKPs sit under Wellness in the universal naming, so the five add up to the total (2,338, as on AKPs).
      { id: 'wellness', label: 'Wellness', sub: n(s.byFunction.wellness + s.byFunction.identity), c: 'akp', group: 'Wellness dimensions (what a session is made of)', children: wellness },
      { id: 'product', label: 'Product', sub: n(s.byFunction.product), c: 'akp' },
      {
        id: 'business', label: 'Business', sub: n(s.byFunction.business), c: 'akp',
        group: 'Business segments (who buys)',
        children: ['B2C', 'B2B', 'B2B2C'].map((b) => ({ id: b, label: b, tag: 'segment' })),
      },
      { id: 'brand', label: 'Brand', sub: n(s.byFunction.brand), c: 'akp' },
      { id: 'analysis', label: 'Analysis', sub: n(s.byFunction.analysis), c: 'score', tag: 'signals' },
    ],
  }
}

const SYSTEM_LEVELS = ['AI brain', 'Function', 'Dimension / segment', 'Layer · Outcome', 'Layer · Method', 'Layer · Technique']

const ROLE_LABEL: Record<string, string> = { Leads: 'Lead', Supports: 'Support', Voice: 'Voice', Music: 'Music', Image: 'Image' }

function flipTree(): TNode {
  const plan = sleepChapterPlan()
  const sample = plan[0]
  const stages: TNode[] = MILESTONES.map((m) => {
    const mine = plan.filter((r) => r.layer === m.layer)
    const first = mine[0]
    const last = mine[mine.length - 1]
    const chapter = (r: PlanRow): TNode => ({
      id: `ch-${r.chapter}`, label: `Chapter ${r.chapter}`, sub: `${Math.round(r.before)} → ${Math.round(r.after)}`, c: 'chapter',
      group: r === sample ? 'What drives this chapter' : undefined,
      children: r === sample ? r.drivers.map((d) => ({ id: `d-${d.id}-${d.role}`, label: ROLE_LABEL[d.role] ?? d.role, sub: d.name, c: 'akp' as Concept })) : undefined,
    })
    const kids: TNode[] = first ? [chapter(first)] : []
    if (mine.length > 2) kids.push({ id: `gap-${m.id}`, label: `… ${mine.length - 2} more`, sub: `chapters ${first.chapter + 1}–${last.chapter - 1}` })
    if (last && last !== first) kids.push(chapter(last))
    return { id: `st-${m.id}`, label: `${LAYER_TEXT[m.layer].name} · ${m.id}`, sub: `${m.title} (≥ ${m.threshold})`, c: 'score', children: kids }
  })
  return { id: 'sf', label: 'SF-PHY-01', sub: `Bad sleep → good sleep · ${plan.length} chapters`, c: 'stateflip', group: 'Stages X → Y → Z (score thresholds)', children: stages }
}

type PlanRow = ReturnType<typeof sleepChapterPlan>[number]

function dimensionTree(): TNode {
  return {
    id: 'dim', label: 'Dimension', c: 'definition',
    children: [
      { id: 'd1', label: 'Wellness area', c: 'stateflip', children: STATEFLIP_DIMENSIONS.map((d) => ({ id: `a-${d.code}`, label: d.code, sub: d.label })) },
      { id: 'd2', label: 'AKP branch', c: 'akp', children: BRANCHES.map((b) => ({ id: `b-${b}`, label: b })) },
      { id: 'd3', label: 'Wellness Identity trait', c: 'score', children: [{ id: 'd3a', label: '12 traits', sub: 'a person or a persona' }] },
      { id: 'd4', label: 'Product dimension', c: 'definition', children: [{ id: 'd4a', label: '13', sub: 'UI/UX sheet' }, { id: 'd4b', label: '18', sub: 'prototype' }] },
    ],
  }
}

function chapterTree(): TNode {
  const plan = sleepChapterPlan()
  const first = plan[0]
  return {
    id: 'cx', label: 'Chapter', sub: 'one ~10-minute audio for one person', c: 'chapter',
    children: [
      {
        id: 'cx-made', label: 'Made of', tag: 'ingredients', c: 'akp', group: 'AKPs chapter 1 uses (draft, to review)',
        children: first.drivers.map((d) => ({ id: `cx-${d.id}-${d.role}`, label: ROLE_LABEL[d.role] ?? d.role, sub: d.name, c: 'akp' as Concept })),
      },
      {
        id: 'cx-in', label: 'Sits in', tag: 'place', c: 'stateflip',
        children: [{
          id: 'cx-sf', label: 'SF-PHY-01', sub: 'bad sleep → good sleep', c: 'stateflip',
          children: [{ id: 'cx-st', label: `Stage ${MILESTONES[0].id}`, sub: `${LAYER_TEXT[MILESTONES[0].layer].name} chapters`, c: 'score', children: [{ id: 'cx-n', label: `Chapter 1 of ${plan.length}`, sub: `${Math.round(first.before)} → ${Math.round(first.after)}`, c: 'chapter' }] }],
        }],
      },
      {
        id: 'cx-build', label: 'Built by', tag: 'pipeline', c: 'definition', group: 'Session builder stages',
        children: [
          { id: 'cx-b1', label: 'Meta → Path → Script', sub: 'the script cascade', c: 'akp' },
          { id: 'cx-b2', label: 'Production Brief', sub: 'one prompt per chapter', c: 'definition' },
          { id: 'cx-b3', label: 'Voice, music, image', sub: 'suppliers, then assembled', c: 'chapter' },
        ],
      },
      {
        id: 'cx-read', label: 'Read by', tag: 'feedback', c: 'score',
        children: [{ id: 'cx-r1', label: 'Check-in', sub: 'next morning', c: 'score', children: [{ id: 'cx-r2', label: 'Score', sub: `0–100, ${BAD_SCORE} → ${GOOD_SCORE}`, c: 'score', children: [{ id: 'cx-r3', label: 'Tournament', sub: 'AKPs that moved it win', c: 'tournament' }] }] }],
      },
    ],
  }
}

const DOJO_SHEETS: TNode[] = [
  { id: 'dj-ves', label: 'VES', sub: 'body areas: 7 chakras, 12 meridians' },
  { id: 'dj-c', label: 'DOJO_C / DOJO_M', sub: 'concepts per area, by evolutionary frame 0-1 … 2-3', c: 'akp' },
  { id: 'dj-d', label: 'DOJO_C_Duals', sub: 'issue → wellness pairs (insomnia → restful sleep)', c: 'stateflip' },
  { id: 'dj-l', label: 'Causal layering', sub: 'speeds: states, moods (days), habits (weeks), skills (months)', c: 'score' },
  { id: 'dj-s', label: 'DB-skills', sub: 'skills SK1 … SK10', c: 'akp' },
]

function dojoTree(): TNode {
  const plan = sleepChapterPlan()
  const steps: TNode[] = MILESTONES.map((m) => {
    const rows = plan.filter((r) => r.layer === m.layer)
    const leads = [...new Map(rows.flatMap((r) => r.drivers.filter((d) => d.role === 'Leads')).map((d) => [d.id, d])).values()]
    const links = DOJO_LINKS.filter((l) => l.milestone === m.id)
    return {
      id: `dj-${m.id}`, label: `Step ${m.id} · ${LAYER_TEXT[m.layer].name}`, sub: `${links.length} DOJO rows`, c: 'stateflip', group: 'DOJO rows, then the AKPs that lead',
      children: [
        ...links.map((l) => ({ id: `dl-${l.id}`, label: l.id, sub: l.says, c: 'definition' as Concept, tag: 'row' })),
        {
          id: `dk-${m.id}`, label: 'Lead AKPs', sub: rows.length ? `chapters ${rows[0].chapter}–${rows[rows.length - 1].chapter}` : '', c: 'chapter',
          children: leads.map((d) => ({ id: `dla-${m.id}-${d.id}`, label: d.id, sub: d.name, c: 'akp' as Concept })),
        },
      ],
    }
  })
  return {
    id: 'dj', label: 'DOJO workbook', sub: 'the business owner’s knowledge base', c: 'definition',
    children: [
      { id: 'dj-sh', label: 'What it holds', tag: 'sheets', c: 'definition', group: 'Workbook sheets', children: DOJO_SHEETS },
      { id: 'dj-sf', label: 'SF-PHY-01 (sleep)', sub: `${DOJO_LINKS.length} rows cited`, c: 'stateflip', group: 'StateFlip steps', children: steps },
    ],
  }
}

/** Other words the business owner uses (U193), each with where it lives in the admin. */
const TERMS: { term: string; c: Concept; plain: string; to: string; where: string }[] = [
  { term: 'Meta → Path → Script', c: 'akp', plain: 'The 16-step cascade that writes a chapter’s script: the meta goal, then a path of methods, then the words.', to: '/admin/session-builder', where: 'Session builder' },
  { term: 'PathAtlas', c: 'akp', plain: 'The business owner’s methods-and-techniques sheet. It feeds the Path steps and becomes Method and Technique AKPs.', to: '/admin/akps', where: 'AKPs' },
  { term: 'Production Brief', c: 'chapter', plain: 'The “one big prompt” for one chapter: script, voice, music, image and video asks, sent to suppliers and assembled into audio.', to: '/admin/session-builder', where: 'Session builder' },
  { term: 'Foundation 1,000', c: 'akp', plain: 'A fixed 1,000 of the AKPs chosen to start with, each with the reason it is in.', to: '/admin/akps', where: 'AKPs' },
  { term: 'Champion', c: 'tournament', plain: 'The AKP that wins a tournament: it moved people further, so later chapters use it more.', to: '/admin/big-picture', where: 'Big picture §2' },
  { term: 'Causal AI', c: 'score', plain: 'The AI learning what causes change from real check-ins. Its stage grows with use: stage 1 under 1,000 sessions, stage 3 at 100,000+.', to: '/admin/reports/metrics', where: 'Reports → Metrics' },
  { term: 'Wellness Identity / mindspace', c: 'score', plain: 'Who a person is across twelve “Grand” traits (ID- AKPs); the mindspace is that identity across the four functions.', to: '/admin/personas', where: 'Personas' },
  { term: 'Buyer StateFlip', c: 'stateflip', plain: 'A StateFlip for the buyer, not the sleeper: a funnel stage from one buying state to the next (Business function).', to: '/admin/akps', where: 'AKPs → Business' },
  { term: 'Deeksha universal needs', c: 'stateflip', plain: 'The UN… rows of the business owner’s needs list; StateFlips 11–25 in each dimension come from them.', to: '/admin/stateflips', where: 'StateFlips' },
  { term: 'Check-in', c: 'score', plain: 'Four short questions the morning after each chapter. The answers add up to the score.', to: '/admin/chapters', where: 'Chapters' },
  { term: 'X / Y / Z milestones', c: 'score', plain: `The steps of a StateFlip on the 0–100 score: X at ${MILESTONES[0]?.threshold}, Y at ${MILESTONES[1]?.threshold}, Z (the flip) at ${MILESTONES[2]?.threshold}.`, to: '/admin/stateflips', where: 'StateFlips' },
  { term: 'DOJO', c: 'definition', plain: 'The business owner’s knowledge workbook: body areas, concepts by frame, issue → wellness duals, causal speeds and skills.', to: '/admin/stateflips', where: 'StateFlips → DOJO links' },
]

function TermMap() {
  return (
    <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {TERMS.map((t) => {
        const k = C[t.c]
        return (
          <li key={t.term} className={`min-w-0 rounded-12 border p-12 ${k.tint} ${k.line}`}>
            <p className="flex items-center gap-6"><span className={`size-8 shrink-0 rounded-full ${k.dot}`} aria-hidden /><span className={`text-13 font-semibold ${k.ink}`}>{t.term}</span></p>
            <p className="mt-4 text-12 text-adm-ink-2">{t.plain}</p>
            <Link to={t.to} className="mt-6 inline-block text-11 font-semibold text-adm-ink underline decoration-adm-line underline-offset-2">{t.where} →</Link>
          </li>
        )
      })}
    </ul>
  )
}

/* ------------------------------------------------------------------- Page */

export function BigPicturePage() {
  const s = akpSummary()
  const chapters = sleepChapterPlan().length
  return (
    <div className="min-w-0">
      <PageHeader title="Big picture" description="The words used across the AI brain, drawn as one system. Same colour, same idea, in every section." />
      <div className="mt-16 flex flex-wrap gap-6" aria-label="Colour key">
        {(Object.keys(C) as Concept[]).map((c) => <Chip key={c} c={c} />)}
      </div>
      <Section num={1} title="In one sentence" lead="Four words carry the whole idea, from the smallest piece to the contest that improves it.">
        <Hero />
      </Section>
      <Section num={2} title="The words" lead="Each with a plain meaning, an example, where it lives in the admin and where it stands today.">
        <Words s={s} chapters={chapters} />
      </Section>
      <Section num={3} title="“Score”" lead="One number from 0 to 100 for how a person is doing, read from the daily check-in. Sleep shown here.">
        <Score chapters={chapters} />
      </Section>
      <Section num={4} title="“Layer” means two things" lead="Same word, two different ladders: one in the knowledge, one in the person.">
        <LayerTwo />
      </Section>
      <Section num={5} title="“Dimension” means four things" lead="The most overloaded word. Tell them apart by what comes after it.">
        <Dimension flips={s.flips} />
      </Section>
      <Section num={6} title="The whole system on one canvas" lead="How every word connects, from a person’s problem to the AI getting better at solving it.">
        <Tree root={systemTree(s)} label="The whole system as a tree" levels={SYSTEM_LEVELS} />
        <div className="mt-16"><Canvas /></div>
      </Section>
      <Section num={7} title="One StateFlip as a tree" lead="SF-PHY-01 branches into its three stages, each stage into its chapters, and one chapter into the five AKPs that drive it.">
        <Tree root={flipTree()} label="One StateFlip as a tree" levels={['StateFlip', 'Stage', 'Chapter', 'Driver AKP']} />
      </Section>
      <Section num={8} title="One chapter as a tree" lead="What a chapter is made of, where it sits, how it is built and what reads it afterwards.">
        <Tree root={chapterTree()} label="One chapter as a tree" levels={['Chapter', 'Aspect', 'Part', 'Detail', 'Detail']} />
      </Section>
      <Section num={9} title="DOJO" lead="The business owner’s knowledge workbook. Its rows for each StateFlip step become the AKPs that lead those chapters.">
        <Tree root={dojoTree()} label="DOJO as a tree" levels={['DOJO', 'Part', 'Sheet · step', 'Row · lead', 'Lead AKP']} />
      </Section>
      <Section num={10} title="Other words you will meet" lead="The rest of the business owner’s vocabulary, each with where it lives in the admin.">
        <TermMap />
      </Section>
    </div>
  )
}
