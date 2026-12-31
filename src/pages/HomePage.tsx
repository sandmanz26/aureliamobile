import { ArrowRight, ArrowUp, Coins, Menu, Mic, Music, Pause, Play, Sparkles, TrendingUp, Users, Waves, Wind, MessagesSquare, ChevronRight } from 'lucide-react'
import { lazy, Suspense, useDeferredValue, useState, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { CSSProperties } from 'react'
import { useAuth } from '../auth/AuthContext'
import { useSignInGate } from '../auth/useSignInGate'
import aureliaNetwork from '../assets/aurelia-network.png'
import liveSessionsMap from '../assets/live-sessions-map.png'
import { FEELINGS, MAX_FEELINGS, feelingSentence } from '../lib/feelings'
import { useUiVersion, useV9 } from '../versions/useUiVersion'
import { useV10 } from '../v10/useV10'
import { useV11 } from '../v11/useV11'
import { isAway } from '../v11/store'
import { useV12 } from '../v12/useV12'
import { resolveIdentityAkpHints } from '../v13/identityAkp'
import { buildChatStateUrl } from '../v13/chatParams'
import { HomeAmbientToggleV13 } from '../v13/HomeAmbientAudioV13'
import { HOME_AMBIENT_SRC, useHomeAmbientAudio } from '../v13/useHomeAmbientAudio'
import { SignedOutStickyBarV13 } from '../v13/SignedOutStickyBarV13'
import { SectionHeaderV13 } from '../v13/SectionHeaderV13'
import { useV13 } from '../v13/useV13'
import { useV15 } from '../v15/useV15'
import { useV23 } from '../v23/useV23'
import { useChatSessionIfAny } from '../chat/ChatSessionContext'
import { StartersV24 } from '../v24/StartersV24'
import { useV24 } from '../v24/useV24'
import { SoundToggleV24 } from '../v24/SoundToggleV24'
import { NextChapterV24 } from '../v24/NextChapterV24'
import { HelpRowV24 } from '../v24/CareV24'
import { NowLinkV24 } from '../v24/MoreV24'
import { useHelpFirst } from '../v18/useHelpFirst'
import { useV16 } from '../v16/useV16'
import { useV17 } from '../v17/useV17'
import { useV18 } from '../v18/useV18'
import { applySampleFromSearch, readV15Journey } from '../v15/store'
import { ProtoEntryV14 } from '../v14/proto/ProtoEntryV14'
// v13 (U281): help and Discover close the page; Your numbers moved to Progress.
const HomeMoreV13 = lazy(() => import('../v13/HomeMoreV13'))
// v13 (U272): Create's Recent lists your own chats, not catalogue sessions.
const RecentChatsV13 = lazy(() => import('../v13/RecentChatsV13'))
// v15: the kickstart, then Aurelia's coach card and the next milestone, at the top of Create.
const JourneyCreateV15 = lazy(() => import('../v15/JourneyV15').then((m) => ({ default: m.JourneyCreateV15 })))
// v16 (J483): what the simulations found: the first question as a list, tonight's chapter in thumb reach, the health taps.
const StartChoicesV16 = lazy(() => import('../v16/JourneyV16').then((m) => ({ default: m.StartChoicesV16 })))
const PlayDockV16 = lazy(() => import('../v16/JourneyV16').then((m) => ({ default: m.PlayDockV16 })))
const HealthCardV16 = lazy(() => import('../v16/JourneyV16').then((m) => ({ default: m.HealthCardV16 })))
const JourneyStartLinkV15 = lazy(() => import('../v15/JourneyV15').then((m) => ({ default: m.JourneyStartLinkV15 })))

// v10 (U261): a plan for every brief, and one Next for you card. Both load the AI brain, lazily.
const FlipPlanCardV10 = lazy(() => import('../v10/FlipPlanCardV10'))
const NextForYouV10 = lazy(() => import('../v10/NextForYouV10'))
// v11: your week without guilt, and the way back after a few quiet days.
const RhythmCardV11 = lazy(() => import('../v11/RhythmCardV11'))
const WelcomeBackV11 = lazy(() => import('../v11/WelcomeBackV11'))
// v12 (the warmth explorations): Today for members and Welcome landing for visitors, in four styles.
const TodayV12 = lazy(() => import('../v12/TodayV12'))
const WelcomeHomeV12 = lazy(() => import('../v12/WelcomeHomeV12'))
import { RotatingWord } from '../components/ui/RotatingWord'
import { useTypewriterPlaceholder } from '../versions/useTypewriterPlaceholder'
import { PageMeta } from '../components/PageMeta'
import { Chip } from '../components/ui/Chip'
import { CountUp } from '../components/ui/CountUp'
import { CoverImage } from '../components/ui/CoverImage'
import logoHomepage from '../assets/logo-homepage.svg'
import { FeatureCard } from '../components/ui/FeatureCard'
import { SessionGridCard } from '../components/ui/SessionGridCard'
import { useFeatureFlags } from '../demo/FeatureFlags'
import { NETWORK3D_FLAG, NETWORK3D_MOTION_FLAG } from '../demo/modules'
import { Network3D } from '../components/network3d/Network3D'
import type { CoverKey } from '../lib/photos'
import type { CategoryFilter } from '../lib/sessions'
import { CATEGORY_FILTERS, categoryLabel, sessionsInCategory } from '../lib/sessions'
import { useDrawer } from '../layouts/DrawerContext'
import { CoinPill } from '../components/ui/CoinPill'
import { NextChapterCard } from '../components/wellness/NextChapterCard'
import { readJourney } from '../lib/journey'
import { useAudioPlayer } from '../audio/AudioPlayerContext'
import { findSession, recentSessions } from '../lib/sessions'
import { PhotoCircle } from '../components/ui/PhotoCircle'
import { Link } from 'react-router-dom'

// A one-tap way in for each of the things Aurelia actually makes, so the rail
// doubles as the answer to "what can I even ask for?".
/**
 * What each Quick Start card's Play plays in v4 (U050): a catalogue session of
 * the same kind, straight away and before any sign-in. J039 found Play led to
 * a sign-in wall, five questions and then a chat about sleep — someone who
 * tapped "Focus Sound" never heard a sound.
 */
const QUICK_START_PLAYS: Record<string, string> = {
  Affirmations: 'noting-practice',
  'Guided Breath Work': 'ocean-breath',
  'Sleep Meditation': 'night-rain-sleep',
  'Focus Sound': 'clear-skies',
  'Morning Reset': 'morning-spark',
  'Stress Relief': 'dolphins-frequency',
  'Deep Calm': 'dream-drift',
}

const quickStartCards: { title: string; subtitle: string; gradient: string; photo: CoverKey }[] = [
  { title: 'Affirmations', subtitle: 'Personalized exprience.', photo: 'affirmations', gradient: 'linear-gradient(160deg, var(--color-danger-400), var(--color-warning-300))' },
  { title: 'Guided Breath Work', subtitle: 'Personalized exprience.', photo: 'breathwork', gradient: 'linear-gradient(160deg, var(--color-neutral-700), var(--color-neutral-400))' },
  { title: 'Sleep Meditation', subtitle: 'Wind down for the night.', photo: 'sleep', gradient: 'linear-gradient(160deg, var(--color-info-950), var(--color-info-600))' },
  { title: 'Focus Sound', subtitle: 'Stay with one thing.', photo: 'rain', gradient: 'linear-gradient(160deg, var(--color-neutral-800), var(--color-info-500))' },
  { title: 'Morning Reset', subtitle: 'Start the day settled.', photo: 'morning', gradient: 'linear-gradient(160deg, var(--color-warning-700), var(--color-warning-300))' },
  { title: 'Stress Relief', subtitle: 'Come down a notch.', photo: 'stress', gradient: 'linear-gradient(160deg, var(--color-success-900), var(--color-success-500))' },
  { title: 'Deep Calm', subtitle: 'Nothing asked of you.', photo: 'calm', gradient: 'linear-gradient(160deg, var(--color-info-900), var(--color-neutral-950))' },
]

/** Version 2: what the Ask field types out while it waits. */
const EXAMPLE_PROMPTS = [
  'A 10-minute wind-down for after a long day…',
  'Rain sounds to help me focus…',
  'Breathwork for a nervous morning…',
  'Something to help me fall asleep faster…',
]

/** Version 2: where the live dots baked into the map art sit, in % of the card. */
const LIVE_DOTS = [
  [32.8, 12.1], [64.8, 16.9], [85.2, 18.8], [51.7, 19.7], [24.1, 20.6], [74.3, 23.0],
  [49.1, 26.6], [27.7, 28.7], [58.2, 30.6], [44.5, 34.9], [66.6, 35.1], [75.0, 41.6],
  [32.8, 43.5], [53.2, 43.4], [80.1, 50.6], [51.7, 52.9], [31.3, 56.8],
]

const features = [
  { icon: <TrendingUp size={20} />, title: 'Mood Progress', description: 'Tracks baseline shifts' },
  { icon: <Waves size={20} />, title: 'Mindful Waves', description: 'Real-time frequency tuning' },
  { icon: <Music size={20} />, title: 'Adaptive Audio', description: 'Adaptive soundscapes' },
  { icon: <Wind size={20} />, title: 'Breathwork Sync', description: 'Custom breathing patterns' },
  { icon: <Coins size={20} />, title: 'Daily Coins', description: 'Earn daily rewards' },
  { icon: <Users size={20} />, title: 'Community Mix', description: 'Shared Practices' },
]

/** Translucent circle with a play triangle, centred on each promo card. */
function PlayGlyph() {
  return (
    <span className="absolute left-1/2 top-1/2 flex size-44 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/25 backdrop-blur-sm">
      {/* Points right: this is a play control, and a downward triangle reads as
          expand. The 2px nudge is optical — a triangle centred by its bounding
          box looks left of centre inside a circle. */}
      <span
        className="ml-[2px] size-0"
        style={{
          borderTop: '9px solid transparent',
          borderBottom: '9px solid transparent',
          borderLeft: '13px solid rgba(255,255,255,0.95)',
        }}
      />
    </span>
  )
}

/**
 * Home — the same page signed in or out.
 *
 * Nothing here is fake-disabled: every control looks and behaves like the real
 * thing right up to the point where it would need an account, and then it hands
 * the visitor to sign-in with their destination remembered. Asking for an email
 * before showing anything is how a demo loses the room.
 *
 * The one unavoidable difference is the header: a visitor has no coin balance,
 * so the pill is replaced by Sign in until there is an account behind it.
 */

/** Eugene's Headline in Motion (J157): the states a session is made for. */
const HEADLINE_WORDS = ['peace', 'mind', 'energy', 'state']

// v17 (J484): for a signed-in person the home is Tonight; everyone else gets the page below.
const TonightV17 = lazy(() => import('../v17/TonightV17'))
// v18 (J489): built on v15: the home is Today, the coach moment and one living light.
const TodayV18 = lazy(() => import('../v18/TodayV18'))

export function HomePage() {
  const v17 = useV17()
  const v18 = useV18()
  const { signedIn } = useAuth()
  if (v18 && signedIn) return <Suspense fallback={null}><TodayV18 /></Suspense>
  if (v17 && signedIn) return <Suspense fallback={null}><TonightV17 /></Suspense>
  return <HomePageBefore17 />
}

function HomePageBefore17() {
  const { openDrawer } = useDrawer()
  const { isEnabled } = useFeatureFlags()
  const { signedIn } = useAuth()
  const gate = useSignInGate()
  const [category, setCategory] = useState<CategoryFilter>('All')
  const [ask, setAsk] = useState('')
  const v2 = useUiVersion() >= 2
  const v4 = useUiVersion() >= 4
  const v5 = useUiVersion() >= 5
  // v9 (A93): one calm headline, one field, one shelf (excluded in v13, which branches off v8).
  const v9 = useV9()
  const v10 = useV10()
  const v11 = useV11()
  const v12 = useV12()
  const v13 = useV13()
  const v15 = useV15()
  const v23 = useV23()
  const v24 = useV24()
  const helpFirst = useHelpFirst()
  const v16 = useV16()
  // v4 (U050): once there is a first session, Home is about the next chapter
  // of it rather than about selling the app to someone already inside it.
  const [journey] = useState(() => readJourney())
  const member = v4 && signedIn
  // v15: before a plan has begun this is someone new, so the hero does not greet them with the demo account's name (J426).
  const [v15New] = useState(() => {
    if (!v15) return false
    applySampleFromSearch(window.location.search)
    return !readV15Journey()
  })
  const identityHints = v13 && member ? resolveIdentityAkpHints(v15New ? { journey, userName: '' } : { journey }) : null
  // v13 (U273): the hero's personal line is always there, signed in or out, so
  // the hero has one fixed height. Signed out it is the same quiet line without a name.
  const heroHint = v13 ? (identityHints ?? resolveIdentityAkpHints({ userName: '', journey })).heroHint : null
  const { track, playing, load, toggle } = useAudioPlayer()
  // Design v13: 20s calm sanctuary ambient soundtrack on signed-out /home; yields
  // immediately if the visitor signs in or plays a Quick Start audio preview.
  const {
    audioRef: homeAudioRef,
    playing: homeAudioPlaying,
    muted: homeAudioMuted,
    toggle: toggleHomeAudio,
  } = useHomeAmbientAudio((v13 || v24) && !signedIn && !playing)

  function playQuickStart(title: string) {
    const session = findSession(QUICK_START_PLAYS[title])
    if (!session) return gate('/chat')
    if (track?.slug === session.slug) return toggle()
    load({ slug: session.slug, href: `/play/${session.slug}`, title: session.title, author: session.author, photo: session.photo, gradient: session.gradient })
    toggle()
  }
  const [askFocused, setAskFocused] = useState(false)
  const askPlaceholder = useTypewriterPlaceholder(EXAMPLE_PROMPTS, {
    enabled: v2,
    paused: askFocused || ask.length > 0,
    fallback: 'Ask Aurelia..',
  })

  // Feeling chips (U036). `autoAsk` is the sentence the chips last wrote: if
  // the field still holds it (or is empty) a chip change rewrites it; if the
  // user has typed their own words, those are kept and the feeling sentence
  // is put in front of them on send.
  const [feelings, setFeelings] = useState<string[]>([])
  const [autoAsk, setAutoAsk] = useState('')
  const selectedFeelingLabels = FEELINGS.filter((f) => feelings.includes(f.id)).map((f) => f.label)
  const selectedFeelingSummary = selectedFeelingLabels.join(' · ')

  function toggleFeeling(id: string) {
    const next =
      id === 'unsure'
        ? feelings.includes('unsure')
          ? []
          : ['unsure']
        : feelings.includes(id)
          ? feelings.filter((f) => f !== id)
          : [...feelings.filter((f) => f !== 'unsure'), id].slice(-MAX_FEELINGS)
    setFeelings(next)
    const sentence = feelingSentence(next)
    if (ask.trim() === '' || ask === autoAsk) setAsk(sentence)
    setAutoAsk(sentence)
  }

  function clearFeelings() {
    setFeelings([])
    if (ask === autoAsk) setAsk('')
    setAutoAsk('')
  }

  function submitAsk(given?: string) {
    const typed = (given ?? ask).trim()
    const sentence = feelingSentence(feelings)
    const text = !sentence || typed === sentence ? typed : typed === '' || ask === autoAsk ? sentence : `${sentence} ${typed}`
    // v24 (J523): what was typed is read for risk before anything else happens; help comes first, with no sign-in asked.
    if (helpFirst(text)) return
    if (v13) {
      gate(
        buildChatStateUrl({
          state: 'empty',
          from: 'home',
          feelings,
          ask: text || undefined,
        }),
      )
      return
    }
    // An empty send still opens chat — there is nothing to carry, but the tap
    // clearly meant "take me there".
    // v24 (J535): what is asked on Create starts a chat of its own; the one that was open is kept in Your chats.
    gate('/chat', text ? (v24 ? { ask: text, fresh: true } : { ask: text }) : undefined)
  }

  function askAurelia(event: React.FormEvent) {
    event.preventDefault()
    submitAsk()
  }

  // v24 (J534): going to type on Create first offers the ready-made first messages, once a visit. The product
  // owner asked for them where a chat starts; J528 had put them only in the chat's own field.
  const [starters, setStarters] = useState<'ready' | 'open' | 'done'>('ready')
  const chatCount = useChatSessionIfAny()?.allChats.length ?? 0
  const askRef = useRef<HTMLInputElement>(null)

  // Ongoing Live Sessions and Quick Start are built once and placed by
  // version: v1 keeps them as a pair under the Ask field; v2 (staging) puts
  // Quick Start right under the Ask field and Live Sessions above Recreate
  // from Community.
  // v24 (J523): the live sessions and their attendee counts are sample data; v24 shows nothing invented as a fact.
  const liveSection = v24 ? null : (
    isEnabled('home.liveSessions') && (
    <section className="mt-40 lg:mt-0">
      <h2 className="text-style-body text-text-primary">Ongoing Live Sessions</h2>
      {/* Figma "Frame 45": 362x320, padding 40/20/20/20, stats pinned
          under the map. The card holds the source image's aspect ratio
          so the dot-map is never stretched — on desktop that means
          growing to fill its column's width rather than capping at
          440, since forcing a *different* height onto it to match
          Quick Start would crop the asset's own gradient margin
          instead of letting the ratio set the height. The asset's own
          gradient margin above and below the dot-map (28% top, 22.5%
          bottom) is the design, not slack to crop out — cover shows it
          at exactly zero crop because the card and the image share the
          same aspect ratio. */}
      <div
        data-live-card=""
        className="relative mx-auto mt-16 flex aspect-[362/320] w-full max-w-[440px] flex-col justify-end overflow-hidden rounded-24 bg-cover bg-center px-20 pb-20 pt-40 lg:max-w-none"
        style={{ backgroundImage: `url(${liveSessionsMap})` }}
      >
        {/* Version 2 only (inert in v1): each live dot on the map pulses,
            out of step, so the map reads as people active right now. */}
        {v2 && (
          <span aria-hidden="true" className="v2-live-dots pointer-events-none absolute inset-0">
            {LIVE_DOTS.map(([x, y], i) => (
              <span key={i} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i * 0.37) % 2.6}s` }} />
            ))}
          </span>
        )}
        <div className="relative z-10 flex gap-12">
          {[
            { label: 'People', value: 87000 },
            { label: 'Today', value: 20000 },
            { label: 'Now', value: 50 },
          ].map((stat) => (
            <div key={stat.label} className="flex-1 rounded-16 bg-surface-default/25 py-12 text-center backdrop-blur-sm">
              <p className="text-style-title-large-regular text-text-inverse">
                <CountUp value={stat.value} />
              </p>
              <p className="text-style-label-light text-text-inverse">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
    )
  )
  const quickStartSection = (
    isEnabled('home.quickStart') && (
    <section className="mt-40 flex flex-col lg:mt-0">
      <h2 className="text-style-body text-text-primary">Quick Start</h2>
      {/* flex-1 only does anything on desktop, where the section
          itself has been stretched to the map's height; mobile has no
          taller sibling to fill, so the row just sits at its own
          h-[160px]. items-stretch (flex's own default) is what then
          lets each card grow to that height instead of staying 160
          inside a taller row. */}
      <div className="-mx-20 mt-16 flex flex-1 gap-16 overflow-x-auto px-20 pb-4 lg:-mx-24 lg:px-24">
        {quickStartCards.map((card) => (
          <div
            key={card.title}
            className="relative h-[160px] w-[236px] shrink-0 overflow-hidden rounded-16 p-12 text-text-inverse lg:h-auto lg:min-h-[160px]"
          >
            <CoverImage photo={card.photo} gradient={card.gradient} width={480} height={320} />

            {/* Two ways in, and they are different: play the starter as it
                is, or open chat and make your own from it. */}
            <div className="relative flex items-center justify-between gap-8">
              <button
                type="button"
                aria-label={v4 && track?.slug === QUICK_START_PLAYS[card.title] && playing ? `Pause ${card.title}` : `Play ${card.title}`}
                onClick={() => (v4 ? playQuickStart(card.title) : gate('/chat'))}
                className="u-press flex size-32 shrink-0 items-center justify-center rounded-full bg-white/25 text-text-inverse backdrop-blur-sm"
              >
                {v4 && track?.slug === QUICK_START_PLAYS[card.title] && playing ? (
                  <Pause size={14} fill="currentColor" />
                ) : (
                  <Play size={14} fill="currentColor" />
                )}
              </button>
              <button
                type="button"
                onClick={() => gate('/chat')}
                className="text-style-label u-press flex h-30 items-center gap-6 whitespace-nowrap rounded-full bg-surface-default/90 px-12 text-text-primary"
              >
                <Sparkles size={13} /> Create
              </button>
            </div>

            <div className="absolute bottom-12 left-12 right-12">
              <p className="text-style-body-small drop-shadow">{card.title}</p>
              <p className="text-style-caption-light">{card.subtitle}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
    )
  )

  // v12 round seven: both signed-in Today and signed-out Welcome landing match 12.1–12.4 cleanly.
  if (v12)
    return (
      <>
        <PageMeta
          title={member ? 'Today' : 'Home'}
          description="Aurelia builds a personalized meditation, breathwork, or sleep session from a conversation — then remembers what helps you."
        />
        <Suspense fallback={<div className="min-h-dvh" />}>
          {member ? <TodayV12 variant={v12} /> : <WelcomeHomeV12 variant={v12} />}
        </Suspense>
      </>
    )

  return (
    // overflow-x-hidden: the decorative glows are deliberately larger than the
    // viewport and bleed past its right edge. Without the clip the document
    // itself scrolls sideways by a few pixels on every phone width.
    //
    // Figma's page (16653:14937) carries a single vertical gradient over its
    // whole height: #FFFFFF held until 77% of the way down, easing to
    // #FFF1DB only at the very bottom, under the dark banner. A percentage
    // stop is what makes that work here too — a page built from real content
    // is not 3749px tall the way the mock is, and splitting the white and
    // cream into two hand-placed divs (white through Quick Start, implicitly
    // white after) put the cream entirely behind the dark banner where it
    // was never seen at all, instead of easing in just above it as the frame
    // draws it.
    <div
      className={`-mt-[30px] overflow-x-hidden pt-[30px] lg:mt-0 lg:pt-0 ${
        v13 && signedIn ? '-mb-72 pb-[112px] lg:mb-0 lg:pb-48' : v24 ? '-mb-96 pb-[144px] lg:mb-0 lg:pb-48' : 'pb-48'
      }`}
      style={{ background: 'linear-gradient(180deg, #FFFFFF 77%, #FFF1DB 100%)' }}
    >
      <PageMeta
        title="Home"
        description="Aurelia builds a personalized meditation, breathwork, or sleep session from a conversation — then remembers what helps you."
      />
      {/* Header */}
      {!member && (
      <div className="flex items-center justify-between gap-12 px-20 py-16 lg:px-24">
        {v13 && !signedIn ? (
          <HomeAmbientToggleV13
            playing={homeAudioPlaying}
            muted={homeAudioMuted}
            onToggle={toggleHomeAudio}
          />
        ) : v24 && !signedIn ? (
          <SoundToggleV24 playing={homeAudioPlaying} muted={homeAudioMuted} onToggle={toggleHomeAudio} />
        ) : (
          <>
            <button
              type="button"
              aria-label="Open menu"
              onClick={openDrawer}
              className="flex size-44 items-center justify-center rounded-12 bg-surface-default text-icon-default shadow-sm lg:hidden"
            >
              <Menu size={20} />
            </button>
            <span className="hidden lg:block" />
          </>
        )}
        {signedIn ? (
          <CoinPill points="1,323" className="shadow-sm" />
        ) : (
          /* A visitor has no coin balance yet — the header offers Sign in aligned cleanly on the right. */
          <button
            type="button"
            onClick={() => gate()}
            className="text-style-label ml-auto flex h-44 items-center rounded-full bg-surface-default px-20 font-medium text-text-primary shadow-sm"
          >
            Sign in
          </button>
        )}
      </div>
      )}
      {(v13 || v24) && !signedIn && (
        <audio
          ref={homeAudioRef}
          src={HOME_AMBIENT_SRC}
          loop
          preload="auto"
          aria-hidden="true"
          data-v13-home-audio-el=""
        >
          <source src={HOME_AMBIENT_SRC} type="audio/mpeg" />
        </audio>
      )}

      {/* No bottom padding. This column is not the last block on the page —
          the full-bleed banner follows it and brings its own top margin. When
          both set the gap, the gap is their sum and neither number matches the
          frame. One rule, one gap. */}
      <div className="mx-auto max-w-[960px] px-20 lg:px-24">
        {member && v15 ? (
          <Suspense fallback={null}>
            <JourneyCreateV15 />
            {v16 && <HealthCardV16 />}
            {v16 && <PlayDockV16 />}
          </Suspense>
        ) : (
          member && journey && !v12 && (v24 ? <NextChapterV24 journey={journey} at="create" /> : <NextChapterCard journey={journey} />)
        )}
        {/* v14 (U290): Try the journey, or Aurelia's message while the prototype runs. v15 has its own start (JourneyCreateV15). */}
        {!v15 && <ProtoEntryV14 where="create" className="pt-16" />}
        {v24 && <div className="pt-16"><HelpRowV24 at="create" /></div>}
        {v24 && member && journey && <NowLinkV24 journey={journey} />}
        {/* Hero */}
        <section data-pg-section="create.hero" className="relative pt-24 text-center">
          {/* Figma "Ellipse 6" — a 252 circle of #FFE682 at 60%, under a 224
              layer blur, its left edge on the page's centre line and its top at
              76, which puts it behind the header rather than below it. The
              circle is small and the blur is what makes it a wash: it was a 280
              disc at 35% under a 64px blur, which is a tighter, harder spot in
              a different place. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-64 left-1/2 size-252 rounded-full"
            style={{ background: '#FFE682', opacity: 0.6, filter: 'blur(80px)' }}
          />

          {/* The mark opens the page, above the claim it belongs to. */}
          {/* The supplied 48x48 vector, drawn at 64: the PNG it replaces was a
              48px bitmap scaled up, which is what made the mark blurry. */}
          <img src={logoHomepage} alt="Aurelia" width={64} height={64} className="relative mx-auto block size-64" />

          {heroHint !== null && (
            /* v13 (U273): one line, always 18px tall, ellipsis when long, so a
               long name or a longer hint never moves the headline. */
            <p
              data-v13-identity-hint=""
              data-identity-akp={identityHints?.akpCodes.join(',') ?? ''}
              title={heroHint}
              className="relative mx-auto mt-14 flex h-18 w-fit max-w-full items-center gap-6 text-[13px] font-medium leading-[18px] tracking-[-0.01em] text-text-secondary"
            >
              <span aria-hidden="true" className={`size-6 shrink-0 rounded-full ${v23 ? 'bg-amber-500' : 'bg-[#E9A93A]'}`} />
              <span className="min-w-0 truncate">{heroHint}</span>
            </p>
          )}

          {/* Eugene's "Headline in Motion" (U111 desktop, J157; U112 phones,
              J158 on request). The word cycles peace → mind → energy → state,
              500ms ease-in-out, in every version and at every width. It also
              answers why v5 had dropped the line (Olivia read "space" as a
              co-working space, U053): no word in the cycle is "space". */}
          {v9 ? (
            <h1 data-v24-greeting={v24 ? '' : undefined} className="text-style-title-large v9-title relative mt-26 text-text-primary">How do you want to feel?</h1>
          ) : (
          <h1
            data-v24-greeting={v24 ? '' : undefined}
            data-v13-hero-headline={v13 ? '' : undefined}
            className={`text-style-title-large relative text-text-primary ${
              v13 ? 'mt-10 line-clamp-2 min-h-[2lh]' : identityHints ? 'mt-10' : 'mt-26'
            }`}
          >
            <span data-pg="create.hero.before">Create the</span>{' '}
            <em className="italic" style={{ color: v23 ? 'var(--color-amber-500)' : '#E9A93A' }}>
              <RotatingWord words={HEADLINE_WORDS} label="peace, mind, energy and state" />
            </em>
            {/* v13 (U273): always two lines, the break after the cycling word,
                so the headline's height never depends on the word or the width. */}
            {v13 ? <br /> : ' '}
            <span data-pg="create.hero.after">you imagine.</span>
          </h1>
          )}

          {/* A composer, not a search field: it is sized for a sentence about
              how you want to feel, and the actions sit under what you typed
              rather than crowding the end of the line.

              A visitor can type here without an account. The sign-in ask lands
              on send, not on the first keystroke: someone who has just written
              what they want is far more likely to finish signing up than
              someone stopped before saying anything, and what they typed
              travels with them so they never have to write it twice. */}
          <div
            data-ask-dock-anchor={v13 || v23 ? '' : undefined}
            className="relative mt-24 rounded-24 border-[1.5px] bg-surface-default px-16 pb-10 pt-14 text-left"
            style={{ borderColor: '#EFA63C' }}
          >
            {starters === 'open' && (
              <StartersV24
                onPick={(text) => {
                  setStarters('done')
                  setAsk(text)
                  submitAsk(text)
                }}
                onClose={() => {
                  setStarters('done')
                  window.setTimeout(() => askRef.current?.focus({ preventScroll: true }), 0)
                }}
              />
            )}
            <form onSubmit={askAurelia}>
              <input
                value={ask}
                onChange={(event) => setAsk(event.target.value)}
                placeholder={askPlaceholder}
                ref={askRef}
                onFocus={() => {
                  if (v24 && starters === 'ready' && !ask && feelings.length === 0) {
                    askRef.current?.blur()
                    setStarters('open')
                    return
                  }
                  setAskFocused(true)
                }}
                onBlur={() => setAskFocused(false)}
                aria-label="Ask Aurelia"
                className={`text-style-body-light ${v24 ? 'h-44' : 'h-24'} w-full bg-transparent text-left text-text-primary outline-none placeholder:text-text-secondary`}
              />
              <div className="mt-12 flex items-center justify-end gap-10">
                <button
                  type="button"
                  aria-label="Voice input"
                  onClick={() => gate('/chat', { startVoice: true })}
                  className={`u-press flex ${v24 ? 'size-44' : 'size-36'} items-center justify-center rounded-12 bg-background-elevated text-icon-default`}
                >
                  <Mic size={17} />
                </button>
                <button
                  type="submit"
                  aria-label="Send"
                  className={`u-press flex ${v24 ? 'size-44' : 'size-40'} items-center justify-center rounded-12 bg-icon-default text-icon-inverse`}
                >
                  <ArrowUp size={18} />
                </button>
              </div>
            </form>
          </div>

          {/* v15: before a plan has begun, the way into one sits under the composer, not above the hero (J426). */}
          {member && v15 && (
            <Suspense fallback={null}>
              {v16 ? <StartChoicesV16 /> : <JourneyStartLinkV15 />}
            </Suspense>
          )}

          {v10 && <BriefPlan ask={ask} onStart={() => gate('/chat', { ask: ask.trim() })} />}

          {/* v24 (J537): the chats already had are one tap from where a new one starts. */}
          {v24 && chatCount > 0 && (
            <Link to="/chats" data-v24-create-chats="" data-v24-clear="" className="text-style-body-small u-press mx-auto mt-8 flex min-h-[44px] w-fit items-center gap-6 px-12 text-text-secondary">
              <MessagesSquare size={16} aria-hidden="true" />
              Your chats · {chatCount}
              <ChevronRight size={16} aria-hidden="true" />
            </Link>
          )}

          {/* "How are you feeling?" (U036) — for when the words are the hard
              part. Scrolls sideways on a phone, wraps and centres on desktop. */}
          <div data-pg-section="create.feelings" className={`relative mt-16 text-left lg:text-center ${v16 && v15New ? 'hidden' : ''}`}>
            <p data-v9-hide data-pg="create.feelings.caption" className="text-style-caption text-text-secondary">Not sure how to put it? Start from how you feel.</p>
            <div
              role="group"
              aria-label="How are you feeling?"
              className="-mx-20 mt-10 flex gap-8 overflow-x-auto px-20 pb-4 lg:mx-0 lg:flex-wrap lg:justify-center lg:overflow-visible lg:px-0"
            >
              {FEELINGS.map(({ id, label, icon: Icon }) => {
                const on = feelings.includes(id)
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleFeeling(id)}
                    className={`u-press flex ${v24 ? 'h-44' : 'h-36'} shrink-0 items-center gap-6 whitespace-nowrap rounded-full border px-12 text-[13px] leading-none transition-colors ${
                      on
                        ? 'border-[#EFA63C] bg-[#FFF4E0] text-text-strong'
                        : 'border-border-subtle bg-surface-default text-text-primary'
                    }`}
                  >
                    <Icon size={14} className={on ? 'text-[#E58A1F]' : 'text-text-secondary'} />
                    {label}
                  </button>
                )
              })}
            </div>
            {v13 && feelings.length > 0 && (
              <div
                data-v13-feeling-cta-desktop=""
                className="mt-14 hidden flex-wrap items-center justify-center gap-10 lg:flex"
              >
                <span className="inline-flex items-center gap-8 rounded-full border border-[#EAE2D6] bg-[#FCF8F2] px-14 py-8 text-[13px] text-[#7A6B5C]">
                  <span aria-hidden="true" className="size-6 rounded-full bg-[#E58A1F]" />
                  <span>
                    Starting with{' '}
                    <strong className="font-medium text-[#231910]">{selectedFeelingSummary}</strong>
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => submitAsk()}
                  className="u-press inline-flex h-44 items-center gap-8 rounded-full bg-[#331B04] px-24 text-[14px] font-semibold text-white shadow-sm"
                >
                  <Sparkles size={15} aria-hidden="true" />
                  <span data-pg="create.feelings.cta">Start Session Chat</span>
                </button>
                <button
                  type="button"
                  onClick={clearFeelings}
                  aria-label="Cancel selected feelings"
                  className="u-press inline-flex h-44 items-center rounded-full border border-[#E5DDD0] bg-surface-default px-18 text-[14px] font-medium text-[#6B5A49] transition-colors hover:bg-[#F7F1E7]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </section>

        {v13 && !signedIn && (
          <SignedOutStickyBarV13
            onStart={() => gate(buildChatStateUrl({ state: 'empty', from: 'home' }))}
            audioControl={
              <HomeAmbientToggleV13
                compact
                playing={homeAudioPlaying}
                muted={homeAudioMuted}
                onToggle={toggleHomeAudio}
              />
            }
          />
        )}


        {v13 &&
          feelings.length > 0 &&
          typeof document !== 'undefined' &&
          createPortal(
            <div
              data-v13-feeling-cta=""
              className="fixed inset-x-0 bottom-0 z-50 border-t border-[#EAE2D6] bg-surface-default/95 px-20 pb-[max(14px,env(safe-area-inset-bottom))] pt-12 shadow-[0_-10px_28px_-14px_rgba(51,27,4,0.16)] backdrop-blur-md lg:hidden"
            >
              <div className="mx-auto flex w-full max-w-[402px] flex-col gap-10">
                <div className="flex items-center justify-between gap-12">
                  <div className="flex min-w-0 items-center gap-8">
                    <span aria-hidden="true" className="size-7 shrink-0 rounded-full bg-[#E58A1F]" />
                    <p data-v13-feeling-summary="" className="truncate text-[13px] leading-[18px] text-[#7A6B5C]">
                      Starting with <span className="font-medium text-[#231910]">{selectedFeelingSummary}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={clearFeelings}
                    aria-label="Cancel selected feelings"
                    className="u-press shrink-0 rounded-full px-10 py-4 text-[13px] font-medium text-[#6B5A49] transition-colors hover:bg-[#F5EFE6]"
                  >
                    Cancel
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => submitAsk()}
                  className="u-press flex h-48 w-full items-center justify-center gap-8 rounded-16 bg-[#331B04] text-[15px] font-semibold text-white"
                >
                  <Sparkles size={16} aria-hidden="true" />
                  <span data-pg="create.feelings.cta">Start Session Chat</span>
                </button>
              </div>
            </div>,
            document.body,
          )}

        {/* Ongoing Live Sessions + Quick Start — stacked on mobile (each
            section's own mt-40 does the spacing), side by side on desktop.
            `lg:items-stretch` is a grid default, spelled out because what
            makes the pair actually read as "same height" depends on it: the
            map's own aspect ratio makes it the taller column, and that
            becomes both columns' row height, which Quick Start's section
            (flex-col, its card row at flex-1) then fills rather than leaving
            blank space under a short row of cards. */}
        {member ? (
          // v4 (U051): Create keeps one way to start (Ask) and the
          // conversations in progress. Quick Start's kinds live on as the
          // rotating examples in Ask; visitors still get the cards.
          v13 ? (
            // v13 (U272): your own recent chats, not catalogue sessions.
            <Suspense fallback={null}>
              <RecentChatsV13 />
            </Suspense>
          ) : v24 ? null : (
            // v24 (J524): these rows are catalogue sessions, not the person's conversations; v24 shows nothing invented as theirs.
            <RecentConversations />
          )
        ) : v2 ? (
          <div className="lg:mt-40 [&>section]:lg:mt-0">{quickStartSection}</div>
        ) : (
        <div data-tablet="home-split" className="lg:mt-40 lg:grid lg:grid-cols-2 lg:items-stretch lg:gap-24">
          {/* Ongoing Live Sessions */}
          {liveSection}

          {/* Quick Start */}
          {quickStartSection}
        </div>
        )}
      </div>

      {/* Dark generative wellness banner — full bleed on mobile; on desktop a contained card in the content column.
          Figma frame 402x800, padding 40/20, counterAlign MIN (left-aligned),
          content SPACE_BETWEEN with the card pair bleeding past both edges. */}
      {isEnabled('home.promo') && !member && (
      <section
        className="v2-follow relative mt-16 overflow-hidden bg-[#1B1006] px-20 py-40 text-text-inverse lg:mx-auto lg:mt-40 lg:w-[calc(100%-48px)] lg:max-w-[912px] lg:rounded-[20px] lg:px-48 lg:py-48"
        // Version 2: the glow follows the pointer. Written straight to CSS
        // variables on the element, so moving the mouse never re-renders.
        onPointerMove={
          v2
            ? (event) => {
                const el = event.currentTarget
                const box = el.getBoundingClientRect()
                el.style.setProperty('--mx', `${event.clientX - box.left}px`)
                el.style.setProperty('--my', `${event.clientY - box.top}px`)
                el.style.setProperty('--px', `${((event.clientX - box.left) / box.width - 0.5).toFixed(3)}`)
                el.style.setProperty('--py', `${((event.clientY - box.top) / box.height - 0.5).toFixed(3)}`)
                el.dataset.pointer = 'in'
              }
            : undefined
        }
        onPointerLeave={v2 ? (event) => delete event.currentTarget.dataset.pointer : undefined}
      >
        {v2 && <span aria-hidden="true" className="v2-follow-glow" />}
        {/* The two warm ellipses behind the content (Figma "Ellipse 6/7") —
            a soft drift in opacity and scale so the banner reads as alive
            rather than a flat static glow. Different durations (10s/13s)
            and a delay on the second keep the two out of phase, which is
            what makes it read as ambient rather than a visible pulse. */}
        <span
          className="u-glow-drift pointer-events-none absolute -left-1/3 top-1/3 h-[276px] w-[565px] rounded-full blur-3xl"
          style={{ background: '#ff881b', '--glow-opacity': 0.5 } as CSSProperties}
        />
        <span
          className="u-glow-drift pointer-events-none absolute -right-1/4 bottom-0 h-[326px] w-[557px] rounded-full blur-3xl"
          style={{ background: '#ff881b', '--glow-opacity': 0.35, animationDuration: '13s', animationDelay: '-4s' } as CSSProperties}
        />

        {/* Desktop (lg:) folds the banner into one row instead of three
            stacked blocks: words and CTA on the left, the card pair on the
            right at a smaller --promo-card. The wrapper has no classes below
            lg:, so the mobile banner is the same block flow as before. */}
        <div className="lg:mx-auto lg:grid lg:max-w-[960px] lg:grid-cols-[1fr_440px] lg:items-center lg:gap-x-48">
        <div className="relative mx-auto flex max-w-[362px] flex-col gap-24 lg:max-w-[960px] lg:col-start-1 lg:row-start-1 lg:mx-0 lg:self-end">
          <div className="flex flex-col gap-24">
            <span
              className="text-style-label-regular w-fit rounded-12 px-12 py-8"
              style={{
                border: '1px solid rgba(255,136,27,0.55)',
                background:
                  'linear-gradient(90deg, #ffe682, #ff881b) text',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
                backgroundImage: 'linear-gradient(90deg, #ffe682, #ff881b)',
              }}
            >
              Generative Wellness Care
            </span>

            <div className="flex flex-col gap-8">
              <h2 className="text-style-headline-regular">
                Your Personal
                <br />
                Mindfulness Guide
              </h2>
              <p className="text-style-body">
                Everything you need to reflect, restore, and reset, all in one adaptive app.
              </p>
            </div>
          </div>
        </div>

        {/* Card pair (Figma "Frame 25", 16698:4451). A supplied reference
            screenshot, fitted with `cv2.minAreaRect` on each card's own
            pixels rather than eyeballed, gave both cards the *same* ~30°
            rotation (not a mirrored fan) and a true aspect of 289:458 —
            close to this file's original 180:286, confirming that number
            was right and only the rotation was too shallow (10–12°, not
            ~30°) and the cards too small relative to the frame. */}
        {/* Bleeding past both edges (Figma's own "content SPACE_BETWEEN")
            only reads as dramatic on the 402-wide mobile frame it was drawn
            for. Full-bleed on a wide desktop window means this row centers
            on the *window*, while the text above and below it centers on
            its own 960px column — same centre-point in principle, but the
            text's own left edge sits well left of where the (much wider)
            row's content actually starts, reading as drift rather than
            alignment. Capped and centered with the text column at lg:,
            same as everything else in this banner. */}
        <div
          data-tablet="promo-cards"
          className="relative -mx-20 my-32 flex items-center justify-center gap-48 overflow-hidden lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:my-0 lg:mx-0 lg:max-w-none lg:gap-32 lg:overflow-visible lg:[--promo-card:170px] [--promo-card:clamp(150px,46vw,260px)]"
          style={{
            // width*sin30° + height*cos30° ≈ 1.87× the width is the rotated
            // bounding box height — short of that and the tilted corners
            // clip against this container's own overflow-hidden.
            height: 'calc(var(--promo-card) * 1.9)',
          }}
        >
          <div
            className="relative aspect-[180/286] shrink-0 -rotate-[30deg] overflow-hidden rounded-24 shadow-2xl"
            style={{ width: 'var(--promo-card)' }}
          >
            <CoverImage
              photo="underwater"
              gradient="linear-gradient(160deg, var(--color-info-900), var(--color-neutral-950))"
              width={560}
              height={890}
              scrim={false}
            />
            <PlayGlyph />
          </div>
          <div
            className="relative aspect-[180/286] shrink-0 -rotate-[30deg] overflow-hidden rounded-24 shadow-2xl"
            style={{ width: 'var(--promo-card)' }}
          >
            <CoverImage
              photo="glow"
              gradient="linear-gradient(165deg, #FFD9A8 0%, #FFB25E 45%, #F97B14 100%)"
              width={560}
              height={890}
              scrim={false}
            />
            <PlayGlyph />
          </div>
        </div>

        <div className="relative mx-auto flex max-w-[362px] flex-col gap-24 lg:max-w-[960px] lg:col-start-1 lg:row-start-2 lg:mx-0 lg:mt-24 lg:self-start">
          <p className="text-style-body-small-light text-text-inverse/80">
            Chat with Aurelia to instantly create custom meditations, soundscapes, and breathwork tailored to how you
            feel right now.
          </p>

          <button
            type="button"
            onClick={() => gate('/chat')}
            className="text-style-body flex w-fit items-center gap-12 rounded-16 border border-text-inverse/20 bg-text-inverse/8 px-20 py-12 font-medium text-text-inverse backdrop-blur-sm transition-colors hover:bg-text-inverse/15"
          >
            Start your Journey
            <ArrowRight size={18} />
          </button>
        </div>
        </div>
      </section>
      )}

      <div className="mx-auto max-w-[960px] px-20 lg:px-24">
        {/* The live map is a community signal: Discover holds it in v4. */}
        {v2 && !member && !v5 && <div className="lg:mt-48 [&>section]:lg:mt-0">{liveSection}</div>}
        {v10 && member && !v12 && (
          <Suspense fallback={null}>
            {v11 && isAway() ? <WelcomeBackV11 /> : <NextForYouV10 />}
            {v11 && <RhythmCardV11 className="mt-16" />}
          </Suspense>
        )}
        {/* Recreate from Community */}
        {/* v9 (A93) removed it; U245 brought it back exactly as v8 has it. */}
        {isEnabled('home.community') && (
        <section data-pg-section="create.suggestions" className={identityHints ? 'mt-32' : 'mt-24'}>
          {identityHints ? (
            <div data-v13-suggestions-heading="" data-identity-akp={identityHints.akpCodes.join(',')}>
              <SectionHeaderV13 title={identityHints.suggestionsTitle} caption={identityHints.suggestionsCue} pg="create.suggestions" />
            </div>
          ) : (
            <h2 className="text-style-body text-text-primary">{member ? 'For you, from the community' : 'Recreate from Community'}</h2>
          )}
          <div className="-mx-20 mt-16 flex gap-8 overflow-x-auto px-20 pb-4 lg:-mx-24 lg:px-24">
            {CATEGORY_FILTERS.map((filter) => (
              <Chip
                key={filter}
                // v24 (J524): the count beside a category is an invented figure, so it is not shown there.
                label={v24 ? filter : categoryLabel(filter)}
                roomy={v24}
                active={filter === category}
                onClick={() => setCategory(filter)}
              />
            ))}
          </div>
          <div
            key={category}
            className="u-fade -mx-20 mt-16 flex gap-12 overflow-x-auto px-20 pb-4 lg:-mx-24 lg:px-24"
          >
            {sessionsInCategory(category).map((session) => (
              <SessionGridCard
                key={session.slug}
                session={session}
                guard={gate}
                className="aspect-[228/303] w-[228px] shrink-0"
              />
            ))}
          </div>
        </section>
        )}

        {/* Adaptive Wellness feature grid */}
        {isEnabled('home.adaptive') && !member && (
        <section className="mt-48">
          <span className="inline-block rounded-12 border border-[#D6D6D6] bg-transparent px-16 py-6 text-style-label-regular text-text-primary">
            Adaptive Wellness
          </span>
          <h2 className="mt-16 text-style-headline-regular text-text-primary">
            Aurelia learns your state, and gets better with you.
          </h2>
          <p className="mt-12 text-style-body">
            The more you create, the more Aurelia understands your rhythm. Personalized to you from day one.
          </p>

          <div className="mt-24 grid grid-cols-2 gap-12 lg:grid-cols-3 lg:gap-16">
            {features.map((feature) => (
              <FeatureCard key={feature.title} {...feature} />
            ))}
          </div>
        </section>
        )}

        {/* Closing CTA. The network sits above the card and bleeds to both
            page edges — it is the argument the card then states in words, so
            it is wider than the content column on purpose. */}
        {!member && (
        <section className="mt-24">
          {/* Figma "Frame 34" — the last row of the strength grid, 362 x 164,
              inside the content column. It was full-bleed with a 24 overlap,
              which made it read as a band under the page rather than the last
              card in the list, and left the footer sitting in a gap. The frame
              runs the card flush off the illustration's bottom edge.

              The figure was a hand-drawn SVG approximation of this artwork —
              replaced with the real export, supplied directly. */}
          {/* U035: the same artwork as a live Three.js scene, switched on from
              /__demo ("3D network"). Off, this is the PNG exactly as before. */}
          {isEnabled(NETWORK3D_FLAG) ? (
            <Network3D fallback={aureliaNetwork} motion={isEnabled(NETWORK3D_MOTION_FLAG)} />
          ) : (
            <img src={aureliaNetwork} alt="" className="w-full" />
          )}

          {/* Figma "Frame 45" in the last Section — 223 tall, radius 20, 40
              above and below, 32 between the words and the button and 4
              between the two lines of words.

              The headline is **24 Regular at 120%**, not the 32 semibold this
              was using: that is what made it three lines tall and the card
              nearly twice its height. `text-balance` goes with it — the frame
              breaks after "for", and balancing fought that.

              The side padding is 48, not the frame's stated 20 — at 20 the
              text column was wide enough that `text-balance` still broke
              after "Global" instead, confirmed by testing 20/32/48 directly
              against the reference. */}
          {/* Desktop (lg:) reads as a banner rather than a stacked card:
              words left, button right, and the gradient turns 90° so the
              espresso sits behind the words and the orange behind the
              button. The gradient lives in classes, not an inline style,
              because a style attribute cannot change at a breakpoint. */}
          <div className="relative flex flex-col items-center gap-32 rounded-[20px] bg-[linear-gradient(180deg,#3C2405,#FF881B)] px-48 py-40 text-center text-text-inverse lg:flex-row lg:justify-between lg:gap-48 lg:bg-[linear-gradient(90deg,#3C2405,#FF881B)] lg:px-56 lg:py-48 lg:text-left">
            <div className="flex flex-col gap-4">
              <h2 className="text-[24px] leading-[29px]">Casual Intelligence for Global Community</h2>
              {/* Light *italic* at 14/21 in the frame — the italic is the only
                  one on the page and it was missing entirely. */}
              <p className="text-[14px] font-light italic leading-[21px]">
                Free to start, no credit card required!
              </p>
            </div>
            <button
              type="button"
              onClick={() => gate('/chat')}
              className="u-press text-style-body inline-flex h-44 shrink-0 items-center rounded-12 border border-text-inverse/35 bg-text-inverse/12 px-20 text-text-inverse backdrop-blur-sm transition-colors hover:bg-text-inverse/20"
            >
              Get Started
            </button>
          </div>
        </section>
        )}
        {/* v13 (U281): help and Discover close the page. */}
        {v13 && member && (
          <Suspense fallback={null}>
            <HomeMoreV13 />
          </Suspense>
        )}
      </div>
    </div>
  )
}

/**
 * Create's "Recent" (v4, U051): the drawer's Latest, moved to where you would
 * look for a conversation once the drawer is gone. Each opens its own thread.
 */
function RecentConversations({ numbered = false }: { numbered?: boolean }) {
  const recent = recentSessions()
  const { track, playing } = useAudioPlayer()
  const v24 = useV24()
  return (
    // Below lg only: the desktop sidebar already lists the same three.
    <section className="mt-40 lg:hidden" aria-label="Recent conversations">
      <h2 className="text-style-body text-text-primary">Recent</h2>
      <ul className="mt-16 flex flex-col gap-12">
        {recent.map((session, index) => {
          const isNowPlaying = numbered && track?.slug === session.slug && playing
          return (
            <li key={session.slug}>
              <Link to={`/chat/${session.slug}`} className={`u-press flex items-center gap-12 ${v24 ? 'min-h-[44px]' : ''}`}>
                {numbered && (
                  <span
                    data-track-number={index + 1}
                    data-track-playing={isNowPlaying ? 'true' : undefined}
                    className={`flex w-20 shrink-0 items-center justify-end text-[13px] font-medium tabular-nums ${
                      isNowPlaying ? 'text-[#E58A1F]' : 'text-text-secondary'
                    }`}
                  >
                    {isNowPlaying ? <Play size={12} fill="currentColor" aria-label="Now playing" /> : index + 1}
                  </span>
                )}
                <PhotoCircle
                  photo={session.photo}
                  size={40}
                  gradient="conic-gradient(from 180deg, var(--color-blue-300), var(--color-gold-300), var(--color-blue-300))"
                />
                <span className="flex min-w-0 flex-1 flex-col gap-2 text-left">
                  <span
                    className={`text-style-body-small truncate ${
                      isNowPlaying ? 'font-medium text-[#8A5A1E]' : 'text-text-primary'
                    }`}
                  >
                    {session.title}
                  </span>
                  <span className="text-style-caption truncate text-text-secondary">{session.author}</span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}


/** v10 (U261): the plan for what is typed, once it reads as a sentence. */
function BriefPlan({ ask, onStart }: { ask: string; onStart: () => void }) {
  const brief = useDeferredValue(ask.trim())
  if (brief.split(/\s+/).length < 3) return null
  return (
    <Suspense fallback={null}>
      <FlipPlanCardV10 brief={brief} onStart={onStart} />
    </Suspense>
  )
}
