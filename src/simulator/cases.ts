/**
 * The cases /simulator steps through. Every number is read from the one model
 * the admin uses (chapters, StateFlips, cost, Coach Planner, Audience CNN
 * clusters, the B2B2C journeys); nothing here is typed in. The people are
 * simulated: nothing is measured on real users yet.
 */
import { chaptersFor, flipTime, livePlan, mediaCostAt, sleepTime, chapterTotals, SLEEP_FLIP_ID, type FlipTime } from '../admin/data/chapters'
import { total } from '../admin/data/costModel'
import { exampleScript, parseLine } from '../admin/data/exampleScript'
import { audienceClusters } from '../admin/data/audienceCnn'
import { clusterFlips } from '../admin/data/personasV5'
import { flipNumbers, stateFlipById, type StateFlip } from '../admin/data/stateFlips'
import { BAD_NIGHT, BAD_SCORE, GOOD_SCORE, LAYER_TEXT, MARKERS, sleepScore, type Layer } from '../admin/data/stateFlipSleep'
import { journeys } from '../admin/data/b2b2cReport'
import type { Concept, EdgeId, NodeId } from './system'

/* ------------------------------------------------------------------ Types */

export interface Chip {
  text: string
  tone: Concept
}

export type Screen =
  | { kind: 'invite'; org: string; title: string; body: string; cta: string }
  | { kind: 'question'; progress: string; question: string; options: string[]; chosen: number }
  | { kind: 'path'; title: string; chapters: number; days: number; layers: { layer: Layer; chapters: number }[] }
  | { kind: 'building'; chapter: number; items: { label: string; value: string }[] }
  | { kind: 'player'; chapter: number; title: string; minutes: number; line: string; elapsed: number }
  | { kind: 'checkin'; question: string; face: 1 | 2 | 3 | 4 | 5; result: string }
  | { kind: 'progress'; title: string; score: number; start: number; points: number[]; note: string }
  | { kind: 'plan'; title: string; rows: { label: string; detail: string; tag?: 'repeat' | 'new' | 'done' }[]; note: string }
  | { kind: 'report'; title: string; rows: { label: string; value: string }[]; note: string }

export interface SimStep {
  id: string
  title: string
  /** What the person does or sees, one sentence. */
  person: string
  /** What Aurelia processes, one sentence. */
  inside: string
  nodes: NodeId[]
  edges: EdgeId[]
  chips: Chip[]
  screen: Screen
  /** Day of the journey (1 = the first day), when it applies. */
  day: number | null
  score: number | null
}

export interface SimCase {
  id: 'sleep' | 'stress' | 'b2b2c' | 'replan'
  tab: string
  title: string
  who: string
  /** Audience CNN cluster the person belongs to. */
  cluster: { name: string; segment: string; type: string; business: string }
  flip: { id: string; title: string; bad: string; good: string }
  start: number
  steps: SimStep[]
  end: {
    score: number
    chapters: number
    days: number
    listens: number
    cost: number
    headline: string
    learned: string[]
    /** The cohort the numbers come from. */
    basis: string
  }
}

/* ---------------------------------------------------------------- Helpers */

const r1 = (x: number) => Math.round(x * 10) / 10
export const money = (x: number) => `$${x.toFixed(2)}`
const costOf = (t: FlipTime) => t.rows.reduce((s, r) => s + total(mediaCostAt(r.minutes)), 0)
/** The day a chapter is first heard, from the model's listening schedule. */
export const dayOf = (t: FlipTime, chapter: number) => t.schedule.find((d) => d.sittings.some((s) => s.chapter === chapter && s.listen === 1))?.day ?? null
const layerCounts = (t: FlipTime) => (['mood', 'habit', 'skill'] as Layer[]).map((layer) => ({ layer, chapters: t.byLayer[layer].chapters })).filter((x) => x.chapters > 0)
const spoken = (line: string) => parseLine(line).filter((p) => p.kind === 'text').map((p) => (p as { text: string }).text).join(' ').replace(/\s+/g, ' ').trim()

function clusterOf(name: string) {
  const c = audienceClusters().find((x) => x.name === name)!
  return { name: c.name, segment: c.segment, type: c.type, business: c.ours.business }
}

