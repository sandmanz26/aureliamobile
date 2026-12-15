import { ArrowRight, Play } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import type { CalmOverview } from './calmOverview'

/**
 * The v13 Progress → Overview as one calm story (U269, J363): a greeting, one
 * soft curve with no numbers, one or two facts, one next step. One hero
 * surface and plain sections, not a stack of bordered widgets.
 */
export function CalmOverviewV13({
  calm,
  sourceNote,
  onNext,
  onStory,
  voice,
}: {
  calm: CalmOverview
  /** U273: Aurelia's own voice (What I noticed / What I'll adjust next), in place of "Lately". */
  voice?: ReactNode
  /** The tiny data-source note (and its one action, if any). */
  sourceNote?: ReactNode
  onNext: () => void
  onStory?: () => void
}) {
  const [aboutOpen, setAboutOpen] = useState(false)
  const first = calm.demoState === 'first_time'
  const rough = calm.demoState === 'rough'

  return (
    <div data-v13-calm-overview={calm.demoState} className="flex flex-col gap-24">
      <section
        aria-label="How you’ve been feeling"
        data-v13-first-time-hero={first ? '' : undefined}
        className="relative overflow-hidden rounded-[28px] bg-white p-22 text-[#231910] shadow-[0_18px_40px_-28px_rgba(44,27,10,0.35)]"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-48 -top-48 size-[200px] rounded-full opacity-60 blur-2xl"
          style={{
            background: rough
              ? 'radial-gradient(circle, #F7C9A6 0%, rgba(247,201,166,0) 70%)'
              : 'radial-gradient(circle, #FFE682 0%, #FFB25E 45%, rgba(255,230,130,0) 72%)',
          }}
        />
        <div className="relative flex items-center justify-between gap-8">
          <p className="text-[12px] font-medium text-[#8A7560]">{first ? 'Your progress' : 'The last 4 weeks'}</p>
          {calm.example && (
            <span className="rounded-full bg-[#F6EFE4] px-8 py-2 text-[11px] font-medium text-[#7A6B5C]">Example</span>
          )}
        </div>
        <h2 className="relative mt-10 text-[24px] font-medium leading-[31px] tracking-[-0.02em] text-[#231910]">
          {calm.greeting}
        </h2>
        <p className="mt-8 text-[14px] leading-[21px] text-[#6B5A49]">{calm.line}</p>

        <CalmCurve curve={calm.curve} goal={calm.goal} rough={rough} />

        {!first && (
          <div className="mt-14 flex flex-wrap items-center gap-x-16 gap-y-6 text-[13px]">
            {onStory && (
              <button
                type="button"
                onClick={onStory}
                aria-label="Watch your journey"
                className="u-press inline-flex items-center gap-6 font-medium text-[#8A4B08]"
              >
                <Play size={10} fill="currentColor" aria-hidden="true" />
                Watch your month
              </button>
            )}
            <button
              type="button"
              aria-expanded={aboutOpen}
              data-v13-calm-about=""
              onClick={() => setAboutOpen((o) => !o)}
              className="u-press font-medium text-[#7A6B5C] underline decoration-[#D9CEBE] underline-offset-4"
            >
              About this
            </button>
          </div>
        )}
        {aboutOpen && (
          <p data-v13-calm-about-text="" className="mt-8 text-[13px] leading-[19px] text-[#6B5A49]">
            This picture comes from your check-ins and the words you use in chats. It’s a gentle guide, never a grade.
          </p>
        )}
      </section>

      {voice ?? (
      <section aria-label="Lately" className="px-4">
        <h3 className="text-[13px] font-medium text-[#8A7560]">{first ? 'Good to know' : 'Lately'}</h3>
        <ul className="mt-10 flex flex-col gap-10">
          {calm.facts.map((fact) => (
            <li key={fact} className="flex items-start gap-10 text-[15px] leading-[22px] text-[#231910]">
              <span aria-hidden="true" className="mt-8 size-6 shrink-0 rounded-full bg-[#E9A23B]" />
              <span>{fact}</span>
            </li>
          ))}
        </ul>
        {calm.gentleNote && (
          <p data-v13-strain-signal="" className="mt-12 text-[14px] leading-[21px] text-[#8A4A28]">
            {calm.gentleNote}
          </p>
        )}
      </section>
      )}

      <section aria-label="Your next step" className="px-4">
        <h3 className="text-[13px] font-medium text-[#8A7560]">{calm.next.eyebrow}</h3>
        <p className="mt-6 text-[16px] font-medium leading-[23px] text-[#231910]">{calm.next.title}</p>
        <button
          type="button"
          data-v13-calm-next=""
          onClick={onNext}
          className="u-press mt-14 inline-flex h-48 w-full items-center justify-center gap-8 rounded-full text-[15px] font-semibold text-[#1A1105] shadow-[0_10px_24px_-14px_rgba(154,91,12,0.7)]"
          style={{ background: 'linear-gradient(135deg, #FF9E2C 0%, #FFE682 100%)' }}
        >
          {calm.next.cta}
          <ArrowRight size={15} aria-hidden="true" />
        </button>
      </section>

      {sourceNote}
    </div>
  )
}

