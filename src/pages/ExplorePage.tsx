import { ArrowRight, Clock, Menu, Play, Podium, Sparkles, Users } from 'lucide-react'
import { JourneyCard } from '../components/journeys/JourneyCard'
import { STORIES } from '../lib/journeys'
import { RELEASES } from '../versions/releases'
import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useV12 } from '../v12/useV12'
import { DiscoverHeroV13 } from '../v13/DiscoverHeroV13'
import { DiscoverSearchBarV13 } from '../v13/DiscoverSearchBarV13'
import { resolveIdentityAkpHints } from '../v13/identityAkp'
import { useV13 } from '../v13/useV13'
import { useV24 } from '../v24/useV24'
import { DiscoverSwitchV24 } from '../v24/DiscoverSwitchV24'
import { asLayout } from '../v24/discoverLab'
import { setLook, useLook } from '../v24/look'
import { useV23 } from '../v23/useV23'
import { DiscoverHeroVideoV13 } from '../v13/DiscoverHeroVideoV13'
import { Link } from 'react-router-dom'
import liveSessionsMap from '../assets/live-sessions-map.png'
import { isV9Branch, useUiVersion } from '../versions/useUiVersion'
import { PageMeta } from '../components/PageMeta'
import { Chip } from '../components/ui/Chip'
import { CountUp } from '../components/ui/CountUp'
import { CoverImage } from '../components/ui/CoverImage'
import { PhotoCircle } from '../components/ui/PhotoCircle'
import { SessionGridCard } from '../components/ui/SessionGridCard'
import { useFeatureFlags } from '../demo/FeatureFlags'
import { useDrawer } from '../layouts/DrawerContext'
import { QUICK_STARTS, standInFor } from '../lib/quickStart'
import { trustedCreators } from '../lib/people'
import type { CategoryFilter, Shelf } from '../lib/sessions'
import { CATEGORY_FILTERS, categoryLabel, findSession, sessionsOnShelf } from '../lib/sessions'
import { CategorySheet } from '../components/ui/CategorySheet'
import { CoinMark, CoinPill } from '../components/ui/CoinPill'
import { CHALLENGES } from '../lib/challenges'
import type { ChallengeRecord } from '../lib/challenges'

/**
 * Sessions — the browse surface behind the Sessions nav item.
 *
 * Home argues for the product; this page is what you use once you are in it.
 * No marketing: a banner for the one thing to press today, then shelves —
 * quick starts, what is live now, what the community made, who to follow, the
 * running challenge, and two ranked shelves.
 */

const TRUSTED_CREATORS = trustedCreators()

/** Live activity dot coordinates on `live-sessions-map.png`, in % of the card. */
const LIVE_DOTS: readonly [number, number][] = [
  [32.8, 12.1], [64.8, 16.9], [85.2, 18.8], [51.7, 19.7], [24.1, 20.6], [74.3, 23.0],
  [49.1, 26.6], [27.7, 28.7], [58.2, 30.6], [44.5, 34.9], [66.6, 35.1], [75.0, 41.6],
  [32.8, 43.5], [53.2, 43.4], [80.1, 50.6], [51.7, 52.9], [31.3, 56.8],
]

// v12 round six/seven: the composer that docks above the tab bar as the page scrolls, and the editorial Discover surface (lazy, staging only).
const ComposerV12 = lazy(() => import('../v12/ComposerV12'))
const DiscoverV12 = lazy(() => import('../v12/DiscoverV12'))
// v24 (J545): two designs of this page, for review.
const DiscoverVariantsV24 = lazy(() => import('../v24/DiscoverVariantsV24'))

/**
 * Sessions in progress. The only shelf that carries a progress bar, because it
 * is the only one where "how far in am I" is the reason you came back — the
 * rest are things you have not started.
 */
const AVATAR_RING = 'conic-gradient(from 200deg, var(--color-gold-300), var(--color-blue-300), var(--color-gold-300))'

