// The knowledge graph's data-quality audit (J454, the product owner: "cross-check what else we can improve in the graph
// data so it is better; our data is in the thousands and there is a lot of it"). It reads the WHOLE admin catalogue
// (all 4,058 AKPs with every field, not only the 1,680 practices a run can lead with) and the generated graph, runs
// linear-time checks, and writes:
//   graph/quality.json       the counts per check, the trend against the previous audit, the review queue's size (board)
//   graph/review-queue.json  every item that needs a human decision, ranked by impact on the simulation (+ .csv)
//   graph/curation.json      the overlay: safe, reversible cleanups applied on the GRAPH layer only (never the admin)
//   graph/QUALITY.md         the report (counts and examples per check)
// Nothing here is read by a run: graph.json is unchanged, so runs 1st–8th and their manifests cannot move.
//   node docs/simulation/board/series-b/lib/world/graph-quality.mjs --write | --check
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const DIR = resolve(HERE, '../../graph')
export const FILES = { quality: resolve(DIR, 'quality.json'), queue: resolve(DIR, 'review-queue.json'), csv: resolve(DIR, 'review-queue.csv'), curation: resolve(DIR, 'curation.json'), report: resolve(DIR, 'QUALITY.md') }
export const SCHEMA = 'aurelia.simulation.graph-quality/1'
const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16)

