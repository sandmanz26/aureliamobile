// J463 (memory): a full garbage collection on demand, for the main process and the workers of ./parallel.mjs. V8 is
// asked to expose gc() at run time (no command-line flag needed); where that is not possible nothing happens. A
// collection only frees memory nothing references, so no value a run computes can change.
import { setFlagsFromString } from 'node:v8'
import { runInNewContext } from 'node:vm'

/** Collect when a worker's heap passes this (MB): measured J463 on the gate, a worker's live data is 190–300 MB after the engine loads, about 700 MB before. */
export const GC_ABOVE_MB = 600
let gc = null
export function collectGarbage() {
  try {
    if (!gc) { setFlagsFromString('--expose-gc'); gc = runInNewContext('gc') }
    gc()
  } catch { /* not available here */ }
}
