import { ChevronRight, MessagesSquare } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ChatKept } from '../chat/ChatSessionContext'
import type { Journey } from '../lib/journey'
import { storyData } from '../lib/journeyStory'
import { progressV23 } from '../v23/progress'
import { count, overallV24 } from './overview'

/**
 * Design 24 (J537): Progress for a person with more than one need. Before, Progress told one plan's story even when
 * the person had talked with Aurelia about several things. Now it opens on all of them: each plan with its own
 * sentence (from its own check-ins), its chapters and the chats that belong to it; a tap opens that plan's own page.
 * Design 8's cards and rows.
 */
export function OverviewV24({ plans, chats, onOpen }: { plans: Journey[]; chats: ChatKept[]; onOpen: (plan: Journey) => void }) {
  const loose = chats.filter((c) => !plans.some((p) => p.goal === c.goal)).length
  return (
    <div data-v24-overview="">
      <section aria-labelledby="v24-all">
        <h2 id="v24-all" className="text-style-label text-text-secondary">You</h2>
        <p data-v23-sentence="" className="text-style-headline mt-8 text-balance text-text-primary">{overallV24(plans)}</p>
      </section>
      <ul className="mt-24 flex flex-col gap-12">
        {plans.map((plan, i) => {
          const p = progressV23(plan, storyData(plan.checkIns))
          const mine = chats.filter((c) => c.goal === plan.goal).length
          return (
            <li key={plan.goal ?? plan.name}>
              <button type="button" data-v24-plan-card={i === 0 ? 'now' : 'kept'} data-v24-clear="" onClick={() => onOpen(plan)} className="u-press flex w-full items-center gap-12 rounded-24 border border-border-subtle bg-surface-default p-16 text-left">
                <span className="min-w-0 flex-1">
                  <span className="text-style-body block font-semibold text-text-primary">{plan.name}</span>
                  <span className="text-style-body-small mt-2 block text-text-primary">{plan.checkIns.length ? p.sentence : 'Not started yet.'}</span>
                  <span className="text-style-body-small mt-4 block text-text-secondary">{[count(plan.checkIns.length, 'chapter'), mine ? count(mine, 'chat') : null, i === 0 ? 'on this now' : null].filter(Boolean).join(' · ')}</span>
                </span>
                <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-gold-600" />
              </button>
            </li>
          )
        })}
      </ul>
      <Link to="/chats" data-v24-overview-chats="" data-v24-clear="" className="u-press mt-16 flex min-h-[52px] items-center gap-12 border-t border-border-subtle text-text-primary">
        <MessagesSquare size={18} aria-hidden="true" className="shrink-0 text-gold-600" />
        <span className="text-style-body min-w-0 flex-1">All chats</span>
        <span className="text-style-body-small text-text-secondary">{chats.length ? `${chats.length}${loose ? `, ${loose} with no plan` : ''}` : 'None yet'}</span>
        <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-gold-600" />
      </Link>
    </div>
  )
}
