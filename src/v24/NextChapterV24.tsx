import { Play } from 'lucide-react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAudioPlayerIfAny } from '../audio/AudioPlayerContext'
import type { Journey } from '../lib/journey'
import { onboardingAnswers } from '../lib/onboarding'
import { COVER_PHOTOS, unsplash } from '../lib/photos'
import { findSession } from '../lib/sessions'
import { LIGHT_MINUTES } from '../v18/practice'
import { armChapter, leftV24, nextV24 } from './chapter'
import { PlayDockV24 } from './MoreV24'
import { CHAPTER_IS } from './words'

/**
 * Design v24: the next chapter on design 8's dark card. One tap plays (the sound starts from that tap, the only place
 * a browser allows it); the practice and its reason are the brain's; a shorter one is one tap under it; a chapter left
 * half-way is carried on. On a day when something typed read as risk, no chapter is offered: help is.
 */
export function NextChapterV24({ journey, at }: { journey: Journey; at: 'progress' | 'create' }) {
  const navigate = useNavigate()
  const audio = useAudioPlayerIfAny()
  const next = useMemo(() => nextV24(journey, onboardingAnswers()?.length ?? 10), [journey])
  const session = findSession(journey.slug)
  // Help is a row of its own on Create and on Progress, right under where this card would be.
  if (next.state === 'risk') return null
  const begin = (minutes?: number) => {
    armChapter()
    if (session) audio?.playTrack?.({ slug: `${journey.slug}#ch${next.n}`, href: `/play/${journey.slug}`, title: `Chapter ${next.n} · ${journey.name}`, author: 'Aurelia', photo: session.photo, gradient: session.gradient })
    navigate(`/play/${journey.slug}${minutes ? `?min=${minutes}` : ''}`)
  }
  const photo = unsplash(COVER_PHOTOS[session?.photo ?? 'sleep'] ?? '', 160, 160)
  const name = next.practice?.name ?? journey.name
  const carry = next.state === 'carry'
  const label = carry ? `Carry on with chapter ${next.n}` : `Play chapter ${next.n}`
  return (
    <section data-v24-next={next.state} data-v24-at={at} aria-label="Your next chapter" className="mt-24 rounded-24 bg-espresso-900 p-12 text-text-inverse">
      <div className="flex items-center gap-12">
        <img src={photo} alt="" className="size-64 shrink-0 rounded-16 object-cover" />
        <div className="min-w-0 flex-1">
          <p className="text-style-body">Chapter {next.n} · {name}</p>
          <p data-v24-why="" className="text-style-label-regular mt-2 text-gold-100">{carry ? leftV24(next.minutes * 60 - next.at) : [`${next.minutes} min`, next.why].filter(Boolean).join(' · ')}</p>
          {next.n === 1 && !carry && <p data-v24-chapter-is="" className="text-style-label-regular mt-2 text-gold-100">{CHAPTER_IS}</p>}
        </div>
      </div>
      <button type="button" data-v24-play="" data-v24-clear="" onClick={() => begin(carry ? next.minutes : undefined)} className="v8-cta text-style-body u-press mt-12 flex min-h-[52px] w-full items-center justify-center gap-8 rounded-full font-medium">
        <Play size={16} fill="currentColor" strokeWidth={0} aria-hidden="true" />
        {label}
      </button>
      {next.shorter && (
        <button type="button" data-v24-shorter="" data-v24-clear="" onClick={() => begin(LIGHT_MINUTES)} className="text-style-body-small u-press mx-auto flex min-h-[44px] items-center px-16 text-gold-100">
          Shorter · {LIGHT_MINUTES} min
        </button>
      )}
      {at === 'create' && <PlayDockV24 journey={journey} begin={begin} />}
    </section>
  )
}