/* Words, the admin's own matcher (src/admin/data/stateFlips.ts tokens), so "tagged by words" is judged by the same rule. */
const STOP = new Set('and or the a an of to in on for with from at by is are be it its as into your you my me i not no lack loss feel feeling feelings state states emotional mental physical physiological spiritual relational life time'.split(' '))
const stem = (w) => w.replace(/(fulness|iness|ness|ities|ity|ing|ion|ions|ed|ly|al|s)$/, '').slice(0, 7)
export const tokens = (...t) => { const o = new Set(); for (const s of t) for (const w of String(s ?? '').toLowerCase().split(/[^a-z]+/)) if (w.length > 2 && !STOP.has(w)) o.add(stem(w)); return o }
/** Words that mean one thing in a feeling and another in a craft (lighting, sound, framing): a tag resting only on one is suspect. */
export const POLYSEMOUS = new Set(['low', 'high', 'light', 'deep', 'warm', 'cold', 'heavy', 'open', 'close', 'still', 'slow', 'fast', 'flat', 'sharp', 'clear', 'soft', 'hard', 'dark', 'bright', 'rise', 'fall', 'drop', 'break', 'space', 'ground', 'flow', 'tone', 'tens', 'pressur', 'balanc', 'frame', 'shift', 'release', 'weight', 'tight', 'loose', 'empty', 'full', 'quiet', 'loud', 'down', 'blue', 'grey', 'edge', 'drift', 'stuck', 'center', 'centre', 'contrast', 'motion', 'texture', 'tempo', 'pitch', 'key', 'minor', 'major'].map(stem))
const CRAFT_FAMILIES = new Set(['image', 'video', 'music', 'voice'])
const norm = (s) => String(s ?? '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\b(\w+?)s\b/g, '$1')
const ID_RE = /^[A-Z]{2}-[A-Z0-9]+(?:-[A-Z0-9]+)*$/
const NEED_OF_FLIP = { 'SF-PHY-01': 'sleep', 'SF-EMO-11': 'stress', 'SF-EMO-02': 'anxiety', 'SF-EMO-01': 'low-mood', 'SF-MEN-04': 'fog' }
const MODS = ['script', 'voice', 'music', 'image']

/** Where a row came from, in classes (never the workbook's file name, which can carry a person's name). */
export function provenanceOf(source = '') {
  const s = source.toLowerCase()
  if (s.startsWith('drafted by us')) return 'ours-drafted'
  if (s.includes('workbook')) return 'business-owner-workbook'
  if (s.includes('pathatlas')) return 'external-taxonomy'
  if (s.startsWith('from ui')) return 'ours-ui'
  if (s.includes('.ts')) return 'ours-code'
  return 'other'
}

/** The audit. `akps` = the admin's akps() (every field); `graph` = graph.json parsed. Linear in rows + edges. */
export function audit(akps, graph) {
  const byId = new Map(), dupIds = []
  for (const a of akps) { if (byId.has(a.id)) dupIds.push(a.id); else byId.set(a.id, a) }
  const W = akps.filter((a) => a.fn === 'wellness' && a.kind === 'strategy')
  const flips = new Map(akps.filter((a) => a.layer === 'StateFlip' && a.flips?.[0]).map((a) => [a.flips[0], a]))
  const leads = new Set(graph.edges.filter((e) => e[1] === 'leads-with').map((e) => e[2]))
  const plain = graph.index.plain
  const queue = [], ops = []
  const impact = (a, flip) => (flip && NEED_OF_FLIP[flip] ? 100 : 0) + (leads.has(a.id) ? 60 : 0) + (plain[a.id] ? 20 : 0) + (a.fn === 'wellness' && a.kind === 'strategy' ? 10 : 0) + Math.min(9, (a.flips?.length ?? 0) + (a.links?.length ?? 0))
  const ex = (rows, n = 5) => rows.slice(0, n)
  const C = {}

  // 1 · Duplicates and near-duplicates (same family; normalised name; token set; same definition).
  // A superseded draft and its successor share a name by design: they are not duplicates (counted in §6).
  const live = akps.filter((a) => a.status !== 'superseded draft')
  const groups = (key, rows = live) => { const m = new Map(); for (const a of rows) { const k = key(a); if (!k) continue; (m.get(k) ?? m.set(k, []).get(k)).push(a) } return [...m.values()].filter((g) => g.length > 1) }
  const byName = groups((a) => `${a.family}|${norm(a.name)}`)
  const exact = [], sameNameDiff = []
  for (const g of byName) {
    const sameDef = new Set(g.map((a) => `${norm(a.description)}|${[...(a.flips ?? [])].sort()}`)).size === 1
    ;(sameDef ? exact : sameNameDiff).push(g)
  }
  for (const g of exact) {
    const [keep, ...rest] = [...g].sort((x, y) => (x.id < y.id ? -1 : 1))
    for (const r of rest) ops.push({ op: 'alias', id: r.id, to: keep.id, rule: 'D1 same family, same normalised name, same definition and StateFlips', why: `“${r.name}” = “${keep.name}”` })
  }
  for (const g of sameNameDiff) queue.push({ kind: 'duplicate-name', ids: g.map((a) => a.id), names: [...new Set(g.map((a) => a.name))], impact: Math.max(...g.map((a) => impact(a))), ask: 'Same name, different definition or StateFlips: one practice or two?' })
  const tokKey = (a) => [...tokens(a.name)].sort().join(' ')
  const byTok = groups((a) => (tokens(a.name).size ? `${a.family}|${tokKey(a)}` : ''))
  const nameKeys = new Set(byName.flatMap((g) => g.map((a) => a.id)))
  const nearTok = byTok.filter((g) => g.some((a) => !nameKeys.has(a.id)) && new Set(g.map((a) => norm(a.name))).size > 1)
  for (const g of nearTok) queue.push({ kind: 'near-duplicate', ids: g.map((a) => a.id), names: g.map((a) => a.name), impact: Math.max(...g.map((a) => impact(a))), ask: 'Same words in another form: merge or keep apart?' })
  const byDef = groups((a) => (norm(a.description).length >= 40 ? `${a.family}|${norm(a.description)}` : ''))
  C.duplicates = { exactAliased: exact.reduce((s, g) => s + g.length - 1, 0), sameNameDifferentDefinition: sameNameDiff.length, nearDuplicateGroups: nearTok.length, sameDefinitionGroups: byDef.length, rowsInSameDefinition: byDef.reduce((s, g) => s + g.length, 0), duplicateIds: dupIds.length,
    examples: { sameName: ex(sameNameDiff.map((g) => g.map((a) => `${a.id} ${a.name}`).join(' | '))), near: ex(nearTok.map((g) => g.map((a) => `${a.id} ${a.name}`).join(' | '))), sameDefinition: ex(byDef.map((g) => `${g.length}× “${g[0].description.slice(0, 70)}” (${g.slice(0, 3).map((a) => a.id).join(', ')}…)`)) } }

  // 2 · Casing, spelling, whitespace.
  const casing = byName.filter((g) => new Set(g.map((a) => a.name)).size > 1 && new Set(g.map((a) => a.name.toLowerCase())).size === 1)
  const ws = akps.filter((a) => a.name !== a.name.trim() || /\s{2,}/.test(a.name))
  for (const a of ws) ops.push({ op: 'rename', id: a.id, from: a.name, to: a.name.trim().replace(/\s{2,}/g, ' '), rule: 'R1 whitespace only', why: 'trailing or double spaces' })
  const lowerStart = W.filter((a) => /^[a-z]/.test(a.name))
  const allCaps = akps.filter((a) => a.name.length > 4 && a.name === a.name.toUpperCase() && /[A-Z]{4}/.test(a.name))
  C.casing = { caseOnlyVariants: casing.length, whitespace: ws.length, practiceLowercaseStart: lowerStart.length, allCaps: allCaps.length, examples: ex([...casing.map((g) => g.map((a) => `${a.id} “${a.name}”`).join(' vs ')), ...lowerStart.map((a) => `${a.id} “${a.name}”`)]) }

  // 3 · Missing or empty fields (definition = description; function = causalRole; media, used for) and templated text.
  const empty = (v) => v == null || String(v).trim() === '' || String(v).trim() === '—'
  const templated = (a) => /^[^:]{2,80} \([^)]*\): [^.]{1,60}\.$/.test(a.description ?? '') && norm(a.description).endsWith(norm(a.name))
  const miss = { description: akps.filter((a) => empty(a.description)), descriptionShort: akps.filter((a) => !empty(a.description) && a.description.trim().length < 25), descriptionTemplated: W.filter(templated), causalRole: akps.filter((a) => empty(a.causalRole)),
    mediaOnPractice: W.filter((a) => empty(a.media)), usedForOnPractice: W.filter((a) => empty(a.usedFor)), modalityOnPractice: W.filter((a) => empty(a.modality)), layer: akps.filter((a) => empty(a.layer)), kind: akps.filter((a) => empty(a.kind)) }
  C.missing = Object.fromEntries(Object.entries(miss).map(([k, v]) => [k, v.length]))
  C.missing.examples = Object.fromEntries(Object.entries(miss).filter(([, v]) => v.length).map(([k, v]) => [k, ex(v.map((a) => `${a.id} ${a.name}`), 3)]))
  for (const a of [...miss.description, ...miss.descriptionTemplated].filter((x) => leads.has(x.id) || NEED_OF_FLIP[x.flips?.[0]])) queue.push({ kind: 'missing-definition', ids: [a.id], names: [a.name], impact: impact(a, a.flips?.find((f) => NEED_OF_FLIP[f])), ask: 'No real definition (empty or a template that repeats the name): write one line of what it does.' })

  // 4 · Enums: values per field; a value that differs only in case from another is invalid; media must agree with modality.
  const ENUM_FIELDS = ['family', 'fn', 'kind', 'modality', 'media', 'status', 'uFunction', 'uDimension', 'uLayer']
  const enums = {}, caseClash = []
  for (const f of ENUM_FIELDS) {
    const m = {}; for (const a of akps) { const v = a[f] ?? '(none)'; m[v] = (m[v] ?? 0) + 1 }
    enums[f] = m
    const lc = new Map(); for (const v of Object.keys(m)) { const k = v.toLowerCase(); if (lc.has(k)) caseClash.push(`${f}: “${lc.get(k)}” vs “${v}”`); else lc.set(k, v) }
  }
  const mediaVsModality = W.filter((a) => a.media && a.modality && a.modality !== '—' && a.media !== a.modality.toLowerCase())
  const layers = new Set(akps.map((a) => a.layer))
  C.enums = { fields: ENUM_FIELDS.length, caseClashes: caseClash.length, mediaDisagreesWithModality: mediaVsModality.length, distinctLayers: layers.size, examples: ex([...caseClash, ...mediaVsModality.map((a) => `${a.id} modality ${a.modality}, media ${a.media}`)]) }

  // 5 · Ids: convention, uId / legacyId collisions.
  const badIds = akps.filter((a) => !ID_RE.test(a.id))
  const uid = groups((a) => a.uId, akps)
  const legacy = groups((a) => a.legacyId, akps)
  const legacyHitsOther = akps.filter((a) => a.legacyId && a.legacyId !== a.id && byId.has(a.legacyId) && byId.get(a.legacyId) !== a)
  C.ids = { total: akps.length, breakConvention: badIds.length, duplicateIds: dupIds.length, uIdCollisions: uid.length, legacyIdCollisions: legacy.length, legacyIdPointsAtAnotherRow: legacyHitsOther.length, examples: ex([...badIds.map((a) => a.id), ...uid.map((g) => `uId ${g[0].uId}: ${g.map((a) => a.id).join(', ')}`), ...legacy.map((g) => `legacyId “${g[0].legacyId}”: ${g.map((a) => a.id).join(', ')}`), ...legacyHitsOther.map((a) => `${a.id} legacy ${a.legacyId}`)]) }

  // 6 · Links: dangling, self, unknown StateFlip tags, contradictory reciprocal pairs, cycles (iterative Tarjan, linear).
  const dangling = [], selfLinks = [], unknownFlip = [], recip = []
  const linkSet = new Set()
  for (const a of akps) for (const l of a.links ?? []) linkSet.add(`${a.id}|${l.type}|${l.to}`)
  for (const a of akps) {
    for (const l of a.links ?? []) { if (!byId.has(l.to)) dangling.push(`${a.id} -${l.type}→ ${l.to}`); if (l.to === a.id) selfLinks.push(a.id); if (a.id < l.to && linkSet.has(`${l.to}|${l.type}|${a.id}`)) recip.push(`${a.id} ⇄ ${l.to} (${l.type})`) }
    for (const f of a.flips ?? []) if (!flips.has(f)) unknownFlip.push(`${a.id} → ${f}`)
  }
  const adj = new Map(akps.map((a) => [a.id, (a.links ?? []).map((l) => l.to).filter((t) => byId.has(t))]))
  const sccs = tarjan(adj).filter((c) => c.length > 1)
  const superseded = akps.filter((a) => a.status === 'superseded draft')
  const supersededBad = superseded.filter((a) => ![a.supersededBy ?? []].flat().some((t) => byId.has(t)))
  C.links = { links: linkSet.size, dangling: dangling.length, selfLinks: selfLinks.length, unknownStateFlipTags: unknownFlip.length, contradictoryReciprocal: recip.length, cycles: sccs.length, rowsInCycles: sccs.reduce((s, c) => s + c.length, 0), superseded: superseded.length, supersededWithoutTarget: supersededBad.length, examples: ex([...dangling, ...recip, ...sccs.map((c) => `cycle: ${c.slice(0, 4).join(' → ')}${c.length > 4 ? ' …' : ''}`)]) }
  for (const c of sccs) queue.push({ kind: 'cycle', ids: c, names: c.map((id) => byId.get(id).name), impact: Math.max(...c.map((id) => impact(byId.get(id)))), ask: 'These rows link back to each other: which way does the link go?' })

  // 7 · Orphans: practices with no StateFlip and no link either way.
  const inbound = new Set(); for (const a of akps) for (const l of a.links ?? []) inbound.add(l.to)
  const orphans = W.filter((a) => !(a.flips?.length) && !(a.links?.length) && !inbound.has(a.id))
  const untagged = W.filter((a) => !(a.flips?.length))
  const byLayerOrphan = {}; for (const a of orphans) byLayerOrphan[a.layer] = (byLayerOrphan[a.layer] ?? 0) + 1
  C.orphans = { practices: W.length, untaggedPractices: untagged.length, orphanPractices: orphans.length, byLayer: byLayerOrphan, examples: ex(orphans.map((a) => `${a.id} ${a.name}`)) }

  // 8 · StateFlips: practices, modality balance (script / voice / music / image), needs coverage.
  const perFlip = new Map([...flips.keys()].map((f) => [f, { n: 0, mods: Object.fromEntries(MODS.map((m) => [m, 0])) }]))
  for (const a of W) for (const f of a.flips ?? []) { const p = perFlip.get(f); if (!p) continue; p.n++; const m = a.media ?? a.modality?.toLowerCase(); if (m in p.mods) p.mods[m]++ }
  const flipRows = [...perFlip].map(([id, p]) => ({ id, name: flips.get(id).name, need: NEED_OF_FLIP[id] ?? null, practices: p.n, ...p.mods, missing: MODS.filter((m) => !p.mods[m]) }))
  const ns = flipRows.map((r) => r.practices).sort((a, b) => a - b)
  C.stateflips = { total: flipRows.length, none: flipRows.filter((r) => !r.practices).length, underThree: flipRows.filter((r) => r.practices < 3).length, median: ns[ns.length >> 1], max: ns[ns.length - 1], missingAModality: flipRows.filter((r) => r.missing.length).length,
    missingByModality: Object.fromEntries(MODS.map((m) => [m, flipRows.filter((r) => !r[m]).length])), withANeed: flipRows.filter((r) => r.need).length,
    needs: flipRows.filter((r) => r.need).map((r) => ({ need: r.need, flip: r.id, practices: r.practices, script: r.script, voice: r.voice, music: r.music, image: r.image })),
    examples: ex(flipRows.filter((r) => r.practices < 3).map((r) => `${r.id} ${r.name}: ${r.practices}`)) }
  for (const r of flipRows.filter((x) => x.practices < 3 || (x.need && x.missing.length))) queue.push({ kind: 'thin-stateflip', ids: [r.id], names: [r.name], impact: (r.need ? 100 : 0) + (3 - Math.min(3, r.practices)) * 10, ask: `${r.practices} practices${r.missing.length ? `, none for ${r.missing.join(', ')}` : ''}: tag more, or accept?` })

  // 9 · Tagged by words vs meaning (J452's low-mood finding, for every StateFlip): a tag whose only shared word is one
  //     that means something else in a craft (low-key lighting → low mood), or a craft practice sharing a single word.
  const rejected = new Set(JSON.parse(readFileSync(resolve(DIR, 'reviewed-edges.json'), 'utf8')).rejected.flatMap((r) => r.practices.map((p) => `${r.flip}|${p}`)))
  let tags = 0, single = 0
  const suspect = []
  for (const a of W) {
    const at = tokens(a.name, a.description)
    for (const f of a.flips ?? []) {
      const fl = flips.get(f); if (!fl) continue
      tags++
      const shared = [...tokens(fl.name)].filter((t) => at.has(t))
      if (shared.length !== 1) continue
      single++
      const poly = POLYSEMOUS.has(shared[0]), craft = CRAFT_FAMILIES.has(a.family)
      if (poly || craft) suspect.push({ a, f, word: shared[0], poly, craft, already: rejected.has(`${f}|${a.id}`) })
    }
  }
  const strong = suspect.filter((s) => s.poly && s.craft)
  for (const s of suspect.filter((x) => x.already)) ops.push({ op: 'untag', id: s.a.id, flip: s.f, rule: 'T1 rejected in reviewed-edges.json (J452)', why: `word-matched on “${s.word}”` })
  for (const s of suspect.filter((x) => !x.already)) queue.push({ kind: 'wrong-need-tag', ids: [s.a.id, s.f], names: [s.a.name, flips.get(s.f).name], impact: impact(s.a, s.f) + (s.poly && s.craft ? 15 : 0), ask: `Tagged only by the word “${s.word}”: keep the tag or remove it?` })
  const perNeed = {}
  for (const s of suspect) if (NEED_OF_FLIP[s.f]) perNeed[NEED_OF_FLIP[s.f]] = (perNeed[NEED_OF_FLIP[s.f]] ?? 0) + 1
  C.tagging = { tags, singleWordTags: single, suspect: suspect.length, polysemousCraft: strong.length, alreadyRejected: suspect.filter((s) => s.already).length, suspectOnNeedFlips: perNeed,
    examples: ex(strong.filter((s) => NEED_OF_FLIP[s.f]).concat(strong).map((s) => `${s.a.id} “${s.a.name}” → ${s.f} ${flips.get(s.f).name} (word “${s.word}”)`), 6) }

  // 10 · Provenance and review.
  const prov = {}; for (const a of akps) { const p = provenanceOf(a.source); prov[p] = (prov[p] ?? 0) + 1 }
  const provW = {}; for (const a of W) { const p = provenanceOf(a.source); provW[p] = (provW[p] ?? 0) + 1 }
  const graphEdges = graph.edges.length
  C.provenance = { all: prov, practices: provW, reviewedRows: akps.filter((a) => a.status && !/draft/.test(a.status)).length, draftRows: akps.filter((a) => /draft/.test(a.status ?? '')).length, edgesWithReviewer: graph.edges.filter((e) => e[3]?.by).length, graphEdges, rowsWithoutAuthorOrDate: akps.length }

  // The review queue, ranked (impact, then kind, then id), and the overlay.
  const KORDER = ['wrong-need-tag', 'thin-stateflip', 'missing-definition', 'duplicate-name', 'near-duplicate', 'cycle']
  queue.sort((x, y) => y.impact - x.impact || KORDER.indexOf(x.kind) - KORDER.indexOf(y.kind) || (x.ids[0] < y.ids[0] ? -1 : 1))
  queue.forEach((q, i) => { q.rank = i + 1; q.id = `Q-${sha(`${q.kind}|${q.ids.join(',')}`).slice(0, 8)}`; q.decision = null })
  const byKind = {}; for (const q of queue) byKind[q.kind] = (byKind[q.kind] ?? 0) + 1
  ops.sort((x, y) => (`${x.op}|${x.id}|${x.flip ?? ''}` < `${y.op}|${y.id}|${y.flip ?? ''}` ? -1 : 1))
  return { checks: C, queue, byKind, ops, flipRows }
}

