import { ChevronRight, Play, Repeat2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useRecreateTarget } from '../chat/recreate'
import { CoverImage } from '../components/ui/CoverImage'
import { PhotoCircle } from '../components/ui/PhotoCircle'
import type { Person } from '../lib/people'
import type { SessionRecord } from '../lib/sessions'
import { SHADE, makes, meta } from './discoverLab'

/**
 * The parts the six Discover variants share (J542), drawn with design 8's tokens and text styles. Every card says
 * what the session is (its summary, never an invented claim), who made it and how long it is; nothing is counted.
 */
const RING = 'conic-gradient(from 200deg, var(--color-gold-300), var(--color-amber-500), var(--color-gold-300))'

export function Head({ title, sub, to, id }: { title: string; sub?: string; to?: string; id?: string }) {
  return (
    <div className="flex items-end justify-between gap-16">
      <div className="min-w-0">
        <h2 id={id} className="text-style-title font-semibold text-text-primary">{title}</h2>
        {sub && <p className="text-style-body-small mt-2 text-text-secondary">{sub}</p>}
      </div>
      {to && (
        <Link to={to} className="text-style-label -my-12 flex min-h-[44px] shrink-0 items-center gap-2 text-text-brand">
          See all <ChevronRight size={14} aria-hidden="true" />
        </Link>
      )}
    </div>
  )
}

/** The gold round Play. `big` is the one main action of a card. */
export function PlayDot({ session, big, className = '' }: { session: SessionRecord; big?: boolean; className?: string }) {
  return (
    <Link
      to={`/play/${session.slug}`}
      state={{ origin: 'community' }}
      aria-label={`Play ${session.title}`}
      className={`v8-cta relative z-20 flex ${big ? 'size-64' : 'size-44'} shrink-0 items-center justify-center rounded-full bg-button-primary-background text-button-primary-text shadow-lg ${className}`}
    >
      <Play size={big ? 22 : 16} fill="currentColor" strokeWidth={0} className="translate-x-[1px]" aria-hidden="true" />
    </Link>
  )
}

/** Play with its word, and Recreate beside it: the two things a person does with someone else's session. */
export function Actions({ session, onPhoto }: { session: SessionRecord; onPhoto?: boolean }) {
  const recreate = useRecreateTarget(session)
  return (
    <div className="relative z-20 flex gap-8">
      <Link to={`/play/${session.slug}`} state={{ origin: 'community' }} className="v8-cta text-style-body flex min-h-[52px] flex-1 items-center justify-center gap-8 rounded-full bg-button-primary-background px-20 font-semibold text-button-primary-text">
        <Play size={16} fill="currentColor" strokeWidth={0} aria-hidden="true" /> Play
      </Link>
      <Link
        to={recreate.to}
        state={recreate.state}
        className={`text-style-body flex min-h-[52px] items-center justify-center gap-8 rounded-full border px-20 ${onPhoto ? 'border-white/50 bg-white/15 text-text-inverse backdrop-blur-sm' : 'border-border-default bg-surface-default text-text-primary'}`}
      >
        <Repeat2 size={16} aria-hidden="true" /> Recreate
      </Link>
    </div>
  )
}

export function Byline({ session, size = 24 }: { session: SessionRecord; size?: number }) {
  return (
    <span className="text-style-body-small flex min-w-0 items-center gap-8">
      <PhotoCircle photo={session.authorPhoto} size={size} gradient={RING} alt="" />
      <span className="truncate">{session.author}</span>
    </span>
  )
}

/** The whole card opens the session; anything to tap sits above it. */
export function Open({ session }: { session: SessionRecord }) {
  return <Link to={`/session/${session.slug}`} aria-label={`Open ${session.title}`} className="absolute inset-0 z-10 min-h-[44px]" />
}

