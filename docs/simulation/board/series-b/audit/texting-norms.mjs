// J456: corpus statistics of the board's phone threads against human-texting norms, per persona and for the coach.
// Reads the committed 1st and 8th files as the phone shows them (thread → stampChapter → toItems), writes the full read
// log of every chapter (docs/simulation/research/texting-read-J456/) and the statistics (texting-norms.json).
//   node docs/simulation/board/series-b/audit/texting-norms.mjs [--check]
// Norms and their sources: docs/simulation/research/texting-norms.md. Read-only on the runs; words only.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
const FILES = ['1', '8a1']

/** Norm bands (sources in texting-norms.md). `persona` bands apply to typed messages only (a chip tap is not typing). */
export const NORMS = {
  wordsMedian: { band: [1, 8], src: 'IM 5.4 words a transmission, a fifth one word (Baron 2004); to a chatbot 4.3 vs 8.0 to a person (Hill, Ford & Farreras 2015)' },
  oneWordShare: { band: [0.1, 0.5], src: 'about a fifth of IM transmissions are one word (Baron 2004); short taps to an app run higher' },
  emojiYoung: { band: [0, 0.15], src: '3–15% of messages carry an emoji in messaging corpora (keyboard data, campus sample); lower to an app than to friends' },
  emojiOlder: { band: [0, 0.03], src: 'older adults use fewer emoji and fewer kinds (Boutet et al. 2024)' },
  questionShare: { band: [0, 0.2], src: 'assumption (A-use): people mostly answer a coach; a question back is the exception' },
  latencyMedianMin: { band: [1, 20], src: 'mobile messages are mostly attended within minutes (Pielot et al. 2014; Avrahami et al. 2008)' },
  coachWordsMedian: { band: [4, 20], src: 'a bot reply that runs long loses low-effort users (skill C7, register caps)' },
  coachTopOpenerShare: { band: [0, 0.15], src: 'repetition reads as a bot (Xiao et al. 2020); skill C3' },
}
const EMO = /\p{Extended_Pictographic}/u
const ABBR = /\b(lol|idk|tbh|rn|k|u|gonna|wanna|dunno|ya|yeah|mm|meh|ugh|kinda|sorta|haha|hehe)\b/i
const APOS_DROP = /\b(dont|cant|wont|im|ive|didnt|doesnt|isnt|shes|hes|thats|ill|youre)\b/i

const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 1000 : 0)
const median = (xs) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 }
const wc = (t) => t.trim().split(/\s+/).filter((w) => /[a-z0-9]/i.test(w)).length

