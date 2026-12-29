import { Check, ChevronRight, Phone } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Journey } from '../lib/journey'
import { dayIndex } from '../v15/milestones'
import { readPlays } from '../v18/store'
import { HEALTH_CHOICES_19, healthHint, type Health19, type Note19 } from '../v19/brain'
import { readHealth19, readKinds, writeHealth19 } from '../v19/store'
import { NIGHT_WORDS, askNight, feelingWords, thisWeek } from '../v20/care'
import { addNight, addWord, readNights, readWords } from '../v20/store'
import { flipOf } from './chapter'
import { ReminderAskV24 } from './MoreV24'

/**
 * Design v24: care around a chapter, in design 8's parts (cards, chips, rows). The rules and the stores are design
 * 19's and 20's; the words are theirs too, already reviewed. Origin, as recorded: the word, the night and the week
 * come from competitor research and the product audit (J506, J494), not from a simulation; help in reach and the
 * health notes come from the simulations and the audits.
 */
const CHIP = 'text-style-body-small u-press inline-flex min-h-[44px] items-center gap-6 rounded-full border px-16'
const chip = (on: boolean) => `${CHIP} ${on ? 'border-gold-500 bg-gold-50 text-text-primary' : 'border-border-subtle bg-surface-default text-text-primary'}`
const CARD = 'rounded-24 border border-border-subtle bg-surface-default p-16'

/** Help, one tap away: a plain row, never styled as a warning. */
export function HelpRowV24({ at }: { at: 'create' | 'progress' | 'me' | 'chat' | 'after' }) {
  return (
    <Link to="/help-now" data-v24-help={at} data-v24-clear="" className="u-press flex min-h-[52px] items-center gap-12 rounded-16 border border-border-subtle bg-surface-default px-16 text-text-primary">
      <Phone size={18} aria-hidden="true" className="shrink-0 text-gold-600" />
      <span className="text-style-body min-w-0 flex-1">Need someone now?</span>
      <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-gold-600" />
    </Link>
  )
}

/** The health notes: taps, no typing. It only changes which practices are offered. */
export function HealthCardV24({ onSaved, initial = readHealth19() }: { onSaved?: (h: Health19) => void; initial?: Health19 }) {
  const [notes, setNotes] = useState<Note19[]>(initial ?? [])
  const [saved, setSaved] = useState(false)
  const save = (h: Health19) => {
    writeHealth19(h)
    setSaved(true)
    onSaved?.(h)
  }
  if (saved) return <p data-v24-health="saved" className="text-style-body-small text-text-secondary">Kept on this phone. You can change it in Me.</p>
  return (
    <section data-v24-health="ask" aria-labelledby="v24-health-title" className={CARD}>
      <h2 id="v24-health-title" className="text-style-title text-text-primary">Anything to work around?</h2>
      <p className="text-style-body-small mt-4 text-text-secondary">It only changes which practices you are offered. It stays on this phone.</p>
      <ul className="mt-12 flex flex-wrap gap-8">
        {HEALTH_CHOICES_19.map((c) => {
          const on = notes.includes(c.id)
          return (
            <li key={c.id}>
              <button type="button" data-v24-note={c.id} aria-pressed={on} onClick={() => setNotes(on ? notes.filter((x) => x !== c.id) : [...notes, c.id])} className={chip(on)}>
                {on && <Check size={14} strokeWidth={3} aria-hidden="true" className="text-gold-700" />}
                {c.label}
              </button>
            </li>
          )
        })}
      </ul>
      <button type="button" data-v24-health-save="" onClick={() => save(notes)} className="v8-cta text-style-body u-press mt-16 flex min-h-[48px] w-full items-center justify-center rounded-full font-medium">
        {notes.length ? 'Work around this' : 'None of these'}
      </button>
      <button type="button" data-v24-health-skip="" onClick={() => save(null)} className="text-style-body-small u-press mx-auto mt-4 flex min-h-[44px] items-center px-16 text-text-secondary">Rather not say</button>
    </section>
  )
}

