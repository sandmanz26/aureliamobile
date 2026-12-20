import { BRAND_LOGOS } from '../../lib/brandLogos'
import type { SignalSource } from '../../lib/signals'
import { SOURCE_TILE } from '../../lib/sourceSync'

/** v6 (U178): a source's mark on its own colour; brands wear their real logo where one exists (U209). */
export function SourceTile({ source, size = 36 }: { source: SignalSource; size?: number }) {
  const Icon = source.icon
  const logo = BRAND_LOGOS[source.id]
  const tile = logo ?? SOURCE_TILE[source.id] ?? { bg: '#FFF1DB', fg: '#3C2405' }
  const glyph = Math.round(size * 0.5)
  return (
    <span
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center rounded-12"
      style={{ width: size, height: size, background: tile.bg, color: tile.fg }}
    >
      {logo ? (
        <svg viewBox="0 0 24 24" width={glyph} height={glyph} fill="currentColor">
          <path d={logo.path} />
        </svg>
      ) : (
        <Icon size={glyph} strokeWidth={2} />
      )}
    </span>
  )
}
