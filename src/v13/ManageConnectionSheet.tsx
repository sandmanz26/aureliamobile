import { AlertCircle, Check, ChevronDown, Pause, Play, RefreshCw, ShieldCheck, Sparkles, Unlink, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { SourceTile } from '../components/wellness/SourceTile'
import type { SignalSource } from '../lib/signals'
import { FOUND } from '../lib/sourceSync'
import { impactPreviewFor, type DataRetention, type ResolvedSourceHealth } from './sourceGuard'

interface ManageConnectionSheetProps {
  source: SignalSource
  health: ResolvedSourceHealth
  dark?: boolean
  onPause: () => void
  onResume: () => void
  onRefresh: () => void
  onDisconnect: (retention: DataRetention) => void
  onClose: () => void
}

/**
 * Calm "Manage connection" sheet for v13 Data sources.
 *
 * Replaces accidental 1-tap disconnects with a complete, transparent lifecycle:
 *   - Data scope preview ("What Aurelia reads" summaries)
 *   - Permission-revoked recovery (`permission_needed` -> Reconnect permissions)
 *   - Sync-gap reassurance (`stale` -> Refresh without auto-disconnect)
 *   - Pause syncing (recommended default: keeps 14-day baseline & insights, 1-tap resume)
 *   - Disconnect (secondary expandable section with explicit Keep vs Remove data retention)
 */
export function ManageConnectionSheet({
  source,
  health,
  dark = false,
  onPause,
  onResume,
  onRefresh,
  onDisconnect,
  onClose,
}: ManageConnectionSheetProps) {
  const [disconnectOpen, setDisconnectOpen] = useState(false)
  const [retention, setRetention] = useState<DataRetention>('kept')
  const impact = impactPreviewFor(source.id, source.name)
  const scopeRows = FOUND[source.id] ?? []
  const isPaused = health.kind === 'paused'
  const isStale = health.kind === 'stale'
  const isPermissionNeeded = health.kind === 'permission_needed'

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  if (typeof document === 'undefined') return null

  return createPortal(
    <div
      data-v13-manage-sheet={source.id}
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-20"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="v13-manage-sheet-title"
        className={`max-h-[88dvh] w-full max-w-[432px] overflow-y-auto rounded-t-[28px] border pb-[max(20px,env(safe-area-inset-bottom))] pt-18 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)] sm:rounded-[28px] sm:pb-22 ${
          dark
            ? 'border-white/12 bg-[#1B1611] text-[#F7F2EA]'
            : 'border-[#EAE2D6] bg-[#FCF9F4] text-[#231910]'
        }`}
      >
        {/* Drag handle cue on mobile */}
        <div
          aria-hidden="true"
          className={`mx-auto mb-14 h-4 w-36 rounded-full sm:hidden ${dark ? 'bg-white/18' : 'bg-[#D9CEBE]'}`}
        />

        <div className="px-20">
          {/* Header */}
          <div className="flex items-start justify-between gap-12">
            <div className="flex min-w-0 items-center gap-12">
              <SourceTile source={source} size={40} />
              <div className="min-w-0">
                <h2
                  id="v13-manage-sheet-title"
                  className={`truncate text-[18px] font-medium leading-[23px] tracking-[-0.015em] ${
                    dark ? 'text-[#F7F2EA]' : 'text-[#231910]'
                  }`}
                >
                  {source.name}
                </h2>
                <p
                  className={`mt-2 text-[12px] font-medium ${
                    isPermissionNeeded || isPaused || isStale
                      ? dark
                        ? 'text-[#F5B73B]'
                        : 'text-[#A85F08]'
                      : dark
                        ? 'text-[#6EE7B7]'
                        : 'text-[#2F7A33]'
                  }`}
                >
                  {health.statusLine}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className={`u-press -mr-6 -mt-4 flex size-36 shrink-0 items-center justify-center rounded-full transition-colors ${
                dark ? 'text-white/60 hover:bg-white/8' : 'text-[#7A6B5C] hover:bg-[#EFE8DE]'
              }`}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          {/* Permission-revoked recovery banner */}
          {isPermissionNeeded && (
            <div
              data-v13-permission-banner=""
              className={`mt-16 flex items-start gap-10 rounded-[16px] border px-14 py-12 text-[13px] ${
                dark
                  ? 'border-[#F5B73B]/30 bg-[#F5B73B]/10 text-[#FFE58A]'
                  : 'border-[#EBC98E] bg-[#FFF8EB] text-[#7A4A0B]'
              }`}
            >
              <AlertCircle size={16} aria-hidden="true" className="mt-1 shrink-0" />
              <span className="leading-[18px]">
                Access to {source.name} was turned off in device settings. Reconnect anytime — your saved baseline is untouched.
              </span>
            </div>
          )}

          {/* Sync-gap reassurance banner when device hasn't sent readings recently */}
          {isStale && (
            <div
              data-v13-stale-banner=""
              className={`mt-16 flex items-center justify-between gap-10 rounded-[16px] border px-14 py-12 text-[13px] ${
                dark
                  ? 'border-[#F5B73B]/25 bg-[#F5B73B]/10 text-[#FFE58A]'
                  : 'border-[#EBC98E] bg-[#FFF8EB] text-[#7A4A0B]'
              }`}
            >
              <span className="leading-[18px]">
                Battery off or away? Your baseline stays intact while we wait for new readings.
              </span>
              <button
                type="button"
                onClick={onRefresh}
                className={`u-press inline-flex shrink-0 items-center gap-5 rounded-full px-10 py-5 text-[12px] font-semibold ${
                  dark ? 'bg-[#F5B73B] text-[#1A1105]' : 'bg-[#331B04] text-white'
                }`}
              >
                <RefreshCw size={12} aria-hidden="true" />
                Refresh
              </button>
            </div>
          )}

          {/* Transparent data scope preview */}
          {scopeRows.length > 0 && (
            <div className="mt-14 flex flex-wrap gap-6" aria-label="What Aurelia reads">
              {scopeRows.map((row) => (
                <span
                  key={row.label}
                  className={`inline-flex items-center gap-4 rounded-full border px-10 py-4 text-[11px] ${
                    dark
                      ? 'border-white/10 bg-white/[0.04] text-white/70'
                      : 'border-[#EAE2D6] bg-white text-[#5C4D3D]'
                  }`}
                >
                  <span className="font-medium">{row.label}</span>
                  <span className={dark ? 'text-white/40' : 'text-[#9A8B7A]'}>· {row.value}</span>
                </span>
              ))}
            </div>
          )}

          {/* Impact Preview — plain-language consequences before any change */}
          <div
            data-v13-impact-preview=""
            className={`mt-14 flex flex-col gap-10 rounded-[18px] border px-14 py-14 ${
              dark ? 'border-white/10 bg-white/[0.04]' : 'border-[#EAE2D6] bg-white'
            }`}
          >
            <p
              className={`text-[11px] font-semibold uppercase tracking-[0.08em] ${
                dark ? 'text-white/45' : 'text-[#8A7C6D]'
              }`}
            >
              {isPaused ? 'While syncing is paused' : 'What happens if you pause'}
            </p>
            <div className="flex items-start gap-10 text-[13px] leading-[18px]">
              <ShieldCheck
                size={16}
                aria-hidden="true"
                className={`mt-1 shrink-0 ${dark ? 'text-[#6EE7B7]' : 'text-[#2F7A33]'}`}
              />
              <span className={dark ? 'text-white/80' : 'text-[#3D2E1E]'}>{impact.baseline}</span>
            </div>
            <div className="flex items-start gap-10 text-[13px] leading-[18px]">
              <Sparkles
                size={16}
                aria-hidden="true"
                className={`mt-1 shrink-0 ${dark ? 'text-[#F5B73B]' : 'text-[#B8680B]'}`}
              />
              <span className={dark ? 'text-white/80' : 'text-[#3D2E1E]'}>{impact.adaptation}</span>
            </div>
          </div>

          {/* Primary recommended action */}
          <div className="mt-18 flex flex-col gap-8">
            {isPermissionNeeded ? (
              <>
                <button
                  type="button"
                  onClick={onResume}
                  className={`u-press flex h-48 w-full items-center justify-center gap-8 rounded-16 text-[15px] font-semibold ${
                    dark ? 'bg-[#F5B73B] text-[#1A1105]' : 'bg-[#331B04] text-white'
                  }`}
                >
                  <RefreshCw size={15} aria-hidden="true" />
                  Reconnect permissions
                </button>
                <button
                  type="button"
                  onClick={onPause}
                  className={`u-press flex h-42 w-full items-center justify-center gap-6 rounded-14 border text-[13px] font-medium ${
                    dark
                      ? 'border-white/14 bg-white/[0.04] text-white/80'
                      : 'border-[#E0D6C7] bg-white text-[#3D2E1E]'
                  }`}
                >
                  <Pause size={13} aria-hidden="true" />
                  Pause syncing instead
                </button>
              </>
            ) : isPaused ? (
              <button
                type="button"
                onClick={onResume}
                className={`u-press flex h-48 w-full items-center justify-center gap-8 rounded-16 text-[15px] font-semibold ${
                  dark ? 'bg-[#F5B73B] text-[#1A1105]' : 'bg-[#331B04] text-white'
                }`}
              >
                <Play size={15} fill="currentColor" aria-hidden="true" />
                Resume syncing
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onPause}
                  className={`u-press flex h-48 w-full items-center justify-center gap-8 rounded-16 text-[15px] font-semibold ${
                    dark ? 'bg-[#F5B73B] text-[#1A1105]' : 'bg-[#331B04] text-white'
                  }`}
                >
                  <Pause size={15} aria-hidden="true" />
                  Pause syncing
                </button>
                <p className={`text-center text-[12px] ${dark ? 'text-white/50' : 'text-[#7A6B5C]'}`}>
                  Recommended · stops new reads while keeping your baseline ready to resume.
                </p>
              </>
            )}

            {!isPaused && !isStale && !isPermissionNeeded && (
              <button
                type="button"
                onClick={onRefresh}
                className={`u-press inline-flex items-center justify-center gap-6 self-center rounded-full px-12 py-6 text-[12px] font-medium transition-colors ${
                  dark ? 'text-white/65 hover:bg-white/6' : 'text-[#6B5A49] hover:bg-[#EFE8DE]'
                }`}
              >
                <RefreshCw size={12} aria-hidden="true" />
                Check for new readings now
              </button>
            )}
          </div>

          {/* Secondary destructive disclosure: Disconnect with explicit data retention */}
          <div className={`mt-16 border-t pt-14 ${dark ? 'border-white/10' : 'border-[#EAE2D6]'}`}>
            <button
              type="button"
              aria-expanded={disconnectOpen}
              onClick={() => setDisconnectOpen((o) => !o)}
              className={`u-press flex w-full items-center justify-between text-[13px] font-medium ${
                dark ? 'text-white/65 hover:text-white/85' : 'text-[#6B5A49] hover:text-[#231910]'
              }`}
            >
              <span className="inline-flex items-center gap-7">
                <Unlink size={14} aria-hidden="true" />
                Disconnect {source.name}
              </span>
              <ChevronDown
                size={15}
                aria-hidden="true"
                className={`transition-transform ${disconnectOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {disconnectOpen && (
              <div data-v13-disconnect-options="" className="mt-12 flex flex-col gap-10">
                <div role="radiogroup" aria-label="What to do with past readings" className="flex flex-col gap-8">
                  {[
                    {
                      value: 'kept' as const,
                      title: 'Keep past insights',
                      badge: 'Recommended',
                      copy: 'Your wellness trend stays intact. Aurelia stops syncing new readings.',
                    },
                    {
                      value: 'removed' as const,
                      title: 'Remove synced readings',
                      badge: null,
                      copy: 'Clears stored readings from this device. Your sessions and check-ins stay.',
                    },
                  ].map((opt) => {
                    const selected = retention === opt.value
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setRetention(opt.value)}
                        className={`u-press flex items-start gap-10 rounded-[14px] border p-12 text-left transition-colors ${
                          selected
                            ? dark
                              ? 'border-[#F5B73B]/70 bg-[#F5B73B]/10'
                              : 'border-[#B8680B] bg-[#FFF8EB]'
                            : dark
                              ? 'border-white/10 bg-white/[0.03]'
                              : 'border-[#E6DDD0] bg-white'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`mt-2 flex size-16 shrink-0 items-center justify-center rounded-full border ${
                            selected
                              ? dark
                                ? 'border-[#F5B73B] bg-[#F5B73B] text-[#1A1105]'
                                : 'border-[#331B04] bg-[#331B04] text-white'
                              : dark
                                ? 'border-white/30'
                                : 'border-[#C8BAA6]'
                          }`}
                        >
                          {selected && <Check size={10} strokeWidth={3} />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-6">
                            <span className="text-[13px] font-semibold">{opt.title}</span>
                            {opt.badge && (
                              <span
                                className={`rounded-full px-7 py-1 text-[10px] font-semibold ${
                                  dark ? 'bg-white/12 text-[#FFE58A]' : 'bg-[#F5E7CE] text-[#8A5A1E]'
                                }`}
                              >
                                {opt.badge}
                              </span>
                            )}
                          </span>
                          <span
                            className={`mt-2 block text-[12px] leading-[16px] ${
                              dark ? 'text-white/60' : 'text-[#7A6B5C]'
                            }`}
                          >
                            {opt.copy}
                          </span>
                        </span>
                      </button>
                    )
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => onDisconnect(retention)}
                  className={`u-press flex h-44 w-full items-center justify-center rounded-14 border text-[13px] font-semibold transition-colors ${
                    retention === 'removed'
                      ? dark
                        ? 'border-[#F87171]/40 bg-[#EF4444]/16 text-[#FCA5A5]'
                        : 'border-[#E5B4AE] bg-[#FEF2F2] text-[#991B1B]'
                      : dark
                        ? 'border-white/16 bg-white/8 text-[#F7F2EA]'
                        : 'border-[#D9CEBE] bg-[#F4EDE2] text-[#231910]'
                  }`}
                >
                  {retention === 'kept' ? 'Disconnect & keep insights' : 'Disconnect & remove readings'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
