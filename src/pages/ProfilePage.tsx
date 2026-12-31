import { Suspense, lazy, useState } from 'react'
import { useV17 } from '../v17/useV17'
import { useV19 } from '../v19/useV19'
import { useV20 } from '../v20/useV20'
import { ArrowLeft, ChevronRight, LifeBuoy, Menu, MessagesSquare, Pencil, Settings, Share2, Shuffle, Sparkles, Sticker, Watch } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { PageMeta } from '../components/PageMeta'
import { CoinMark, CoinPill } from '../components/ui/CoinPill'
import { MessageQuestionIcon, NotificationActiveIcon, NotificationIcon, PlaylistIcon, UserAddIcon } from '../components/ui/AureliaIcons'
import { useFeatureFlags } from '../demo/FeatureFlags'
import { useHasUnreadNotifications } from '../lib/notificationsSeen'
import { useV10 } from '../v10/useV10'
import { useV12 } from '../v12/useV12'
import { useV13 } from '../v13/useV13'
import { useV15 } from '../v15/useV15'
import { useV23 } from '../v23/useV23'
import { useChatSessionIfAny } from '../chat/ChatSessionContext'
import { useV24 } from '../v24/useV24'
import { HealthRowV24, HelpRowV24 } from '../v24/CareV24'
import { ReminderRowV24 } from '../v24/MoreV24'
import { readJourney } from '../lib/journey'
import { sourcesHintV23 } from '../v23/progress'
import { readSources } from '../lib/sourceSync'
import { onboardingAnswers } from '../lib/onboarding'
import { connectedSourcesV15, sourcesHint } from '../v15/sources'
import { ProtoEntryV14 } from '../v14/proto/ProtoEntryV14'
import { V13_GOLD } from '../v13/meCover'
import { COVER_PHOTOS, unsplash } from '../lib/photos'
import { useUiVersion, useV9 } from '../versions/useUiVersion'
import { PhotoCircle } from '../components/ui/PhotoCircle'
import { BuildBadge } from '../components/ui/BuildBadge'
import { CoinFlip } from '../versions/CoinFlip'
import { SessionGridCard } from '../components/ui/SessionGridCard'
import { findPerson } from '../lib/people'
import { StoryAuthorProfile } from '../components/journeys/StoryAuthorProfile'
import { findStoryAuthor } from '../lib/journeys'
import { isRecreated } from '../lib/sessions'
import { useDrawer } from '../layouts/DrawerContext'

// v12 round six: Me opens on the hour's photograph with the person on it (lazy, staging only).
const MeCoverV12 = lazy(() => import('../v12/MeCoverV12'))
// v13 (U267): the v12 cover layout in Aurelia's light tone, white and gold (lazy, staging only).
const MeCoverV13 = lazy(() => import('../v13/MeCoverV13'))

type ProfileTab = 'sessions' | 'recreated'

/**
 * The figures the design carries for the signed-in profile.
 *
 * Kept rather than summed, because summing the catalogue gives a different and
 * less useful number: one session alone has 124k plays. "6 Posts" is the one
 * that does reconcile — four published sessions plus the two drafts, which is
 * everything Adam has made.
 */
const stats = [
  { label: 'Posts', value: '6' },
  { label: 'Played', value: '18,513' },
  { label: 'Recreated', value: '1,528' },
]

/**
 * One page for two readings of the same screen. /profile is the signed-in
 * user's; /profile/:person is somebody else's, reached by tapping a creator
 * anywhere their name appears — the player sheet, a session's byline.
 *
 * What changes between them is only the chrome around the same content: your
 * own profile opens the drawer and offers your coin balance, a stranger's
 * offers a way back and a way to follow. The published work below is theirs in
 * both cases, which is the point of the screen.
 */
const MeV17 = lazy(() => import('../v17/MeV17'))
// The row brings the brain's pack with it, so it loads only on v19.
const ReminderRowMeV20 = lazy(() => import('../v20/MeV20'))
const HealthNotesRowV19 = lazy(() => import('../v19/HealthNotesV19').then((m) => ({ default: m.HealthNotesRowV19 })))

