import { Info } from 'lucide-react'
import { useState, type ReactNode } from 'react'

/** The board's ⓘ: the long sentence lives behind it (U306; own file since U307 so the board's parts can share it). */
export function InfoTip({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <span className="relative inline-flex">
      <button
        type="button"
        aria-label={`What “${label}” means`}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setOpen(false)}
        className="inline-flex size-16 items-center justify-center rounded-full text-adm-muted hover:text-adm-ink focus-visible:outline-2 focus-visible:outline-adm-s1"
      >
        <Info size={13} aria-hidden="true" />
      </button>
      {open && (
        <span role="tooltip" className="absolute left-1/2 top-20 z-20 w-[240px] -translate-x-1/2 rounded-8 border border-adm-line bg-adm-surface px-10 py-8 text-left text-12 font-normal normal-case leading-[1.45] tracking-normal text-adm-ink shadow-lg">
          {children}
        </span>
      )}
    </span>
  )
}

