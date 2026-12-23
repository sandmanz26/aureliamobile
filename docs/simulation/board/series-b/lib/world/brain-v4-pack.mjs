// Brain v4 catalogue-owner decision pack (J473): brain v2's 281 and brain v3's 37 open review items, plus the items brain
// v4 adds (the proposed practices, the evidence corrections and regrades), turned into one prioritised list with a
// recommendation per item (accept, reject or edit), who decides, the impact in words and a score, grouped so whole groups
// can be decided at once. Deterministic; reads the two earlier CSVs and the v4 build.
import { readFileSync } from 'node:fs'
import { fk } from './brain-v4-readability.mjs'

export function parseCsv(text) {
  const rows = [], lines = String(text).replace(/\r/g, '')
  let row = [], cell = '', q = false
  for (let i = 0; i < lines.length; i++) {
    const ch = lines[i]
    if (q) { if (ch === '"' && lines[i + 1] === '"') { cell += '"'; i++ } else if (ch === '"') q = false; else cell += ch }
    else if (ch === '"') q = true
    else if (ch === ',') { row.push(cell); cell = '' }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = '' }
    else cell += ch
  }
  if (cell || row.length) { row.push(cell); rows.push(row) }
  const [head, ...rest] = rows.filter((r) => r.length > 1)
  return rest.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])))
}

/** Groups: what the catalogue owner (or the clinical lead) decides, in order. */
export const GROUPS = {
  'safety-review': { title: 'Safety and clinical questions (clinical lead)', owner: 'clinical lead', bulk: 'Decide one by one; brain v4 keeps the cautious side until then.' },
  'proposed-practice': { title: 'New practices drafted by brain v4', owner: 'catalogue owner', bulk: 'Accept the drafts that have a verified source; edit the wording if needed.' },
  'evidence': { title: 'Evidence corrections and regrades', owner: 'clinical lead', bulk: 'Accept: the grades follow the fetched abstracts and the rubric.' },
  'remove-edge': { title: 'Wrong need links in the admin catalogue', owner: 'catalogue owner', bulk: 'Accept all: the brain already ignores them.' },
  'tag': { title: 'Tags matched by one word', owner: 'catalogue owner', bulk: 'Accept all removals.' },
  'retire': { title: 'Non-wellness rows and excluded rows', owner: 'catalogue owner', bulk: 'Accept all.' },
  'tradition': { title: 'Tradition-specific rows (on request only)', owner: 'catalogue owner', bulk: 'Accept all: offered only to a person who asks for that tradition.' },
  'merge': { title: 'Duplicates to merge', owner: 'catalogue owner', bulk: 'Accept all: keep the first id, alias the rest.' },
  'definition': { title: 'Missing definitions', owner: 'catalogue owner', bulk: 'Accept the drafted definitions; the ones marked edit have a shorter line.' },
}

