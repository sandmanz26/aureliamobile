// Simulation board v4: extract the AI brain facts the board uses, from the real modules.
// Loads the TypeScript through Vite's SSR loader (as scripts/proto/export-scenario-graph.mjs does),
// so nothing is typed in here. Run from the repo root:
//   node docs/simulation/board/v4/extract-brain.mjs   ->  docs/simulation/board/v4/brain.json
import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../..')
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
try {
  const { FLIP_KEYS, flipFacts } = await server.ssrLoadModule('/src/v14/proto/scenarioGraph.ts')
  const { chapterKit, byName } = await server.ssrLoadModule('/src/admin/data/akpAssembly.ts')
  const { chapterNodes, CHAPTER_PHASES, CHAPTER_GOAL } = await server.ssrLoadModule('/src/admin/data/akpChapterGraph.ts')
  const { akps, norm } = await server.ssrLoadModule('/src/admin/data/akps.ts')
  const byNorm = new Map()
  for (const a of akps()) if (!byNorm.has(norm(a.name))) byNorm.set(norm(a.name), a)
  const FAM = { script: 'Script', voice: 'Voice', music: 'Music', image: 'Image' }
  const out = {
    sources: {
      plan: 'src/v14/proto/scenarioGraph.ts flipFacts(key): chapters, lead practice, minutes, kind, day, layer, deloads (from src/brain flipChapterPlan/pacingPlan and src/admin/data/chapterRepetition.ts); identical to public/proto/scenario-graph.json plans',
      kit: 'src/admin/data/akpAssembly.ts chapterKit(flipId): the first strategy AKP of each chapter family (script, voice, music, image) that serves the StateFlip, from src/admin/data/akps.ts. One kit per StateFlip, not per chapter.',
      leadAkp: 'src/admin/data/akps.ts akps(): the catalogue AKP whose name equals the chapter lead practice (normalised with norm()); null when the catalogue has no AKP of that exact name.',
      ch1Graph: 'src/admin/data/akpChapterGraph.ts chapterNodes() and CHAPTER_PHASES: the 20 AKPs of sleep chapter 1 only (links and phase shares drafted, to review).',
    },
    plans: {},
  }
  for (const k of FLIP_KEYS) {
    const f = flipFacts(k)
    const kit = chapterKit(f.flip)
    const leads = {}
    for (const c of f.chapters) { const a = byNorm.get(norm(c.lead)); leads[c.lead] = a ? { id: a.id, name: a.name, family: a.family, dim: FAM[a.family] ?? a.family } : null }
    out.plans[k] = { ...f, leadAkps: leads, kit: Object.entries(kit.pieces).map(([fam, a]) => ({ dim: FAM[fam] ?? fam, id: a.id, name: a.name })), kitComplete: kit.complete }
  }
  // One-tap tweak candidates: the exact AKPs personalChapter's assembly rules (akpAssembly.ts ASSEMBLY_RULES) swap between.
  const TWEAKS = [
    ['Fewer words, slower voice', '110 words a minute'], ['Clearer voice', 'Clear mid-range'], ['Warmer, lower voice', 'Low warm baritone'],
    ['Slower music', 'Tempo 55 BPM'], ['Steadier pulse', 'Tempo 66 BPM'], ['Softer bed: pink noise', 'Pink noise'],
    ['Softer bed: felt piano', 'Felt piano'], ['Drone bed', 'Tanpura drone'], ['Longer exhale, no holds', 'Extended exhale 4 in 6 out'],
  ]
  out.tweaks = TWEAKS.map(([label, name]) => { const a = byName(name); return { label, id: a.id, name: a.name, dim: FAM[a.family] ?? a.family } })
  out.sources.tweaks = 'src/admin/data/akpAssembly.ts byName(): the AKPs that the assembly rules (ASSEMBLY_RULES) choose between for voice, pace, tempo, music bed and technique; the chip labels are ours.'
  out.sleepCh1 = {
    goal: CHAPTER_GOAL,
    nodes: chapterNodes().map((n) => ({ dim: n.modality, id: n.id, name: n.name, role: n.role })),
    phases: CHAPTER_PHASES.map((p) => ({ name: p.name, minutes: p.minutes, drivers: p.drivers })),
  }
  writeFileSync(resolve(here, 'brain.json'), JSON.stringify(out, null, 1) + '\n')
  console.log('wrote brain.json')
} finally {
  await server.close()
}
