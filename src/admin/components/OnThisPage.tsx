import { useEffect, useState } from 'react'
import { inputClass } from './ui'

/*
 * "On this page" (U153): a table of contents for a long Detail view. From lg
 * up it is a sticky column of anchor links that marks the section being read;
 * below lg it collapses to one select. Both jump with the same function: put
 * the id in the address (so it can be shared, and PageTabs reopens Detail for
 * it on load), open a folded <details> that holds it, and scroll it to the top.
 * Targets carry `scroll-mt-*` so they land below the staging bar.
 */

export interface TocItem {
  id: string
  label: string
  /** 1 = a section, 2 = a part of the one above. */
  level?: 1 | 2
}

function jumpTo(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}#${id}`)
  const det = el instanceof HTMLDetailsElement ? el : el.closest('details')
  if (det) det.open = true
  el.scrollIntoView({ block: 'start' })
}

/** The id of the last section whose top has passed 120px from the viewport top. */
function useCurrent(items: TocItem[]) {
  const [cur, setCur] = useState(items[0]?.id ?? '')
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      let best = items[0]?.id ?? ''
      for (const it of items) {
        const el = document.getElementById(it.id)
        if (el && el.getBoundingClientRect().top <= 120) best = it.id
      }
      setCur(best)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [items])
  return cur
}

export function OnThisPage({ items }: { items: TocItem[] }) {
  const cur = useCurrent(items)
  return (
    <nav aria-label="On this page" className="min-w-0 lg:col-start-2 lg:row-start-1 lg:sticky lg:top-[calc(var(--staging-bar,0px)+16px)] lg:max-h-[calc(100dvh-var(--staging-bar,0px)-32px)] lg:self-start lg:overflow-y-auto" data-on-this-page>
      <label className="flex min-w-0 flex-col gap-4 text-12 font-medium text-adm-ink-2 lg:hidden">
        On this page
        <select value={cur} onChange={(e) => jumpTo(e.target.value)} className={`${inputClass} min-w-0`} data-toc-select>
          {items.map((it) => (
            <option key={it.id} value={it.id}>
              {it.level === 2 ? `  · ${it.label}` : it.label}
            </option>
          ))}
        </select>
      </label>
      <div className="hidden flex-col gap-6 rounded-12 border border-adm-line bg-adm-surface p-12 lg:flex">
        <h2 className="text-11 font-semibold tracking-wider text-adm-muted uppercase">On this page</h2>
        <ol className="flex flex-col gap-2">
          {items.map((it) => (
            <li key={it.id}>
              <a
                href={`#${it.id}`}
                aria-current={cur === it.id ? 'location' : undefined}
                onClick={(e) => {
                  e.preventDefault()
                  jumpTo(it.id)
                }}
                className={`block rounded-r-8 border-l-2 py-4 pr-6 text-12 leading-snug hover:bg-adm-hover ${it.level === 2 ? 'pl-20' : 'pl-8'} ${cur === it.id ? 'border-adm-accent font-semibold text-adm-ink' : 'border-transparent text-adm-ink-2'}`}
              >
                {it.label}
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  )
}
