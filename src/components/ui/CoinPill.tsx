import { useSignInGate } from '../../auth/useSignInGate'
import coinIcon from '../../assets/coin-icon.png'
import { RELEASES } from '../../versions/releases'
import { isV9Branch, useUiVersion } from '../../versions/useUiVersion'
import { CountUp } from './CountUp'

/**
 * The coin balance, as one object — and a control, not a label.
 *
 * It was drawn in **thirteen** places. Seven used this component; the other six
 * were hand-rolled copies that had drifted apart from it as well as from each
 * other: 40 tall against 44, a 16 coin against 20, a `Coins` glyph against the
 * ringed dot, Label 12 against Body Small 14. A currency that looks different
 * depending on which screen you are on does not read as one currency.
 *
 * None of the thirteen did anything when tapped. A balance is the most
 * obviously tappable thing in a header — it is a number about *you* — so
 * tapping it and getting nothing reads as a broken app rather than a missing
 * feature. It opens the credits screen now.
 *
 * Gated: what you have and how you spent it is account-shaped, so a visitor is
 * sent to sign in with `/credits` remembered rather than shown an empty ledger.
 */

/**
 * The coin itself, at whatever size the surface needs — Figma `icon-token`.
 *
 * The Credits screen draws it at 32 beside the balance and at 20 on every
 * ledger row, so it stopped being the pill's private detail. The supplied
 * artwork (80x80) covers every size this app actually uses without
 * softening — scaling down from a real source, not up from one.
 */
export function CoinMark({ size = 20 }: { size?: number }) {
  return (
    <img
      src={coinIcon}
      alt=""
      className="shrink-0 rounded-full"
      style={{ width: size, height: size }}
    />
  )
}

export function CoinPill({
  points,
  className = '',
  /** Off only where the pill sits inside something already clickable. */
  interactive = true,
  /**
   * Shown in v4 too. Design v4 (U051, simplification D4) keeps the balance in
   * Me and where coins are earned (invite, a challenge), not in every header.
   */
  always = false,
}: {
  points: string
  className?: string
  interactive?: boolean
  always?: boolean
}) {
  const gate = useSignInGate()
  const version = useUiVersion()
  // Version 2: the balance counts up to its value instead of arriving filled.
  const v2 = version >= 2
  const amount = Number(points.replace(/[^0-9.]/g, ''))
  const counted = v2 && /^[\d,.]+$/.test(points.trim()) && Number.isFinite(amount)

  const face = (
    <>
      <CoinMark size={20} />
      <span className={`text-style-body-small text-text-primary ${counted ? 'tabular-nums' : ''}`}>
        {counted ? <CountUp value={amount} durationMs={1100} format={(n) => Math.round(n).toLocaleString('en-US')} /> : points}
      </span>
    </>
  )

  if (version >= 4 && !always) return null
  // v9 (A93): no coins anywhere, not even where they were earned (v13 branches off v8 and keeps them).
  if (isV9Branch(version) && RELEASES.uiV9) return null

  const shape = `flex h-44 shrink-0 items-center gap-8 rounded-12 bg-surface-default px-16 ${className}`

  if (!interactive) return <div className={shape}>{face}</div>

  return (
    <button type="button" onClick={() => gate('/credits')} aria-label={`${points} credits`} className={`u-press ${shape}`}>
      {face}
    </button>
  )
}