/** Strongly connected components, iterative (no recursion limit at 100k rows), O(V + E). */
export function tarjan(adj) {
  let index = 0
  const idx = new Map(), low = new Map(), on = new Set(), stack = [], out = []
  for (const v0 of adj.keys()) {
    if (idx.has(v0)) continue
    const work = [[v0, 0]]
    idx.set(v0, index); low.set(v0, index++); stack.push(v0); on.add(v0)
    while (work.length) {
      const top = work[work.length - 1], [v, i] = top, ns = adj.get(v) ?? []
      if (i < ns.length) {
        top[1]++
        const w = ns[i]
        if (!idx.has(w)) { idx.set(w, index); low.set(w, index++); stack.push(w); on.add(w); work.push([w, 0]) }
        else if (on.has(w)) low.set(v, Math.min(low.get(v), idx.get(w)))
      } else {
        work.pop()
        if (work.length) { const u = work[work.length - 1][0]; low.set(u, Math.min(low.get(u), low.get(v))) }
        if (low.get(v) === idx.get(v)) { const c = []; let w; do { w = stack.pop(); on.delete(w); c.push(w) } while (w !== v); out.push(c) }
      }
    }
  }
  return out
}

/** The graph as the curation overlay leaves it (in memory, never written over graph.json): aliases folded, rejected tags
 * dropped, whitespace renames applied. Reversible by construction: remove an op from curation.json and it is gone. */