function flipOf(f: StateFlip) {
  return { id: f.id, title: f.title, bad: f.bad, good: f.good }
}

/** What a chapter's prompt asks for at each stage. */
const STAGE_AIM: Record<Layer, string> = {
  mood: 'short, calming chapters that lift the mood tonight',
  habit: 'a small routine to practise every day',
  skill: 'a skill to practise until it holds on a hard day',
}

const BUILD_EDGES: EdgeId[] = ['prompt>brief', 'brief>llm', 'brief>tts', 'brief>music', 'brief>image', 'llm>assembly', 'tts>assembly', 'music>assembly', 'image>assembly']
const BUILD_NODES: NodeId[] = ['prompt', 'brief', 'llm', 'tts', 'music', 'image', 'assembly']

/* ------------------------------------------------------------------ Sleep */

function sleepCase(): SimCase {
  const flip = stateFlipById(SLEEP_FLIP_ID)!
  const ch = chaptersFor(SLEEP_FLIP_ID)
  const time = sleepTime()
  const totals = chapterTotals()
  const nums = flipNumbers(flip)
  const c1 = ch[0]
  const c7 = ch[6]
  const x = ch.find((c) => c.reaches === 'X')!
  const y = ch.find((c) => c.reaches === 'Y')!
  const z = ch.find((c) => c.reaches === 'Z')!
  const lead = (c: (typeof ch)[number]) => c.layers.script.akps[0].name
  const script = exampleScript()
  const practise = script.phases.find((p) => p.phase === 'practise')!
  const start = sleepScore(BAD_NIGHT)
  const clusterName = 'Sleep Optimization Seekers'
  const pick = clusterFlips().get(clusterName)!
  const ms = (id: 'X' | 'Y' | 'Z') => flip.milestones.find((m) => m.id === id)!
  const trail = (upTo: number) => [start, ...ch.slice(0, upTo).map((c) => c.scoreAfter)]
  const listensY = time.rows.find((r) => r.chapter === y.number)!.listens
  const evening1 = time.schedule[0].sittings.filter((x) => x.listen === 1)
  const eveningMin = time.schedule[0].minutes
  const after1 = ch[evening1.length - 1]

  const steps: SimStep[] = [
    {
      id: 'onboard',
      title: 'Four questions about last night',
      person: `She answers four questions about last night: ${BAD_NIGHT.latency} minutes to fall asleep, ${BAD_NIGHT.wakings} wakings, ${BAD_NIGHT.hours} hours, feeling ${BAD_NIGHT.energy} of 5.`,
      inside: `Each answer is worth 25 points. Together they give a sleep score of ${start} out of 100, the bad state.`,
      nodes: ['onboarding', 'context'],
      edges: ['onboarding>context'],
      chips: [{ text: `sleep score ${start}`, tone: 'score' }, { text: `target ${GOOD_SCORE}`, tone: 'score' }],
      screen: { kind: 'question', progress: '1 of 4', question: MARKERS[0].question, options: ['Under 15 minutes', '15–30 minutes', '30–60 minutes', 'Over an hour'], chosen: 2 },
      day: null,
      score: start,
    },
    {
      id: 'select',
      title: 'Aurelia picks the change she needs',
      person: 'She sees her path: from bad sleep to good sleep, in short chapters.',
      inside: `Her answers place her in the cluster “${clusterName}”. Its StateFlip is ${pick.primary.title}: start ${start}, the flip at ${GOOD_SCORE}.`,
      nodes: ['context', 'stateflip', 'path'],
      edges: ['context>stateflip', 'stateflip>path'],
      chips: [{ text: clusterName, tone: 'definition' }, { text: flip.title, tone: 'stateflip' }, { text: `${time.chapters} chapters · ${time.days} days`, tone: 'chapter' }],
      screen: { kind: 'path', title: flip.title, chapters: time.chapters, days: time.days, layers: layerCounts(time) },
      day: null,
      score: start,
    },
    {
      id: 'build1',
      title: 'Chapter 1 is written and produced',
      person: 'She waits a few seconds while her first chapter is made.',
      inside: `The path chooses the lead technique, ${lead(c1)}. The script prompt fills its slots and one production brief goes to four AI suppliers.`,
      nodes: ['path', ...BUILD_NODES],
      edges: ['path>prompt', ...BUILD_EDGES],
      chips: [{ text: `lead AKP: ${lead(c1)}`, tone: 'akp' }, { text: `${c1.minutes} min`, tone: 'chapter' }, { text: `${money(c1.totalCost)} per chapter`, tone: 'chapter' }],
      screen: { kind: 'building', chapter: 1, items: [{ label: 'Script', value: lead(c1) }, { label: 'Voice', value: c1.layers.voice.akps[0].name }, { label: 'Music', value: c1.layers.music.akps[0].name }, { label: 'Cover', value: c1.layers.image.akps[0].name }] },
      day: 1,
      score: start,
    },
    {
      id: 'play1',
      title: 'She listens in bed',
      person: `A ${c1.minutes}-minute first chapter in a slow voice over slowing music, then ${evening1.length - 1} more: ${eveningMin} minutes on the first evening.`,
      inside: 'Assembly mixes voice, music and cover into one audio chapter and delivers it to her phone.',
      nodes: ['assembly', 'delivery'],
      edges: ['assembly>delivery'],
      chips: [{ text: `chapter 1 · ${c1.minutes} min`, tone: 'chapter' }, { text: `voice: ${c1.layers.voice.akps[0].name}`, tone: 'akp' }],
      screen: { kind: 'player', chapter: 1, title: lead(c1), minutes: c1.minutes, line: 'Let your breath slow down on its own. Nothing to fix tonight.', elapsed: 0.35 },
      day: 1,
      score: start,
    },
    {
      id: 'check1',
      title: 'The morning check-in',
      person: 'The next morning she answers the same four questions in about 20 seconds.',
      inside: `After the first evening her score moves from ${start} to ${r1(after1.scoreAfter)}. The Coach Planner compares it with the prediction and keeps the plan.`,
      nodes: ['delivery', 'checkin', 'score', 'planner'],
      edges: ['delivery>checkin', 'checkin>score', 'score>planner'],
      chips: [{ text: `score ${r1(after1.scoreAfter)} (+${r1(after1.scoreAfter - start)})`, tone: 'score' }, { text: 'on track', tone: 'score' }],
      screen: { kind: 'checkin', question: 'How rested do you feel this morning?', face: 2, result: `Sleep score ${r1(after1.scoreAfter)}` },
      day: 2,
      score: r1(after1.scoreAfter),
    },
    {
      id: 'ch7',
      title: `Chapter 7: the same technique, one step further`,
      person: `By chapter 7 the chapters build on what she has practised: “${spoken(practise.lines[0])}”`,
      inside: `At a score of ${r1(c7.scoreBefore)}, still in the ${LAYER_TEXT[c7.causalLayer].name.toLowerCase()} stage, the planner keeps the lead on ${lead(c7)}. Script, voice, music and cover cost ${money(c7.totalCost)} together.`,
      nodes: ['planner', 'path', ...BUILD_NODES, 'delivery'],
      edges: ['planner>path', 'path>prompt', ...BUILD_EDGES, 'assembly>delivery'],
      chips: [{ text: `score ${r1(c7.scoreBefore)}`, tone: 'score' }, { text: `stage X at ${ms('X').threshold}`, tone: 'score' }, { text: `lead AKP: ${lead(c7)}`, tone: 'akp' }, { text: `${money(c7.totalCost)} per chapter`, tone: 'chapter' }],
      screen: { kind: 'player', chapter: 7, title: lead(c7), minutes: c7.minutes, line: spoken(practise.lines[1]), elapsed: 0.42 },
      day: dayOf(time, 7),
      score: r1(c7.scoreBefore),
    },
    {
      id: 'x',
      title: `Step X: ${ms('X').title.toLowerCase()}`,
      person: `After chapter ${x.number} her score passes ${ms('X').threshold}. ${ms('X').what}`,
      inside: `The score crosses X, so the path moves from mood chapters to habit chapters: longer, and each one heard twice.`,
      nodes: ['checkin', 'score', 'planner', 'path'],
      edges: ['checkin>score', 'score>planner', 'planner>path'],
      chips: [{ text: `score ${r1(x.scoreAfter)}`, tone: 'score' }, { text: 'mood → habit', tone: 'akp' }, { text: `${ch.find((c) => c.causalLayer === 'habit')!.minutes} min chapters`, tone: 'chapter' }],
      screen: { kind: 'progress', title: 'Your sleep', score: r1(x.scoreAfter), start, points: trail(x.number), note: `Step X reached after ${x.number} chapters` },
      day: dayOf(time, x.number),
      score: r1(x.scoreAfter),
    },
    {
      id: 'y',
      title: `Step Y: ${ms('Y').title.toLowerCase()}`,
      person: `Her plan shows each habit chapter twice, the second the next night. ${ms('Y').what}`,
      inside: `Habit chapters get ${listensY} listens: a routine is practised, not heard once. Re-listens make no new content, so they cost listening time, not AI time.`,
      nodes: ['planner', 'path', 'delivery', 'checkin', 'score'],
      edges: ['planner>path', 'delivery>checkin', 'checkin>score', 'score>planner'],
      chips: [{ text: `score ${r1(y.scoreAfter)}`, tone: 'score' }, { text: `${listensY} listens per chapter`, tone: 'chapter' }, { text: `lead AKP: ${lead(y)}`, tone: 'akp' }],
      screen: {
        kind: 'plan',
        title: 'This week',
        rows: [
          { label: `Chapter ${y.number - 1}`, detail: `${y.minutes} min · second listen`, tag: 'done' },
          { label: `Chapter ${y.number}`, detail: `${y.minutes} min · first listen`, tag: 'new' },
          { label: `Chapter ${y.number}`, detail: `${y.minutes} min · second listen`, tag: 'repeat' },
          { label: `Chapter ${y.number + 1}`, detail: `${ch[y.number].minutes} min · skill stage begins`, tag: 'new' },
        ],
        note: 'Predicted by Aurelia’s model; updates with each check-in.',
      },
      day: dayOf(time, y.number),
      score: r1(y.scoreAfter),
    },
    {
      id: 'z',
      title: 'The StateFlip: good sleep',
      person: `After chapter ${z.number} her score reaches ${r1(z.scoreAfter)}. ${ms('Z').what}`,
      inside: 'The flip is recorded. Analytics learns which techniques moved people like her; in future, the tournament lets the best variant win.',
      nodes: ['checkin', 'score', 'analytics', 'tournament'],
      edges: ['checkin>score', 'score>analytics', 'analytics>tournament'],
      chips: [{ text: `score ${r1(z.scoreAfter)}`, tone: 'score' }, { text: `${time.chapters} chapters · ${time.days} days`, tone: 'chapter' }, { text: `${money(totals.oneJourney)} in AI`, tone: 'chapter' }],
      screen: { kind: 'progress', title: 'Your sleep', score: r1(z.scoreAfter), start, points: trail(z.number), note: 'Good sleep: the StateFlip' },
      day: time.days,
      score: r1(z.scoreAfter),
    },
  ]

  return {
    id: 'sleep',
    tab: 'Sleep',
    title: 'Bad sleep to good sleep',
    who: 'A woman who lies awake most nights and wakes tired.',
    cluster: clusterOf(clusterName),
    flip: flipOf(flip),
    start,
    steps,
    end: {
      score: r1(z.scoreAfter),
      chapters: time.chapters,
      days: time.days,
      listens: time.listens,
      cost: totals.oneJourney,
      headline: `From ${start} to ${r1(z.scoreAfter)} in ${time.chapters} chapters over ${time.days} days, for ${money(totals.oneJourney)} of AI production.`,
      learned: [
        `Chapters cost ${money(totals.minCost)} to ${money(totals.maxCost)} each; voice is the biggest share.`,
        `Across everyone who starts, about ${Math.round(nums.meanChance * 100)}% are modelled to reach the flip, so the cost per StateFlip reached is ${money(totals.costPerFlip)}.`,
        'Which lead technique moved her score most at each stage, the signal the tournament will use.',
      ],
      basis: `Modelled on the ${nums.group} simulated people with a sleep StateFlip, from the worst start (${BAD_SCORE}).`,
    },
  }
}

