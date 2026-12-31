import { ShieldCheck } from 'lucide-react'
import type { SignalSource } from '../../lib/signals'
import { SourceTile } from './SourceTile'

export type PermissionChoice = 'deny' | 'once' | 'always'

/**
 * Design v6 (U178): how Aurelia asks, in a chat, before it reads a source.
 * "Allow Aurelia to use Apple Watch? Aurelia will read your sleep summary."
 * with Deny / Allow once / Always allow. Reusable: the synced screen shows it
 * as the pattern today; the cockpit can render it inline when a reply needs a
 * source that is not allowed yet.
 */
export function PermissionCard({
  source,
  reads,
  onDecide,
  decided,
  asks = false,
}: {
  source: SignalSource
  reads: string
  onDecide?: (choice: PermissionChoice) => void
  decided?: PermissionChoice | null
  /** v24 (J544): the card stands right under the source's own card, so it wears a mark for the question (may Aurelia
   *  read this?) and does not repeat the source's icon. */
  asks?: boolean
}) {
  const btn = 'u-press flex h-40 min-w-0 flex-1 items-center justify-center rounded-12 px-6 text-[13px] leading-[16px] whitespace-nowrap'
  return (
    <div role="group" aria-label={`Allow Aurelia to use ${source.name}?`} className="flex flex-col gap-14 rounded-[20px] border border-border-subtle bg-surface-default p-16">
      <div className="flex items-start gap-12">
        {asks ? (
          <span aria-hidden="true" data-permission-mark="" className="flex size-36 shrink-0 items-center justify-center rounded-12 bg-background-elevated text-icon-default">
            <ShieldCheck size={18} strokeWidth={2} />
          </span>
        ) : (
          <SourceTile source={source} size={36} />
        )}
        <div className="flex min-w-0 flex-col gap-2">
          <p className="text-[16px] font-medium leading-[22px] text-text-primary">Allow Aurelia to use {source.name}?</p>
          <p className="text-[14px] font-light leading-[20px] text-text-secondary">Aurelia will read {reads}.</p>
        </div>
      </div>
      {decided ? (
        <p className="text-[14px] leading-[20px] text-text-secondary" aria-live="polite">
          {decided === 'deny' ? 'Not allowed. Aurelia will not read it.' : decided === 'once' ? 'Allowed for this chat only.' : 'Always allowed. Change it in Progress → Data sources.'}
        </p>
      ) : (
        <div className="flex gap-8">
          <button type="button" onClick={() => onDecide?.('deny')} className={`${btn} border border-[#D6D6D6] text-text-primary`}>
            Deny
          </button>
          <button type="button" onClick={() => onDecide?.('once')} className={`${btn} border border-[#D6D6D6] text-text-primary`}>
            Allow once
          </button>
          <button type="button" onClick={() => onDecide?.('always')} className={`${btn} bg-[#331B04] text-text-inverse`}>
            Always allow
          </button>
        </div>
      )}
    </div>
  )
}
