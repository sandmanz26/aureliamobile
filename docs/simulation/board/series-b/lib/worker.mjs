// One worker of ./parallel.mjs: loads the engine once (with the hook points) unless the task says it needs none
// (`export const noEngine = true`), then runs the items it is sent, one by one.
import { parentPort, workerData } from 'node:worker_threads'
import { collectGarbage, GC_ABOVE_MB } from './gc.mjs'

const mod = await import(new URL(workerData.task, import.meta.url).href)
let L = null
if (!mod.noEngine) {
  await import('../hooks/register.mjs')
  L = await (await import('./engine.mjs')).loadEngine()
}
if (mod.prepare) await mod.prepare(L, workerData.args)
// J463 (memory): loading the engine leaves the vite server's module graph and its transforms as garbage (about 450 of
// the 700 MB a worker holds when it is ready). Collect it once, now, before the first seed, so four workers fit beside
// each other; a collection changes no value the engine computes.
collectGarbage()
const fn = mod[workerData.fn]
// SIM_MEMLOG=1 prints each worker's heap after every item (how the J463 numbers were measured).
const ML = process.env.SIM_MEMLOG ? (w) => { const m = process.memoryUsage(); process.stderr.write(`mem ${w} heapUsed ${Math.round(m.heapUsed / 2 ** 20)} heapTotal ${Math.round(m.heapTotal / 2 ** 20)}\n`) } : () => {}
ML('ready')
let gcAbove = GC_ABOVE_MB * 2 ** 20
parentPort.on('message', (m) => {
  if (m.stop) { parentPort.close(); return }
  try {
    parentPort.postMessage({ i: m.i, result: fn(L, m.item, workerData.args) }); ML(m.i)
    // J463 (memory): V8 lets a worker's heap grow toward its limit before a full collection (190 → 730 MB over 60 gate
    // seeds); collecting when it passes GC_ABOVE_MB keeps four workers inside 16 GB. No value changes.
    if (process.memoryUsage().heapUsed > gcAbove) { collectGarbage(); gcAbove = Math.max(GC_ABOVE_MB * 2 ** 20, process.memoryUsage().heapUsed * 1.5) }
  } catch (e) { parentPort.postMessage({ i: m.i, error: String(e?.stack ?? e) }) }
})
parentPort.postMessage({ ready: true })