/* -------------------------------------------------- Stress, from a cohort */

interface CohortOpts {
  id: 'stress' | 'b2b2c'
  tab: string
  title: string
  who: string
  flipId: string
  clusterName: string
  pronoun: 'She' | 'He'
}

function cohortParts(o: CohortOpts) {
  const flip = stateFlipById(o.flipId)!
  const nums = flipNumbers(flip)
  const time = flipTime(nums.medianChapters)
  const cost = costOf(time)
  const start = r1(time.start)
  const first = time.rows[0]
  const last = time.rows[time.rows.length - 1]
  const method = flip.need.label.replace(/\s*\(.*\)$/, '')
  const firstCost = total(mediaCostAt(first.minutes))
  const crosses = (m: 'X' | 'Y' | 'Z') => time.rows.find((r) => r.scoreBefore < flip.milestones.find((x) => x.id === m)!.threshold && r.scoreAfter >= flip.milestones.find((x) => x.id === m)!.threshold)
  return { flip, nums, time, cost, start, first, last, method, firstCost, crosses }
}

function cohortSteps(o: CohortOpts, p: ReturnType<typeof cohortParts>, invite: boolean): SimStep[] {
  const { flip, time, start, first, last, method, firstCost } = p
  const pr = o.pronoun
  const her = pr === 'She' ? 'her' : 'his'
  const points = [start, ...time.rows.map((r) => r1(r.scoreAfter))]
  const mid = time.rows[Math.floor(time.rows.length / 2)]
  const marker = flip.measure.markers[0]
  const y = p.crosses('Y')
  return [
    {
      id: 'onboard',
      title: 'Four questions about the last week',
      person: `${pr} answers four short questions, starting with: “${marker.question}”`,
      inside: `The answers give a score of ${start} out of 100 for ${flip.bad.toLowerCase()}, and the Wellness Identity notes what ${pr.toLowerCase()} prefers and can manage.`,
      nodes: invite ? ['partner', 'onboarding', 'context'] : ['onboarding', 'context'],
      edges: invite ? ['partner>onboarding', 'onboarding>context'] : ['onboarding>context'],
      chips: [{ text: `score ${start}`, tone: 'score' }, { text: o.clusterName, tone: 'definition' }],
      screen: { kind: 'question', progress: '1 of 4', question: marker.question, options: ['0–1 days', '2–4 days', '5–7 days'], chosen: 1 },
      day: null,
      score: start,
    },
    {
      id: 'select',
      title: 'The StateFlip and its path',
      person: `${pr} sees ${her} path: ${flip.title.toLowerCase()}, about ${time.chapters} chapters.`,
      inside: `The cluster “${o.clusterName}” points to the StateFlip ${flip.title}. The path draws on the method ${method}.`,
      nodes: ['context', 'stateflip', 'path'],
      edges: ['context>stateflip', 'stateflip>path'],
      chips: [{ text: flip.title, tone: 'stateflip' }, { text: method, tone: 'akp' }, { text: `${time.chapters} chapters · ${time.days} days`, tone: 'chapter' }],
      screen: { kind: 'path', title: flip.title, chapters: time.chapters, days: time.days, layers: layerCounts(time) },
      day: null,
      score: start,
    },
    {
      id: 'build1',
      title: 'Chapter 1, made for this person',
      person: `${pr} gets a short first chapter of ${first.minutes} minutes, a first taste.`,
      inside: `${pr} starts in the ${LAYER_TEXT[first.layer].name.toLowerCase()} stage, so the prompt asks for ${STAGE_AIM[first.layer]}. One brief, four suppliers, one assembled chapter.`,
      nodes: ['path', ...BUILD_NODES, 'delivery'],
      edges: ['path>prompt', ...BUILD_EDGES, 'assembly>delivery'],
      chips: [{ text: `${LAYER_TEXT[first.layer].name} stage`, tone: 'akp' }, { text: `${first.minutes} min`, tone: 'chapter' }, { text: `${money(firstCost)} per chapter`, tone: 'chapter' }],
      screen: { kind: 'player', chapter: 1, title: method, minutes: first.minutes, line: 'Notice where the day is still sitting in your body. Let it be there, and breathe out slowly.', elapsed: 0.3 },
      day: 1,
      score: start,
    },
    {
      id: 'check',
      title: 'Check-ins steer every next chapter',
      person: `After each chapter ${pr.toLowerCase()} taps how ${pr.toLowerCase()} feels; halfway, ${her} score is ${r1(mid.scoreAfter)}.`,
      inside: `Each check-in updates the score and the Coach Planner re-plans the rest at ${her} own pace.${y ? ` Step Y, a routine that helps, comes at chapter ${y.chapter}.` : ''}`,
      nodes: ['delivery', 'checkin', 'score', 'planner', 'path'],
      edges: ['delivery>checkin', 'checkin>score', 'score>planner', 'planner>path'],
      chips: [{ text: `score ${r1(mid.scoreAfter)}`, tone: 'score' }, { text: `chapter ${mid.chapter} of ${time.chapters}`, tone: 'chapter' }],
      screen: { kind: 'progress', title: flip.good, score: r1(mid.scoreAfter), start, points: points.slice(0, mid.chapter + 1), note: `Chapter ${mid.chapter} of about ${time.chapters}` },
      day: dayOf(time, mid.chapter),
      score: r1(mid.scoreAfter),
    },
    {
      id: 'flip',
      title: `The StateFlip: ${flip.good.toLowerCase()}`,
      person: `After chapter ${last.chapter} ${her} score reaches ${r1(last.scoreAfter)}. ${flip.milestones.find((m) => m.id === 'Z')!.what}`,
      inside: 'The flip is recorded, and analytics adds what worked for this cluster to what the next person like this gets.',
      nodes: ['checkin', 'score', 'analytics', 'tournament'],
      edges: ['checkin>score', 'score>analytics', 'analytics>tournament'],
      chips: [{ text: `score ${r1(last.scoreAfter)}`, tone: 'score' }, { text: `${time.chapters} chapters · ${time.days} days`, tone: 'chapter' }, { text: `${money(p.cost)} in AI`, tone: 'chapter' }],
      screen: { kind: 'progress', title: flip.good, score: r1(last.scoreAfter), start, points, note: 'The StateFlip' },
      day: time.days,
      score: r1(last.scoreAfter),
    },
  ]
}

