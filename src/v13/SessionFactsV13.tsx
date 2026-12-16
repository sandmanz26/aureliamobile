import { CalendarDays, Heart, Play } from 'lucide-react'
import { createdOn, publishInfo } from '../lib/sessionHistory'
import type { SessionRecord } from '../lib/sessions'
import { plainDate } from './plainDate'

/** When it came out, as one small tag beside its maker (U285). It replaces the Details section. */
export function SessionDateTagV13({ session }: { session: SessionRecord }) {
  const live = publishInfo(session) !== null
  const date = plainDate(createdOn(session))
  return (
    <span data-v13-session-date="" className="text-style-label-regular inline-flex h-28 shrink-0 items-center gap-6 rounded-full bg-[#F6EFE4] px-12 text-[#6B5A49]">
      <CalendarDays size={13} aria-hidden="true" className="text-[#B8680B]" />
      <span className="sr-only">{live ? 'Published' : 'Draft from'} </span>
      {live ? date : `Draft, ${date}`}
    </span>
  )
}

/** Played and recreated, each with its icon. */
export function SessionCountsV13({ session }: { session: SessionRecord }) {
  const stats = [
    { label: 'Played', value: session.plays, Icon: Play },
    { label: 'Recreated', value: session.recreated, Icon: Heart },
  ]
  return (
    <dl data-v13-session-counts="" className="mt-16 grid grid-cols-2 gap-12">
      {stats.map(({ label, value, Icon }) => (
        <div key={label} className="flex flex-col-reverse items-center rounded-16 border border-border-subtle p-14">
          <dt className="text-style-label-regular mt-2 text-text-secondary">{label}</dt>
          <dd className="text-style-title-large-regular flex items-center gap-8 tabular-nums text-text-primary">
            <Icon size={18} fill="currentColor" strokeWidth={0} aria-hidden="true" className="text-[#F29A2E]" />
            {value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