const recentlyPlayed: { slug: string; minutes: number; progress: number }[] = [
  { slug: 'inner-frequency', minutes: 5, progress: 0.62 },
  { slug: 'quiet-space', minutes: 9, progress: 0.28 },
  { slug: 'rainy-mind', minutes: 14, progress: 0.81 },
]

/**
 * The three facts the design puts on the challenge card, read off the
 * challenge rather than written out.
 *
 * All three were hard-coded — "250 pts", "2.3k joined", "30 days" — beside a
 * hard-coded title, summary, cover and slug.
 *
 * The points stat uses the app's own coin mark, not a generic lucide glyph —
 * the frame calls it `icon-token`, the same asset `CoinPill` draws its
 * balance beside everywhere else.
 */
function challengeStats(challenge: ChallengeRecord) {
  return [
    { icon: CoinMark, label: `${challenge.points} pts` },
    // "0 joined" is a fact worth printing on a challenge that just opened.
    { icon: Users, label: `${challenge.joined} joined` },
    { icon: Clock, label: `${challenge.totalDays} days` },
  ]
}

/** A playground copy key from a heading (U288): "Trusted Creators" → "trusted-creators". */
const pgSlug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** Section heading, optionally with a link on the right. */
function SectionHeader({
  title,
  seeAllTo,
  action = 'See All',
  onAction,
}: {
  title: string
  seeAllTo?: string
  action?: string
  /** Handles the action in place, for the ones that open a sheet rather than
   *  navigate. Wins over seeAllTo when both are given. */
  onAction?: () => void
}) {
  return (
    <div className="flex items-baseline justify-between gap-16">
      <h2 data-pg={`discover.${pgSlug(title)}.title`} className="text-style-title text-text-primary">{title}</h2>
      {onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="u-tap text-style-label shrink-0 whitespace-nowrap text-text-brand"
        >
          {action}
        </button>
      ) : (
        seeAllTo && (
          <Link to={seeAllTo} className="u-tap text-style-label shrink-0 whitespace-nowrap text-text-brand">
            {action}
          </Link>
        )
      )}
    </div>
  )
}