function stressCase(): SimCase {
  const o: CohortOpts = { id: 'stress', tab: 'Stress', title: 'Persistent stress to tranquility', who: 'A man who carries work stress home every evening.', flipId: 'SF-EMO-11', clusterName: 'Stress Relief Seekers', pronoun: 'He' }
  const p = cohortParts(o)
  return {
    id: o.id, tab: o.tab, title: o.title, who: o.who,
    cluster: clusterOf(o.clusterName),
    flip: flipOf(p.flip),
    start: p.start,
    steps: cohortSteps(o, p, false),
    end: {
      score: r1(p.last.scoreAfter), chapters: p.time.chapters, days: p.time.days, listens: p.time.listens, cost: p.cost,
      headline: `From ${p.start} to ${r1(p.last.scoreAfter)} in ${p.time.chapters} chapters over ${p.time.days} days, for ${money(p.cost)} of AI production.`,
      learned: [
        `The typical person here needs ${p.nums.medianChapters} chapters; about ${Math.round(p.nums.meanChance * 100)}% of starters are modelled to reach the flip.`,
        `Cost per StateFlip reached across all starters: ${money(p.nums.costPerFlip)}.`,
        'Which method moves stress fastest for this cluster, ready for the next person like him.',
      ],
      basis: `Modelled on the ${p.nums.group} simulated people with this StateFlip; the typical (median) person.`,
    },
  }
}

