// Counts the battle exactly as PREREG.md says. Usage: node score.mjs [results.json]  → writes summary.json beside it.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { CRITERIA, JUDGES, REFERENCE, RIVALS, SURFACES, lineups } from './battle.mjs'

const here = dirname(fileURLToPath(import.meta.url))

/** One judge's answer in one line-up, as a design ('8', '15', …), 'tie' or null when the judgement is missing. */
const pick = (v, c) => (!v || !v.verdict ? null : v.verdict[c].winner === 'tie' ? 'tie' : v.verdict[c].winner === 'A' ? v.A : v.B)

export function score(store) {
  const judges = Object.keys(JUDGES)
  const blank = () => ({ ref: 0, rival: 0, tie: 0, missing: 0 })
  const out = { judgements: 0, missing: 0, votes: 0, sideA: 0, sideB: 0, sideTie: 0, flips: 0, flipBase: 0, agree: 0, agreeBase: 0, rivals: {}, reasons: {} }
  for (const l of lineups()) for (const j of judges) {
    const v = store.verdicts[`${l.id}-${j}`]
    out.judgements++
    if (!v || !v.verdict) { out.missing++; continue }
    for (const c of CRITERIA) { out.votes++; const w = v.verdict[c].winner; if (w === 'A') out.sideA++; else if (w === 'B') out.sideB++; else out.sideTie++ }
  }
  for (const rival of RIVALS) {
    const r = { criteria: blank(), overall: blank(), bySurface: {}, byJudge: {}, byCriterion: {}, verdict: '' }
    for (const s of SURFACES) r.bySurface[s] = blank()
    for (const j of judges) r.byJudge[j] = blank()
    for (const c of CRITERIA) r.byCriterion[c] = blank()
    for (const surface of SURFACES) {
      const key = (pass, j) => store.verdicts[`${surface}-v${rival}-p${pass}-${j}`]
      for (const c of [...CRITERIA, 'overall']) {
        const combined = []
        for (const j of judges) {
          const [a, b] = [pick(key(1, j), c), pick(key(2, j), c)]
          let point
          if (a === null || b === null) point = 'missing'
          else if (a === b && a !== 'tie') point = a === REFERENCE ? 'ref' : 'rival'
          else point = 'tie'
          if (a !== null && b !== null) { out.flipBase++; if (a !== 'tie' && b !== 'tie' && a !== b) out.flips++ }
          combined.push(point)
          if (c === 'overall') r.overall[point]++
          else { r.criteria[point]++; r.bySurface[surface][point]++; r.byJudge[j][point]++; r.byCriterion[c][point]++ }
          // The reasons of the votes that agreed in both orders, for the surface pages.
          if (c !== 'overall' && (point === 'ref' || point === 'rival')) {
            const winner = point === 'ref' ? REFERENCE : rival
            for (const p of [1, 2]) (out.reasons[surface] ??= []).push({ rival, judge: j, criterion: c, winner, reason: key(p, j).verdict[c].reason })
          }
        }
        if (c !== 'overall') {
          out.agreeBase++
          const n = {}; for (const p of combined) n[p] = (n[p] || 0) + 1
          if (Math.max(...Object.values(n)) >= 3) out.agree++
        }
      }
    }
    const { ref, rival: riv } = r.criteria
    const decided = ref + riv
    r.verdict = decided && ref > decided / 2 && ref - riv >= 10 ? 'reference' : decided && riv > decided / 2 && riv - ref >= 10 ? 'rival' : 'close'
    out.rivals[rival] = r
  }
  out.flipRate = out.flipBase ? out.flips / out.flipBase : 0
  out.agreement = out.agreeBase ? out.agree / out.agreeBase : 0
  out.sideAShare = out.votes ? out.sideA / out.votes : 0
  out.calls = store.calls ?? null
  out.retries = store.retries ?? null
  return out
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = resolve(process.argv[2] || resolve(here, 'results.json'))
  const s = score(JSON.parse(readFileSync(file, 'utf8')))
  writeFileSync(resolve(dirname(file), 'summary.json'), JSON.stringify(s, null, 1))
  for (const r of RIVALS) {
    const x = s.rivals[r]
    console.log(`design ${REFERENCE} vs ${r}: ${x.criteria.ref} / ${x.criteria.rival} / ${x.criteria.tie} ties (${x.criteria.missing} missing) → ${x.verdict}; overall pick ${x.overall.ref} / ${x.overall.rival} / ${x.overall.tie}`)
  }
  console.log(`flip rate ${(100 * s.flipRate).toFixed(0)}%, side A share ${(100 * s.sideAShare).toFixed(0)}%, judges agree ${(100 * s.agreement).toFixed(0)}%, missing ${s.missing}/${s.judgements}`)
}
