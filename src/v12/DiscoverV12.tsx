import { ArrowUpRight, Play } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CoverImage } from '../components/ui/CoverImage'
import { STORIES } from '../lib/journeys'
import { CATEGORY_FILTERS, categoryLabel, sessionsInCategory, type CategoryFilter } from '../lib/sessions'
import { Photo } from './parts'
import { useScrollTop } from './useScrollTop'
import { DISCOVER_PHOTO, WAYS } from './photos'
import './v12.css'

/**
 * Discover, design v12 round seven: quiet luxury editorial browse surface.
 * Leads with the composer (passed in from ExplorePage so it stays lazily
 * loaded there), a bespoke still-life creation banner, the three tactile ways
 * in, real human stories, and an editorial underlined category gallery.
 */
export default function DiscoverV12({ composer }: { composer: ReactNode }) {
  useScrollTop()
  const [category, setCategory] = useState<CategoryFilter>('All')
  const sessions = sessionsInCategory(category)

  return (
    <div className="v12x relative -mt-[30px] pb-[150px] pt-[56px] lg:mt-0 lg:pt-24">
      <div className="mx-auto max-w-[440px] px-20 lg:max-w-[960px] lg:px-24">
        <header className="rise">
          <h1 className="t-editorial">Discover</h1>
          <p className="t-body ink2 mt-8 max-w-[340px]">Made for where you are, or borrowed from someone who has been there.</p>
        </header>

        <div className="rise rise-2 mt-22">{composer}</div>

        {/* Bespoke editorial feature: fluted glass & warm stone still life */}
        <section className="rise rise-3 mt-28" aria-label="Create a session">
          <Link to="/chat" className="photo photo-soft press block h-[228px] lg:h-[300px]">
            <Photo src={DISCOVER_PHOTO} eager />
            <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-14 p-20 text-white lg:p-28">
              <div className="min-w-0">
                <p className="t-foot text-white/76">Made to order</p>
                <p className="mt-4 text-[22px] font-medium leading-[27px] tracking-[-0.022em]">A session shaped around tonight</p>
              </div>
              <span className="glass-btn size-40 shrink-0" aria-hidden="true">
                <ArrowUpRight size={18} strokeWidth={1.75} />
              </span>
            </div>
          </Link>
        </section>

        {/* Three tactile ways in */}
        <section className="mt-36" aria-labelledby="v12-disc-ways">
          <h2 id="v12-disc-ways" className="t-title">Start from a feeling</h2>
          <div className="-mx-20 mt-14 flex snap-x gap-12 overflow-x-auto px-20 pb-4 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0">
            {WAYS.map((w) => (
              <Link key={w.label} to="/chat" state={{ ask: w.ask }} className="photo press relative h-[196px] w-[168px] shrink-0 snap-start lg:h-[220px] lg:w-auto">
                <Photo src={w.src} />
                <div className="absolute inset-x-0 bottom-0 z-10 p-16 text-white">
                  <p className="text-[17px] font-medium leading-[21px] tracking-[-0.016em]">{w.label}</p>
                  <p className="t-foot mt-2 text-white/78">{w.line}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Stories from real people */}
        <section className="mt-40" aria-labelledby="v12-disc-stories">
          <div className="flex items-baseline justify-between">
            <h2 id="v12-disc-stories" className="t-title">Stories</h2>
            <Link to="/journeys" className="t-foot gold press">All stories</Link>
          </div>
          <div className="-mx-20 mt-14 flex snap-x gap-14 overflow-x-auto px-20 pb-4 [scrollbar-width:none] lg:mx-0 lg:px-0">
            {STORIES.map((s) => (
              <Link key={s.slug} to={`/journeys/${s.slug}`} className="photo photo-deep press relative h-[320px] w-[244px] shrink-0 snap-start">
                <img src={s.photo} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" />
                <div className="absolute inset-x-0 bottom-0 z-10 p-18 text-white">
                  <p className="text-[18px] font-medium leading-[23px] tracking-[-0.018em]">{s.title}</p>
                  <p className="t-foot mt-6 text-white/76">{s.author} · {s.minutes} min read</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Curated sessions with underlined editorial filter (zero gray chips) */}
        <section className="mt-40" aria-labelledby="v12-disc-curated">
          <div className="flex items-baseline justify-between">
            <h2 id="v12-disc-curated" className="t-title">Curated sessions</h2>
            <Link to="/see-all/picked" className="t-foot gold press">See all</Link>
          </div>
          <div className="-mx-20 mt-10 flex gap-18 overflow-x-auto px-20 pb-2 [scrollbar-width:none] lg:mx-0 lg:px-0">
            <div className="words flex-nowrap! whitespace-nowrap" role="group" aria-label="Filter sessions">
              {CATEGORY_FILTERS.map((f) => (
                <button key={f} type="button" aria-pressed={category === f} onClick={() => setCategory(f)} className="text-[15px]!">
                  {categoryLabel(f)}
                </button>
              ))}
            </div>
          </div>

          {sessions.length === 0 ? (
            <p className="t-body ink2 mt-20">Nothing in {categoryLabel(category)} yet. Try another category.</p>
          ) : (
            <div key={category} className="rise mt-18 grid grid-cols-2 gap-12 lg:grid-cols-4 lg:gap-16">
              {sessions.slice(0, 8).map((s) => (
                <article key={s.slug} className="photo photo-deep press relative aspect-[3/4]">
                  <CoverImage photo={s.photo} gradient={s.gradient} width={480} height={640} scrim={false} />
                  <Link to={`/session/${s.slug}`} aria-label={s.title} className="absolute inset-0 z-10" />
                  <Link
                    to={`/play/${s.slug}`}
                    state={{ origin: 'community' }}
                    aria-label={`Play ${s.title}`}
                    className="glass-btn press absolute right-12 top-12 z-20 size-34"
                  >
                    <Play size={13} fill="currentColor" className="ml-[1px]" aria-hidden="true" />
                  </Link>
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-14 text-white">
                    <p className="line-clamp-2 text-[15px] font-medium leading-[19px] tracking-[-0.015em]">{s.title}</p>
                    <p className="t-micro mt-4 truncate text-white/75">{s.author}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
