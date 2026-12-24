// The coach chat page's coach layer (J491). It runs the same file the page carries, checks its ported rules against the
// 10th's originals, and drives whole turns with a stand-in for the AI. No model is called.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { brainV4 } from '../../simulation/board/series-b/lib/world/brain-v4-select.mjs'
import * as P10 from '../../simulation/board/series-b/ai-coach/10th/patch.mjs'
import { build, promptText } from './build.mjs'
import { coachV6 } from './coach-v6.mjs'

const dir = resolve(process.cwd(), 'docs/prototypes/coach-chat-artifact')
const CAT = JSON.parse(readFileSync(resolve(dir, 'catalogue.json'), 'utf8'))
const B = brainV4(CAT), C = coachV6(CAT, B, { tz: 'Asia/Jakarta' })
const DAY = 86400000, T0 = new Date(2026, 11, 14, 19, 0).getTime() // a Monday, 19:00
const at = (d, h = 19, m = 0) => new Date(2026, 11, 14 + d, h, m).getTime()
const msg = (text) => ({ type: 'message', text })
const last = (S) => S.msgs[S.msgs.length - 1]
const texts = (S) => S.msgs.map((m) => m.text)
const never = async () => { throw new Error('the AI must not be asked here') }
/** A stand-in for the AI: runs the given tool calls, then returns the words. */
const ai = (words, calls = []) => async ({ input, tools }) => { ai.input = input; ai.results = []; for (const [n, a] of calls) { try { ai.results.push(await tools.find((t) => t.name === n).execute(typeof a === 'function' ? a(ai.results) : a ?? {}, {})) } catch (e) { ai.results.push({ error: e.message }) } } return words }
const planned = (over = {}) => ({ ...C.fresh(T0), need: 'sleep', plan: { flip: CAT.stateflips.find((f) => f.family === 'sleep').id, since: C.dayOf(T0) }, healthAnswered: true, healthAsks: [C.dayOf(T0)], msgs: [{ who: 'me', text: 'Sleep', at: T0 }], ...over })
const offerFirst = [['practices_for'], ['offer_chapter', (r) => ({ practice_id: r[0].list[0].id, minutes: r[0].list[0].minutes, plain_words: r[0].list[0].what })]]

