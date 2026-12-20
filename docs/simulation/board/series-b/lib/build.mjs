// Build one run (or its power check) from its config (J444):
//   node lib/build.mjs <key> [--power] [--check] [--workers N]
// An 'attempt-vs-best' config is made here from the library (its power check by 'power-attempt'); a 'legacy' config runs
// its own generator (with --check, byte for byte). The pipeline (../run.mjs) calls `buildRun`.
import { readFileSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'
import { ROOT, SERIES } from './engine.mjs'
import { CONFIGS, configOf } from './configs/index.mjs'
import { defaultWorkers } from './parallel.mjs'

export async function buildRun(key, { power = false, check = false, workers = defaultWorkers(), write = !check, log = console.log } = {}) {
  const cfg = configOf(key)
  const t0 = Date.now()
  if (cfg.template === 'legacy') {
    if (power) throw new Error(`${key}: a legacy run’s power check is its own script (see its folder)`)
    const r = spawnSync(process.execPath, [resolve(SERIES, cfg.script), ...(check ? ['--check'] : [])], { cwd: ROOT, encoding: 'utf8' })
    log((r.stdout || '').trim().split('\n').filter((l) => /check:|identical|DIFFERS/.test(l)).join('\n') || (r.stderr || '').slice(-400))
    return { key, same: r.status === 0, seconds: (Date.now() - t0) / 1000, template: 'legacy' }
  }
  await import('../hooks/register.mjs')
  const { loadEngine } = await import('./engine.mjs')
  const T = await import(`./templates/${power ? 'power-attempt' : cfg.template}.mjs`)
  const r = await T.run(cfg, { ...CONFIGS }, loadEngine(), { workers, log })
  const target = T.targetOf(cfg)
  let same = null
  if (check) { same = readFileSync(target, 'utf8') === r.json; log(same ? `check: identical to ${target.split('/').at(-1)}` : `check: DIFFERS from ${target.split('/').at(-1)}`) }
  if (write && !cfg.dry) { writeFileSync(T.docTargetOf(cfg), r.json); writeFileSync(target, r.json) }
  return { key, same, ...r, seconds: (Date.now() - t0) / 1000, template: cfg.template }
}

const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  const key = process.argv[2]
  const wi = process.argv.indexOf('--workers')
  const r = await buildRun(key, { power: process.argv.includes('--power'), check: process.argv.includes('--check'), workers: wi > 0 ? Number(process.argv[wi + 1]) : defaultWorkers() })
  console.log(`${key}${process.argv.includes('--power') ? ' power' : ''}: ${r.seconds.toFixed(1)} s`)
  process.exit(r.same === false ? 1 : 0)
}
