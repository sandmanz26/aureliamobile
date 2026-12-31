import { lazy, Suspense, useState } from 'react'
import { ArrowDown, ArrowUp, Menu, Pencil, Plus, Play, Shuffle, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageMeta } from '../components/PageMeta'
import { CoinPill } from '../components/ui/CoinPill'
import { PhotoCircle } from '../components/ui/PhotoCircle'
import { useAudioPlayer } from '../audio/AudioPlayerContext'
import { useSignInGate } from '../auth/useSignInGate'
import { useDrawer } from '../layouts/DrawerContext'
import { CURRENT_USER } from '../lib/people'
import { CARD_SHADOW } from '../lib/shadows'
import type { SessionRecord } from '../lib/sessions'
import { PUBLISHED_SESSIONS, SESSIONS, durationLabel, isPublished, isRecreated, recentSessions } from '../lib/sessions'
import { useV12 } from '../v12/useV12'
import { useV13 } from '../v13/useV13'
import { useV23 } from '../v23/useV23'
import { useUiVersion } from '../versions/useUiVersion'
import { useV16 } from '../v16/useV16'
import { useV24 } from '../v24/useV24'

// v12 round seven: quiet luxury editorial Library (lazy, staging only).
const LibraryV12 = lazy(() => import('../v12/LibraryV12'))


/**
 * Author and run time, at the frame's 10/14 on `text/secondary`.
 *
 * "Published" used to live here as a third item on the line. The frame gives
 * it a pill of its own on the card's second row, so it moved there — a state
 * badge and a byline are not the same kind of fact and should not read as one
 * run-on sentence.
 */
function MetaLine({ session }: { session: SessionRecord }) {
  const divider = <span aria-hidden="true" className="mx-6 h-10 w-px shrink-0 bg-black/20" />

  return (
    <p className="flex h-12 items-center text-[10px] leading-[14px] text-text-secondary">
      {/* Clone-and-modify, said in one glyph. The same mark the app uses for
          Recreate everywhere else, so it needs no legend. */}
      {isRecreated(session) && (
        <Shuffle
          size={12}
          className="mr-4 shrink-0"
          aria-label={`Recreated from ${session.lineage[1].author}`}
        />
      )}
      <span className="truncate">{session.author}</span>
      {divider}
      <span className="shrink-0">{durationLabel(session)}</span>
    </p>
  )
}

/** The frame's two pills: radius 40, 8 across and 4 down, 4 between. */
function Pill({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span className={`flex shrink-0 items-center gap-4 rounded-full px-8 py-4 text-[12px] leading-[16px] text-black ${className}`}>
      {children}
    </span>
  )
}

/**
 * Figma "Session Item" (16662:42619, on frame 16662:42395) — 362x108, radius
 * 20, 16 across and 18 down, 16 between its two rows.
 *
 * This replaces the 68-tall single line (16523:14716) the page carried before.
 * The redesign is not a resize: the card gained a second row and two controls,
 * and that changes what the screen is *for*. It was a list of sessions to
 * play; it is now a list of sessions you own and manage — hence edit and
 * delete on the row, and a state badge that says whether the world can see it.
 *
 * **Three tap targets.** The disc plays, the text opens that session's
 * conversation, and the two icons act on the session itself. They are
 * separated because a 362-wide row with one destination wastes the row.
 */