export function curatedView(graph, curation) {
  const alias = new Map(curation.ops.filter((o) => o.op === 'alias').map((o) => [o.id, o.to]))
  const untag = new Set(curation.ops.filter((o) => o.op === 'untag').map((o) => `${o.flip}|${o.id}`))
  const rename = new Map(curation.ops.filter((o) => o.op === 'rename').map((o) => [o.id, o.to]))
  const nodes = graph.nodes.filter((n) => !alias.has(n.id)).map((n) => (rename.has(n.id) ? { ...n, name: rename.get(n.id) } : n))
  const seen = new Set(), edges = []
  for (const e of graph.edges) {
    if (e[1] === 'served-by' && untag.has(`${e[0]}|${e[2]}`)) continue
    const f = alias.get(e[0]) ?? e[0], t = alias.get(e[2]) ?? e[2], k = `${f}|${e[1]}|${t}`
    if (seen.has(k)) continue
    seen.add(k); edges.push(e.length > 3 ? [f, e[1], t, e[3]] : [f, e[1], t])
  }
  return { ...graph, nodes, edges, curation: curation.version }
}

/** Counts the board and the trend read (one number per check; lower is better except where noted). */
export function headline(C, queue, ops) {
  return {
    duplicates: C.duplicates.sameNameDifferentDefinition + C.duplicates.nearDuplicateGroups, exactAliased: C.duplicates.exactAliased,
    casing: C.casing.caseOnlyVariants + C.casing.whitespace + C.casing.practiceLowercaseStart,
    missingDefinition: C.missing.description + C.missing.descriptionTemplated, missingMedia: C.missing.mediaOnPractice, missingUsedFor: C.missing.usedForOnPractice,
    enumClashes: C.enums.caseClashes + C.enums.mediaDisagreesWithModality, idIssues: C.ids.breakConvention + C.ids.uIdCollisions + C.ids.legacyIdCollisions + C.ids.duplicateIds,
    danglingLinks: C.links.dangling + C.links.unknownStateFlipTags, cycles: C.links.cycles, contradictory: C.links.contradictoryReciprocal,
    orphanPractices: C.orphans.orphanPractices, thinStateFlips: C.stateflips.underThree, flipsMissingAModality: C.stateflips.missingAModality,
    suspectTags: C.tagging.suspect, unreviewedRows: C.provenance.draftRows, reviewQueue: queue.length, overlayOps: ops.length,
  }
}

