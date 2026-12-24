import type { ComponentType } from 'react'
import type { Id } from '../registry'
import { ChangeCard, HealthCard, KeepCard, MemoryCard, NoteCard, PlanCard, ReminderCard, StartCard, TonightCard, WeekCard } from './mine'
import { BreatheCard, PracticeCard } from './practice'
import { Quiet, type CardProps } from './ui'
import { HelpCard, MedicalCard, MessageCard, NightCard, OptionsCard, UrgentCard, WorryCard } from './words'

/** The card of every answer that has one. The type makes a missing one a build error; `cards.test.tsx` renders them all. */
const CARDS: Record<Id, ComponentType<CardProps> | null> = {
  help: HelpCard, urgent: UrgentCard, medical: MedicalCard,
  practice: PracticeCard, breathe: BreatheCard, night: NightCard, worry: WorryCard, message: MessageCard, week: WeekCard, note: NoteCard, plan: PlanCard, reminder: ReminderCard,
  tonight: TonightCard, change: ChangeCard, start: StartCard, health: HealthCard, keep: KeepCard, memory: MemoryCard,
  choice: OptionsCard, listen: OptionsCard, menu: OptionsCard, cannot: OptionsCard, hello: OptionsCard,
  about: null, thanks: null, session: null,
}
export function InteractionCard(p: CardProps) {
  // "Shorter" without a plan is a practice; a breathing wish with a health note is one too, inside BreatheCard.
  const Card = p.id === 'change' && !p.world.ctx.plan ? PracticeCard : CARDS[p.id]
  if (!Card) return null
  return (
    <>
      <Card {...p} />
      {p.data.unsure && !p.data.state && <Quiet onClick={() => p.run({ label: 'Not what I meant', run: 'menu' })}>Not what I meant</Quiet>}
    </>
  )
}
