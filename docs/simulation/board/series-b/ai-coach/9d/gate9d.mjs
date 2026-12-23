// 9d (J474): 9c's gate adapter (gate9c.mjs) with the routines of all seven people; toBoard is 9c's, unchanged. The naturalness gate (J423's checks via lintRun, N1–N61 via lintNatural, the phrasebook's banned lines) on
// every saved run. A 9c run is a free chat, not the board's slot structure, so each run is converted to the board's shape
// first: one day = one chapter entry; each coach bubble a log entry; the person's messages and taps the reply of the
// coach bubble they follow (a message before any coach bubble that day is "written first"); the Play card's bubble is the
// consent entry; the check-in is the board's rating entry. The board then rebuilds the phone thread and stamps its own
// times from the routine. The Play card's buttons belong to the card, not to a question, so the consent entry carries no
// chips (N7 reads chips under a question). The board stamps its own times, so the `time` and `clock` checks (and `order`, which assumes a reply follows a question) read
// the board's rendering of a converted chat, not 9c: they are reported apart. Persona-side N checks (N16–N25, N26, N27,
// N29, N57, N59, N61, personaRepeat) are reported apart too; persona realism is read with texting norms (checks.mjs).
// Reads only saved files.
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { person } from './design.mjs'
import { toBoard, STRUCTURAL, PERSONA_SIDE } from '../9c/gate9c.mjs'
export { toBoard, STRUCTURAL, PERSONA_SIDE }

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../../..')
/** The board's helpers and the gate, loaded once. */
export async function loadGate() {
  const G = await import('../../audit/naturalness.mjs')
  const PB = await import('../../audit/phrasebook.mjs')
  globalThis.__SIM_ENGINE_ONLY__ = true
  const CO = await import('../../iteration1/coach.mjs')
  const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  const sim = await server.ssrLoadModule('/src/admin/data/simulation/simulation.ts')
  const tt = await server.ssrLoadModule('/src/admin/data/simulation/toThread.ts')
  const tl = await server.ssrLoadModule('/src/admin/data/simulation/timeline.ts')
  await server.close()
  for (const id of ['maya', 'ken', 'daniel', 'marcus', 'elif', 'lola', 'rafi']) {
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