export async function build(akps, graph, previous = null) {
  const { checks, queue, byKind, ops, flipRows } = audit(akps, graph)
  const catalogueSha = sha(JSON.stringify(akps))
  const curation = { schema: 'aurelia.simulation.graph-curation/1', ref: 'J454', baseGraph: graph.version, catalogue: catalogueSha,
    note: 'Safe, reversible cleanups on the GRAPH layer only; the admin catalogue is never edited here. Rules: D1 alias an exact duplicate (same family, normalised name, definition and StateFlips) to the lowest id; R1 whitespace-only rename; T1 drop a StateFlip tag already rejected in reviewed-edges.json. Remove an op to undo it. Applied in memory by graph-quality.mjs curatedView(); no run reads it.',
    ops }
  curation.version = sha(JSON.stringify(ops))
  const counts = headline(checks, queue, ops)
  const now = { graph: graph.version, catalogue: catalogueSha, curation: curation.version, counts }
  const history = previous?.history ?? []
  const last = history[history.length - 1]
  const hist = last && last.graph === now.graph && last.catalogue === now.catalogue && last.curation === now.curation ? history : [...history, now].slice(-12)
  const prev = hist.length > 1 ? hist[hist.length - 2] : null
  const trend = prev ? Object.fromEntries(Object.keys(counts).map((k) => [k, counts[k] - (prev.counts[k] ?? 0)])) : null
  const quality = { schema: SCHEMA, ref: 'J454', graph: graph.version, catalogue: { sha: catalogueSha, total: akps.length, wellness: akps.filter((a) => a.fn === 'wellness' && a.kind === 'strategy').length }, curation: curation.version,
    counts, trend, previous: prev ? { graph: prev.graph, catalogue: prev.catalogue } : null, queue: { size: queue.length, byKind, top: queue.slice(0, 5).map((q) => ({ rank: q.rank, kind: q.kind, ids: q.ids, impact: q.impact })) }, history: hist }
  const queueDoc = { schema: 'aurelia.simulation.review-queue/1', ref: 'J454', graph: graph.version, catalogue: catalogueSha, ranking: 'impact = 100 if on a need’s StateFlip + 60 if a plan leads with it + 20 if it has a plain name + 10 if a practice + links (≤ 9); +15 for a polysemous word on a craft practice', size: queue.length, byKind, items: queue }
  return { quality, queueDoc, curation, checks, flipRows }
}

