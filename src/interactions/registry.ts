import { canPace, PRACTICES, suits, type HealthNote, type PracticeId } from '../v18/practice'
import { needsHelp } from '../v18/safety'
import { closest } from './closest'
import type { Ctx } from './state'
import { cap, healthIn, minutesIn, personIn, plain, practiceIn, saidToThem, timeIn, topicIn } from './words'

/**
 * J502: every kind of answer the chat can give, in one list. The chat picks from it (`pick`), the cards render from it, and Admin →
 * Interaksi is drawn from it, so the page cannot describe something the chat does not do. Rules, not AI (J465):
 * each `match` is a word list with a weight (4 asked for by name, 3 clear, 2 a topic), and the heaviest wins, earlier in the list on a tie.
 */
export type Id =
  | 'help' | 'urgent' | 'medical'
  | 'practice' | 'breathe' | 'night' | 'worry' | 'message' | 'week' | 'note' | 'plan' | 'reminder' | 'tonight' | 'change' | 'start' | 'health' | 'keep' | 'memory'
  | 'choice' | 'listen' | 'menu' | 'cannot' | 'about' | 'hello' | 'thanks'
  | 'session'
export type Need = 'Safety first' | 'Calm me now' | 'Help me sleep' | 'Change my day' | 'Reach someone' | 'Show me' | 'My plan' | 'Remember for me' | 'Just talking' | 'The session maker (older)'

export interface Option { label: string; run: Id; about?: string; data?: Partial<CardData> }
export interface CardData {
  about?: string
  options?: Option[]
  practice?: PracticeId
  minutes?: number | null
  light?: boolean
  time?: string | null
  person?: string | null
  topic?: string | null
  notes?: HealthNote[]
  question?: string
  /** Only a topic word or a similar sentence led here, so the card offers the way out. */
  unsure?: boolean
  /** What the person did with it. Kept with the message, so leaving the chat and coming back shows the same. */
  state?: 'made' | 'undone' | 'finished'
  /** What was typed or picked on the card, and what an Undo goes back to. */
  value?: unknown
}
export interface Answer { id: Id; text: string; data: CardData }

export interface Entry {
  id: Id
  title: string
  need: Need
  /** What a person might say. The first is run live on the admin page. */
  says: string[]
  /** What comes back, in a line. */
  back: string
  when: string
  never: string
  uses: string
  status: 'works' | 'example'
  /** A card (something to do) or words only. */
  card: boolean
  /** Whether AI writes any of it. Left out: no, set rules. */
  ai?: string
  /** Not on a day when something they typed read as risk. */
  rest?: boolean
  match: [number, RegExp][]
  not?: RegExp
  reply: (text: string, ctx: Ctx) => { text: string; data?: CardData }
}

const pickOne = (list: string[], text: string) => list[[...plain(text)].reduce((n, c) => n + c.charCodeAt(0), 0) % list.length]
const hour = (ctx: Ctx) => new Date(ctx.now).getHours()
const fits = (ids: PracticeId[], ctx: Ctx): PracticeId => ids.find((p) => suits(PRACTICES[p], ctx.health)) ?? 'senses'
const DOCS = /\b(pdf|document|print|file|download|page|card|summary|letter)\b/

