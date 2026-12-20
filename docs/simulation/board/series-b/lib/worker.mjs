// One worker of ./parallel.mjs: loads the engine once (with the hook points) unless the task says it needs none
// (`export const noEngine = true`), then runs the items it is sent, one by one.
import { parentPort, workerData } from 'node:worker_threads'

const mod = await import(new URL(workerData.task, import.meta.url).href)
let L = null
if (!mod.noEngine) {
  await import('../hooks/register.mjs')
  L = await (await import('./engine.mjs')).loadEngine()
}
if (mod.prepare) await mod.prepare(L, workerData.args)
const fn = mod[workerData.fn]
parentPort.on('message', (m) => {
  if (m.stop) { parentPort.close(); return }
  try { parentPort.postMessage({ i: m.i, result: fn(L, m.item, workerData.args) }) } catch (e) { parentPort.postMessage({ i: m.i, error: String(e?.stack ?? e) }) }
})
parentPort.postMessage({ ready: true })
