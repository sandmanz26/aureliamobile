// The phrasebook PRE-check (J444): before an attempt runs, build its phone (as our rules are) on every seed it will show
// (iter1 and its planned discovery and confirmation seeds) on worker threads, extract every template the phone shows and
// compare with phrasebook.json. A new line has to be read and reviewed BEFORE the run (natural-conversation skill), so
// no second words pass is needed after it. Lines are only read here; no roll, no outcome.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { SERIES } from './engine.mjs'
import { mapSeeds } from './parallel.mjs'
import { coverage } from '../audit/phrasebook.mjs'

export function plannedSeeds(cfg) {
  if (cfg.dry) return ['iter1', ...Array.from({ length: cfg.seeds.n }, (_, i) => `${cfg.seeds.discovery}-${String(i + 1).padStart(3, '0')}`)]
  const PRE = JSON.parse(readFileSync(resolve(SERIES, `prereg/${cfg.prereg}.json`), 'utf8'))
  // Before the power check has run, N is not known: the largest N the pre-registration allows is checked.
  const N = Math.max(...(PRE.power?.ns ?? [30]))
  const of = (s) => Array.from({ length: N }, (_, i) => `${/^(\S+?)-001/.exec(s)[1]}-${String(i + 1).padStart(3, '0')}`)
  return ['iter1', ...of(PRE.seeds.discovery), ...of(PRE.seeds.confirmation)]
}

export async function wordsCheck(cfg, configs, { workers, seeds = plannedSeeds(cfg) } = {}) {
  const res = await mapSeeds({ task: 'tasks/gate.mjs', fn: 'wordsSeed', items: seeds.map((seed) => ({ seed })), args: { products: { base: [configs[cfg.baseline].product, cfg.world], attempt: [cfg.product, cfg.world] } }, workers })
  const merge = (rowsList) => {
    const found = new Map()
    for (const rows of rowsList) for (const [side, key, n, people] of rows) {
      const k = `${side}\u0000${key}`
      if (!found.has(k)) found.set(k, { side, key, n: 0, people: new Set() })
      const e = found.get(k); e.n += n; for (const p of people) e.people.add(p)
    }
    return found
  }
  const book = JSON.parse(readFileSync(resolve(SERIES, 'audit/phrasebook.json'), 'utf8'))
  const plain = (e) => ({ side: e.side, key: e.key, n: e.n, people: e.people.size })
  // The phrasebook's standard (J435): every line the board's phone shows (seed iter1) is read and reviewed; no line
  // reviewed "rewrite" or "delete" is said on ANY seed. Lines seen only on other seeds are counted, not required (the gate
  // on every seed reads their shapes).
  const board = coverage(merge([res[seeds.indexOf('iter1')]]), book)
  const all = coverage(merge(res), book)
  const boardKeys = new Set(board.unreviewed.map((e) => `${e.side}\u0000${e.key}`))
  return {
    seeds: seeds.length, templates: merge(res).size,
    unreviewed: board.unreviewed.map(plain), banned: all.banned.map(plain),
    otherSeedsUnread: all.unreviewed.filter((e) => !boardKeys.has(`${e.side}\u0000${e.key}`)).length,
  }
}
