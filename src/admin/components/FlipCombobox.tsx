import { ChevronDown } from 'lucide-react'
import { useId, useMemo, useState, type KeyboardEvent } from 'react'
import { queryWords, startsWord } from '../data/akpSearch'
import { inputClass } from './ui'

/*
 * A searchable picker for one StateFlip (U153), following the WAI-ARIA
 * combobox pattern: the input is the combobox, the list a listbox grouped by
 * dimension. Type to filter (word starts of the title, id or dimension);
 * ↑ ↓ Home End move, Enter picks, Esc closes and puts the current choice back.
 * Focus stays in the input; the active option is aria-activedescendant.
 */

export interface FlipOption {
  id: string
  title: string
  group: string
}

export function FlipCombobox({ label, value, options, onChange }: { label: string; value: string; options: FlipOption[]; onChange: (id: string) => void }) {
  const uid = useId()
  const current = options.find((o) => o.id === value)
  const shownText = current ? `${current.title} · ${current.id}` : ''
  const [open, setOpen] = useState(false)
  const [text, setText] = useState<string | null>(null)
  const [active, setActive] = useState(0)

  const q = (text ?? '').trim().toLowerCase()
  const hits = useMemo(() => {
    const words = queryWords(q)
    return words.length ? options.filter((o) => words.every((w) => startsWord(`${o.title} ${o.id} ${o.group}`, w))) : options
  }, [options, q])
  const groups = useMemo(() => {
    const m = new Map<string, FlipOption[]>()
    for (const o of hits) m.set(o.group, [...(m.get(o.group) ?? []), o])
    return [...m.entries()]
  }, [hits])
  const flat = groups.flatMap(([, os]) => os)
  const optId = (id: string) => `${uid}-o-${id}`

  const move = (i: number) => {
    const n = Math.max(0, Math.min(flat.length - 1, i))
    setActive(n)
    const el = flat[n] && document.getElementById(optId(flat[n].id))
    el?.scrollIntoView({ block: 'nearest' })
  }
  const openList = () => {
    setOpen(true)
    const i = flat.findIndex((o) => o.id === value)
    setActive(i < 0 ? 0 : i)
  }
  const close = () => {
    setOpen(false)
    setText(null)
  }
  const pick = (o: FlipOption | undefined) => {
    if (o) onChange(o.id)
    close()
  }
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (!open) openList()
      else move(active + 1)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (open) move(active - 1)
    } else if (e.key === 'Home' && open) {
      e.preventDefault()
      move(0)
    } else if (e.key === 'End' && open) {
      e.preventDefault()
      move(flat.length - 1)
    } else if (e.key === 'Enter' && open) {
      e.preventDefault()
      pick(flat[active])
    } else if (e.key === 'Escape' && open) {
      e.preventDefault()
      close()
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-4 text-12 font-medium text-adm-ink-2" data-flip-combobox>
      <label htmlFor={`${uid}-in`}>{label}</label>
      <div className="relative min-w-0">
        <input
          id={`${uid}-in`}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${uid}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open && flat[active] ? optId(flat[active].id) : undefined}
          aria-describedby={`${uid}-hint`}
          autoComplete="off"
          spellCheck={false}
          value={text ?? shownText}
          placeholder="Type to search 125 StateFlips"
          onChange={(e) => {
            setText(e.target.value)
            setOpen(true)
            setActive(0)
          }}
          onFocus={(e) => e.target.select()}
          onClick={() => !open && openList()}
          onKeyDown={onKey}
          onBlur={close}
          className={`${inputClass} min-w-0 pr-32`}
          data-flip-select
        />
        <ChevronDown size={14} aria-hidden="true" className="pointer-events-none absolute top-1/2 right-10 -translate-y-1/2 text-adm-muted" />
        <span id={`${uid}-hint`} className="sr-only">
          Type to filter by title, id or dimension. Up and down arrows move, Enter picks, Escape closes.
        </span>
        {open && (
          <ul
            id={`${uid}-list`}
            role="listbox"
            aria-label={label}
            className="absolute top-full right-0 left-0 z-30 mt-4 max-h-[320px] overflow-y-auto rounded-8 border border-adm-line bg-adm-surface py-4 shadow-lg"
          >
            {flat.length === 0 && <li className="px-10 py-8 text-12 font-normal text-adm-muted">No StateFlip matches “{text}”. Try a word from its title, such as sleep or worry.</li>}
            {groups.map(([g, os], gi) => (
              <li key={g} role="presentation">
                <ul role="group" aria-labelledby={`${uid}-g-${gi}`}>
                  <li role="presentation" id={`${uid}-g-${gi}`} className="px-10 pt-8 pb-2 text-11 font-semibold tracking-wider text-adm-muted uppercase">
                    {g} ({os.length})
                  </li>
                  {os.map((o) => {
                    const i = flat.indexOf(o)
                    return (
                      <li
                        key={o.id}
                        id={optId(o.id)}
                        role="option"
                        aria-selected={o.id === value}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => pick(o)}
                        onMouseMove={() => i !== active && setActive(i)}
                        className={`flex cursor-pointer items-baseline justify-between gap-8 px-10 py-6 text-13 font-normal text-adm-ink ${i === active ? 'bg-adm-hover' : ''} ${o.id === value ? 'font-semibold' : ''}`}
                      >
                        <span className="min-w-0">{o.title}</span>
                        <span className="shrink-0 text-11 tabular-nums text-adm-muted">{o.id}</span>
                      </li>
                    )
                  })}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
