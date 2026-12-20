import { Play } from 'lucide-react'
import type { ReactNode } from 'react'
import { AskBarV13 } from './AskBarV13'
import type { CalmOverview } from './calmOverview'
import { NoticedV13 } from './NoticedV13'
import type { whatWasNoticed } from './noticed'
import { NumbersV13 } from './NumbersV13'

/**
 * The v13 Progress → Overview as one calm story (U269, J363): a greeting, one
 * soft curve with no numbers, then (U281) what Aurelia noticed,
 * your numbers, tonight's chapter, and a place to ask about it.
 */
export function CalmOverviewV13({
  calm,
  noticed,
  photo,
  sourceNote,
  onNext,
  onStory,
  onAsk,
}: {
  calm: CalmOverview
  noticed: ReturnType<typeof whatWasNoticed>
  /** Tonight's cover. */
  photo: string
  /** The tiny data-source note (and its one action, if any). */
  sourceNote?: ReactNode
  onNext: () => void
  onStory?: () => void
  onAsk: (text: string) => void
}) {
  const first = calm.demoState === 'first_time'
  const rough = calm.demoState === 'rough'
  const [chapter, minutes] = calm.next.title.split(' · ')

  return (
    <div data-v13-calm-overview={calm.demoState} className="flex flex-col gap-32">
      <section
        data-pg-section="progress.v13.story"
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
        <h2 data-pg="progress.v13.greeting" className="relative mt-10 text-balance text-[24px] font-medium leading-[31px] tracking-[-0.02em] text-[#231910]">
          {calm.greeting}
        </h2>
        <p data-pg="progress.v13.line" className="mt-8 text-[14px] leading-[21px] text-[#6B5A49]">{calm.line}</p>

        <CalmCurve curve={calm.curve} goal={calm.goal} rough={rough} />

        {!first && onStory && (
          <div className="mt-14 flex flex-wrap items-center gap-x-16 gap-y-6 text-[13px]">
            <button
              type="button"
              onClick={onStory}
              aria-label="Watch your journey"
              className="u-press inline-flex items-center gap-6 font-medium text-[#8A4B08]"
            >
              <Play size={10} fill="currentColor" aria-hidden="true" />
              Watch your month
            </button>
          </div>
        )}
        {/* U273: the note is always visible, quiet caption text, no disclosure. */}
        {!first && (
          <p data-v13-calm-about-text="" className="mt-10 text-[12px] leading-[18px] text-[#8A7C6D]">
            This picture comes from your check-ins and the words you use in chats. It’s a gentle guide, never a grade.
          </p>
        )}
      </section>

      {noticed && <NoticedV13 {...noticed} />}

      <NumbersV13 />

      <section data-pg-section="progress.v13.next" aria-label="Your next step">
        <button
          type="button"
          data-v13-calm-next=""
          onClick={onNext}
          className="u-press flex w-full items-center gap-14 rounded-[20px] bg-[#331B04] p-12 pr-16 text-left text-white"
        >
          <img src={photo} alt="" className="size-56 shrink-0 rounded-12 object-cover" />
          <span className="min-w-0 flex-1">
            <span className="text-style-label-regular block text-[#FFE0A8]">{first ? 'Your first step' : `Tonight${minutes ? `, ${minutes}` : ''}`}</span>
            <span className="text-style-body mt-2 block">{first ? calm.next.cta : chapter}</span>
          </span>
          <span aria-hidden="true" className="flex size-40 shrink-0 items-center justify-center rounded-full text-[#331B04]" style={{ background: 'linear-gradient(135deg, #FFB25E 0%, #FFE682 100%)' }}>
            <Play size={15} fill="currentColor" strokeWidth={0} />
          </span>
        </button>
      </section>

      {sourceNote}
      <AskBarV13 onAsk={onAsk} pgSection="progress.v13.ask" />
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
    <figure data-v13-calm-curve={empty ? 'empty' : rough ? 'dip' : 'up'} className="mt-18 lg:max-w-[560px]">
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
