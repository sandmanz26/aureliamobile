/**
 * Universal naming v2 (U211, J295): a shadow of the live catalogue under AKP
 * proposal 2.1, prepared for the business owner's yes. It reads `baseAkps()`
 * and never writes to it: every row here is a new object, and the live uId,
 * name and every other field stay exactly as they are (namingV2.test.ts proves
 * it byte for byte).
 *
 * What it computes:
 *   (a) a v2 universal id for every AKP. FUNCTION-LAYER-NUMBER stays the spine
 *       and 2.1's added level sits between layer and number:
 *         Business  BZ-<layer>-<one of the 18 dimensions>-NNN   e.g. BZ-TEC-ACQ-004
 *         Wellness  WL-<layer>-<sub-branch>-NNN                 e.g. WL-MET-PAM-012
 *         Product, Brand, Analysis: the live id, unchanged.
 *       Numbered in catalogue order inside each prefix, so the same catalogue
 *       always gets the same ids.
 *   (b) a fixed name for every AKP whose name breaks a naming rule
 *       (nameRules.ts), with the old name kept as `legacyName`;
 *   (c) the id map: live uId → v2 uId, with the reason.
 */

import { baseAkps, type Akp } from '../../data/akps'
import { FUNCTION_CODE, LAYER_CODE, NAME_MAX_WORDS, nameOk, UNIVERSAL_FUNCTIONS, type UniversalFunction } from '../../data/akpUniversal'
import { BUSINESS_18, businessDimOf } from '../../data/akpProposal21'
import { brokenRules, clean, join, longerReadings, shortWords, type NameRule } from './nameRules'

/** The 18 Business dimensions' id codes (BD01–BD18 in akpProposal21.ts). */
export const BUSINESS_DIM_CODE: Record<string, string> = {
  BD01: 'BOC', BD02: 'UCO', BD03: 'HLT', BD04: 'FNL', BD05: 'BUY', BD06: 'OBJ', BD07: 'PRC', BD08: 'OFR', BD09: 'CHN',
  BD10: 'ACQ', BD11: 'MON', BD12: 'LOY', BD13: 'RTN', BD14: 'SAV', BD15: 'GRW', BD16: 'ORG', BD17: 'EXP', BD18: 'STY',
}

/** The sub-branch 2.1 adds inside Wellness: the AKP's own sheet layer (the person-context "Light · …" groups as one). */
export const wellnessSub = (layer: string) => (layer.startsWith('Light ·') || layer === 'Light (group)' ? 'Light traits' : layer.replace(/^Step ([XYZ]) \((\w+)\)$/, 'Step $1'))

/** A three-letter code from a name: initials, padded from the last word. */
function codeOf(name: string): string {
  const step = /^Step ([XYZ])$/.exec(name)
  if (step) return `ST${step[1]}`
  const ws = name.replace(/[^A-Za-z ]/g, ' ').split(/\s+/).filter((w) => w.length > 1 && !/^(and|of|the|for)$/i.test(w))
  if (!ws.length) return 'GEN'
  const raw = ws.length >= 3 ? ws.slice(0, 3).map((w) => w[0]).join('') : ws.length === 2 ? ws[0][0] + ws[1].slice(0, 2) : ws[0].slice(0, 3)
  return raw.toUpperCase().padEnd(3, 'X')
}

/** Every Wellness sub-branch → a unique three-letter code (sorted by name, collisions take a digit). */
export function wellnessSubCodes(list: readonly Akp[] = baseAkps()): Map<string, string> {
  const subs = [...new Set(list.filter((a) => a.uFunction === 'Wellness').map((a) => wellnessSub(a.layer)))].sort()
  const used = new Set<string>()
  const out = new Map<string, string>()
  for (const s of subs) {
    let c = codeOf(s)
    for (let d = 2; used.has(c); d++) c = c.slice(0, 2) + String(d % 10)
    used.add(c)
    out.set(s, c)
  }
  return out
}

export interface NamingRow {
  /** Live fields, copied (never the live object). */
  id: string
  uId: string
  name: string
  uFunction: UniversalFunction
  /** The live dimension (2.0 tree). */
  uDimension: string
  layer: string
  /** v2 */
  v2Id: string
  /** The dimension under 2.1: Business's 18, the others as live. */
  v2Dimension: string
  /** The level 2.1 adds: Business dimension code or Wellness sub-branch. */
  v2Level?: string
  idChanged: boolean
  idReason: string
  v2Name: string
  /** The old name, when it changed. */
  legacyName?: string
  nameFixed: boolean
  rulesBroken: NameRule[]
  nameReason: string
}

