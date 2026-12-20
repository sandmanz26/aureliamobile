/**
 * The phone never shows a practice's catalogue name (the lead's decision as
 * head of product, J436): "Respiratory Awareness" is "Noticing your breath".
 * The labels are the board's own (`PLAIN_NAME` in
 * docs/simulation/board/series-b/iteration1/coach.mjs, keyed there by
 * practice id); here they are keyed by the catalogue name, for the practices
 * that can lead a v15 chapter (every lead and alternate in `KICK_FLIPS`;
 * `plainNames.test.ts` fails when one has no label). Pure.
 */
export const PLAIN_PRACTICE: Record<string, string> = {
  'Respiratory Awareness': 'Noticing your breath',
  'Breath Synchronization': 'Breathing in rhythm',
  'Sleep Hygiene': 'Sleep habits',
  'Sleep Quality': 'Sleeping more deeply',
  'Breathing techniques': 'Slow breathing',
  'Progressive relaxation': 'Relaxing muscle by muscle',
  'Stress recovery': 'Recovering from stress',
  'Emotional stability states': 'Staying steady',
  'Physical grounding ritual': 'Grounding through the body',
  Calmness: 'Calming down',
  'Emotional regulation': 'Riding out feelings',
  'Three good things': 'Noting three good things',
  'Joyful vitality': 'Small lifts of energy',
  'Self-Compassion': 'Being kind to yourself',
}

/** "Noticing your breath" for "Respiratory Awareness"; a name with no label is returned as it is. */
export const plainPractice = (catalogueName: string) => PLAIN_PRACTICE[catalogueName] ?? catalogueName

/** The same, lower case at the start, for the middle of a sentence. */
export const plainPracticeInline = (catalogueName: string) => plainPractice(catalogueName).replace(/^./, (c) => c.toLowerCase())
