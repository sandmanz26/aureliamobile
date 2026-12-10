import { Play } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { readJourney, startJourney } from '../lib/journey'
import { chapterLength, planLead } from '../brain'
import { DEFAULT_FLIP, PLANNED_MINUTES, plainFlip, readCheckIns, readFlip, readPacing, standInSlug } from './store'

/**
 * "Next for you" (design v10, U261): one card, one Start button. The next
 * chapter comes from the person's plan (their StateFlip, the check-ins so
 * far and their pace), not from a shelf of suggestions.
 */
export default function NextForYouV10() {
  const navigate = useNavigate()
  const flip = readFlip() ?? DEFAULT_FLIP
  const chapter = readCheckIns().length + 1
  const lead = planLead(flip.id, chapter)
  const pacing = readPacing()
  const minutes = chapter === 1 ? 3 : chapterLength(PLANNED_MINUTES, pacing.mode, pacing.minutes)
  const name = plainFlip(flip)

  function start() {
    const slug = standInSlug(flip.id)
    const j = readJourney()
    if (!j || j.slug !== slug) startJourney({ goal: null, name, slug, href: `/play/${slug}` })
    navigate(`/play/${slug}`, { state: { as: { title: `Chapter ${chapter} · ${name}`, author: 'Aurelia' } } })
  }

  return (
    <section aria-label="Next for you" className="v8-aur v8-sky-dusk relative mt-24 flex flex-col gap-8 overflow-hidden rounded-32 p-24 text-gold-50">
      <p className="relative z-10 text-[14px] font-medium leading-[20px]">Next for you</p>
      <p className="relative z-10 text-[26px] leading-[32px]">Chapter {chapter}</p>
      <p className="relative z-10 text-[15px] leading-[21px] text-white/80">
        {minutes} min · {lead?.name ?? 'Your practice'}
      </p>
      <p className="relative z-10 text-[13px] leading-[18px] text-white/60">{name}</p>
      <button type="button" onClick={start} className="v8-cta relative z-10 mt-8 flex h-48 items-center justify-center gap-8 self-start rounded-full px-22 text-[16px]">
        <Play size={16} fill="currentColor" aria-hidden="true" /> Start
      </button>
    </section>
  )
}
