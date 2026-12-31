import { Check, ChevronRight, Plus, Search, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { onboardingAnswers } from '../../lib/onboarding'
import type { SignalSource } from '../../lib/signals'
import { ASKS_FOR, FOUND, V6_SOURCES, joinNames, readSources, syncStatus, writeSources, type SourceState } from '../../lib/sourceSync'
import { PermissionCard, type PermissionChoice } from './PermissionCard'
import { SourceTile } from './SourceTile'
import { DisconnectV24 } from '../../v24/DisconnectV24'

/**
 * Progress → Data sources, design v6 (U178). The business owner asked for the
 * ChatGPT Health look: one compact white list, each row a mark, the name, a
 * status line and a trailing check (connected) or + (connect); + opens
 * "Connect more accounts", and Next shows what the first sync found.
 *
 * `simple` (design v8, U222, J311): a headline and one sentence; the privacy
 * note folds into it. Same list, same connect flow.
 */
/** How many apps not yet connected the page itself offers on design v24; the rest sit behind More. */
export const FEW_SOURCES = 3

export function DataSourcesV6({ onRequest, simple = false, few = false }: { onRequest: () => void; simple?: boolean; few?: boolean }) {
  const [state, setState] = useState<SourceState>(() => readSources(onboardingAnswers()?.wearable))
  const [connecting, setConnecting] = useState<string[] | null>(null)
  // v24 (J528): a + on a row connects that app; More lists only the apps the page does not show.
  const [direct, setDirect] = useState(false)
  // v24 (J544): disconnecting is asked first; `few` is design 24.
  const [leaving, setLeaving] = useState<SignalSource | null>(null)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 60_000)
    return () => window.clearInterval(t)
  }, [])

  const update = (next: SourceState) => {
    setState(next)
    writeSources(next)
  }

  const connected = V6_SOURCES.filter((s) => state[s.id] != null)
  const open = V6_SOURCES.filter((s) => state[s.id] == null)
  const rows = [...connected, ...(few ? open.slice(0, FEW_SOURCES) : open)]
  const more = few ? open.slice(FEW_SOURCES) : open

  return (
    <div className="mt-24 flex flex-col gap-16">
      <div className="flex items-end justify-between gap-12">
        <div className="flex min-w-0 flex-col gap-2">
          <h2 className={simple ? 'text-[28px] font-semibold leading-[34px] text-text-primary' : 'text-[20px] font-medium leading-[26px] text-text-primary'}>
            {simple ? 'Your apps' : 'Connected accounts'}
          </h2>
          <p className="text-[14px] font-light leading-[20px] text-text-secondary">
            {simple ? 'Aurelia reads summaries only. Only you see them.' : `${connected.length} of ${V6_SOURCES.length} connected · only you see this`}
          </p>
        </div>
        {(!few || more.length > 0) && (
          <button
            type="button"
            data-sources-more={few ? '' : undefined}
            onClick={() => {
              setDirect(false)
              setConnecting([])
            }}
            className={`u-press flex shrink-0 items-center gap-6 rounded-full border border-border-subtle bg-surface-default px-14 text-[14px] leading-[18px] text-text-primary ${few ? 'h-44' : 'h-36'}`}
          >
            <Plus size={16} aria-hidden="true" /> {few ? 'More' : 'Connect'}
          </button>
        )}
      </div>

      <ul className="flex flex-col overflow-hidden rounded-24 border border-border-subtle bg-surface-default lg:grid lg:grid-cols-2">
        {rows.map((s, i) => {
          const at = state[s.id]
          const on = at != null
          return (
            <li key={s.id} className={`flex min-h-64 items-center gap-12 px-16 py-10 ${i > 0 ? 'border-t border-border-subtle' : ''} ${i === 1 ? 'lg:border-t-0' : ''} lg:odd:border-r`}>
              <SourceTile source={s} size={36} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-[16px] leading-[22px] text-text-primary">{s.name}</span>
                <span className={`truncate text-[12px] leading-[16px] ${on ? 'text-[#2F7A33]' : 'text-text-secondary'}`}>{syncStatus(at, now)}</span>
              </span>
              {on ? (
                <button
                  type="button"
                  aria-label={`${s.name} connected. Disconnect`}
                  data-source-on={s.id}
                  onClick={() => (few ? setLeaving(s) : update({ ...state, [s.id]: null }))}
                  className="u-press u-tap flex size-28 shrink-0 items-center justify-center rounded-full bg-[#E6F4E7] text-[#2F7A33]"
                >
                  <Check size={16} strokeWidth={2.5} aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  aria-label={`Connect ${s.name}`}
                  onClick={() => {
                    setDirect(few)
                    setConnecting([s.id])
                  }}
                  className="u-press u-tap flex size-28 shrink-0 items-center justify-center rounded-full border border-[#D6D6D6] text-text-primary"
                >
                  <Plus size={16} aria-hidden="true" />
                </button>
              )}
            </li>
          )
        })}
      </ul>

      {!simple && (
        <p className="text-[12px] leading-[18px] text-text-secondary">
          Aurelia reads summaries, never raw messages or calendar titles. Tap a check to disconnect; what it read is deleted.
        </p>
      )}

      <button
        type="button"
        onClick={onRequest}
        className="u-press flex w-full items-center gap-12 rounded-[20px] border border-border-subtle bg-surface-default px-16 py-14 text-left"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-[14px] font-medium leading-[20px] text-text-primary">{simple ? 'Missing an app?' : 'Don’t see your device or app?'}</span>
          {!simple && <span className="block text-[12px] leading-[16px] text-text-secondary">Tell us what you’d like to see next</span>}
        </span>
        <ChevronRight size={18} className="shrink-0 text-icon-secondary" aria-hidden="true" />
      </button>

      {connecting && (
        <ConnectSheet
          state={state}
          list={few && !direct ? more : undefined}
          direct={direct}
          tidy={few}
          preselected={connecting}
          onClose={() => setConnecting(null)}
          onDone={(ids) => {
            const t = Date.now()
            update({ ...state, ...Object.fromEntries(ids.map((id) => [id, t])) })
            setConnecting(null)
          }}
        />
      )}
      {leaving && (
        <DisconnectV24
          name={leaving.name}
          reads={ASKS_FOR[leaving.id] ?? leaving.reads.toLowerCase()}
          onKeep={() => setLeaving(null)}
          onDisconnect={() => {
            update({ ...state, [leaving.id]: null })
            setLeaving(null)
          }}
        />
      )}
    </div>
  )
}

