/**
 * The admin reading scale (U224, J313). Class compositions over the existing
 * tokens, not new token values: nothing another screen relies on moves.
 *
 * The admin renders in Source Sans 3, which steps the dense sizes up one
 * pixel inside `.adm-root` (index.css), so `text-15` is 16px there and
 * `text-13` is 14px. Read every size below as what it renders, not its name.
 *
 * Rhythm: 48px between sections on desktop (40 on a phone), 16px between a
 * heading and its content, 12px between rows, 20px padding inside a card.
 */
export const READ = {
  /** Page title. */
  h1: 'text-24 font-semibold leading-[1.25] tracking-[-0.01em] text-adm-ink',
  /** Section title. */
  h2: 'text-20 font-semibold leading-[1.3] text-adm-ink',
  /** Card or group title. */
  h3: 'text-16 font-semibold leading-[1.35] text-adm-ink',
  /** Running text: about 16px rendered, line-height 1.6, held to ~68 characters. */
  body: 'text-15 leading-[1.6] text-adm-ink-2 max-w-[68ch]',
  /** Secondary lines under a title. */
  caption: 'text-13 leading-[1.5] text-adm-muted',
  /** Small-caps label above a title. */
  eyebrow: 'text-12 font-semibold uppercase tracking-[0.08em] text-adm-muted',
  /** A card. */
  card: 'rounded-16 border border-adm-line bg-adm-surface p-20',
  /** The width a reading page should not exceed on a wide screen. */
  page: 'mx-auto w-full max-w-[1120px]',
  /** Gap between sections. */
  sections: 'flex flex-col gap-40 lg:gap-48',
} as const

export type ChipTone = 'neutral' | 'good' | 'info' | 'warning' | 'accent'

export const CHIP_TONE: Record<ChipTone, string> = {
  neutral: 'border-adm-line bg-adm-hover text-adm-ink-2',
  good: 'border-adm-s3/45 bg-adm-s3/10 text-adm-good-ink',
  info: 'border-adm-s1/40 bg-adm-s1/10 text-adm-info-ink',
  warning: 'border-adm-s4/50 bg-adm-s4/10 text-adm-ink',
  accent: 'border-adm-s2/45 bg-adm-s2/10 text-adm-serious-ink',
}
