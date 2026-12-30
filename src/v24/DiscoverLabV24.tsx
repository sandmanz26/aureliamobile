import { Play, Repeat2, Search, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useRecreateTarget } from '../chat/recreate'
import { Chip } from '../components/ui/Chip'
import { CoverImage } from '../components/ui/CoverImage'
import { PhotoCircle } from '../components/ui/PhotoCircle'
import { SessionGridCard } from '../components/ui/SessionGridCard'
import { trustedCreators } from '../lib/people'
import type { CategoryFilter, SessionRecord } from '../lib/sessions'
import { CATEGORY_FILTERS, PUBLISHED_SESSIONS, sessionsInCategory } from '../lib/sessions'
import { NEEDS, SHORT_MINUTES, forHour, matches, type DiscoverLayout } from './discoverLab'

/**
 * Discover on design 24, four layouts for review (J539). Each uses the catalogue as it is and design 8's tokens,
 * text styles and parts. Nothing invented is shown: no play or recreate counts (v24's rule).
 */

const RING = 'conic-gradient(from 200deg, var(--color-gold-300), var(--color-blue-300), var(--color-gold-300))'
const SHELF = '-mx-20 mt-16 flex gap-12 overflow-x-auto px-20 pb-4 lg:-mx-24 lg:px-24'
const row = 'min-h-[44px]'

const Heading = ({ children }: { children: string }) => <h2 className="text-style-title text-text-primary">{children}</h2>

function Chips({ value, onChange }: { value: CategoryFilter; onChange: (c: CategoryFilter) => void }) {
  return (
    <div className="-mx-20 flex gap-8 overflow-x-auto px-20 pb-4 lg:-mx-24 lg:px-24">
      {CATEGORY_FILTERS.map((f) => (
        <Chip key={f} roomy label={f} active={f === value} onClick={() => onChange(f)} />
      ))}
    </div>
  )
}

function Shelf({ sessions }: { sessions: SessionRecord[] }) {
  return (
    <div className={SHELF}>
      {sessions.map((s) => (
        <SessionGridCard key={s.slug} session={s} className="aspect-[228/303] w-[228px] shrink-0" />
      ))}
    </div>
  )
}

function Grid({ sessions }: { sessions: SessionRecord[] }) {
  return (
    <div className="mt-16 grid grid-cols-2 gap-12 lg:grid-cols-4">
      {sessions.map((s) => (
        <SessionGridCard key={s.slug} session={s} />
      ))}
    </div>
  )
}