/** "Connect more accounts" → "<Source> synced", one sheet with two steps. */
function ConnectSheet({
  state,
  list,
  direct = false,
  tidy = false,
  preselected,
  onClose,
  onDone,
}: {
  state: SourceState
  /** v24: only these are listed (the apps the page does not show). */
  list?: SignalSource[]
  /** v24: opened from one app's own +, so there is nothing to pick. */
  direct?: boolean
  /** v24 (J544): nothing said twice. The title does not repeat the card's name, the permission card does not repeat
   *  the source's icon, the words do not claim data was pulled in, and the last button says Done. */
  tidy?: boolean
  preselected: string[]
  onClose: () => void
  onDone: (ids: string[]) => void
}) {
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState<string[]>(preselected)
  const [step, setStep] = useState<'pick' | 'synced'>(direct ? 'synced' : 'pick')
  const [decided, setDecided] = useState<PermissionChoice | null>(null)

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const syncedTitle = tidy ? (picked.length === 1 ? 'Connected' : `${picked.length} apps connected`) : null
  const available = list ?? V6_SOURCES.filter((s) => state[s.id] == null)
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? available.filter((s) => s.name.toLowerCase().includes(q) || s.reads.toLowerCase().includes(q)) : available
  }, [available, query])
  const chosen = V6_SOURCES.filter((s) => picked.includes(s.id))
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))

  return createPortal(
    <div className="u-fade fixed inset-0 z-50 flex items-end justify-center bg-icon-strong/40 lg:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="connect-title"
        className="u-sheet relative flex max-h-[92dvh] w-full flex-col rounded-t-24 bg-background-default sm:max-w-[480px] lg:rounded-24"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-12 px-20 pb-12 pt-20">
          <h2 id="connect-title" className="text-[20px] font-medium leading-[26px] text-text-primary">
            {step === 'pick' ? (list ? 'More apps' : 'Connect more accounts') : (syncedTitle ?? `${joinNames(chosen.map((s) => s.name))} synced`)}
          </h2>
          <button type="button" aria-label="Close" onClick={onClose} className="u-press flex size-32 shrink-0 items-center justify-center rounded-full text-icon-strong">
            <X size={20} />
          </button>
        </div>

        {step === 'pick' ? (
          <>
            <div className="px-20">
              <label className="flex h-44 items-center gap-8 rounded-16 border border-[#D6D6D6] bg-surface-default px-12">
                <Search size={18} className="shrink-0 text-icon-secondary" aria-hidden="true" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search apps and devices"
                  aria-label="Search apps and devices"
                  className="h-full min-w-0 flex-1 bg-transparent text-[16px] font-light text-text-primary outline-none placeholder:text-[#626262]"
                />
              </label>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-20 py-16">
              {shown.length === 0 ? (
                <p className="py-24 text-center text-[14px] font-light text-text-secondary">
                  {available.length === 0 ? 'Everything is connected.' : 'Nothing matches. Tell us about it from Data sources.'}
                </p>
              ) : (
                <ul className="flex flex-col overflow-hidden rounded-24 border border-border-subtle bg-surface-default">
                  {shown.map((s, i) => {
                    const on = picked.includes(s.id)
                    return (
                      <li key={s.id} className={i > 0 ? 'border-t border-border-subtle' : ''}>
                        <button type="button" role="checkbox" aria-checked={on} onClick={() => toggle(s.id)} className="flex min-h-64 w-full items-center gap-12 px-16 py-10 text-left">
                          <SourceTile source={s} size={36} />
                          <span className="flex min-w-0 flex-1 flex-col">
                            <span className="truncate text-[16px] leading-[22px] text-text-primary">{s.name}</span>
                            <span className="truncate text-[12px] leading-[16px] text-text-secondary">{s.reads}</span>
                          </span>
                          <span
                            aria-hidden="true"
                            className={`flex size-24 shrink-0 items-center justify-center rounded-full ${on ? 'bg-[#331B04] text-white' : 'border border-[#D6D6D6]'}`}
                          >
                            {on && <Check size={14} strokeWidth={3} />}
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
            <div className="px-20 pb-24 pt-4">
              <button
                type="button"
                disabled={picked.length === 0}
                onClick={() => setStep('synced')}
                className="u-press flex h-51 w-full items-center justify-center rounded-16 bg-[#331B04] text-[16px] leading-[19px] text-text-inverse disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="min-h-0 flex-1 overflow-y-auto px-20 pb-16">
              <p className="text-[14px] font-light leading-[21px] text-text-secondary">{tidy ? 'This is what Aurelia will use from it.' : 'We’ve pulled in your data, here is what we found.'}</p>
              <div className="mt-16 flex flex-col gap-12">
                {chosen.map((s) => (
                  <section key={s.id} aria-label={s.name} className="rounded-24 border border-border-subtle bg-surface-default p-16">
                    <div className="flex items-center gap-12">
                      <SourceTile source={s} size={32} />
                      <span className="min-w-0 flex-1 truncate text-[16px] font-medium leading-[22px] text-text-primary">{s.name}</span>
                      <span className="flex size-24 items-center justify-center rounded-full bg-[#E6F4E7] text-[#2F7A33]" aria-label="Synced">
                        <Check size={14} strokeWidth={2.5} aria-hidden="true" />
                      </span>
                    </div>
                    <ul className="mt-12 flex flex-col gap-4">
                      {FOUND[s.id].map((f) => (
                        <li key={f.label} className="flex items-center justify-between gap-12 rounded-12 bg-background-default px-12 py-10 text-[14px] leading-[20px]">
                          <span className="min-w-0 truncate text-text-primary">{f.label}</span>
                          <span className="shrink-0 font-medium tabular-nums text-text-primary">{f.value}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
                <p className="rounded-12 bg-[#FFF1DB] px-12 py-8 text-[12px] leading-[18px] text-[#6B3D00]">
                  Example readings until Aurelia has a backend: nothing is read from a device yet.
                </p>
                {chosen[0] && (
                  <div className="mt-8 flex flex-col gap-8">
                    <p className="text-[12px] font-medium uppercase tracking-wider text-text-secondary">How Aurelia will ask in a chat</p>
                    <PermissionCard source={chosen[0]} reads={ASKS_FOR[chosen[0].id] ?? chosen[0].reads.toLowerCase()} decided={decided} onDecide={setDecided} asks={tidy} />
                  </div>
                )}
              </div>
            </div>
            <div className="px-20 pb-24 pt-4">
              <button
                type="button"
                onClick={() => onDone(picked)}
                className="u-press flex h-51 w-full items-center justify-center rounded-16 bg-[#331B04] text-[16px] leading-[19px] text-text-inverse"
              >
                {tidy ? 'Done' : 'Next'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body,
  )
}
