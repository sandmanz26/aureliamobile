import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { JourneyCard } from '../components/journeys/JourneyCard'
import { CoverImage } from '../components/ui/CoverImage'
import { PhotoCircle } from '../components/ui/PhotoCircle'
import { STORIES } from '../lib/journeys'
import type { Category, SessionRecord } from '../lib/sessions'
import { DiscoverHeroVideoV13 } from '../v13/DiscoverHeroVideoV13'
import { CREATORS, LEAD, MOODS, OTHERS, PICKED, RAIL, SHADE, SHORT_MINUTES, creatorsFor, inMood, makes, meta, moodWord, type DiscoverVariant } from './discoverLab'
import { Actions, Byline, Creators, Face, Head, Line, Open, PlayDot, Portrait, Tile } from './discoverParts'

/**
 * Discover on design 24, six variants for review (J542). Each is a different idea of what the page is for; all of
 * them use the catalogue as it is and all of them have Trusted Creators.
 */
const row = 'min-h-[44px]'
const RING = 'conic-gradient(from 200deg, var(--color-gold-300), var(--color-amber-500), var(--color-gold-300))'

/** One session as a cover: it fills the first screen and carries its own two actions. */
function Cover({ session, label, className = 'aspect-[4/5] lg:aspect-[16/7]' }: { session: SessionRecord; label: string; className?: string }) {
  return (
    <article data-v24-cover="" className={`relative flex flex-col justify-end overflow-hidden rounded-32 p-20 text-text-inverse ${className}`}>
      <CoverImage photo={session.photo} gradient={session.gradient} width={960} height={1200} />
      <span className={SHADE} />
      <Open session={session} />
      <span className="text-style-label absolute left-20 top-20 rounded-full bg-white/20 px-12 py-6 backdrop-blur-sm">{label}</span>
      <p className="text-style-label relative uppercase tracking-widest text-gold-200">{meta(session)}</p>
      <p className="text-style-headline relative mt-4 text-balance">{session.title}</p>
      <p className="text-style-body-small relative mt-8 line-clamp-2 max-w-[520px] opacity-90">{session.summary}</p>
      <div className="relative mt-12"><Byline session={session} /></div>
      <div className="mt-16 lg:max-w-[420px]"><Actions session={session} onPhoto /></div>
    </article>
  )
}

function Stories({ title = 'In their words' }: { title?: string }) {
  return (
    <section className="mt-40">
      <Head title={title} sub="Stories from people who used a session for something of their own." to="/journeys" />
      <div className={`${RAIL} mt-16`}>
        {STORIES.map((s) => <JourneyCard key={s.slug} story={s} className="rounded-24" />)}
      </div>
    </section>
  )
}

/** 1 · Spotlight: a magazine cover, then people, then a picture grid. */
function Spotlight() {
  const [first, ...rest] = LEAD
  return (
    <>
      <Cover session={first} label="Start here" />
      <Creators className="mt-40" sub="The people behind the sessions.">
        <div className={`${RAIL} mt-16`}>
          {CREATORS.map((p) => <Portrait key={p.slug} person={p} />)}
        </div>
      </Creators>
      <section className="mt-40">
        <Head title="More to play" to="/see-all/community" />
        <div className="mt-16 grid grid-cols-2 gap-12 lg:grid-cols-4">
          {rest.slice(0, 8).map((s) => <Tile key={s.slug} session={s} className="aspect-[3/4]" />)}
        </div>
      </section>
      <Stories />
    </>
  )
}

