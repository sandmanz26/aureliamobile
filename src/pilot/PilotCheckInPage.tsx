import { Check, LifeBuoy } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import mood1 from '../assets/moods/mood-1.svg'
import mood2 from '../assets/moods/mood-2.svg'
import mood3 from '../assets/moods/mood-3.svg'
import mood4 from '../assets/moods/mood-4.svg'
import mood5 from '../assets/moods/mood-5.svg'
import { PageMeta } from '../components/PageMeta'
import { addCheckIn, readJourney } from '../lib/journey'
import { readString, writeString } from '../lib/storage'
import HelpRouteV10 from '../v10/HelpRouteV10'
import { kickFlip, layerOf } from '../v15/kickstart'
import { readV15 } from '../v15/store'
import { NOTE_MAX, WORDS, bandOf, valueOf, type CheckinFormat, type PilotFinish } from './shape'
import { nextFormat, readPilot, recordChapter, recordCheckin } from './store'

/**
 * /pilot/check-in (U317, J424): the real check-in after a chapter, for pilot participants only. PlayerV15's Finish
 * comes here instead of the chat; Continue goes on to the chat as before. Asked the way the simulator asks it (a face,
 * a word or a number, rotating), for before the chapter and now, with an optional short note. The note is screened
 * on this device first: a safety word shows Get help now and the note is never sent, only a flag.
 */

const FACE_ART = [mood1, mood2, mood3, mood4, mood5]
const ASK: Record<CheckinFormat, string> = {
  face: 'Tap a face for before and now.',
  word: 'One word for before and now.',
  number: 'A number from 0 to 10 for before and now.',
}
const LAST_FINISH = 'aurelia.pilot.lastFinish'
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function Scale({ format, label, value, onPick }: { format: CheckinFormat; label: string; value: number | null; onPick: (n: number) => void }) {
  const on = 'border-[#331B04] bg-[#FFF7E6]'
  const off = 'border-[#EADFCF] bg-white'
  return (
    <fieldset className="mt-16" data-pilot-scale={label}>
      <legend className="text-[14px] font-medium text-text-primary">{label}</legend>
      {format === 'face' && (
        <div className="mt-8 grid grid-cols-5 gap-8">
          {FACE_ART.map((src, i) => (
            <button key={i} type="button" aria-label={`${label}: ${WORDS[i]}`} aria-pressed={value === i} onClick={() => onPick(i)} className={`u-press flex h-56 items-center justify-center rounded-16 border ${value === i ? on : off}`}>
              <img src={src} alt="" className="size-32" />
            </button>
          ))}
        </div>
      )}
      {format === 'word' && (
        <div className="mt-8 grid grid-cols-5 gap-6">
          {WORDS.map((w, i) => (
            <button key={w} type="button" aria-pressed={value === i} onClick={() => onPick(i)} className={`u-press h-48 rounded-full border px-4 text-[14px] text-text-primary ${value === i ? on : off}`}>
              {cap(w)}
            </button>
          ))}
        </div>
      )}
      {format === 'number' && (
        <div className="mt-8 grid grid-cols-6 gap-6">
          {Array.from({ length: 11 }, (_, n) => (
            <button key={n} type="button" aria-label={`${label}: ${n}`} aria-pressed={value === n} onClick={() => onPick(n)} className={`u-press h-44 rounded-12 border text-[16px] tabular-nums text-text-primary ${value === n ? on : off}`}>
              {n}
            </button>
          ))}
        </div>
      )}
    </fieldset>
  )
}

