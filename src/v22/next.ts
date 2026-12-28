/** What the button says: a chapter is named by its number, everything else by the coach's own words. */
export const nextWords = (o: { risk: boolean; half: boolean; play: boolean; n: number; label: string }): string =>
  o.risk ? 'Talk to someone now' : o.half ? `Carry on with chapter ${o.n}` : o.play ? `Play chapter ${o.n}` : o.label
