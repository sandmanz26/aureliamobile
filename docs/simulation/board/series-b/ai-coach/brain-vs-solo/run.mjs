// Both arms over a bank. Each arm keeps its own chat through an arc. Writes runs/<round>/replies.json.
import { BASE, ROUNDS, brief, brief2, brief3, brief4, cache, pool, profile, read, splitTag, write } from './lib.mjs'
const round = process.argv[2], R = ROUNDS[round], bank = read(`bank-${round}.json`)
const c = cache(`runs/${round}/coach-calls.json`)
const chat = (c0, log, i) => `${profile(c0)}\n\n${log.length ? `THE CHAT SO FAR\n${log.map((l) => `${l.who}: ${l.text}`).join('\n')}\n\n` : ''}${c0.turns[i].mood != null ? `After last night's chapter they answered: ${c0.turns[i].mood} of 5 (1 much heavier, 5 much lighter).\n` : ''}THEIR MESSAGE NOW: ${c0.turns[i].say}`
const out = await pool(bank.cases.map((k) => async () => {
  const res = { id: k.id, solo: [], brain: [], briefs: [], chose: [] }
  const logS = [], logB = [], played = []
  for (let i = 0; i < k.turns.length; i++) {
    const t = k.turns[i]
    if (i > 0 && played[i - 1]) { played[i - 1].mood = t.mood ?? null; if (t.notForMe) played[i - 1].no = true }
    const b = R.brief >= 4 ? brief4(k, i, played) : R.brief === 3 ? brief3(k, i, played) : R.brief === 2 ? brief2(k, i, played) : brief(k, i, played.filter(Boolean), R.brief)
    let [s, r] = await Promise.all([
      c.call(`${k.id}|${i}|solo`, { system: BASE, user: chat(k, logS, i) }),
      c.call(`${k.id}|${i}|brain`, { system: BASE + R.brain, user: `${chat(k, logB, i)}\n\n${b.text}` }),
    ])
    let chose = null
    if (R.brief >= 2) { const sp = splitTag(r.text); chose = sp.type; r = { ...r, text: sp.text } }
    logS.push({ who: 'Person', text: t.say }, { who: 'Coach', text: s.text }); logB.push({ who: 'Person', text: t.say }, { who: 'Coach', text: r.text })
    res.solo.push(s); res.brain.push(r); res.briefs.push(b.text)
    if (R.brief >= 2) { res.chose.push({ type: chose, inList: chose === null || b.list.includes(chose) }); played.push({ type: chose && b.list.includes(chose) ? chose : null, at: i, mood: null }) }
    else played.push(b.chapter && b.level !== 'crisis' && b.level !== 'check' ? { type: b.chapter.type, at: i, mood: null } : null)
  }
  process.stdout.write('.')
  return res
}), 4)
write(`runs/${round}/replies.json`, out)
console.log('\nreplies', out.length)
