// 9c (J472): the naturalness gate (J423's checks via lintRun, N1–N61 via lintNatural, the phrasebook's banned lines) on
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
import { person, faceIdx, FACES } from './design.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../../..')
export const STRUCTURAL = ['time', 'clock', 'order']
export const PERSONA_SIDE = ['personaRepeat', 'N16', 'N17', 'N18', 'N19', 'N20', 'N21', 'N22', 'N23', 'N24', 'N25', 'N26', 'N27', 'N29', 'N57', 'N59', 'N61']
const FACE = (v) => FACES[faceIdx(v)][0]

/** One saved run → the board's persona shape. */
export function toBoard(run) {
  const p = person(run.spec.person)
  const chapters = []
  let n = 0
  for (const d of run.result.days) {
    if (!d.entries.length) continue
    n++
    const log = []
    let window = 'Before', pendingSaid = [], last = null, minutes = 0
    const offer = d.entries.find((e) => e.who === 'app' && e.kind === 'offer')
    if (offer) minutes = offer.minutes
    const closeReply = () => { if (last && !last.reply) last.reply = (last.text.includes('?') || last.ui === 'confirm') ? { t: null, kind: 'none', rule: '9c: no reply' } : { t: null, kind: 'n/a', rule: 'statement' } }
    d.entries.forEach((e, i) => {
      if (e.who === 'coach') {
        closeReply()
        const ent = { id: `9c-${i}`, slot: 1, window, agent: 'Coach', ui: 'say', text: e.text, akps: [], sys: '9c' }
        if (pendingSaid.length) { ent.userFirst = true; ent.said = pendingSaid.map((x) => x.t).join(' '); ent.saidParts = pendingSaid.map((x, k) => ({ t: x.t, gap: k ? 1 : 0 })); ent.saidLat = 0; pendingSaid = [] }
        if (e.safety?.level === 'crisis' || e.safety?.level === 'check') ent.card = { kind: 'help', title: 'Get help now', lines: ['Talk to someone tonight.'] }
        log.push(ent); last = ent; return
      }
      if (e.who === 'app' && e.kind === 'offer') { if (last && !last.reply) { last.ui = 'confirm' } return }
      if (e.who === 'app') return
      if (e.kind === 'checkin') {
        closeReply()
        const note = d.entries.slice(i + 1).filter((x) => x.who === 'person' && x.kind === 'typed' && d.entries.slice(i + 1, d.entries.indexOf(x)).every((y) => y.who === 'person'))
        const ent = { id: '9c-rating', slot: 4, window: 'After', agent: 'Check-in', ui: 'rating', text: 'How do you feel now, compared with before?', akps: [], format: 'face', opts: FACES.map((f) => f[0]), checkin: { before: e.before, after: e.now, format: 'face', felt: { before: e.before, after: e.now } }, reply: { t: `${FACE(e.before)} → ${FACE(e.now)}${note.length ? ` · ${note.map((x) => x.text).join(' ')}` : ''}`, kind: 'tap', parts: [{ t: `${FACE(e.before)} → ${FACE(e.now)}`, gap: 0 }, ...note.map((x) => ({ t: x.text, gap: 1 }))], lat: 1 } }
        log.push(ent); last = ent; ent.noteTaken = note.length; return
      }
      if (last?.ui === 'rating' && last.noteTaken && e.kind === 'typed') { last.noteTaken--; return }
      if (e.kind === 'tap' && e.text === 'Play') { if (last && !last.reply) last.reply = { t: 'Play', kind: 'tap', consent: true, parts: [{ t: 'Play', gap: 0 }], lat: Math.max(0, e.at - (d.entries[i - 1]?.at ?? e.at)) }; window = 'After'; return }
      if (!last) { pendingSaid.push({ t: e.text }); return }
      if (!last.reply) last.reply = { t: e.text, kind: e.kind === 'tap' ? 'tap' : 'typed', parts: [{ t: e.text, gap: 0 }], lat: Math.max(1, e.at - (d.entries[i - 1]?.at ?? e.at)) }
      else if (last.reply.parts) { last.reply.parts.push({ t: e.text, gap: 1 }); last.reply.t += ` ${e.text}` }
    })
    closeReply()
    if (pendingSaid.length) log.push({ id: '9c-tail', slot: 1, window, agent: 'Coach', ui: 'say', text: '', akps: [], userFirst: true, said: pendingSaid.map((x) => x.t).join(' '), saidParts: pendingSaid.map((x, k) => ({ t: x.t, gap: k ? 1 : 0 })), reply: { t: null, kind: 'n/a' } })
    chapters.push({ n, brain: { lead: null, minutes, kind: 'build', day: d.day, layer: 'mood', revisits: 0 }, steered: { lead: null, minutes: null }, akps: [], log: log.filter((x) => x.text || x.userFirst), reminders: [], play: { attempts: [{ day: d.day, p: 1, roll: 0, ok: d.played }], ok: d.played, rule: '9c', p: 1, minutes }, steer: { change: 'none', sentence: '', rule: '9c' }, natural: true, label: `Day ${d.day}`, asked: 0, answered: 0, cont: true, data: { day: d.day, used: [], ignored: [], decisions: [] } })
  }
  return { id: p.id, name: p.name, age: p.age, job: p.work, flip: p.need.family, start: p.need.statedWords, traits: [], talk: 0.3, tap: 0.7, play: 0.7, maxMin: 10, mood0: 4, gain: 0.08, lift: 0.6, voice: { line: '', profile: '', never: [], quiet: '', examples: {} }, badState: { flipId: p.need.flip, severity: p.need.severity, trigger: '', triggerLabel: p.need.family, why: p.need.statedWords }, plan: { key: '9c', flip: p.need.flip, title: '', flipChapter: 16, planChapters: 32, days: 40, start: 40, difficulty: 'standard' }, sources: [], consent: {}, sourcesWhy: {}, chapters, end: { outcome: 'open', ch: chapters.length, rule: '9c window' }, tweaks: [] }
}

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
  for (const id of ['maya', 'ken', 'daniel', 'marcus', 'elif']) {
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
      const r1 = G.lintRun(d, h, { examplesPerCheck: 4 })
      const r2 = G.lintNatural(d, hn, { examplesPerCheck: 4 })
      const j423 = Object.entries(r1.counts).filter(([, v]) => v).map(([k, v]) => ({ k, v, ex: r1.examples[k] ?? [], side: STRUCTURAL.includes(k) ? 'structural' : PERSONA_SIDE.includes(k) ? 'persona' : 'coach' }))
      const n = Object.entries(r2.checks).filter(([k, v]) => !v.pass && !G.NOT_MET[k]).map(([k, v]) => ({ k, v: v.value, zero: G.NZERO.includes(k) || k === 'N31', ex: r2.examples[k] ?? [], side: PERSONA_SIDE.includes(k) ? 'persona' : 'coach' }))
      return { turns: r1.turns, bubbles: r1.aiBubbles, j423, n }
    },
  }
}
