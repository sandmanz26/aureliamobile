import type { SignalSource } from '../../lib/signals'
import { SOURCE_TILE } from '../../lib/sourceSync'

/** v6 (U178): a source's mark, its own glyph on its own colour (no trademarked logos). */
export function SourceTile({ source, size = 36 }: { source: SignalSource; size?: number }) {
  const Icon = source.icon
  const tile = SOURCE_TILE[source.id] ?? { bg: '#FFF1DB', fg: '#3C2405' }
  return (
    <span
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center rounded-12"
      style={{ width: size, height: size, background: tile.bg, color: tile.fg }}
    >
      <Icon size={Math.round(size * 0.5)} strokeWidth={2} />
    </span>
  )
}