const STEP_LABEL: Record<string, string[]> = { X: ['Early', 'relief'], Y: ['Steady', 'routine'], Z: ['Lasting', 'skill'] }

/** "A → B" parts, or null. */
function flipParts(s: string): [string, string] | null {
  const i = s.lastIndexOf('→')
  if (i < 0) return null
  return [s.slice(0, i).trim(), s.slice(i + 1).trim()]
}
const lead = (s: string) => clean(s.split(',')[0]).main

/**
 * Name candidates for one AKP, best first. Structural rules for the families
 * whose names are built from parts; the general shortener for the rest.
 */
export function nameCandidates(a: Pick<Akp, 'name' | 'family' | 'layer'>): { tries: string[][]; rule: string } {
  const max = NAME_MAX_WORDS
  const n = a.name
  // Goal steps: "X: First relief (A → B)".
  const step = /^([XYZ]):/.exec(n)
  if (a.family === 'goal' && step) {
    const inner = n.slice(n.indexOf('(') + 1, n.lastIndexOf(')'))
    const parts = flipParts(inner) ?? [inner, inner]
    const lbl = STEP_LABEL[step[1]]
    const to = shortWords(lead(parts[1]), 2)
    const from = shortWords(lead(parts[0]), 2)
    const noun = lbl[1][0].toUpperCase() + lbl[1].slice(1)
    return { rule: `Step ${step[1]}: the target state and “${lbl[1]}”`, tries: [[...to, lbl[1]], [lbl[0], `${lbl[1]},`, ...to], [noun, 'from', ...from], [lbl[0], `${lbl[1]},`, ...from]] }
  }
  // StateFlips and check-in markers: "A → B".
  const flip = flipParts(n)
  if (flip && (a.family === 'goal' || /^Check-in marker:/.test(n))) {
    if (/^Check-in marker:/.test(n)) {
      const to = shortWords(lead(flip[1]), 2)
      const from = shortWords(lead(flip[0].replace(/^Check-in marker:\s*/, '')), 2)
      return { rule: 'Check-in marker: the target state and “check-in”', tries: [[...to, 'check-in'], [...from, 'check-in'], [...shortWords(lead(flip[1]), 1), ...shortWords(lead(flip[0].replace(/^Check-in marker:\s*/, '')), 1), 'check-in']] }
    }
    const from = shortWords(lead(flip[0]), 2)
    const to = shortWords(lead(flip[1]), max - 1 - from.length)
    const from1 = shortWords(lead(flip[0]), 1)
    return { rule: 'StateFlip: “from to target”, each side shortened', tries: [[...from, 'to', ...to], [...from1, 'to', ...shortWords(lead(flip[1]), 2)]] }
  }
  // Channel plays: "Employer wellbeing benefit: referral play".
  const play = /^(.*): ([\w-]+) play$/.exec(n)
  if (a.family === 'business' && play) {
    const cw = clean(play[1]).main.split(' ').filter((w) => !/^(the|a|an|of|via|in|for|and|to)$/i.test(w))
    const ch = (cw.length > max - 1 ? [...cw.slice(0, max - 2), cw[cw.length - 1]] : cw).join(' ')
    return { rule: 'Channel play: the channel and the stage', tries: [[...shortWords(ch, max - 1), play[2]], [...shortWords(ch, max - 2), play[2], 'play']] }
  }
  // Objection handlers: "Answer to AI voice feels fake".
  const answer = a.family === 'business' ? /^Answer to (.+)$/.exec(n) : null
  if (answer) {
    const detail = clean(answer[1]).main.split(/\s+/).filter((w) => !/^(my|the|a|is|it|too|feels)$/i.test(w)).join(' ')
    return { rule: 'Objection: “Answer:” and the objection', tries: [['Answer:', ...shortWords(detail, max - 1)]] }
  }
  // Product: "Inertial Momentum on Me and settings" (an idea on a screen).
  const on = a.family === 'product' ? /^(.*) on (.+)$/.exec(n) : null
  if (on) {
    const screen = shortWords(clean(on[2].replace(/^Me and settings$/i, 'Settings')).main, 2)
    const base = shortWords(clean(on[1]).main, max - screen.length)
    base[base.length - 1] = `${base[base.length - 1]},`
    return { rule: 'Product: the idea and its screen', tries: [[...base, ...screen], shortWords(clean(on[1]).main, max)] }
  }
  const { main } = clean(n)
  const colon = /^([^:]{1,30}):\s*(.+)$/.exec(main)
  if (colon && colon[1].split(/\s+/).length <= 2) {
    const l = colon[1].split(/\s+/)
    const detail = colon[2].split(/\s+/).filter((w, i) => i > 0 || !/^(a|an|the)$/i.test(w)).join(' ')
    return { rule: 'Label and detail, the detail shortened', tries: [[...l, ...shortWords(detail, max - l.length)], shortWords(detail, max)] }
  }
  return { rule: 'Head phrase, stop-words dropped', tries: [shortWords(main, max), ...longerReadings(main, max)] }
}

