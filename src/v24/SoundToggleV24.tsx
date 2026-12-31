import { Volume2, VolumeX } from 'lucide-react'
import { FOCUS_V24 } from './PlanScopeV24'

/**
 * Sound on / off for the calm music on Create before sign-in (J551): design 13's music, drawn with design 8's
 * tokens. The music itself is `useHomeAmbientAudio` (the same 20-second loop, quiet, stopped by sign-in or by
 * playing a session); the choice lasts for the visit.
 */
export function SoundToggleV24({ playing, muted, onToggle }: { playing: boolean; muted: boolean; onToggle: () => void }) {
  const on = !muted
  return (
    <button
      type="button"
      data-v24-sound={on ? (playing ? 'playing' : 'armed') : 'off'}
      aria-pressed={on}
      aria-label={on ? 'Turn music off' : 'Turn music on'}
      onClick={onToggle}
      className={`text-style-label u-press flex min-h-[44px] shrink-0 items-center gap-8 rounded-full border border-border-subtle bg-surface-default px-16 font-medium ${on ? 'text-text-primary' : 'text-text-secondary'} ${FOCUS_V24}`}
    >
      {on && playing ? (
        <span aria-hidden="true" className="inline-flex h-12 items-end gap-2">
          <span className="u-eq-bar h-full w-2 rounded-full bg-gold-500" style={{ animationDelay: '0ms' }} />
          <span className="u-eq-bar h-full w-2 rounded-full bg-gold-600" style={{ animationDelay: '220ms' }} />
          <span className="u-eq-bar h-full w-2 rounded-full bg-gold-400" style={{ animationDelay: '440ms' }} />
        </span>
      ) : on ? (
        <Volume2 size={16} aria-hidden="true" />
      ) : (
        <VolumeX size={16} aria-hidden="true" />
      )}
      <span>{on ? 'Music on' : 'Music off'}</span>
    </button>
  )
}