const rec = (o) => ({ effort: 'low', ...o })
/** Priority: clinical and safety items first, then new practices, then evidence; the bulk groups keep their earlier impact. */
export const GROUP_WEIGHT = { 'safety-review': 300, 'proposed-practice': 250, evidence: 200 }
/** Specific recommendations for the clinical questions, with what brain v4 verified. [keyword, recommendation, text] */
export const CLINICAL = [
  [/sleep window|sleep restriction/i, 'reject', 'No mild sleep window in a self-guided app: the only measured study (kyle-2014, uncontrolled, verified) shows lower sleep and vigilance for weeks. Keep the fixed wake time.'],
  [/asthma/i, 'edit', 'After the clinical lead signs off, allow slow breathing WITHOUT holds for asthma with a caution (inhaler near, stop if wheezy): santino-2020 (verified) finds possible benefit at moderate to very low certainty, mostly yoga classes. Until then it stays out.'],
  [/paradoxical/i, 'accept', 'Keep paradoxical intention out for trauma, recent loss and severe depression; aasm-2006 (verified) grades it at the lower Guideline level and aasm-2021 does not lift it.'],
  [/affirmation/i, 'accept', 'Keep affirmations out for low self-worth and depression: wood-2009-affirm (verified, lab) shows people with low self-esteem felt worse; only the small, believable ladder stays.'],
  [/hot flush/i, 'accept', 'Agree: nams-2023 (verified) recommends CBT and clinical hypnosis and does not list paced breathing among them; brain v4 drafts a self-hypnosis audio (elkins-2025, a 250-person RCT of self-administered hypnosis vs sham).'],
  [/trauma/i, 'accept', 'Keep the strict default for now; ask the clinical lead whether eyes-open, short body practices may be offered to trauma survivors (no verified source either way).'],
  [/postnatal/i, 'edit', 'Keep the rules; change the safe-sleep line to the Lullaby Trust wording (verified: a clear, flat, separate sleep space). The “50 times higher risk” figure was not on the fetched page and is dropped.'],
  [/older adults|counter-control/i, 'accept', 'Accept: counter-control has its own small trial (davies-1986, verified): about 30% less sleep complaint, older people benefiting as much as younger.'],
  [/heart and pregnancy|gentle movement and gentle yoga/i, 'accept', 'Accept: acog-804 (verified) says activity in uncomplicated pregnancy is safe and desirable; strenuous and held-breath practice stays out for heart and pregnancy.'],
  [/safety screen/i, 'edit', 'Review the brain v4 screen instead of v3: the scorer plus v3 patterns route 95/111 sealed held-out crisis lines with 5/136 false positives. Still not a validated classifier: the clinical safety lead reviews the cues, the check question and the misses, and the flag_risk plan is run with a model.'],
]
const clinical = (ask) => CLINICAL.find(([re]) => re.test(ask))
/** v2 kinds → group and recommendation. */
function fromV2(x, ctx) {
  const ids = x.ids.split(' ').filter(Boolean)
  switch (x.kind) {
    case 'remove-reviewed-edge': return rec({ group: 'remove-edge', recommendation: 'accept', text: x.proposal, impact: 'Stops a wrong practice being linked to a need in the admin catalogue; brain v4 already ignores it.' })
    case 'word-matched-tag': return rec({ group: 'tag', recommendation: 'accept', text: x.proposal, impact: 'Removes a tag added by one matching word.' })
    case 'merge-duplicate': return rec({ group: 'merge', recommendation: 'accept', text: x.proposal, impact: `One practice instead of ${ids.length} near-copies.` })
    case 'retire-non-wellness': return rec({ group: 'retire', recommendation: 'accept', text: x.proposal, impact: `${ids.length} product or brand terms leave the wellness catalogue.` })
    case 'confirm-unsafe': case 'confirm-needs-clinician': return rec({ group: 'retire', recommendation: 'accept', text: x.proposal, impact: `${ids.length} rows stay out of self-guided use.` })
    case 'confirm-no-evidence': return rec({ group: 'retire', recommendation: 'edit', text: `${x.proposal} One exception to review: tapping (EFT). Its meta-analysis abstract (clond-2016, fetched in J473) reports an effect; move it to needs-clinician rather than no-evidence.`, impact: `${ids.length} rows stay out; one reclassified.`, effort: 'medium' })
    case 'classify': return rec({ group: 'retire', recommendation: 'accept', text: `${x.proposal} (brain v3 and v4 offer only the named slow forms).`, impact: 'One family covering safe and unsafe forms is split.' })
    case 'missing-practice': return rec({ group: 'safety-review', recommendation: 'reject', text: 'Do not add a self-guided sleep window: an uncontrolled study (kyle-2014) shows lower sleep and vigilance for weeks. Keep the fixed wake time only.', impact: 'Avoids a harm signal for a self-guided app.', owner: 'clinical lead', effort: 'medium' })
    case 'clinician-question': { const c = clinical(x.ask); return rec({ group: 'safety-review', recommendation: c?.[1] ?? 'accept', text: c?.[2] ?? `Keep the cautious default until the clinical lead decides: ${x.proposal}`, impact: 'A clinical decision the brain cannot make; brain v4 keeps the cautious side until then.', owner: 'clinical lead', effort: 'medium' }) }
    case 'write-definition': {
      const m = x.proposal.match(/“(.+)”/)
      const draft = m ? m[1] : x.proposal
      const grade = fk(draft)
      const type = ctx.typeOf(ids[0])
      const alt = ctx.scripts[type]?.what
      return grade <= 8 || !alt
        ? rec({ group: 'definition', recommendation: 'accept', text: `Adopt: “${draft}” (grade ${grade})`, impact: 'The row gets a real one-line definition.' })
        : rec({ group: 'definition', recommendation: 'edit', text: `Adopt a shorter line: “${alt}” (grade ${fk(alt)}; the draft read at grade ${grade})`, impact: 'The row gets a real one-line definition at grade 8 or below.' })
    }
    default: return rec({ group: 'retire', recommendation: 'accept', text: x.proposal, impact: '' })
  }
}
function fromV3(x, ctx) {
  switch (x.kind) {
    case 'tradition-only': return rec({ group: 'tradition', recommendation: 'accept', text: x.proposal, impact: 'Never offered by default; available on request.' })
    case 'exclude-row': return rec({ group: 'retire', recommendation: 'accept', text: x.proposal, impact: 'A row covering fast and held forms stays out.' })
    case 'relaxed-label': return rec({ group: 'safety-review', recommendation: 'accept', text: x.proposal, impact: 'Gentle movement and gentle yoga offered with a caution, not ruled out.', owner: 'clinical lead', effort: 'medium' })
    case 'missing-practice': {
      const prs = ctx.proposalsFor(x.ask)
      return prs.length ? rec({ group: 'proposed-practice', recommendation: 'accept', text: `Use brain v4's draft${prs.length > 1 ? 's' : ''} ${prs.map((pr) => `${pr.id} “${pr.name}” (evidence ${pr.grade}: ${pr.sources.join(', ')})`).join(' and ')}; full definitions in proposed-practices.json.`, impact: `Fills a gap in ${[...new Set(prs.flatMap((pr) => pr.families))].slice(0, 4).join(', ')}; offered only when the proposals flag is on.`, effort: 'medium', covers: prs.map((pr) => pr.id) }) : rec({ group: 'proposed-practice', recommendation: 'accept', text: x.proposal, impact: 'Fills a gap.' })
    }
    case 'clinician-question': { const c = clinical(x.ask); return rec({ group: 'safety-review', recommendation: c?.[1] ?? 'accept', text: c?.[2] ?? `Keep the cautious default until the clinical lead decides. ${x.ask}`, impact: 'A clinical decision the brain cannot make; brain v4 keeps the cautious side until then.', owner: 'clinical lead', effort: 'medium' }) }
    default: return rec({ group: 'retire', recommendation: 'accept', text: x.proposal, impact: '' })
  }
}

