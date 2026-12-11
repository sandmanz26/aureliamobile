/**
 * 12.2 Hearth's one owned emblem: an amber glow. It settles when you arrive
 * heavy and brightens when you arrive light; it never shrinks or wilts for a
 * missed day (the research's warning about pets you must feed). Decorative:
 * its meaning is in the words beside it.
 */
export default function GlowV12({ level, className = '' }: { level: number; className?: string }) {
  const r = 18 + level * 14
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="v12-glow-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFD242" stopOpacity={0.55 * level} />
          <stop offset="60%" stopColor="#F2B705" stopOpacity={0.18 * level} />
          <stop offset="100%" stopColor="#F2B705" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="v12-glow-core" cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#FFF3C4" />
          <stop offset="55%" stopColor="#FFD242" />
          <stop offset="100%" stopColor="#E9A93A" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="58" fill="url(#v12-glow-halo)" className="v12-glow-breathe" />
      <circle cx="60" cy="60" r={r} fill="url(#v12-glow-core)" style={{ transition: 'r 900ms cubic-bezier(0.22, 1, 0.36, 1)' }} />
    </svg>
  )
}
