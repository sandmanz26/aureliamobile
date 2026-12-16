import { Bell, Check, MessageCircle, Play } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { FIRST_CHAPTERS, readJourney, reminderIcs, setReminder } from '../lib/journey'
import { MIN_CHECKINS, type Bar, type Insight, type Noticed } from './noticed'
import { SectionHeaderV13 } from './SectionHeaderV13'

const GOLD = '#F2B705'
const SOFT = '#FBE3A1'
const CLAY = '#D98A5F'
const CLAY_SOFT = '#EBCFBC'
const ACTION = 'u-press -mb-8 mt-8 inline-flex min-h-[44px] items-center gap-8 text-style-body-small text-[#8A4B08]'

/** Three insights on one card: the conclusion, its labelled evidence, one thing to do about it (U282). */
export function NoticedV13({ insights, example }: Noticed) {
  return (
    <section data-pg-section="progress.noticed" data-v13-noticed={example ? 'example' : insights.length ? 'own' : 'learning'} aria-labelledby="v13-noticed">
      <SectionHeaderV13
        id="v13-noticed"
        title="What Aurelia noticed"
        pg="progress.noticed"
        example={example}
        caption={insights.length ? undefined : `After about ${MIN_CHECKINS} check-ins, Aurelia can start to tell you what works for you.`}
      />
      {insights.length > 0 && (
        <ul className="mt-16 rounded-[20px] border border-border-subtle bg-surface-default px-16 lg:flex lg:px-0">
          {insights.map((insight, i) => (
            <li key={insight.id} data-v13-insight={insight.id} className={`py-16 lg:flex-1 lg:px-20 ${i ? 'border-t border-[#EFE8DD] lg:border-l lg:border-t-0' : ''}`}>
              <h3 className="text-style-body text-text-primary">{insight.title}</h3>
              {insight.id === 'what' ? <Rows bars={insight.bars} /> : <Columns bars={insight.bars} low={insight.id === 'hard'} />}
              <Action insight={insight} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

const spoken = (b: Bar) => `${b.name ?? b.label}: ${b.value === null ? 'not enough yet' : b.value >= 0.75 ? 'high' : b.value >= 0.5 ? 'medium' : 'low'}`

function Columns({ bars, low }: { bars: Bar[]; low: boolean }) {
  return (
    <div role="img" aria-label={bars.map(spoken).join(', ')} className="mt-12 flex gap-8">
      {bars.map((b, i) => (
        <span key={i} className="flex min-w-0 flex-1 flex-col items-center gap-6">
          <span className="flex h-48 w-12 items-end overflow-hidden rounded-full bg-[#F6F0E6]">
            <span
              className="w-full rounded-full"
              style={{ height: `${(b.value ?? 0) * 100}%`, background: low ? (b.on ? CLAY : CLAY_SOFT) : b.on ? GOLD : SOFT }}
            />
          </span>
          <span className={`text-[12px] leading-[16px] ${b.on ? 'font-medium text-text-primary' : 'text-text-secondary'}`}>{b.label}</span>
        </span>
      ))}
    </div>
  )
}

function Rows({ bars }: { bars: Bar[] }) {
  return (
    <div role="img" aria-label={bars.map(spoken).join(', ')} className="mt-12 flex flex-col gap-8">
      {bars.map((b) => (
        <span key={b.label} className="flex items-center gap-12">
          <span className={`w-[112px] shrink-0 truncate text-[12px] leading-[16px] ${b.on ? 'font-medium text-text-primary' : 'text-text-secondary'}`}>{b.label}</span>
          <span className="min-w-0 flex-1 overflow-hidden rounded-full bg-[#F6F0E6]">
            <span className="block h-8 rounded-full" style={{ width: `${(b.value ?? 0) * 100}%`, background: b.on ? GOLD : SOFT }} />
          </span>
        </span>
      ))}
    </div>
  )
}

function Action({ insight }: { insight: Insight }): ReactNode {
  if (insight.id === 'when') return <RemindMe time={insight.time} label={insight.action} />
  const to = insight.id === 'what' ? insight.playTo : insight.chatTo
  return (
    <Link to={to} className={ACTION}>
      {insight.id === 'what' ? <Play size={13} fill="currentColor" strokeWidth={0} aria-hidden="true" /> : <MessageCircle size={15} aria-hidden="true" />}
      {insight.action}
    </Link>
  )
}

/** The app's own reminder: a calendar file, because nothing here can send a push yet. */
function RemindMe({ time, label }: { time: string; label: string }) {
  const [saved, setSaved] = useState(false)
  function remind() {
    const ics = reminderIcs({ name: readJourney()?.name ?? 'Time for you', time, remaining: FIRST_CHAPTERS, url: `${window.location.origin}/home` })
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'aurelia-reminder.ics'
    a.click()
    URL.revokeObjectURL(url)
    setReminder(time)
    setSaved(true)
  }
  if (saved) {
    return (
      <p role="status" className="-mb-8 mt-8 flex min-h-[44px] items-center gap-8 text-style-body-small text-[#2E6F3E]">
        <Check size={15} strokeWidth={2.4} aria-hidden="true" /> Open the file to add it to your calendar.
      </p>
    )
  }
  return (
    <button type="button" onClick={remind} className={ACTION}>
      <Bell size={15} aria-hidden="true" />
      {label}
    </button>
  )
}