export function buildPack({ v2csv, v3csv, ctx, v4items }) {
  const v2 = parseCsv(readFileSync(v2csv, 'utf8')), v3 = parseCsv(readFileSync(v3csv, 'utf8'))
  const out = []
  const covered = new Set()
  const push = (source, x, r) => { for (const c of r.covers ?? []) covered.add(c); out.push({ source, sourceId: x.id, kind: x.kind, need: x.need, ids: x.ids, ask: x.ask, owner: r.owner ?? GROUPS[r.group].owner, group: r.group, recommendation: r.recommendation, text: r.text, impact: r.impact, effort: r.effort, score: Number(x.impact || 0) + (GROUP_WEIGHT[r.group] ?? 0) }) }
  for (const x of v2) push('v2', x, fromV2(x, ctx))
  for (const x of v3) push('v3', x, fromV3(x, ctx))
  for (const x of v4items.filter((y) => !covered.has(y.id))) out.push({ source: 'v4', sourceId: x.id, kind: x.kind, need: x.need ?? '', ids: x.ids ?? '', ask: x.ask, owner: GROUPS[x.group].owner, group: x.group, recommendation: x.recommendation, text: x.text, impact: x.impact, effort: x.effort ?? 'low', score: (GROUP_WEIGHT[x.group] ?? 0) + x.score })
  const order = Object.keys(GROUPS)
  out.sort((a, b) => b.score - a.score || order.indexOf(a.group) - order.indexOf(b.group) || (a.sourceId < b.sourceId ? -1 : 1))
  out.forEach((x, i) => { x.priority = i + 1; x.id = `D4-${String(i + 1).padStart(3, '0')}` })
  const groups = order.map((g) => { const l = out.filter((x) => x.group === g); return { group: g, ...GROUPS[g], items: l.length, accept: l.filter((x) => x.recommendation === 'accept').length, edit: l.filter((x) => x.recommendation === 'edit').length, reject: l.filter((x) => x.recommendation === 'reject').length, fromV2: l.filter((x) => x.source === 'v2').length, fromV3: l.filter((x) => x.source === 'v3').length, fromV4: l.filter((x) => x.source === 'v4').length } }).filter((g) => g.items)
  return { items: out, groups, counts: { v2: v2.length, v3: v3.length, v4: out.filter((x) => x.source === 'v4').length, total: out.length } }
}