/** 2 · People: the page is the creators; each brings one session, ready to play. */
function People() {
  const lead = CREATORS.slice(0, 4)
  const more = CREATORS.slice(4)
  const shown = new Set(lead.flatMap((p) => p.sessions.map((s) => s.slug)))
  return (
    <>
      <Creators sub="Meet the people behind the sessions. Tap a face for everything they have made.">
        <ul className="mt-16 grid gap-12 lg:grid-cols-2">
          {lead.map((p) => {
            const s = p.sessions[0]
            return (
              <li key={p.slug} data-v24-person="" className="overflow-hidden rounded-32 border border-border-subtle bg-surface-default">
                <Link to={`/profile/${p.slug}`} data-v24-creator={p.slug} className={`${row} flex items-center gap-12 p-16`}>
                  <span className="flex shrink-0 rounded-full p-[3px]" style={{ background: RING }}>
                    <PhotoCircle photo={p.photo} size={56} gradient={RING} alt="" className="block border-2 border-surface-default" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="text-style-body-large block truncate font-semibold text-text-primary">{p.name}</span>
                    <span className="text-style-body-small block truncate text-text-secondary">{makes(p)}</span>
                  </span>
                  <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-gold-600" />
                </Link>
                <div className="relative flex aspect-[16/9] flex-col justify-end overflow-hidden p-16 text-text-inverse">
                  <CoverImage photo={s.photo} gradient={s.gradient} width={760} height={430} />
                  <span className={SHADE} />
                  <Open session={s} />
                  <div className="relative flex items-end gap-12">
                    <div className="min-w-0 flex-1">
                      <p className="text-style-label uppercase tracking-widest text-gold-200">{meta(s)}</p>
                      <p className="text-style-title mt-2 truncate font-semibold">{s.title}</p>
                    </div>
                    <PlayDot session={s} big />
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
        <p className="text-style-body-small mt-24 font-semibold text-text-primary">More creators</p>
        <div className={`${RAIL} mt-12`}>
          {more.map((p) => <Face key={p.slug} person={p} note={moodWord(p.sessions[0].category)} />)}
        </div>
      </Creators>
      <Stories />
      <section className="mt-40">
        <Head title="Everything else" to="/see-all/community" />
        <div className="mt-8 divide-y divide-border-subtle lg:grid lg:grid-cols-2 lg:gap-x-24 lg:divide-y-0">
          {OTHERS.filter((s) => !shown.has(s.slug)).slice(0, 8).map((s) => <Line key={s.slug} session={s} />)}
        </div>
      </section>
    </>
  )
}

/** 3 · Moods: five bubbles; the page under them is that mood. */
function Moods() {
  const [mood, setMood] = useState<Category>(MOODS[0])
  const [first, ...rest] = inMood(mood)
  const people = creatorsFor(mood)
  const makers = people.filter((p) => p.sessions.some((s) => s.category === mood)).length
  return (
    <>
      <p className="text-style-title-large font-semibold text-text-primary">What are you in the mood for?</p>
      <div role="group" aria-label="Mood" className="mt-16 grid grid-cols-5 gap-4 lg:max-w-[520px]">
        {MOODS.map((m) => {
          const pic = inMood(m)[0]
          const on = m === mood
          return (
            <button key={m} type="button" aria-pressed={on} data-v24-mood={m} onClick={() => setMood(m)} className={`${row} flex min-w-0 flex-col items-center gap-8`}>
              <span className="flex rounded-full p-[3px]" style={{ background: on ? RING : 'transparent' }}>
                <span className={`relative block size-56 overflow-hidden rounded-full border-2 border-surface-default ${on ? '' : 'opacity-75'}`}>
                  {pic && <CoverImage photo={pic.photo} gradient={pic.gradient} width={160} height={160} scrim={false} />}
                </span>
              </span>
              <span className={`text-style-body-small ${on ? 'font-semibold text-text-primary' : 'text-text-secondary'}`}>{m === 'Meditations' ? 'Meditate' : m}</span>
            </button>
          )
        })}
      </div>
      <div key={mood} className="u-fade">
        {first && <div className="mt-24"><Cover session={first} label={`For ${moodWord(mood)}`} className="aspect-[5/6] lg:aspect-[16/7]" /></div>}
        {rest.length > 0 && (
          <section className="mt-32">
            <Head title={`More ${moodWord(mood)}`} />
            <div className="mt-8 divide-y divide-border-subtle lg:grid lg:grid-cols-2 lg:gap-x-24 lg:divide-y-0">
              {rest.map((s) => <Line key={s.slug} session={s} thumb={72} />)}
            </div>
          </section>
        )}
        <Creators className="mt-40" sub={`First, those who make ${moodWord(mood)} sessions.`}>
          <div className={`${RAIL} mt-16`}>
            {people.map((p, i) => <Face key={p.slug} person={p} note={i < makers ? moodWord(mood) : moodWord(p.sessions[0].category)} />)}
          </div>
        </Creators>
      </div>
    </>
  )
}

/** 4 · Deck: large cards to swipe one at a time; a creator comes with the session they made. */
function Deck() {
  const shorts = OTHERS.filter((s) => s.minutes <= SHORT_MINUTES + 2)
  const longs = OTHERS.filter((s) => s.minutes >= 24)
  return (
    <>
      <p className="text-style-title-large font-semibold text-text-primary">Swipe to find one.</p>
      <div data-v24-deck="" className={`${RAIL} mt-16 snap-x snap-mandatory gap-12`}>
        {PICKED.slice(0, 6).map((s) => (
          <article key={s.slug} className="relative flex aspect-[3/4] w-[86%] shrink-0 snap-center flex-col justify-end overflow-hidden rounded-32 p-20 text-text-inverse lg:w-[340px]">
            <CoverImage photo={s.photo} gradient={s.gradient} width={720} height={960} />
            <span className={SHADE} />
            <Open session={s} />
            <span className="text-style-label absolute left-20 top-20 rounded-full bg-white/20 px-12 py-6 backdrop-blur-sm">{meta(s)}</span>
            <p className="text-style-headline relative text-balance">{s.title}</p>
            <p className="text-style-body-small relative mt-8 line-clamp-2 opacity-90">{s.summary}</p>
            <div className="relative mt-16 flex items-center justify-between gap-12">
              <Byline session={s} size={28} />
              <PlayDot session={s} big />
            </div>
          </article>
        ))}
      </div>
      <Creators className="mt-40" sub="Each with a session they made.">
        <div className={`${RAIL} mt-16`}>
          {CREATORS.map((p) => {
            const s = p.sessions[0]
            return (
              <Link key={p.slug} to={`/profile/${p.slug}`} data-v24-creator={p.slug} className={`${row} w-[208px] shrink-0 overflow-hidden rounded-24 border border-border-subtle bg-surface-default`}>
                <span className="relative block aspect-[16/10]">
                  <CoverImage photo={s.photo} gradient={s.gradient} width={420} height={270} scrim={false} />
                </span>
                <span className="relative block px-12 pb-12 pt-32">
                  <span className="absolute -top-28 left-12 flex rounded-full p-[3px]" style={{ background: RING }}>
                    <PhotoCircle photo={p.photo} size={52} gradient={RING} alt="" className="block border-2 border-surface-default" />
                  </span>
                  <span className="text-style-body block truncate font-semibold text-text-primary">{p.name}</span>
                  <span className="text-style-body-small block truncate text-text-secondary">{s.title} · {s.minutes} min</span>
                </span>
              </Link>
            )
          })}
        </div>
      </Creators>
      <section className="mt-40">
        <Head title="When there is little time" sub="Twelve minutes or less." />
        <div className={`${RAIL} mt-16`}>
          {shorts.map((s) => <Tile key={s.slug} session={s} className="aspect-square w-[168px] shrink-0" />)}
        </div>
      </section>
      <section className="mt-32">
        <Head title="When there is time" sub="Twenty-four minutes and more." />
        <div className={`${RAIL} mt-16`}>
          {longs.map((s) => <Tile key={s.slug} session={s} className="aspect-square w-[168px] shrink-0" />)}
        </div>
      </section>
    </>
  )
}

/** 5 · Mosaic: tiles in different sizes, to browse by eye. */
function Mosaic() {
  const [a, b, c, d, e, f, ...rest] = LEAD
  const story = STORIES[0]
  return (
    <div data-v24-mosaic="" className="grid grid-cols-2 gap-12 lg:grid-cols-4">
      <Tile session={a} large className="col-span-2 aspect-[362/340] lg:row-span-2 lg:aspect-auto" />
      <Tile session={b} className="aspect-square" />
      <Tile session={c} className="aspect-square" />
      <Creators tone="gold" className="col-span-2 overflow-hidden rounded-32 bg-gold-100 p-20 lg:col-span-4" sub="The people behind the sessions.">
        <div className="-mx-20 mt-16 flex gap-4 overflow-x-auto px-20">
          {CREATORS.map((p) => <Face key={p.slug} person={p} size={60} />)}
        </div>
      </Creators>
      <Tile session={d} className="row-span-2 min-h-[320px]" />
      <Tile session={e} className="aspect-square" />
      <Tile session={f} className="aspect-square" />
      {story && (
        <Link to={`/journeys/${story.slug}`} className={`${row} relative col-span-2 flex aspect-[362/200] flex-col justify-end overflow-hidden rounded-32 p-20 text-text-inverse`} style={{ background: story.gradient }}>
          <img src={story.photo} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
          <span className={SHADE} />
          <span className="text-style-label relative uppercase tracking-widest text-gold-200">A story · {story.minutes} min read</span>
          <span className="text-style-title relative mt-4 font-semibold">{story.title}</span>
          <span className="text-style-body-small relative mt-2 opacity-90">{story.author}</span>
        </Link>
      )}
      {rest.slice(0, 6).map((s) => <Tile key={s.slug} session={s} className="aspect-square" />)}
      <Link to="/see-all/community" className="text-style-body col-span-2 flex min-h-[56px] items-center justify-center gap-4 rounded-full border border-border-default font-semibold text-text-primary lg:col-span-4">
        See all sessions <ChevronRight size={16} aria-hidden="true" />
      </Link>
    </div>
  )
}

/** 6 · Quiet: little to look at, in order: the film, three sessions, the people, then the list. */
function Quiet() {
  return (
    <>
      <div className="lg:mx-auto lg:max-w-[640px]"><DiscoverHeroVideoV13 /></div>
      <section className="mt-40">
        <Head title="Three for today" />
        <ul className="mt-8 divide-y divide-border-subtle">
          {LEAD.slice(0, 3).map((s) => (
            <li key={s.slug} className="relative flex items-center gap-16 py-16">
              <span className="relative size-96 shrink-0 overflow-hidden rounded-24">
                <CoverImage photo={s.photo} gradient={s.gradient} width={200} height={200} scrim={false} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="text-style-label block uppercase tracking-widest text-text-brand">{meta(s)}</span>
                <span className="text-style-body-large mt-2 block truncate font-semibold text-text-primary">{s.title}</span>
                <span className="text-style-body-small mt-2 line-clamp-2 text-text-secondary">{s.summary}</span>
              </span>
              <Open session={s} />
              <PlayDot session={s} />
            </li>
          ))}
        </ul>
      </section>
      <Creators tone="dark" className="mt-40 rounded-32 bg-espresso-900 p-20" sub="The people behind the sessions.">
        <div className="mt-20 grid grid-cols-4 justify-items-center gap-y-20 lg:grid-cols-8">
          {CREATORS.map((p) => <Face key={p.slug} person={p} size={56} inverse />)}
        </div>
      </Creators>
      <section className="mt-40">
        <Head title="The whole catalogue" to="/see-all/community" />
        <div className="lg:grid lg:grid-cols-2 lg:gap-x-40">
          {MOODS.map((m) => (
            <div key={m} className="mt-24">
              <p className="text-style-label border-b border-text-primary pb-8 uppercase tracking-widest text-text-primary">{m}</p>
              <ul>
                {inMood(m).map((s) => (
                  <li key={s.slug} className="border-b border-border-subtle">
                    <Link to={`/session/${s.slug}`} className={`${row} flex items-center gap-12 py-8`}>
                      <span className="text-style-body min-w-0 flex-1 truncate text-text-primary">{s.title}</span>
                      <span className="text-style-body-small shrink-0 text-text-secondary">{s.author.split(' ')[0]} · {s.minutes} min</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}

export default function DiscoverVariantsV24({ variant }: { variant: DiscoverVariant }) {
  return (
    <div data-v24-discover={variant}>
      {variant === 'spotlight' && <Spotlight />}
      {variant === 'people' && <People />}
      {variant === 'moods' && <Moods />}
      {variant === 'deck' && <Deck />}
      {variant === 'mosaic' && <Mosaic />}
      {variant === 'quiet' && <Quiet />}
    </div>
  )
}