export function ProfilePage() {
  const { openDrawer } = useDrawer()
  const { person: personSlugParam } = useParams()
  const navigate = useNavigate()
  const person = findPerson(personSlugParam)
  // Sessions is everything this person made; Recreated is the subset of
  // those that are themselves a fork of someone else's — the same
  // `lineage.length > 2` test the session row's own marker uses, so the tab
  // never disagrees with what a card already says about itself.
  const [tab, setTab] = useState<ProfileTab>('sessions')
  const { isEnabled } = useFeatureFlags()
  const unread = useHasUnreadNotifications()
  // v4 (U051): your own profile is the Me tab — everything about your account
  // in one list (D4: the coin balance lives here). Someone else's profile is
  // unchanged: it is their public page, reached from Discover.
  const me = useUiVersion() >= 4 && Boolean(person?.isSelf)
  // v9 (A93): no coins, no counters, no share on Me; one short line per row.
  const v9 = useV9()
  // v10 (U261): Get help now, always one tap from Me.
  const v10 = useV10()
  const v12 = useV12()
  const v13Me = useV13() && me
  // v15 (U336, the business owner): Data sources sits under Sessions on Me.
  const v15Me = useV15() && me
  // v23 (J522): design 8's Me with Sessions (not Library) and Data sources right under it.
  const v23Me = useV23() && me
  const v24Me = useV24() && me
  // J537: the person's chats, found from Me.
  const chatCount = useChatSessionIfAny()?.allChats.length ?? 0
  const v24Journey = v24Me ? readJourney() : null
  const v17 = useV17()
  // v19 (U388): the health notes can be changed, in Me.
  const v19 = useV19()
  const v20 = useV20()

  if (!person) {
    // U283: someone who has told a story but published no session still has a profile.
    const author = findStoryAuthor(personSlugParam)
    return author ? <StoryAuthorProfile author={author} /> : <Navigate to="/profile" replace />
  }
  const own = person.isSelf
  // v17 (J486): your own Me is a calm list: who you are, what you are working on, help first.
  if (me && v17) {
    return (
      <Suspense fallback={null}>
        <MeV17 name={person.name} photo={unsplash(COVER_PHOTOS[person.photo], 160, 160)} sources={sourcesHint(connectedSourcesV15())} show={{ notifications: isEnabled('notifications'), invite: isEnabled('invite'), help: isEnabled('help') }} />
      </Suspense>
    )
  }

  // The signed-in profile keeps its designed figures and shelf. Anyone else's
  // is assembled from what they have actually published — showing Adam's work
  // under a stranger's name is worse than showing them three sessions.
  // v24 (J523): the play and recreate figures are sample data; on v24 nothing invented is shown as a fact.
  const shownStats = (v24Me ? (rows: { label: string; value: string }[]) => rows.filter((r) => /^Posts?$/.test(r.label)) : (rows: { label: string; value: string }[]) => rows)(own
    ? stats
    : [
        { label: person.sessions.length === 1 ? 'Post' : 'Posts', value: String(person.sessions.length) },
        { label: 'Played', value: person.sessions[0]?.plays ?? '—' },
        { label: 'Recreated', value: person.sessions[0]?.recreated ?? '—' },
      ])
  // Both branches read the catalogue now. The signed-in profile used to draw a
  // hardcoded shelf of four, three of whose titles matched no session — which
  // is why neither control on a card could go anywhere.
  const tabSessions = tab === 'sessions' ? person.sessions : person.sessions.filter(isRecreated)

  return (
    <div data-desk={me ? 'me' : undefined} className="mx-auto max-w-[960px] px-20 py-16 lg:px-24 lg:py-24">
      <PageMeta title={me ? 'Me' : own ? 'Profile' : person.name} />
      <header className="u-sticky-top flex items-center justify-between">
        <div className="flex min-w-0 items-center gap-12">
          {own ? (
            <button
              type="button"
              aria-label="Open menu"
              onClick={openDrawer}
              className="flex size-44 items-center justify-center rounded-12 bg-surface-default text-icon-default shadow-sm lg:hidden"
            >
              <Menu size={20} />
            </button>
          ) : (
            <button
              type="button"
              aria-label="Back"
              onClick={() => navigate(-1)}
              className="flex size-44 shrink-0 items-center justify-center rounded-12 bg-surface-default text-icon-default shadow-sm"
            >
              <ArrowLeft size={24} />
            </button>
          )}
          <h1 data-pg={me ? 'me.title' : undefined} className="text-style-title-large-regular truncate text-text-primary">
            {me ? 'Me' : own ? 'Profile' : person.name}
          </h1>
        </div>
        <div className="flex shrink-0 items-center gap-12">
          {v13Me ? (
            <Link
              to="/settings"
              aria-label="Edit profile"
              className="u-press flex size-44 items-center justify-center rounded-full text-text-on-brand shadow-sm"
              style={{ background: V13_GOLD }}
            >
              <Pencil size={18} />
            </Link>
          ) : own ? (
            <CoinPill points="1,323" className="shadow-sm" />
          ) : (
            <button
              type="button"
              className="text-style-label h-44 rounded-full border border-border-default px-16 text-text-primary"
            >
              Follow
            </button>
          )}
          {!v13Me && <button
            type="button"
            aria-label={own ? 'Share profile' : `Share ${person.name}`}
            data-v9-hide
            className="flex size-44 items-center justify-center rounded-12 bg-surface-default text-icon-default shadow-sm"
          >
            <Share2 size={20} />
          </button>}
          {/* Only on your own profile: there is nothing of a stranger's to
              configure. */}
          {own && !me && (
            <Link
              to="/settings"
              aria-label="Settings"
              className="u-press flex size-44 items-center justify-center rounded-12 bg-surface-default text-icon-default shadow-sm"
            >
              <Settings size={20} />
            </Link>
          )}
        </div>
      </header>

      {/* Figma 16744:6367 — avatar 88, stats row nested in the text column
          beside it (not a separate full-width block), name/stat value on
          Body (16/Regular) and the location/stat label on Label Regular
          (12/Regular) — the smaller, lighter pairing the frame actually
          draws, not Title/Label's larger Medium weight. */}
      {v13Me ? (
        <Suspense fallback={<div className="mt-20 h-[380px]" />}>
          <MeCoverV13 name={person.name} place="Dubai, UAE" photo={unsplash(COVER_PHOTOS[person.photo], 160, 160)} />
        </Suspense>
      ) : me && v12 ? (
        <Suspense fallback={<div className="mt-20 h-[360px]" />}>
          <MeCoverV12 name={person.name} place="Dubai, UAE" photo={unsplash(COVER_PHOTOS[person.photo], 160, 160)} />
        </Suspense>
      ) : (
      <div className="mt-24 flex items-start gap-20">
        <CoinFlip size={88}>
          <PhotoCircle
            photo={person.photo}
            size={88}
            gradient="var(--color-background-elevated)"
            alt={person.name}
          />
        </CoinFlip>
        <div className="flex min-w-0 flex-1 flex-col gap-12">
          <div>
            <p className="text-style-body text-text-strong">{person.name}</p>
            <p className="text-style-label-regular text-text-secondary">{own ? 'Dubai, UAE' : person.role}</p>
          </div>
          <div data-v9-hide={me || undefined} className="flex gap-20 divide-x divide-border-subtle">
            {shownStats.map((stat) => (
              <div key={stat.label} className="flex flex-1 flex-col gap-4">
                <p className="text-style-body text-text-strong">{stat.value}</p>
                <p className="text-style-label-regular text-text-secondary">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      )}

      {me ? (
        <>
        {/* v14 (U290): the journey prototype's way in. */}
        <ProtoEntryV14 where="me" className="mt-20" />
        <nav aria-label="Your account" data-pg-section="me.menu" className={`${v13Me ? 'mt-24 shadow-sm' : 'mt-32'} flex flex-col overflow-hidden rounded-[20px] border border-border-subtle bg-surface-default`}>
          {v24Me && <MeRow to="/chats" data="v24-me-chats" icon={<MessagesSquare size={24} strokeWidth={1.5} />} label="Chats" hint={chatCount ? `${chatCount} with Aurelia` : 'Your conversations with Aurelia'} />}
          <MeRow to="/sessions" icon={<PlaylistIcon size={24} />} label={v13Me || v23Me ? 'Sessions' : 'Library'} hint={v9 ? undefined : v13Me ? 'Made by you, and the ones you played' : 'Sessions you made and played'} />
          {v23Me && (
            <MeRow
              to="/wellness"
              state={{ tab: 'Connect', from: 'me' }}
              data="v23-me-sources"
              icon={<Watch size={22} strokeWidth={1.5} />}
              label="Data sources"
              hint={sourcesHintV23(Object.values(readSources(onboardingAnswers()?.wearable)).filter((v) => v !== null).length)}
            />
          )}
          {v15Me && (
            <MeRow
              to="/wellness"
              state={{ tab: 'Connect', from: 'me' }}
              data="v15-me-sources"
              icon={<Watch size={22} strokeWidth={1.5} />}
              label="Data sources"
              hint={sourcesHint(connectedSourcesV15())}
            />
          )}
          {v19 && me && (
            <Suspense fallback={null}>
              <HealthNotesRowV19 />
              {v20 && <ReminderRowMeV20 />}
            </Suspense>
          )}
          <MeRow to="/credits" icon={v9 ? <Sparkles size={22} strokeWidth={1.5} /> : <CoinMark size={24} />} label={v9 ? 'Plan' : 'Credits & plan'} value={v9 ? undefined : '1,323'} />
          {isEnabled('notifications') && (
            <MeRow
              to="/notifications"
              icon={unread ? <NotificationActiveIcon size={24} /> : <NotificationIcon size={24} />}
              label="Notifications"
              hint={unread && !v9 ? 'New activity' : undefined}
            />
          )}
          {isEnabled('invite') && <MeRow to="/invite" icon={<UserAddIcon size={24} />} label="Invite a friend" />}
          <MeRow to="/settings" icon={<Settings size={22} strokeWidth={1.5} />} label="Settings" />
          {isEnabled('help') && <MeRow to="/help" icon={<MessageQuestionIcon size={24} />} label="Help" />}
          {v10 && <MeRow to="/help-now" icon={<LifeBuoy size={22} strokeWidth={1.5} />} label="Get help now" />}
        </nav>
        {v24Me && (
          <div data-v24-me="" className="mt-16 flex flex-col gap-12">
            <div className="rounded-[20px] border border-border-subtle bg-surface-default px-16"><HealthRowV24 />{v24Journey && <ReminderRowV24 journey={v24Journey} />}</div>
            <HelpRowV24 at="me" />
          </div>
        )}
        {/* Which site and build — it sat at the foot of the drawer, which v4
            has no longer below lg. Not a link, same as everywhere (BuildBadge). */}
        <div className="mt-24 flex justify-center lg:hidden">
          <BuildBadge />
        </div>
        </>
      ) : (
      <>
      {/* Sessions is everything published; Recreated narrows that to the
          forks among them. Two readings of the same shelf, not two shelves —
          switching tabs never refetches anything. Figma 16744:6367 puts 32px
          between the stats row and this bar — the tab button's own py-12 is
          tap-target padding, not this gap, so it needs its own margin. */}
      <div className="mt-32 flex border-b border-border-subtle">
        {(
          [
            { id: 'sessions', label: 'My Sessions', icon: Sticker },
            { id: 'recreated', label: 'Recreated', icon: Shuffle },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            aria-current={tab === id}
            className={`u-press flex flex-1 items-center justify-center gap-6 border-b-2 py-12 text-style-body-small ${
              tab === id
                ? 'border-[#ff881b] font-medium text-text-primary'
                : 'border-transparent text-text-secondary'
            }`}
          >
            <Icon size={20} />
            {label}
          </button>
        ))}
      </div>

      {/* Figma's own card here (16685:23193) is the full-bleed photo-with-
          overlay `SessionGridCard` already uses on the community grid and the
          challenge shelf — an earlier pass split it into an image-top /
          white-panel-below layout that matched a different reference, not
          this one. `showAuthor` off: your own profile already says whose
          sessions these are, once, in its own header. */}
      <div className="mt-16 grid grid-cols-2 gap-12 lg:grid-cols-4">
        {tabSessions.map((session) => (
          <SessionGridCard
            key={session.slug}
            session={session}
            showAuthor={false}
            playOrigin={own ? 'own' : 'community'}
            className="aspect-[173/230] w-full"
          />
        ))}
      </div>
      </>
      )}
    </div>
  )
}

/** One row of Me (v4): what it is, an optional line or figure, and a chevron. */
function MeRow({ to, state, data, icon, label, hint, value }: { to: string; state?: unknown; data?: string; icon: ReactNode; label: string; hint?: string; value?: string }) {
  return (
    <Link to={to} state={state} {...(data ? { [`data-${data}`]: '' } : {})} className="u-press flex items-center gap-14 border-b border-border-subtle px-16 py-14 last:border-b-0">
      <span className="flex size-24 shrink-0 items-center justify-center text-icon-default">{icon}</span>
      <span className="flex min-w-0 flex-1 flex-col gap-2">
        <span data-pg={`me.row.${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} className="text-style-body text-text-primary">{label}</span>
        {hint && <span className="text-style-caption text-text-secondary">{hint}</span>}
      </span>
      {value && <span className="text-style-body-small tabular-nums text-text-primary">{value}</span>}
      <ChevronRight size={18} className="shrink-0 text-icon-default" />
    </Link>
  )
}