/** A photo tile with the title on it and Play in the corner. The shape comes from the caller. */
export function Tile({ session, className = '', large }: { session: SessionRecord; className?: string; large?: boolean }) {
  return (
    <article data-v24-tile="" className={`relative flex flex-col justify-end overflow-hidden rounded-24 p-12 text-text-inverse ${className}`}>
      <CoverImage photo={session.photo} gradient={session.gradient} width={large ? 760 : 420} height={large ? 640 : 520} />
      <span className={SHADE} />
      <Open session={session} />
      <span className="text-style-label absolute left-12 top-12 rounded-full bg-black/35 px-10 py-4 backdrop-blur-sm">{session.minutes} min</span>
      <span className="absolute right-12 top-12 z-20"><PlayDot session={session} /></span>
      <p className={`relative ${large ? 'text-style-title-large' : 'text-style-body'} line-clamp-2 font-semibold`}>{session.title}</p>
      {large && <p className="text-style-body-small relative mt-4 line-clamp-2 opacity-90">{session.summary}</p>}
      <p className="text-style-label-regular relative mt-4 truncate opacity-90">{session.author}</p>
    </article>
  )
}

/** A session as one line: picture, title, who and how long, Play. */
export function Line({ session, thumb = 64 }: { session: SessionRecord; thumb?: number }) {
  return (
    <div data-v24-line-row="" className="relative flex items-center gap-12 py-8">
      <span className="relative shrink-0 overflow-hidden rounded-16" style={{ width: thumb, height: thumb }}>
        <CoverImage photo={session.photo} gradient={session.gradient} width={thumb * 2} height={thumb * 2} scrim={false} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="text-style-body block truncate font-semibold text-text-primary">{session.title}</span>
        <span className="text-style-body-small block truncate text-text-secondary">{session.author} · {meta(session)}</span>
      </span>
      <Open session={session} />
      <PlayDot session={session} />
    </div>
  )
}

/** A creator as a face with a gold ring and a name: the small form, for rails and grids. */
export function Face({ person, size = 72, inverse, note }: { person: Person; size?: number; inverse?: boolean; note?: string }) {
  return (
    <Link to={`/profile/${person.slug}`} data-v24-creator={person.slug} className="flex min-h-[44px] shrink-0 flex-col items-center gap-6 text-center" style={{ width: size + 24 }}>
      <span className="flex rounded-full p-[3px]" style={{ background: RING }}>
        <PhotoCircle photo={person.photo} size={size} gradient={RING} alt="" className={`block border-2 ${inverse ? 'border-espresso-900' : 'border-surface-default'}`} />
      </span>
      <span className={`text-style-body-small block w-full truncate font-semibold ${inverse ? 'text-text-inverse' : 'text-text-primary'}`}>{person.name.split(' ')[0]}</span>
      {note && <span className={`text-style-label-regular -mt-4 block w-full truncate ${inverse ? 'text-gold-100' : 'text-text-secondary'}`}>{note}</span>}
    </Link>
  )
}

/** A creator as a portrait card: the face fills it, the name and what they make sit on it. */
export function Portrait({ person, className = 'h-[208px] w-[156px]' }: { person: Person; className?: string }) {
  return (
    <Link to={`/profile/${person.slug}`} data-v24-creator={person.slug} className={`relative flex min-h-[44px] shrink-0 flex-col justify-end overflow-hidden rounded-24 p-12 text-text-inverse ${className}`}>
      <CoverImage photo={person.photo} gradient={RING} width={320} height={420} scrim={false} />
      <span className={SHADE} />
      <span className="text-style-body relative font-semibold">{person.name}</span>
      <span className="text-style-label-regular relative opacity-90">{makes(person)}</span>
    </Link>
  )
}

/** The landmark every variant has: a section named Trusted Creators. */
export function Creators({ children, sub, className = '', tone }: { children: ReactNode; sub?: string; className?: string; tone?: 'dark' | 'gold' }) {
  return (
    <section data-v24-creators="" aria-labelledby="v24-creators" className={className}>
      <h2 id="v24-creators" className={`text-style-title font-semibold ${tone === 'dark' ? 'text-text-inverse' : 'text-text-primary'}`}>Trusted Creators</h2>
      {sub && <p className={`text-style-body-small mt-2 ${tone === 'dark' ? 'text-gold-100' : tone === 'gold' ? 'text-text-primary' : 'text-text-secondary'}`}>{sub}</p>}
      {children}
    </section>
  )
}