const j = (o) => `${JSON.stringify(o, null, 1)}\n`
export const queueJson = (q) => `${JSON.stringify({ ...q, items: undefined }, null, 1).replace(/\n}$/, ',\n "items": [\n')}${q.items.map((i) => JSON.stringify(i)).join(',\n')}\n ]\n}\n`
export const csv = (q) => `rank,id,kind,impact,ids,names,ask,decision\n${q.items.map((i) => [i.rank, i.id, i.kind, i.impact, i.ids.join(' '), i.names.join(' | '), i.ask, ''].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')}\n`

export function report({ quality, checks: C, queueDoc, curation }) {
  const n = (x) => Number(x).toLocaleString('en-US')
  const exs = (arr) => (arr?.length ? arr.map((e) => `  - ${e}`).join('\n') : '  - none')
  const H = quality.counts
  return `# Graph quality (J454)

Generated by \`lib/world/graph-quality.mjs --write\`; do not edit by hand. Graph \`${quality.graph}\`, catalogue \`${quality.catalogue.sha}\`
(${n(quality.catalogue.total)} AKPs, ${n(quality.catalogue.wellness)} wellness strategies), curation \`${quality.curation}\`. The whole catalogue is
audited, not only what runs use. Every check is linear in rows + links. Numbers are counts of rows (AKPs) unless said.

## At a glance

| Check | Count | | Check | Count |
| --- | ---: | --- | --- | ---: |
| Duplicates to decide (same name / near) | ${n(H.duplicates)} | | Exact duplicates aliased (overlay) | ${n(H.exactAliased)} |
| Casing and whitespace | ${n(H.casing)} | | Missing or templated definition | ${n(H.missingDefinition)} |
| Practices without media | ${n(H.missingMedia)} | | Practices without "used for" | ${n(H.missingUsedFor)} |
| Enum clashes | ${n(H.enumClashes)} | | Id issues | ${n(H.idIssues)} |
| Dangling links / unknown StateFlip tags | ${n(H.danglingLinks)} | | Cycles in links | ${n(H.cycles)} |
| Contradictory reciprocal links | ${n(H.contradictory)} | | Orphan practices | ${n(H.orphanPractices)} |
| StateFlips with < 3 practices | ${n(H.thinStateFlips)} | | StateFlips missing a modality | ${n(H.flipsMissingAModality)} |
| Tags by words, not meaning (suspect) | ${n(H.suspectTags)} | | Rows not reviewed | ${n(H.unreviewedRows)} |
| **Review queue** | **${n(H.reviewQueue)}** | | Overlay ops applied | ${n(H.overlayOps)} |

Trend: ${quality.trend ? Object.entries(quality.trend).filter(([, v]) => v).map(([k, v]) => `${k} ${v > 0 ? '+' : ''}${v}`).join(', ') || 'no change' : 'first audit (no previous graph version audited)'}.

## 1 · Duplicates and near-duplicates

Same family and normalised name (case, punctuation and plural ignored): ${n(C.duplicates.exactAliased)} rows are exact copies (same definition and
StateFlips) and are aliased in \`curation.json\` (rule D1); ${n(C.duplicates.sameNameDifferentDefinition)} groups share a name but not a definition
(review). Same words in another order or form: ${n(C.duplicates.nearDuplicateGroups)} groups (review). Same definition (≥ 40 characters):
${n(C.duplicates.sameDefinitionGroups)} groups holding ${n(C.duplicates.rowsInSameDefinition)} rows, mostly generated templates. Duplicate ids: ${C.duplicates.duplicateIds}.
- Same name:
${exs(C.duplicates.examples.sameName)}
- Near:
${exs(C.duplicates.examples.near)}
- Same definition:
${exs(C.duplicates.examples.sameDefinition)}

## 2 · Casing, spelling, whitespace

Case-only variants of one name: ${C.casing.caseOnlyVariants}; names with stray whitespace: ${C.casing.whitespace} (fixed in the overlay, rule R1);
practices starting lower-case: ${C.casing.practiceLowercaseStart}; all-caps names: ${C.casing.allCaps}.
${exs(C.casing.examples)}

## 3 · Missing fields

${Object.entries(C.missing).filter(([k]) => k !== 'examples').map(([k, v]) => `- ${k}: ${n(v)}`).join('\n')}

"Templated" = a definition that only repeats the layer and the name ("Timbre (…): Low warm baritone."). On practices a plan
leads with or on a need's StateFlip they go to the review queue; the rest are listed by count.
${Object.entries(C.missing.examples).map(([k, v]) => `- ${k}: ${v.join('; ')}`).join('\n')}

## 4 · Enums

${C.enums.fields} enum fields read; values differing only in case: ${C.enums.caseClashes}; practices whose media disagrees with their modality:
${C.enums.mediaDisagreesWithModality}; distinct layers: ${C.enums.distinctLayers}.
${exs(C.enums.examples)}

## 5 · Ids

${n(C.ids.total)} ids; breaking the convention \`AA-CODE(-PART)*\` (upper case): ${C.ids.breakConvention}; duplicate ids: ${C.ids.duplicateIds};
uId collisions: ${C.ids.uIdCollisions}; legacyId collisions: ${C.ids.legacyIdCollisions}; legacyId naming another row: ${C.ids.legacyIdPointsAtAnotherRow}.
${exs(C.ids.examples)}

## 6 · Links, cycles, contradictions

${n(C.links.links)} typed links; dangling: ${C.links.dangling}; self-links: ${C.links.selfLinks}; StateFlip tags to an unknown StateFlip:
${C.links.unknownStateFlipTags}; the same link type both ways: ${C.links.contradictoryReciprocal}; cycles: ${C.links.cycles} (${C.links.rowsInCycles} rows);
superseded drafts: ${C.links.superseded}, of which without a valid successor: ${C.links.supersededWithoutTarget}.
${exs(C.links.examples)}

## 7 · Orphans

Of ${n(C.orphans.practices)} practices, ${n(C.orphans.untaggedPractices)} carry no StateFlip tag and ${n(C.orphans.orphanPractices)} have no tag and no link
either way (unreachable from any need). By layer: ${Object.entries(C.orphans.byLayer).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k} ${v}`).join(', ')}.
${exs(C.orphans.examples)}

