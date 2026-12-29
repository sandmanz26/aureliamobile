import { ArrowLeft, ChevronRight, Play, Share2, Shuffle } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { useV10 } from '../v10/useV10'
import { useV12 } from '../v12/useV12'
import { useV24 } from '../v24/useV24'
import { useV13 } from '../v13/useV13'
import { SessionCountsV13, SessionDateTagV13 } from '../v13/SessionFactsV13'

// v10 (U261): contraindication notes when the person's health notes apply.
const SafetyNotesV10 = lazy(() => import('../v10/SafetyNotesV10'))
// v12 round seven: cinematic editorial session detail (lazy, staging only).
const SessionDetailV12 = lazy(() => import('../v12/SessionDetailV12'))
import { createPortal } from 'react-dom'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { PageMeta } from '../components/PageMeta'
import orb432hz from '../assets/orb-432hz.png'
import orbIncreaseYellow from '../assets/orb-increase-yellow.png'
import orbLessMovement from '../assets/orb-less-movement.png'
import { CoverImage } from '../components/ui/CoverImage'
import { SessionDetails } from '../components/ui/SessionDetails'
import { PhotoCircle } from '../components/ui/PhotoCircle'
import { TagRow } from '../components/ui/TagRow'
import type { RecreateBrief } from '../chat/recreate'
import { briefFor, useRecreateTarget } from '../chat/recreate'
import { useFeatureFlags } from '../demo/FeatureFlags'
import type { AppliedStyle } from '../lib/sessionStyles'
import { APPLIED_STYLES } from '../lib/sessionStyles'
import type { SessionRecord } from '../lib/sessions'
import { profilePath } from '../lib/people'
import { findSession } from '../lib/sessions'

const ORBS = { yellow: orbIncreaseYellow, movement: orbLessMovement, hz432: orb432hz } as const

/** The summary, collapsed to three lines until asked to say the rest. */
function Description({ text }: { text: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="mt-12">
      <p className={`text-style-body-small-light text-text-secondary ${open ? '' : 'line-clamp-3'}`}>{text}</p>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="text-style-body-small u-tap mt-4 text-brand-emphasis"
      >
        {open ? 'Read Less' : 'Read More'}
      </button>
    </div>
  )
}

/** One preset enhancement, offered as its own fork — Recreate hands the
 *  cockpit the same brief a blank Recreate would, plus this one change
 *  already stated, so the thread opens having said what should be different. */
function StylePresetCard({ style, session }: { style: AppliedStyle; session: SessionRecord }) {
  const navigate = useNavigate()
  const { isEnabled } = useFeatureFlags()

  function recreateWithStyle() {
    if (isEnabled('recreate.screen')) {
      navigate(`/recreate/${session.slug}`)
      return
    }
    const brief: RecreateBrief = { ...briefFor(session), changes: [style.name] }
    navigate('/chat', { state: { recreate: brief } })
  }

  return (
    <div className="flex w-[173px] shrink-0 flex-col rounded-16 border border-[#F2A54B] bg-surface-default p-12">
      <img src={ORBS[style.orb]} alt="" className="size-[73px] shrink-0 rounded-full object-cover" />
      <h3 className="text-style-body-small mt-10 text-text-primary">{style.name}</h3>
      <p className="text-style-caption-light mt-2 line-clamp-2 text-text-secondary">{style.reason}</p>
      <button
        type="button"
        onClick={recreateWithStyle}
        className="text-style-label u-press mt-10 flex h-32 w-fit items-center gap-4 rounded-12 border border-border-subtle pl-12 pr-14 text-[#331B04]"
      >
        <Shuffle size={12} />
        Recreate
      </button>
    </div>
  )
}

