import { Play } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CoverImage } from '../components/ui/CoverImage'
import { DiscoverHeroVideoV13 } from './DiscoverHeroVideoV13'
import { tonightChapter } from './tonightChapter'

/** Tonight's chapter as Discover's hero, after v12.4's card (U286). Lazy: it reads the sleep plan. */
export default function DiscoverChapterV13() {
  const [chapter] = useState(tonightChapter)
  if (!chapter) return <DiscoverHeroVideoV13 />
  return (
    <Link
      data-pg-section="discover.hero"
      to={`/chat/${chapter.slug}`}
      data-tablet="explore-hero"
      data-v13-discover-chapter=""
      aria-label={`Begin ${chapter.title}, chapter ${chapter.number} of ${chapter.journey}, ${chapter.minutes} minutes`}
      className="u-press relative block aspect-[362/244] w-full overflow-hidden rounded-[20px] text-white"
    >
      {/* A place, never a person: this card speaks to the user. */}
      <CoverImage photo="sleep" gradient="linear-gradient(160deg, #1B2A4E, #0B0A12)" width={1000} height={674} scrim={false} />
      <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,9,6,0)_30%,rgba(12,9,6,0.78)_100%)]" />
      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-12 p-20">
        <span className="min-w-0">
          <span className="text-style-label-regular block text-white/85">Tonight · chapter {chapter.number}</span>
          <span className="text-style-title mt-4 block text-balance">{chapter.title}</span>
          <span className="text-style-label-regular mt-4 block text-white/85">
            {chapter.minutes} min · {chapter.journey}
          </span>
        </span>
        <span aria-hidden="true" className="text-style-body-small flex h-44 shrink-0 items-center gap-8 rounded-full bg-white px-18 text-[#331B04]">
          <Play size={13} fill="currentColor" strokeWidth={0} /> Begin
        </span>
      </span>
    </Link>
  )
}
