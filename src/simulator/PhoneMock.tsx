import { Building2, Check, ChevronLeft, Pause, Repeat, Sparkles } from 'lucide-react'
import mood1 from '../assets/moods/mood-1.svg'
import mood2 from '../assets/moods/mood-2.svg'
import mood3 from '../assets/moods/mood-3.svg'
import mood4 from '../assets/moods/mood-4.svg'
import mood5 from '../assets/moods/mood-5.svg'
import type { Screen } from './cases'

const MOODS = [mood1, mood2, mood3, mood4, mood5]
const LAYER_NAME = { mood: 'Mood', habit: 'Habit', skill: 'Skill' } as const
const LAYER_TINT = { mood: 'bg-gold-200', habit: 'bg-gold-400', skill: 'bg-gold-600' } as const

/** A representative app screen in the app's own tokens. Not a screenshot. */
export function PhoneMock({ screen, large = false }: { screen: Screen; large?: boolean }) {
  return (
    <div className={`mx-auto shrink-0 rounded-32 bg-espresso-950 p-8 shadow-xl ${large ? 'w-[320px]' : 'w-[280px]'}`} aria-hidden>
      <div className={`relative flex flex-col overflow-hidden rounded-24 bg-surface-default ${large ? 'h-[600px]' : 'h-[560px]'}`}>
        <div className="flex h-28 shrink-0 items-center justify-between px-20 text-11 font-semibold text-text-primary">
          <span>9:41</span>
          <span className="h-6 w-56 rounded-full bg-espresso-950" />
          <span className="tabular-nums">100%</span>
        </div>
        <div className="flex min-h-0 flex-1 flex-col px-20 pb-20 pt-8">
          <Body screen={screen} />
        </div>
      </div>
    </div>
  )
}

function Header({ title, back = true }: { title: string; back?: boolean }) {
  return (
    <div className="mb-16 flex items-center gap-8">
      {back && <ChevronLeft size={18} className="text-text-primary" />}
      <span className="text-style-label text-text-primary">{title}</span>
    </div>
  )
}

function Button({ children }: { children: string }) {
  return <span className="mt-auto block rounded-full bg-brand-default py-12 text-center text-style-label text-text-on-brand">{children}</span>
}

function Spark({ points, start }: { points: number[]; start: number }) {
  const w = 220
  const h = 110
  const x = (i: number) => (points.length < 2 ? 0 : (i / (points.length - 1)) * w)
  const y = (v: number) => h - (v / 100) * h
  const d = points.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full overflow-visible">
      <line x1={0} x2={w} y1={y(85)} y2={y(85)} stroke="var(--color-brand-emphasis)" strokeDasharray="4 4" strokeWidth={1} />
      <text x={w} y={y(85) - 4} textAnchor="end" style={{ fontSize: 9 }} className="fill-text-brand">good · 85</text>
      <line x1={0} x2={w} y1={y(start)} y2={y(start)} stroke="var(--color-border-subtle)" strokeWidth={1} />
      <path d={d} fill="none" stroke="var(--color-text-primary)" strokeWidth={2} strokeLinejoin="round" />
      {points.length > 0 && <circle cx={x(points.length - 1)} cy={y(points[points.length - 1])} r={4} fill="var(--color-brand-default)" stroke="var(--color-text-primary)" strokeWidth={1.5} />}
    </svg>
  )
}