## 8 · StateFlips: practices, modality balance, needs

${C.stateflips.total} StateFlips; with no practice: ${C.stateflips.none}; under 3: ${C.stateflips.underThree}; median ${C.stateflips.median}, max ${C.stateflips.max}.
Missing at least one of script / voice / music / image: ${C.stateflips.missingAModality} (script ${C.stateflips.missingByModality.script},
voice ${C.stateflips.missingByModality.voice}, music ${C.stateflips.missingByModality.music}, image ${C.stateflips.missingByModality.image}).
${C.stateflips.withANeed} of ${C.stateflips.total} StateFlips are a need the simulation plays:

| Need | StateFlip | Practices | Script | Voice | Music | Image |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
${C.stateflips.needs.map((r) => `| ${r.need} | ${r.flip} | ${r.practices} | ${r.script} | ${r.voice} | ${r.music} | ${r.image} |`).join('\n')}

${exs(C.stateflips.examples)}

## 9 · Tagged by words, not meaning (J452's low-mood finding, for every StateFlip)

The admin tags a practice with the StateFlips that share its words. Of ${n(C.tagging.tags)} tags, ${n(C.tagging.singleWordTags)} rest on one shared word.
Suspect: ${n(C.tagging.suspect)} (one shared word that means something else in a craft, or a craft practice on one word); both
(a polysemous word on an image, video, music or voice practice): ${n(C.tagging.polysemousCraft)}. Already rejected in
\`reviewed-edges.json\` and dropped in the overlay (rule T1): ${C.tagging.alreadyRejected}. On a need's StateFlip:
${Object.entries(C.tagging.suspectOnNeedFlips).map(([k, v]) => `${k} ${v}`).join(', ') || 'none'}.
${exs(C.tagging.examples)}

## 10 · Provenance and review

All rows: ${Object.entries(C.provenance.all).map(([k, v]) => `${k} ${n(v)}`).join(', ')}. Practices: ${Object.entries(C.provenance.practices).map(([k, v]) => `${k} ${n(v)}`).join(', ')}.
Reviewed rows: ${C.provenance.reviewedRows}; drafts: ${n(C.provenance.draftRows)}. No row carries who or when; graph edges with a reviewer:
${C.provenance.edgesWithReviewer} of ${n(C.provenance.graphEdges)} (the reviewed need → practice edges). The proposed v2 schema (\`SCALE.md\`) adds
\`prov: { by, at, source, reviewed }\` to every node and edge so the clinical / wellness review can run in batches.

## The review queue

\`review-queue.json\` / \`.csv\`: ${n(queueDoc.size)} items needing a human decision, ranked by impact on the simulation
(${queueDoc.ranking}). By kind: ${Object.entries(queueDoc.byKind).map(([k, v]) => `${k} ${n(v)}`).join(', ')}. Top 10:

| # | Kind | Ids | Impact | Ask |
| ---: | --- | --- | ---: | --- |
${queueDoc.items.slice(0, 10).map((q) => `| ${q.rank} | ${q.kind} | ${q.ids.join(', ')} | ${q.impact} | ${q.ask} |`).join('\n')}

## The overlay (what was fixed)

\`curation.json\` (${curation.ops.length} ops, version \`${curation.version}\`, on graph \`${curation.baseGraph}\`): ${['alias', 'rename', 'untag'].map((o) => `${o} ${curation.ops.filter((x) => x.op === o).length}`).join(', ')}.
Applied in memory by \`curatedView()\`; \`graph.json\` and the admin catalogue are not edited, and no run reads the overlay, so runs 1st–8th are unchanged.
`
}

