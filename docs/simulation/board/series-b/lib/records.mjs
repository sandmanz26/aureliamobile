// Draft records for an iteration (J444; J463 drafts every record). What the agent finishes by hand. Never committed by
// the pipeline: it writes into lib/drafts/<key>/ (git-ignored) everything the standing rules ask for, filled from the
// data (the config, the committed run file, the one export, the formula manifest, the app layer's files and this run's
// run log), with every field that needs judgement marked TODO. It drafts; it never invents a result: a number appears
// only when a file says it, and "not recorded" where none does.
//
//   registry-entry.ts.txt   the simulation.ts entry
//   journal-row.md          WORK-JOURNAL row (next free J) · also HANDOFF §17.1
//   update-row.md           UPDATE-LOG row (next free U) · also HANDOFF §17.2, with the patch link
//   index-row.md            docs/requests/INDEX.md row
//   changelog-entry.md      CHANGE-LOG entry
//   handoff.md              HANDOFF §17.1 and §17.2 rows, the "State as of" line and a §4 "Latest" paragraph
//   ai-knowledge.md         AI-KNOWLEDGE "Covers up to" line and the bullet
//   request.md              docs/requests/J###-<slug>.md from the template (docs/requests/README.md)
//   summary.md              the run in short: steps (ran or reused, seconds), gates, verdict, metrics, output files
//   export.md               the board export (seriesB-report.json) and manifest this run reads, with hashes
//   report.html (+ .pdf)    the business owner's PDF built from the export (docs/reports/simulation-iterations/build.mjs)
//   prereg-draft.{md,json}  the pre-registration draft from the config's diff against its baseline config
//   highlights.{md,json}    the reading order (lib/highlights.mjs)
//
//   node docs/simulation/board/series-b/lib/records.mjs <key> [--runlog <runlogs/….json>] [--pdf]
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { ROOT, RUNLOGS, SERIES } from './cache.mjs'

const SIM = resolve(ROOT, 'src/admin/data/simulation')
const read = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : null)
const json = (p) => { const t = read(p); return t ? JSON.parse(t) : null }
const sha = (t) => createHash('sha256').update(t).digest('hex')
const TODO = (what) => `TODO(${what})`

/** The next free J and U from the ledgers (the push step renumbers on a collision with origin). */
export function nextIds() {
  const max = (file, re) => Math.max(0, ...[...(read(resolve(ROOT, file)) ?? '').matchAll(re)].map((m) => Number(m[1])))
  const j = max('docs/WORK-JOURNAL.md', /^\| J(\d+) \|/gm) + 1
  const u = max('docs/UPDATE-LOG.md', /^\| U(\d+) \|/gm) + 1
  const pad = (n) => String(n).padStart(3, '0')
  return { J: `J${pad(j)}`, U: `U${pad(u)}` }
}

/** The newest run log of a run (runlogs/<key>-<timestamp>.json). */
export function latestRunLog(key) {
  if (!existsSync(RUNLOGS)) return null
  const f = readdirSync(RUNLOGS).filter((n) => n.startsWith(`${key}-`) && n.endsWith('.json')).sort().at(-1)
  return f ? { file: `docs/simulation/board/series-b/runlogs/${f}`, ...JSON.parse(readFileSync(resolve(RUNLOGS, f), 'utf8')) } : null
}

/** What changed between a config and its baseline config: the pre-registration's facts, nothing more. */
export function configDiff(cfg, base) {
  if (!base) return { baseline: null, rows: [] }
  const rows = []
  const cmp = (field, a, b) => { const x = JSON.stringify(a ?? null), y = JSON.stringify(b ?? null); if (x !== y) rows.push({ field, baseline: b ?? null, now: a ?? null }) }
  const setDiff = (field, a = [], b = []) => { const add = a.filter((x) => !b.includes(x)), rem = b.filter((x) => !a.includes(x)); if (add.length || rem.length) rows.push({ field, added: add, removed: rem }) }
  setDiff('product (coach modules)', cfg.product, base.product)
  setDiff('world', cfg.world, base.world)
  for (const f of ['rule', 'reality', 'seeds', 'template', 'n', 'psych', 'sensitivity', 'powerNull']) cmp(f, cfg[f], base[f])
  cmp('app layer', cfg.app ?? null, base.app ?? null)
  return { baseline: base.key, rows }
}

