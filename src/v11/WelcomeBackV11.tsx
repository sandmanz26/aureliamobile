import { Play } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { readJourney, startJourney } from '../lib/journey'
import { DEFAULT_FLIP, plainFlip, readCheckIns, readFlip, standInSlug } from '../v10/store'
import { WELCOME_BACK_MINUTES, daysAway } from './store'

/**
 * Design v11: the way back after a few quiet days. One short chapter, no list
 * of what was missed and no catching up: the plan picks up where you left it.
 * Replaces "Next for you" while you are away.
 */
export default function WelcomeBackV11() {
  const navigate = useNavigate()
  const flip = readFlip() ?? DEFAULT_FLIP
  const list = readCheckIns()
  const away = daysAway(list) ?? 0
  const chapter = list.length + 1
  const name = plainFlip(flip)

  function start() {
    const slug = standInSlug(flip.id)
    const j = readJourney()
    if (!j || j.slug !== slug) startJourney({ goal: null, name, slug, href: `/play/${slug}` })
    navigate(`/play/${slug}`, { state: { as: { title: `Chapter ${chapter} · ${name}`, author: 'Aurelia' } } })
  }

  return (
    <section aria-label="Welcome back" className="v8-aur v8-sky-dawn relative mt-24 flex flex-col gap-8 overflow-hidden rounded-32 p-24 text-[#331B04]">
      <p className="relative z-10 text-[14px] font-medium leading-[20px]">Welcome back</p>
      <p className="relative z-10 text-[24px] leading-[30px]">{away > 6 ? 'Good to see you again.' : `It’s been ${away} days. No catching up needed.`}</p>
      <p className="relative z-10 text-[15px] leading-[21px] text-[#331B04]/75">
        A {WELCOME_BACK_MINUTES}-minute chapter to start again. Your plan picks up from chapter {chapter}.
      </p>
      <button type="button" onClick={start} className="relative z-10 mt-8 flex h-48 items-center justify-center gap-8 self-start rounded-full bg-[#331B04] px-22 text-[16px] text-white">
        <Play size={16} fill="currentColor" aria-hidden="true" /> Start {WELCOME_BACK_MINUTES} min
      </button>
    </section>
  )
}
