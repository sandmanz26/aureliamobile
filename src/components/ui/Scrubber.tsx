import type { CSSProperties } from 'react'

/**
 * The player's seek bar (`.u-scrubber` in index.css): a 7px track filled with
 * the warm gradient up to the playhead and a 28px white knob you can drag.
 * A native range input, so it is a slider to assistive tech with its value,
 * and the arrow keys move it by `nudge` seconds (the input's own step is a
 * hundredth of a second, which is not a seek). Taken out of the v2–v14 player
 * (PlayerPage) unchanged so the v15 player uses the same one (U336).
 *
 * Lay it out the way the player does: a 7px strip with this 28px control
 * centred over it, inset 14px either side (the knob's radius) so the knob
 * stays inside the track.
 */
export function Scrubber({
  shown,
  duration,
  elapsed,
  seek,
  valueText,
  nudge = 5,
  className = '',
}: {
  /** The playhead, already clamped to the duration. */
  shown: number
  duration: number
  /** The raw playhead the arrow keys move from. */
  elapsed: number
  seek: (seconds: number) => void
  /** Read out with the value, e.g. "0:04 of 0:20". */
  valueText: string
  nudge?: number
  className?: string
}) {
  const progress = duration > 0 ? Math.min(1, shown / duration) : 0
  return (
    <input
      type="range"
      className={`u-scrubber ${className}`}
      aria-label="Seek"
      aria-valuetext={valueText}
      min={0}
      max={duration}
      step={0.01}
      value={shown}
      onChange={(event) => seek(Number(event.target.value))}
      onKeyDown={(event) => {
        const by =
          event.key === 'ArrowLeft' || event.key === 'ArrowDown'
            ? -nudge
            : event.key === 'ArrowRight' || event.key === 'ArrowUp'
              ? nudge
              : 0
        if (by) {
          event.preventDefault()
          seek(elapsed + by)
        }
      }}
      style={{ '--fill': `${progress * 100}%` } as CSSProperties}
    />
  )
}
