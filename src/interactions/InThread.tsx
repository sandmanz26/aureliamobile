import { useCallback, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Message } from '../chat/thread'
import { useJourneyV15 } from '../v15/useJourneyV15'
import { useBeginChapter } from '../v18/useChapter'
import { InteractionCard } from './cards'
import { WorryReturn } from './cards/words'
import { CHIPS, type CardData, type Option } from './registry'
import { realWorld } from './state'

/** One answer's card in the real thread: what is done on it is remembered with the message. */
export default function InThread({ message, onData, onRun }: { message: Message; onData: (id: number, d: Partial<CardData>) => void; onRun: (o: Option) => void }) {
  const navigate = useNavigate()
  const j = useJourneyV15()
  const start = useBeginChapter()
  const { id, interaction } = message
  const patch = useCallback((d: Partial<CardData>) => onData(id, d), [id, onData])
  // The card arrives after the thread has scrolled to the words: bring a new one into view, once.
  const box = useRef<HTMLDivElement>(null)
  const { at } = message
  useEffect(() => {
    if (Date.now() - at < 5000) box.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
  }, [at])
  if (!interaction) return null
  return (
    <div ref={box} className="scroll-mb-12"><InteractionCard
      id={interaction.id} data={interaction.data} world={realWorld} patch={patch} go={(p) => navigate(p)}
      run={(o) => (o.run === 'help' ? (realWorld.keep.risk(), navigate('/help-now', { state: { heard: true } })) : onRun(o))}
      begin={(minutes) => (j.flip ? start(j.flip, (j.progress?.done ?? 0) + 1, 'chat', { minutes }) : navigate('/start'))}
    /></div>
  )
}
/** Above the thread: the worry that comes back, or, on a day with risk, people to call and nothing else. */
export const Returning = () => (realWorld.ctx.risk ? <InteractionCard id="help" data={{}} world={realWorld} patch={() => {}} run={() => {}} go={() => {}} begin={() => {}} /> : <WorryReturn world={realWorld} />)
/** On an empty chat: what it can do, in sentences a person might say. A tap sends one. */
export const Offers = ({ onSay }: { onSay: (text: string) => void }) => (
  <div className="u-message mt-20 flex flex-col gap-10" data-offers="">
    <p className="text-[14px] leading-[20px] text-[#6B5A49]">Or say something like</p>
    <div className="flex flex-wrap gap-8">
      {CHIPS.map((c) => <button key={c} type="button" onClick={() => onSay(c)} className="v18-choice u-press min-h-[44px] rounded-full border border-[#EAD9B6] bg-white px-16 text-left text-[15px] leading-[20px] text-[#331B04]">{c}</button>)}
    </div>
  </div>
)