/* ---------------------------------------------------------------- B2B2C */

function b2b2cCase(): SimCase {
  const o: CohortOpts = { id: 'b2b2c', tab: 'Employer', title: 'An employer invites a burnt-out team', who: 'An employee whose employer offers Aurelia as a benefit.', flipId: 'SF-MEN-03', clusterName: 'Burnout Recoverers', pronoun: 'She' }
  const p = cohortParts(o)
  const team = journeys().find((j) => j.id === 'employer')!
  const st = (id: string) => team.steps.find((s) => s.id === id)!
  const sign = st('e-sign')
  const report = st('e-report')
  const base = cohortSteps(o, p, true)
  const steps: SimStep[] = [
    {
      id: 'buy',
      title: 'The employer buys seats',
      person: `HR ${sign.sees.replace(/^Buy\b/, 'buys')}.`,
      inside: `The employer pays, so price stops being the person’s problem. Among simulated buyers, ${sign.drop!.text}.`,
      nodes: ['partner'],
      edges: [],
      chips: [{ text: 'B2B2C: the employer pays', tone: 'person' }, { text: `simulated buyers: ${sign.drop!.text}`, tone: 'person' }],
      screen: { kind: 'report', title: 'Team plan', rows: [{ label: 'Seats', value: '5–200' }, { label: 'Payment', value: 'Card, online' }, { label: 'Sales call', value: 'None' }], note: 'Self-serve team plan for small employers' },
      day: null,
      score: null,
    },
    {
      id: 'invite',
      title: 'An invite link reaches the employee',
      person: 'She opens the link from HR. It is free to her and private.',
      inside: 'The invite carries the partner, not the person’s data: her answers and check-ins are never shared with the employer.',
      nodes: ['partner', 'onboarding'],
      edges: ['partner>onboarding'],
      chips: [{ text: 'free to the employee', tone: 'person' }, { text: 'private by design', tone: 'person' }],
      screen: { kind: 'invite', org: 'Your employer', title: 'Your team has Aurelia', body: 'Personal audio sessions for stress and recovery, paid for by your employer. What you share stays with you.', cta: 'Start' },
      day: null,
      score: null,
    },
    ...base,
    {
      id: 'report',
      title: 'The employer sees counts, never feelings',
      person: 'HR sees how many joined, are active and came back.',
      inside: report.explain,
      nodes: ['score', 'analytics', 'partner'],
      edges: ['score>analytics'],
      chips: [{ text: 'groups of 10 or more', tone: 'person' }, { text: 'no scores, no feelings', tone: 'person' }],
      screen: { kind: 'report', title: 'Team report', rows: [{ label: 'Joined', value: 'Count' }, { label: 'Active this month', value: 'Count' }, { label: 'Back after 30 days', value: 'Count' }], note: 'Shown only for groups of 10 or more' },
      day: null,
      score: null,
    },
  ]
  return {
    id: o.id, tab: o.tab, title: o.title, who: o.who,
    cluster: clusterOf(o.clusterName),
    flip: flipOf(p.flip),
    start: p.start,
    steps,
    end: {
      score: r1(p.last.scoreAfter), chapters: p.time.chapters, days: p.time.days, listens: p.time.listens, cost: p.cost,
      headline: `From ${p.start} to ${r1(p.last.scoreAfter)} in ${p.time.chapters} chapters over ${p.time.days} days, for ${money(p.cost)} of AI production, paid by the employer.`,
      learned: [
        `About ${Math.round(p.nums.meanChance * 100)}% of starters are modelled to reach the flip; cost per StateFlip reached is ${money(p.nums.costPerFlip)}.`,
        'The employer renews on proof of use, from counts only.',
        'What helps burnout in a work setting, by cluster, never by named person.',
      ],
      basis: `Modelled on the ${p.nums.group} simulated people with this StateFlip; the typical (median) person.`,
    },
  }
}

