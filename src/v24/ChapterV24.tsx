import { Pause, Play, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useAudioPlayer } from '../audio/AudioPlayerContext'
import { PageMeta } from '../components/PageMeta'
import { CoverImage } from '../components/ui/CoverImage'
import { ChapterCheckIn } from '../components/wellness/ChapterCheckIn'
import { readJourney, type Journey } from '../lib/journey'
import { findGoal, onboardingAnswers } from '../lib/onboarding'
import { useHelpFirst } from '../v18/useHelpFirst'
import { findSession } from '../lib/sessions'
import { useChapterClock } from '../v18/useChapter'
import { addPlay } from '../v18/store'
import { addKind } from '../v19/store'
import { timeline, type Practice } from '../v18/practice'
import { chapterArmed, chapterV24, leftV24 } from './chapter'
import { AfterV24 } from './CareV24'

/**
 * Design v24: the person's own chapter as a real practice. The practice is the brain's pick for their goal and health
 * notes (`chapter.ts`); it has its own clock (`useChapterClock`, as in design 18), so it ends by itself exactly at the
 * minutes chosen, counts when it ends, and can be carried on later. The recording under it is only a bed on a loop.
 * No sound is added beyond that recording (design 18's cue tones are not used: the standing rule keeps design 8's
 * means). Drawn with design 8's tokens, text styles and its check-in.
 */
export function ChapterV24({ journey }: { journey: Journey }) {
  const [params] = useSearchParams()
  const min = Number(params.get('min'))
  const pick = useMemo(() => chapterV24(journey, onboardingAnswers()?.length ?? 10, Number.isFinite(min) && min > 0 ? min : null), [journey, min])
  if (!pick) return <Navigate to="/wellness" replace />
  return <Running journey={journey} n={pick.n} practice={pick.practice} minutes={pick.minutes} speed={Number(params.get('speed')) || 1} />
}

