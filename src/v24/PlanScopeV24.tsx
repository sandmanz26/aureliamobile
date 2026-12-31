import { NeedMarkV24 } from './NeedMarkV24'
import { Check, ChevronDown } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Journey } from '../lib/journey'
import { NO_PLAN_SCOPE, chatsWord, planState } from './progressV24'

/**
 * Design 24 (J548): which plan a page is about, as ONE control that stays the same size whether there are two plans
 * or twenty, and whether a plan's name has five letters or forty. A button says the scope; a sheet lists every plan
 * with its whole name, where it stands, how many chats it has, and which one the person is on. Used on Progress and,
 * as a filter, on the Chats page. Choosing only changes what is shown.
 *
 * It replaced a strip of tabs: with a third plan of a long name the strip ran off the screen, and what was off the
 * screen could only be found by scrolling sideways.
 */
export const FOCUS_V24 = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-interactive-primary'

interface Props {
  plans: Pick<Journey, 'goal' | 'name' | 'checkIns'>[]
  /** How many chats a plan has. */
  count: (goal: string) => number
  total: number
  /** Chats that named no need; with `withNone` they are a row of their own. */
  none?: number
  withNone?: boolean
  /** The plan the person is on. */
  current: string | null
  picked: string | null
  onPick: (goal: string | null) => void
  title?: string
}

export function PlanScopeV24({ plans, count, total, none = 0, withNone = false, current, picked, onPick, title = 'Show progress for' }: Props) {
  const [open, setOpen] = useState(false)
  const control = useRef<HTMLButtonElement>(null)
  // The focus goes back to the control, also where a tap does not focus a button (Safari).
  const close = () => {
    setOpen(false)
    control.current?.focus()
  }
  if (plans.length < 2) return null
  const name = picked === NO_PLAN_SCOPE ? 'No plan yet' : (plans.find((p) => p.goal === picked)?.name ?? 'All plans')
  return (
    <>
      <button
        ref={control}
        type="button"
        data-v24-plan-control={picked ?? 'all'}
        data-v24-clear=""
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${title}: ${name}. Change`}
        onClick={() => setOpen(true)}
        className={`u-press text-style-body-small flex min-h-[44px] max-w-full items-center gap-8 rounded-full border border-border-default bg-surface-default px-16 py-6 text-left text-text-primary ${FOCUS_V24}`}
      >
        <span className="line-clamp-2 min-w-0">{name}</span>
        <ChevronDown size={16} aria-hidden="true" className="shrink-0 text-icon-secondary" />
      </button>
      {open && (
        <Sheet
          title={title}
          onClose={close}
          rows={[
            { goal: null, name: 'All plans', line: chatsWord(total), mine: false },
            ...plans.map((p) => ({ goal: p.goal, name: p.name, line: `${planState(p)} · ${chatsWord(p.goal ? count(p.goal) : 0)}`, mine: p.goal === current })),
            ...(withNone && none > 0 ? [{ goal: NO_PLAN_SCOPE as string | null, name: 'No plan yet', line: chatsWord(none), mine: false }] : []),
          ]}
          picked={picked}
          onPick={(goal) => {
            close()
            onPick(goal)
          }}
        />
      )}
    </>
  )
}

interface Row {
  goal: string | null
  name: string
  line: string
  mine: boolean
}

function Sheet({ title, rows, picked, onPick, onClose }: { title: string; rows: Row[]; picked: string | null; onPick: (goal: string | null) => void; onClose: () => void }) {
  const id = useId()
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // The focus starts on the row that is chosen, so the keyboard begins where the eye does.
    const first = box.current?.querySelector<HTMLElement>('[aria-current="true"]') ?? box.current?.querySelector<HTMLElement>('button')
    first?.focus()
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') return onClose()
      if (event.key !== 'Tab' || !box.current) return
      // The focus stays in the sheet while it is open.
      const stops = [...box.current.querySelectorAll<HTMLElement>('button')]
      const at = stops.indexOf(document.activeElement as HTMLElement)
      const to = event.shiftKey ? (at <= 0 ? stops.length - 1 : at - 1) : at === stops.length - 1 ? 0 : at + 1
      event.preventDefault()
      stops[to]?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return createPortal(
    <div data-v24-plan-sheet="" className="u-fade fixed inset-0 z-[60] flex items-end justify-center bg-icon-strong/40 lg:items-center lg:p-16" onClick={onClose}>
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className="u-sheet flex max-h-[80vh] w-full flex-col rounded-t-24 bg-surface-default pb-[max(16px,env(safe-area-inset-bottom))] sm:max-w-[480px] lg:rounded-24"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-12 px-20 pt-20">
          <h2 id={id} className="text-style-title min-w-0 flex-1 font-semibold text-text-primary">{title}</h2>
          <button type="button" data-v24-plan-sheet-close="" onClick={onClose} className={`u-press text-style-body-small flex min-h-[44px] shrink-0 items-center rounded-full px-12 text-text-secondary ${FOCUS_V24}`}>
            Close
          </button>
        </div>
        <div className="mt-8 min-h-0 flex-1 overflow-y-auto px-8">
          {rows.map((r) => {
            const on = r.goal === picked
            return (
              <button
                key={r.goal ?? 'all'}
                type="button"
                data-v24-plan-row={r.goal ?? 'all'}
                aria-current={on ? 'true' : undefined}
                onClick={() => onPick(r.goal)}
                className={`u-press flex min-h-[56px] w-full items-center gap-12 rounded-16 px-12 py-8 text-left -outline-offset-2 ${FOCUS_V24} ${on ? 'bg-background-default' : ''}`}
              >
                <NeedMarkV24 goal={r.goal === NO_PLAN_SCOPE ? null : r.goal} all={r.goal === null} yours={r.mine} />
                <span className="min-w-0 flex-1">
                  <span data-v24-plan-row-name="" className="text-style-body line-clamp-2 text-text-primary">{r.name}</span>
                  <span className="text-style-body-small block text-text-secondary">
                    {r.line}
                    {r.mine && <span data-v24-plan-row-mine=""> · the plan you are on</span>}
                  </span>
                </span>
                {on && <Check size={18} aria-hidden="true" className="shrink-0 text-icon-strong" />}
              </button>
            )
          })}
        </div>
      </div>
    </div>,
    document.body,
  )
}
