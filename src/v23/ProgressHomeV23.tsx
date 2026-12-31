import { ArrowRight, ChevronRight, Play } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { readJourney } from '../lib/journey'
import { storyData } from '../lib/journeyStory'
import { onboardingAnswers } from '../lib/onboarding'
import { COVER_PHOTOS, unsplash } from '../lib/photos'
import { CURRENT_USER } from '../lib/people'
import { SESSIONS, findSession, isPublished } from '../lib/sessions'
import { readSources } from '../lib/sourceSync'
import { impactFor } from '../v15/impact'
import { ImpactCardV23 } from './ImpactV23'
import ProgressV24 from '../v24/ProgressV24'
import { useV24 } from '../v24/useV24'
import { LineV23 } from './LineV23'
import { progressV23, rowsV23, type RowV23 } from './progress'

/**
 * Design v23: Progress as one calm page (the view of v14 the business owner asked to keep, J381 and J441), drawn
 * with design 8's tokens and text styles. One sentence over the person's own line, the next chapter on a dark card,
 * two quiet rows, then Others: what the sessions they shared did for other people (J426). Journey and Plan are not
 * two tabs with the same content any more (J370): the journey is one row, and the plan is one tap inside it.
 */
export default function ProgressHomeV23({ onOpen }: { onOpen: (view: RowV23['view'] | 'Others') => void }) {
  // Design 24 has its own Progress (J547): the plan the person is on, then their chats under their plans.
  return useV24() ? <ProgressV24 onOpen={onOpen} /> : <ProgressHomeV23Only onOpen={onOpen} />
}

function ProgressHomeV23Only({ onOpen }: { onOpen: (view: RowV23['view'] | 'Others') => void }) {
  const navigate = useNavigate()
  const [journey] = useState(readJourney)
  const story = useMemo(() => storyData(journey?.checkIns ?? []), [journey])
  const p = useMemo(() => progressV23(journey, story), [journey, story])
  const sources = useMemo(() => Object.values(readSources(onboardingAnswers()?.wearable)).filter((v) => v !== null).length, [])
  const impact = useMemo(
    () => impactFor(SESSIONS, { author: CURRENT_USER, isPublished: (slug) => { const s = findSession(slug); return !!s && isPublished(s) }, firstTime: p.first }),
    [p.first],
  )
  const photo = unsplash(COVER_PHOTOS[findSession(journey?.slug)?.photo ?? 'sleep'] ?? '', 160, 160)
  return (
    <div data-v23-progress={p.first ? 'new' : 'plan'} className="mx-auto mt-24 w-full max-w-[560px]">
      <section aria-labelledby="v23-you">
        <h2 id="v23-you" className="text-style-label text-text-secondary">You</h2>
        <p data-v23-sentence="" className="text-style-headline mt-8 text-balance text-text-primary">{p.sentence}</p>
        <LineV23 p={p} />
      </section>
      <button
        type="button"
        data-v23-next=""
        aria-label={`${p.title}${p.minutes ? `, ${p.minutes}` : ''}. ${p.why}`}
        onClick={() => navigate(journey ? journey.href : '/chat')}
        className="u-press mt-24 flex w-full items-center gap-12 rounded-24 bg-espresso-900 p-12 pr-16 text-left text-text-inverse"
      >
        <img src={photo} alt="" className="size-64 shrink-0 rounded-16 object-cover" />
        <span className="min-w-0 flex-1">
          <span className="text-style-body block">{p.title}</span>
          <span className="text-style-label-regular mt-2 block text-gold-100">{p.why}</span>
        </span>
        <span aria-hidden="true" className="flex shrink-0 flex-col items-center gap-4">
          <span className="v8-cta flex size-44 items-center justify-center rounded-full">
            {journey ? <Play size={16} fill="currentColor" strokeWidth={0} /> : <ArrowRight size={18} strokeWidth={2.2} />}
          </span>
          {p.minutes && <span className="text-style-label-regular text-gold-100">{p.minutes}</span>}
        </span>
      </button>
      <ul data-v23-rows="" className="mt-16">
        {rowsV23(story.chaptersDone, p.first, sources).map((r, i) => (
          <li key={r.view} className={i ? 'border-t border-border-subtle' : ''}>
            <button type="button" data-v23-row={r.view} onClick={() => onOpen(r.view)} className="u-press flex min-h-[52px] w-full items-center gap-8 text-left">
              <span className="text-style-body min-w-0 flex-1 text-text-primary">{r.label}</span>
              <span className="text-style-body-small text-text-secondary">{r.value}</span>
              <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-gold-600" />
            </button>
          </li>
        ))}
      </ul>
      <section aria-labelledby="v23-others" className="mt-32">
        <h2 id="v23-others" className="text-style-label text-text-secondary">Others</h2>
        <div className="mt-8">
          <ImpactCardV23 impact={impact} onOpen={() => onOpen('Others')} onPublish={() => navigate('/sessions')} />
        </div>
      </section>
    </div>
  )
}