/** Extra words for a duplicate: its bracket, its layer, its other words. */
function extraWords(a: Pick<Akp, 'name' | 'layer'>, used: string[]): string[] {
  const { main, extra } = clean(a.name)
  const have = new Set(used.map((w) => w.toLowerCase().replace(/[^a-z0-9-]/g, '')))
  const pool = [...extra.split(/\s+/), ...clean(a.layer).main.split(/\s+/), ...main.split(/\s+/)]
    .map((w) => w.replace(/[^A-Za-z0-9-]/g, ''))
    .filter((w) => w.length > 2 && !/^(and|the|for|with|from|into|group|light|layer|layers)$/i.test(w))
  const out: string[] = []
  for (const w of pool) {
    const k = w.toLowerCase()
    if (!have.has(k) && !out.some((o) => o.toLowerCase() === k)) out.push(w)
  }
  return out
}

let CACHE: NamingRow[] | undefined

/** The whole shadow layer. Pass a list to compute it for another catalogue (tests); default the live one, cached. */
export function namingV2(list: readonly Akp[] = baseAkps()): NamingRow[] {
  const live = list === baseAkps()
  if (live && CACHE) return CACHE
  const subCodes = wellnessSubCodes(list)
  const counters = new Map<string, number>()
  const businessName = new Map(BUSINESS_18.map((d) => [d.id, d.name]))

  // (a) ids
  const rows: NamingRow[] = list.map((a) => {
    const fn = a.uFunction!
    let v2Id = a.uId!
    let v2Dimension = a.uDimension!
    let v2Level: string | undefined
    let idReason = `${fn}: unchanged in 2.1`
    if (fn === 'Business') {
      const dim = businessDimOf(a)
      v2Dimension = businessName.get(dim)!
      v2Level = BUSINESS_DIM_CODE[dim]
      const prefix = `${FUNCTION_CODE.Business}-${LAYER_CODE[a.uLayer!]}-${v2Level}`
      const k = (counters.get(prefix) ?? 0) + 1
      counters.set(prefix, k)
      v2Id = `${prefix}-${String(k).padStart(3, '0')}`
      idReason = `Business: branch “${a.uDimension}” → dimension “${v2Dimension}” (one of the 18)`
    } else if (fn === 'Wellness') {
      const sub = wellnessSub(a.layer)
      v2Level = sub
      const prefix = `${FUNCTION_CODE.Wellness}-${LAYER_CODE[a.uLayer!]}-${subCodes.get(sub)}`
      const k = (counters.get(prefix) ?? 0) + 1
      counters.set(prefix, k)
      v2Id = `${prefix}-${String(k).padStart(3, '0')}`
      idReason = `Wellness: sub-branch “${sub}” added under ${a.uDimension} · ${a.uLayer}`
    }
    const rulesBroken = brokenRules(a.name)
    return {
      id: a.id, uId: a.uId!, name: a.name, uFunction: fn, uDimension: a.uDimension!, layer: a.layer,
      v2Id, v2Dimension, ...(v2Level ? { v2Level } : {}), idChanged: v2Id !== a.uId, idReason,
      v2Name: a.name, nameFixed: false, rulesBroken, nameReason: '',
    }
  })

  // Duplicates inside a dimension: every occurrence after the first breaks the rule.
  const dimKey = (r: NamingRow) => `${r.uFunction}|${r.v2Dimension}`
  const seen = new Map<string, Set<string>>()
  for (const r of rows) {
    const s = seen.get(dimKey(r)) ?? new Set<string>()
    const k = r.name.trim().toLowerCase()
    if (s.has(k) && !r.rulesBroken.length) r.rulesBroken.push('duplicate')
    s.add(k)
    seen.set(dimKey(r), s)
  }

  // (b) names: the names that stay are reserved first; fixed names then take the first free candidate.
  const taken = new Map<string, Set<string>>()
  const take = (r: NamingRow, name: string) => {
    const s = taken.get(dimKey(r)) ?? new Set<string>()
    s.add(name.toLowerCase())
    taken.set(dimKey(r), s)
  }
  const free = (r: NamingRow, name: string) => !(taken.get(dimKey(r))?.has(name.toLowerCase()))
  const firstOfDup = new Set<string>()
  for (const r of rows) {
    if (r.rulesBroken.length) continue
    const k = `${dimKey(r)}|${r.name.toLowerCase()}`
    if (!firstOfDup.has(k)) {
      firstOfDup.add(k)
      take(r, r.name)
    }
  }
  rows.forEach((r, i) => {
    if (!r.rulesBroken.length) return
    const a = list[i]
    const dup = r.rulesBroken.length === 1 && r.rulesBroken[0] === 'duplicate'
    const { tries, rule } = dup ? { tries: [[...r.name.split(/\s+/)]], rule: 'Duplicate: a word from its own bracket or layer' } : nameCandidates(a)
    const fits = (ws: string[]) => ws.length > 0 && ws.length <= NAME_MAX_WORDS
    let pick = ''
    let how = rule
    for (const t of tries) {
      const s = join(t)
      if (fits(t) && free(r, s) && !(dup && s.toLowerCase() === r.name.toLowerCase())) {
        pick = s
        break
      }
    }
    if (!pick) {
      const base = tries.find(fits) ?? shortWords(clean(a.name).main, NAME_MAX_WORDS)
      const room = base.slice(0, NAME_MAX_WORDS - 1)
      for (const w of extraWords(a, base)) {
        const s = join([...room, w.toLowerCase()])
        if (free(r, s)) {
          pick = s
          how = `${rule}; “${w.toLowerCase()}” added to keep it unique`
          break
        }
      }
      for (let k = 2; !pick; k++) {
        const s = join([...room, String(k)])
        if (free(r, s)) {
          pick = s
          how = `${rule}; numbered to keep it unique`
        }
      }
    }
    take(r, pick)
    r.v2Name = pick
    r.legacyName = r.name
    r.nameFixed = true
    r.nameReason = how
  })
  if (live) CACHE = rows
  return rows
}

