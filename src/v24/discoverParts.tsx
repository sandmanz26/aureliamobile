import { Play } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useRecreateTarget } from '../chat/recreate'
import { CoverImage } from '../components/ui/CoverImage'
import { PhotoCircle } from '../components/ui/PhotoCircle'
import type { Story } from '../lib/journeys'
import type { Person } from '../lib/people'
import type { SessionRecord } from '../lib/sessions'
import { CREATORS, makes, meta, shortName, why } from './discoverLab'

/**
 * The parts of Discover's two designs (J545). Four text styles and no more: the lead card's title (24 semibold),
 * a section header (18 semibold), a card's title (16 semibold) and everything else (14 regular). Two kinds of card
 * (a square cover with two lines under it, and a full row) and the one lead card. Every picture on the page has the
 * same corner; nothing has a shadow, a border or a tint.
 */
const HEADER = 'text-style-body-large font-semibold! text-text-primary'
const TITLE = 'text-style-body font-semibold! text-text-primary'
const META = 'text-style-body-small text-text-secondary'
const FLOOR = 'linear-gradient(160deg, var(--color-espresso-200), var(--color-espresso-300))'
/** A dark foot that is only as tall as the words on it, so the rest of the photo keeps its own light. */
const FOOT = 'relative -mx-20 -mb-20 bg-gradient-to-t from-black/80 via-black/55 via-70% to-transparent px-20 pb-20 pt-64 lg:-mx-32 lg:-mb-32 lg:px-32 lg:pb-32'
const NAMES = CREATORS.map((p) => p.name)

/** A row that scrolls sideways out to the page's edges on a phone, and is a grid on a wide screen. */
export const RAIL = '-mx-20 flex overflow-x-auto px-20 pb-4 lg:mx-0 lg:grid lg:gap-y-24 lg:overflow-visible lg:px-0 lg:pb-0'

/**
 * A section: plain words over its content, more space above the words than under them. A plain block, not a
 * `section`: the app's scroll reveal animates every `section`, `article` and `li`, and this page stays still.
 */
export function Section({ title, to, id, children, ...rest }: { title: string; to?: string; id?: string; children: ReactNode; 'data-v24-creators'?: string }) {
  return (
    <div {...rest} role={id ? 'region' : undefined} aria-labelledby={id} className="mt-40">
      <div className="flex items-center justify-between gap-16">
        <h2 id={id} data-v24-head="" className={HEADER}>{title}</h2>
        {to && <Link to={to} className={`${META} -my-12 flex min-h-[44px] shrink-0 items-center`}>See all</Link>}
      </div>
      <div className="mt-12">{children}</div>
    </div>
  )
}

/**
 * The lead card: the one large thing on the first screen, the one place text sits on a photo, and the one gold
 * action. The whole card opens the session. Tall, it says why this session in its maker's own first words and
 * carries Play with Recreate as a quiet line of text. Wide (the filter's), it is a picture with a title, one line
 * and a round Play, so the list under it is on the first screen. The floating ask steps aside over it
 * (`data-v24-clear`).
 */
export function Lead({ session, wide }: { session: SessionRecord; wide?: boolean }) {
  const recreate = useRecreateTarget(session)
  const open = <Link to={`/session/${session.slug}`} aria-label={`Open ${session.title}`} className="absolute inset-0 z-10 min-h-[44px]" />
  const picture = <CoverImage photo={session.photo} gradient={session.gradient} width={960} height={1080} scrim={false} />
  if (wide) {
    return (
      <div data-v24-lead={session.slug} data-v24-clear="" className="relative flex aspect-[3/2] flex-col justify-end overflow-hidden rounded-16 p-20 text-text-inverse lg:aspect-[16/6] lg:p-32">
        {picture}
        {open}
        <div className={`${FOOT} flex items-end justify-between gap-16`}>
          <div className="min-w-0">
            <h2 className="text-style-title-large truncate">{session.title}</h2>
            <p className="text-style-body-small mt-4 truncate">{session.minutes} min · {session.author}</p>
          </div>
          <Link to={`/play/${session.slug}`} state={{ origin: 'community' }} aria-label={`Play ${session.title}`} className="v8-cta relative z-20 flex size-48 shrink-0 items-center justify-center rounded-full bg-button-primary-background text-button-primary-text">
            <Play size={18} fill="currentColor" strokeWidth={0} className="translate-x-[1px]" aria-hidden="true" />
          </Link>
        </div>
      </div>
    )
  }
  return (
    <div data-v24-lead={session.slug} data-v24-clear="" className="relative flex aspect-[9/10] flex-col justify-end overflow-hidden rounded-16 p-20 text-text-inverse lg:aspect-[16/7] lg:p-32">
      {picture}
      {open}
      <div className={FOOT}>
        <h2 className="text-style-title-large">{session.title}</h2>
        <p data-v24-why="" className="text-style-body-small mt-4">{why(session)}</p>
        <p className="text-style-body-small mt-2">{session.minutes} min · {session.category} · {session.author}</p>
        <div className="relative z-20 mt-16 flex items-center gap-20">
          <Link to={`/play/${session.slug}`} state={{ origin: 'community' }} className="v8-cta text-style-body flex min-h-[48px] items-center gap-8 rounded-full bg-button-primary-background px-24 font-semibold! text-button-primary-text">
            <Play size={16} fill="currentColor" strokeWidth={0} aria-hidden="true" /> Play
          </Link>
          <Link to={recreate.to} state={recreate.state} className="text-style-body-small flex min-h-[44px] items-center underline underline-offset-4">
            Recreate
          </Link>
        </div>
      </div>
    </div>
  )
}