/** In Me: the health notes as one row that opens the same card. */
export function HealthRowV24() {
  const [open, setOpen] = useState(false)
  const [health, setHealth] = useState(readHealth19)
  return (
    <div data-v24-health-row="">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="u-press flex min-h-[52px] w-full items-center gap-8 text-left">
        <span className="text-style-body min-w-0 flex-1 text-text-primary">Health notes</span>
        <span className="text-style-body-small max-w-[55%] truncate text-text-secondary">{health === null ? 'Not answered' : health.length ? healthHint(health) : 'None'}</span>
        <ChevronRight size={16} aria-hidden="true" className={`shrink-0 text-gold-600 ${open ? 'rotate-90' : ''}`} />
      </button>
      {open && <div className="pb-12"><HealthCardV24 key={String(health)} initial={health} onSaved={(h) => { setHealth(h); setOpen(false) }} /></div>}
    </div>
  )
}

/** After the check-in: help in reach after a low answer, a word for the feeling if they like, the reminder asked once, and, after the first chapter, the health notes once. */
export function AfterV24({ journey }: { journey: Journey }) {
  const last = journey.checkIns[journey.checkIns.length - 1]
  const [word, setWord] = useState<string | null>(null)
  const [health] = useState(readHealth19)
  if (!last) return null
  return (
    <div data-v24-after="" className="mt-16 flex flex-col gap-16 px-12">
      {/* After a low answer help is in reach first, as in design 18: the same row, the same words. */}
      {last.mood <= 2 && <HelpRowV24 at="after" />}
      <div>
        <p className="text-style-body-small text-text-secondary">{word ? 'Kept. Only you see it.' : 'Is there a word for it? Only if you like.'}</p>
        <ul className="mt-8 flex flex-wrap gap-8">
          {feelingWords(last.mood).map((w) => (
            <li key={w}>
              <button type="button" data-v24-word={w} aria-pressed={word === w} onClick={() => { addWord(last.at, w); setWord(w) }} className={chip(word === w)}>
                {word === w && <Check size={14} strokeWidth={3} aria-hidden="true" className="text-gold-700" />}
                {w}
              </button>
            </li>
          ))}
        </ul>
      </div>
      {/* Not after a low answer: nothing there asks for the next one. It is asked after the next chapter instead. */}
      {last.mood > 2 && <ReminderAskV24 journey={journey} />}
      {health === null && journey.checkIns.length === 1 && <HealthCardV24 />}
    </div>
  )
}

/** The morning after a chapter, on the sleep plan, once: how the night was. Three taps and a way past. */
export function NightV24({ journey }: { journey: Journey }) {
  const [now] = useState(() => Date.now())
  const [ask] = useState(() => askNight({ kick: flipOf(journey.goal).id, hour: new Date(now).getHours(), now, played: [...journey.checkIns.map((c) => c.at), ...readPlays().map((p) => p.at)], answered: readNights().map((n) => n.day) }))
  const [said, setSaid] = useState<number | null>(null)
  if (!ask) return null
  if (said !== null) return said ? <p data-v24-night="said" className="text-style-body-small mt-16 text-text-secondary">Kept. Only you see it.</p> : null
  const answer = (n: number) => { addNight(dayIndex(now), n); setSaid(n) }
  return (
    <section data-v24-night="ask" aria-labelledby="v24-night-title" className={`${CARD} mt-16`}>
      <h2 id="v24-night-title" className="text-style-body font-medium text-text-primary">How was the night?</h2>
      <div className="mt-8 flex flex-wrap items-center gap-8">
        {NIGHT_WORDS.map((w, i) => <button key={w} type="button" data-v24-night-word={w} data-v24-clear="" onClick={() => answer(i + 1)} className={chip(false)}>{w}</button>)}
        <button type="button" data-v24-clear="" onClick={() => answer(0)} className="text-style-body-small u-press min-h-[44px] px-12 text-text-secondary">Skip</button>
      </div>
    </section>
  )
}

/** The last seven days in words, from their own check-ins, words and nights. Nothing is compared with anybody. */
export function WeekV24({ journey }: { journey: Journey }) {
  const [w] = useState(() => thisWeek({ now: Date.now(), checkIns: journey.checkIns, unanswered: readPlays().map((p) => p.at), words: readWords(), nights: readNights(), kinds: readKinds() }))
  if (!journey.checkIns.length && !w.chapters) return null
  return (
    <section data-v24-week="" aria-labelledby="v24-week-title" className="mt-24">
      <h2 id="v24-week-title" className="text-style-label text-text-secondary">This week</h2>
      <ul className="mt-8 flex flex-col gap-4">
        {w.lines.map((l) => <li key={l} className="text-style-body-small text-text-primary">{l}</li>)}
      </ul>
    </section>
  )
}
