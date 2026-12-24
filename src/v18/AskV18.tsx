import { ArrowUp } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { needsHelp } from './safety'
import { play } from './sound'
import { markRisk } from './store'
import './v18.css'

/**
 * Design v18: asking is a field at the end of Today and Journey. v15's floating ask button sat on top of whatever was
 * under it (audit B7); a field in the page is found by reading down and never covers anything.
 */
export function AskV18({ placeholder }: { placeholder: string }) {
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const send = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    // Read for risk before anything answers it: help first, no session (audit J494, F1).
    if (needsHelp(text)) {
      markRisk()
      return navigate('/help-now', { state: { heard: true } })
    }
    play('step')
    navigate('/chat', { state: { ask: text.trim() } })
  }
  return (
    <form role="search" aria-label="Ask Aurelia" onSubmit={send} className="v18-field v18-card flex h-56 items-center gap-8 rounded-full pl-20 pr-6">
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} aria-label={placeholder} enterKeyHint="send" className={`min-w-0 flex-1 bg-transparent text-[17px] leading-[26px] outline-none placeholder:text-[#75644F] text-[#331B04]`} />
      <button type="submit" aria-label="Send" disabled={!text.trim()} className="u-press flex size-44 shrink-0 items-center justify-center rounded-full bg-[#331B04] text-white disabled:bg-[#F1E8DA] disabled:text-[#8C7B69]">
        <ArrowUp size={18} aria-hidden="true" />
      </button>
    </form>
  )
}