/** A session as a square cover with one line of title and one line under it. One tap opens it. */
export function Card({ session, className = 'mr-12 w-[150px] shrink-0 lg:mr-0 lg:w-auto' }: { session: SessionRecord; className?: string }) {
  return (
    <Link to={`/session/${session.slug}`} data-v24-card={session.slug} className={`block min-h-[44px] min-w-0 ${className}`}>
      <span className="relative block aspect-square overflow-hidden rounded-16">
        <CoverImage photo={session.photo} gradient={session.gradient} width={360} height={360} scrim={false} />
      </span>
      <h3 className={`${TITLE} mt-8 truncate`}>{session.title}</h3>
      <p className={`${META} mt-2 truncate`}>{meta(session)}</p>
    </Link>
  )
}

/** A session as a full row: its cover, its title, who made it, and how long it is at the right. One link. */
export function Row({ session }: { session: SessionRecord }) {
  return (
    <Link to={`/session/${session.slug}`} data-v24-card={session.slug} className="flex min-h-[88px] items-center gap-16 py-8">
      <span className="relative block size-72 shrink-0 overflow-hidden rounded-16">
        <CoverImage photo={session.photo} gradient={session.gradient} width={200} height={200} scrim={false} />
      </span>
      <span className="min-w-0 flex-1">
        <h3 className={`${TITLE} truncate`}>{session.title}</h3>
        <p className={`${META} mt-2 truncate`}>{session.author}</p>
      </span>
      <span className={`${META} shrink-0 tabular-nums`}>{session.minutes} min</span>
    </Link>
  )
}

/** A story as the same card as a session: its picture, its own first words, who told it. */
export function StoryCard({ story }: { story: Story }) {
  return (
    <Link to={`/journeys/${story.slug}`} data-v24-story={story.slug} className="block min-h-[44px] min-w-0">
      <span className="relative block aspect-square overflow-hidden rounded-16" style={{ background: FLOOR }}>
        <img src={story.photo} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
      </span>
      <h3 className={`${TITLE} mt-8 line-clamp-3 min-h-[72px]`}>{story.title}</h3>
      <p className={`${META} mt-2 truncate`}>{story.author.split(' ')[0]} · {story.minutes} min read</p>
    </Link>
  )
}

/**
 * A creator: a face, a given name and what they make, each on one line in a column of one width. The only
 * circles on the page. The photo is held to its top, where a portrait's face is.
 */
function Face({ person }: { person: Person }) {
  return (
    <Link to={`/profile/${person.slug}`} aria-label={`${person.name}, ${makes(person)}`} data-v24-creator={person.slug} className="mr-20 block min-h-[44px] w-[96px] shrink-0 lg:mr-0 lg:w-auto [&_img]:object-top">
      <PhotoCircle photo={person.photo} size={96} gradient={FLOOR} alt="" className="block" />
      <h3 className={`${TITLE} mt-8 truncate`}>{shortName(person.name, NAMES)}</h3>
      <p className={`${META} mt-2 truncate`}>{makes(person)}</p>
    </Link>
  )
}

/** The landmark both designs have: Trusted Creators, all of them in one row with the next face cut off. */
export function Creators({ people = CREATORS }: { people?: Person[] }) {
  return (
    <Section title="Trusted Creators" id="v24-creators" data-v24-creators="">
      <div data-v24-rail="creators" className={`${RAIL} lg:grid-cols-8 lg:gap-x-24`}>
        {people.map((p) => <Face key={p.slug} person={p} />)}
      </div>
    </Section>
  )
}