function SessionRow({
  session,
  onDelete,
  editable = true,
  trackNumber,
  isPlaying = false,
}: {
  session: SessionRecord
  onDelete: (slug: string) => void
  /** v4 (U051): Edit and Delete only on your own sessions. They showed on
   *  Sara's and Lily's too (J038), which was a bug as much as clutter. */
  editable?: boolean
  /** v13: Spotify-style 1-based track index on the left of each row. */
  trackNumber?: number
  /** v13: true when this session is currently playing in the audio player. */
  isPlaying?: boolean
}) {
  // v24 (J524): the outcome figure is invented, so it is not shown there.
  const honest = useV24()
  const outcome = honest ? undefined : session.outcome[0]
  const down = outcome?.value.trim().startsWith('−') || outcome?.value.trim().startsWith('-')
  const published = isPublished(session)

  return (
    <article
      // v24 (J546): the status sits under the words it belongs to, so the card has no empty band, and is 12 from its edges.
      data-v24-session-card={honest ? '' : undefined}
      className={`flex flex-col ${honest ? 'gap-8 py-12' : 'gap-16 py-18'} overflow-hidden rounded-[20px] px-16 transition-colors ${CARD_SHADOW} ${
        isPlaying ? 'bg-[#FFFBF2] ring-1 ring-[#EFA63C]/45' : 'bg-surface-default'
      }`}
    >
      {/* Row 1 — who and what, then what you can do to it. */}
      <div className={`flex items-center ${trackNumber !== undefined ? 'gap-10' : 'gap-12'}`}>
        {trackNumber !== undefined && (
          <span
            data-track-number={trackNumber}
            data-track-playing={isPlaying ? 'true' : undefined}
            className={`flex w-20 shrink-0 items-center justify-end text-[13px] font-medium tabular-nums ${
              isPlaying ? 'text-[#C97A14]' : 'text-text-secondary'
            }`}
          >
            {isPlaying ? <Play size={12} fill="currentColor" strokeWidth={0} aria-label="Now playing" /> : trackNumber}
          </span>
        )}
        {/* The frame puts the play affordance on the artwork: an 11px triangle
            in a 16px disc of white at a fifth over a blur. Not a bare glyph —
            the disc is what makes it read as a control on a photograph that
            could be any colour. */}
        <Link
          to={`/play/${session.slug}`}
          state={{ origin: 'community' }}
          aria-label={`Play ${session.title}`}
          className="u-press relative block size-32 shrink-0"
        >
          <PhotoCircle photo={session.photo} size={32} gradient={session.gradient} alt="" />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-white/20 text-text-inverse backdrop-blur-[16px]">
              <Play size={11} fill="currentColor" strokeWidth={0} />
            </span>
          </span>
        </Link>

        {/* Its own conversation, not the cockpit in general: this session
            exists, so opening it lands in the thread that made it. */}
        {/* The text block is held at 32, not left to its content — that is the
            frame's own trick and it is what makes the card 108 rather than 114.
            The title's box is 16 with 20 of leading and the meta's is 12 with
            14, so each line overflows its box by a pixel or two exactly as
            Figma draws it. Sizing to content adds 6 and nothing looks wrong,
            which is why it went unnoticed. */}
        {/* v24 (J546): the frame's 16px box under 20 of leading cut the letters that go below the line (g, p, y),
            because the title also clips for its ellipsis. On design 24 the box is as tall as its line. */}
        <Link to={`/chat/${session.slug}`} className={`flex ${honest ? '' : 'h-32'} min-w-0 flex-1 flex-col ${honest ? 'gap-2' : 'gap-4'}`}>
          <p className={`${honest ? 'h-20' : 'h-16'} truncate text-[14px] leading-[20px] ${isPlaying ? 'font-medium text-[#A8620B]' : 'text-text-primary'}`}>
            {session.title}
          </p>
          <MetaLine session={session} />
        </Link>

        {editable && (
        <div className="flex shrink-0 items-center gap-12">
          <Link
            to="/session-settings"
            state={{ slug: session.slug }}
            aria-label={`Edit ${session.title}`}
            className="u-press u-tap text-icon-secondary"
          >
            <Pencil size={16} />
          </Link>
          {/* Nothing here is persisted, so this really does remove the row and
              really does come back on reload. The confirm is not ceremony: on
              a list of your own work, an accidental tap on a 16px glyph next
              to a link is exactly the mistake worth one question. */}
          <button
            type="button"
            aria-label={`Delete ${session.title}`}
            onClick={() => {
              if (confirm(`Delete “${session.title}”? This cannot be undone.`)) onDelete(session.slug)
            }}
            className="u-press u-tap text-icon-secondary"
          >
            <Trash2 size={16} />
          </button>
        </div>
        )}
      </div>

      {/* Row 2 — the two facts about the session rather than about its author. */}
      <div className={`flex items-center gap-12 ${honest ? 'pl-44' : ''}`}>
        <div className={honest ? 'hidden' : 'flex min-w-0 flex-1'}>
          {outcome && (
            /* #ECFBED has no variable in the Figma file — see
               DESIGN-SYSTEM-HISTORY.md. The figure is black in the frame, not
               the ink token. */
            <Pill className="bg-[#ECFBED]">
              {down ? (
                <ArrowDown size={14} className="text-success-600" />
              ) : (
                <ArrowUp size={14} className="text-success-600" />
              )}
              <span title={outcome.label}>{outcome.value}</span>
            </Pill>
          )}
        </div>
        {/* #FFF1DB is the same tokenless pale gold as the Notifications sparkle
            badge. Unpublished falls back to the neutral surface. */}
        <Pill className={published ? 'bg-[#FFF1DB]' : 'bg-background-elevated'}>
          {published ? 'Published' : 'Not Published'}
        </Pill>
      </div>
    </article>
  )
}

