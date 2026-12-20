// Small readers over a run's people (a run file's `personas`, or an arm the engine just built), shared by the registries.
// Pure: no roll, no engine; every count a Coverage or Why line shows is one of these, so a test can recompute it.
export const chapters = (ps) => ps.flatMap((p) => p.chapters.map((c) => ({ p, c })))
export const played = (ps) => chapters(ps).filter(({ c }) => c.play.ok)
export const logOf = (ps) => chapters(ps).flatMap(({ p, c }) => c.log.map((e) => ({ p, c, e })))
export const countBy = (ps, f) => chapters(ps).reduce((t, x) => t + (Number(f(x.c, x.p)) || 0), 0)
export const perPerson = (ps, f) => Object.fromEntries(ps.map((p) => [p.id, p.chapters.reduce((t, c) => t + (Number(f(c, p)) || 0), 0)]))
export const leadOf = (c) => c.akps.find((k) => k.src === 'lead')?.id ?? null
/** A chapter where the coach chose among two or more practices. */
export const chose = (c) => !!c.choice?.pick && (c.choice.pool ?? c.choice.cands ?? []).length >= 2