function Makers() {
  return (
    <section className="mt-32">
      <Heading>People who make these</Heading>
      <div className="-mx-20 mt-16 flex gap-16 overflow-x-auto px-20 pb-4 lg:-mx-24 lg:px-24">
        {trustedCreators().map((c) => (
          <Link key={c.slug} to={`/profile/${c.slug}`} className={`${row} flex w-[92px] shrink-0 flex-col items-center gap-6 text-center`}>
            <PhotoCircle photo={c.photo} size={72} gradient={RING} alt={c.name} />
            <span className="text-style-body-small block w-full truncate font-medium text-text-primary">{c.name}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}

/** Play and Recreate as two buttons with words, under the picture, not over it. */
function Actions({ session }: { session: SessionRecord }) {
  const recreate = useRecreateTarget(session)
  return (
    <div className="mt-12 flex gap-8">
      <Link to={`/play/${session.slug}`} state={{ origin: 'community' }} className="v8-cta text-style-label flex min-h-[44px] flex-1 items-center justify-center gap-6 rounded-12 bg-button-primary-background px-16 text-button-primary-text">
        <Play size={14} fill="currentColor" aria-hidden="true" /> Play
      </Link>
      <Link to={recreate.to} state={recreate.state} className="text-style-label flex min-h-[44px] flex-1 items-center justify-center gap-6 rounded-12 border border-border-default px-16 text-text-primary">
        <Repeat2 size={14} aria-hidden="true" /> Recreate
      </Link>
    </div>
  )
}

const meta = (s: SessionRecord) => `${s.author} · ${s.minutes} min · ${s.category}`

/** 1 · By need: one question, five answers, then only what fits. */
function ByNeed() {
  const [need, setNeed] = useState<CategoryFilter>('All')
  const picked = NEEDS.find((n) => n.category === need)
  return (
    <>
      <p className="text-style-title-large text-text-primary">What do you need right now?</p>
      <div className="mt-16 grid grid-cols-2 gap-12 lg:grid-cols-5">
        {NEEDS.map((n, i) => {
          const cover = sessionsInCategory(n.category)[0]
          const on = n.category === need
          return (
            <button
              key={n.category}
              type="button"
              aria-pressed={on}
              data-v24-need={n.category}
              onClick={() => setNeed(on ? 'All' : n.category)}
              className={`relative flex min-h-[112px] flex-col justify-end overflow-hidden rounded-16 p-12 text-left text-text-inverse ${i === NEEDS.length - 1 ? 'col-span-2 lg:col-span-1 ' : ''}${on ? 'ring-2 ring-interactive-primary ring-offset-2' : ''}`}
            >
              {cover && <CoverImage photo={cover.photo} gradient={cover.gradient} width={360} height={240} />}
              <span className="text-style-body relative font-semibold">{n.label}</span>
              <span className="text-style-caption relative opacity-90">{n.line}</span>
            </button>
          )
        })}
      </div>
      <section className="mt-32">
        <Heading>{picked ? `For "${picked.label}"` : 'Or start with one of these'}</Heading>
        {picked ? <Grid sessions={sessionsInCategory(picked.category)} /> : <Shelf sessions={PUBLISHED_SESSIONS.filter((s) => s.shelves.includes('picked'))} />}
      </section>
      <Makers />
    </>
  )
}

/** 2 · Feed: one large card at a time; what it is and who made it are read before anything is tapped. */
function Feed() {
  const [category, setCategory] = useState<CategoryFilter>('All')
  return (
    <>
      <Chips value={category} onChange={setCategory} />
      <div key={category} className="u-fade mt-16 grid gap-32 lg:grid-cols-2 lg:gap-24">
        {sessionsInCategory(category).map((s) => (
          <article key={s.slug} data-v24-feed-card="">
            <Link to={`/session/${s.slug}`} aria-label={`Open ${s.title}`} className="relative block aspect-[16/10] min-h-[44px] overflow-hidden rounded-24">
              <CoverImage photo={s.photo} gradient={s.gradient} width={760} height={480} scrim={false} />
            </Link>
            <h3 className="text-style-title mt-12 text-text-primary">{s.title}</h3>
            <p className="text-style-body-small mt-4 line-clamp-2 text-text-secondary">{s.summary}</p>
            <p className="text-style-caption mt-8 flex items-center gap-6 text-text-secondary">
              <PhotoCircle photo={s.authorPhoto} size={20} gradient={RING} alt="" />
              {meta(s)}
            </p>
            <Actions session={s} />
          </article>
        ))}
      </div>
    </>
  )
}

/** 3 · Search: a field, the categories, and a tight list. The whole catalogue on about two screens. */
function Find() {
  const [typed, setTyped] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('All')
  const found = sessionsInCategory(category).filter((s) => matches(s, typed))
  return (
    <>
      <label className="flex min-h-[48px] items-center gap-8 rounded-16 border border-border-default bg-surface-default px-16">
        <Search size={18} className="shrink-0 text-icon-default" aria-hidden="true" />
        <input
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          placeholder="A title, a person, a feeling"
          aria-label="Search sessions"
          data-v24-search=""
          className="text-style-body min-w-0 flex-1 bg-transparent text-text-primary outline-none placeholder:text-text-secondary"
        />
        {typed && (
          <button type="button" aria-label="Clear" onClick={() => setTyped('')} className="-mr-12 flex size-44 items-center justify-center text-icon-default">
            <X size={16} />
          </button>
        )}
      </label>
      <div className="mt-12">
        <Chips value={category} onChange={setCategory} />
      </div>
      <p className="text-style-caption mt-16 text-text-secondary" aria-live="polite">
        {found.length === 1 ? '1 session' : `${found.length} sessions`}
      </p>
      <ul className="mt-8 lg:grid lg:grid-cols-2 lg:gap-x-24">
        {found.map((s) => (
          <li key={s.slug} data-v24-find-row="" className="flex items-center gap-12 border-b border-border-default py-8">
            <Link to={`/session/${s.slug}`} className={`${row} flex min-w-0 flex-1 items-center gap-12`}>
              <span className="relative size-56 shrink-0 overflow-hidden rounded-12">
                <CoverImage photo={s.photo} gradient={s.gradient} width={120} height={120} scrim={false} />
              </span>
              <span className="min-w-0">
                <span className="text-style-body block truncate font-semibold text-text-primary">{s.title}</span>
                <span className="text-style-caption block truncate text-text-secondary">{meta(s)}</span>
              </span>
            </Link>
            <Link to={`/play/${s.slug}`} state={{ origin: 'community' }} aria-label={`Play ${s.title}`} className="flex size-44 shrink-0 items-center justify-center rounded-full bg-interactive-primary text-text-inverse">
              <Play size={14} fill="currentColor" />
            </Link>
          </li>
        ))}
      </ul>
      {found.length === 0 && <p className="text-style-body-small mt-16 text-text-secondary">Nothing matches. Try fewer words or another category.</p>}
    </>
  )
}

/** 4 · For this hour: one pick for the time of day, then by how long there is. */
function ForThisHour() {
  const [hour] = useState(() => new Date().getHours())
  const { category, title } = forHour(hour)
  const fits = sessionsInCategory(category)
  const pick = fits[0]
  const rest = PUBLISHED_SESSIONS.filter((s) => s.slug !== pick?.slug)
  return (
    <>
      {pick && (
        <article data-v24-hour-pick={category}>
          <p className="text-style-label text-text-brand">{title}</p>
          <Link to={`/session/${pick.slug}`} aria-label={`Open ${pick.title}`} className="relative mt-8 flex aspect-[362/244] min-h-[44px] flex-col justify-end overflow-hidden rounded-24 p-16 text-text-inverse lg:aspect-[960/360]">
            <CoverImage photo={pick.photo} gradient={pick.gradient} width={960} height={520} />
            <span className="text-style-title-large relative">{pick.title}</span>
            <span className="text-style-body-small relative mt-4 line-clamp-2 opacity-90">{pick.summary}</span>
            <span className="text-style-caption relative mt-8 opacity-90">{meta(pick)}</span>
          </Link>
          <Actions session={pick} />
        </article>
      )}
      <section className="mt-32">
        <Heading>{`More for ${category.toLowerCase()}`}</Heading>
        <Shelf sessions={fits.slice(1)} />
      </section>
      <section className="mt-32">
        <Heading>{`${SHORT_MINUTES} minutes or less`}</Heading>
        <Shelf sessions={rest.filter((s) => s.minutes <= SHORT_MINUTES)} />
      </section>
      <section className="mt-32">
        <Heading>When there is time</Heading>
        <Shelf sessions={rest.filter((s) => s.minutes > SHORT_MINUTES && s.category !== category)} />
      </section>
      <Makers />
    </>
  )
}

export default function DiscoverLabV24({ layout }: { layout: Exclude<DiscoverLayout, 'now'> }) {
  return (
    <div data-v24-discover={layout}>
      {layout === 'need' && <ByNeed />}
      {layout === 'feed' && <Feed />}
      {layout === 'find' && <Find />}
      {layout === 'time' && <ForThisHour />}
    </div>
  )
}