/* ----------------------------------------------------- A check-in goes worse */

/** The check-ins of the re-plan case: four mornings that feel worse than expected (face 2 of 5). */
export const WORSE_CHECKINS = Array.from({ length: 4 }, () => ({ feeling: 2, helped: true }))

function replanCase(): SimCase {
  const s = sleepCase()
  const flip = stateFlipById(SLEEP_FLIP_ID)!
  const lp = livePlan(0, WORSE_CHECKINS, { sleep: true })
  const before = lp.original
  const now = lp.now
  const costBefore = costOf(before)
  const costNow = costOf(now)
  const next = lp.chaptersDone + 1
  const steps: SimStep[] = [
    { ...s.steps[0] },
    { ...s.steps[2], id: 'build', title: 'The first chapters go out as planned' },
    {
      id: 'worse',
      title: 'Four hard mornings',
      person: `Four mornings in a row she taps the second-worst face. After ${lp.chaptersDone} chapters her score is ${lp.actual}, not the predicted ${r1(lp.predicted)}.`,
      inside: `Each check-in moves the score by the model’s uplift times the face. Her pace is ×${lp.pace.toFixed(2)} of the prediction: behind.`,
      nodes: ['delivery', 'checkin', 'score'],
      edges: ['delivery>checkin', 'checkin>score'],
      chips: [{ text: `score ${lp.actual}`, tone: 'score' }, { text: `predicted ${r1(lp.predicted)}`, tone: 'score' }, { text: `pace ×${lp.pace.toFixed(2)}`, tone: 'score' }],
      screen: { kind: 'checkin', question: 'How do you feel now?', face: 2, result: `Sleep score ${lp.actual}` },
      day: WORSE_CHECKINS.length,
      score: lp.actual,
    },
    {
      id: 'replan',
      title: 'The Coach Planner re-plans',
      person: `Her plan changes: chapter ${next} is heard one more time, and the path ahead is longer and gentler.`,
      inside: `The rest of the path is re-planned from her real score at her own pace: ${before.chapters} → ${now.chapters} chapters, ${before.days} → ${now.days} days.`,
      nodes: ['score', 'planner', 'path', 'prompt'],
      edges: ['score>planner', 'planner>path', 'path>prompt'],
      chips: [{ text: `${before.chapters} → ${now.chapters} chapters`, tone: 'chapter' }, { text: `+${lp.extraListens} listen of chapter ${next}`, tone: 'chapter' }, { text: `${before.days} → ${now.days} days`, tone: 'score' }],
      screen: {
        kind: 'plan',
        title: 'Your plan, updated',
        rows: [
          { label: `Chapter ${lp.chaptersDone}`, detail: 'Done', tag: 'done' },
          { label: `Chapter ${next}`, detail: 'Hear it once more tomorrow', tag: 'repeat' },
          { label: `Chapter ${next + 1}`, detail: 'Slower steps from here', tag: 'new' },
          { label: 'Goal', detail: `About ${now.days} days, was ${before.days}` },
        ],
        note: 'Re-planned from your check-ins.',
      },
      day: WORSE_CHECKINS.length + 1,
      score: lp.actual,
    },
    {
      id: 'flip',
      title: 'She still reaches the flip',
      person: `It takes longer, but after chapter ${now.chapters} her sleep is good.`,
      inside: 'Analytics records that this path needed a slower pace for her; the next person like her starts with a better prediction.',
      nodes: ['checkin', 'score', 'analytics', 'tournament'],
      edges: ['checkin>score', 'score>analytics', 'analytics>tournament'],
      chips: [{ text: `${now.chapters} chapters · ${now.days} days`, tone: 'chapter' }, { text: `${money(costNow)} in AI (was ${money(costBefore)})`, tone: 'chapter' }],
      screen: { kind: 'progress', title: 'Your sleep', score: r1(now.rows[now.rows.length - 1].scoreAfter), start: s.start, points: [s.start, ...now.rows.map((r) => r1(r.scoreAfter))], note: 'Re-planned, then good sleep' },
      day: now.days,
      score: r1(now.rows[now.rows.length - 1].scoreAfter),
    },
  ]
  return {
    id: 'replan',
    tab: 'Re-plan',
    title: 'A check-in goes worse',
    who: 'The same sleep case, with a hard first week.',
    cluster: s.cluster,
    flip: flipOf(flip),
    start: s.start,
    steps,
    end: {
      score: r1(now.rows[now.rows.length - 1].scoreAfter),
      chapters: now.chapters,
      days: now.days,
      listens: now.listens,
      cost: costNow,
      headline: `Behind after four days, re-planned, and still at the flip: ${now.chapters} chapters over ${now.days} days, for ${money(costNow)} of AI production.`,
      learned: [
        `A hard week costs ${now.chapters - before.chapters} extra chapters and ${now.days - before.days} days, not the person.`,
        `${money(costNow - costBefore)} more AI production than planned: the price of not giving up on her.`,
        'Her real pace becomes data, so the next prediction for her cluster is closer.',
      ],
      basis: s.end.basis,
    },
  }
}

let CASES: SimCase[] | undefined

/** All cases, built once. */
export function simulatorCases(): SimCase[] {
  return (CASES ??= [sleepCase(), stressCase(), b2b2cCase(), replanCase()])
}
