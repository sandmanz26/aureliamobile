import { Fragment, useId, useState } from 'react'
import { JournalView } from '../components/daily/JournalView'
import { RELEASES } from '../versions/releases'
import type { ComponentType } from 'react'
import {
  ArrowLeft,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Pencil,
  Play,
  RotateCcw,
  Send,
  Target,
  Users,
  NotebookText,
} from 'lucide-react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ChartMediumIcon, NoteIcon } from '../components/ui/AureliaIcons'
import { PageMeta } from '../components/PageMeta'
import { CoverImage } from '../components/ui/CoverImage'
import { PhotoCircle } from '../components/ui/PhotoCircle'
import { progressFor, writeObjective } from '../lib/progress'
import { CARD_SHADOW } from '../lib/shadows'
import { ObjectiveSheet } from '../components/ui/ObjectiveSheet'
import type { ProgressTab, Version } from '../lib/progress'
import { LineageSheet } from '../components/ui/LineageTreeCard'
import { findSession, isPublished } from '../lib/sessions'
import { useChatSession } from '../chat/ChatSessionContext'
import { analysisForSession } from '../lib/wellnessAnalysis'
import { useUiVersion } from '../versions/useUiVersion'
import { useV15 } from '../v15/useV15'
import { CURRENT_USER } from '../lib/people'

type TabIcon = ComponentType<{ size?: number; className?: string }>

/** The two icons the catalogue doesn't have a lucide match for — Aurelia's
 *  own SVGs (AureliaIcons), which follow the chip's text colour. */
function ChaptersIcon({ size = 16, className = '' }: { size?: number; className?: string }) {
  return <NoteIcon size={size} className={className} />
}
function InsightIcon({ size = 16, className = '' }: { size?: number; className?: string }) {
  return <ChartMediumIcon size={size} className={className} />
}

const TABS: { id: ProgressTab; label: string; icon: TabIcon }[] = [
  { id: 'chapters', label: 'Chapters', icon: ChaptersIcon },
  { id: 'social', label: 'Social Impact', icon: Users },
  // U068 (Figma 16906:5450): the daily check-ins, between Social Impact and Insights.
  ...(RELEASES.dailyCheckIn ? [{ id: 'journal' as const, label: 'Journal', icon: NotebookText }] : []),
  { id: 'insights', label: 'Insights', icon: InsightIcon },
]

/** The frame's chips: 35 tall, 12/8 padding, 8 to the label, 7 apart — a
 *  closed rounded-rect corner, not a stadium pill; the `radius 40` this
 *  comment used to claim doesn't match this screen's own reference. */
