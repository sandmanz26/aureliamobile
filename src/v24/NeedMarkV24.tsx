import { Brain, HeartPulse, Layers, MessageCircle, Moon, Sun, Target, Waves, type LucideIcon } from 'lucide-react'

/**
 * Design 24: the mark of a need, wherever a chat or a plan is listed (J549). One icon for each of the six needs, the
 * same ones Create's feelings use where they exist, so a chat about sleep is told from one about focus before a word
 * is read. The tile is neutral; it is gold-tinted only for the plan the person is on, so colour says one thing.
 */
const ICONS: Record<string, LucideIcon> = { sleep: Moon, calm: Waves, clarity: Brain, focus: Target, regulate: HeartPulse, energy: Sun }

export function NeedMarkV24({ goal, yours = false, all = false }: { goal: string | null; yours?: boolean; all?: boolean }) {
  const Icon = all ? Layers : goal ? (ICONS[goal] ?? MessageCircle) : MessageCircle
  return (
    <span
      aria-hidden="true"
      data-v24-need-mark={all ? 'all' : (goal ?? 'none')}
      data-v24-yours={yours ? '' : undefined}
      className={`flex size-44 shrink-0 items-center justify-center rounded-12 ${yours ? 'bg-gradient-to-br from-gold-100 to-gold-200 text-gold-800' : 'bg-background-elevated text-icon-default'}`}
    >
      <Icon size={20} strokeWidth={1.75} />
    </span>
  )
}