/** A soft, number-free curve: four weeks ago → now, with the goal as a faint marker. */
function CalmCurve({ curve, goal, rough }: { curve: number[]; goal: number | null; rough: boolean }) {
  const W = 320
  const H = 110
  const pad = 10
  const empty = curve.length < 2
  const values = empty ? [50, 52, 51, 54, 56] : curve
  const all = goal === null ? values : [...values, goal]
  const lo = Math.min(...all) - 6
  const hi = Math.max(...all) + 6
  const goalX = W - pad
  const lastX = goal === null ? W - pad : W * 0.78
  const x = (i: number) => pad + (i * (lastX - pad)) / (values.length - 1)
  const y = (v: number) => H - pad - ((v - lo) / (hi - lo)) * (H - pad * 2)
  const pts = values.map((v, i) => [x(i), y(v)] as const)
  let d = `M ${pts[0][0]} ${pts[0][1]}`
  for (let i = 1; i < pts.length; i++) {
    const [px, py] = pts[i - 1]
    const [cx, cy] = pts[i]
    const mx = (px + cx) / 2
    d += ` C ${mx} ${py}, ${mx} ${cy}, ${cx} ${cy}`
  }
  const area = `${d} L ${pts[pts.length - 1][0]} ${H} L ${pts[0][0]} ${H} Z`
  const [nx, ny] = pts[pts.length - 1]
  const stroke = rough ? '#D98A5F' : '#E9A23B'
  const gradientId = `calm-fill-${rough ? 'r' : 'u'}`

  return (
    <figure data-v13-calm-curve={empty ? 'empty' : rough ? 'dip' : 'up'} className="mt-18">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={empty ? 'Your curve begins after your first chat' : 'How you’ve felt over the last 4 weeks'}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={stroke} stopOpacity={empty ? 0.08 : 0.22} />
            <stop offset="100%" stopColor={stroke} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill={`url(#${gradientId})`} />
        <path
          d={d}
          fill="none"
          stroke={stroke}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray={empty ? '2 8' : undefined}
          opacity={empty ? 0.5 : 1}
        />
        {!empty && goal !== null && (
          <>
            <line x1={nx} y1={ny} x2={goalX} y2={y(goal)} stroke={stroke} strokeWidth={2} strokeDasharray="2 6" strokeLinecap="round" opacity={0.55} />
            <circle cx={goalX - 4} cy={y(goal)} r={9} fill="#FFE682" opacity={0.45} />
            <circle cx={goalX - 4} cy={y(goal)} r={4} fill="#FFF8E6" stroke={stroke} strokeWidth={1.5} />
          </>
        )}
        {!empty && <circle cx={nx} cy={ny} r={5.5} fill={stroke} stroke="#fff" strokeWidth={2.5} />}
      </svg>
      <figcaption className="relative mt-6 h-18 text-[12px] leading-[18px] text-[#8A7C6D]">
        {empty ? (
          <span>Your curve begins after your first chat</span>
        ) : (
          <>
            <span className="absolute left-0">4 weeks ago</span>
            {goal !== null ? (
              <span className="absolute -translate-x-1/2 font-medium text-[#5C4D3D]" style={{ left: `${(nx / W) * 100}%` }}>
                Now
              </span>
            ) : (
              <span className="absolute right-0 font-medium text-[#5C4D3D]">Now</span>
            )}
          </>
        )}
      </figcaption>
      {!empty && goal !== null && (
        <p className="mt-4 text-right text-[12px] text-[#8A7C6D]">
          <span aria-hidden="true" className="mr-6 inline-block size-7 rounded-full bg-[#FFE682] align-middle ring-1 ring-[#E9A23B]" />
          Where you’re heading
        </p>
      )}
    </figure>
  )
}
