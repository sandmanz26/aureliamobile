// Seeds in parallel (J444): each seed's arms are independent of every other seed's (the engine is re-seeded per seed and
// every arm builds its own learner), so seeds can run on worker threads, each with its own engine. Results come back in
// seed order whatever the number of workers or the order they finish in, so the output is byte-identical to a serial run
// (tested: lib.test.ts and `run.mjs --check` with --workers 1 and 4).
//
//   const rows = await mapSeeds({ task: 'templates/attempt-vs-best.mjs', fn: 'seedTask', items, args, workers })
//
// `task` is a module under lib/ exporting `fn(L, item, args)` (L = ./engine.mjs's loaded engine); `items` any
// structured-cloneable list. workers = 0 runs in this process (the serial reference).
import { Worker } from 'node:worker_threads'
import { availableParallelism } from 'node:os'
import { fileURLToPath } from 'node:url'

// Not `new URL('./worker.mjs', import.meta.url)` literally: vite (vitest) rewrites that pattern into a served asset URL.
const HERE = import.meta.url
const WORKER = fileURLToPath(new URL('./worker.mjs', HERE))

export const defaultWorkers = () => Math.max(1, Math.min(availableParallelism(), Number(process.env.SIM_WORKERS ?? availableParallelism())))

export async function mapSeeds({ task, fn, items, args = {}, workers = defaultWorkers(), onProgress = null }) {
  if (!items.length) return []
  if (workers <= 0) {
    const mod = await import(new URL(task, HERE).href)
    let L = null
    if (!mod.noEngine) { await import('../hooks/register.mjs'); L = await (await import('./engine.mjs')).loadEngine() }
    if (mod.prepare) await mod.prepare(L, args)
    return items.map((it, i) => { const r = mod[fn](L, it, args); onProgress?.(i + 1, items.length); return r })
  }
  const n = Math.min(workers, items.length)
  const out = new Array(items.length)
  let next = 0, done = 0
  await Promise.all(Array.from({ length: n }, () => new Promise((resolveW, reject) => {
    const w = new Worker(WORKER, { workerData: { task, fn, args } })
    const feed = () => { if (next >= items.length) { w.postMessage({ stop: true }); return } const i = next++; w.postMessage({ i, item: items[i] }) }
    w.on('message', (m) => {
      if (m.ready) return feed()
      if (m.error) { w.terminate(); return reject(new Error(`seed ${JSON.stringify(items[m.i])}: ${m.error}`)) }
      out[m.i] = m.result; done++; onProgress?.(done, items.length); feed()
    })
    w.on('error', reject)
    w.on('exit', (code) => (code === 0 ? resolveW() : reject(new Error(`worker exited ${code}`))))
  })))
  return out
}