/** The frame's chips: 35 tall, radius 40, 7 apart. */
function ScopeChip({
  active,
  label,
  onClick,
  narrow = false,
}: {
  active: boolean
  label: string
  onClick: () => void
  /** The frame draws "All" at 8 of side padding and the wider chip at 12. */
  narrow?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex h-35 items-center rounded-full border text-[12px] leading-none transition-colors ${narrow ? 'px-8' : 'px-12'} ${CARD_SHADOW} ${
        active
          ? 'border-text-primary bg-text-primary text-text-inverse'
          : 'border-[#d6d6d6] bg-surface-default text-text-primary'
      }`}
    >
      {label}
    </button>
  )
}

/**
 * Figma 16523:14684 — Sessions.
 *
 * Its own screen, not the browse surface: the drawer lists Explore and
 * Sessions separately and the two frames are different. There is no Chat
 * entry anywhere in the design — the cockpit is reached by "New session".
 */
export function SessionsPage() {
  const { openDrawer } = useDrawer()
  const gate = useSignInGate()
  // v4 (U051): this is Me → Library — your sessions, Created and Played.
  // "All" mixed yours with everyone else's, which is Discover's job, and
  // Explore's Recently played (your history) moves here as Played.
  const library = useUiVersion() >= 4
  // v16 (J483): “Created” and “Played” read as one word without its object in the app map.
  const v16 = useV16()
  const v24 = useV24()
  const v12 = useV12()
  const v13 = useV13()
  const { track, playing } = useAudioPlayer()
  const [scope, setScope] = useState<'all' | 'mine' | 'played'>(() => (library ? 'mine' : 'all'))
  // U284: the business owner's word for it on v13 is Sessions.
  // v23 (J522): the business owner's name for it, Sessions.
  const v23 = useV23()
  const title = library && !v13 && !v23 ? 'Library' : 'Sessions'
  // Deleted in this browser only. The catalogue is a module constant, so a
  // reload brings them back — the same contract as every other thing this demo
  // remembers, and better than a delete that visibly does nothing.
  const [deleted, setDeleted] = useState<string[]>([])

  if (v12) {
    return (
      <>
        <PageMeta title={title} description="Browse and manage your Aurelia sessions." />
        <Suspense fallback={<div className="min-h-dvh" />}>
          <LibraryV12 />
        </Suspense>
      </>
    )
  }
  // "All" is the catalogue as everyone else sees it; a draft belongs to you
  // and shows only where it is yours. That is what makes the filter worth a
  // tap rather than a narrowing of the same list.
  const shown = (
    scope === 'mine'
      ? SESSIONS.filter((s) => s.author === CURRENT_USER)
      : scope === 'played'
        ? recentSessions()
        : PUBLISHED_SESSIONS
  ).filter((s) => !deleted.includes(s.slug))

  return (
    <div data-desk="sessions" className="pb-40">
      <PageMeta title={title} description="Browse and manage your Aurelia sessions." />
      <div className="mx-auto max-w-[960px]">
        {/* Header: 68 tall on a 20px gutter, 12 top and bottom, 20 between the
            menu and the title. */}
        <header className="u-sticky-top flex h-68 items-center gap-16 px-20">
          <div className="flex min-w-0 flex-1 items-center gap-20">
            <button
              type="button"
              aria-label="Open menu"
              onClick={openDrawer}
              className={`flex size-44 shrink-0 items-center justify-center rounded-12 bg-surface-default text-icon-default ${CARD_SHADOW} lg:hidden`}
            >
              <Menu size={20} />
            </button>
            {/* Regular in the frame, not semibold — font-normal! because
                .text-style-* sits outside Tailwind's utility layer. */}
            <h1 className="truncate text-[24px] font-normal! leading-[30px] text-text-primary">
              {title}
            </h1>
          </div>
          <CoinPill points="1,323" className={CARD_SHADOW} />
        </header>

        {/* Body: 20 all round, 32 between the chips and the list. */}
        <div className="flex flex-col gap-32 p-20">
          <div className="flex gap-7">
            {library ? (
              <>
                <ScopeChip active={scope === 'mine'} label={v16 || v24 ? 'Made by me' : 'Created'} onClick={() => setScope('mine')} />
                <ScopeChip active={scope === 'played'} label={v16 || v24 ? 'Played by me' : 'Played'} onClick={() => setScope('played')} />
              </>
            ) : (
              <>
                <ScopeChip active={scope === 'all'} label="All" narrow onClick={() => setScope('all')} />
                <ScopeChip
                  active={scope === 'mine'}
                  label="Created by you"
                  onClick={() => setScope('mine')}
                />
              </>
            )}
          </div>

          {/* Single column everywhere up to lg: a 960px-wide row of the
              frame's own 108-tall card reads as a list that forgot to use
              its width, not as a wider version of the card. Two columns at
              lg: is this page's own number, not a frame measurement —
              there's no desktop reference for this screen. */}
          <div data-tablet="two-col" className="flex flex-col gap-12 lg:grid lg:grid-cols-2 lg:gap-16">
            {shown.map((session, i) => (
              <SessionRow
                key={session.slug}
                session={session}
                editable={!library || session.author === CURRENT_USER}
                trackNumber={v13 ? i + 1 : undefined}
                isPlaying={v13 && track?.slug === session.slug && playing}
                onDelete={(slug) => setDeleted((list) => [...list, slug])}
              />
            ))}
            {shown.length === 0 && (
              <p className="text-style-body-small py-40 text-center text-text-secondary lg:col-span-2">
                Nothing published yet — a session you make in the cockpit lands here.
              </p>
            )}
          </div>
        </div>

        {/* Figma "Footer" (16662:42547) — pinned to the bottom of the frame, so
            New Session is reachable without scrolling past the list.

            Sticky rather than fixed: `.u-page` animates with a transform, and a
            transformed ancestor becomes the containing block for
            `position: fixed`, which would pin this to the page box instead of
            the viewport. Sticky needs no portal and behaves on a long list. */}
        <div className="sticky bottom-0 z-20 px-20 py-12">
          <button
            type="button"
            onClick={() => gate('/chat', { fresh: true })}
            className="u-press flex h-52 w-full items-center justify-center gap-8 rounded-[40px] bg-interactive-primary text-[16px] leading-[19px] text-text-inverse shadow-[0_8px_34px_4px_rgba(0,0,0,0.15)]"
          >
            <Plus size={20} />
            New Session
          </button>
        </div>
      </div>
    </div>
  )
}
