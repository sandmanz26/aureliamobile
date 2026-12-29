/**
 * Design v24 (J524): plain words, as pure functions.
 *
 * Near sleep a long answer keeps a person up (the 10th and 11th runs: answers of 28 and 36 lines after 22:30). After
 * 22:30 and before 5:00 the chat's rule-based answer is its first sentence only. Nothing is reworded.
 */
export const isLate = (d: Date): boolean => d.getHours() * 60 + d.getMinutes() >= 22 * 60 + 30 || d.getHours() < 5

export function lateShort(text: string, d: Date): string {
  if (!isLate(d)) return text
  const first = /^[\s\S]*?[.?](?=\s|$)/.exec(text.trim())
  return first ? first[0] : text
}

/** Said once, on the first chapter's card: what a chapter is. */
export const CHAPTER_IS = 'A chapter is one short practice.'
