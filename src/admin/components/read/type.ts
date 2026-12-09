/**
 * The admin type scale (U231, J320; first written U224). Source Sans 3, three
 * weights (400 body, 500 labels and chips, 600 titles and numbers). Sizes are
 * written in px here so they read as what they render: inside `.adm-root` the
 * numbered utilities are remapped (index.css) and text-12 would render 13px.
 *
 *   H1        32/40 semibold, -0.02em (28/36 on a phone)
 *   H2        22/30 phone, 24/32 desktop, semibold
 *   H3        18/26 semibold
 *   Body      16/1.6, about 68 characters a line
 *   Secondary 14/1.5; nothing readable below 13px
 *   Label     12px small caps, 600, 0.08em tracking (the only 12px text)
 *   Numbers   tabular figures everywhere (admin.css)
 *
 * Contrast: ink, ink-2 and muted all pass AA (4.5:1) on the surface and the
 * page background in light and dark; muted is the floor for any text.
 *
 * Rhythm (U235, J324, denser): 32px between sections on desktop (24 on a
 * phone), 12px between a heading and its content, 8px between tiles, 16px
 * padding inside a card. Hierarchy comes from type and rules, not whitespace:
 * a section heading sits over a hairline, with a small-caps eyebrow above it.
 */
export const READ = {
  /** Page title. */
  h1: 'text-[28px] leading-[36px] lg:text-[32px] lg:leading-[40px] font-semibold tracking-[-0.02em] text-adm-ink',
  /** Section title. */
  h2: 'text-[22px] leading-[30px] lg:text-[24px] lg:leading-[32px] font-semibold tracking-[-0.01em] text-adm-ink',
  /** Card or group title. */
  h3: 'text-[18px] leading-[26px] font-semibold text-adm-ink',
  /** Running text: 16px, line-height 1.6, held to ~68 characters. */
  body: 'text-[16px] leading-[1.6] text-adm-ink-2 max-w-[68ch]',
  /** Secondary lines under a title. */
  caption: 'text-[14px] leading-[1.5] text-adm-muted',
  /** Small-caps label above a title: the one place 12px is allowed. */
  eyebrow: 'text-[12px] font-semibold uppercase leading-[16px] tracking-[0.08em] text-adm-muted',
  /** A compact block title on dense pages: 18px semibold. */
  h2Compact: 'text-[18px] leading-[26px] font-semibold tracking-[-0.01em] text-adm-ink',
  /** A big figure. */
  number: 'font-semibold leading-none tabular-nums text-adm-ink',
  /** A card. */
  card: 'rounded-12 border border-adm-line bg-adm-surface p-16',
  /** The width a reading page should not exceed on a wide screen. */
  page: 'mx-auto w-full max-w-[1120px]',
  /** Gap between sections. */
  sections: 'flex flex-col gap-24 lg:gap-32',
  /** The rule under a section heading. */
  rule: 'border-b border-adm-line pb-8',
} as const

export type ChipTone = 'neutral' | 'good' | 'info' | 'warning' | 'accent'

export const CHIP_TONE: Record<ChipTone, string> = {
  neutral: 'border-adm-line bg-adm-hover text-adm-ink-2',
  good: 'border-adm-s3/45 bg-adm-s3/10 text-adm-good-ink',
  info: 'border-adm-s1/40 bg-adm-s1/10 text-adm-info-ink',
  warning: 'border-adm-s4/50 bg-adm-s4/10 text-adm-ink',
  accent: 'border-adm-s2/45 bg-adm-s2/10 text-adm-serious-ink',
}
