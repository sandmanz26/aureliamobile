// The phrasebook (J435): every distinct line the coach and the people say on the Simulation Board's phone, as a
// template, with how often and to how many people it is said, and a human review of each one (keep / rewrite / delete,
// with the reason). The product owner found unnatural lines three times after the gate had passed ("How has that left
// you, against before?", "low → low"): the gate counted shapes, nobody had read every line. The text is generated from
// banks, so the set of templates is finite and can be read in full; this file makes "in full" checkable.
//
//   node docs/simulation/board/series-b/audit/phrasebook.mjs            writes phrasebook-extract.json (every template now in the data)
//   node docs/simulation/board/series-b/audit/phrasebook.mjs --check    exits 1 when a template in the data is not reviewed "keep" in
//                                                                       phrasebook.json, or a line reviewed "rewrite"/"delete" is still said
//
// `src/admin/data/simulation/phrasebook.test.ts` runs the same coverage inside `npm run check`, so a new bank line cannot
// reach the board unread. Templates are read from what the phone shows (thread → withBuilds → stampChapter → toItems),
// one sentence at a time for the coach, one bubble at a time for the person.

export const NAMES = ['Maya', 'Tomás', 'Siti', 'Ken', 'Lina', 'Arjun', 'Sofia', 'Budi', 'Grace', 'Hana']
const LAUGH_END = /(\s+(lol|haha|hehe|ha))+$/i
const EMOJI = /\s*(\p{Extended_Pictographic}|:\)|:\(|:\/)(\uFE0F)?/gu
export const sentencesOf = (t) => (t ?? '').split(/(?<=[.?!:])\s+(?=\S)/).map((x) => x.trim()).filter((x) => /[a-z]/i.test(x))
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** A coach sentence as a template: the person's own words, names, numbers and the time of day become slots. */
export function coachKey(s, ctx) {
  let t = s
  // The person's words said back in quotes, and their earlier answers (a cue, a phrase) named again.
  t = t.replace(/“[^”]*”/g, '“{said}”')
  for (const f of ctx.said) if (f.length >= 2) t = t.replace(new RegExp(`(^|[\\s(])${esc(f)}(?=$|[\\s,.;:?])`, 'gi'), '$1{said}')
  for (const g of ctx.gists) t = t.replace(new RegExp(esc(g), 'gi'), '{gist}')
  t = t.replace(new RegExp(`\\b(${NAMES.join('|')})\\b`, 'g'), '{name}')
  t = t.replace(/\d+/g, 'N')
  t = t.replace(/\b(tonight|this evening|this afternoon|this morning|today|after your shift)(’s|'s)?\b/gi, (m, w, p) => `{when}${p ? '’s' : ''}`)
  t = t.replace(/\b(wind-down|reset|breather|session|rest)\b/g, '{noun}')
  return t.replace(/^\{said\}/, '{Said}').replace(/\s+/g, ' ').trim()
}

/** A person's bubble as a template: case, end punctuation, a trailing laugh and emoji are their fingerprint, not words. */
export function personKey(t) {
  let x = (t ?? '').trim()
  if (/^\S+ → \S+$/.test(x)) return '{before} → {now}'
  x = x.replace(EMOJI, '').replace(LAUGH_END, '').trim()
  x = x.toLowerCase().replace(/[.!]+$/, '').replace(/\s+/g, ' ').trim()
  return x
}

/** Every template on the phone of one iteration file: Map key → { side, n, people: Set, ex }. */
export function extract(d, h, into = new Map(), tag = '') {
  const add = (side, key, pid, ex) => {
    const k = `${side}\u0000${key}`
    if (!into.has(k)) into.set(k, { side, key, n: 0, people: new Set(), iters: new Set(), ex })
    const e = into.get(k)
    e.n++; e.people.add(pid); if (tag) e.iters.add(tag)
  }
  for (const p of d.personas) {
    const said = new Set()
    const gists = new Set()
    for (const c of p.chapters) {
      const steps = h.withBuilds(c, h.thread(p, c))
      const stamps = h.stampChapter(p, c, steps)
      const items = h.toItems(p, c, steps, steps.length, false, stamps)
      for (const e of c.log) if (e.event?.what) gists.add(e.event.what.toLowerCase())
      for (const it of items) {
        if (it.type === 'message' && it.message.from === 'user') {
          const t = it.message.text
          add('person', personKey(t), p.id, t)
          const core = t.replace(EMOJI, '').replace(LAUGH_END, '').replace(/[.!?]+$/, '').trim()
          if (core && core.split(/\s+/).length <= 6 && !/→/.test(core)) said.add(core)
        } else if (it.type === 'message') {
          for (const s of sentencesOf(it.message.text)) add('coach', coachKey(s, { said: [...said].sort((a, b) => b.length - a.length), gists: [...gists, ...Object.values(h.eventGist?.[p.id] ?? {})] }), p.id, s)
        } else if (it.type === 'answer') {
          // A tapped widget answer: the check-in scale is one template whatever was tapped; sheet picks are their labels.
          add('person', it.kind === 'checkin' ? '[tap] check-in: before {x}, now {y}' : `[tap] picked: ${it.pills.map((x) => x.value.toLowerCase()).join(' · ')}`, p.id, it.text)
        } else if (it.type === 'notice' && it.icon === 'bell') {
          const body = it.text.replace(/^(Reminder|Way back) [\d:]+ · /, '').replace(/ · Start, \d+ min/, '').replace(/ · during .*$/, '')
          add('reminder', coachKey(body, { said: [], gists: [] }), p.id, body)
        } else if (it.type === 'card') {
          if (it.card.title) add('card', coachKey(it.card.title, { said: [], gists: [] }), p.id, it.card.title)
          // J436: a card's own line and the practices on its rows, as the phone shows them (a row's plain label).
          const labels = (it.card.rows ?? []).map((x) => x.plain ?? x.name)
          for (const l of labels) add('name', l, p.id, l)
          for (const l of it.card.lines ?? []) {
            let t = l
            for (const x of [...labels].sort((a, b) => b.length - a.length)) t = t.split(x).join('{practice}').split(x.replace(/^./, (c) => c.toLowerCase())).join('{practice}')
            t = t.replace(/^(What has helped most so far|Too early to say what helps|Nothing has clearly helped yet): (.+?), (?=[+±−])/, '$1: {practice}, ')
            add('card', coachKey(t, { said: [], gists: [] }), p.id, l)
          }
        }
      }
    }
  }
  return into
}

/** Levenshtein distance capped at 3 (a typo is one or two edits). */
export function near(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}

/**
 * Coverage: every template in the data is reviewed "keep" in the phrasebook; nothing reviewed "rewrite" or "delete" is
 * still said. A person's bubble with a slip of the thumb ("tierd") counts as its reviewed line when it is one or two
 * edits from it (the typo is rendering, `natural.mjs` `slip`). Returns { unreviewed: [...], banned: [...] }.
 */
export function coverage(found, book) {
  const keep = new Map(), gone = new Map()
  for (const e of book.entries) if (e.verdict === 'keep') keep.set(`${e.side}\u0000${e.key}`, e); else if (e.verdict === 'rewrite' || e.verdict === 'delete') gone.set(`${e.side}\u0000${e.key}`, e)
  const keepPerson = book.entries.filter((e) => e.verdict === 'keep' && e.side === 'person').map((e) => e.key)
  const unreviewed = [], banned = []
  for (const [k, e] of found) {
    if (gone.has(k)) banned.push(e)
    else if (!keep.has(k)) {
      if (e.side === 'person' && e.key.length >= 4 && keepPerson.some((x) => near(x, e.key) <= 2)) continue
      unreviewed.push(e)
    }
  }
  return { unreviewed, banned }
}

/* ---------- CLI ---------- */
const isMain = typeof process !== 'undefined' && process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  const { readFileSync, writeFileSync, existsSync } = await import('node:fs')
  const { dirname, resolve } = await import('node:path')
  const { fileURLToPath } = await import('node:url')
  const { createServer } = await import('vite')
  const here = dirname(fileURLToPath(import.meta.url))
  const root = resolve(here, '../../../../..')
  const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  const sim = await server.ssrLoadModule('/src/admin/data/simulation/simulation.ts')
  const tt = await server.ssrLoadModule('/src/admin/data/simulation/toThread.ts')
  const tl = await server.ssrLoadModule('/src/admin/data/simulation/timeline.ts')
  await server.close()
  const CO = await import('../iteration1/coach.mjs')
  const h = { thread: sim.thread, withBuilds: tt.withBuilds, toItems: tt.toItems, stampChapter: tl.stampChapter, eventGist: CO.EVENT_GIST }
  const found = new Map()
  // J438: Iteration 5th, attempt 2 ('5b') is on the phone too.
  for (const n of [1, 2, 3, 4, 5, 6, '5b', '7a1', '8a1']) {
    const f = resolve(root, `src/admin/data/simulation/seriesB-iteration${n}.json`)
    if (existsSync(f)) extract(JSON.parse(readFileSync(f, 'utf8')), h, found, String(n))
  }
  const rows = [...found.values()].map((e) => ({ side: e.side, key: e.key, n: e.n, people: e.people.size, iters: [...e.iters].join(''), ex: e.ex })).sort((a, b) => a.side.localeCompare(b.side) || b.n - a.n || a.key.localeCompare(b.key))
  const out = process.argv.find((a) => a.startsWith('--out='))?.slice(6) ?? resolve(here, 'phrasebook-extract.json')
  if (process.argv.includes('--check')) {
    const book = JSON.parse(readFileSync(resolve(here, 'phrasebook.json'), 'utf8'))
    const { unreviewed, banned } = coverage(found, book)
    console.log(`phrasebook: ${found.size} templates on the phone (${rows.filter((r) => r.side === 'coach').length} coach sentences, ${rows.filter((r) => r.side === 'person').length} person bubbles, ${rows.filter((r) => r.side === 'reminder').length} reminders, ${rows.filter((r) => r.side === 'card').length} card titles and lines, ${rows.filter((r) => r.side === 'name').length} practice labels); ${unreviewed.length} not reviewed, ${banned.length} reviewed rewrite/delete but still said`)
    for (const e of [...unreviewed.slice(0, 20)]) console.log(`  NOT REVIEWED ${e.side}: “${e.key}” (${e.n}×)`)
    for (const e of [...banned.slice(0, 20)]) console.log(`  STILL SAID ${e.side}: “${e.key}” (${e.n}×)`)
    process.exit(unreviewed.length || banned.length ? 1 : 0)
  }
  writeFileSync(out, `${JSON.stringify(rows, null, 1)}\n`)
  console.log('wrote', out, rows.length, 'templates', Object.entries(Object.groupBy(rows, (r) => r.side)).map(([k, v]) => `${k} ${v.length}`).join(', '))
}
