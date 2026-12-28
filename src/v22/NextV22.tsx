import { Phone, Play } from 'lucide-react'
import type { ReactNode } from 'react'

/**
 * Design v22: the one next thing to do, as a button that says what it does. The blind comparison with design 8 found
 * that an orb with only an icon, or a screen with no button, left the next step unclear (docs/reports/ui-battle/).
 * Colours and text size come from the design system: dusk ink on the page, the body text style.
 */
export function NextV22({ kind, onPress, children, at }: { kind: 'play' | 'help' | 'go'; onPress: () => void; children: ReactNode; at: 'today' | 'journey' | 'chat' }) {
  return (
    <button
      type="button"
      data-v22-next={at}
      onClick={onPress}
      className="text-style-body u-press inline-flex min-h-[52px] items-center justify-center gap-8 rounded-full bg-dusk-ink px-24 font-medium text-text-inverse"
    >
      {kind === 'play' && <Play size={16} fill="currentColor" strokeWidth={0} aria-hidden="true" />}
      {kind === 'help' && <Phone size={16} aria-hidden="true" />}
      {children}
    </button>
  )
}
