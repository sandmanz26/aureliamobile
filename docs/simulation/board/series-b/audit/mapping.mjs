// The mapping audit (J446, the product owner: "double-check the mapping for the next iterations; make sure it is truly
// mature"). Reads every committed run file and the admin's AKP catalogue (src/admin/data/akps.ts, the catalogue the
// coverage denominators use) and checks each link: need → StateFlip → practice (lead, kit, candidate pool) → chapter.
// Read-only: it writes mapping.json beside it and never touches a run. `node …/audit/mapping.mjs [--check]`.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PLAIN_NAME } from '../iteration1/coach.mjs'
import { COACH } from '../lib/coach/index.mjs'
import { akpGraph } from '../lib/world/akp-graph.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '../../../../..')
const SIM = resolve(ROOT, 'src/admin/data/simulation')
const RUNS = { 1: 'iteration1', 2: 'iteration2', 3: 'iteration3', 4: 'iteration4', 5: 'iteration5', '5b': 'iteration5b', 6: 'iteration6', '7a1': 'iteration7a1', '8a1': 'iteration8a1' }
const NEED_FLIP = { sleep: 'SF-PHY-01', stress: 'SF-EMO-11', anxiety: 'SF-EMO-02', 'low-mood': 'SF-EMO-01', fog: 'SF-MEN-04' }

export function audit(admin, export3106) {
  const byId = new Map(admin.map((a) => [a.id, a]))
  const wellness = admin.filter((a) => a.fn === 'wellness' && a.kind === 'strategy')
  const old = new Map(export3106.akps.map((a) => [a.id, a]))
  const rep = JSON.parse(readFileSync(resolve(SIM, 'seriesB-report.json'), 'utf8'))
  const runs = []
  const ever = new Set()
  for (const run of rep.runs) {
    const d = JSON.parse(readFileSync(resolve(SIM, `seriesB-${RUNS[run.key]}.json`), 'utf8'))
    const f = { missing: new Set(), notWellness: new Set(), wrongNeed: new Set(), noPlain: new Set(), modality: new Set(), dupInChapter: 0, smallPool: 0, chapters: 0 }
    for (const p of d.personas) {
      const flip = p.plan?.flip
      for (const c of p.chapters) {
        f.chapters++
        const ids = c.akps.map((a) => a.id)
        if (new Set(ids).size !== ids.length) f.dupInChapter++
        const pool = c.choice?.pool ?? (c.choice?.cands ?? []).map((x) => x.id)
        if (pool.length && pool.length < 3) f.smallPool++
        for (const a of c.akps) {
          ever.add(a.id)
          const k = byId.get(a.id)
          if (!k) { f.missing.add(a.id); continue }
          if (k.modality !== '—' && a.dim && k.modality !== a.dim) f.modality.add(`${a.id} slot ${a.dim} vs ${k.modality}`)
          if (a.src === 'lead') {
            if (!(k.fn === 'wellness' && k.kind === 'strategy')) f.notWellness.add(a.id)
            if (flip && !k.flips.includes(flip)) f.wrongNeed.add(`${a.id}→${flip}`)
            if (!PLAIN_NAME[a.id]) f.noPlain.add(a.id)
          }
        }
        for (const id of pool) { const k = byId.get(id); if (!k) f.missing.add(id); else if (flip && !k.flips.includes(flip)) f.wrongNeed.add(`${id}→${flip}`) }
      }
    }
    // Missed-day cause (read side, outcome-identical: nothing in a run changes). A missed attempt is "life" when the life
    // events on that day are what pushed the roll over (the roll would have played without their play penalty), else
    // "product" (missed even on an ordinary day, the share a better coach could still win back: retention's ceiling).
    const miss = { life: 0, product: 0 }
    for (const p of d.personas) {
      const ev = d.iteration?.life?.[p.id] ?? []
      for (const c of p.chapters) for (const x of c.play.attempts) {
        if (x.ok) continue
        const pen = ev.filter((e) => x.day >= e.from && x.day <= e.to).reduce((t, e) => t + (e.play ?? 0), 0)
        miss[pen < 0 && x.roll < x.p - pen ? 'life' : 'product']++
      }
    }
    // J452: a module that ran in the variant arm (L-v1) is read there; with no variant file it did not run at all.
    const vf = resolve(SIM, `seriesB-${RUNS[run.key]}-variant.json`)
    const variantPs = existsSync(vf) ? JSON.parse(readFileSync(vf, 'utf8')).variant?.personas ?? null : null
    const psOf = (m) => (m.firedOn === 'variant' ? variantPs : d.personas)
    const coach = Object.values(COACH).filter((m) => run.product.includes(m.id)).map((m) => { const ps = psOf(m); return { id: m.id, ...(ps ? { fired: m.fired(ps), ...(m.acted ? { acted: m.acted(ps) } : {}) } : { fired: 0, ranIn: 'no arm (listed in the product, no variant file)' }), ...(m.firedOn ? { readIn: m.firedOn } : {}) } })
    runs.push({ key: run.key, chapters: f.chapters, missing: [...f.missing].sort(), notWellness: [...f.notWellness].sort(), wrongNeed: [...f.wrongNeed].sort(), noPlain: [...f.noPlain].sort(), modality: [...f.modality].sort(), dupInChapter: f.dupInChapter, smallPool: f.smallPool, miss, silentCoach: coach.filter((m) => m.fired === 0 || m.acted === 0) })
  }
  // Practices reachable per need: wellness strategies serving each need's StateFlip that also have a reviewed plain name.
  const perNeed = Object.fromEntries(Object.entries(NEED_FLIP).map(([n, sf]) => { const s = wellness.filter((a) => a.flips.includes(sf)); return [n, { flip: sf, serving: s.length, named: s.filter((a) => PLAIN_NAME[a.id]).length }] }))
  const unusedPlain = Object.keys(PLAIN_NAME).filter((id) => !ever.has(id)).length
  const plainNotInCatalogue = Object.keys(PLAIN_NAME).filter((id) => !byId.has(id))
  const oldWell = export3106.akps.filter((a) => a.function === 'wellness' && a.kind === 'strategy')
  const graph = { exportTotal: export3106.akps.length, exportWellness: oldWell.length, adminTotal: admin.length, adminWellness: wellness.length, exportIdsMissingInAdmin: export3106.akps.filter((a) => !byId.has(a.id)).length, everInRunsMissingInExport: [...ever].filter((id) => !old.has(id)).length }
  const g = akpGraph(undefined, { admin })
  graph.onAdmin = { total: g.total, wellness: g.wellnessTotal, stateflips: g.stateflipsTotal, sleepPool: g.byFlip.get('SF-PHY-01')?.length ?? 0 }
  return { runs, perNeed, plainNames: Object.keys(PLAIN_NAME).length, unusedPlain, plainNotInCatalogue, graph }
}

const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  // J452: the admin catalogue from its drift-checked snapshot (lib/world/catalogue-snapshot.mjs), no vite.
  const { loadCatalogue } = await import('../lib/world/catalogue-snapshot.mjs')
  const admin = loadCatalogue().akps
  const out = `${JSON.stringify(audit(admin, JSON.parse(readFileSync(resolve(ROOT, 'docs/akp/akps.json'), 'utf8'))), null, 1)}\n`
  const file = resolve(HERE, 'mapping.json')
  if (process.argv.includes('--check')) { const same = existsSync(file) && readFileSync(file, 'utf8') === out; console.log(same ? 'check: identical' : 'check: DIFFERS'); process.exit(same ? 0 : 1) }
  writeFileSync(file, out)
  console.log(out.slice(0, 6000))
}