export function SessionDetailPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const session = findSession(slug)
  // Before the early return: a hook cannot sit behind one.
  const recreate = useRecreateTarget(session)
  const v10 = useV10()
  const v12 = useV12()
  const v13 = useV13()
  const v24 = useV24()

  // An unknown slug is a bad link, not an error state worth a screen.
  if (!session) return <Navigate to="/home" replace />

  if (v12) {
    return (
      <>
        <PageMeta title={session.title} description={session.description} />
        <Suspense fallback={<div className="min-h-dvh" />}>
          <SessionDetailV12 session={session} />
        </Suspense>
      </>
    )
  }

  return (
    <div
      data-desk="session"
      data-above-tabbar-page={v13 ? undefined : ''}
      className={`min-h-screen bg-background-default ${v13 ? 'pb-[104px]' : 'pb-96'}`}
    >
      <PageMeta title={session.title} description={session.description} />
      {/* Cover: the artwork alone. Back, Share and Play float on it rather
          than a separate header bar — there is nowhere else on this screen
          they need to be, and a header would cost 54px of a screen that is
          otherwise exactly one viewport. Full-bleed at the mobile width the
          frame was drawn at; the same aspect ratio stretched across a
          960px desktop content column would make the cover taller than the
          rest of the page, so it caps to a fixed height and the content
          column's own width there instead. */}
      {/* A flat strip in the cover's own gradient used to sit here to close
          the seam under the status band, but it rendered that gradient
          over its own 30px box independently of the cover below — two
          copies of the same gradient, each stretched to a different
          height, meeting at a visible seam instead of one continuous
          color. `CoverImage` fills whatever box it's given (`object-cover`
          on the `<img>`, the gradient and scrim both `inset-0`), so instead
          the box itself grows 30px taller and bleeds upward: the real
          photo extends under the status band, the same way Sign In's hero
          image does, rather than a separate patch trying to match it. */}
      <div className="relative -mt-[30px] h-[calc(100vw*0.8+30px)] w-full overflow-hidden lg:mx-auto lg:mt-0 lg:h-[320px] lg:max-w-[960px] lg:rounded-24">
        <CoverImage photo={session.photo} gradient={session.gradient} width={750} height={600} />
        {/* Figma 16744:9649 — these are 44 square with a radius-12 squircle,
            not a 40 circle, and sit on the page's own 20px gutter, not 16. */}
        <button
          type="button"
          aria-label="Back"
          onClick={() => navigate(-1)}
          className="u-press absolute left-20 top-16 flex size-44 items-center justify-center rounded-12 bg-surface-default text-icon-strong shadow-sm"
        >
          <ArrowLeft size={20} />
        </button>
        <button
          type="button"
          aria-label="Share"
          className="u-press absolute right-20 top-16 flex size-44 items-center justify-center rounded-12 bg-surface-default text-icon-strong"
        >
          <Share2 size={20} />
        </button>
        <Link
          to={`/play/${session.slug}`}
          aria-label={`Play ${session.title}`}
          className="u-press absolute bottom-40 left-20 flex size-44 items-center justify-center rounded-full bg-surface-default text-icon-strong shadow-md"
        >
          <Play size={20} fill="currentColor" />
        </Link>
      </div>

      <div className="mx-auto w-full max-w-[402px] px-20 lg:max-w-[960px]">
        {/* Figma 16744:9657 — a 24 avatar with an 8px gap, Body (not Body
            Small/Medium) for the name, and a 12 chevron, not 40/12/18. */}
        {v13 ? (
          <div className="mt-20 flex items-center justify-between gap-12">
            <Link to={profilePath(session.author)} className="u-press u-tap flex min-w-0 items-center gap-8">
              <PhotoCircle
                photo={session.authorPhoto}
                size={24}
                gradient="conic-gradient(from 180deg, var(--color-blue-300), var(--color-gold-300), var(--color-blue-300))"
              />
              <span className="text-style-body min-w-0 truncate text-text-primary">{session.author}</span>
              <ChevronRight size={12} className="shrink-0 text-icon-strong" />
            </Link>
            <SessionDateTagV13 session={session} />
          </div>
        ) : (
          <Link to={profilePath(session.author)} className="u-press mt-20 flex items-center gap-8">
            <PhotoCircle
              photo={session.authorPhoto}
              size={24}
              gradient="conic-gradient(from 180deg, var(--color-blue-300), var(--color-gold-300), var(--color-blue-300))"
            />
            <span className="text-style-body flex-1 text-text-primary">{session.author}</span>
            <ChevronRight size={12} className="text-icon-strong" />
          </Link>
        )}

        {/* Figma 16744:9649 — the session name is Title (20/Medium), not
            Title Large (24/SemiBold); that's reserved for the sticky page
            header, not a content heading like this one. */}
        <h1 className="text-style-title mt-16 text-text-primary">{session.title}</h1>
        <Description text={session.summary} />
        <div className="mt-14">
          <TagRow tags={session.tags} />
        </div>

        {v13 ? (
          <SessionCountsV13 session={session} />
        ) : (
          <div data-sample-counts="" className={`mt-16 grid-cols-2 gap-12 ${v24 ? 'hidden' : 'grid'}`}>
            <div className="rounded-16 border border-border-subtle p-14 text-center">
              <p className="text-style-title-large-regular tabular-nums text-text-primary">{session.plays}</p>
              <p className="text-style-label-regular mt-2 text-text-secondary">Played</p>
            </div>
            <div className="rounded-16 border border-border-subtle p-14 text-center">
              <p className="text-style-title-large-regular tabular-nums text-text-primary">{session.recreated}</p>
              <p className="text-style-label-regular mt-2 text-text-secondary">Recreated</p>
            </div>
          </div>
        )}

        {v10 && (
          <Suspense fallback={null}>
            <SafetyNotesV10 text={`${session.title} ${session.description} ${session.tags.join(' ')}`} />
          </Suspense>
        )}

        <section className="mt-24">
          <h2 className="text-style-body text-text-primary">Recreate your own version</h2>
          <div className="-mx-20 mt-12 flex gap-12 overflow-x-auto px-20 pb-4">
            {APPLIED_STYLES.map((style) => (
              <StylePresetCard key={style.id} style={style} session={session} />
            ))}
          </div>
        </section>

        {/* U286: no Details on v13 and v14 for now; its date is the tag beside the maker. */}
        {!v13 && (
          <section className="mt-24">
            <h2 className="text-style-body text-text-primary">Details</h2>
            <SessionDetails session={session} />
          </section>
        )}
      </div>

      {/* Portalled to the body: `.u-page` animates with a transform, which
          makes it the containing block for a `fixed` descendant, so an
          un-portalled bar would pin itself to the bottom of this scrollable
          page instead of the viewport (see Session settings' Apply changes
          button, and the sheets/modals this was first documented for). */}
      {createPortal(
        // left-0 alone centers this against the full window, sidebar
        // included — wrong once the 260px desktop sidebar is sitting beside
        // it rather than under it (see SessionSettingsPage's Apply changes
        // button, which needs the same offset — AppLayout's own number, keep
        // the two in sync).
        // data-above-tabbar: portalled, so versions.css's `.u-page … .fixed.bottom-0`
        // rule never reached it and the v4/v5 tab bar covered it (U169).
        <div
          data-above-tabbar={v13 ? undefined : ''}
          data-v13-recreate-bar={v13 ? '' : undefined}
          className={`fixed inset-x-0 bottom-0 z-40 px-20 pt-12 lg:left-(--app-sidebar) lg:px-24 ${
            v13
              ? 'border-t border-border-subtle/80 bg-background-default/95 pb-[max(16px,env(safe-area-inset-bottom))] backdrop-blur-md'
              : 'bg-background-default pb-20'
          }`}
        >
          <div className="mx-auto w-full max-w-[402px] lg:max-w-[960px]">
            <Link
              to={recreate.to}
              state={recreate.state}
              className="u-press text-style-body flex h-56 w-full items-center justify-center gap-8 rounded-16 bg-[#331B04] text-text-inverse"
            >
              <Shuffle size={20} />
              Recreate
            </Link>
          </div>
        </div>,
        document.body,
      )}
    </div>
  )
}