/** A session you are part-way through. */
function RecentCard({ slug, minutes, progress }: { slug: string; minutes: number; progress: number }) {
  const session = findSession(slug)
  if (!session) return null
  return (
    <article className="relative h-[150px] w-[236px] shrink-0 overflow-hidden rounded-16 p-12 text-text-inverse">
      <CoverImage photo={session.photo} gradient={session.gradient} width={480} height={300} />
      <Link
        to={`/play/${session.slug}`}
        state={{ origin: 'community' }}
        aria-label={`Resume ${session.title}`}
        className="absolute inset-0 z-10"
      />
      <span className="relative flex size-32 items-center justify-center rounded-full bg-white/25 text-text-inverse backdrop-blur-sm">
        <Play size={14} fill="currentColor" />
      </span>
      {/* CoverImage's own scrim darkens the whole photo; this is the extra
          frosted panel behind just the text block, same treatment as
          `SessionGridCard`. Without it, a bright photo (like the cyan half
          here) leaves the title and author line low-contrast. */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 top-80 bg-gradient-to-t from-black/55 via-black/35 to-transparent backdrop-blur-sm"
        style={{
          maskImage: 'linear-gradient(to top, black 60%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to top, black 60%, transparent 100%)',
        }}
      />
      <div className="absolute bottom-14 left-12 right-12">
        <p className="text-style-body-small truncate font-semibold drop-shadow">{session.title}</p>
        <div className="mt-4 flex items-center justify-between gap-8">
          <span className="flex min-w-0 items-center gap-6">
            <PhotoCircle photo={session.authorPhoto} size={16} gradient={AVATAR_RING} alt="" />
            <span className="text-style-caption truncate opacity-90">{session.author}</span>
          </span>
          <span className="text-style-caption flex shrink-0 items-center gap-4 opacity-90">
            <Clock size={11} /> {minutes} mins
          </span>
        </div>
      </div>
      {/* How far in you are, pinned to the card's bottom edge. */}
      <span className="absolute bottom-0 left-0 right-0 h-4 bg-white/25">
        <span
          className="block h-full rounded-r-full"
          style={{ width: `${Math.round(progress * 100)}%`, background: '#FF881B' }}
        />
      </span>
    </article>
  )
}

/**
 * Horizontal shelf of community cards, used by three sections.
 *
 * `category` is what the chip row sets. Keying the rail on it restarts the
 * entrance animation, so a filter change reads as the list being replaced
 * rather than cards silently swapping underneath the chips.
 */
/** Concise 2-word specialty subtitle for Trusted Creators in Design v13 Discover. */
function creatorSpecialty(categories: readonly string[]): string {
  const unique = [...new Set(categories)]
  if (unique.includes('Sleep') && unique.includes('Calm')) return 'Sleep & calm'
  if (unique.includes('Sleep')) return 'Deep sleep'
  if (unique.includes('Calm') && unique.includes('Meditations')) return 'Somatic calm'
  if (unique.includes('Music')) return 'Soundscapes'
  if (unique.includes('Energy')) return 'Focus & energy'
  if (unique.includes('Meditations')) return 'Mindfulness'
  return unique[0] ?? 'Guided audio'
}

function SessionShelf({
  shelf,
  category = 'All',
  inlinePreview = false,
}: {
  shelf: Shelf
  category?: CategoryFilter
  inlinePreview?: boolean
}) {
  const sessions = sessionsOnShelf(shelf, category)

  if (sessions.length === 0) {
    return (
      <p className="text-style-body-small mt-16 text-text-secondary">
        Nothing in {categoryLabel(category)} yet — try another category.
      </p>
    )
  }

  return (
    <div
      key={category}
      className="u-fade -mx-20 mt-16 flex gap-12 overflow-x-auto px-20 pb-4 lg:-mx-24 lg:px-24"
    >
      {sessions.map((session) => (
        <SessionGridCard
          key={session.slug}
          session={session}
          inlinePreview={inlinePreview}
          className="aspect-[228/303] w-[228px] shrink-0"
        />
      ))}
    </div>
  )
}

export function ExplorePage() {
  const { openDrawer } = useDrawer()
  const { isEnabled } = useFeatureFlags()
  const [category, setCategory] = useState<CategoryFilter>('All')
  const [categoriesOpen, setCategoriesOpen] = useState(false)
  const challenge = CHALLENGES[0]
  // v4 (U051): Explore is the Discover tab — other people's work. Quick Start
  // (starting your own) lives in Create, and Recently played (your history)
  // in Me → Library.
  const ui = useUiVersion()
  const v4 = ui >= 4
  // v9 (simplicity): one hero, real stories, one shelf. Fewer cards per screen.
  const v9 = isV9Branch(ui) && RELEASES.uiV9
  const name = v4 ? 'Discover' : 'Explore'
  const v12 = useV12()
  const v13 = useV13()
  // v23 (J522): design 8 with the film in the hero card (the poster shows both eyes).
  const v23 = useV23()
  const v24 = useV24()
  const layout = asLayout(useLook().discover)
  // v24 (J542): a variant takes the place of the page's sections; the header and the switcher stay.
  const variant = v24 && layout !== 'now' ? layout : null
  const desk = ui === 17 || ui === 18 || ui === 19 || ui === 20 || ui === 21 || ui === 22
  const identityHints = v13 ? resolveIdentityAkpHints() : null

  // U056: the header follows the page down (Eugene: "This header has to
  // follow as you scroll down"). At rest it stays clear over the gradient
  // band, exactly as before; once something scrolls under it, it takes the
  // shared `.u-sticky-top` frosted background so it stays readable.
  const sentinel = useRef<HTMLDivElement>(null)
  const [stuck, setStuck] = useState(false)
  useEffect(() => {
    const el = sentinel.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--staging-bar')) || 0
    const observer = new IntersectionObserver(([entry]) => setStuck(!entry.isIntersecting), {
      rootMargin: `-${bar}px 0px 0px 0px`,
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // The old band was a 122px box (from -30px below lg) that the header sat
  // in, so the hero landed 92px (lg: 122px) below the page top whatever the
  // header's height — which varies, since the menu button is hidden on lg
  // and in v4+. The spacer makes up the same difference.
  const header = useRef<HTMLDivElement>(null)
  const [gap, setGap] = useState(16)
  useLayoutEffect(() => {
    const el = header.current
    if (!el) return
    const wide = window.matchMedia('(width >= 64rem)')
    const measure = () => setGap(Math.max(0, (wide.matches ? 122 : 92) - el.offsetHeight))
    measure()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    observer?.observe(el)
    wide.addEventListener('change', measure)
    return () => {
      observer?.disconnect()
      wide.removeEventListener('change', measure)
    }
  }, [])

  if (v12) {
    const dark = v12.variant === 2 || v12.variant === 4
    return (
      <>
        <PageMeta
          title={name}
          description="Browse curated sessions, stories, and ways into your practice."
        />
        <Suspense fallback={<div className="min-h-dvh" />}>
          <DiscoverV12
            composer={
              <ComposerV12
                tone={dark ? 'dark' : 'light'}
                title="Looking for something? Say it in your words."
              />
            }
          />
        </Suspense>
      </>
    )
  }

  return (
    <div
      data-desk="library"
      className={
        v13
          ? 'relative -mb-72 -mt-[30px] min-h-dvh overflow-x-clip pb-[112px] pt-[30px] lg:mb-0 lg:mt-0 lg:pb-48 lg:pt-0'
          : 'relative pb-48'
      }
      style={
        v13
          ? { background: 'linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 68%, #FFF1DB 100%)' }
          : undefined
      }
    >
      <PageMeta
        title={name}
        description={
          RELEASES.challenges
            ? 'Browse sessions by category, discover trusted creators, and join a monthly challenge.'
            : 'Browse sessions by category and discover trusted creators.'
        }
      />
      {v13 ? (
        <div
          aria-hidden="true"
          data-v13-discover-glow=""
          className="pointer-events-none absolute -top-64 left-1/2 size-252 -translate-x-1/4 rounded-full"
          style={{
            background: 'radial-gradient(circle, #FFE682 0%, #FFB25E 55%, rgba(255,230,130,0) 100%)',
            opacity: 0.55,
            filter: 'blur(80px)',
          }}
        />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-[30px] h-[122px] lg:top-[0px]"
          style={{ background: 'linear-gradient(180deg, rgba(255,230,130,0.6), rgba(255,255,255,0))' }}
        />
      )}
      <div ref={sentinel} aria-hidden="true" className="h-0" />
        <div
          ref={header}
          className={`u-sticky-top flex items-center justify-between gap-12 px-20 py-16 lg:px-[max(24px,calc((100%-960px)/2+24px))] ${
            // v24 (J545): the stuck bar is solid. At 80% with a blur, titles scrolling under it showed through the page's title.
            stuck ? (v24 ? 'bg-background-default!' : '') : 'bg-transparent! backdrop-blur-none! [backdrop-filter:none]!'
          }`}
        >
          <div className="flex items-center gap-8">
            <button
              type="button"
              aria-label="Open menu"
              onClick={openDrawer}
              className="flex size-44 items-center justify-center rounded-12 bg-surface-default text-icon-default shadow-sm lg:hidden"
            >
              <Menu size={20} />
            </button>
            <h1 data-pg="discover.title" className="text-style-title-large text-text-primary">
              {/* v17 and v18: the desktop sidebar says Library, so the page does too. The phone is unchanged. */}
              {ui >= 19 && ui <= 22 ? 'Library' : desk ? <><span className="lg:hidden">{name}</span><span className="hidden lg:inline">Library</span></> : name}
            </h1>
          </div>
          <div className="flex shrink-0 items-center gap-8">
          <CoinPill points="1,323" className="shadow-sm" />
          </div>
        </div>
      <div aria-hidden="true" style={{ height: gap }} />

      <div className="mx-auto max-w-[960px] px-20 lg:px-24">
        {v24 && (
          <DiscoverSwitchV24
            value={layout}
            onChange={(id) => setLook({ discover: id })}
          />
        )}
        {variant && (
          <Suspense fallback={<div className="min-h-[640px]" />}>
            <DiscoverVariantsV24 variant={variant} />
          </Suspense>
        )}
        {!variant && (<>
        {v13 && <DiscoverSearchBarV13 />}

        {/* Hero video banner — the one thing the app wants you to press today. */}
        {isEnabled('sessions.hero') && v13 && <DiscoverHeroV13 />}
        {isEnabled('sessions.hero') && v23 && <DiscoverHeroVideoV13 />}
        {isEnabled('sessions.hero') && !v13 && !v23 && (
        <Link
          to="/chat"
          aria-label="Play today’s session"
          data-tablet="explore-hero"
          className="relative block aspect-[362/244] w-full overflow-hidden rounded-[20px]"
        >
          <CoverImage
            photo="bloom"
            gradient="linear-gradient(160deg, var(--color-info-900), var(--color-danger-500))"
            width={760}
            height={420}
            scrim={false}
          />
          <span className="absolute left-1/2 top-1/2 flex size-56 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 backdrop-blur-sm">
            <span
              className="ml-2 size-0"
              style={{
                borderTop: '10px solid transparent',
                borderBottom: '10px solid transparent',
                borderLeft: '15px solid rgba(0,0,0,0.8)',
              }}
            />
          </span>
        </Link>
        )}

        {isEnabled('sessions.quickStart') && !v4 && (
          <section className="mt-32">
            <SectionHeader title="Quick Start" />
            <div className="-mx-20 mt-16 flex gap-16 overflow-x-auto px-20 pb-4 lg:-mx-24 lg:px-24">
              {QUICK_STARTS.map((card) => {
                const preview = standInFor(card)
                return (
                  <div
                    key={card.id}
                    className="relative h-[160px] w-[236px] shrink-0 overflow-hidden rounded-16 p-12 text-text-inverse"
                  >
                    <CoverImage photo={card.photo} gradient={card.gradient} width={480} height={320} />

                    {/* Two ways in, and they are different: play the catalogue
                        stand-in as a preview of this kind of session, or open
                        chat and build your own from it. */}
                    <div className="relative flex items-center justify-between gap-8">
                      {preview && (
                        <Link
                          to={`/play/${card.plays}`}
                          aria-label={`Play ${card.title} preview`}
                          className="u-press flex size-32 shrink-0 items-center justify-center rounded-full bg-white/25 text-text-inverse backdrop-blur-sm"
                        >
                          <Play size={14} fill="currentColor" />
                        </Link>
                      )}
                      <Link
                        to="/chat"
                        // The card's own id, so the cockpit opens on this kind
                        // of session rather than on whatever was last in it.
                        // `fresh` is implied by `start` — the chat page clears
                        // before seeding — but stating both keeps the intent
                        // readable at the link.
                        state={{ start: card.id, fresh: true }}
                        className="text-style-label u-press flex h-30 items-center gap-6 whitespace-nowrap rounded-full bg-surface-default/90 px-12 text-text-primary"
                      >
                        <Sparkles size={13} /> Create
                      </Link>
                    </div>

                    <div className="absolute bottom-12 left-12 right-12">
                      <p className="text-style-body-small truncate font-semibold drop-shadow">{card.title}</p>
                      <p className="text-style-caption truncate opacity-90">{card.subtitle}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {RELEASES.personalJourneys && (
          <section data-pg-section="discover.journeys" className="mt-32">
            <SectionHeader title={v9 ? 'Stories' : 'Personal Journeys'} seeAllTo="/journeys" />
            <div className="-mx-20 mt-16 flex gap-16 overflow-x-auto px-20 pb-4 lg:-mx-24 lg:px-24">
              {STORIES.map((story) => (
                <JourneyCard key={story.slug} story={story} />
              ))}
            </div>
          </section>
        )}

        {isEnabled('sessions.liveSessions') && !v9 && !v24 && (
          <section data-pg-section="discover.live" className="mt-32" data-v13-live-sessions={v13 ? '' : undefined}>
            <div className="flex items-center justify-between gap-12">
              <SectionHeader title="Ongoing Live Sessions" />
              {v13 && (
                <span className="inline-flex shrink-0 items-center gap-6 rounded-full border border-[#EFA63C]/40 bg-[#FFF8EA] px-10 py-4 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8A5A1E]">
                  <span aria-hidden="true" className="relative flex size-8">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#34A853] opacity-60" />
                    <span className="relative inline-flex size-8 rounded-full bg-[#34A853]" />
                  </span>
                  Live now
                </span>
              )}
            </div>
            {/* The asset's own gradient margin above and below the dot-map
                (28% top, 22.5% bottom) is the design, not slack to crop out
                — cover shows it at exactly zero crop because the card and
                the image share the same aspect ratio. */}
            <div
              className="relative mx-auto mt-16 flex aspect-[362/320] w-full max-w-[440px] lg:aspect-auto lg:h-[440px] lg:max-w-none lg:bg-[position:center_56%] flex-col justify-end overflow-hidden rounded-24 bg-cover bg-center px-20 pb-20 pt-40"
              style={{ backgroundImage: `url(${liveSessionsMap})` }}
            >
              {v13 && (
                <span aria-hidden="true" className="pointer-events-none absolute inset-0">
                  {LIVE_DOTS.map(([x, y], index) => (
                    <span
                      key={index}
                      className="v2-live-dot"
                      style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(index * 0.37) % 2.8}s` }}
                    />
                  ))}
                </span>
              )}
              <div className="relative z-10 flex gap-12">
                {[
                  { label: 'People', value: 87000 },
                  { label: 'Today', value: 20000 },
                  { label: 'Now', value: 50, live: true },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="flex-1 rounded-16 bg-surface-default/25 py-12 text-center backdrop-blur-sm"
                  >
                    <p className="text-style-title-large flex items-center justify-center gap-6 text-text-inverse">
                      {v13 && stat.live && (
                        <span aria-hidden="true" className="inline-block size-8 rounded-full bg-[#4ADE80] shadow-[0_0_8px_rgba(74,222,128,0.9)]" />
                      )}
                      <CountUp value={stat.value} />
                    </p>
                    <p className="text-style-caption text-text-inverse">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {!v4 && (
        <section className="mt-32">
          <SectionHeader title="Recently Played" seeAllTo="/see-all/picked" />
          <div className="-mx-20 mt-16 flex gap-12 overflow-x-auto px-20 pb-4 lg:-mx-24 lg:px-24">
            {recentlyPlayed.map((item) => (
              <RecentCard key={item.slug} {...item} />
            ))}
          </div>
        </section>
        )}

        {isEnabled('sessions.community') && !v9 && (
          <section data-pg-section="discover.community" className="mt-32">
            <SectionHeader
              title="Recreate from Community"
              seeAllTo="/see-all/community"
              action="All Categories"
              onAction={() => setCategoriesOpen(true)}
            />
            <div className="-mx-20 mt-16 flex gap-8 overflow-x-auto px-20 pb-4 lg:-mx-24 lg:px-24">
              {CATEGORY_FILTERS.map((filter) => (
                <Chip
                  key={filter}
                  label={v24 ? filter : categoryLabel(filter)}
                  active={filter === category}
                  onClick={() => setCategory(filter)}
                />
              ))}
            </div>
            <SessionShelf shelf="community" category={category} inlinePreview={v13} />
          </section>
        )}

        {isEnabled('sessions.creators') && !v9 && (
          <section data-pg-section="discover.creators" className="mt-32" data-v13-trusted-creators={v13 ? '' : undefined}>
            <SectionHeader title="Trusted Creators" />
            <div className="-mx-20 mt-16 flex gap-16 overflow-x-auto px-20 pb-4 lg:-mx-24 lg:px-24">
              {/* Real people, counted rather than claimed. The shelf used to name
                  four, two of whom were in no session at all — so tapping them
                  could only ever go nowhere. */}
              {TRUSTED_CREATORS.map((creator) => (
                <Link
                  key={creator.slug}
                  to={`/profile/${creator.slug}`}
                  className="u-press flex w-[92px] shrink-0 flex-col items-center gap-6 text-center"
                >
                  <PhotoCircle
                    photo={creator.photo}
                    size={72}
                    gradient="conic-gradient(from 200deg, var(--color-gold-300), var(--color-blue-300), var(--color-gold-300))"
                    alt={creator.name}
                  />
                  <span className="w-full min-w-0">
                    <span className="text-style-body-small block w-full truncate font-medium text-text-primary">{creator.name}</span>
                    {v13 && (
                      <span
                        data-v13-creator-specialty=""
                        className="mt-1 block w-full truncate text-[11px] text-[#8A7C6D]"
                      >
                        {creatorSpecialty(creator.sessions.map((s) => s.category))}
                      </span>
                    )}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {RELEASES.challenges && isEnabled('sessions.challenge') && (
          <section data-pg-section="discover.challenge" className="mt-32">
            {/* One challenge, one card — the frame has no shelf here, unlike
                every other row on this page. "Monthly Challenge!" is always
                singular to match; the running challenge is CHALLENGES[0]. */}
            <SectionHeader title="Monthly Challenge!" />
            {challenge && (
              <div className="relative mt-16 flex aspect-[362/240] w-full flex-col justify-end overflow-hidden rounded-24 p-16 text-text-inverse lg:aspect-auto lg:h-[320px] lg:p-24">
                <CoverImage photo={challenge.photo} gradient={challenge.gradient} width={760} height={520} />
                {/* The whole card opens the challenge; Join sits above it. */}
                <Link
                  to={`/challenge/${challenge.slug}`}
                  aria-label={`Open the ${challenge.title} challenge`}
                  className="absolute inset-0 z-10"
                />
                <span className="absolute left-16 top-16 z-20 flex size-44 items-center justify-center rounded-full bg-surface-default/20 text-text-inverse backdrop-blur-sm">
                  <Podium size={20} />
                </span>
                <Link
                  to={`/challenge/${challenge.slug}`}
                  className="text-style-label absolute right-16 top-16 z-20 flex h-32 items-center gap-6 whitespace-nowrap rounded-12 bg-surface-default/90 px-12 text-text-primary"
                >
                  {challenge.endsInDays <= 0 ? 'View Winners' : 'Join'}
                  <ArrowRight size={13} />
                </Link>

                <p className="text-style-title relative">{challenge.title}</p>
                <p className="text-style-body-small relative mt-4 opacity-90">{challenge.summary}</p>
                <div className="relative mt-14 flex flex-wrap gap-8">
                  {challengeStats(challenge).map((stat) => {
                    const Icon = stat.icon
                    return (
                      <span
                        key={stat.label}
                        className="text-style-caption inline-flex h-28 items-center gap-6 whitespace-nowrap rounded-8 bg-surface-default/20 px-12 backdrop-blur-sm"
                      >
                        <Icon size={12} />
                        {stat.label}
                      </span>
                    )
                  })}
                </div>
              </div>
            )}
          </section>
        )}

        {isEnabled('sessions.picked') && (
          <section data-pg-section="discover.picked" className="mt-32">
            {v13 && identityHints && (
              <p
                data-v13-discover-identity=""
                className="mb-4 text-[12px] font-medium text-[#8A5A1E]"
              >
                {identityHints.suggestionsTitle}
              </p>
            )}
            <SectionHeader title={v9 ? 'For you' : 'Picked for You'} seeAllTo="/see-all/picked" />
            <SessionShelf shelf="picked" inlinePreview={v13} />
          </section>
        )}

        {isEnabled('sessions.impact') && !v9 && (
          <section data-pg-section="discover.impact" className="mt-32">
            <SectionHeader title="Sessions with Biggest Impact" seeAllTo="/see-all/impact" />
            <SessionShelf shelf="impact" inlinePreview={v13} />
          </section>
        )}
        </>)}
      </div>

      {categoriesOpen && (
        <CategorySheet
          selected={category}
          onSelect={setCategory}
          onClose={() => setCategoriesOpen(false)}
        />
      )}
    </div>
  )
}