function Tab({
  active,
  label,
  icon: Icon,
  onClick,
}: {
  active: boolean
  label: string
  icon: TabIcon
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex h-35 shrink-0 items-center gap-8 rounded-12 border px-12 text-[12px] leading-[19px] transition-colors ${
        active
          ? 'border-text-primary bg-text-primary text-text-inverse'
          : 'border-[#d6d6d6] bg-transparent text-text-primary'
      }`}
    >
      <Icon size={16} className="shrink-0" />
      {label}
    </button>
  )
}

/**
 * The coin, as the frame draws it: a 40px disc on a #FFE682 -> #FF881B
 * diagonal, not a lucide glyph inside a coloured circle. It appears at 40 in
 * the earnings tile and at 20 on a community row.
 */
function Coin({ size = 40 }: { size?: number }) {
  const id = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className="shrink-0">
      <defs>
        <linearGradient id={id} x1="0.8" y1="0.8" x2="39.2" y2="39.2" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFE682" />
          <stop offset="1" stopColor="#FF881B" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="20" fill={`url(#${id})`} />
      <circle cx="20" cy="20" r="13.5" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="2" />
    </svg>
  )
}

/**
 * A figure and its name — Figma "Highlight/Assessment" (16523:19649, 19661).
 *
 * 20 left and right, 10 top and bottom — not 16 all round — and the figure is
 * Regular 22/25 in plain black, not the bold 28 it had been read as. The
 * earnings tile is the tall one and the only one carrying the coin, 10 above
 * the figure; the figure and its label sit 3 apart.
 */
function Stat({
  value,
  label,
  coin = false,
  className = '',
}: {
  value: string
  label: string
  coin?: boolean
  className?: string
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-10 rounded-[20px] bg-surface-default px-20 py-10 ${CARD_SHADOW} ${className}`}
    >
      {coin && <Coin />}
      <span className="flex flex-col items-center gap-3">
        <span className="text-[22px] leading-[25px] tabular-nums text-black">{value}</span>
        <span className="text-[12px] leading-[19px] text-[#9a9a9a]">{label}</span>
      </span>
    </div>
  )
}

/**
 * One cut of the session — Figma "card" (16523:19540).
 *
 * Every number below is off the node rather than eyeballed: the art is 120
 * tall under a fifth of black, the two controls sit on a 32px row inset 16
 * from the card, and the body is 16 all round with 12 between its blocks.
 */
function VersionCard({
  version,
  playTo,
  open,
  onToggle,
  onRevert,
  current,
}: {
  version: Version
  /** The player, asked for this cut rather than for the session. */
  playTo: string
  open: boolean
  onToggle: () => void
  /** Point the conversation back at this cut. */
  onRevert: () => void
  /** The one the session is already on — there is nothing to go back to. */
  current: boolean
}) {
  return (
    <article className={`overflow-hidden rounded-[20px] bg-surface-default ${CARD_SHADOW}`}>
      <div className="relative h-120">
        <CoverImage photo={version.photo} gradient={version.gradient} width={724} height={240} scrim={false} />
        {/* The frame darkens the art by a fifth so the two controls on it read
            at any cover. */}
        <span aria-hidden="true" className="absolute inset-0 bg-black/20" />

        {/* 330x32 inset 16, 12 between the two. */}
        <div className="absolute inset-x-16 top-16 flex h-32 items-center justify-between gap-12">
          {/* The glyph plays this cut, not the session: each version is its
              own recording, and hearing what a change did is the reason the
              card carries a figure for it at all. */}
          <Link
            to={playTo}
            state={{ origin: 'own' }}
            aria-label={`Play ${version.title}`}
            className="u-press flex size-32 items-center justify-center rounded-full bg-white/20 text-text-inverse backdrop-blur-[10px]"
          >
            <Play size={16} fill="currentColor" strokeWidth={0} />
          </Link>
          {/* 8 all round, 4 to the figure, and the figure is green — not the
              ink token, which is what it was read as before. */}
          <span className="flex h-32 items-center gap-4 rounded-full bg-[#ecfbed] px-8">
            <ArrowUp size={16} className="text-[#0cba65]" />
            <span className="text-[14px] font-medium leading-[19px] text-[#0cba65]">{version.delta}</span>
          </span>
        </div>
      </div>

      {/* 12 between blocks when the chapter is showing, 16 when it is not —
          the frame draws the two states as separate cards and they differ. */}
      <div className={`flex flex-col p-16 ${open ? 'gap-12' : 'gap-16'}`}>
        <div className="flex flex-col gap-8">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            className="flex w-full items-center gap-8 text-left"
          >
            <span className="min-w-0 flex-1 truncate text-[14px] leading-[21px] text-text-primary">
              {version.title}
            </span>
            {open ? (
              <ChevronUp size={16} className="shrink-0 text-icon-strong" />
            ) : (
              <ChevronDown size={16} className="shrink-0 text-icon-strong" />
            )}
          </button>

          {open && (
            /* The rule is the frame's own: a 1px #D6D6D6 hairline the full
               height of the block, 4 in from the card's text column and 12
               from the copy, marking the chapter as a quotation rather than
               more card text. */
            <div className="flex gap-12 pl-4">
              <span aria-hidden="true" className="w-px shrink-0 self-stretch bg-[#d6d6d6]" />
              <div className="flex min-w-0 flex-1 flex-col justify-center gap-8">
                <p className="text-[12px] font-medium leading-[19px] text-text-primary">{version.chapter}</p>
                <p className="text-[12px] font-light! leading-[18px] text-[#525252]">{version.detail}</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-8">
          <span className="flex min-w-0 flex-1 items-center gap-8">
            <PhotoCircle photo={version.authorPhoto} size={16} gradient={version.gradient} />
            <span className="truncate text-[10px] leading-[10px] text-text-primary">{version.author}</span>
          </span>
          <span className="flex shrink-0 items-center gap-4">
            <Clock size={10} className="text-icon-strong" />
            <span className="text-[10px] font-light! leading-[10px] text-text-primary">{version.minutes}</span>
          </span>
        </div>

        {/* Not in the frame — Chapters is the version history there, and a
            history you cannot act on is a changelog. The control lives inside
            the open card rather than on every row: going back is deliberate,
            and a list of buttons invites a mis-tap on the one thing here that
            changes what the session is. */}
        {open &&
          (current ? (
            <p className="text-[12px] font-light! leading-[19px] text-[#9a9a9a]">
              This is the cut the session is on.
            </p>
          ) : (
            <button
              type="button"
              onClick={onRevert}
              className="u-press flex h-40 items-center justify-center gap-8 rounded-[40px] border border-[#d6d6d6] text-[14px] leading-[19px] text-text-primary"
            >
              <RotateCcw size={16} className="text-icon-strong" />
              Revert to this version
            </button>
          ))}
      </div>
    </article>
  )
}

/**
 * Figma "Progress" (16523:19484 / 19606 / 19752) — what a session has done
 * since it was made, behind Insights in the cockpit's menu.
 *
 * Three tabs over one shell, which is how the frames are drawn: the header and
 * the chip row are identical across all three and only the body changes. The
 * tab is in the URL rather than in state so a link can open any of them, and
 * so going back from a lineage entry returns to the tab you left.
 */
export function ProgressPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  // Which cut the conversation is pointed at, so the list can say so rather
  // than offering to revert to the one you are already on.
  const { currentVersionId } = useChatSession()
  const [params, setParams] = useSearchParams()
  const session = findSession(slug)
  const [openVersion, setOpenVersion] = useState<string | null>('v3')
  const [lineageOpen, setLineageOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  // Bumped on save so the card re-reads the objective, which lives in lib/
  // rather than here — the screen is not where a goal should be kept.
  const [saved, setSaved] = useState(0)
  const v4 = useUiVersion() >= 4
  // v15: Social Impact also lives in Progress, as Others (all your sessions together); this tab stays the one session's view.
  const v15 = useV15()

  if (!session) return <Navigate to="/sessions" replace />
  // v4 (U051, simplification D5): this page is retired. Each of its tabs
  // repeated something with a home of its own: Chapters (version history) is
  // Session details, Insights is the Analysis page, Social Impact is the
  // session's stats in Session details. Old links still land somewhere true.
  if (v4 && !RELEASES.aboutPage) {
    const analysis = params.get('tab') === 'insights' ? analysisForSession(session.slug) : undefined
    return <Navigate to={analysis ? `/wellness/analysis/${analysis.id}` : `/session/${session.slug}`} replace />
  }

  // Social Impact has nothing to report until the world can reach the session.
  // The frame draws that as its own screen, ending in the one action that
  // would change it, rather than three cards all reading zero.
  const unpublished = !isPublished(session)

  const tab = (params.get('tab') as ProgressTab) ?? 'chapters'
  void saved
  const progress = progressFor(session)

  return (
    <div className="min-h-dvh bg-background-default pb-40">
      <PageMeta title={`${session.title} — Progress`} />
      <div className="mx-auto w-full max-w-[402px] lg:max-w-[960px]">
        {/* Header: 68 tall on the page gutter, 20 between the back button and
            the title, which is Regular 24/24 like every other screen title. */}
        <header className="u-sticky-top flex h-68 items-center gap-16 px-20">
          <div className="flex min-w-0 flex-1 items-center gap-20">
            <button
              type="button"
              aria-label="Back"
              onClick={() => navigate(-1)}
              className={`flex size-44 shrink-0 items-center justify-center rounded-12 bg-surface-default text-icon-strong ${CARD_SHADOW}`}
            >
              <ArrowLeft size={20} />
            </button>
            {/* "Insights" in the frame, and it is what the ... menu that
                opens this screen calls it. It said "Sessions", which is a
                different screen. */}
            {/* Figma Session/Insights/Journal (16906:5450) titles it About (J083). */}
            <h1 className="truncate text-[24px] font-normal! leading-[24px] text-text-primary">{RELEASES.aboutPage ? 'About' : 'Insights'}</h1>
          </div>
        </header>

        <div className="flex flex-col gap-32 p-20">
          <div className="-mx-20 flex gap-7 overflow-x-auto px-20 pb-2">
            {TABS.map((item) => (
              <Tab
                key={item.id}
                active={tab === item.id}
                label={item.label}
                icon={item.icon}
                onClick={() => setParams({ tab: item.id }, { replace: true })}
              />
            ))}
          </div>

          {tab === 'chapters' && (
            <>
              {/* Figma "Frame 10" (16523:19525) — 362x68, 16 all round, 12
                  between blocks, and the one card on this screen with a
                  gradient hairline: it is what every figure on the other two
                  tabs is measured against, and the only thing here you edit. */}
              <section
                className={`flex h-68 items-center gap-12 rounded-[20px] bg-surface-default p-16 ${CARD_SHADOW}`}
                style={{
                  border: '1px solid transparent',
                  backgroundImage:
                    'linear-gradient(var(--color-surface-default), var(--color-surface-default)), linear-gradient(140deg, #ffe682, #fcc181)',
                  backgroundOrigin: 'border-box',
                  backgroundClip: 'padding-box, border-box',
                }}
              >
                <span
                  aria-hidden="true"
                  className="flex size-36 shrink-0 items-center justify-center rounded-full text-icon-strong"
                  style={{ background: '#FFF1DB' }}
                >
                  <Target size={20} strokeWidth={1.5} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col justify-center gap-4">
                  <span className="text-[12px] font-light! leading-[12px] text-[#525252]">Objective</span>
                  <span className="truncate text-[14px] leading-[19px] text-text-primary">{progress.objective}</span>
                </span>
                <button
                  type="button"
                  aria-label="Edit objective"
                  onClick={() => setEditing(true)}
                  className="u-press shrink-0 text-icon-strong"
                >
                  <Pencil size={16} />
                </button>
              </section>

              <section className="flex flex-col gap-16">
                <h2 className="text-[14px] font-light! leading-[14px] text-[#9a9a9a]">Version History</h2>
                {progress.versions.map((version, index) => (
                  <VersionCard
                    key={version.id}
                    version={version}
                    playTo={`/play/${session.slug}?v=${version.id}`}
                    open={openVersion === version.id}
                    onToggle={() => setOpenVersion((current) => (current === version.id ? null : version.id))}
                    /* Nothing has been reverted yet means the newest cut is the
                       one in play — which is what the cockpit shows too. */
                    current={currentVersionId ? currentVersionId === version.id : index === 0}
                    onRevert={() =>
                      navigate(`/chat/${session.slug}`, {
                        state: { revert: { id: version.id, label: version.title, slug: session.slug } },
                      })
                    }
                  />
                ))}
              </section>
            </>
          )}

          {tab === 'social' && unpublished && (
            /* Figma "Social Impact/Empty" (16658:28332) — 32 above and below,
               32 between the block and the button, 24 inside it, 8 between the
               two lines.

               A session nobody can reach has no social impact to report, and
               the three cards would all read zero. The frame answers that with
               the one thing that would change it, so the tab is a prompt rather
               than an empty dashboard. */
            <div className="flex flex-1 flex-col items-center justify-center gap-32 py-32">
              <div className="flex flex-col items-center gap-24">
                <svg width="0" height="0" aria-hidden="true" className="absolute">
                  <defs>
                    <linearGradient id="social-empty-mark" x1="0" y1="1" x2="1" y2="0">
                      <stop offset="0%" stopColor="#ff881b" />
                      <stop offset="100%" stopColor="#ffe682" />
                    </linearGradient>
                  </defs>
                </svg>
                <Users size={64} strokeWidth={1.5} stroke="url(#social-empty-mark)" aria-hidden="true" />
                <div className="flex flex-col items-center gap-8 text-center">
                  <h2 className="text-[20px] font-semibold leading-[25px] text-text-primary">
                    See Your Social Impact
                  </h2>
                  <p className="max-w-[320px] text-[14px] font-light! leading-[21px] text-[#525252]">
                    See how your Session reaches, inspires and grows through the community.
                  </p>
                </div>
              </div>

              {/* The frame's button is 162 x 48 at radius 40 — hugging its
                  label rather than filling the column, because it is an offer
                  and not the screen's primary action. */}
              <button
                type="button"
                onClick={() => navigate(`/chat/${session.slug}`, { state: { publish: true } })}
                className="u-press flex h-48 items-center gap-8 rounded-[40px] bg-interactive-primary px-20 text-[16px] leading-[19px] text-text-inverse"
              >
                <Send size={20} />
                Publish Now
              </button>
            </div>
          )}

          {tab === 'social' && !unpublished && (
            <div className="flex flex-col gap-16">
              {v15 && session.author === CURRENT_USER && (
                <Link
                  to="/wellness"
                  state={{ tab: 'Others' }}
                  data-v15-impact-all=""
                  className="u-press flex min-h-[44px] items-center gap-8 rounded-16 bg-[#FFF7EA] px-14 text-[14px] leading-[20px] text-text-primary"
                >
                  <Users size={16} aria-hidden="true" className="shrink-0 text-[#C98A00]" />
                  <span className="min-w-0 flex-1">This session only. All your sessions together are in Progress.</span>
                  <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-[#C98A00]" />
                </Link>
              )}
              {/* 174 tall: one 180-wide tile beside two 81s, as the frame has
                  it — earnings is the figure the other two explain. */}
              <div className="flex h-174 gap-12">
                <Stat value={progress.earnings} label="Earnings" coin className="w-[180px] shrink-0" />
                <div className="flex min-w-0 flex-1 flex-col gap-12">
                  <Stat value={progress.timesPlayed} label="Times played" className="h-81" />
                  <Stat value={progress.recreated} label="Recreated" className="h-81" />
                </div>
              </div>

              {/* Figma "Highlight/Assessment" (16523:19679) — 20 all round, 20
                  between the list and See All, 8 inside the list, and each row
                  carries 7 above and below its own copy. */}
              <section className={`flex flex-col gap-20 rounded-[20px] bg-surface-default p-20 ${CARD_SHADOW}`}>
                <div className="flex flex-col gap-8">
                  <h2 className="text-[14px] leading-[19px] text-text-primary">Community</h2>
                  {progress.community.length === 0 ? (
                    <p className="text-[12px] font-light! leading-[19px] text-[#525252]">
                      Nothing yet — this one is not published, so nobody can play it but you.
                    </p>
                  ) : (
                    progress.community.map((event) => (
                      <Fragment key={event.id}>
                        {/* items-start: the coin sits on the first line of a
                            message that runs to two. */}
                        <div className="flex items-start gap-20 py-7">
                          <span className="min-w-0 flex-1">
                            <span className="block text-[12px] leading-[19px] text-text-primary">
                              <span className="underline">{event.person}</span> {event.did}
                            </span>
                            <span className="block text-[10px] leading-[19px] text-[#828282]">{event.when}</span>
                          </span>
                          <span className="flex h-20 shrink-0 items-center gap-3">
                            <Coin size={20} />
                            <span className="text-[14px] leading-[14px] text-text-primary">{event.coins}</span>
                          </span>
                        </div>
                        {/* The frame rules under every row here, the last one
                            included — and at #F0F0F0, lighter than the #D6D6D6
                            the lineage card uses. */}
                        <span aria-hidden="true" className="h-px shrink-0 bg-[#f0f0f0]" />
                      </Fragment>
                    ))
                  )}
                </div>
                {progress.community.length > 0 && (
                  <button type="button" className="u-press w-fit text-[12px] leading-[18px] text-[#525252]">
                    See All ({progress.communityTotal})
                  </button>
                )}
              </section>

              {/* Figma "Highlight/Assessment" (16523:19712). Its shadow is not
                  the one every other card here shares: 0 4 14 at 8%, tighter
                  and darker, which is why it is spelled out. */}
              <section className="flex flex-col gap-20 rounded-[20px] bg-surface-default p-20 shadow-[0_4px_14px_rgba(0,0,0,0.08)]">
                <h2 className="text-[14px] leading-[19px] text-text-primary">Lineage Tree</h2>
                <div className="flex flex-col gap-8">
                  {progress.lineage.map((entry, index) => (
                    <Fragment key={entry.id}>
                      {/* The 8 of padding falls between the row and the rule,
                          so the first row carries it below, the last above and
                          the ones between on both sides. */}
                      <Link
                        to={`/session/${session.slug}`}
                        className={`u-press flex items-center gap-10 ${
                          index === 0
                            ? 'pb-8'
                            : index === progress.lineage.length - 1
                              ? 'pt-8'
                              : 'py-8'
                        }`}
                      >
                        <PhotoCircle photo={entry.authorPhoto} size={35} gradient={session.gradient} />
                        <span className="flex min-w-0 flex-1 flex-col gap-4">
                          <span className="truncate text-[13px] leading-[19px] text-text-primary">{entry.title}</span>
                          <span className="truncate text-[10px] leading-[15px] text-[#525252]">
                            Created by {entry.author}, {entry.date}
                          </span>
                        </span>
                        {/* The frame draws a 16px caret in a 24 box. It points
                            down there because the row is a disclosure in the
                            prototype; here the row opens the session, so it
                            points the way it goes. */}
                        <span className="flex size-24 shrink-0 items-center justify-center text-icon-strong">
                          <ChevronRight size={16} />
                        </span>
                      </Link>
                      {index < progress.lineage.length - 1 && (
                        <span aria-hidden="true" className="h-px shrink-0 bg-[#d6d6d6]" />
                      )}
                    </Fragment>
                  ))}
                </div>
                {/* U037: was a dead button counting a hardcoded 10 under a
                    three-row list. Opens the same full tree as the player. */}
                <button
                  type="button"
                  onClick={() => setLineageOpen(true)}
                  className="u-press w-fit text-[12px] leading-[18px] text-[#525252]"
                >
                  See All
                </button>
                {lineageOpen && <LineageSheet session={session} onClose={() => setLineageOpen(false)} />}
              </section>
            </div>
          )}

          {/* Figma "Frame 97" (16523:19792) — 12 between cards, not 16, and
              each is 16 all round with the glyph 12 from a column that runs
              title, body, date at 8 apart. */}
          {tab === 'journal' && <JournalView />}

          {tab === 'insights' && (
            <div className="flex flex-col gap-12">
              {progress.insights.map((insight) => (
                <article
                  key={insight.id}
                  className={`flex gap-12 rounded-[20px] bg-surface-default p-16 ${CARD_SHADOW}`}
                >
                  <InsightIcon size={20} className="shrink-0" />
                  <div className="flex min-w-0 flex-1 flex-col gap-8">
                    <h2 className="text-[14px] leading-[19px] text-text-primary">{insight.title}</h2>
                    <p className="text-[12px] font-light! leading-[19px] text-[#525252]">{insight.body}</p>
                    <span className="text-[10px] leading-[15px] text-[#9a9a9a]">{insight.date}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {editing && (
        <ObjectiveSheet
          objective={progress.objective}
          onSave={(next) => {
            writeObjective(session.slug, next)
            setSaved((n) => n + 1)
          }}
          onClose={() => setEditing(false)}
        />
      )}
    </div>
  )
}
