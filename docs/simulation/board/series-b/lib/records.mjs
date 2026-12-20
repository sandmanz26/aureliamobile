// Draft records for an iteration (J444): what the agent finishes by hand. Never committed by the pipeline: it writes into
// lib/drafts/<key>/ (git-ignored) the registry entry for simulation.ts, the J and U rows and the request-file skeleton
// (docs/requests/README.md's template), filled with what the run files say, so the records start from the data.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { ROOT } from './engine.mjs'

export function draftRecords(cfg, { out, timings = [] }) {
  mkdirSync(out, { recursive: true })
  const f = resolve(ROOT, `src/admin/data/simulation/seriesB-iteration${cfg.key}.json`)
  const it = existsSync(f) && !cfg.dry ? JSON.parse(readFileSync(f, 'utf8')).iteration : null
  const rep = resolve(ROOT, 'src/admin/data/simulation/seriesB-report.json')
  const r = existsSync(rep) ? JSON.parse(readFileSync(rep, 'utf8')).runs.find((x) => x.key === cfg.key) : null
  const verdict = it ? `${it.discovery?.verdict ?? '?'} on discovery (${it.discovery?.seeds ?? '?'} seeds), ${it.confirmation?.verdict ?? '?'} on confirmation; good: ${it.good?.good ?? '?'}` : '(no run file yet)'
  const files = []
  const w = (name, text) => { writeFileSync(resolve(out, name), text); files.push(name) }
  w('registry-entry.ts.txt', `  {\n    id: '${cfg.id}',\n    label: '${cfg.label}',\n    ran: '<date> · ${it?.discovery?.seeds ?? 'N'} + ${it?.confirmation?.seeds?.length ?? 'N'} fresh seeds · rule ${cfg.rule} under A-resp',\n    model: '${cfg.change.replace(/'/g, '’')} <verdict in one sentence>',\n    detail: '<the longer description: hypothesis, power check, discovery, confirmation, sensitivity>',\n    modules: MODULE_IDS.filter((m) => !ONLY_3.includes(m) && m !== 'poolDiagnosis' && !LEARNING_TAB.includes(m) && !NEW_IN_6.includes(m)).concat('safety'),\n    metrics: ALL_METRICS,\n    values: VALUES_3,\n    load: () => import('./seriesB-iteration${cfg.key}.json?raw').then((m) => JSON.parse(m.default) as SimData),\n    changes: { against: '${cfg.baseline ? `series-b-iteration-${cfg.baseline}` : ''}', changed: [/* one line per changed coach module: ${(cfg.changed ?? []).join(', ')} */], added: [], same: [] },\n  },\n`)
  w('journal-row.md', `| J### | <date> | ${cfg.label}: ${verdict}. ${r ? `Why: ${r.why.sentence}` : ''} | U### | Done |\n`)
  w('update-row.md', `| U### | <commit> | <push time> | ${cfg.label} (config lib/configs/${cfg.key}.mjs) | ${verdict} | git revert --no-commit <commit> |\n`)
  w('request.md', `# J### · ${cfg.label}\n\n**U###** · <date>\n\n## Original request\n\n<verbatim, translated>\n\n## Interpretation\n\nConfig \`docs/simulation/board/series-b/lib/configs/${cfg.key}.mjs\`: ${cfg.change}\n\n## What was done\n\n- Pre-registration \`prereg/${cfg.prereg ?? '—'}\`, pushed before the run.\n- \`node docs/simulation/board/series-b/run.mjs ${cfg.key}\` (steps: ${timings.map((t) => `${t.step} ${t.seconds} s`).join(', ')}).\n\n## Results\n\n- Verdict: ${verdict}\n${r ? `- Why: ${r.why.sentence}\n- Coverage: personas ${r.coverage.personas.n}/${r.coverage.personas.of}; StateFlips ${r.coverage.needs.stateflips}/${r.coverage.needs.stateflipsOf}; practices led ${r.coverage.akps.leadingWellness} of ${r.coverage.akps.ofWellness}; coach behaviours on ${r.coverage.coach.on}/${r.coverage.coach.of}\n` : ''}\n## Verification\n\n<the gate on every seed, 30 turns read, audit, page probe, npm run check, build>\n\n## Open questions\n\n## Related documents\n`)
  return files
}
