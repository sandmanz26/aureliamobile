import type { CheckIn } from '../lib/journey'
import type { KickFlip } from '../v15/kickstart'
import type { Practice } from '../v18/practice'
import { ARC, chapterFor19, currentType, flipState19, learned19, practice19, scriptOf, type Chapter19, type ChapterKind, type FlipState } from './brain'
import { addKind, history19, readHealth19, readKinds, readNos } from './store'

/**
 * Design v19 (J504): tonight's chapter and where the plan stands, in words. Reads what this browser keeps and asks the
 * brain (`brain.ts`). The words are read at any hour, so none of them names a time of day (natural-conversation C7);
 * none promises an outcome (NN2); "left you lighter" is only said when their own check-ins say so (C6).
 */
export interface Tonight { practice: Practice; chapter: Chapter19; why: string }

/** Why this one, in one short line under its name (it must not push the ask field off the first screen). */
export const WHY: Record<ChapterKind, (stage: 1 | 2 | 3) => string> = {
  new: (stage) => ['A first, easy one', 'One to make a habit of', 'One for doing it on your own'][stage - 1],
  repeat: () => 'The same as last time',
  anchor: () => 'It left you lighter before',
  gentle: () => 'Short, after heavy days',
}

/**
 * A review sample (`?journey=…`, labelled Example on screen) comes with check-ins but no kinds. So that the sample
 * shows what v19 does, its chapters get the kinds the brain would have picked for those answers. Only ever for an
 * example record: a real person's earlier chapters are never given a kind after the fact.
 */
export function adoptSample(flip: KickFlip, checkIns: CheckIn[], example: boolean, minutes: number) {
  if (!example || !checkIns.length || readKinds().length) return
  const history: { type: string; mood: number | null }[] = []
  for (const c of checkIns) {
    const pick = chapterFor19({ kick: flip.id, health: readHealth19(), minutes, shape: flip.shape, history })
    if (!pick) return
    addKind(c.at, pick.type)
    history.push({ type: pick.type, mood: c.mood })
  }
}

export function tonight19(flip: KickFlip, checkIns: CheckIn[], done: number, minutes: number): Tonight | null {
  const health = readHealth19()
  const c = chapterFor19({ kick: flip.id, health, minutes, shape: flip.shape, history: history19(checkIns), done, nos: readNos() })
  const practice = c && practice19(c.type, health)
  return c && practice ? { practice, chapter: c, why: WHY[c.kind](c.stage) } : null
}
/** A chapter left half-way is carried on with the practice it was, whatever tonight's would be. */
export const byId19 = (type: string): Practice | null => { const t = currentType(type); return t ? practice19(t, readHealth19()) : null }

export interface Standing { state: FlipState; stage: string; line: string; works: string[]; resting: string[] }
/** Journey's "where it stands": the stage, what the last check-ins say, what works, what is resting. */
export function standing19(flip: KickFlip, checkIns: CheckIn[], done: number): Standing {
  const history = history19(checkIns)
  // The flip is read from every answer the person gave, also the ones from before this version kept the kind.
  const kinds = readKinds()
  const all = checkIns.map((c) => ({ type: kinds.find((k) => k.at === c.at)?.type ?? '', mood: c.mood }))
  const state = flipState19(all, flip.shape, done)
  const L = learned19(history)
  const name = (t: string) => scriptOf(t)?.name ?? t
  const no = readNos().filter((n) => done - n.done <= ARC.restChapters).map((n) => n.type)
  const line = state.flipped
    ? `${state.good} of your last ${state.of} chapters left you lighter. That is the change this plan is for.`
    : state.of === 0
      ? 'Nothing to read yet. It starts with how you feel after a chapter.'
      : state.heavy
        ? 'The last two were heavy. The next ones are short, and the plan waits for you.'
        : state.of < ARC.flip.window
          ? `${state.good === 0 ? 'Not lighter yet' : `${state.good} of ${state.of} so far left you lighter`}, after ${state.of} ${state.of === 1 ? 'chapter' : 'chapters'}. A pattern takes ${ARC.flip.window}.`
          : `${state.good} of your last ${state.of} chapters left you lighter.`
  return { state, stage: ARC.stages[state.stage - 1].name, line, works: L.anchors.map(name), resting: [...new Set([...L.resting, ...no])].map(name) }
}