const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  const { adminViaVite } = await import('./catalogue-snapshot.mjs')
  const { GRAPH } = await import('./graph.mjs')
  const t0 = performance.now()
  const akps = await adminViaVite()
  const t1 = performance.now()
  const graph = JSON.parse(readFileSync(GRAPH, 'utf8'))
  const previous = existsSync(FILES.quality) ? JSON.parse(readFileSync(FILES.quality, 'utf8')) : null
  const r = await build(akps, graph, previous)
  const t2 = performance.now()
  const out = { quality: j(r.quality), queue: queueJson(r.queueDoc), csv: csv(r.queueDoc), curation: j(r.curation), report: report(r) }
  console.log(`quality: ${r.queueDoc.size} to review, ${r.curation.ops.length} overlay ops; admin load ${Math.round(t1 - t0)} ms, audit ${Math.round(t2 - t1)} ms`)
  if (process.argv.includes('--check')) {
    const bad = Object.entries(out).filter(([k, v]) => !existsSync(FILES[k]) || readFileSync(FILES[k], 'utf8') !== v).map(([k]) => k)
    console.log(bad.length ? `quality: DIFFERS (${bad.join(', ')}; run --write)` : 'quality: identical')
    process.exit(bad.length ? 1 : 0)
  }
  for (const [k, v] of Object.entries(out)) writeFileSync(FILES[k], v)
}
