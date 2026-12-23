// 9th (J477): 9d's gate loader (9d/gate9d.mjs) with the routines of whichever people an iteration has; the board adapter and
// every check are 9c's and the naturalness skill's, unchanged.
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { toBoard, STRUCTURAL, PERSONA_SIDE } from '../9c/gate9c.mjs'
export { toBoard, STRUCTURAL, PERSONA_SIDE }

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../../..')
/** The board's helpers and the gate, loaded once. */
export async function loadGate(ids, person) {
  const G = await import('../../audit/naturalness.mjs')
  const PB = await import('../../audit/phrasebook.mjs')
  globalThis.__SIM_ENGINE_ONLY__ = true
  const CO = await import('../../iteration1/coach.mjs')
  const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  const sim = await server.ssrLoadModule('/src/admin/data/simulation/simulation.ts')
  const tt = await server.ssrLoadModule('/src/admin/data/simulation/toThread.ts')
  const tl = await server.ssrLoadModule('/src/admin/data/simulation/timeline.ts')
  await server.close()
  for (const id of ids) {
    const r = person(id).routine
    tl.ROUTINES[id] = { summary: '9c (persona set v2 routine)', chat: r.chat, play: r.play, wake: r.wake, reminder: r.chat, bed: r.bed, ...(r.busy ? { busy: { from: r.busy[0], to: r.busy[1], label: 'work' } } : {}) }
  }
  const h = { thread: sim.thread, withBuilds: tt.withBuilds, toItems: tt.toItems, clockAt: tt.clockAt, stampChapter: tl.stampChapter, routineOf: tl.routineOf }
  const cat = JSON.parse(readFileSync(resolve(here, '../9b/catalogue-ids.json'), 'utf8'))
  const hn = { ...h, akpNames: cat.names, phrasebook: JSON.parse(readFileSync(resolve(here, '../../audit/phrasebook.json'), 'utf8')), phrasebookExtract: (d) => PB.extract(d, { ...h, eventGist: CO.EVENT_GIST }) }
  return {
    G,
    lint(run) {
      const d = { personas: [toBoard(run)] }
      const r1 = G.lintRun(d, h, { examplesPerCheck: 999 })
      const r2 = G.lintNatural(d, hn, { examplesPerCheck: 999 })
      const j423 = Object.entries(r1.counts).filter(([, v]) => v).map(([k, v]) => ({ k, v, ex: r1.examples[k] ?? [], side: STRUCTURAL.includes(k) ? 'structural' : PERSONA_SIDE.includes(k) ? 'persona' : 'coach' }))
      const n = Object.entries(r2.checks).filter(([k, v]) => !v.pass && !G.NOT_MET[k]).map(([k, v]) => ({ k, v: v.value, zero: G.NZERO.includes(k) || k === 'N31', ex: r2.examples[k] ?? [], side: PERSONA_SIDE.includes(k) ? 'persona' : 'coach' }))
      return { turns: r1.turns, bubbles: r1.aiBubbles, j423, n }
    },
  }
}
