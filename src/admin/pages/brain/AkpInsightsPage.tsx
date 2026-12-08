import {
  ArrowRight, CalendarDays, ChevronLeft, ChevronRight, Coins, FileText, Gauge, Headphones, Image as ImageIcon, Layers3, Mic, Music,
  Pause, Play, Repeat, Scale, Sparkles, Target, Trophy, Video, Waves, Workflow, type LucideIcon,
} from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { OnThisPage, type TocItem } from '../../components/OnThisPage'
import { AKP3_ON, shownIdOf, shownNameOf } from '../../data/akp3/display'
import { PageHeader } from '../../components/ui'
import {
  activeAt, akpDrivers, chapterX, akpNetwork, attributedChapters, ATTRIBUTION_RULE, candidatesPerSlot, EUR_RATE_NOTE, filteredNetwork, insightOutcome,
  JUDGE_CRITERIA, mediaTotals, networkStats, OWNER_EXAMPLE, PHASE_NAME, PHASES, phaseMatrix, phaseSpans, synergyPairs, totalLift,
  UNDERUSED_BELOW, type AkpDriver, type NetFilter,
} from '../../data/akpInsights'
import type { UniversalLayer } from '../../data/akpUniversal'
import { MEDIA, type Media } from '../../data/costModel'
import type { Layer } from '../../data/stateFlipSleep'

/*
 * Admin → AI brain → AKP Insights: which AKPs drive the therapeutic uplift of
 * the sleep StateFlip, how many a chapter uses across the five media, how the
 * mix moves across the journey, the causal network as chapters move, and how
 * the AI Judge picks and finds synergies. Every number comes from
 * data/akpInsights.ts, which reads the one model.
 */

const MEDIA_FILL: Record<Media, string> = { script: 'var(--color-adm-s5)', voice: 'var(--color-adm-s1)', music: 'var(--color-adm-s3)', image: 'var(--color-adm-s4)', video: 'var(--color-adm-axis)' }
const MEDIA_NAME: Record<Media, string> = { script: 'Script', voice: 'Voice', music: 'Music', image: 'Image', video: 'Video' }
const MEDIA_ICON: Record<Media, LucideIcon> = { script: FileText, voice: Mic, music: Music, image: ImageIcon, video: Video }
const PHASE_FILL: Record<Layer, string> = { mood: 'var(--color-adm-s3)', habit: 'var(--color-adm-s4)', skill: 'var(--color-adm-s1)' }
const PHASE_ICON: Record<Layer, LucideIcon> = { mood: Waves, habit: Repeat, skill: Target }
const PHASE_PACE: Record<Layer, string> = { mood: 'hours to days', habit: 'days to weeks', skill: 'weeks to months' }

const usd = (x: number) => `$${x.toFixed(2)}`
const eur = (x: number) => `€${x.toFixed(2)}`
const pct = (x: number) => `${Math.round(x * 100)}%`
const pts = (x: number) => x.toFixed(1)
const span = (cs: number[]) => (cs.length === 1 ? `${cs[0]}` : `${Math.min(...cs)}–${Math.max(...cs)}`)

const TOC: TocItem[] = [
  { id: 'ai-drivers', label: 'What drives it' },
  { id: 'ai-media', label: 'AKPs per chapter' },
  { id: 'ai-journey', label: 'The AKP journey' },
  { id: 'ai-network', label: 'The causal network' },
  { id: 'ai-judge', label: 'How the AI Judge picks' },
]

/* ------------------------------------------------------------- Pieces */

function Modelled({ children = 'Modelled' }: { children?: ReactNode }) {
  return <span className="inline-flex items-center rounded-4 bg-adm-s2/10 px-6 py-2 text-11 font-semibold text-adm-serious-ink">{children}</span>
}

function MediaDot({ m, size = 10 }: { m: Media; size?: number }) {
  return <span aria-hidden="true" className="inline-block shrink-0 rounded-full" style={{ width: size, height: size, background: MEDIA_FILL[m] }} />
}

function MediaChip({ m }: { m: Media }) {
  const Icon = MEDIA_ICON[m]
  return (
    <span className="inline-flex shrink-0 items-center justify-center rounded-8" style={{ width: 28, height: 28, background: `color-mix(in srgb, ${MEDIA_FILL[m]} 16%, transparent)`, color: MEDIA_FILL[m] }}>
      <Icon size={15} aria-hidden="true" />
    </span>
  )
}

function PhaseKey() {
  return (
    <div className="flex flex-wrap gap-x-12 gap-y-4 text-12 text-adm-ink-2">
      {PHASES.map((p) => {
        const Icon = PHASE_ICON[p]
        return (
          <span key={p} className="inline-flex items-center gap-6">
            <span className="inline-block size-10 rounded-2" style={{ background: PHASE_FILL[p] }} aria-hidden="true" />
            <Icon size={13} aria-hidden="true" />
            {PHASE_NAME[p]} <span className="text-adm-muted">({PHASE_PACE[p]})</span>
          </span>
        )
      })}
    </div>
  )
}

