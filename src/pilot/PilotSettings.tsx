import { ShieldCheck, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { leavePilot, readPilot } from './store'

/**
 * Settings → Real check-in pilot (U317, J424): shown only on a browser in the pilot. Delete my data removes the
 * participant's events from the server, then this device's id and outbox. Lazy-loaded by AccountSettingsPage.
 */
export default function PilotSettings() {
  const [record, setRecord] = useState(readPilot)
  const [confirm, setConfirm] = useState(false)
  const [state, setState] = useState<'idle' | 'deleting' | 'failed' | 'done'>('idle')

  async function remove() {
    setState('deleting')
    const r = await leavePilot()
    setConfirm(false)
    if (!r.ok) return setState('failed')
    setRecord(null)
    setState('done')
  }

  if (!record && state !== 'done') return null

  return (
    <section aria-label="Real check-in pilot" className="rounded-[20px] bg-surface-default p-16 shadow-sm" data-pilot-settings="">
      <p className="flex items-center gap-8 text-style-body text-text-primary">
        <ShieldCheck size={20} aria-hidden="true" className="shrink-0" />
        Real check-in pilot
      </p>
      {state === 'done' ? (
        <p className="mt-8 text-style-body-small text-text-secondary" role="status" data-pilot-deleted="">Your pilot data is deleted and this phone has left the pilot.</p>
      ) : (
        <>
          <p className="mt-8 text-style-body-small text-text-secondary">
            Pilot id …{record!.pid.slice(-4)} · {record!.answered} check-in{record!.answered === 1 ? '' : 's'}. No name or email is stored.
          </p>
          {state === 'failed' && <p role="alert" className="mt-8 text-style-body-small text-[#8A2E14]">Couldn’t reach Aurelia, so nothing was deleted. Try again when you’re online.</p>}
          <button type="button" onClick={() => setConfirm(true)} className="u-press mt-12 flex h-44 items-center gap-8 rounded-12 border border-[#D6D6D6] px-14 text-style-body-small text-[#8A2E14]" data-pilot-delete="">
            <Trash2 size={18} aria-hidden="true" />
            Delete my data
          </button>
        </>
      )}
      {confirm && createPortal(
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-16 sm:items-center" role="dialog" aria-modal="true" aria-label="Delete my pilot data">
          <div className="w-full max-w-[402px] rounded-[20px] bg-surface-default p-20">
            <p className="text-style-title text-text-primary">Delete your pilot data?</p>
            <p className="mt-8 text-style-body-small text-text-secondary">Every check-in, chapter and note from this phone is removed from the pilot, and this phone leaves it. This can’t be undone.</p>
            <div className="mt-20 flex flex-col gap-8">
              <button type="button" onClick={remove} disabled={state === 'deleting'} className="u-press h-48 rounded-full bg-[#8A2E14] text-style-body font-semibold text-white" data-pilot-delete-confirm="">
                {state === 'deleting' ? 'Deleting…' : 'Delete'}
              </button>
              <button type="button" onClick={() => setConfirm(false)} className="u-press h-48 rounded-full text-style-body text-text-primary">Keep it</button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </section>
  )
}