export interface NamingSummary {
  total: number
  idsChanged: number
  namesFixed: number
  byRule: Record<NameRule, number>
  byFunction: { fn: UniversalFunction; total: number; idsChanged: number; namesFixed: number; dims: { name: string; total: number; idsChanged: number; namesFixed: number }[] }[]
  /** Live names over 4 words (nameOk false). */
  overFourWords: number
}

export function namingSummary(rows: NamingRow[] = namingV2()): NamingSummary {
  const byRule = { words: 0, symbols: 0, casing: 0, abbreviation: 0, duplicate: 0 } as Record<NameRule, number>
  for (const r of rows) for (const b of r.rulesBroken) byRule[b] += 1
  const byFunction = UNIVERSAL_FUNCTIONS.map((fn) => {
    const mine = rows.filter((r) => r.uFunction === fn)
    const dimNames = [...new Set(mine.map((r) => r.v2Dimension))]
    return {
      fn,
      total: mine.length,
      idsChanged: mine.filter((r) => r.idChanged).length,
      namesFixed: mine.filter((r) => r.nameFixed).length,
      dims: dimNames.map((name) => {
        const d = mine.filter((r) => r.v2Dimension === name)
        return { name, total: d.length, idsChanged: d.filter((r) => r.idChanged).length, namesFixed: d.filter((r) => r.nameFixed).length }
      }),
    }
  })
  return {
    total: rows.length,
    idsChanged: rows.filter((r) => r.idChanged).length,
    namesFixed: rows.filter((r) => r.nameFixed).length,
    byRule,
    byFunction,
    overFourWords: rows.filter((r) => !nameOk(r.name)).length,
  }
}

export const NAMING_COLUMNS = ['live_u_id', 'v2_u_id', 'id_changed', 'id_reason', 'function', 'live_dimension', 'v2_dimension', 'v2_level', 'legacy_name', 'v2_name', 'name_fixed', 'rules_broken', 'name_reason', 'legacy_id'] as const

export function namingCsvRows(rows: NamingRow[] = namingV2()): string[][] {
  return [[...NAMING_COLUMNS], ...rows.map((r) => [r.uId, r.v2Id, r.idChanged ? 'yes' : 'no', r.idReason, r.uFunction, r.uDimension, r.v2Dimension, r.v2Level ?? '', r.name, r.v2Name, r.nameFixed ? 'yes' : 'no', r.rulesBroken.join(' '), r.nameReason, r.id])]
}