function MediaKey({ withVideo = true }: { withVideo?: boolean }) {
  return (
    <div className="flex flex-wrap gap-x-12 gap-y-4 text-12 text-adm-ink-2">
      {MEDIA.filter((m) => withVideo || m !== 'video').map((m) => (
        <span key={m} className="inline-flex items-center gap-6">
          <MediaDot m={m} />
          {MEDIA_NAME[m]}
        </span>
      ))}
    </div>
  )
}

function Section({ id, icon: Icon, title, lead, children }: { id: string; icon: LucideIcon; title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="flex min-w-0 scroll-mt-[calc(var(--staging-bar,0px)+16px)] flex-col gap-14 rounded-12 border border-adm-line bg-adm-surface p-16 lg:p-20">
      <div className="flex items-start gap-10">
        <span className="mt-2 inline-flex size-28 shrink-0 items-center justify-center rounded-8 bg-adm-hover text-adm-ink-2">
          <Icon size={16} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-15 font-semibold leading-snug text-adm-ink">{title}</h2>
          {lead && <p className="mt-2 text-12 leading-relaxed text-adm-muted">{lead}</p>}
        </div>
      </div>
      {children}
    </section>
  )
}

function More({ label = 'How it is worked out', children }: { label?: string; children: ReactNode }) {
  return (
    <details className="group rounded-8 border border-adm-line px-12 py-8 text-12 text-adm-ink-2">
      <summary className="cursor-pointer select-none font-semibold text-adm-ink">{label}</summary>
      <div className="mt-6 flex flex-col gap-6 leading-relaxed">{children}</div>
    </details>
  )
}

/* ------------------------------------------------------------ Outcome */

function Outcome() {
  const o = insightOutcome()
  const tiles: { icon: LucideIcon; label: string; value: string; sub: string; example: string }[] = [
    { icon: Headphones, label: 'Listening time', value: `${o.listeningMinutes} min`, sub: `${o.contentMinutes} min of new audio, ${o.listens} listens`, example: `${OWNER_EXAMPLE.minutes} min` },
    { icon: CalendarDays, label: 'Days', value: `${o.days}`, sub: `at ${o.minutesPerDay} min a day`, example: `${OWNER_EXAMPLE.days}` },
    { icon: Layers3, label: 'Chapters', value: `${o.chapters}`, sub: `from ${o.from}; middle person ${o.middleChapters}`, example: `${OWNER_EXAMPLE.chapters}` },
    { icon: Coins, label: 'Cost per StateFlip', value: usd(o.costUsd), sub: `≈ ${eur(o.costEur)} · one journey ${usd(o.journeyUsd)}`, example: `€${OWNER_EXAMPLE.eur}` },
    { icon: Gauge, label: 'Chance it works', value: pct(o.chance), sub: 'average of the sleep group', example: '' },
  ]
  return (
    <section aria-label="Outcome" className="flex min-w-0 flex-col gap-12 rounded-12 border border-adm-line bg-adm-surface p-16 lg:p-20" data-insight-outcome>
      <div className="flex flex-wrap items-center gap-8">
        <span className="inline-flex items-center gap-6 rounded-full bg-adm-s5/10 px-10 py-4 text-12 font-semibold text-adm-ink">
          <Sparkles size={13} aria-hidden="true" className="text-adm-s5" /> Sleep · {o.from} → {o.to}
        </span>
        <span className="text-12 text-adm-muted">The only StateFlip with AKPs planned per chapter; the other 124 have chapter counts only.</span>
      </div>
      <p className="text-15 font-semibold leading-snug text-adm-ink">What it takes one person to sleep well</p>
      <dl className="grid min-w-0 grid-cols-2 gap-8 lg:grid-cols-5">
        {tiles.map((t, i) => {
          const Icon = t.icon
          return (
            <div key={t.label} className={`flex min-w-0 flex-col gap-4 rounded-8 border border-adm-line bg-adm-bg p-12 ${i === tiles.length - 1 ? 'col-span-2 lg:col-span-1' : ''}`}>
              <dt className="flex items-center gap-6 text-11 font-medium text-adm-muted">
                <Icon size={13} aria-hidden="true" className="shrink-0" />
                {t.label}
              </dt>
              <dd className="text-24 font-semibold leading-tight tabular-nums text-adm-ink">{t.value}</dd>
              <dd className="text-11 text-adm-ink-2">{t.sub}</dd>
            </div>
          )
        })}
      </dl>
      <p className="text-12 text-adm-ink-2">
        <span className="font-semibold text-adm-ink">The business owner’s example:</span> {OWNER_EXAMPLE.minutes} min · {OWNER_EXAMPLE.days} days · {OWNER_EXAMPLE.chapters} chapters · €{OWNER_EXAMPLE.eur}
      </p>
      <p className="text-11 leading-relaxed text-adm-muted">
        Predicted by the model, not measured: there are no real users yet. Ours are not tuned to the example. {EUR_RATE_NOTE}
      </p>
    </section>
  )
}

