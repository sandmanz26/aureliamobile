// J450 / U343: writes the sample replay data from the dry run's event log, with the same code the board runs.
//   node docs/simulation/app-explore/replay/export.mjs
// Out: dry-run.steps.json (what the App phone plays) and merged-timeline.sample.json (the hybrid format:
// app and chat events of one persona on one clock; chat lines are references, never text, see REPLAY.md).
import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
const here = dirname(fileURLToPath(import.meta.url)), root = resolve(here, '../../../..')
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const R = await server.ssrLoadModule('/src/sim/app/replay.ts')
const log = (await server.ssrLoadModule('/src/sim/app/samples/dry-run.json')).default
await server.close()
const steps = R.buildSteps(log)
const t0 = Date.parse(log.events[0].t)
writeFileSync(resolve(here, 'dry-run.steps.json'), JSON.stringify({ about: 'U343: the App phone’s steps, built by src/sim/app/replay.ts buildSteps() from src/sim/app/samples/dry-run.json (the J449 dry run). Preparation, not an iteration.', persona: log.persona.id, uiVersion: log.uiVersion, steps }, null, 1) + '\n')
const at = (ms) => new Date(t0 + ms).toISOString()
const app = steps.map((s) => ({ at: at(s.at), persona: log.persona.id, day: 1, ch: s.page.startsWith('/play/') ? 1 : null, surface: 'app', kind: s.kind, page: s.page, ...(s.label ? { label: s.label } : {}), ...(s.why ? { why: s.why } : {}), ...(s.gap ? { gap: s.gap } : {}) }))
// Where the persona is on /chat, the chat surface takes over: the board shows the chat phone's thread for
// that chapter (by reference: iteration, persona, chapter, message index), then hands back to the app.
const chatAt = steps.filter((s) => s.page === '/chat' && s.kind !== 'tap').map((s) => s.at)
const chat = chatAt.map((ms, k) => ({ at: at(ms + 1), persona: log.persona.id, day: 1, ch: 1, surface: 'chat', kind: 'thread', ref: { iteration: '<the iteration id>', persona: '<the board persona id>', ch: 1, from: k === 0 ? 0 : null, to: null }, note: k === 0 ? 'the coach’s first message on /chat (illustrative reference; the dry run has no chat model)' : 'back on /chat after the player' }))
const merged = [...app, ...chat].sort((a, b) => a.at.localeCompare(b.at) || (a.surface === 'app' ? -1 : 1))
writeFileSync(resolve(here, 'merged-timeline.sample.json'), JSON.stringify({ about: 'U343 sample of the hybrid timeline: one persona, one day, app and chat on one clock, ordered by `at` then app before chat. Shape documented in REPLAY.md. Illustrative: the dry run has no chat model, so the chat entries are references with placeholders.', entries: merged }, null, 1) + '\n')
console.log(`${steps.length} steps, ${merged.length} merged entries`)