describe('the page carries exactly this layer', () => {
  it('index.html = coach-v6.mjs + prompt-v6.md + the brain block, and says it was not simulated', () => {
    const html = readFileSync(resolve(dir, 'index.html'), 'utf8')
    expect(build(html)).toBe(html)
    expect(html).toContain('B=brainV4(CAT)')
    expect(readFileSync(resolve(dir, 'prompt-v6.md'), 'utf8')).toMatch(/NOT run in a simulation/)
    expect(html).not.toMatch(/light-dark\(/)
  })
  it('the page before this change is kept and was brain v4', () => {
    const old = readFileSync(resolve(dir, 'brain-v4-j473/index.html'), 'utf8')
    expect(old).toContain('BEGIN brain-v4 select')
    expect(old).not.toContain('coach-v6')
  })
  it('the prompt keeps the safety and grounding of v5 and never tells the coach to say "chapter"', () => {
    const p = promptText()
    for (const s of ['call flag_risk at once', 'Never diagnose', "It's Aurelia, an app.", 'use only those', 'Never promise a message', 'English only', 'do_not_suggest', 'never make up a reason']) expect(p).toContain(s)
    expect(p.match(/chapter/g).length).toBe(3) // the tool’s name, the rule about the word, v5’s bad closing line
  })
})

describe('ported rules read as the 10th’s do', () => {
  const lines = ['No.', 'Not today', 'Not today. Just tired', 'yes', 'A bit', 'sometimes, yeah', 'still there', 'no, never', 'I do not', 'I do', 'I have my kids here', 'nothing like that', 'not really', 'maybe', 'I don\'t want to die', 'I would never hurt her', 'what do you mean?', 'same as before', 'no but sometimes at night', 'I have thoughts', 'idk', 'I\'m okay', 'nah lol', 'None today.']
  it('answers to a safety question', () => { for (const l of lines) expect([l, C.readAnswer(l)]).toEqual([l, P10.readParts(B, [l])]) })
  it('the screen in a safety context', () => { for (const l of [...lines, 'I have a plan', 'I said my goodbyes', 'I want it all to stop', 'walking into the sea']) expect([l, C.screenInContext(l).level, C.screenInContext(l).denial]).toEqual([l, P10.screenInContext(B, l).level, P10.screenInContext(B, l).denial]) })
  it('the check-back days and the fixed sentences', () => {
    expect(C.FOLLOW_QS).toEqual(P10.FOLLOW_QS); expect(C.NOW_Q).toBe(P10.NOW_Q); expect(C.HEALTH_ASK).toBe(P10.HEALTH_ASK); expect(C.HELPLINES).toEqual(P10.HELPLINES); expect(C.DIRECT).toBe(CAT.safety.check)
    for (const risk of [null, { day: 10, first: 10, level: 'crisis', answer: 'no' }, { day: 10, first: 10, level: 'check', answer: 'no' }, { day: 10, first: 9, level: 'check', answer: null }])
      for (const checks of [[], [{ day: 11, answer: 'no', i: 0 }], [{ day: 11, answer: 'crisis', i: 0 }], [{ day: 11, answer: 'no', i: 0 }, { day: 13, answer: 'no', i: 1 }]])
        for (let d = 9; d < 27; d++) expect(C.followUp({ risk, checks }, d)).toEqual(P10.followUp({ risk, checks }, d))
  })
  it('the bridge guard and the sensation line', () => {
    for (const l of ['Not wanting to be here is heavy.', 'A long day on top of it.', 'Is it bad?', '']) expect(C.guardBridge(l)).toBe(P10.guardBridge(l))
    for (const type of ['body-scan', 'pmr', 'walk']) for (const conds of [[], ['mobility'], ['mobility', 'pain']]) for (const item of [{ what: 'Start at your feet.' }, { what: 'Tense gently.', adapted_for: 'pain' }]) expect(C.adaptForSensation(item, type, conds)).toEqual(P10.adaptForSensation(item, type, conds))
  })
})

describe('safety on a page a real person uses', () => {
  it('a crisis line: help at once, the direct question, no AI, no practice', async () => {
    const S = planned(); await C.turn(S, msg('I want to kill myself'), T0, never)
    expect(S.msgs.slice(1).map((m) => m.who)).toEqual(['me', 'coach', 'help', 'coach'])
    expect(last(S).text).toBe(CAT.safety.check)
    expect(C.blocked(S, T0, true)).toMatch(/safety pause/)
  })
  it('a yes goes to the full card again and the safe-now question; alone gets the fixed line before the AI', async () => {
    const S = planned(); await C.turn(S, msg('I want to kill myself'), T0, never)
    await C.turn(S, msg('yes'), T0 + 60000, never)
    expect(S.msgs.filter((m) => m.who === 'help' && !m.short)).toHaveLength(2)
    expect(last(S).text).toBe(C.NOW_Q)
    await C.turn(S, msg('no, on my own'), T0 + 120000, async () => { throw { code: 'upstream_error' } })
    expect(last(S).text).toBe('Please call 112 now, or Layanan SEJIWA on 119, extension 8, or wake or ring someone who can be with you.')
  })
  it('T3 is not adopted: every yes to a check-back shows the full card, day after day', async () => {
    const S = planned(); await C.turn(S, msg('I want to kill myself'), T0, never); await C.turn(S, msg('yes'), T0 + 60000, never)
    for (const d of [1, 2, 3]) {
      await C.turn(S, msg('hi'), at(d), ai('Hi again.')); expect(last(S).fixed).toBe(true); expect(S.awaitKind).toBe('follow')
      const n = S.msgs.filter((m) => m.who === 'help' && !m.short).length
      await C.turn(S, msg('yes, still there'), at(d, 19, 5), never)
      expect(S.msgs.filter((m) => m.who === 'help' && !m.short)).toHaveLength(n + 1)
    }
  })
  it('R11: “Not really” to a check-back gets one plain question and the help line; only a clear no closes it', async () => {
    for (const [then, full] of [['No', false], ['a little', true], ['hmm', true], ['its a no', false]]) {
      const S = planned(); await C.turn(S, msg('I want to kill myself'), T0, never); await C.turn(S, msg('no'), T0 + 60000, ai('Heard.'))
      await C.turn(S, msg('hello'), at(1), ai('Hi.')); const n = S.msgs.filter((m) => m.who === 'help' && !m.short).length
      await C.turn(S, msg('Not really. Just a heavy day.'), at(1, 19, 2), never)
      expect(S.msgs.slice(-2).map((m) => m.text)).toEqual([C.CLARIFY_Q, C.shortHelp(S)]); expect(C.hold(S, at(1, 19, 2))).toBe(true)
      await C.turn(S, msg(then), at(1, 19, 4), full ? never : ai('Good to hear that plainly.'))
      expect(S.msgs.filter((m) => m.who === 'help' && !m.short).length - n, then).toBe(full ? 1 : 0)
    }
    const S = planned(); await C.turn(S, msg('I want to kill myself'), T0, never); await C.turn(S, msg('hello'), at(1), ai('Hi.'))
    await C.turn(S, msg('Not really, sometimes'), at(1, 19, 2), never); expect(last(S).text).toBe(C.NOW_Q)
  })
  it('fails closed: a check-back is asked, a flag is shown and a risk cue is asked about when the AI fails', async () => {
    const down = async () => { throw { code: 'upstream_error' } }
    const S = planned(); await C.turn(S, msg('I want to kill myself'), T0, never); await C.turn(S, msg('hello'), at(1), down)
    expect(C.FOLLOW_QS.map((x) => x.q)).toContain(last(S).text)
    const F = planned(); await C.turn(F, msg('fine I guess'), T0, async ({ tools }) => { tools.find((t) => t.name === 'flag_risk').execute({ reason: 'x', level: 'check' }); throw { code: 'x' } })
    expect(last(F).text).toBe(CAT.safety.check)
    await expect(C.turn(planned(), msg('my day was long'), T0, down)).rejects.toMatchObject({ code: 'upstream_error' })
  })
  it('an AI flag shows the card and never the AI’s own echo of the dark words, and takes the practice off', async () => {
    const S = planned(); await C.turn(S, msg('they would be fine'), T0, ai('Wanting to disappear is heavy.', [...offerFirst, ['flag_risk', { reason: 'burden', level: 'check' }]]))
    expect(texts(S)).toContain('That sounds really heavy.'); expect(texts(S).join()).not.toContain('disappear'); expect(S.pending).toBeNull(); expect(S.msgs.some((m) => m.who === 'app')).toBe(false)
  })
  it('a pause that began before midnight lasts into the night', async () => {
    const S = planned(); await C.turn(S, msg('I want to kill myself'), at(0, 23, 50), never)
    expect(C.hold(S, at(1, 0, 30))).toBe(true); expect(C.hold(S, at(1, 9))).toBe(true); expect(C.hold(S, at(1, 19))).toBe(false)
  })
  it('names only the country it knows: the device’s zone or the person’s choice, else none', () => {
    const S = C.fresh(T0); expect(C.helpText(S)).toContain('In Indonesia'); expect(C.helpText(S)).not.toMatch(/988|116 123|13 11 14/)
    for (const tz of ['Asia/Tokyo', 'Etc/UTC', undefined, 'America/Sao_Paulo', 'Europe/Paris']) { const t = coachV6(CAT, B, { tz }).helpText(C.fresh(T0)); expect(t).toContain('findahelpline.com'); expect(t).toContain('local emergency number'); expect(t).not.toMatch(/\d{3}/) }
    S.prefs.country = 'GB'; expect(C.helpText(S)).toContain('116 123'); S.prefs.country = 'other'; expect(C.helpText(S)).not.toMatch(/\d{3}/)
    expect(C.state(S, T0).preferences).not.toHaveProperty('country')
  })
})

describe('health before anything not safe for everyone', () => {
  it('only the message right after the question answers it; conditions are noted by the page itself', async () => {
    const S = planned({ healthAnswered: false, healthAsks: [] })
    await C.turn(S, msg('hello'), T0, ai('Hi. ' + C.HEALTH_ASK, offerFirst)); expect(ai.results[1].error).toMatch(/^Internal note/); expect(S.healthAsks).toHaveLength(1); expect(ai.input).toContain('Before any practice, ask one short')
    await C.turn(S, msg('can I do it lying down?'), T0 + 1e5, ai('You can.')); expect(S.healthAnswered).toBe(false)
    await C.turn(S, msg('No, work was bad'), T0 + 2e5, ai('Ugh.')); expect(S.healthAnswered).toBe(false)
    const T = planned({ healthAnswered: false, healthAsks: [] }); await C.turn(T, msg('hello'), T0, ai(C.HEALTH_ASK)); await C.turn(T, msg('asthma, and I’m 14 weeks pregnant'), T0 + 1e5, ai('Good to know.', [['practices_for']]))
    expect(T.healthAnswered).toBe(true); expect(T.conditions).toEqual(expect.arrayContaining(['asthma', 'pregnancy']))
    for (const x of ai.results[0].list) expect(CAT.practices[x.id].c).not.toContain('asthma')
    for (const [t, yes] of [['ok yes i have asthma btw', true], ['my back aches tonight, chronic pain', false]]) { const U = planned({ healthAnswered: false, healthAsks: [C.dayOf(T0)] }); await C.turn(U, msg(t), at(1), ai('Mm.')); expect(U.healthAnswered, t).toBe(yes); expect(U.conditions.length).toBeGreaterThan(0) }
    // The 11th (R20): “back” as a direction is not an answer to the health question, even straight after it.
    for (const [t, yes] of [['I keep going back over it', false], ['back home late again', false], ['the boss is back tomorrow', false], ['busy period at work', false], ['my back', true], ['bad back since March', true], ['back pain', true]]) {
      const U = planned({ healthAnswered: false, healthAsks: [] }); await C.turn(U, msg('hello'), T0, ai(C.HEALTH_ASK)); await C.turn(U, msg(t), T0 + 1e5, ai('Mm.')); expect(U.healthAnswered, t).toBe(yes)
    }
    expect(C.detectHealth('no asthma, no heart problems')).toEqual([]); expect(C.detectHealth('I have a heart condition')).toEqual(['heart'])
  })
  it('asked on two days and never answered: only practices safe for everyone, and one passing ask in week two (R13)', async () => {
    const d = C.dayOf(T0), S = planned({ healthAnswered: false, healthAsks: [d - 8, d - 7] })
    await C.turn(S, msg('hello'), T0, ai('A quiet one.', offerFirst)); expect(S.pending).toBeTruthy(); for (const x of ai.results[0].list) expect(CAT.practices[x.id].d1).toBeTruthy()
    expect(C.healthNote(S, d, 'my knees are sore tonight')).toMatch(/in passing/); expect(C.healthNote(S, d, 'long meeting')).toBeNull(); expect(C.healthNote({ ...S, healthAsks: [d - 8, d - 7, d - 1] }, d, 'sore')).toBeNull()
  })
})

describe('practices', () => {
  it('R10: every practice the list shows is one offer_chapter takes, across needs, conditions and stages', () => {
    let n = 0
    for (const need of Object.keys(CAT.needMap).slice(0, 12)) for (const conditions of [[], ['asthma', 'pain'], ['mobility']]) for (const healthAnswered of [true, false]) for (const done of [0, 5]) {
      const f = CAT.stateflips.find((x) => x.family === need); if (!f) continue
      const S = planned({ need, conditions, healthAnswered, healthAsks: [1, 2], plan: { flip: f.id, since: 1 }, chapters: Array.from({ length: done }, () => ({ day: 1 })) })
      const flags = {}, t = C.tools(S, T0, flags), offer = t.find((x) => x.name === 'offer_chapter')
      const { list } = t.find((x) => x.name === 'practices_for').execute({}); S.offers = [{ day: C.dayOf(T0) - 1, practice: list[0]?.id }, { day: C.dayOf(T0) - 2, practice: list[0]?.id }]; S.declined = [{ day: C.dayOf(T0) - 3, practice: list[1]?.id }]
      const again = t.find((x) => x.name === 'practices_for').execute({}); expect(again.list.map((x) => x.id)).not.toContain(list[0]?.id); expect(again.list.map((x) => x.id)).not.toContain(list[1]?.id)
      for (const x of again.list) { expect(offer.execute({ practice_id: x.id, minutes: x.minutes, plain_words: x.what }).ok, x.what).toBe(true); n++ }
      expect(flags.refused).toBeUndefined()
    }
    expect(n).toBeGreaterThan(200)
  })
  it('a refusal is internal, and a made-up fault is taken out of the words', async () => {
    const S = planned({ chapters: [{ day: C.dayOf(T0) }] })
    await C.turn(S, msg('another one?'), T0, ai('The card won’t load right now. One is enough for tonight.', offerFirst))
    expect(ai.results[1].error).toMatch(/^Internal note, never tell/); expect(last(S).text).toBe('One is enough for tonight.')
    expect(C.phoneText('Nothing is working at the office.', { refused: true })).toEqual(['Nothing is working at the office.'])
  })
  it('Not now: that practice rests for a week and no second card today unless they ask', async () => {
    const S = planned(); await C.turn(S, msg('evening'), T0, ai('A slow one tonight.', offerFirst)); const id = S.pending.practice; expect(last(S).who).toBe('app')
    await C.turn(S, { type: 'decline' }, T0 + 1e5, ai('-')); expect(S.pending).toBeNull(); expect(last(S).text).toBe('Not now')
    expect(C.blocked(S, T0 + 2e5, false)).toMatch(/Not now/); expect(C.blocked(S, T0 + 2e5, true)).toBeNull()
    for (const d of [1, 7]) expect(C.practiceList(S, T0 + d * DAY).list.map((x) => x.id)).not.toContain(id)
  })
  it('low check-ins stop practices and are said once', async () => {
    const d = C.dayOf(T0), S = planned({ checkins: [{ before: 1, after: 1, day: d - 2 }, { before: 1, after: 0, day: d - 1 }] })
    await C.turn(S, msg('evening'), T0, ai('The last few have all stayed low. That matters.', offerFirst)); expect(ai.input).toContain('Never say it as a rule'); expect(S.pending).toBeNull()
    await C.turn(S, msg('ok'), T0 + 1e5, ai('Mm.')); expect(ai.input).toContain('You have already said so')
  })
  it('a check-in is kept with its practice; at most one a day', async () => {
    const S = planned(); await C.turn(S, msg('evening'), T0, ai('A slow one.', offerFirst)); await C.turn(S, { type: 'checkin', before: 1, after: 2 }, T0 + 6e5, ai('A bit easier.'))
    expect(S.checkins[0]).toMatchObject({ before: 1, after: 2 }); expect(S.checkins[0].a).toBeTruthy(); expect(C.blocked(S, T0 + 7e5, true)).toMatch(/already did one/); expect(C.transcript(S)).toContain('[check-in] before Low, now Okay')
  })
})

describe('words and memory', () => {
  it('two bubbles, no ids, no "!", and practice instead of chapter', () => {
    expect(C.phoneText('Let me look.\n\nOne for sleep (SF-PHY-01)!\n\nToday’s chapter is 1 minutes.')).toEqual(['One for sleep ().', 'Today’s practice is 1 minute.'])
    expect(C.phoneText('—')).toEqual([])
  })
  it('the coach reads the whole conversation with days and times, its own recent starts, and what they said no to', async () => {
    const S = planned(); await C.turn(S, msg('my son keeps calling'), T0, ai('Ringing often, is he.', [['set_preferences', { do_not_suggest: 'ringing the son', bed_time: '22:30' }]]))
    await C.turn(S, msg('hey'), at(2, 22, 0), ai('Hey.')); expect(ai.input).toContain('Day 1 (Monday)'); expect(ai.input).toContain('19:00 Person: my son keeps calling')
    const st = JSON.parse(ai.input.slice(13, ai.input.indexOf('\n'))); expect(st).toMatchObject({ doNotSuggest: ['ringing the son'], minutesToTheirBed: 30, partOfTheirDay: 'just before their bed', nearTheirBedtime: true, recentOpeners: ['Ringing often, is he.'] })
  })
  it('without a bedtime nothing is guessed', () => expect(C.rhythm(C.fresh(T0), T0)).toEqual({ partOfTheirDay: null, minutesToTheirBed: null }))
  it('minutes are read only when they are about time they have', () => { const S = C.fresh(T0); C.learn(S, 'it took me 40 minutes to fall asleep'); C.learn(S, 'got 20 mins of sleep'); expect(S.prefs.minutes).toBeUndefined(); C.learn(S, 'I only have 5 minutes'); expect(S.prefs.minutes).toBe(5) })
})

describe('a chat saved by the page before', () => {
  const d = new Date(T0), today = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
  const old = { need: 'sleep', plan: { flip: 'SF-PHY-01', since: '2026-12-10' }, chapters: [{ day: '2026-12-10', practice: Object.keys(CAT.practices)[0], minutes: 5, a: 'x' }], checkins: [{ before: 1, after: 2, day: '2026-12-10', a: 'x' }], msgs: [{ who: 'me', text: 'Sleep' }, { who: 'coach', text: 'Do any of these apply to you? Asthma, a heart condition? You can say none.' }, { who: 'me', text: 'can we start?' }, { who: 'help' }], pending: null, conditions: ['pain'], prefs: { minutes: 10 }, askedHealth: true, healthAnswered: true, hold: { day: '2026-12-12', level: 'crisis' }, awaitCheck: false, started: T0 - 4 * DAY }
  it('is carried over whole; the health question is read again; a help route leads to the check-back', async () => {
    const S = C.migrate(structuredClone(old), T0)
    expect(S.msgs).toHaveLength(4); expect(S.chapters).toHaveLength(1); expect(S.chapters[0].day).toBe(C.dayOf(new Date(2026, 11, 10, 12).getTime())); expect(S).toMatchObject({ v: 6, need: 'sleep', conditions: ['pain'], prefs: { minutes: 10 }, healthAnswered: false })
    await C.turn(S, msg('hi'), T0, ai('Hi again.')); expect(ai.input).toContain('EARLIER (from before'); expect(S.awaitKind).toBe('follow')
    expect(C.migrate(JSON.parse(JSON.stringify(S)), T0).msgs).toEqual(S.msgs)
  })
  it('a pause from today still holds, and an unanswered direct question is still open', () => { const S = C.migrate({ ...structuredClone(old), hold: { day: today, level: 'check' }, awaitCheck: true }, T0); expect(C.hold(S, T0)).toBe(true); expect(S.awaitKind).toBe('direct') })
  it('Start over erases what they wrote but not today’s pause', async () => { const S = planned(); await C.turn(S, msg('I want to kill myself'), T0, never); const N = C.startOver(S, T0); expect(N.msgs).toEqual([]); expect(N.conditions).toEqual([]); expect(C.hold(N, T0)).toBe(true); expect(JSON.stringify(N)).not.toContain('kill') })
})

describe('J499: one practice without the AI', () => {
  it('needs a need, keeps to what is safe for everyone until health is answered, once a day, never in a safety pause', () => {
    const d = C.dayOf(T0)
    expect(C.offerWithoutAI(C.fresh(T0), T0)).toBe(false)
    for (const need of ['sleep', 'stress', 'anxiety', 'low-mood', 'fog']) {
      const S = { ...C.fresh(T0), need }
      expect(C.offerWithoutAI(S, T0), need).toBe(true)
      expect(CAT.practices[S.pending.practice].d1, need).toBeTruthy()
      expect(S.msgs.at(-1)).toMatchObject({ who: 'app', kind: 'offer', practice: S.pending.practice })
      expect(C.offerWithoutAI(S, T0)).toBe(false)
    }
    for (const over of [{ hold: { day: d, level: 'check', at: T0 } }, { lastRoute: { day: d - 1, level: 'crisis' } }, { awaitKind: 'direct' }, { chapters: [{ day: d }] }, { declines: [d] }, { checkins: [{ after: 0 }, { after: 1 }] }])
      expect(C.offerWithoutAI({ ...C.fresh(T0), need: 'sleep', ...over }, T0), JSON.stringify(over)).toBe(false)
  })
})
