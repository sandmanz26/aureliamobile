/**
 * Design v17 (J485): the words Tonight chooses by the hour. Written for someone who is tired, worried or low:
 * no praise, no pressure, and being awake at 3am is met, not corrected.
 */
export function greeting(hour: number): string {
  if (hour < 5) return 'Still awake. That is okay.'
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

/** Under the light: what it is for. With reduced motion the light does not breathe, so the words do not say it does. */
export const lightCaption = (still: boolean) => (still ? 'Tap the light to begin.' : 'Breathe with the light, or tap it to begin.')

/** Written for the person, sent only when they press send. */
export const LIGHTER_ASK = 'I am not up to tonight’s chapter. Is there something lighter?'
