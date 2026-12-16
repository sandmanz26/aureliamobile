import type { ProgressHome } from '../progressHome'
import type { ProtoSnapshot } from './protoStore'

/** v14 Progress while the journey prototype runs (U290): its sentence and tonight's chapter, not the demo's. */
export function protoHome(home: ProgressHome, snap: ProtoSnapshot | null): ProgressHome {
  if (!snap?.active) return home
  if (!snap.tonight) return { ...home, sentence: snap.sentence }
  return { ...home, sentence: snap.sentence, title: snap.tonight.title, minutes: snap.tonight.minutes, why: snap.tonight.why }
}