export function statsOf(d, h, ages) {
  const per = {}, coach = { bubbles: 0, words: [], questions: 0, openers: new Map(), then: 0, sorry: 0, excl: 0 }
  let log = ''
  for (const p of d.personas) {
    const s = per[p.id] ??= { typed: 0, chips: 0, words: [], one: 0, emoji: 0, abbr: 0, apos: 0, lower: 0, stop: 0, q: 0, repair: 0, double: 0, lat: [], unanswered: 0, asked: 0 }
    for (const c of p.chapters) {
      const steps = h.withBuilds(c, h.thread(p, c)); const st = h.stampChapter(p, c, steps)
      const items = h.toItems(p, c, steps, steps.length, false, st)
      log += `--- ${p.id} ch ${c.n}\n`
      let day = 0, clock = null, lastAi = null, lastPrompts = [], prevFrom = null, prevAt = null, openQ = false
      for (const it of items) {
        if (it.type === 'day') { day = Number(/Day (\d+)/.exec(it.label)?.[1] ?? day); log += `  [${it.label}]\n`; continue }
        if (it.type === 'time') { const m = /(\d{1,2}):(\d{2})/.exec(it.label); if (m) clock = (day - 1) * 1440 + Number(m[1]) * 60 + Number(m[2]); log += `  ${it.label}\n`; continue }
        if (it.type === 'card') { log += '    [card]\n'; continue }
        if (it.type === 'notice') { log += `    (${it.text})\n`; continue }
        if (it.type !== 'message') { log += `    <${it.type}${it.label ? ': ' + it.label : ''}>\n`; continue }
        const m = it.message, t = m.text ?? ''
        log += `    ${m.from === 'user' ? 'YOU' : 'AUR'}: ${t}${m.prompts ? `  {${m.prompts.join(' | ')}}` : ''}\n`
        if (m.from !== 'user') {
          if (openQ) s.unanswered++
          coach.bubbles++; coach.words.push(wc(t)); if (t.includes('?')) { coach.questions++; s.asked++ }
          openQ = t.trim().endsWith('?')
          const op = t.split(/\s+/).slice(0, 2).join(' '); coach.openers.set(op, (coach.openers.get(op) ?? 0) + 1)
          coach.then += (t.match(/, then\./g) ?? []).length; if (/^Sorry/.test(t)) coach.sorry++; if (t.includes('!')) coach.excl++
          lastAi = clock; lastPrompts = m.prompts ?? []; prevFrom = 'ai'; continue
        }
        openQ = false
        if (lastPrompts.includes(t)) { s.chips++; prevFrom = 'user'; continue }
        s.typed++; const w = wc(t); s.words.push(w); if (w <= 1) s.one++
        if (EMO.test(t)) s.emoji++; if (ABBR.test(t)) s.abbr++; if (APOS_DROP.test(t)) s.apos++
        if (/^[a-z]/.test(t)) s.lower++; if (/\.$/.test(t)) s.stop++; if (t.includes('?')) s.q++
        if (/^\*|^I mean /.test(t)) s.repair++
        if (prevFrom === 'user' && clock != null && prevAt != null && clock - prevAt <= 1) s.double++
        if (prevFrom === 'ai' && lastAi != null && clock != null && clock >= lastAi) s.lat.push(clock - lastAi)
        prevFrom = 'user'; prevAt = clock
      }
    }
  }
  const people = Object.fromEntries(Object.entries(per).map(([id, s]) => {
    const older = (ages[id] ?? 40) >= 55
    const row = {
      typed: s.typed, chipTaps: s.chips, wordsMedian: median(s.words), wordsP90: s.words.length ? [...s.words].sort((a, b) => a - b)[Math.floor(s.words.length * 0.9)] : null,
      oneWordShare: pct(s.one, s.typed), emojiShare: pct(s.emoji, s.typed), abbrShare: pct(s.abbr, s.typed), apostropheDropShare: pct(s.apos, s.typed),
      lowercaseStart: pct(s.lower, s.typed), fullStopEnd: pct(s.stop, s.typed), questionShare: pct(s.q, s.typed), repairs: s.repair,
      doubleTexts: s.double, latencyMedianMin: median(s.lat), latencyP90Min: s.lat.length ? [...s.lat].sort((a, b) => a - b)[Math.floor(s.lat.length * 0.9)] : null,
      coachQuestionsLeftUnanswered: pct(s.unanswered, s.asked),
    }
    const inBand = (k, v) => v == null || (v >= NORMS[k].band[0] && v <= NORMS[k].band[1])
    row.flags = [
      !inBand('wordsMedian', row.wordsMedian) && 'words',
      s.typed >= 8 && !inBand(older ? 'emojiOlder' : 'emojiYoung', row.emojiShare) && 'emoji',
      s.typed >= 8 && !inBand('questionShare', row.questionShare) && 'questions',
      !inBand('latencyMedianMin', row.latencyMedianMin) && 'latency',
    ].filter(Boolean)
    return [id, row]
  }))
  const top = [...coach.openers.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
  const c = { bubbles: coach.bubbles, wordsMedian: median(coach.words), questionShare: pct(coach.questions, coach.bubbles), thenAcks: coach.then, sorryOpeners: coach.sorry, exclamations: coach.excl, topOpeners: top.map(([k, n]) => ({ opener: k, n, share: pct(n, coach.bubbles) })) }
  return { people, coach: c, log }
}

const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  const sim = await server.ssrLoadModule('/src/admin/data/simulation/simulation.ts')
  const tt = await server.ssrLoadModule('/src/admin/data/simulation/toThread.ts')
  const tl = await server.ssrLoadModule('/src/admin/data/simulation/timeline.ts')
  await server.close()
  const h = { thread: sim.thread, withBuilds: tt.withBuilds, toItems: tt.toItems, stampChapter: tl.stampChapter }
  const { PERSONAS } = await import('../../v4/personas.mjs')
  const ages = Object.fromEntries(PERSONAS.map((P) => [P.id, P.age]))
  const out = { about: 'J456: persona and coach texting statistics on the phone as shown, against human-texting norms (texting-norms.md). Simulated text; norms cited there.', norms: NORMS, files: {} }
  const logDir = resolve(root, 'docs/simulation/research/texting-read-J456')
  mkdirSync(logDir, { recursive: true })
  const logs = {}
  for (const k of FILES) {
    const d = JSON.parse(readFileSync(resolve(root, `src/admin/data/simulation/seriesB-iteration${k}.json`), 'utf8'))
    const r = statsOf(d, h, ages)
    out.files[k] = { people: r.people, coach: r.coach, personaTurns: Object.values(r.people).reduce((a, x) => a + x.typed + x.chipTaps, 0) }
    logs[k] = r.log
  }
  const json = JSON.stringify(out, null, 2) + '\n'
  const file = resolve(here, 'texting-norms.json')
  if (process.argv.includes('--check')) {
    const same = existsSync(file) && readFileSync(file, 'utf8') === json && FILES.every((k) => readFileSync(resolve(logDir, `read-${k}.txt`), 'utf8') === logs[k])
    console.log(same ? 'check: texting-norms.json and the read logs are current' : 'check: STALE'); process.exit(same ? 0 : 1)
  }
  writeFileSync(file, json)
  for (const k of FILES) writeFileSync(resolve(logDir, `read-${k}.txt`), logs[k])
  for (const k of FILES) {
    console.log(`Iteration ${k}: ${out.files[k].personaTurns} persona turns; coach ${JSON.stringify(out.files[k].coach)}`)
    for (const [id, r] of Object.entries(out.files[k].people)) console.log(`  ${id.padEnd(6)} typed ${r.typed} taps ${r.chipTaps} words ${r.wordsMedian} one ${r.oneWordShare} emoji ${r.emojiShare} abbr ${r.abbrShare} lower ${r.lowercaseStart} stop ${r.fullStopEnd} q ${r.questionShare} lat ${r.latencyMedianMin}/${r.latencyP90Min} dbl ${r.doubleTexts} rep ${r.repairs} flags ${r.flags.join(',') || '-'}`)
  }
}
