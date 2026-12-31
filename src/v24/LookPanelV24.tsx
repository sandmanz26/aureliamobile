import { Check, Copy, X } from 'lucide-react'
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation } from 'react-router-dom'
import { LOOK_CHOSEN, LOOK_CONTROLS, lookText, setLook, useLook } from './look'

/**
 * The review panel (J539), opened from the bar at the top of any page. It has no backdrop on purpose: the page
 * behind stays live, so a choice is seen the moment it is tapped. Copy puts the choices on the clipboard as text.
 */
const CHIP = 'text-style-label min-h-[44px] shrink-0 whitespace-nowrap rounded-full border px-16'

async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Older browsers and pages without clipboard permission: select the text and ask the browser to copy it.
    const box = document.createElement('textarea')
    box.value = text
    box.setAttribute('readonly', '')
    box.style.position = 'fixed'
    box.style.opacity = '0'
    document.body.appendChild(box)
    box.select()
    let ok = false
    try {
      ok = document.execCommand('copy')
    } catch {
      ok = false
    }
    box.remove()
    return ok
  }
}

export default function LookPanelV24({ onClose }: { onClose: () => void }) {
  const now = useLook()
  const { pathname } = useLocation()
  const [copied, setCopied] = useState<'no' | 'yes' | 'failed'>('no')
  const text = lookText(now, pathname, window.innerWidth, window.innerHeight)
  return createPortal(
    <section
      role="dialog"
      aria-label="Look"
      data-v24-look=""
      className="fixed inset-x-0 bottom-0 z-[95] max-h-[62vh] overflow-y-auto rounded-t-24 border border-border-default bg-surface-default p-16 pb-24 shadow-2xl lg:inset-x-auto lg:bottom-16 lg:right-16 lg:max-h-[80vh] lg:w-[380px] lg:rounded-24"
    >
      <div className="flex items-center justify-between gap-12">
        <h2 className="text-style-title font-semibold text-text-primary">Look</h2>
        <button type="button" aria-label="Close" onClick={onClose} className="-mr-8 flex size-44 items-center justify-center text-icon-default">
          <X size={18} />
        </button>
      </div>
      <p className="text-style-body-small text-text-secondary">Design 24, for review. The page behind changes as you tap.</p>
      {LOOK_CONTROLS.map((c) => (
        <div key={c.key} className="mt-16">
          <p className="text-style-label text-text-primary">{c.label}</p>
          <div role="group" aria-label={c.label} className="-mx-16 mt-8 flex gap-8 overflow-x-auto px-16">
            {c.options.map((o) => (
              <button
                key={o.id}
                type="button"
                aria-pressed={now[c.key] === o.id}
                data-v24-look-option={`${c.key}:${o.id}`}
                onClick={() => {
                  setLook({ [c.key]: o.id })
                  setCopied('no')
                }}
                className={`${CHIP} ${now[c.key] === o.id ? 'border-interactive-primary bg-interactive-primary text-text-inverse' : 'border-border-default text-text-primary'}`}
              >
                {o.label}
              </button>
            ))}
          </div>
          <p className="text-style-caption mt-4 text-text-secondary">{c.options.find((o) => o.id === now[c.key])?.about}</p>
        </div>
      ))}
      <pre data-v24-look-text="" className="text-style-caption mt-16 select-all whitespace-pre-wrap rounded-12 bg-surface-elevated p-12 font-mono text-text-primary">{text}</pre>
      <div className="mt-12 flex gap-8">
        <button
          type="button"
          data-v24-look-copy=""
          onClick={async () => setCopied((await copy(text)) ? 'yes' : 'failed')}
          className="v8-cta text-style-label flex min-h-[44px] flex-1 items-center justify-center gap-6 rounded-12 bg-button-primary-background px-16 text-button-primary-text"
        >
          {copied === 'yes' ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
          {copied === 'yes' ? 'Copied' : 'Copy'}
        </button>
        <button type="button" data-v24-look-reset="" onClick={() => setLook(LOOK_CHOSEN)} className="text-style-label min-h-[44px] rounded-12 border border-border-default px-16 text-text-primary">
          Reset
        </button>
      </div>
      <p className="text-style-caption mt-8 text-text-secondary" aria-live="polite">
        {copied === 'failed' ? 'Could not copy here. Press and hold the text above to select it.' : copied === 'yes' ? 'Paste it into the chat.' : ''}
      </p>
    </section>,
    document.body,
  )
}
