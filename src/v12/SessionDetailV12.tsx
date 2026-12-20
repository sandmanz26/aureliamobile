import { ArrowLeft, ChevronRight, Play, Share2, Shuffle } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import orb432hz from '../assets/orb-432hz.png'
import orbIncreaseYellow from '../assets/orb-increase-yellow.png'
import orbLessMovement from '../assets/orb-less-movement.png'
import { briefFor, useRecreateTarget, type RecreateBrief } from '../chat/recreate'
import { CoverImage } from '../components/ui/CoverImage'
import { PhotoCircle } from '../components/ui/PhotoCircle'
import { SessionDetails } from '../components/ui/SessionDetails'
import { useFeatureFlags } from '../demo/FeatureFlags'
import { profilePath } from '../lib/people'
import { APPLIED_STYLES, type AppliedStyle } from '../lib/sessionStyles'
import type { SessionRecord } from '../lib/sessions'
import { useScrollTop } from './useScrollTop'
import './v12.css'

const SafetyNotesV10 = lazy(() => import('../v10/SafetyNotesV10'))
const ORBS = { yellow: orbIncreaseYellow, movement: orbLessMovement, hz432: orb432hz } as const

/**
 * Session detail, design v12 round seven: cinematic full-bleed cover with
 * circular frosted-glass navigation, calm editorial copy, hairline stats,
 * tactile variation cards, and a frosted bottom Recreate bar.
 */
export default function SessionDetailV12({ session }: { session: SessionRecord }) {
  useScrollTop()
  const navigate = useNavigate()
  const { isEnabled } = useFeatureFlags()
  const recreate = useRecreateTarget(session)
  const [open, setOpen] = useState(false)

  function recreateWithStyle(style: AppliedStyle) {
    if (isEnabled('recreate.screen')) {
      navigate(`/recreate/${session.slug}`)
      return
    }
    const brief: RecreateBrief = { ...briefFor(session), changes: [style.name] }
    navigate('/chat', { state: { recreate: brief } })
  }

  return (
    <div data-above-tabbar-page className="v12x relative -mt-[30px] pb-[170px] lg:mt-0">
      {/* Full-bleed photographic hero */}
      <div data-v12-hero className="hero relative h-[min(430px,54dvh)]! w-full lg:mx-auto lg:mt-20 lg:h-[360px]! lg:max-w-[820px] lg:rounded-[30px]">
        <CoverImage photo={session.photo} gradient={session.gradient} width={900} height={720} scrim={false} />
        <button
          type="button"
          aria-label="Back"
          onClick={() => navigate(-1)}
          className="glass-btn press absolute left-20 top-[44px] z-20 size-42 lg:top-20"
        >
          <ArrowLeft size={19} />
        </button>
        <button
          type="button"
          aria-label="Share"
          className="glass-btn press absolute right-20 top-[44px] z-20 size-42 lg:top-20"
        >
          <Share2 size={18} />
        </button>
        <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-14 p-20 text-white lg:p-28">
          <div className="min-w-0">
            <Link to={profilePath(session.author)} className="press inline-flex items-center gap-8 text-white/85">
              <PhotoCircle photo={session.authorPhoto} size={22} gradient={session.gradient} />
              <span className="t-foot">{session.author}</span>
              <ChevronRight size={13} aria-hidden="true" />
            </Link>
            <h1 className="mt-6 text-[28px] font-medium leading-[32px] tracking-[-0.026em]">{session.title}</h1>
          </div>
          <Link
            to={`/play/${session.slug}`}
            aria-label={`Play ${session.title}`}
            className="begin begin-light press shrink-0"
          >
            <Play size={13} fill="currentColor" aria-hidden="true" /> Play
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-[440px] px-20 pt-24 lg:max-w-[820px] lg:px-24">
        <p className={`t-body ink2 ${open ? '' : 'line-clamp-3'}`}>{session.summary}</p>
        <button type="button" onClick={() => setOpen((v) => !v)} className="t-foot gold press mt-6">
          {open ? 'Show less' : 'Read more'}
        </button>

        {/* Quiet tag words, separated by middle dots instead of chip clutter */}
        <p className="t-foot ink3 mt-16">{session.tags.join('  ·  ')}</p>

        <div className="mt-20 grid grid-cols-2 gap-12">
          <div className="card px-18 py-16">
            <p className="t-foot ink2">Played</p>
            <p className="t-num mt-4">{session.plays}</p>
          </div>
          <div className="card px-18 py-16">
            <p className="t-foot ink2">Recreated</p>
            <p className="t-num mt-4">{session.recreated}</p>
          </div>
        </div>

        <Suspense fallback={null}>
          <SafetyNotesV10 text={`${session.title} ${session.description} ${session.tags.join(' ')}`} />
        </Suspense>

        <section className="mt-32">
          <h2 className="t-title">Make it yours</h2>
          <div className="-mx-20 mt-14 flex gap-12 overflow-x-auto px-20 pb-4 [scrollbar-width:none] lg:mx-0 lg:px-0">
            {APPLIED_STYLES.map((style) => (
              <button
                key={style.id}
                type="button"
                onClick={() => recreateWithStyle(style)}
                className="card press flex w-[178px] shrink-0 flex-col p-16 text-left"
              >
                <img src={ORBS[style.orb]} alt="" className="size-56 shrink-0 rounded-full object-cover" />
                <span className="t-body mt-12 font-medium">{style.name}</span>
                <span className="t-foot ink2 mt-4 line-clamp-2">{style.reason}</span>
                <span className="t-foot gold mt-12 inline-flex items-center gap-6">
                  <Shuffle size={12} aria-hidden="true" /> Recreate
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="mt-32">
          <h2 className="t-title mb-12">Details</h2>
          <SessionDetails session={session} />
        </section>
      </div>

      {createPortal(
        <div
          data-above-tabbar
          className="v12x fixed inset-x-0 bottom-0 z-30 min-h-0! bg-transparent! px-20 pb-16 pt-10 lg:left-(--app-sidebar) lg:px-24"
          style={{ minHeight: 0 }}
        >
          <div className="mx-auto max-w-[440px] lg:max-w-[820px]">
            <Link to={recreate.to} state={recreate.state} className="begin press h-52! w-full justify-center">
              <Shuffle size={16} aria-hidden="true" /> Recreate this session
            </Link>
          </div>
        </div>,
        document.body,
      )}
    </div>
  )
}