function Running({ journey, n, practice, minutes, speed }: { journey: Journey; n: number; practice: Practice; minutes: number; speed: number }) {
  const navigate = useNavigate()
  const session = findSession(journey.slug)
  const { playing, load, toggle, track } = useAudioPlayer()
  const helpFirst = useHelpFirst()
  const [ended, setEnded] = useState(false)
  // The chapter's own switch (J524). It was the recording's: with no recording for this plan, or one that would not
  // load, the clock never started. The person arrives here from the tap that starts the chapter, so it starts running.
  const [running, setRunning] = useState(() => chapterArmed())
  const bed = playing && track?.slug === `${journey.slug}#ch${n}`
  const [now, setNow] = useState(journey)
  const slug = `${journey.slug}#ch${n}`

  useEffect(() => {
    if (session) load({ slug, href: `/play/${journey.slug}`, title: `Chapter ${n} · ${journey.name}`, author: 'Aurelia', photo: session.photo, gradient: session.gradient })
  }, [session, load, slug, journey.slug, journey.name, n])

  const clock = useChapterClock({
    on: !ended, slug: journey.slug, chapter: n, practice, minutes, playing: running, speed,
    onEnd: () => setEnded(true),
  })
  // J529: every line of the chapter, the one being said in the middle of the screen.
  const { cues } = useMemo(() => timeline(practice, minutes), [practice, minutes])
  const at = ended ? cues.length : cues.findIndex((c) => c.at === clock.cue.at)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const centre = () => {
      const el = box.current?.querySelector<HTMLElement>('[data-v24-line="now"]')
      if (!box.current || !el) return
      const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      box.current.scrollTo?.({ top: el.offsetTop - box.current.clientHeight / 2 + el.clientHeight / 2, behavior: calm ? 'auto' : 'smooth' })
    }
    centre()
    // A turned phone or a keyboard changes the box: the line being said stays in the middle.
    window.addEventListener('resize', centre)
    return () => window.removeEventListener('resize', centre)
  }, [at])
  useEffect(() => {
    if (ended && bed) toggle()
  }, [ended, bed, toggle])
  // One button: the chapter pauses and carries on, and the bed follows it when there is one.
  const flip = () => {
    const next = !running
    setRunning(next)
    if (track?.slug === slug && playing !== next) toggle()
  }

  // The answer is design 8's own check-in; which kind of practice it was is kept beside it, for the brain's next pick.
  useEffect(() => {
    if (!ended) return
    const id = window.setInterval(() => {
      const j = readJourney()
      if (j && j.checkIns.length > journey.checkIns.length) {
        addKind(j.checkIns[j.checkIns.length - 1].at, practice.id)
        setNow(j)
        window.clearInterval(id)
      }
    }, 400)
    return () => window.clearInterval(id)
  }, [ended, journey.checkIns.length, practice.id])

  const leave = () => {
    if (bed) toggle()
    navigate(-1)
  }
  const left = Math.max(0, clock.total - clock.t)
  const answered = now.checkIns.length > journey.checkIns.length

  return (
    <div data-v24-chapter={ended ? 'ended' : running ? 'playing' : 'paused'} data-v24-bed={bed ? 'on' : 'off'} className="mx-auto flex h-[calc(100dvh-var(--staging-bar,0px))] w-full max-w-[560px] flex-col bg-surface-default px-20 pb-24 pt-16 text-text-primary">
      <PageMeta title={`Chapter ${n}`} />
      <header className="flex items-center justify-between gap-12">
        <p className="text-style-label text-text-secondary">Chapter {n} · {journey.name}</p>
        <button type="button" aria-label={ended ? 'Close' : 'Stop for now. You can carry on later'} onClick={leave} className="u-press flex size-44 shrink-0 items-center justify-center rounded-full border border-border-subtle text-text-primary">
          <X size={18} aria-hidden="true" />
        </button>
      </header>

      {/* J529: the picture is only decoration; the words run, as lyrics do in a music player. */}
      <div className="mt-16 flex items-center gap-12">
        <div className="relative size-64 shrink-0 overflow-hidden rounded-16">
          {session && <CoverImage photo={session.photo} gradient={session.gradient} />}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-style-title text-text-primary">{practice.name}</h1>
          <p className="text-style-body-small mt-2 text-text-secondary">{practice.what}</p>
        </div>
      </div>

      <div ref={box} data-v24-lines="" className="v24-lines relative mt-16 min-h-0 flex-1 overflow-y-auto">
        <ol aria-label="The chapter, line by line" className="flex flex-col gap-16 py-[28dvh]">
          {cues.map((c, i) => (
            <li key={c.at}>
              <button
                type="button"
                data-v24-line={i === at ? 'now' : i < at ? 'said' : 'next'}
                aria-current={i === at ? 'step' : undefined}
                onClick={() => clock.seek(c.at)}
                className={`u-press block min-h-[44px] w-full text-balance text-left transition-colors ${i === at ? 'text-style-title font-semibold text-text-primary' : `text-style-body-large ${i < at ? 'text-text-secondary opacity-60' : 'text-text-secondary'}`}`}
              >
                {c.say}
              </button>
            </li>
          ))}
        </ol>
        <p data-v24-cue="" aria-live="polite" className="sr-only">{ended ? 'That is the chapter.' : clock.cue.say}</p>
      </div>

      <div className="pt-16">
        <div role="progressbar" aria-label="Chapter progress" aria-valuemin={0} aria-valuemax={Math.round(clock.total)} aria-valuenow={Math.round(clock.t)} className="h-4 overflow-hidden rounded-full bg-neutral-200">
          <div className="v8-cta h-full rounded-full" style={{ width: `${(clock.t / clock.total) * 100}%` }} />
        </div>
        <p data-v24-left="" className="text-style-body-small mt-8 text-text-secondary">{ended ? `${minutes} min, done` : leftV24(left)}</p>
        {!ended && (
          <div className="mt-16 flex items-center gap-12">
            <button type="button" data-v24-toggle="" onClick={flip} className="v8-cta text-style-body u-press flex min-h-[52px] flex-1 items-center justify-center gap-8 rounded-full font-medium">
              {running ? <Pause size={16} fill="currentColor" strokeWidth={0} aria-hidden="true" /> : <Play size={16} fill="currentColor" strokeWidth={0} aria-hidden="true" />}
              {running ? 'Pause' : clock.t > 0 ? 'Carry on' : 'Play'}
            </button>
          </div>
        )}
        {/* J528: a chapter can be ended early; the check-in follows, as on design 23's player. */}
        {!ended && (
          <button type="button" data-v24-finish="" onClick={() => setEnded(true)} className="text-style-body-small u-press mx-auto mt-4 flex min-h-[44px] items-center px-16 text-text-secondary">
            Finish now
          </button>
        )}
        {practice.stop && !ended && <p className="text-style-body-small mt-12 text-text-secondary">{practice.stop}</p>}
      </div>

      {ended &&
        createPortal(
          <div className="fixed inset-0 z-50" data-v24-checkin="">
            <div className="absolute inset-0 bg-black/30" />
            <section role="dialog" aria-modal="true" aria-label="How do you feel now?" className="absolute inset-x-0 bottom-0 mx-auto max-h-[86dvh] w-full max-w-[402px] overflow-y-auto rounded-t-24 bg-surface-default px-20 pb-32 pt-16 text-text-primary">
              <ChapterCheckIn initial={journey} goalLabel={findGoal(journey.goal)?.label ?? null} v5 wearable={null} honest onNote={helpFirst} />
              {answered && <AfterV24 journey={now} />}
              <button type="button" data-v24-done="" onClick={() => {
                // A chapter that ended counts in the week whether or not the question after it was answered.
                if (!answered) addPlay()
                navigate('/wellness', { replace: true })
              }} className="text-style-body u-press mt-16 flex min-h-[48px] w-full items-center justify-center rounded-full border border-border-subtle text-text-primary">
                {answered ? 'Done' : 'Not now'}
              </button>
            </section>
          </div>,
          document.body,
        )}
    </div>
  )
}