export function draftRecords(cfg, { out, timings = [], runlog = null, configs = null, pdf = false } = {}) {
  mkdirSync(out, { recursive: true })
  const { J, U } = nextIds()
  const today = new Date().toISOString().slice(0, 10)
  const runFile = resolve(SIM, `seriesB-iteration${cfg.key}.json`)
  const it = !cfg.dry ? json(runFile)?.iteration ?? null : null
  const R = json(resolve(SIM, 'seriesB-report.json'))
  const r = R?.runs?.find((x) => x.key === cfg.key) ?? null
  const man = json(resolve(SERIES, `manifests/${cfg.key}.json`))
  const app = cfg.app?.out ? { metrics: json(resolve(ROOT, cfg.app.out, 'metrics.json')), gate: json(resolve(ROOT, cfg.app.out, 'gate.json')), panel: json(resolve(ROOT, cfg.app.out, 'panel.json')) } : null
  const log = runlog ?? latestRunLog(cfg.key)
  const steps = log?.steps ?? timings.map((t) => ({ step: t.step, status: 'ran', seconds: t.seconds, why: '', ok: t.ok }))
  const verdict = it ? `${it.discovery?.verdict ?? 'not recorded'} on discovery (${it.discovery?.seeds ?? 'not recorded'} seeds), ${it.confirmation?.verdict ?? 'not recorded'} on confirmation; good: ${it.good?.good ?? 'not recorded'}` : cfg.dry ? 'dry run: no verdict' : '(no run file yet)'
  const gateLine = steps.filter((s) => s.gate).map((s) => `${s.step}: ${s.gate}`).join('; ') || 'not recorded in the run log'
  const stepLine = steps.map((s) => `${s.step} ${s.status}${s.seconds != null ? ` ${s.seconds} s` : ''}`).join(', ')
  const title = `${cfg.label}`
  const slug = cfg.label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)
  const files = []
  const w = (name, text) => { writeFileSync(resolve(out, name), text); files.push(name) }

  w('registry-entry.ts.txt', `  {\n    id: '${cfg.id}',\n    label: '${cfg.label}',\n    ran: '${today} · ${it?.discovery?.seeds ?? 'N'} + ${it?.confirmation?.seeds?.length ?? 'N'} fresh seeds · rule ${cfg.rule} under A-resp',\n    model: '${(cfg.change ?? '').replace(/'/g, '’')} ${TODO('verdict in one sentence')}',\n    detail: '${TODO('the longer description: hypothesis, power check, discovery, confirmation, sensitivity')}',\n    modules: MODULE_IDS.filter((m) => !ONLY_3.includes(m) && m !== 'poolDiagnosis' && !LEARNING_TAB.includes(m) && !NEW_IN_6.includes(m)).concat('safety'),\n    metrics: ALL_METRICS,\n    values: VALUES_3,\n    load: () => import('./seriesB-iteration${cfg.key}.json?raw').then((m) => JSON.parse(m.default) as SimData),\n    changes: { against: '${cfg.baseline ? `series-b-iteration-${cfg.baseline}` : ''}', changed: [/* one line per changed coach module: ${(cfg.changed ?? []).join(', ')} */], added: [], same: [] },\n  },\n`)
  const jRow = `| ${J} | ${today} | Code | ${TODO('the request, translated, with "the product owner"')} ${title}: ${verdict}.${r ? ` Why: ${r.why.sentence}` : ''} Steps: ${stepLine}. Gates: ${gateLine}. Request file: [requests/${J}-${slug}.md](requests/${J}-${slug}.md). | ${U} | ${TODO('Done or Open')} |\n`
  w('journal-row.md', jRow)
  const uRow = `| ${U} | \`${TODO('commit')}\` | ${today} | ${title} (${J}). **Ask:** ${TODO('ask')}. **Interpretation:** config \`lib/configs/${cfg.key}.mjs\`: ${cfg.change ?? ''} **Result:** ${verdict}. **Revert:** \`git revert --no-commit ${TODO('commit')}\` then \`git checkout HEAD -- docs/\`. | [patch](update-log/patches/${U}-${TODO('sha')}.patch) |\n`
  w('update-row.md', uRow)
  w('index-row.md', `| ${J} | ${today} | [${title}](${J}-${slug}.md) | The product owner | ${U} |\n`)
  w('changelog-entry.md', `### ${today} — ${title} (${U}, ${J})\n\n- ${U} (${J}): ${TODO('what changed')}; \`web_app\` and \`admin_cms\`; not \`web_prod\`. Steps: ${stepLine}. Gates: ${gateLine}.\n`)
  w('handoff.md', `## §17.1 row\n\n${jRow}\n## §17.2 row\n\n${uRow.replace('(update-log/', '(update-log/')}\n## §4 "State as of" line\n\n**State as of ${J} / ${U}** (${today}).\n\n## §4 Latest paragraph\n\n**Latest (${J} / ${U}): ${title}.** ${verdict}. ${TODO('what it means and what is open')}\n\n## "Numbering as of" line\n\n**Numbering as of ${today}:** last U = **${U}**, last J = **${J}**.\n`)
  w('ai-knowledge.md', `**Covers up to ${J}** · updated ${today}\n\n- **${J} / ${U}:** ${title}: ${verdict}. ${TODO('the one thing the next agent must know')}\n`)
  const appBlock = app?.metrics ? `\n### App layer\n\n- Gate: ${app.gate?.findings ?? 'not recorded'} finding(s) across seeds (A1–A7, U1–U20); per seed in \`${cfg.app.out}/gate.json\`.\n- Metrics (mean of seeds): ${Object.entries(app.metrics.mean ?? {}).filter(([, v]) => typeof v === 'number').map(([k, v]) => `${k} ${v}`).join(', ')}.\n${app.panel ? `- Panel: see \`${cfg.app.out}/panel.json\`.\n` : ''}` : ''
  w('request.md', `# ${J} · ${title}\n\n| | |\n| --- | --- |\n| **Date** | ${today} |\n| **Requested by** | the product owner |\n| **Kind** | Code |\n| **Journal** | ${J} in \`docs/WORK-JOURNAL.md\` |\n| **Update** | ${U} (\`${TODO('sha')}\`) in \`docs/UPDATE-LOG.md\` |\n\n## Original request\n\n${TODO('verbatim, translated')}\n\n## Interpretation and assumptions\n\nConfig \`docs/simulation/board/series-b/lib/configs/${cfg.key}.mjs\`: ${cfg.change ?? ''}\n\n## What was done\n\n- Pre-registration \`prereg/${cfg.prereg ?? '—'}\`, pushed before the run.\n- \`node docs/simulation/board/series-b/run.mjs ${cfg.key}\` (${stepLine}).${log ? ` Run log: \`${log.file ?? 'runlogs/'}\`.` : ''}\n\n## Files and pages touched\n\n${TODO('paths')}\n\n## Staging location\n\n${TODO('where on staging')}\n\n## Goal, baseline and "done when"\n\n${TODO('goal')}\n\n## Results and numbers\n\n- Verdict: ${verdict} (simulated)\n${r ? `- Why: ${r.why.sentence}\n- Coverage: personas ${r.coverage.personas.n}/${r.coverage.personas.of}; StateFlips ${r.coverage.needs.stateflips}/${r.coverage.needs.stateflipsOf}; practices led ${r.coverage.akps.leadingWellness} of ${r.coverage.akps.ofWellness}; coach behaviours on ${r.coverage.coach.on}/${r.coverage.coach.of}\n` : ''}- Gates: ${gateLine}${appBlock}\n\n## Verification\n\n- The gate on every seed, audit, page probe: see the run log.\n- ${TODO('30 turns read (natural-conversation §6), highlights.md read first')}\n- ${TODO('10 app sessions read, one per persona (natural-app-use §7)')}\n- ${TODO('npm run check, build')}\n\n## Commits\n\n${TODO('shas')}\n\n## Open questions and follow-ups\n\n${TODO('open items')}\n\n## Related documents\n\n- \`docs/simulation/board/LIBRARY.md\`\n`)
  const stepRows = steps.map((s) => `| ${s.step} | ${s.status} | ${s.seconds ?? ''} | ${s.gate ?? ''} | ${(s.why ?? '').replace(/\|/g, '/')} |`).join('\n')
  w('summary.md', `# ${title} · summary (draft)\n\n${log ? `Run log \`${log.file ?? ''}\` · ${log.ok ? 'every step passed' : `stopped: ${(log.failed ?? []).join(', ')}`} · wall ${log.wallSeconds?.toFixed?.(1) ?? 'not recorded'} s · peak ${log.peakRssMb ?? 'not recorded'} MB` : 'No run log.'}\n\n| Step | Ran / reused | Seconds | Gate | Why |\n| --- | --- | --- | --- | --- |\n${stepRows}\n\nVerdict: ${verdict}.${r ? `\n\nWhy: ${r.why.sentence}` : ''}${appBlock}\n`)
  const exp = read(resolve(SIM, 'seriesB-report.json'))
  w('export.md', `# The board export this run reads\n\n- \`src/admin/data/simulation/seriesB-report.json\`: ${exp ? `sha256 ${sha(exp).slice(0, 16)}, ${R?.runs?.length ?? 0} runs, ${r ? `this run (${cfg.key}) present` : `this run (${cfg.key}) not in it${cfg.dry ? ' (a dry run never is)' : ''}`}` : 'missing'}\n- Formula manifest: ${man ? `\`series-b/manifests/${cfg.key}.json\` (run sha256 ${man.provenance.runSha256.slice(0, 16)})` : 'none for this run'}\n- Written by the pipeline's \`report\` and \`manifest\` steps; this file only points at them.\n`)
  const all = configs ?? {}
  const diff = configDiff(cfg, cfg.baseline ? all[cfg.baseline] : null)
  const pre = { id: J, iteration: cfg.label, written: TODO('when, before any run of this attempt; committed and pushed alone'), request: TODO('the request, translated'), baseline: diff.baseline, rule: cfg.rule, reality: cfg.reality, seeds: cfg.seeds ?? null, changes: diff.rows, hypothesis: TODO('hypothesis'), treatment: { change: cfg.change ?? null, changed: cfg.changed ?? [] }, expected: TODO('expected text-derived and outcome deltas, and what may move and why'), outcomeClaim: TODO('Phase A byte-identical or Phase B'), power: TODO('the power check plan (exact null)') }
  w('prereg-draft.json', `${JSON.stringify(pre, null, 1)}\n`)
  w('prereg-draft.md', `# ${J} · ${title}: pre-registration (draft)\n\nBaseline config: \`${diff.baseline ?? 'none'}\`. Written from the config's diff against its baseline; every judgement is TODO.\n\n## What the config changes\n\n${diff.rows.length ? diff.rows.map((d) => `- **${d.field}**: ${'added' in d ? `added ${JSON.stringify(d.added)}, removed ${JSON.stringify(d.removed)}` : `${JSON.stringify(d.baseline)} → ${JSON.stringify(d.now)}`}`).join('\n') : '- nothing against the baseline config'}\n\n## Hypothesis\n\n${TODO('hypothesis')}\n\n## Rule and seeds\n\nRule ${cfg.rule}; reality ${JSON.stringify(cfg.reality)}; seeds ${JSON.stringify(cfg.seeds ?? null)}.\n\n## Expected\n\n${TODO('expected deltas and outcome claim')}\n`)
  return files
}

