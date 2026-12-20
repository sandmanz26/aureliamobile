import { RELEASES } from '../../versions/releases'
import { AlertTriangle, Copy, Download, Image as ImageIcon, Info, Mic, Music, Octagon, Play, ScrollText } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { AureliaLogo } from '../../components/ui/AureliaLogo'
import { Chip, DetailDrawer, DetailList, Disclosure, KeyFact, KeyFacts, ReadHeader, ReadPage, ScanList, Section } from '../components/read'
import { READ } from '../components/read/type'
import { TIER_LABEL } from '../data/akp3/akp3'
import {
  AGE_BANDS,
  DEFAULT_CRITERIA,
  GOALS,
  LIFE_CONTEXTS,
  MINUTES_OPTIONS,
  MODALITIES,
  PHASE_LABEL,
  SAFETY_RULES,
  SEVERITIES,
  personaPresets,
  simulate,
  type Criteria,
  type PickedAkp,
  type SafetyFlag,
  type SimResult,
} from '../data/wellnessSim'
import { championFor, championIdsFor, type Champion } from '../data/champions'
import { ChampionBadge, ChampionWhy } from '../components/ChampionBadge'
import { SafetyScreenDemo } from '../components/SafetyScreenDemo'
import { SEGMENT_LABEL, mmss, scriptText, simulateMedia, type ChapterMedia, type LaneKind, type MediaSim } from '../data/wellnessSimMedia'

const SLOT_ICON = { practice: ScrollText, voice: Mic, music: Music, image: ImageIcon } as const
const SLOT_LABEL = { practice: 'Practice', voice: 'Voice', music: 'Music', image: 'Image' } as const
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export function WellnessSimPage() {
  const presets = useMemo(() => personaPresets(), [])
  const [preset, setPreset] = useState<string>(presets[0]?.id ?? 'custom')
  const [c, setC] = useState<Criteria>(presets[0]?.criteria ?? DEFAULT_CRITERIA)
  const r = useMemo(() => simulate(c), [c])
  const media = useMemo(() => simulateMedia(r), [r])
  const [open, setOpen] = useState<PickedAkp | null>(null)

  const set = <K extends keyof Criteria>(k: K, v: Criteria[K]) => {
    setPreset('custom')
    setC((x) => ({ ...x, [k]: v }))
  }
  const pick = (id: string) => {
    setPreset(id)
    const p = presets.find((x) => x.id === id)
    if (p) setC(p.criteria)
  }

  return (
    <ReadPage>
      <ReadHeader
        title="Wellness simulator"
        purpose="If a person with these criteria comes, what will they get from Aurelia? Pick a persona or set the fields; the StateFlips, AKPs, plan, journey, media, sound script and outcome follow."
        meta={<><Chip tone="warning">Simulated</Chip><Chip>v2 · media and script</Chip></>}
      />
      <div className="grid min-w-0 gap-24 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start">
        <CriteriaPanel c={c} preset={preset} presets={presets} onPreset={pick} set={set} />
        <div className="flex min-w-0 flex-col gap-24 lg:gap-32">
          <KeyFacts>
            <KeyFact value={r.flips.length} label={r.flips.length === 1 ? 'StateFlip' : 'StateFlips'} note={r.flips.map((f) => f.good).join(', ')} />
            <KeyFact value={r.picks.reduce((s, p) => s + p.picked.length, 0)} label="AKPs used" note={`${r.picks.reduce((s, p) => s + p.excluded.length, 0)} excluded`} />
            <KeyFact value={`${r.totals.weeks} wk`} label="To good, model pace" note={`${r.totals.days} days, ${r.totals.sessions} sittings`} />
            <KeyFact value={`${r.totals.maxDayMinutes} min`} label="Longest day" note={`Budget ${c.minutes} min a day`} />
          </KeyFacts>
          <SafetyScreenDemo />
          <FlipsSection r={r} />
          <AkpsSection r={r} onOpen={setOpen} />
          <PlanSection r={r} />
          <JourneySection r={r} />
          <MediaSection r={r} m={media} />
          <OutcomeSection r={r} />
          <SafetySection r={r} />
        </div>
      </div>
      <DetailDrawer
        open={!!open}
        onClose={() => setOpen(null)}
        title={open?.name ?? ''}
        kicker={open ? `${SLOT_LABEL[open.slot]} · ${TIER_LABEL[open.tier]}` : undefined}
        icon={open ? <SlotIcon slot={open.slot} size={40} /> : undefined}
      >
        {open && (
          <DetailList
            rows={[
              { label: 'AKP', value: open.id },
              { label: 'Tier', value: TIER_LABEL[open.tier] },
              { label: 'Duration', value: open.minutes ? `${open.minutes} min a sitting` : 'Runs with every session' },
              { label: 'Phase it fits', value: PHASE_LABEL[open.phase] },
              { label: 'Why it was picked', value: <ul className="list-disc pl-20">{open.reasons.map((x) => <li key={x}>{x}</li>)}</ul> },
            ]}
          />
        )}
        {open && RELEASES.champions && championFor(open.flip, open.slot)?.legacyId === open.legacyId && (
          <div className="mt-16 flex flex-col gap-8 border-t border-adm-line pt-16">
            <h3 className={READ.h3}>Champion of its slot</h3>
            <ChampionWhy c={championFor(open.flip, open.slot)!} />
          </div>
        )}
      </DetailDrawer>
    </ReadPage>
  )
}