function Body({ screen }: { screen: Screen }) {
  switch (screen.kind) {
    case 'invite':
      return (
        <>
          <div className="mt-24 flex size-56 items-center justify-center rounded-16 bg-gold-50 text-text-brand"><Building2 size={26} /></div>
          <p className="mt-16 text-style-caption text-text-secondary">{screen.org}</p>
          <p className="mt-4 text-style-title text-text-primary">{screen.title}</p>
          <p className="mt-12 text-style-body-small text-text-secondary">{screen.body}</p>
          <Button>{screen.cta}</Button>
        </>
      )
    case 'question':
      return (
        <>
          <div className="mb-20 flex items-center gap-8">
            <span className="h-4 flex-1 overflow-hidden rounded-full bg-espresso-100"><span className="block h-full w-1/4 rounded-full bg-brand-default" /></span>
            <span className="text-style-caption text-text-secondary">{screen.progress}</span>
          </div>
          <p className="text-style-title text-text-primary">{screen.question}</p>
          <div className="mt-20 flex flex-col gap-8">
            {screen.options.map((o, i) => (
              <span key={o} className={`flex items-center justify-between rounded-12 border px-16 py-12 text-style-body-small ${i === screen.chosen ? 'border-brand-emphasis bg-gold-50 font-bold text-text-primary' : 'border-border-subtle text-text-primary'}`}>
                {o}
                {i === screen.chosen && <Check size={16} className="text-text-brand" />}
              </span>
            ))}
          </div>
          <Button>Continue</Button>
        </>
      )
    case 'path': {
      const sum = screen.layers.reduce((s, l) => s + l.chapters, 0)
      return (
        <>
          <Header title="Your path" back={false} />
          <p className="text-style-caption text-text-secondary">From → to</p>
          <p className="mt-4 text-style-title text-text-primary">{screen.title}</p>
          <div className="mt-20 rounded-16 bg-gold-50 p-16">
            <p className="text-style-headline text-text-primary tabular-nums">{screen.chapters} chapters</p>
            <p className="text-style-body-small text-text-secondary">about {screen.days} days, 15 minutes a day</p>
          </div>
          <div className="mt-20 flex h-12 overflow-hidden rounded-full">
            {screen.layers.map((l) => <span key={l.layer} className={LAYER_TINT[l.layer]} style={{ width: `${(l.chapters / sum) * 100}%` }} />)}
          </div>
          <div className="mt-8 flex flex-col gap-4">
            {screen.layers.map((l) => (
              <span key={l.layer} className="flex items-center gap-8 text-style-caption text-text-secondary">
                <span className={`size-8 rounded-full ${LAYER_TINT[l.layer]}`} /> {LAYER_NAME[l.layer]} · {l.chapters} chapters
              </span>
            ))}
          </div>
          <Button>Start chapter 1</Button>
        </>
      )
    }
    case 'building':
      return (
        <>
          <Header title={`Making chapter ${screen.chapter}`} back={false} />
          <div className="flex size-64 items-center justify-center self-center rounded-full bg-gold-50 text-text-brand"><Sparkles size={28} /></div>
          <p className="mt-12 text-center text-style-body-small text-text-secondary">Made for you, from your answers</p>
          <div className="mt-20 flex flex-col gap-8">
            {screen.items.map((it) => (
              <span key={it.label} className="flex items-center gap-12 rounded-12 border border-border-subtle px-12 py-8">
                <span className="flex size-20 shrink-0 items-center justify-center rounded-full bg-brand-default text-text-on-brand"><Check size={12} strokeWidth={3} /></span>
                <span className="min-w-0">
                  <span className="block text-style-caption text-text-secondary">{it.label}</span>
                  <span className="block truncate text-style-body-small font-bold text-text-primary">{it.value}</span>
                </span>
              </span>
            ))}
          </div>
        </>
      )
    case 'player':
      return (
        <>
          <Header title={`Chapter ${screen.chapter}`} />
          <div className="aspect-square w-full rounded-24 bg-gradient-to-br from-espresso-900 via-espresso-700 to-gold-600" />
          <p className="mt-16 text-style-caption text-text-secondary">Chapter {screen.chapter} · {screen.minutes} min</p>
          <p className="text-style-title text-text-primary">{screen.title}</p>
          <p className="mt-8 line-clamp-3 text-style-body-small italic text-text-secondary">“{screen.line}”</p>
          <div className="mt-auto">
            <span className="block h-4 overflow-hidden rounded-full bg-espresso-100"><span className="block h-full rounded-full bg-text-primary" style={{ width: `${screen.elapsed * 100}%` }} /></span>
            <div className="mt-12 flex justify-center">
              <span className="flex size-56 items-center justify-center rounded-full bg-brand-default text-text-on-brand"><Pause size={22} fill="currentColor" /></span>
            </div>
          </div>
        </>
      )
    case 'checkin':
      return (
        <>
          <Header title="Check-in" back={false} />
          <p className="text-style-title text-text-primary">{screen.question}</p>
          <div className="mt-24 flex justify-between">
            {MOODS.map((src, i) => (
              <span key={src} className={`flex size-40 items-center justify-center rounded-full ${i + 1 === screen.face ? 'bg-brand-default ring-2 ring-brand-emphasis' : 'bg-espresso-50'}`}>
                <img src={src} alt="" className="size-28" />
              </span>
            ))}
          </div>
          <div className="mt-24 rounded-16 bg-gold-50 p-16 text-center">
            <p className="text-style-caption text-text-secondary">Thank you. Your next chapter is ready.</p>
            <p className="mt-4 text-style-title text-text-primary tabular-nums">{screen.result}</p>
          </div>
          <Button>Play next chapter</Button>
        </>
      )
    case 'progress':
      return (
        <>
          <Header title="Progress" back={false} />
          <p className="text-style-caption text-text-secondary">{screen.title}</p>
          <p className="mt-4 text-style-display text-text-primary tabular-nums">{screen.score}<span className="text-style-body text-text-secondary"> / 100</span></p>
          <div className="mt-20"><Spark points={screen.points} start={screen.start} /></div>
          <p className="mt-16 rounded-12 bg-gold-50 px-12 py-8 text-style-body-small font-bold text-text-primary">{screen.note}</p>
        </>
      )
    case 'plan':
      return (
        <>
          <Header title={screen.title} back={false} />
          <div className="flex flex-col gap-8">
            {screen.rows.map((r, i) => (
              <span key={i} className={`flex items-center gap-12 rounded-12 border px-12 py-12 ${r.tag === 'repeat' ? 'border-brand-emphasis bg-gold-50' : 'border-border-subtle'}`}>
                <span className={`flex size-24 shrink-0 items-center justify-center rounded-full ${r.tag === 'done' ? 'bg-espresso-100 text-text-secondary' : 'bg-brand-default text-text-on-brand'}`}>
                  {r.tag === 'repeat' ? <Repeat size={12} /> : r.tag === 'done' ? <Check size={12} /> : <span className="text-10 font-bold">{i + 1}</span>}
                </span>
                <span className="min-w-0">
                  <span className={`block text-style-body-small font-bold ${r.tag === 'done' ? 'text-text-secondary line-through' : 'text-text-primary'}`}>{r.label}</span>
                  <span className="block text-style-caption text-text-secondary">{r.detail}</span>
                </span>
              </span>
            ))}
          </div>
          <p className="mt-auto text-style-caption text-text-secondary">{screen.note}</p>
        </>
      )
    case 'report':
      return (
        <>
          <Header title={screen.title} back={false} />
          <div className="flex flex-col divide-y divide-border-subtle rounded-16 border border-border-subtle">
            {screen.rows.map((r) => (
              <span key={r.label} className="flex items-center justify-between px-16 py-12 text-style-body-small">
                <span className="text-text-secondary">{r.label}</span>
                <span className="font-bold text-text-primary">{r.value}</span>
              </span>
            ))}
          </div>
          <p className="mt-16 text-style-caption text-text-secondary">{screen.note}</p>
        </>
      )
  }
}