/** The async part (the PDF builder is an ES module): call after draftRecords. */
export async function draftPdfAsync(out, { render = false } = {}) {
  const R = json(resolve(SIM, 'seriesB-report.json'))
  if (!R) return []
  const { buildHtml } = await import(resolve(ROOT, 'docs/reports/simulation-iterations/build.mjs'))
  writeFileSync(resolve(out, 'report.html'), buildHtml(R))
  if (!render) return ['report.html']
  const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
  const p = await b.newPage({ viewport: { width: 1123, height: 794 } })
  await p.goto(`file://${resolve(out, 'report.html')}`)
  await p.evaluate(() => document.fonts.ready)
  await p.pdf({ path: resolve(out, 'report.pdf'), width: '297mm', height: '210mm', printBackground: true })
  await b.close()
  return ['report.html', 'report.pdf']
}

const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  const { configOf, CONFIGS } = await import('./configs/index.mjs')
  const i = process.argv.indexOf('--runlog')
  const cfg = configOf(process.argv[2])
  const out = resolve(SERIES, 'lib/drafts', cfg.key)
  const runlog = i > 0 ? { file: process.argv[i + 1], ...JSON.parse(readFileSync(resolve(ROOT, process.argv[i + 1]), 'utf8')) } : null
  const files = draftRecords(cfg, { out, runlog, configs: CONFIGS })
  files.push(...(await draftPdfAsync(out, { render: process.argv.includes('--pdf') })))
  const { writeHighlights } = await import('./highlights.mjs')
  writeHighlights(cfg); files.push('highlights.md', 'highlights.json')
  console.log(`drafts in lib/drafts/${cfg.key}/: ${files.join(', ')}`)
}