/* ------------------------------------------------------------ Criteria */

const label = 'text-[13px] font-semibold uppercase tracking-[0.06em] text-adm-muted'
const control = 'h-36 w-full rounded-8 border border-adm-line bg-adm-surface px-10 text-[14px] text-adm-ink focus-visible:outline-2 focus-visible:outline-adm-accent'

function Field({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <span className={label}>{name}</span>
      {children}
    </div>
  )
}

function Segmented<T extends string | number>({ name, value, options, onChange }: { name: string; value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={name} className="flex flex-wrap gap-6">
      {options.map((o) => {
        const on = o.id === value
        return (
          <button
            key={String(o.id)}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.id)}
            className={`rounded-full border px-10 py-4 text-[14px] leading-[20px] ${on ? 'border-adm-accent bg-adm-accent text-white' : 'border-adm-line bg-adm-surface text-adm-ink-2 hover:bg-adm-hover'}`}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

function CriteriaPanel({ c, preset, presets, onPreset, set }: {
  c: Criteria
  preset: string
  presets: ReturnType<typeof personaPresets>
  onPreset: (id: string) => void
  set: <K extends keyof Criteria>(k: K, v: Criteria[K]) => void
}) {
  const toggleFlag = (f: SafetyFlag) => set('flags', c.flags.includes(f) ? c.flags.filter((x) => x !== f) : [...c.flags, f])
  const chosen = presets.find((p) => p.id === preset)
  return (
    <aside aria-label="User criteria" className={`${READ.card} flex min-w-0 flex-col gap-14 lg:sticky lg:top-16`}>
      <div className="flex flex-col gap-2">
        <span className={READ.eyebrow}>User criteria</span>
        <h2 className={READ.h2Compact}>Who comes to Aurelia</h2>
      </div>
      <Field name="Persona (set v5)">
        <select aria-label="Persona" className={control} value={preset} onChange={(e) => onPreset(e.target.value)}>
          {presets.map((p) => (
            <option key={p.id} value={p.id}>{`${p.name} · ${GOALS.find((g) => g.id === p.criteria.goal)!.label}`}</option>
          ))}
          <option value="custom">Custom</option>
        </select>
        <span className="text-[13px] leading-[1.45] text-adm-muted">{chosen ? chosen.summary : 'Custom criteria'}</span>
      </Field>
      <div className="grid grid-cols-2 gap-10">
        <Field name="Age band">
          <select aria-label="Age band" className={control} value={c.age} onChange={(e) => set('age', e.target.value as Criteria['age'])}>
            {AGE_BANDS.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </Field>
        <Field name="Life context">
          <select aria-label="Life context" className={control} value={c.context} onChange={(e) => set('context', e.target.value as Criteria['context'])}>
            {LIFE_CONTEXTS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
          </select>
        </Field>
      </div>
      <Field name="Main goal">
        <select aria-label="Main goal" className={control} value={c.goal} onChange={(e) => set('goal', e.target.value as Criteria['goal'])}>
          {GOALS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
        </select>
      </Field>
      <Field name="Severity">
        <Segmented name="Severity" value={c.severity} options={SEVERITIES.map((s) => ({ id: s, label: cap(s) }))} onChange={(v) => set('severity', v)} />
      </Field>
      <Field name="Time per day">
        <Segmented name="Time per day" value={c.minutes} options={MINUTES_OPTIONS.map((m) => ({ id: m as number, label: `${m} min` }))} onChange={(v) => set('minutes', v)} />
      </Field>
      <Field name="Preferred modality">
        <Segmented name="Preferred modality" value={c.modality} options={MODALITIES} onChange={(v) => set('modality', v)} />
      </Field>
      <Field name="Wearable">
        <Segmented name="Wearable" value={c.wearable ? 'yes' : 'no'} options={[{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'No' }]} onChange={(v) => set('wearable', v === 'yes')} />
      </Field>
      <Field name="Safety flags">
        <div className="flex flex-wrap gap-6">
          {SAFETY_RULES.map((s) => {
            const on = c.flags.includes(s.flag)
            return (
              <button key={s.flag} type="button" aria-pressed={on} onClick={() => toggleFlag(s.flag)} className={`rounded-full border px-10 py-4 text-[14px] leading-[20px] ${on ? 'border-adm-s4 bg-adm-s4/15 text-adm-ink' : 'border-adm-line bg-adm-surface text-adm-ink-2 hover:bg-adm-hover'}`}>
                {on ? '✓ ' : ''}{s.label}
              </button>
            )
          })}
        </div>
      </Field>
    </aside>
  )
}

/* ------------------------------------------------------------ Outputs */

function SlotIcon({ slot, size = 32 }: { slot: PickedAkp['slot']; size?: number }) {
  const I = SLOT_ICON[slot]
  return (
    <span aria-hidden="true" className="flex shrink-0 items-center justify-center rounded-full bg-adm-hover text-adm-ink" style={{ width: size, height: size }}>
      <I size={Math.round(size * 0.5)} />
    </span>
  )
}

function FlipsSection({ r }: { r: SimResult }) {
  return (
    <Section eyebrow="1 · StateFlips" title="What Aurelia works on, and why">
      <div className="grid gap-8 lg:grid-cols-2">
        {r.flips.map((f, i) => (
          <div key={f.id} className={`${READ.card} flex flex-col gap-6`}>
            <div className="flex flex-wrap items-center gap-6">
              <Chip tone={f.role === 'primary' ? 'accent' : 'info'}>{f.role === 'primary' ? 'First' : 'Second'}</Chip>
              {r.plans[i].draft ? <Chip dashed>Draft plan</Chip> : <Chip tone="good">Chapter template</Chip>}
            </div>
            <h3 className={READ.h3}>{f.title}</h3>
            <p className="text-[14px] leading-[1.5] text-adm-ink-2">{f.why}</p>
          </div>
        ))}
      </div>
    </Section>
  )
}

function AkpsSection({ r, onOpen }: { r: SimResult; onOpen: (a: PickedAkp) => void }) {
  return (
    <Section eyebrow="2 · AKPs" title="The building blocks Aurelia would use" summary="From the AKP 3.0 catalogue: AKPs that serve the StateFlip, core first, then the preferred modality and a fit to the time a day. Dormant AKPs are never offered; flagged ones are excluded.">
      {r.picks.map((p, i) => (
        <div key={p.flip} className="flex min-w-0 flex-col gap-8">
          {r.picks.length > 1 && <h3 className={READ.h3}>{r.flips[i].title}</h3>}
          <ScanList
            label={`AKPs for ${r.flips[i].title}`}
            items={p.picked.map((a) => ({
              id: `${a.slot}:${a.legacyId}`,
              lead: <SlotIcon slot={a.slot} />,
              title: a.name,
              line: a.reasons.slice(2).join(' · ') || a.reasons.join(' · '),
              chips: (
                <>
                  {RELEASES.champions && championFor(p.flip, a.slot)?.legacyId === a.legacyId && <Chip tone="warning">Champion</Chip>}
                  <Chip tone={a.tier === 'core' ? 'good' : 'neutral'}>{TIER_LABEL[a.tier]}</Chip>
                  <Chip>{SLOT_LABEL[a.slot]}</Chip>
                  <Chip>{a.minutes ? `${a.minutes} min` : 'Whole session'}</Chip>
                </>
              ),
            }))}
            onOpen={(id) => onOpen(p.picked.find((a) => `${a.slot}:${a.legacyId}` === id)!)}
          />
          {p.excluded.length > 0 && (
            <Disclosure label={`Excluded (${p.excluded.length})`}>
              <ul className="flex flex-col gap-6">
                {p.excluded.map((e) => (
                  <li key={e.legacyId} className="text-[14px] leading-[1.5] text-adm-ink-2">
                    <span className="font-semibold text-adm-ink">{e.name}</span> · {e.because}
                  </li>
                ))}
              </ul>
            </Disclosure>
          )}
        </div>
      ))}
    </Section>
  )
}

const PHASE_BAR: Record<string, string> = { mood: 'bg-adm-s2', habit: 'bg-adm-s4', skill: 'bg-adm-s3' }

/** Lead name → its practice champion, for the plan's badges (names are what the phase table shows). */
function practiceChampionByName(flip: string, chapters: SimResult['plans'][number]['chapters']): Map<string, Champion> {
  const out = new Map<string, Champion>()
  if (!RELEASES.champions) return out
  const c = championFor(flip, 'practice')
  if (!c) return out
  for (const ch of chapters) if (ch.lead.id === c.id) out.set(ch.lead.name, c)
  return out
}

function PlanSection({ r }: { r: SimResult }) {
  return (
    <Section eyebrow="3 · Chapter plan" title="The plan, day by day" summary={`Chapters from the person’s start to good (85), with the chapter time model: each sitting fits ${r.criteria.minutes} minutes a day, habit chapters are heard twice, skill chapters two or three times.`}>
      {r.plans.map((p) => {
        const total = p.days
        const champ = practiceChampionByName(p.flip, p.chapters)
        return (
          <div key={p.flip} className={`${READ.card} flex min-w-0 flex-col gap-12`}>
            <div className="flex flex-wrap items-center justify-between gap-8">
              <h3 className={READ.h3}>{p.title}</h3>
              <div className="flex flex-wrap gap-6">
                {p.draft ? <Chip dashed>Draft: no chapter plan for this StateFlip yet</Chip> : <Chip tone="good">Chapter template (sleep, stress, anxiety, low mood)</Chip>}
                <Chip>Days {p.firstDay}–{p.firstDay + p.days - 1}</Chip>
              </div>
            </div>
            <div className="flex h-12 w-full overflow-hidden rounded-full bg-adm-hover" aria-hidden="true">
              {p.phases.map((ph) => {
                const first = p.schedule.findIndex((d) => d.sittings.some((s) => s.layer === ph.phase))
                const next = p.phases[p.phases.indexOf(ph) + 1]
                const end = next ? p.schedule.findIndex((d) => d.sittings.some((s) => s.layer === next.phase)) : total
                return <span key={ph.phase} className={PHASE_BAR[ph.phase]} style={{ width: `${((end - first) / total) * 100}%` }} />
              })}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] text-left text-[14px]">
                <thead className="text-adm-muted">
                  <tr className="border-b border-adm-line">
                    <th className="py-6 pr-12 font-semibold">Phase</th>
                    <th className="py-6 pr-12 font-semibold">Chapters</th>
                    <th className="py-6 pr-12 font-semibold">Listening</th>
                    <th className="py-6 font-semibold">Led by{RELEASES.chapterRepetition && <span className="font-normal"> (↻ spaced revisits)</span>}</th>
                  </tr>
                </thead>
                <tbody>
                  {p.phases.map((ph) => (
                    <tr key={ph.phase} className="border-b border-adm-line last:border-0 align-top">
                      <td className="whitespace-nowrap py-8 pr-12"><span className={`mr-6 inline-block size-8 rounded-full ${PHASE_BAR[ph.phase]}`} />{PHASE_LABEL[ph.phase]}</td>
                      <td className="py-8 pr-12 tabular-nums">{ph.chapters}</td>
                      <td className="py-8 pr-12 tabular-nums">{ph.minutes} min</td>
                      <td className="py-8 text-adm-ink-2">
                        {RELEASES.chapterRepetition
                          ? ph.leads.map((name, i) => (
                              <span key={name}>
                                {i > 0 && ', '}
                                {name}
                                {champ.get(name) && <ChampionBadge c={champ.get(name)!} />}
                                {(p.repeats[name] ?? 0) > 0 && <span className="ml-4 whitespace-nowrap rounded-full bg-adm-hover px-6 text-[13px] tabular-nums text-adm-ink" title={`Revisited ${p.repeats[name]} times at growing gaps (chapter repetition)`}>↻{p.repeats[name]}</span>}
                              </span>
                            ))
                          : ph.leads.map((name, i) => <span key={name}>{i > 0 && ', '}{name}{champ.get(name) && <ChampionBadge c={champ.get(name)!} />}</span>)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Disclosure label="The first week">
              <ol className="flex flex-col gap-4">
                {p.schedule.slice(0, 7).map((d) => (
                  <li key={d.day} className="text-[14px] leading-[1.5] text-adm-ink-2">
                    <span className="font-semibold text-adm-ink">Day {p.firstDay + d.day - 1}</span> · {d.minutes} min ·{' '}
                    {d.sittings.map((s) => `chapter ${s.chapter}${s.listen > 1 ? ` (repeat ${s.listen})` : ''}: ${p.chapters[s.chapter - 1].lead.name}`).join('; ')}
                  </li>
                ))}
              </ol>
            </Disclosure>
          </div>
        )
      })}
    </Section>
  )
}

function JourneySection({ r }: { r: SimResult }) {
  return (
    <Section eyebrow="4 · Journey" title="What the person hears, sees and does">
      <div className="grid min-w-0 gap-16 lg:grid-cols-[minmax(0,1fr)_260px] lg:items-start">
        <ol className={`${READ.card} flex min-w-0 flex-col gap-10`}>
          {r.journey.map((j) => (
            <li key={j.when + j.what} className="flex flex-col gap-2 border-b border-adm-line pb-10 last:border-0 last:pb-0">
              <span className="text-[13px] font-semibold uppercase tracking-[0.06em] text-adm-muted">{j.when}</span>
              <span className="text-[14px] leading-[1.5] text-adm-ink-2">{j.what}</span>
            </li>
          ))}
        </ol>
        <PhonePreview r={r} />
      </div>
    </Section>
  )
}

/** The first session card in the v8 collectible style, drawn here (the v8 styles live under the app's design version). */
function PhonePreview({ r }: { r: SimResult }) {
  const p = r.plans[0]
  const ch = p.chapters[0]
  const media = r.picks[0].picked.filter((a) => a.slot !== 'practice')
  return (
    <figure className="mx-auto flex flex-col items-center gap-8">
      <div className="w-[240px] rounded-[36px] bg-[#1A0F02] p-8 shadow-[0_20px_40px_rgba(36,21,3,0.35)]">
        <div className="flex h-[440px] flex-col overflow-hidden rounded-[28px] bg-[linear-gradient(180deg,#3C2405,#241503)] px-14 pb-14 pt-10 text-[#FFFBEB]">
          <div className="flex items-center justify-between text-[13px] font-semibold tabular-nums">
            <span>9:41</span>
            <span className="h-6 w-48 rounded-full bg-black/60" />
            <span>100%</span>
          </div>
          <span className="mt-10 text-[13px] text-[#FFE682]/80">Your first session</span>
          <div className="mt-8 flex flex-1 flex-col overflow-hidden rounded-[24px] bg-[radial-gradient(90%_50%_at_50%_28%,rgba(242,183,5,0.16),transparent_70%),linear-gradient(180deg,#3C2405_0%,#241503_70%)] shadow-[inset_0_0_0_1px_rgba(255,210,66,0.45)]">
            <div className="flex h-32 items-center gap-6 bg-[linear-gradient(90deg,#FFE682_0%,#F2B705_55%,#FF881B_100%)] px-10 text-[#241503]">
              <AureliaLogo iconSize={14} markOnly />
              <span className="flex-1 truncate text-[13px] font-bold uppercase tracking-[0.08em]">Chapter 1</span>
              <span className="rounded-full bg-[#241503]/85 px-6 text-[13px] font-bold text-[#FFE682]">{PHASE_LABEL[ch.layer]}</span>
            </div>
            <div className="flex flex-1 flex-col px-12 pb-12 pt-12">
              <span className="mx-auto size-[88px] rounded-full bg-[radial-gradient(circle_at_30%_30%,#7D4E09,#241503)] shadow-[0_0_0_1px_rgba(255,210,66,0.85),0_0_0_6px_rgba(242,183,5,0.12),0_0_36px_rgba(242,183,5,0.35)]" />
              <span className="mt-auto text-[20px] font-extrabold leading-[24px] text-[#FFE682]">{ch.lead.name}</span>
              <span className="mt-4 text-[13px] leading-[18px] text-[#FFFBEB]/75">Toward {r.flips[0].good.toLowerCase()}</span>
              <span className="mt-8 h-px w-full bg-[linear-gradient(90deg,rgba(255,210,66,0.7),rgba(255,210,66,0))]" />
              <div className="mt-8 grid grid-cols-2 gap-8 text-[13px]">
                <span className="flex flex-col"><span className="font-bold uppercase tracking-[0.08em] text-[#FFD242]">Minutes</span><span className="text-[18px] font-extrabold">{ch.minutes}</span></span>
                <span className="flex min-w-0 flex-col"><span className="font-bold uppercase tracking-[0.08em] text-[#FFD242]">Voice</span><span className="truncate">{media.find((m) => m.slot === 'voice')?.name ?? '—'}</span></span>
              </div>
            </div>
          </div>
          <span className="mt-10 flex items-center justify-center gap-6 rounded-full bg-[linear-gradient(90deg,#FFE682,#FF881B)] py-10 text-[14px] font-bold text-[#241503]">
            <Play size={14} fill="currentColor" /> Play
          </span>
        </div>
      </div>
      <figcaption className="text-[13px] text-adm-muted">Preview in the v8 card style</figcaption>
    </figure>
  )
}

/* ------------------------------------------------------------ Media and script */

const LANE_LABEL: Record<LaneKind, string> = { voice: 'Voice', music: 'Music', ambience: 'Ambience', visual: 'Visual' }
const LANE_TONE: Record<LaneKind, string> = { voice: 'bg-adm-s3', music: 'bg-adm-s4', ambience: 'bg-adm-s2', visual: 'bg-adm-accent' }
const LEVEL_OPACITY = { 'fade-in': 'opacity-50', full: 'opacity-90', low: 'opacity-60', 'fade-out': 'opacity-50' } as const
const LINE_TONE = { say: 'text-adm-ink', pause: 'text-adm-muted', breath: 'text-adm-ink', music: 'text-adm-muted', ambience: 'text-adm-muted', visual: 'text-adm-muted', direction: 'text-adm-muted italic' } as const

function MediaSection({ r, m }: { r: SimResult; m: MediaSim }) {
  const first = m.chapters.slice(0, 3)
  const rest = m.chapters.slice(3)
  return (
    <Section
      eyebrow="5 · Media and sound script"
      title="What each session would sound and look like"
      summary={`For ${m.title}: the voice, music, ambience and image per chapter, a timeline, and a draft script. The script is built from AKP names and fixed templates: a draft template, not final AI-generated content.`}
    >
      <div className={`${READ.card} flex flex-col gap-8`}>
        <div className="flex flex-wrap items-center gap-6">
          <Chip dashed>Draft template script</Chip>
          {r.criteria.flags.length > 0 && <Chip tone="warning">Adjusted for {r.criteria.flags.length === 1 ? 'one safety flag' : `${r.criteria.flags.length} safety flags`}</Chip>}
        </div>
        {m.reference ? (
          <div className="flex flex-col gap-6">
            <span className="text-[14px] leading-[1.5] text-adm-ink-2">
              Reference sound: the bed that the catalogue session <strong className="text-adm-ink">“{m.reference.title}”</strong> plays over. It is bundled with the app and was not generated for this person.
            </span>
            <audio controls preload="none" src={m.reference.src} aria-label="Reference sound" className="h-36 w-full max-w-[420px]" />
          </div>
        ) : (
          <span className="text-[14px] leading-[1.5] text-adm-ink-2">No catalogue session matches. The audio is generated by the backend.</span>
        )}
        <span className="text-[13px] leading-[1.45] text-adm-muted">The backend generates the real voice and music. Nothing on this page calls a TTS or AI service.</span>
      </div>
      {first.map((ch) => <ChapterMediaCard key={ch.chapter} ch={ch} r={r} title={m.title} open />)}
      {rest.length > 0 && (
        <Disclosure label={`Chapters ${rest[0].chapter}–${rest.at(-1)!.chapter}`} hint={`${rest.length} more`}>
          {rest.map((ch) => (
            <Disclosure key={ch.chapter} label={`Chapter ${ch.chapter} · ${PHASE_LABEL[ch.layer]} · ${ch.minutes} min · ${ch.practice.name}`}>
              <ChapterMediaCard ch={ch} r={r} title={m.title} />
            </Disclosure>
          ))}
        </Disclosure>
      )}
    </Section>
  )
}

function ChapterMediaCard({ ch, r, title, open }: { ch: ChapterMedia; r: SimResult; title: string; open?: boolean }) {
  const [copied, setCopied] = useState(false)
  const text = () => scriptText(ch, r.criteria, title)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text())
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }
  const download = () => {
    const url = URL.createObjectURL(new Blob([text()], { type: 'text/plain' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `aurelia-script-${r.plans[0].flip}-ch${ch.chapter}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }
  const btn = 'inline-flex h-36 items-center gap-6 rounded-8 border border-adm-line bg-adm-surface px-12 text-[14px] font-medium text-adm-ink hover:bg-adm-hover'
  const champs = RELEASES.champions ? championIdsFor(r.plans[0].flip) : new Map<string, Champion>()
  const badge = (slot: Champion['slot'], akp: string) => {
    const c = [...champs.values()].find((x) => x.slot === slot && x.id === akp)
    return c ? <ChampionBadge c={c} /> : null
  }
  const rows: [string, ReactNode][] = [
    ['Practice', <>{ch.practice.name}{badge('practice', ch.practice.id)} · {ch.practice.phrase}</>],
    ['Voice', <>{`${ch.voice.name} · ${ch.voice.type} · ${ch.voice.pace} · warmth ${ch.voice.warmth.charAt(0).toLowerCase()}${ch.voice.warmth.slice(1)}`}{badge('voice', ch.voice.akp)}</>],
    ['Music', <>{`${ch.music.name} · ${ch.music.bpm[0]}–${ch.music.bpm[1]} BPM · ${ch.music.key} · ${ch.music.mood} · ${ch.music.instrumentation}`}{badge('music', ch.music.akp)}</>],
    ['Ambience', ch.ambience ? `${ch.ambience.name} · ${ch.ambience.detail} (from “${ch.ambience.sessionTitle}”)` : 'None'],
    ['Image', <>{ch.image.direction}{badge('image', ch.image.akp)}</>],
    ['Segments', ch.segments.map((s) => `${SEGMENT_LABEL[s.kind]} ${mmss(s.end - s.start)}`).join(' · ')],
  ]
  return (
    <div className={`${open ? READ.card : ''} flex min-w-0 flex-col gap-12`}>
      {open && (
        <div className="flex flex-wrap items-center justify-between gap-8">
          <h3 className={READ.h3}>Chapter {ch.chapter}</h3>
          <div className="flex flex-wrap gap-6">
            <Chip>{PHASE_LABEL[ch.layer]}</Chip>
            <Chip>{ch.minutes} min</Chip>
          </div>
        </div>
      )}
      <dl className="grid grid-cols-1 gap-x-12 gap-y-2 text-[14px] leading-[1.5] sm:grid-cols-[96px_minmax(0,1fr)] sm:gap-y-6">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="font-semibold text-adm-ink">{k}</dt>
            <dd className="mb-6 text-adm-ink-2 sm:mb-0">{v}</dd>
          </div>
        ))}
      </dl>
      <Timeline ch={ch} />
      <Disclosure label="Sound script (draft template)" hint={`${ch.script.length} lines`} defaultOpen={open && ch.chapter === 1}>
        <ol className="flex flex-col gap-8 font-mono text-[13px] leading-[1.55]">
          {ch.segments.map((s) => (
            <li key={s.kind} className="flex flex-col gap-2">
              <span className="font-sans text-[13px] font-semibold uppercase tracking-[0.06em] text-adm-muted">{mmss(s.start)}–{mmss(s.end)} {SEGMENT_LABEL[s.kind]}</span>
              <ul className="flex flex-col gap-2">
                {ch.script.filter((l) => l.segment === s.kind).map((l, i) => (
                  <li key={i} className="grid grid-cols-[48px_minmax(0,1fr)] gap-8">
                    <span className="tabular-nums text-adm-muted">{mmss(l.at)}</span>
                    <span className={LINE_TONE[l.kind]}>{l.text}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        {ch.removed.length > 0 && <p className="text-[13px] leading-[1.45] text-adm-muted">Left out for the safety flags: {ch.removed.map((x) => `“${x}”`).join(' ')}</p>}
        <div className="flex flex-wrap gap-8">
          <button type="button" onClick={copy} className={btn}><Copy size={16} aria-hidden="true" />{copied ? 'Copied' : 'Copy script'}</button>
          <button type="button" onClick={download} className={btn}><Download size={16} aria-hidden="true" />Download .txt</button>
        </div>
      </Disclosure>
    </div>
  )
}

function Timeline({ ch }: { ch: ChapterMedia }) {
  const total = ch.minutes * 60
  const ticks = Array.from({ length: ch.minutes + 1 }, (_, i) => i).filter((i) => ch.minutes <= 10 || i % 5 === 0)
  return (
    <figure className="flex min-w-0 flex-col gap-6" aria-label={`Timeline of chapter ${ch.chapter}`}>
      <div className="grid grid-cols-[72px_minmax(0,1fr)] gap-x-8 gap-y-4">
        <span />
        <div className="flex h-20 text-[13px] text-adm-muted" aria-hidden="true">
          {ch.segments.map((s) => (
            <span key={s.kind} className="truncate border-l border-adm-line pl-4" style={{ width: `${((s.end - s.start) / total) * 100}%` }} title={SEGMENT_LABEL[s.kind]}>
              {s.kind === 'core' ? 'Core' : SEGMENT_LABEL[s.kind]}
            </span>
          ))}
        </div>
        {ch.lanes.map((l) => (
          <div key={l.kind} className="contents">
            <span className="text-[13px] font-semibold leading-[24px] text-adm-ink-2">{LANE_LABEL[l.kind]}</span>
            <div className="relative h-24 rounded-4 bg-adm-hover">
              {l.blocks.length === 0 && <span className="absolute inset-0 flex items-center px-6 text-[13px] text-adm-muted">None</span>}
              {l.blocks.map((b) => (
                <span
                  key={b.start}
                  title={`${b.label} · ${mmss(b.start)}–${mmss(b.end)}`}
                  className={`absolute inset-y-2 rounded-4 ${LANE_TONE[l.kind]} ${LEVEL_OPACITY[b.level]} ${b.level === 'fade-in' ? '[mask-image:linear-gradient(90deg,transparent,#000)]' : b.level === 'fade-out' ? '[mask-image:linear-gradient(90deg,#000,transparent)]' : ''}`}
                  style={{ left: `${(b.start / total) * 100}%`, width: `${((b.end - b.start) / total) * 100}%` }}
                />
              ))}
            </div>
          </div>
        ))}
        <span />
        <div className="relative h-20 text-[13px] tabular-nums text-adm-muted" aria-hidden="true">
          {ticks.map((t, i) => (
            <span key={t} className={`absolute ${i === 0 ? '' : i === ticks.length - 1 ? '-translate-x-full' : '-translate-x-1/2'}`} style={{ left: `${(t / ch.minutes) * 100}%` }}>{t}′</span>
          ))}
        </div>
      </div>
      <figcaption className="text-[13px] text-adm-muted">Minutes across; faded ends are fades in and out. The voice sits lower in the core practice.</figcaption>
    </figure>
  )
}

function OutcomeSection({ r }: { r: SimResult }) {
  return (
    <Section eyebrow="6 · Expected outcome" title="Where the person could be" summary="A range, not a promise: the model’s pace, and a person running from 0.6× to 1.5× of it.">
      <div className="grid gap-8 lg:grid-cols-2">
        {r.outcomes.map((o, i) => (
          <div key={r.plans[i].flip} className={`${READ.card} flex flex-col gap-10`}>
            <div className="flex flex-wrap items-center justify-between gap-6">
              <h3 className={READ.h3}>{r.flips[i].title}</h3>
              <Chip tone="warning">Simulated</Chip>
            </div>
            <Range label="Check-in score after 4 weeks" lo={o.week4.slow} mid={o.week4.model} hi={o.week4.fast} start={o.start} />
            <p className="text-[14px] leading-[1.5] text-adm-ink-2">
              Good ({o.target}) in <strong className="text-adm-ink">{o.days.fast}–{o.days.slow} days</strong>, {o.days.model} at the model’s pace. Start {o.start}.
            </p>
            <p className="text-[13px] leading-[1.45] text-adm-muted">{o.basis}</p>
          </div>
        ))}
      </div>
    </Section>
  )
}

function Range({ label: l, lo, mid, hi, start }: { label: string; lo: number; mid: number; hi: number; start: number }) {
  return (
    <div className="flex flex-col gap-6">
      <span className="text-[14px] text-adm-ink-2">{l}: <strong className="tabular-nums text-adm-ink">{lo}–{hi}</strong> (model {mid})</span>
      <div className="relative h-12 w-full rounded-full bg-adm-hover" aria-hidden="true">
        <span className="absolute inset-y-0 w-2 bg-adm-muted" style={{ left: `${start}%` }} />
        <span className="absolute inset-y-0 rounded-full bg-adm-s3/60" style={{ left: `${lo}%`, width: `${Math.max(1, hi - lo)}%` }} />
        <span className="absolute -inset-y-2 w-4 rounded-full bg-adm-ink" style={{ left: `calc(${mid}% - 2px)` }} />
        <span className="absolute inset-y-0 w-px border-l border-dashed border-adm-ink" style={{ left: '85%' }} />
      </div>
      <div className="flex justify-between text-[13px] text-adm-muted tabular-nums"><span>0</span><span>good 85</span></div>
    </div>
  )
}

const TONE_ICON = { info: Info, warning: AlertTriangle, stop: Octagon } as const

function SafetySection({ r }: { r: SimResult }) {
  return (
    <Section eyebrow="7 · Safety" title="Safety notes and escalation">
      <ul className={`${READ.card} flex flex-col gap-10`}>
        {r.safety.map((n) => {
          const I = TONE_ICON[n.tone]
          return (
            <li key={n.text} className="flex gap-10 text-[14px] leading-[1.5] text-adm-ink-2">
              <I size={18} aria-hidden="true" className={`mt-2 shrink-0 ${n.tone === 'stop' ? 'text-adm-s2' : n.tone === 'warning' ? 'text-adm-s4' : 'text-adm-muted'}`} />
              <span>{n.text}</span>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}
