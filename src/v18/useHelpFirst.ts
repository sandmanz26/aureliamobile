import { useNavigate } from 'react-router-dom'
import { needsHelp } from './safety'
import { markRisk } from './store'
import { useV18 } from './useV18'
import { useV24 } from '../v24/useV24'

/** In the chat, on v18, and on v24 in every field that takes text (J523): what is about to be sent is read for risk first. True means help is on screen and nothing was sent. */
export function useHelpFirst() {
  const v18 = useV18()
  const v24 = useV24()
  const navigate = useNavigate()
  return (text: string): boolean => {
    if ((!v18 && !v24) || !needsHelp(text)) return false
    markRisk()
    navigate('/help-now', { state: { heard: true } })
    return true
  }
}