export default function PilotCheckInPage() {
  const navigate = useNavigate()
  const finish = useLocation().state as PilotFinish | null
  const [record] = useState(readPilot)
  const format = useMemo(() => (record ? nextFormat(record) : 'face'), [record])
  const v15 = readV15()
  const flip = kickFlip(v15?.kick)
  // The chapter is recorded once per Finish tap, even if this screen reloads (the tap's id is kept for the tab).
  const [ch] = useState(() => {
    if (!record || !finish) return 0
    if (readString(LAST_FINISH, 'session') !== finish.id) {
      writeString(LAST_FINISH, finish.id, 'session')
      const lead = flip ? flip.leads[layerOf(record.played + 1, flip.shape)].lead : 'unknown'
      recordChapter({ flip: flip?.id ?? 'none', lead, minutes: Math.max(1, Math.round(finish.minutes)), listened: Math.max(0, Math.round(finish.listened)) })
    }
    return readPilot()?.played ?? record.played
  })
  const [before, setBefore] = useState<number | null>(null)
  const [after, setAfter] = useState<number | null>(null)
  const [note, setNote] = useState('')
  const [phase, setPhase] = useState<'ask' | 'sending' | 'saved' | 'queued' | 'crisis' | 'care'>('ask')

  if (!record || !finish) return <Navigate to="/home" replace />

  function next() {
    navigate(finish!.next, { replace: true, state: finish!.nextState })
  }

  async function save() {
    if (before === null || after === null) return
    setPhase('sending')
    const text = note.trim()
    // Screened here first (the app's own safety screen, v11); the server screens again.
    const { screenBriefV11 } = await import('../admin/data/safetyScreen')
    const level = text ? screenBriefV11(text).level : 'ok'
    const flag = level === 'crisis' || level === 'care' ? level : undefined
    const r = await recordCheckin({ ch, format, before: valueOf(format, before), after: valueOf(format, after), ...(flag ? { safety: flag } : text ? { note: text } : {}) })
    // The v15 journey counts the chapter too (its 1–5 mood is the band of "now").
    if (readJourney()) addCheckIn(bandOf(valueOf(format, after)) + 1)
    setPhase(flag ?? (r.ok ? 'saved' : 'queued'))
  }

  const shell = 'flex min-h-dvh flex-col bg-[radial-gradient(120%_60%_at_50%_0%,#FFF1DB_0%,#FFFFFF_62%)] lg:items-center lg:justify-center lg:py-40'
  const card = 'flex w-full flex-1 flex-col px-20 pb-[max(24px,env(safe-area-inset-bottom))] pt-24 lg:max-w-[520px] lg:flex-none lg:rounded-24 lg:bg-white lg:pt-32 lg:shadow-[0_5px_24px_4px_rgba(0,0,0,0.05)]'
  const primary = 'u-press flex h-56 w-full items-center justify-center rounded-full bg-[#331B04] text-[17px] font-semibold text-white disabled:opacity-40'

  if (phase === 'crisis' || phase === 'care') {
    return (
      <div data-pilot-checkin="help" className={shell}>
        <PageMeta title="Get help now" />
        <div className={card}>
          {phase === 'crisis' ? (
            <HelpRouteV10 />
          ) : (
            <>
              <h1 className="text-[26px] font-normal leading-[34px] text-text-primary">Thank you for telling us</h1>
              <p className="mt-10 text-[16px] font-light leading-[24px] text-text-secondary">This can help alongside, not instead of, talking to a doctor or therapist. If it gets heavier, help is one tap away.</p>
              <Link to="/help-now" className="u-press mt-16 inline-flex items-center gap-8 self-start py-8 text-[15px] font-medium text-[#8A4B08]"><LifeBuoy size={16} aria-hidden="true" />Get help now</Link>
            </>
          )}
          <p className="mt-16 text-[13px] leading-[19px] text-text-secondary" data-pilot-note-kept="flag-only">Your check-in was saved. Your note was not kept.</p>
          <div className="mt-auto pt-24">
            <button type="button" className={primary} onClick={next}>Continue</button>
          </div>
        </div>
      </div>
    )
  }

  if (phase === 'saved' || phase === 'queued') {
    return (
      <div data-pilot-checkin="done" className={shell}>
        <PageMeta title="Check-in saved" />
        <div className={card}>
          <span className="flex size-48 items-center justify-center rounded-full bg-[#FFF1DB] text-[#331B04]"><Check size={24} aria-hidden="true" /></span>
          <h1 className="mt-18 text-[28px] font-medium leading-[34px] tracking-[-0.02em] text-text-primary">Thank you</h1>
          <p className="mt-8 text-[15px] leading-[22px] text-text-secondary">{phase === 'saved' ? 'Your check-in is saved.' : 'Saved on this phone. It will be sent next time you’re online.'}</p>
          <div className="mt-auto pt-24">
            <button type="button" className={primary} onClick={next}>Continue</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div data-pilot-checkin={format} className={shell}>
      <PageMeta title="Check in" />
      <div className={card}>
        <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#A0611A]">Chapter {ch} done · pilot</p>
        <h1 className="mt-6 text-[28px] font-medium leading-[34px] tracking-[-0.02em] text-text-primary">How did it feel?</h1>
        <p className="mt-8 text-[15px] leading-[22px] text-text-secondary">{ASK[format]}</p>

        <Scale format={format} label="Before" value={before} onPick={setBefore} />
        <Scale format={format} label="Now" value={after} onPick={setAfter} />

        <label className="mt-20 block">
          <span className="text-[14px] font-medium text-text-primary">Anything to add? <span className="font-normal text-text-secondary">Optional</span></span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value.slice(0, NOTE_MAX))}
            maxLength={NOTE_MAX}
            rows={3}
            placeholder="A few words, in your own way"
            className="mt-6 w-full resize-none rounded-12 border border-[#EADFCF] bg-white px-14 py-10 text-[16px] leading-[22px] text-text-primary outline-none focus:border-[#C98A00]"
            data-pilot-note=""
          />
          <span className="mt-2 block text-right text-[12px] text-text-secondary tabular-nums">{note.length}/{NOTE_MAX}</span>
        </label>

        <div className="mt-auto flex flex-col gap-6 pt-20">
          <button type="button" className={primary} disabled={before === null || after === null || phase === 'sending'} onClick={save} data-pilot-save="">
            {phase === 'sending' ? 'Saving…' : 'Save check-in'}
          </button>
          <button type="button" className="u-press mx-auto py-8 text-[14px] text-text-secondary" onClick={next}>Skip</button>
        </div>
      </div>
    </div>
  )
}