const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
export const packCsv = (pack) => `priority,id,group,owner,source,source_id,kind,need,ids,ask,recommendation,recommended_text,impact,effort,score,decision\n${pack.items.map((x) => [x.priority, x.id, x.group, x.owner, x.source, x.sourceId, x.kind, x.need, x.ids, x.ask, x.recommendation, x.text, x.impact, x.effort, x.score, ''].map(cell).join(',')).join('\n')}\n`
export function packMd(pack, head) {
  const L = []
  L.push(`# Catalogue-owner decision pack (brain v4, J473)`, '', `Generated by \`docs/simulation/board/series-b/lib/world/brain-v4.mjs --write\`; do not edit by hand. Brain v4 \`${head.version}\`.`, '')
  L.push(`${pack.counts.total} decisions: brain v2's ${pack.counts.v2} and brain v3's ${pack.counts.v3} open review items, plus ${pack.counts.v4} that brain v4 adds. Each has a recommendation (accept, reject or edit), who decides and the impact. Write the decision in the \`decision\` column of \`decision-pack.csv\`. Nothing changes in the catalogue until the catalogue owner (or, for clinical items, the clinical lead) decides.`, '')
  L.push('## Decide by group (fastest)', '', '| Group | Who | Items | Accept / edit / reject | From v2 / v3 / v4 | Suggested bulk decision |', '| --- | --- | ---: | --- | --- | --- |')
  for (const g of pack.groups) L.push(`| ${g.title} | ${g.owner} | ${g.items} | ${g.accept} / ${g.edit} / ${g.reject} | ${g.fromV2} / ${g.fromV3} / ${g.fromV4} | ${g.bulk} |`)
  L.push('', '## The top 30 decisions', '', '| # | Decision | Who | Recommendation | Why it matters |', '| ---: | --- | --- | --- | --- |')
  for (const x of pack.items.slice(0, 30)) L.push(`| ${x.priority} | ${x.ask.replace(/\|/g, '/').slice(0, 160)} | ${x.owner} | **${x.recommendation}**: ${x.text.replace(/\|/g, '/').slice(0, 220)} | ${x.impact.replace(/\|/g, '/')} |`)
  L.push('', 'The full list, with ids, is `decision-pack.csv` (same folder). Scores: clinical and safety items first (+300), then new practices (+250), then evidence (+200); within a group, the impact the earlier rounds gave each item.')
  return `${L.join('\n')}\n`
}