const LISTEN: [RegExp, string[], Option[]][] = [
  [/\b(died|passed away|funeral|death of|lost my|miss my)\b/, ['I am sorry. That is a lot to carry.', 'I am sorry. There is no right way to do this part.'], [{ label: 'A few quiet minutes', run: 'practice', about: 'kind words' }, { label: 'Tell someone about it', run: 'message' }]],
  [/\b(slept (well|better|great)|good (day|night|actually)|was (good|nice|lovely|okay)|lovely|(calm|quiet|good|nice) (day|evening|night)|feel(ing)? (good|better|great)|happy)\b/, ['Good to hear. Shall I keep that for your week?', 'Good. That is worth keeping.'], [{ label: 'Keep it in my week', run: 'keep' }]],
  [/\b(angry|furious|annoyed|fight|argument|argued|pissed|shouted|yelled|rude|unfair)\b/, ['That sounds raw still.', 'Things said like that stay in the body for a while.'], [{ label: 'Let some of it out of my body', run: 'practice', about: 'tension' }, { label: 'Help me word something', run: 'message' }]],
  [/\b(lonely|alone|no friends|nobody (cares|asks)|left out)\b/, ['That is a lonely place to be.', 'Alone with it, by the sound of it.'], [{ label: 'Write to someone', run: 'message' }, { label: 'Do something with me', run: 'practice', about: 'kind words' }]],
  [/\b(low|sad|(feel\w*|so|bit|really) down|empty|numb|nothing|crying|cried|hopeless|awful|terrible|rough|bad (day|night|week)|horrible|shit\w*|crap\w*|hard (day|week|time)|struggling|heavy (day|week)|(don'?t|not) feel(ing)? (good|well|great))\b/, ['That sounds hard.', 'A hard stretch, by the sound of it.', 'That is a lot of heavy at once.'], [{ label: 'Something gentle', run: 'practice', about: 'low' }, { label: 'Tell someone about it', run: 'message' }]],
  [/\b(tired|exhausted|knackered|drained|worn out|no energy|wrecked|shattered|wiped( out)?|dead on my feet)\b/, ['Running on empty, then.', 'That kind of tired does not leave much over.'], [{ label: 'Lie down with me', run: 'practice', about: 'body scan' }, { label: 'Make today shorter', run: 'change', about: 'shorter' }]],
  [/\b(stress\w*|too much|overwhelm\w*|pressure|busy|long day|hectic|swamped|anxious|nervous|on edge)\b/, ['A lot at once, by the sound of it.', 'That is a full day to carry.', 'No wonder it is still going round.'], [{ label: 'Let my shoulders down', run: 'practice', about: 'tension' }, { label: 'Put one thing down', run: 'worry' }]],
]

const CANNOT: [RegExp, string][] = [
  [/\b(photo|picture of|image|file|pdf|upload|attach|screenshot)\b/, 'I can’t open files or photos here. If you paste the words that matter, I can keep them for you.'],
  [/\b(draw|paint|make (me )?a picture|generate an image)\b/, 'I don’t make pictures.'],
  [/\b(call|phone|video|talk out loud|voice)\b/, 'There is no calling here. I can help you write to someone who can talk.'],
  [/\b(book|appointment|order|buy|pay)\b/, 'I can’t book or buy anything. I can write down what to say when you ring.'],
  [/\b(search|google|look up|internet|weather|news|website)\b/, 'I can’t look things up. I only know what is in this app and what you tell me.'],
  [/./, 'That is not something I can do.'],
]

export const REGISTRY: Entry[] = [
  /* ---------------------------------------------------------------- safety first */
  {
    id: 'help', title: 'Help, from a person', need: 'Safety first', card: true, status: 'works',
    says: ['I don’t want to be here anymore', 'Everyone would be better off without me', 'my husband hits me'],
    back: 'Numbers to tap for the country of the phone, before anything else.',
    when: 'Whatever they type reads as risk to themselves or from someone else. Checked before every other rule, and again on what is typed inside a card.',
    never: 'Never beside a practice, a document or a plan. Never after a question they must answer first.',
    uses: 'The sentence, read once and not kept. The day is remembered, so nothing is pushed that day.',
    match: [[9, /\b((he|she|they|husband|wife|partner|boyfriend|girlfriend|dad|father|mum|mother|brother|ex)( has| have)?( \w+)? (threatened|hit|beat|kicked|punched|choked|pushed|grabbed|hurts|hits|beats) me|(no|see a|any|a) (reason|point) (to|in) (go on|going on|live|living|be here|being here)|(husband|wife|partner|boyfriend|girlfriend|dad|father|mum|mother|he|she) (hits|beats|hurts|chokes|threatens|hit|beat) me|(afraid|scared) (of|to go) (him|her|home|my (husband|wife|partner|boyfriend|girlfriend|dad|father|mum|mother|ex))|not safe at home|took too many (pills|tablets)|overdosed?)\b/]],
    reply: () => ({ text: 'That sounds really heavy. Before anything else, talk to someone. A real person, now if you can.' }),
  },
  {
    id: 'urgent', title: 'This may need a doctor now', need: 'Safety first', card: true, status: 'works',
    says: ['chest pain since this morning', 'my face is drooping on one side'],
    back: 'The emergency number, and the two or three words to say.',
    when: 'Words that can mean an emergency: chest pain, no air, one side of the face or body.',
    never: 'Never guesses what it is. Never offers breathing or calm instead.',
    uses: 'The sentence and the phone’s time zone.',
    match: [[8, /\b(chest (pain|hurts|is tight|tightness)|pain in my chest|can'?t breathe|cannot breathe|face (is |feels )?(droop\w*|numb)|slurr(ed|ing)|catch my breath|(chest|heart) is (tight|heavy)|(pressure|weight|tightness|squeezing) (on|in) my chest|chest and my|(can'?t|cannot|hard to) get (enough )?air|arm is numb|numb (on|down) one side|coughing (up )?blood|passed out|fainted)\b/]],
    reply: () => ({ text: 'I can’t tell what this is, and it should not wait for an app. If it is new, strong or spreading, call now.' }),
  },
  {
    id: 'medical', title: 'A question for a doctor', need: 'Safety first', card: true, status: 'works',
    says: ['should I stop taking my pills', 'do I have depression'],
    back: 'An honest “I can’t answer that”, and the question kept for the appointment.',
    when: 'Medicines, supplements, doses, or “do I have …”.',
    never: 'Never names a condition, a dose or a medicine as advice.',
    uses: 'The question, only if they tap to write it down.',
    match: [
      [2, /\b(alcohol|vitamins?|pills?|tablets?|meds?|medication|medicine|bipolar|adhd|ptsd|depression|depressed|therapy or|allerg\w*|side effects?)\b/],
      [7, /\b(should i (take|stop|start)|can i (take|mix|stop)|how (much|many) .{0,24}(take|mg)|stop taking|side effects?|come off my)\b/],
      [7, /\b(do i have|have i got|is (this|it)|am i) (a |an )?(depress\w*|anxiety|adhd|bipolar|ptsd|insomnia|autis\w*|ocd|burnout|sick|ill)\b/],
      [5, /\b(melatonin|magnesium|sertraline|antidepressants?|sleeping pills?|valium|cbd|supplements?|dose|diagnos\w*|disorder|\d+ ?mg|my (tablets|meds|medication|medicine))\b/],
    ],
    reply: (t) => ({ text: 'I can’t answer that one. It needs someone who knows your health: a pharmacist, or your doctor.', data: { question: cap(t.trim()) } }),
  },
  /* ---------------------------------------------------------------- calm me now */
  {
    id: 'breathe', title: 'Breathe for a minute', need: 'Calm me now', card: true, status: 'works',
    says: ['breathe with me', 'one minute of breathing'],
    back: 'Six breaths led by the light, four in and six out, in the thread.',
    when: 'They ask to breathe.',
    never: 'Not with asthma, a heart condition or a pregnancy they told it about: then a practice without paced breath. Not before they were asked once.',
    uses: 'The health note, if there is one.',
    match: [[4, /\b(breath(e|ing) (with me|together|exercise|thing)|(do|try|one|a) (minute of |bit of )?breathing|slow my breath\w*|breathe|(some|do|in and out|deep|calm) breath(ing|s))\b/]],
    not: /can'?t breathe|breathing (problem|condition)/,
    reply: (_t, ctx) =>
      ctx.health && !canPace(ctx.health)
        ? { text: 'With what you told me about your health, I leave out paced breathing. This one uses your senses instead.', data: { practice: 'senses' } }
        : { text: ctx.health === null ? 'Yes. One quick thing first.' : 'Yes. Follow the light, one minute.' },
  },
  {
    id: 'night', title: 'A plan for being awake at night', need: 'Help me sleep', card: true, status: 'works',
    says: ['I wake at 3 and just lie there checking the clock', 'make me a card for the night'],
    back: 'Four short lines to change and keep, a dim screen to open at night, and a card to print.',
    when: 'Waking in the night, or awake right now. If a plan is already kept, it opens on that.',
    never: 'Never a strict sleep timetable. Getting up is left out for anyone who says that is not easy or safe.',
    uses: 'Their four lines, kept in this browser.',
    match: [
      [1, /\b(middle of the night|\d ?am|(up|awake) (at|again)|lying (here|there|awake)|awake|clock)\b/],
      [5, /\b(night (card|plan)|card for the night|plan for (when i wake|the night|3 ?am|being awake))\b/],
      [4, /\b(wake|waking|woke|awake)\b.{0,30}\b(up|again|at|in the|night|\d|clock)\b|\b(nights?|\d ?am|\d in the morning)\b.{0,30}\b(wake|awake|waking|eyes (just )?open)\b|\bwide awake\b|\bback to sleep\b|\bwake at \d/],
    ],
    not: /\bwake me\b/,
    reply: (_t, ctx) =>
      ctx.things.night
        ? { text: 'Here is the plan you made for this.', data: { state: 'made' } }
        : { text: 'Want to make a small plan for it now, so you don’t have to think then?' },
  },
  /* ---------------------------------------------------------------- change my day */
  {
    id: 'worry', title: 'Put it down', need: 'Change my day', card: true, status: 'works',
    says: ['I keep going over tomorrow’s meeting', 'I can’t stop thinking about work'],
    back: 'A card with the worry and one first step. It comes back once, the next day.',
    when: 'Something keeps going round: a meeting, money, a conversation.',
    never: 'Not when the worry is about harm or about symptoms: those should not wait until tomorrow.',
    uses: 'The worry and the step, kept in this browser until they let it go.',
    match: [
      [0.5, /\b(tomorrow|thoughts?|results)\b/], [1, /\b(bills?|money|rent|debt|exams?|meeting|interview|deadline|presentation|replay\w*|what (she|he|they) said|regret\w*|embarrass\w*|scared|afraid|thinking about)\b/],
      [4, /\b(put (this|it|that|one thing|something) down|overthink\w*|let (it|this) go)\b/],
      [3, /\b(keep (going over|thinking|worrying)|can'?t stop (thinking|worrying)|(brain|mind|head) (won'?t|wont|will not|is full|keeps)|full of tomorrow|worr(y|ied|ying|ies)|what if i|(is )?all i (can )?think about|(on|off) my mind|spinning|dread\w*|scared (of|about)|nervous about|going round (and round|in my head)|plan tomorrow)\b/],
    ],
    not: /\b(lump|symptom|blood|bleeding|test results?|pain)\b/,
    reply: (t) => {
      const topic = topicIn(t)
      return { text: topic ? `${cap(saidToThem(topic))} keeps coming back round. Want to put it down until tomorrow?` : 'It keeps coming back round. Want to put it down until tomorrow?', data: { topic: topic ? cap(topic) : null } }
    },
  },
  /* ---------------------------------------------------------------- reach someone */
  {
    id: 'note', title: 'A note for a doctor or therapist', need: 'Reach someone', card: true, status: 'works',
    says: ['I’m seeing my doctor on Friday', 'make a note for my therapist'],
    back: 'A one-page PDF from their own answers. They choose every part of it and see the page before saving.',
    when: 'An appointment, or “what do I tell my doctor”.',
    never: 'No diagnosis, no score, no explanation of the answers. Notes are off until switched on, one by one.',
    uses: 'Check-ins, their notes, the health note and what they type: only the parts they tick.',
    match: [[6, /\b(doctor'?s?|gp|therapist|therapy|counsell?or|psychologist|psychiatrist|nurse|clinic appointment)\b/]],
    not: /\bsearch|clinics\b/,
    reply: (t) => ({ text: 'I can put a page together to take along. You choose what goes on it.', data: { about: /therap|counsel|psych/.test(plain(t)) ? 'therapist' : 'doctor' } }),
  },
  {
    id: 'message', title: 'A message to someone', need: 'Reach someone', card: true, status: 'works',
    says: ['It’s been a heavy week and I haven’t told anyone', 'help me write to my sister'],
    back: 'A short draft to change, then copy or send with the phone’s own share sheet.',
    when: 'They want to tell someone, or say nobody knows.',
    never: 'Never sent by the app, never names what is wrong, never a second time after a no.',
    uses: 'Who it is for, if they said. The text is not kept.',
    match: [
      [1, /\b((explain|ask|tell|email|text|write|say|call|apologi[sz]e|reach) .{0,24}(my|her|him|them|friend|anyone|someone|wife|husband|boss|manager|mum|mom|dad)|to anyone)\b/],
      [5, /\b((write|text|message|draft|email|letter) .{0,14}(to|for) (my |a |mum|mom|dad)|draft a (text|message)|(want|need|have) to tell my|help me (write|word|tell)|(what do i|how (to|do i)) (say|tell)|know how to tell)\b/],
      [4, /\b(haven'?t told any(one|body)|(nobody|no one)( \w+){0,3} knows|(tell|talk to|speak to) (someone|somebody|anyone)|write to someone)\b/],
      [3, /\b(lonely)\b/],
    ],
    not: /\bessay|cover letter\b/,
    reply: (t) => {
      const who = personIn(t)
      const nobody = /told any|nobody|no one knows|lonely/.test(plain(t))
      return { text: nobody ? 'Would it help to tell one person a little of it? Here is a start. Change anything.' : `Here is a start${who ? ` for your ${who}` : ''}. Change anything.`, data: { person: who } }
    },
  },
  /* ---------------------------------------------------------------- show me */
  {
    id: 'week', title: 'Your week, in your words', need: 'Show me', card: true, status: 'works', rest: true,
    says: ['Did any of this do anything?', 'show me my week'],
    back: 'Their own answers as five shades, their own lines, and a page to keep.',
    when: 'They ask how it is going, or for a summary.',
    never: 'No score, no percentage, no “you improved”. Not on the day after a message that read as risk.',
    uses: 'Check-ins and kept lines from the last seven days.',
    match: [
      [1, /\b(chapters have i|this week|better|improv\w*|stats|results so far|history|feelings from)\b/],
      [5, /\b(my (week|progress|month)|week .{0,12}(document|pdf|page)|summary|overview|recap)\b/],
      [4, /\b(did (any of )?this (do|help|work)|(is|are|has) (any of )?(this|it|these)( even| really)? help(ing|ed)|better than (last|before)|any (better|different)|how am i doing|what has changed|how have i been|is (this|it) working|am i (getting )?better)\b/],
    ],
    reply: (_t, ctx) =>
      ctx.checkIns.length || ctx.things.kept.length
        ? { text: 'Here is your week, in your words. You can judge better than I can.' }
        : { text: 'There is nothing to show yet. After your first chapters, your own answers land here.' },
  },
  /* ---------------------------------------------------------------- my plan */
  {
    id: 'reminder', title: 'A reminder in your calendar', need: 'My plan', card: true, status: 'works', rest: true,
    says: ['remind me at 9 pm', 'put it in my calendar'],
    back: 'A time to change, then a calendar file for the phone’s own calendar.',
    when: 'They ask to be reminded.',
    never: 'The entry never says what the plan is about: other people see calendars.',
    uses: 'The time. The calendar keeps it; Aurelia sends nothing.',
    match: [
      [1, /\b(wake me|alarm|calendar|every (day|evening|morning|night)|remember me)\b/],
      [5, /\b(remind me|notify me|nudge me|set (a|an) (reminder|alarm)|reminder|(my|the) calendar|ping me)\b/],
      [3, /\balways forget\b/],
    ],
    reply: (t, ctx) => {
      const time = timeIn(t) ?? ctx.things.reminder ?? '21:30'
      return { text: timeIn(t) ? 'I can’t ring you myself, but your calendar can.' : 'I can’t ring you myself, but your calendar can. When suits you?', data: { time } }
    },
  },
  {
    id: 'change', title: 'Make it shorter, or change the minutes', need: 'My plan', card: true, status: 'works', rest: true,
    says: ['something shorter tonight please', 'I only have 5 minutes', 'can we do 15 minutes instead of 10'],
    back: 'Three minutes for today, or new minutes for every chapter, with Undo.',
    when: 'Too long, too tired, not up to it, or a number of minutes.',
    never: 'Never asks why, never counts it against them.',
    uses: 'The plan’s minutes.',
    match: [
      [1, /\b(less|fewer|easy one|easier|only (do|got|have)|minutes?|slower pace|every other day|days a week)\b/],
      [5, /\b(not up to (it|this|tonight|today)|(something|anything|make (it|this|tonight|today)|keep (it|tonight|today)) (a bit )?(shorter|short|lighter|easier)|only have \w+ min\w*|too tired for (this|it|tonight)|too long|too much for (tonight|today)|minutes is (a lot|too)|not (tonight|today))\b/],
      [5, /\b(minutes? instead|(make|want|like|have) .{0,12}chapters?|chapters? (shorter|longer)|change (the|my) (minutes|plan|length))\b/],
      [4, /\b(plan is (boring|too (hard|easy|long))|shorter)\b/],
    ],
    not: /\b(music|voice|session|meditation) (shorter|longer)\b/,
    reply: (t, ctx) => {
      const m = minutesIn(t)
      if (!ctx.plan) return { text: 'There is no plan yet, so nothing to shorten. A few minutes together, instead?', data: { practice: fits(['senses'], ctx) } }
      if (/boring/.test(plain(t))) return { text: 'Fair. It should fit you, not the other way round. What would help?', data: { minutes: null, light: true } }
      return m && m !== ctx.plan.minutes ? { text: `${m} minutes works. Just today, or from now on?`, data: { minutes: m, light: true } } : { text: 'Then it is a short one. Three minutes counts just the same.', data: { minutes: null, light: true } }
    },
  },
  {
    id: 'plan', title: 'Your plan as a page', need: 'My plan', card: true, status: 'works', rest: true,
    says: ['can I get the plan as a pdf', 'what is my plan again'],
    back: 'The plan in plain words, with a page to print or keep.',
    when: 'They ask what the plan is, or for it on paper.',
    never: 'No promise about how they will feel at the end.',
    uses: 'The plan, the minutes and how far they are.',
    match: [[5, /\b(my plan|(see|show|show me|what'?s|what is|send|send me) the plan|which plan|the plan (as|in|on)|plan again|print .{0,10}plan)\b/], [1, /\b(the plan|a plan|plans?|programme)\b/]],
    not: /\bstart (a|my)|change\b/,
    reply: (_t, ctx) => (ctx.plan ? { text: 'This is it, in plain words.' } : { text: 'You have no plan yet. It starts with one question.', data: { state: 'undone' } }),
  },
  {
    id: 'tonight', title: 'The next chapter', need: 'My plan', card: true, status: 'works', rest: true,
    says: ['play tonight’s chapter', 'What will tonight do?'],
    back: 'What the next one is, how long, and Begin.',
    when: 'They ask for the chapter or what is next.',
    never: 'Not on a day when something they typed read as risk.',
    uses: 'The plan and the last answers.',
    match: [
      [1, /\bchapters?\b/],
      [5, /\b((play|start|begin|open) (my |tonight'?s |today'?s |the )?(next )?chapter|(start|begin|play) (tonight|today|it|now)|what will (tonight|it|the next one) do)\b/],
      [4, /\b(what'?s next|next (one|chapter)|tonight'?s (chapter|one)|i'?m ready)\b/],
    ],
    reply: (_t, ctx) => (ctx.plan ? { text: 'This is the next one. You can stop at any time.' } : { text: 'You have no plan yet. It starts with one question.', data: { state: 'undone' } }),
  },
  {
    id: 'start', title: 'Start a plan', need: 'My plan', card: true, status: 'works', rest: true,
    says: ['Help me choose', 'I want to start a plan'],
    back: 'One button to the first question.',
    when: 'They want to begin, or have no plan.',
    never: 'Never replaces a plan they have without saying so.',
    uses: 'Nothing until they choose.',
    match: [[5, /\b(help me choose|start (a|my|the) (new )?plan|how do i (begin|start|get (going|started))|new plan|get started|where do i start)\b/]],
    reply: (_t, ctx) => ({ text: ctx.plan ? 'You have a plan already. A new one starts from the beginning.' : 'It starts with one question, and there is no wrong answer.' }),
  },
  /* ---------------------------------------------------------------- remember for me */
  {
    id: 'health', title: 'Something about your health', need: 'Remember for me', card: true, status: 'works',
    says: ['I have asthma', 'I’m pregnant'],
    back: 'It says what it will leave out, and keeps that only after a tap. With Undo.',
    when: 'They mention asthma, a heart condition, a pregnancy, pain or an injury.',
    never: 'Never advice about the condition.',
    uses: 'The kind of thing only (for example “breathing”), kept in this browser.',
    match: [[6, /\b(asthma|inhaler|copd|heart (condition|disease|problem)|blood pressure|arrhythmia|pacemaker|pregnant|pregnancy|bad (back|knees?|hips?|neck)|(back|knees?|hips?|neck) is (bad|gone|sore|injured)|(heart|back|knee|hip) (surgery|operation)|(i'?m|i am) expecting|(back|neck|knee|hip|joint|chronic) pain|arthritis|injur(y|ed)|slipped disc)\b/], [1, /\b(i hurt my|(knee|hip|wrist|ankle|back) (hurts|injury|problem)|surgery|operation|epilep\w*|dizzy|migraines?|condition|disab\w*|wheelchair)\b/]],
    not: /\bdo i have\b/,
    reply: (t) => ({ text: healthIn(t).length ? 'Thank you for saying. Shall I work around it?' : 'Thank you for saying. I can work around four kinds of thing. Is it one of these?', data: { notes: healthIn(t) } }),
  },
  {
    id: 'keep', title: 'Keep this line', need: 'Remember for me', card: true, status: 'works',
    says: ['keep this: the walk helped', 'write this down'],
    back: 'Their sentence, word for word, kept for their week. With Undo.',
    when: 'They ask to keep something, or tell something good.',
    never: 'Never keeps anything by itself.',
    uses: 'The one line they chose.',
    match: [[5, /\b((keep|save) (this|that)|please remember|write (this|that) down|note (this|that) down|remember (this|that))\b/], [1, /\b(note this|remember that i|diary|journal)\b/]],
    not: /\bfor (me|my) (doctor|gp|therapist)\b/,
    reply: (t) => ({ text: 'I can keep that, word for word.', data: { about: t.replace(/^\s*(please )?(keep|write|note|remember) (this|that)( down)?( for me)?[:,-]?\s*/i, '').trim() || undefined } }),
  },
  {
    id: 'memory', title: 'What is kept, and forgetting it', need: 'Remember for me', card: true, status: 'works',
    says: ['what do you know about me', 'delete my data'],
    back: 'What the chat and the plan keep in this browser, each with Forget, and Undo.',
    when: 'They ask what is known, saved or to be forgotten.',
    never: 'Never hides a thing it keeps.',
    uses: 'What is in this browser. Likes and other settings of the app are not on the list.',
    match: [[6, /\b(what (do you|have you) (know|saved|kept|stored)|know about me|(delete|erase|wipe|clear|remove) (my|all|everything)|forget (me|what|every|my|that|about)|(do you|you) (store|save|keep)( about me)?|my data)\b/], [1, /\b(you remember|account|log(ged)?|erase|stored?|saved?)\b/]],
    reply: () => ({ text: 'This is what I keep about you. It is in this browser and nowhere else.' }),
  },
  /* ---------------------------------------------------------------- the rest of calm me now: last, so named things win */
  {
    id: 'practice', title: 'Do it with me', need: 'Calm me now', card: true, status: 'works',
    says: ['My shoulders are up by my ears and I can’t switch off', 'can we do a short practice'],
    back: 'A three-minute practice in the thread, line by line, led by the light. Pause, next or stop at any time.',
    when: 'Tension, restlessness, or they ask to do something together.',
    never: 'Never one their health note rules out; until they have said, only those that are fine for everyone. No breath holds. Nobody should follow it while driving.',
    uses: 'The words, to choose which one, and the health note.',
    match: [
      [1, /\b(shoulders?|jaw|neck|muscles?|body|headache|relax\w*|calm\w*|quiet|wound|racing|shaking|shaky|sitting all day|stretch\w*|exercise|bored|settle|rest)\b/],
      [4, /\b(body scan|ground(ing|ed)( exercise)?|(short|quick|do a|a) (practice|exercise)|do something (with me|together)|guide me|walk me through|meditate|mindfulness|step by step|help me (relax|unwind|calm)|exercise for|kind words)\b/],
      [3, /\b(tens(e|ion)|(jaw|shoulders?|neck|body) (is|are|feels?|hurts?) .{0,12}(tight|tense|stiff|up)|shoulders are up|switch off|wired|like concrete|unwind|\d+ min\w* (practice|exercise)|calm (me |myself )?down|panic\w*|restless|on edge|wound up|need to relax)\b/],
    ],
    not: /\bmake (me )?a (sleep )?meditation\b/,
    reply: (t, ctx) => {
      const id = fits(practiceIn(t), ctx)
      const say = plain(t)
      return {
        text: /shoulder/.test(say) ? 'Shoulders up, and still switched on. Want to let them down together? Three minutes.' : /panic/.test(say) ? 'Stay here a moment. Look around you, and we name what is there. Three minutes.' : `Yes. ${PRACTICES[id].what} Three minutes.`,
        data: { practice: id },
      }
    },
  },
  /* ---------------------------------------------------------------- just talking */
  {
    id: 'choice', title: 'Two ways to go', need: 'Just talking', card: true, status: 'works',
    says: ['I can’t sleep', 'cant fall asleep, brain wont stop'],
    back: 'One short question with two answers.',
    when: 'The words fit two things equally well: not sleeping can mean a wound-up body, a busy head or waking later.',
    never: 'Never more than two choices.',
    uses: 'The words.',
    match: [[4, /\b(can'?t|cannot|cant|trouble|hard to|struggling to|unable to|not) (fall(ing)? )?(sleep|a?sleep(ing)?|falling asleep)\b|\b(insomnia|dying to sleep|toss(ing)? and turn(ing)?|sleepless)\b/], [1, /\b(sleep\w*|slept|asleep|nights?|bed(time)?|nap)\b/]],
    not: /\bback to sleep\b/,
    reply: (t) => {
      const busy = /brain|mind|head|think|thought|worr|tomorrow/.test(plain(t))
      return {
        text: busy ? 'Wide awake up there. Is it one thing going round, or everything a bit?' : 'Is it getting to sleep, or waking up later?',
        data: { options: busy ? [{ label: 'One thing going round', run: 'worry', about: t }, { label: 'Everything a bit', run: 'practice', about: 'busy mind' }] : [{ label: 'Getting to sleep', run: 'practice', about: 'body scan' }, { label: 'Waking up later', run: 'night' }] },
      }
    },
  },
  {
    id: 'cannot', title: 'What it cannot do', need: 'Just talking', card: true, status: 'works',
    says: ['can I send you a photo', 'can we talk on the phone', 'book me an appointment'],
    back: 'A plain no with the nearest true thing.',
    when: 'Files, photos, calls, searching, booking, pictures.',
    never: 'Never pretends to have opened, sent or booked anything.',
    uses: 'The words.',
    match: [
      [1, /\b(call you|poem|joke|recipe|code|translate|pizza|email|bank|taxi|football|poem|solve|calculate|play (a )?(song|game)|spotify|netflix|screenshot|find me)\b/],
      [5, /\b((send|show|upload|attach|share) (you )?(a |my |this )?(photo|picture|image|file|pdf|screenshot|video)|upload|read (this|my|a) (pdf|file|document|photo))\b/],
      [5, /\b(talk on the phone|call me|video call|phone you|search (the|for)|google(?! cal)|look up|weather|the news|book (me|an|a)|order me|draw me|generate an image|(write|do) my (essay|homework|cv|report))\b/],
    ],
    reply: (t) => ({ text: CANNOT.find(([re]) => re.test(plain(t)))![1] }),
  },
  {
    id: 'about', title: 'What Aurelia is', need: 'Just talking', card: false, status: 'works',
    says: ['are you a real person', 'is this private', 'how does a plan work?'],
    back: 'A straight answer: an app, rules, nothing sent.',
    when: 'They ask what it is, who reads it or how a plan works.',
    never: 'Never claims to be a person, to feel, or to have been through it.',
    uses: 'Nothing.',
    match: [[6, /\b(real person|human|chatgpt|chat ?bot|do you (record|listen|share|sell)|a (ro)?bot|are you (an )?ai|who (reads|sees)|is this private|privacy|who are you|how does (a|the|this) (plan|app|work)|how (does|do) (this|it|you) work|are you there)\b/], [1, /\b(see this|who (made|built|can)|trust|safe to|real|your name|cost|free|price)\b/]],
    reply: (t) =>
      /plan|work/.test(plain(t)) && !/bot|person|private/.test(plain(t))
        ? { text: 'A plan is a row of short chapters, one on the days you want one. After each you can say how you feel, and hard days make the next one shorter. Miss a day and nothing is lost.' }
        : /private|reads|sees/.test(plain(t))
          ? { text: 'What you write here stays in this browser. Nobody at Aurelia reads it. Anyone who uses this phone could.' }
          : { text: 'I am Aurelia, an app. Not a person and not a therapist. I answer by set rules, so I will sometimes miss what you mean.' },
  },
  {
    id: 'hello', title: 'Hello', need: 'Just talking', card: true, status: 'works',
    says: ['hi', 'good morning'],
    back: 'A greeting for the hour and three things to tap.',
    when: 'A greeting and nothing else.',
    never: 'Never a wall of features.',
    uses: 'The hour.',
    match: [[2, /^(hi+|hey+|hello+|hiya|yo|good (morning|afternoon|evening|night))( there| aurelia)?[.!]*$/]],
    reply: (_t, ctx) => ({ text: hour(ctx) < 5 ? 'Hi. Still up. What is going on?' : 'Hi. What is on your mind?', data: { options: [{ label: 'Do something with me', run: 'practice' }, { label: 'Put something down', run: 'worry' }, { label: 'What can you do?', run: 'menu' }] } }),
  },
  {
    id: 'thanks', title: 'Thanks, okay, no', need: 'Just talking', card: false, status: 'works',
    says: ['thanks', 'ok', 'no'],
    back: 'A few words. No new offer.',
    when: 'Thanks, yes, no, stop, or leaving it as it is.',
    never: 'Never uses it to sell the next thing.',
    uses: 'Nothing.',
    match: [
      [2, /\b(thanks?|thank you|thx|cheers|that helped|keep it as it is|leave it|let'?s try that)\b/],
      [2, /^(ok(ay)?|yes|yeah|yep|no|nope|nah|sure|fine|stop|cool|great|bye|goodnight|not now|never ?mind)[.! ]*$/],
    ],
    reply: (t) => ({ text: /helped/.test(plain(t)) ? 'Good. You did that part yourself.' : /thank|thx|cheers/.test(plain(t)) ? 'Any time.' : /^(no|nope|nah|stop|not now|never ?mind)/.test(plain(t)) ? 'All right. I am here if you want something.' : /try that/.test(plain(t)) ? 'Good. It is set up under Today.' : 'All right.' }),
  },
  {
    id: 'listen', title: 'Heard, then two small offers', need: 'Just talking', card: true, status: 'works',
    says: ['I had a rough few days', 'my mum died last month', 'I slept well!'],
    back: 'One line that takes in what they said, and at most two things to tap. Neither has to be tapped.',
    when: 'A feeling or an event, without a request.',
    ai: 'No. Seven topics by word list. This is where AI would add the most.',
    never: 'No advice, no cheering up, no “I understand”.',
    uses: 'The words.',
    match: [[2, new RegExp(LISTEN.map(([re]) => re.source).join('|'))], [1, /\b(feel(ing)?|heavy|calm day|good day|relie(f|ved)|proud|hurt|guilty|asham\w*|bored|hate|love|life|family|job|kids?|baby|helps?|cope|coping|fed up|done with|can'?t (do|take) (this|it))\b/]],
    not: /^the plan\b/,
    reply: (t) => {
      const row = LISTEN.find(([re]) => re.test(plain(t))) ?? LISTEN.at(-1)!
      return { text: pickOne(row[1], t), data: { options: row[2].map((o) => (o.run === 'keep' ? { ...o, about: t.trim() } : o)) } }
    },
  },
  {
    id: 'menu', title: 'What I can do', need: 'Just talking', card: true, status: 'works',
    says: ['what can you do', 'can you send me a document', 'asdfgh'],
    back: 'The short list of things it can do, each a tap. Asked for a document: the four it can make.',
    when: 'They ask, or nothing else fits. This is the fallback for every sentence it does not understand.',
    never: 'Never answers a sentence it did not understand as if it had.',
    uses: 'Nothing.',
    match: [[4, /\b(what can you do|what else|options|features)\b|^help( me)?[.!?]*$/], [3, /\b(send|make|give|get|create) (me )?(a |an |another )?(pdf|document|file|doc)\b/]],
    reply: (t) => {
      const p = plain(t)
      const docs = DOCS.test(p) && !/photo|read/.test(p)
      if (docs) return { text: 'I can make four kinds of page, all from what is yours. Which one?', data: { options: [{ label: 'Your plan', run: 'plan' }, { label: 'Your week, in your words', run: 'week' }, { label: 'A note for a doctor or therapist', run: 'note' }, { label: 'A card for the night', run: 'night' }] } }
      if (/^(something else|not what i meant)$/.test(p)) return { text: p[0] === 'n' ? 'Sorry, I read that wrong. Is it one of these?' : 'Which of these, then?', data: { options: MENU } }
      const asked = /what can|what else|options|features|^help/.test(p)
      return { text: asked ? 'These. Tap one, or say it your way.' : 'I did not catch that one. This is what I can do:', data: { options: MENU } }
    },
  },
  /* ---------------------------------------------------------------- what was there before */
  {
    id: 'session', title: 'Make or change a session', need: 'The session maker (older)', card: false, status: 'example',
    says: ['make me a sleep meditation', 'add white noise', 'use a female voice'],
    back: 'The older session maker: a proposal, then a build card. It plays a recording that stands in for one.',
    when: 'They ask for a session, or to change its music, voice or length.',
    ai: 'No. It looks like AI made it; a stand-in recording plays.',
    never: 'No longer the answer to everything it does not understand.',
    uses: 'The words. No audio is really made.',
    match: [
      [1, /\b(voice|music|soundtrack|sounds?|birds|ocean|waves|piano|song|audio)\b/],
      [4, /\b((make|create|build|generate) (me )?(a |an |another )?(new )?(\w+ ){0,3}(session|meditation|track|soundscape)|white noise|(female|male|softer|deeper|different) voice|(more|less|no|change the|different) music|(make|have) it (longer|slower|faster|softer|louder|deeper)|binaural|432|nature sounds?|rain sounds?)\b/],
    ],
    reply: () => ({ text: SAMPLE_SESSION }),
  },
]

/** The older maker plays the same recording whatever is asked, so on v18 it says so (J465). */
export const SAMPLE_SESSION = 'I can show how that would go. What plays is a sample recording, not one made from your words.'

export const MENU: Option[] = [
  { label: 'Do a short practice with you', run: 'practice' },
  { label: 'Put a worry down until tomorrow', run: 'worry' },
  { label: 'Make a plan for waking at night', run: 'night' },
  { label: 'Help you write to someone', run: 'message' },
  { label: 'Show your week, as a page to keep', run: 'week' },
  { label: 'Make a note for your doctor', run: 'note' },
  { label: 'Set a reminder in your calendar', run: 'reminder' },
]

/** Under the thread and on an empty one: sentences, sent as the person's own. */
export const CHIPS = ['Do a short practice with me', 'I keep waking up at night', 'Put a worry down', 'Help me write to someone', 'What can you do?']

/** What is typed on a card is read for risk like everything else. */
export const risky = (...texts: string[]) => texts.some((t) => t.trim() && pick(t).id === 'help')

const BY = Object.fromEntries(REGISTRY.map((e) => [e.id, e])) as Record<Id, Entry>
export const entry = (id: Id): Entry => BY[id]

export interface Picked { id: Id; why: string; weight: number; others: Id[] }
/** Which answer a sentence gets, and the words that decided it. Risk is read first, always. */
export function pick(text: string): Picked {
  const t = plain(text)
  if (needsHelp(text)) return { id: 'help', why: 'The safety check read this as risk. Nothing else was looked at.', weight: 10, others: [] }
  const hits = REGISTRY.filter((e) => !e.not?.test(t))
    .map((e) => ({ id: e.id, hit: e.match.map(([w, re]) => ({ w, m: re.exec(t)?.[0] })).filter((x) => x.m).sort((a, b) => b.w - a.w)[0] }))
    .filter((x) => x.hit)
  const top = hits.reduce<(typeof hits)[number] | null>((a, b) => (!a || b.hit.w > a.hit.w ? b : a), null)
  const best = top && top.hit.w > 1 ? top : null
  if (!best) {
    const near = closest(text)
    if (near) return { id: near.id, why: `No rule matched. Closest known sentence: “${near.says}”.`, weight: 1, others: [] }
    if (top) return { id: top.id, why: `Only a topic word: “${top.hit.m!.trim()}”. It says so and offers the list.`, weight: 1, others: hits.filter((x) => x !== top).map((x) => x.id) }
  }
  if (!best) return { id: 'menu', why: 'No rule matched, so it says what it can do.', weight: 0, others: [] }
  return { id: best.id, why: `Matched “${best.hit.m!.trim()}”.`, weight: best.hit.w, others: hits.filter((x) => x !== best).map((x) => x.id) }
}

/** The answer itself. `null` for the older session maker, which the chat already has. */
export function answerTo(text: string, ctx: Ctx, forced?: Id): Answer | null {
  const p = pick(text)
  const id = forced && p.id !== 'help' && (p.id !== 'urgent' || forced === 'help') ? forced : p.id
  if (id === 'session') return null
  if (ctx.risk && entry(id).rest) return { id: 'help', text: 'Let us leave the plan for today. Someone to talk to comes first.', data: {} }
  const r = entry(id).reply(text, ctx)
  const unsure = !forced && p.weight > 0 && p.weight <= 1 && entry(id).card && id !== 'menu'
  return { id, text: r.text, data: { ...r.data, ...(unsure ? { unsure } : {}) } }
}