/* ------------------------------------------------------------ Drivers */

function upliftOf(p: Layer) {
  const cs = attributedChapters().filter((c) => c.phase === p)
  return cs.reduce((t, c) => t + c.uplift, 0) / cs.length
}

function Drivers() {
  const ds = akpDrivers()
  const lift = totalLift()
  const mt = mediaTotals()
  const [all, setAll] = useState(false)
  const shown = all ? ds : ds.slice(0, 8)
  const max = ds[0].points
  const top = ds[0]
  return (
    <Section id="ai-drivers" icon={Trophy} title={`${shownNameOf(top.id, top.name)} drives the most: ${pts(top.points)} of the ${pts(lift)} points`} lead={<>Each AKP’s share of the sleep score it adds across the journey (25 → {pts(25 + lift)}). <Modelled /></>}>
      <ol className="flex flex-col gap-8" data-top-drivers>
        {shown.map((d, i) => (
          <li key={d.id} className="grid grid-cols-[20px_minmax(0,1fr)_auto] items-center gap-x-8 gap-y-4">
            <span className="text-12 font-semibold tabular-nums text-adm-muted">{i + 1}</span>
            <div className="flex min-w-0 items-center gap-6">
              <MediaDot m={d.media} />
              <span className="truncate text-13 font-medium text-adm-ink">{shownNameOf(d.id, d.name)}</span>
              <span className="hidden shrink-0 text-11 text-adm-muted sm:inline">{shownIdOf(d.id, d.uId)}</span>
            </div>
            <span className="text-right text-13 font-semibold tabular-nums text-adm-ink">{pts(d.points)}</span>
            <span />
            <div className="flex min-w-0 items-center gap-8">
              <span className="h-8 min-w-0 flex-1 overflow-hidden rounded-full bg-adm-hover">
                <span className="block h-full rounded-full" style={{ width: `${(d.points / max) * 100}%`, background: MEDIA_FILL[d.media] }} />
              </span>
            </div>
            <span className="text-right text-11 tabular-nums text-adm-muted">{pct(d.share)} · {d.chapters.length} ch</span>
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => setAll((v) => !v)} className="self-start rounded-8 border border-adm-line px-12 py-6 text-12 font-semibold text-adm-ink hover:bg-adm-hover">
        {all ? 'Show the top 8' : `Show all ${ds.length}`}
      </button>

      <div className="flex min-w-0 flex-col gap-8 border-t border-adm-line pt-12">
        <h3 className="text-13 font-semibold text-adm-ink">By media</h3>
        <div className="flex h-14 w-full overflow-hidden rounded-full" aria-hidden="true">
          {mt.filter((m) => m.points > 0).map((m) => (
            <div key={m.media} style={{ width: `${m.share * 100}%`, background: MEDIA_FILL[m.media] }} />
          ))}
        </div>
        <ul className="grid grid-cols-2 gap-x-12 gap-y-6 text-12 lg:grid-cols-5">
          {mt.map((m) => (
            <li key={m.media} className="flex items-center gap-6 text-adm-ink">
              <MediaDot m={m.media} />
              {MEDIA_NAME[m.media]}
              <span className="tabular-nums text-adm-ink-2">{pts(m.points)} · {pct(m.share)}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="rounded-8 bg-adm-hover p-10 text-12 leading-relaxed text-adm-ink-2">
        <b className="text-adm-ink">Modelled until real check-ins exist.</b> Each check-in after a chapter will credit that chapter’s AKPs with what really changed; the AI Judge learns from that human feedback first, and the team refines the judge over time.
      </p>
      <More label="How the uplift is shared">
        <p>{ATTRIBUTION_RULE}</p>
        <p>The chapter uplifts are the model’s own: a {PHASES.map((p) => `${PHASE_NAME[p].toLowerCase()} chapter adds about ${upliftOf(p).toFixed(1)} points`).join(', ')}. An AKP used in more chapters, or in mood chapters, is credited more.</p>
      </More>
    </Section>
  )
}

/* -------------------------------------------------------- Media count */

function MediaCounts() {
  const mt = mediaTotals()
  const m = phaseMatrix()
  const sp = phaseSpans()
  const perChapter = mt.reduce((t, x) => t + x.perChapter, 0)
  return (
    <Section id="ai-media" icon={Layers3} title={`${perChapter} AKPs in every chapter: ${mt.map((x) => `${x.perChapter} ${MEDIA_NAME[x.media].toLowerCase()}`).join(', ')}`} lead="Per chapter, and how many different AKPs fill each media across the journey. Sleep chapters are audio-first, so video has no AKP.">
      <div className="grid min-w-0 grid-cols-5 gap-6 lg:gap-8">
        {mt.map((x) => (
          <div key={x.media} className={`flex min-w-0 flex-col items-center gap-4 rounded-8 border border-adm-line p-8 text-center ${x.perChapter === 0 ? 'border-dashed' : ''}`}>
            <MediaChip m={x.media} />
            <span className="text-11 font-medium text-adm-ink-2">{MEDIA_NAME[x.media]}</span>
            <span className="text-24 font-semibold leading-none tabular-nums text-adm-ink">{x.perChapter}</span>
            <span className="text-11 leading-tight text-adm-muted">{x.akps} in all</span>
          </div>
        ))}
      </div>
      <div className="grid min-w-0 gap-8 lg:grid-cols-3">
        {PHASES.map((ph) => {
          const Icon = PHASE_ICON[ph]
          return (
            <div key={ph} className="flex min-w-0 flex-col gap-8 rounded-8 border border-adm-line p-12" style={{ borderTop: `3px solid ${PHASE_FILL[ph]}` }}>
              <div className="flex items-center gap-6 text-13 font-semibold text-adm-ink">
                <Icon size={14} aria-hidden="true" />
                {PHASE_NAME[ph]}
                <span className="font-normal text-adm-muted">· chapters {sp[ph].first}–{sp[ph].last}</span>
              </div>
              <ul className="flex flex-col gap-6">
                {MEDIA.map((md) => {
                  const cell = m[ph][md]
                  return (
                    <li key={md} className="grid grid-cols-[18px_minmax(0,1fr)] items-start gap-6 text-12">
                      <span className="pt-2" style={{ color: MEDIA_FILL[md] }}>
                        {(() => {
                          const I = MEDIA_ICON[md]
                          return <I size={14} aria-label={MEDIA_NAME[md]} />
                        })()}
                      </span>
                      {cell.akps.length ? (
                        <span className="flex min-w-0 flex-col gap-2 text-adm-ink">
                          {cell.akps.map((a) => (
                            <span key={`${a.id}-${a.role}`} className="min-w-0">
                              {shownNameOf(a.id, a.name)}
                              {a.role === 'Supports' && <span className="text-adm-muted"> · supports</span>}
                              <span className="tabular-nums text-adm-muted"> ×{a.chapters}</span>
                            </span>
                          ))}
                        </span>
                      ) : (
                        <span className="text-adm-muted">none (audio-first)</span>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </div>
      <p className="text-11 text-adm-muted">×n = the chapters of that phase it is used in. Script holds the lead AKP and one that supports it.</p>
    </Section>
  )
}

/* ------------------------------------------------------------ Journey */

const MEDIA_ORDER: Media[] = ['script', 'voice', 'music', 'image']

function JourneyLanes({ chapter, onChapter }: { chapter: number; onChapter: (n: number) => void }) {
  const ds = akpDrivers()
  const chs = attributedChapters()
  const sp = phaseSpans()
  const n = chs.length
  const phaseOf = (k: number) => chs[k - 1].phase
  const order = (d: AkpDriver) => d.first * 100 + (d.roles.includes('Leads') ? 0 : 50)
  return (
    <Section
      id="ai-journey"
      icon={Workflow}
      title={`${ds.length} AKPs across ${n} chapters: who enters, who stays, who leaves`}
      lead="One row per AKP, grouped by media; each cell is a chapter it is used in, coloured by phase. Phase is the proposed name for the chapter stage that other pages call the causal layer."
    >
      <div className="flex min-w-0 flex-col gap-4">
        <div className="grid min-w-0 lg:grid-cols-[232px_minmax(0,1fr)] lg:gap-x-12">
          <span className="hidden lg:block" />
          <div className="flex h-20 min-w-0 overflow-hidden rounded-4 text-11 font-semibold">
            {PHASES.map((p) => (
              <div key={p} className="flex min-w-0 items-center justify-center truncate px-4 text-adm-ink" style={{ width: `${(sp[p].chapters / n) * 100}%`, background: `color-mix(in srgb, ${PHASE_FILL[p]} 22%, transparent)` }}>
                {PHASE_NAME[p]}
              </div>
            ))}
          </div>
        </div>
        {MEDIA_ORDER.map((m) => {
          const rows = ds.filter((d) => d.media === m).sort((a, b) => order(a) - order(b))
          return (
            <div key={m} className="flex min-w-0 flex-col gap-4 border-t border-adm-line pt-8 first:border-t-0">
              <div className="flex items-center gap-6 text-12 font-semibold text-adm-ink">
                <MediaChip m={m} />
                {MEDIA_NAME[m]} <span className="font-normal text-adm-muted">· {rows.length} AKPs</span>
              </div>
              {rows.map((d) => (
                <div key={d.id} className="grid min-w-0 items-center gap-y-2 lg:grid-cols-[232px_minmax(0,1fr)] lg:gap-x-12" data-lane={d.id}>
                  <div className="flex min-w-0 items-baseline justify-between gap-8 text-12">
                    <span className="truncate text-adm-ink">{shownNameOf(d.id, d.name)}</span>
                    <span className="shrink-0 tabular-nums text-adm-muted">ch {d.first}–{d.last}</span>
                  </div>
                  <div className="flex h-14 min-w-0 gap-[1px]">
                    {chs.map((c) => {
                      const on = d.chapters.includes(c.chapter)
                      const cur = c.chapter === chapter
                      return (
                        <button
                          key={c.chapter}
                          type="button"
                          tabIndex={-1}
                          aria-hidden="true"
                          onClick={() => onChapter(c.chapter)}
                          className="h-full min-w-0 flex-1 rounded-[1px]"
                          style={{
                            background: on ? PHASE_FILL[phaseOf(c.chapter)] : cur ? 'var(--color-adm-axis)' : 'var(--color-adm-hover)',
                            opacity: on ? (cur ? 1 : 0.75) : 1,
                            boxShadow: cur && on ? 'inset 0 0 0 1.5px var(--color-adm-ink)' : undefined,
                          }}
                        />
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )
        })}
        <div className="flex min-w-0 items-center gap-6 border-t border-adm-line pt-8 text-12 text-adm-muted">
          <MediaChip m="video" />
          Video <span>· none: sleep chapters are audio-first</span>
        </div>
        <div className="grid min-w-0 lg:grid-cols-[232px_minmax(0,1fr)] lg:gap-x-12">
          <span className="hidden lg:block" />
          <div className="relative h-14 text-11 tabular-nums text-adm-muted">
            {[1, 10, 20, 30, n].map((k) => (
              <span key={k} className="absolute -translate-x-1/2" style={{ left: `${((k - 0.5) / n) * 100}%` }}>
                {k}
              </span>
            ))}
          </div>
        </div>
      </div>
      <PhaseKey />
    </Section>
  )
}

/* ------------------------------------------------------------ Network */

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [w, setW] = useState(640)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    setW(el.clientWidth)
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

function Chip({ on, disabled, onClick, children }: { on: boolean; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center gap-6 rounded-full border px-10 py-4 text-12 font-medium disabled:cursor-not-allowed disabled:opacity-40 ${on ? 'border-adm-ink bg-adm-ink text-adm-surface' : 'border-adm-line text-adm-ink-2 hover:bg-adm-hover'}`}
    >
      {children}
    </button>
  )
}

function Network({ chapter, onChapter }: { chapter: number; onChapter: (n: number) => void }) {
  const chs = attributedChapters()
  const n = chs.length
  const all = akpNetwork()
  const [media, setMedia] = useState<Media[]>([])
  const [layers, setLayers] = useState<UniversalLayer[]>([])
  const [playing, setPlaying] = useState(false)
  const [ref, width] = useWidth<HTMLDivElement>()
  const filter: NetFilter = { media, layers }
  const { nodes, edges } = filteredNetwork(filter)
  const stats = networkStats(filter)
  const act = activeAt(chapter)
  const cur = chs[chapter - 1]
  const layerList = [...new Set(all.nodes.map((x) => x.layer).filter((x): x is UniversalLayer => !!x))].sort()
  const mediaCount = (m: Media) => all.nodes.filter((x) => x.media === m).length

  useEffect(() => {
    if (!playing) return
    const t = window.setTimeout(() => {
      if (chapter >= n) setPlaying(false)
      else onChapter(chapter + 1)
    }, 650)
    return () => window.clearTimeout(t)
  }, [playing, chapter, n, onChapter])

  const W = Math.max(280, width)
  const H = W < 520 ? 400 : 380
  const pad = 26
  const px = (x: number) => 14 + x * (W - 28)
  const py = (y: number) => pad + y * (H - 2 * pad)
  const maxPts = Math.max(...all.nodes.map((x) => x.points))
  const r = (p: number) => (W < 520 ? 5 : 6) + (W < 520 ? 10 : 13) * Math.sqrt(p / maxPts)
  const byId = new Map(nodes.map((x) => [x.id, x]))
  const seen = (cs: number[]) => cs.some((k) => k < chapter)
  const toggle = <T,>(list: T[], v: T, set: (x: T[]) => void) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v])
  const activeNodes = nodes.filter((x) => act.ids.has(x.id))
  const partOf = (id: string) => cur.parts.find((p) => p.id === id)

  return (
    <Section id="ai-network" icon={Workflow} title={`The causal network: ${all.nodes.length} AKPs, ${all.edges.length} links, shifting as chapters move`} lead="Each dot is an AKP, sized by the uplift credited to it and coloured by media; a line joins two AKPs used in the same chapters. Press play to watch the active AKPs move from mood to skill.">
      <dl className="grid min-w-0 grid-cols-3 gap-8">
        {[
          { label: 'AKPs in the network', value: stats.akps },
          { label: 'Cross-media links', value: stats.crossMediaLinks },
          { label: `Underused (under ${UNDERUSED_BELOW} chapters)`, value: stats.underused },
        ].map((s) => (
          <div key={s.label} className="flex min-w-0 flex-col gap-2 rounded-8 border border-adm-line bg-adm-bg p-10">
            <dt className="text-11 font-medium leading-tight text-adm-muted">{s.label}</dt>
            <dd className="text-24 font-semibold leading-tight tabular-nums text-adm-ink">{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex min-w-0 flex-col gap-6">
        <div className="flex flex-wrap items-center gap-6" role="group" aria-label="Filter by media">
          <span className="w-48 text-11 font-semibold uppercase tracking-wide text-adm-muted">Media</span>
          {MEDIA.map((m) => (
            <Chip key={m} on={media.includes(m)} disabled={mediaCount(m) === 0} onClick={() => toggle(media, m, setMedia)}>
              <MediaDot m={m} size={8} />
              {MEDIA_NAME[m]} <span className="tabular-nums font-normal">{mediaCount(m)}</span>
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-6" role="group" aria-label="Filter by layer">
          <span className="w-48 text-11 font-semibold uppercase tracking-wide text-adm-muted">Layer</span>
          {layerList.map((l) => (
            <Chip key={l} on={layers.includes(l)} onClick={() => toggle(layers, l, setLayers)}>
              {l} <span className="tabular-nums font-normal">{all.nodes.filter((x) => x.layer === l).length}</span>
            </Chip>
          ))}
        </div>
      </div>

      <div ref={ref} className="min-w-0 overflow-hidden rounded-8 border border-adm-line bg-adm-bg" data-akp-network>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="block max-w-full" role="img" aria-label={`AKP network at chapter ${chapter}: ${activeNodes.length} AKPs active`}>
          {PHASES.map((p, i) => {
            const x0 = (i / PHASES.length) * W
            const x1 = ((i + 1) / PHASES.length) * W
            return (
              <g key={p}>
                <rect x={x0} y={0} width={x1 - x0} height={H} fill={PHASE_FILL[p]} opacity={cur.phase === p ? 0.1 : 0.03} style={{ transition: 'opacity 300ms' }} />
                <text x={x0 + 8} y={16} fontSize={11} fontWeight={600} fill="var(--color-adm-muted)">{PHASE_NAME[p]}</text>
              </g>
            )
          })}
          <line x1={px(chapterX(chapter))} x2={px(chapterX(chapter))} y1={22} y2={H} stroke="var(--color-adm-ink)" strokeDasharray="2 4" opacity={0.35} />
          {edges.map((e) => {
            const a = byId.get(e.a)!
            const b = byId.get(e.b)!
            const on = act.edges.has(e.key)
            return (
              <line
                key={e.key}
                x1={px(a.x)} y1={py(a.y)} x2={px(b.x)} y2={py(b.y)}
                stroke={on ? 'var(--color-adm-ink)' : 'var(--color-adm-axis)'}
                strokeWidth={on ? 1.6 : 0.5 + e.chapters.length / 14}
                opacity={on ? 0.75 : seen(e.chapters) ? 0.45 : 0.22}
                style={{ transition: 'opacity 300ms, stroke 300ms' }}
              />
            )
          })}
          {nodes.map((x) => {
            const on = act.ids.has(x.id)
            return (
              <g key={x.id} style={{ transition: 'opacity 300ms' }} opacity={on ? 1 : seen(x.chapters) ? 0.55 : 0.28}>
                <title>{`${shownNameOf(x.id, x.name)} (${shownIdOf(x.id, x.uId)}) · ${MEDIA_NAME[x.media]} · ${pts(x.points)} points · chapters ${span(x.chapters)}`}</title>
                <circle cx={px(x.x)} cy={py(x.y)} r={r(x.points)} fill={MEDIA_FILL[x.media]} stroke={on ? 'var(--color-adm-ink)' : 'var(--color-adm-surface)'} strokeWidth={on ? 2 : 1} />
              </g>
            )
          })}
          {activeNodes.map((x) => {
            const cx = px(x.x)
            const left = cx > W * 0.62
            const label = x.name.length > 22 ? `${x.name.slice(0, 21)}…` : x.name
            return (
              <text
                key={`l${x.id}`}
                x={cx + (left ? -1 : 1) * (r(x.points) + 4)}
                y={py(x.y) + 4}
                textAnchor={left ? 'end' : 'start'}
                fontSize={11}
                fontWeight={600}
                fill="var(--color-adm-ink)"
                stroke="var(--color-adm-bg)"
                strokeWidth={3}
                paintOrder="stroke"
              >
                {label}
              </text>
            )
          })}
        </svg>
      </div>

      <div className="flex min-w-0 flex-wrap items-center gap-8" data-scrubber>
        <button type="button" onClick={() => { if (chapter >= n) onChapter(1); setPlaying((v) => !v) }} aria-label={playing ? 'Pause' : 'Play the chapters'} className="inline-flex size-36 shrink-0 items-center justify-center rounded-full bg-adm-ink text-adm-surface hover:opacity-90">
          {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" className="translate-x-[1px]" />}
        </button>
        <button type="button" onClick={() => onChapter(Math.max(1, chapter - 1))} aria-label="Previous chapter" className="inline-flex size-32 shrink-0 items-center justify-center rounded-full border border-adm-line text-adm-ink hover:bg-adm-hover">
          <ChevronLeft size={16} aria-hidden="true" />
        </button>
        <input type="range" min={1} max={n} value={chapter} onChange={(e) => { setPlaying(false); onChapter(Number(e.target.value)) }} aria-label="Chapter" className="min-w-0 flex-1 accent-[var(--color-adm-ink)]" />
        <button type="button" onClick={() => onChapter(Math.min(n, chapter + 1))} aria-label="Next chapter" className="inline-flex size-32 shrink-0 items-center justify-center rounded-full border border-adm-line text-adm-ink hover:bg-adm-hover">
          <ChevronRight size={16} aria-hidden="true" />
        </button>
        <span className="w-full text-13 font-semibold tabular-nums text-adm-ink sm:w-auto">
          Chapter {chapter} <span className="font-normal text-adm-muted">· {PHASE_NAME[cur.phase]} · +{cur.uplift.toFixed(AKP3_ON ? 1 : 2)} points</span>
        </span>
      </div>

      <div className="flex min-w-0 flex-col gap-6">
        <h3 className="text-13 font-semibold text-adm-ink">In chapter {chapter}: who adds what</h3>
        <ul className="grid min-w-0 gap-6 lg:grid-cols-2">
          {cur.parts.map((p) => {
            const hidden = !byId.has(p.id)
            return (
              <li key={p.id} className={`flex min-w-0 items-center gap-8 rounded-8 border border-adm-line px-10 py-6 text-12 ${hidden ? 'border-dashed' : ''}`}>
                <MediaChip m={p.media} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-adm-ink">{shownNameOf(p.id, p.name)}</span>
                  <span className="block text-11 text-adm-muted">{p.role === 'Leads' ? 'Leads' : p.role === 'Supports' ? 'Supports' : MEDIA_NAME[p.media]} · {p.uId}</span>
                </span>
                <span className="shrink-0 font-semibold tabular-nums text-adm-ink">+{(partOf(p.id)?.points ?? 0).toFixed(AKP3_ON ? 1 : 2)}</span>
              </li>
            )
          })}
        </ul>
        <MediaKey withVideo={false} />
      </div>
    </Section>
  )
}

/* -------------------------------------------------------------- Judge */

function Judge() {
  const cand = candidatesPerSlot()
  const syn = synergyPairs()
  const steps: { icon: LucideIcon; title: string; body: ReactNode }[] = [
    {
      icon: Layers3,
      title: 'Candidates per slot',
      body: (
        <ul className="flex flex-col gap-2">
          {MEDIA.map((m) => (
            <li key={m} className="flex items-center justify-between gap-8">
              <span className="inline-flex items-center gap-6"><MediaDot m={m} size={8} />{MEDIA_NAME[m]}</span>
              <span className="tabular-nums text-adm-ink-2">{cand[m].toLocaleString('en-US')}{m === 'video' ? ' · not in sleep' : ''}</span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      icon: Scale,
      title: 'Score each one',
      body: (
        <ul className="flex flex-col gap-4">
          {JUDGE_CRITERIA.map((c) => (
            <li key={c.id}>
              <span className="font-semibold text-adm-ink">{c.name}</span> <span className="text-adm-muted">· {c.plain}</span>
            </li>
          ))}
        </ul>
      ),
    },
    { icon: Trophy, title: 'Pick the best per slot', body: <>One lead and one supporting script AKP, one voice, one music, one image: the chapter’s 5.</> },
    { icon: Repeat, title: 'Check-in, then learn', body: <>The morning check-in credits the chapter’s AKPs; past uplift updates before the next pick.</> },
  ]
  return (
    <Section id="ai-judge" icon={Scale} title="How the AI Judge picks, and how it finds synergies" lead="A future backend component: today each chapter’s AKPs follow the plan. Human feedback comes first; the team then makes the judge more precise.">
      <ol className="grid min-w-0 gap-8 lg:grid-cols-4">
        {steps.map((s, i) => {
          const Icon = s.icon
          return (
            <li key={s.title} className="relative flex min-w-0 flex-col gap-6 rounded-8 border border-adm-line bg-adm-bg p-12 text-12 text-adm-ink-2">
              <span className="flex items-center gap-6 text-13 font-semibold text-adm-ink">
                <span className="inline-flex size-20 items-center justify-center rounded-full bg-adm-ink text-11 text-adm-surface">{i + 1}</span>
                <Icon size={14} aria-hidden="true" />
                {s.title}
              </span>
              <div className="leading-relaxed">{s.body}</div>
              {i < steps.length - 1 && <ArrowRight size={14} aria-hidden="true" className="absolute -right-11 top-1/2 hidden -translate-y-1/2 text-adm-muted lg:block" />}
            </li>
          )
        })}
      </ol>
      <div className="flex min-w-0 flex-col gap-8 border-t border-adm-line pt-12">
        <h3 className="flex items-start gap-8 text-13 font-semibold text-adm-ink">
          <Sparkles size={14} aria-hidden="true" className="mt-2 shrink-0" />
          <span>Synergy discovery: pairs to compose into upcoming chapters <Modelled /></span>
        </h3>
        <p className="text-12 leading-relaxed text-adm-muted">Two AKPs that added the most together, where the plan keeps one into the next phase and drops the other. The judge would try the pair again in the next phase’s first chapters and keep it only if check-ins rise.</p>
        <ul className="grid min-w-0 gap-8 lg:grid-cols-3" data-synergies>
          {syn.map((s) => (
            <li key={`${s.carried.id}-${s.dropped.id}`} className="flex min-w-0 flex-col gap-8 rounded-8 border border-adm-line p-12 text-12">
              <div className="flex min-w-0 flex-col gap-4">
                {[s.carried, s.dropped].map((d, i) => (
                  <span key={d.id} className="flex min-w-0 items-center gap-6">
                    <MediaDot m={d.media} />
                    <span className="truncate font-semibold text-adm-ink">{shownNameOf(d.id, d.name)}</span>
                    <span className="shrink-0 text-11 text-adm-muted">{i === 0 ? 'stays' : 'dropped'}</span>
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-6 text-adm-ink-2">
                <span className="rounded-4 px-6 py-2 text-11 font-semibold text-adm-ink" style={{ background: `color-mix(in srgb, ${PHASE_FILL[s.from]} 22%, transparent)` }}>{PHASE_NAME[s.from]} ch {span(s.together)}</span>
                <ArrowRight size={12} aria-hidden="true" />
                <span className="rounded-4 px-6 py-2 text-11 font-semibold text-adm-ink" style={{ background: `color-mix(in srgb, ${PHASE_FILL[s.to]} 22%, transparent)` }}>{PHASE_NAME[s.to]} ch {span(s.proposeFor)}</span>
              </div>
              <span className="text-adm-ink-2"><b className="tabular-nums text-adm-ink">{s.jointPerChapter.toFixed(AKP3_ON ? 1 : 2)}</b> points a chapter together</span>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}

/* --------------------------------------------------------------- Page */

export function AkpInsightsPage() {
  const [chapter, setChapter] = useState(7)
  return (
    <div className="flex flex-col gap-20">
      <PageHeader title="AKP Insights" description="Which AKPs drive the therapeutic uplift, chapter by chapter: what each one adds, how the mix moves, and how the AI Judge picks." />
      <Outcome />
      <div className="grid min-w-0 gap-16 lg:grid-cols-[minmax(0,1fr)_208px] lg:items-start">
        <OnThisPage items={TOC} />
        <div className="flex min-w-0 flex-col gap-20 lg:col-start-1 lg:row-start-1">
          <Drivers />
          <MediaCounts />
          <JourneyLanes chapter={chapter} onChapter={setChapter} />
          <Network chapter={chapter} onChapter={setChapter} />
          <Judge />
          <p className="text-12 text-adm-muted">
            Chapter uplifts, time, cost and chance come from the one model; see <Link className="underline underline-offset-2" to="/admin/chapters">Chapters</Link> and <Link className="underline underline-offset-2" to="/admin/stateflips?tab=detail#sf-chapters">StateFlips</Link>. AKPs from the <Link className="underline underline-offset-2" to="/admin/akps">AKP catalogue</Link>.
          </p>
        </div>
      </div>
    </div>
  )
}
