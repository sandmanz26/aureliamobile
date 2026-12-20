import { Volume2, VolumeX } from 'lucide-react'

/**
 * Tactile Sound On / Off pill for the signed-out /home header (and compact icon
 * toggle inside `SignedOutStickyBarV13`).
 */
export function HomeAmbientToggleV13({
  playing,
  muted,
  compact = false,
  tabIndex,
  onToggle,
}: {
  playing: boolean
  muted: boolean
  compact?: boolean
  tabIndex?: number
  onToggle: () => void
}) {
  const soundOn = !muted

  return (
    <button
      type="button"
      tabIndex={tabIndex}
      data-v13-home-audio={compact ? 'sticky' : 'header'}
      data-audio-state={soundOn ? (playing ? 'playing' : 'armed') : 'muted'}
      aria-pressed={soundOn}
      aria-label={soundOn ? 'Turn ambient sound off' : 'Turn ambient sound on'}
      onClick={onToggle}
      className={`u-press inline-flex shrink-0 items-center justify-center rounded-full border transition-colors ${
        compact ? 'size-36' : 'h-44 gap-8 px-14 text-[13px] font-medium shadow-sm'
      } ${
        soundOn
          ? 'border-[#EBD6B6] bg-[#FFFDF8] text-[#331B04]'
          : 'border-[#EAE2D6] bg-surface-default text-[#7A6B5C]'
      }`}
    >
      {soundOn ? (
        playing ? (
          <span aria-hidden="true" className="inline-flex h-13 items-end gap-[2.5px]">
            <span className="u-eq-bar h-full w-[2.5px] rounded-full bg-[#E58A1F]" style={{ animationDelay: '0ms' }} />
            <span className="u-eq-bar h-full w-[2.5px] rounded-full bg-[#D97706]" style={{ animationDelay: '220ms' }} />
            <span className="u-eq-bar h-full w-[2.5px] rounded-full bg-[#F5B73B]" style={{ animationDelay: '440ms' }} />
          </span>
        ) : (
          <Volume2 size={16} strokeWidth={1.85} className="text-[#B8680B]" aria-hidden="true" />
        )
      ) : (
        <VolumeX size={16} strokeWidth={1.85} aria-hidden="true" />
      )}
      {!compact && <span>{soundOn ? 'Sound on' : 'Sound off'}</span>}
    </button>
  )
}
