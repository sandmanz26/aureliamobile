import { useState } from 'react'
import { MINUTE_CHOICES } from '../../v15/kickstart'
import { HEALTH_CHOICES, LIGHT_MINUTES, PRACTICES } from '../../v18/practice'
import { clock, dayName, feelsSince, feltWord, healthWords, linesSince, noteDoc, planDoc, quietIcs, weekDoc, type NoteParts } from '../make'
import { save, SHADE } from '../paper'
import { risky } from '../registry'
import type { Forget } from '../state'
import { HealthAsk } from './practice'
import { Box, Field, Go, PaperButton, Pill, Quiet, Row, Said, Small, Tick, type CardProps } from './ui'

export function StartCard({ go, world }: CardProps) {
  return <Box name="start"><p className="text-[16px] leading-[24px]">{world.ctx.plan ? 'What you have played so far is put away with the old plan.' : 'About a minute, then the first chapter if you like.'}</p><Row><Go onClick={() => go('/start')}>Open the first question</Go></Row></Box>
}

export function TonightCard(props: CardProps) {
  const { world, begin, run } = props
  const p = world.ctx.plan
  if (!p) return <StartCard {...props} />
  const next = p.tonight ?? PRACTICES[p.practice]
  return (
    <Box name="tonight">
      <p className="text-[17px] font-medium leading-[24px]">{next.name}</p>
      <Small>{next.what} {p.tonight?.minutes ?? p.minutes} minutes.</Small>
      <Row><Go onClick={() => begin()}>Begin</Go><Quiet onClick={() => run({ label: 'Make it shorter', run: 'change' })}>Shorter</Quiet></Row>
    </Box>
  )
}

export function ChangeCard({ data, world, patch, begin }: CardProps) {
  const p = world.ctx.plan
  const before = data.value as number | undefined
  if (!p) return null
  if (data.state === 'made')
    return <Box name="change"><Said>From now on, {p.minutes} minutes.</Said><Row><Quiet onClick={() => { world.keep.minutes(before ?? 10); patch({ state: 'undone' }) }}>Undo</Quiet></Row></Box>
  const want = data.minutes ?? null
  const choices = [...new Set([LIGHT_MINUTES, ...MINUTE_CHOICES, ...(want ? [want] : [])])].sort((a, b) => a - b)
  return (
    <Box name="change">
      {data.state === 'undone' && <Said>Back to {p.minutes} minutes.</Said>}
      <Row><Go onClick={() => begin(want ?? LIGHT_MINUTES)}>{want ?? 'Three'} minutes, just today</Go></Row>
      <p className="mt-16 text-[14px] leading-[20px] text-[#6B5A49]">Or every chapter from now on (it is {p.minutes} now)</p>
      <div className="mt-8 flex flex-wrap gap-8">{choices.map((m) => <Pill key={m} on={m === p.minutes} onClick={() => { if (m === p.minutes) return; patch({ state: 'made', value: p.minutes }); world.keep.minutes(m) }}>{m} min</Pill>)}</div>
    </Box>
  )
}

export function PlanCard(props: CardProps) {
  const { world, patch, run } = props
  const p = world.ctx.plan
  if (!p) return <StartCard {...props} />
  return (
    <Box name="plan">
      <p className="text-[17px] font-medium leading-[24px]">{p.name}</p>
      <Small>{p.flip.shape.chapters} short chapters, up to six a week, {p.minutes} minutes each. {p.done === 0 ? 'None played yet.' : `${p.done} played.`} Next: {(p.tonight ?? PRACTICES[p.practice]).name.toLowerCase()}.</Small>
      <Row><PaperButton doc={() => planDoc(world.ctx)} onMade={() => patch({ state: 'made' })} /><Quiet onClick={() => run({ label: 'Change the minutes', run: 'change' })}>Change the minutes</Quiet></Row>
    </Box>
  )
}

/* ------------------------------------------------------------------ the week */
export function WeekCard(props: CardProps) {
  const { data, world, patch, run } = props
  const { ctx } = world
  const feels = feelsSince(ctx, 7)
  const lines = linesSince(ctx, 7)
  const [own, setOwn] = useState((data.value as string) ?? '')
  if (!ctx.checkIns.length && !ctx.things.kept.length) return ctx.plan ? <TonightCard {...props} /> : <StartCard {...props} />
  return (
    <Box name="week">
      {ctx.example && <p className="mb-10 rounded-8 bg-[#FFE682] px-10 py-4 text-[13px] font-medium leading-[18px]">Example journey, not your answers</p>}
      {feels.length > 0 ? (
        <ul className="flex flex-col gap-8" aria-label="How you felt after a chapter">
          {feels.map((f) => <li key={f.day} className="flex items-center gap-10 text-[15px] leading-[21px]"><span className="w-[96px] shrink-0 whitespace-nowrap text-[#6B5A49]">{f.day}</span><span aria-hidden="true" className="h-12 w-28 shrink-0 rounded-full" style={{ background: SHADE[f.mood - 1] }} />{feltWord(f.mood)}</li>)}
        </ul>
      ) : <p className="text-[16px] leading-[24px]">No answers after a chapter in the last seven days.</p>}
      {lines.length > 0 && <div className="mt-14 flex flex-col gap-6">{lines.map((l) => <p key={l.at} className="text-[15px] leading-[22px]">“{l.text}” <span className="text-[#6B5A49]">{dayName(l.at)}</span></p>)}</div>}
      <div className="mt-14"><Field label="A line to remember, if you like" rows={2} value={own} onChange={(v) => { setOwn(v); patch({ value: v }) }} /></div>
      <Row><PaperButton doc={() => { if (risky(own)) { run({ label: '', run: 'help' }); return null } return weekDoc(world.ctx, own) }} onMade={() => patch({ state: 'made' })} /></Row>
    </Box>
  )
}

/* ------------------------------------------------------------------ a note for an appointment */
export function NoteCard({ data, world, patch }: CardProps) {
  const { ctx } = world
  const feels = feelsSince(ctx, 14)
  const lines = linesSince(ctx, 30)
  const [n, setN] = useState<NoteParts>((data.value as NoteParts) ?? { who: data.about === 'therapist' ? 'therapist' : 'doctor', ask: data.question ?? '', feels: feels.length > 0, lines: [], health: false, plan: false })
  const set = (d: Partial<NoteParts>) => { const next = { ...n, ...d }; setN(next); patch({ value: next }) }
  const empty = !n.ask.trim() && !(n.feels && feels.length) && !n.lines.length && !n.health && !n.plan
  return (
    <Box name="note">
      {ctx.example && <p className="mb-10 rounded-8 bg-[#FFE682] px-10 py-4 text-[13px] font-medium leading-[18px]">Example journey. The page says so too.</p>}
      <div className="mb-10 flex gap-8"><Pill on={n.who === 'doctor'} onClick={() => set({ who: 'doctor' })}>Doctor</Pill><Pill on={n.who === 'therapist'} onClick={() => set({ who: 'therapist' })}>Therapist</Pill></div>
      <Field label="What you want to talk about, one per line" rows={3} max={600} value={n.ask} onChange={(ask) => set({ ask })} />
      <div className="mt-10 border-t border-[#F1E4CC] pt-6">
        {feels.length > 0 && <Tick on={n.feels} onClick={() => set({ feels: !n.feels })}>How you said you felt, last two weeks</Tick>}
        {ctx.plan && ctx.plan.done > 0 && <Tick on={n.plan} onClick={() => set({ plan: !n.plan })}>That you do short practices with an app</Tick>}
        {!!ctx.health?.length && <Tick on={n.health} onClick={() => set({ health: !n.health })}>Your health note: {healthWords(ctx.health)}</Tick>}
        {lines.map((l) => <Tick key={l.at} on={n.lines.includes(l.at)} onClick={() => set({ lines: n.lines.includes(l.at) ? n.lines.filter((x) => x !== l.at) : [...n.lines, l.at] })}>“{l.text}”</Tick>)}
      </div>
      {risky(n.ask) && <p className="mt-10 text-[16px] leading-[24px]">This sounds like it should not wait for the appointment. <a href="/help-now" className="font-medium underline underline-offset-4">People to call now</a></p>}
      <Row>{empty ? <Small>Write a line or tick something, and the page appears.</Small> : <PaperButton doc={() => noteDoc(world.ctx, n)} onMade={() => patch({ state: 'made' })} />}</Row>
    </Box>
  )
}

/* ------------------------------------------------------------------ a reminder */
export function ReminderCard({ data, world, patch }: CardProps) {
  const [time, setTime] = useState(data.time ?? '21:30')
  const [daily, setDaily] = useState(!!world.ctx.plan)
  const left = world.ctx.plan ? Math.max(1, world.ctx.plan.flip.shape.chapters - world.ctx.plan.done) : 14
  if (data.state === 'made')
    return <Box name="reminder"><Said>The calendar file is made, for {clock(time)}. Open it once and your calendar has it.</Said><Small>To stop it, delete “A few minutes for you” in your calendar.</Small><Row><Quiet onClick={() => patch({ state: undefined })}>Change the time</Quiet></Row></Box>
  return (
    <Box name="reminder">
      <label className="flex items-center gap-12 text-[16px] leading-[24px]">Time<input type="time" value={time} onChange={(e) => { setTime(e.target.value); patch({ time: e.target.value }) }} className="v18-field min-h-[48px] rounded-16 border border-[#E8D9BC] bg-white px-14 text-[18px]" /></label>
      <div className="mt-12 flex flex-wrap gap-8"><Pill on={daily} onClick={() => setDaily(true)}>Every day, {left} times</Pill><Pill on={!daily} onClick={() => setDaily(false)}>Just once</Pill></div>
      <Row><Go disabled={!/^\d\d:\d\d$/.test(time)} onClick={() => {
        save(new File([quietIcs({ time, count: daily ? left : 1, url: `${window.location.origin}/home`, now: world.ctx.now })], 'a-few-minutes.ics', { type: 'text/calendar' }))
        world.keep.reminder(time)
        patch({ state: 'made', time })
      }}>Add to my calendar</Go></Row>
      <Small>It will only say “A few minutes for you”. No one looking at your calendar sees why.</Small>
    </Box>
  )
}

/* ------------------------------------------------------------------ remembered */
export function HealthCard({ data, world, patch }: CardProps) {
  const now = world.ctx.health ?? []
  if (data.state === 'made')
    return <Box name="health"><Said>{now.length ? `Kept: ${healthWords(now)}` : 'Kept: none of these.'} Practices that do not suit are left out.</Said><Row><Quiet onClick={() => { world.keep.health((data.value as typeof world.ctx.health) ?? null); patch({ state: undefined }) }}>Undo</Quiet></Row></Box>
  const keep = (h: typeof now) => { patch({ state: 'made', value: world.ctx.health }); world.keep.health(h) }
  const notes = data.notes ?? []
  if (!notes.length) return <Box name="health"><HealthAsk start={now} onKeep={keep} /></Box>
  return (
    <Box name="health">
      <p className="text-[16px] leading-[24px]">I would keep only this: {notes.map((n) => HEALTH_CHOICES.find((c) => c.id === n)!.label.toLowerCase()).join(', ')}.</p>
      <Row><Go onClick={() => keep([...new Set([...now, ...notes])])}>Yes, keep it</Go></Row>
      <Small>I choose around it. I can’t tell you what is right for it; your doctor can.</Small>
    </Box>
  )
}

export function KeepCard({ data, world, patch, run }: CardProps) {
  const [text, setText] = useState(data.about ?? '')
  const at = data.value as number | undefined
  if (data.state === 'made')
    return <Box name="keep"><Said>Kept for your week: “{text || world.ctx.things.kept.find((k) => k.at === at)?.text}”</Said><Row><Quiet onClick={() => { world.keep.things({ ...world.ctx.things, kept: world.ctx.things.kept.filter((k) => k.at !== at) }); patch({ state: undefined }) }}>Undo</Quiet></Row></Box>
  return (
    <Box name="keep">
      <Field label="The line to keep" rows={2} max={300} value={text} onChange={setText} />
      <Row><Go disabled={!text.trim()} onClick={() => {
        if (risky(text)) return run({ label: '', run: 'help' })
        const { ctx } = world
        world.keep.things({ ...ctx.things, kept: [...ctx.things.kept, { at: ctx.now, text: text.trim() }] })
        patch({ state: 'made', value: ctx.now, about: text.trim() })
      }}>Keep it</Go></Row>
    </Box>
  )
}

export function MemoryCard({ world, patch }: CardProps) {
  const [undo, setUndo] = useState<{ what: string; back: () => void } | null>(null)
  const [sure, setSure] = useState(false)
  const { ctx } = world
  const rows: [Forget, string, string][] = [
    ...(ctx.plan ? [['plan', 'Your plan and answers', `${ctx.plan.name}, ${ctx.checkIns.length} answers`] as [Forget, string, string]] : []),
    ...(ctx.health ? [['health', 'Your health note', ctx.health.length ? healthWords(ctx.health) : 'None of the four'] as [Forget, string, string]] : []),
    ...(ctx.things.night ? [['night', 'Your plan for the night', `${ctx.things.night.lines.length} lines`] as [Forget, string, string]] : []),
    ...(ctx.things.worries.length ? [['worries', 'Worries you put down', ctx.things.worries.map((w) => w.text).join('. ')] as [Forget, string, string]] : []),
    ...(ctx.things.kept.length ? [['kept', 'Lines you kept', ctx.things.kept.map((k) => k.text).join(' ')] as [Forget, string, string]] : []),
    ...(ctx.things.reminder ? [['reminder', 'Your reminder time', clock(ctx.things.reminder)] as [Forget, string, string]] : []),
    ...(ctx.other.chats ? [['chats', 'Your chats', `${ctx.other.chats === 1 ? 'This one' : `${ctx.other.chats}, this one too`}`] as [Forget, string, string]] : []),
    ...(ctx.other.daily ? [['daily', 'Daily check-ins', 'Your answers, day by day'] as [Forget, string, string]] : []),
    ...(ctx.other.first ? [['first', 'Your first answers', 'From when you started: what you came for, voice, length'] as [Forget, string, string]] : []),
  ]
  const drop = (what: Forget, name: string) => { const back = world.keep.forget(what); setUndo({ what: name, back }); setSure(false); patch({}) }
  return (
    <Box name="memory">
      {rows.length === 0 && <Said>Nothing about you is kept now.</Said>}
      <ul className="flex flex-col">
        {rows.map(([what, name, more]) => (
          <li key={what} className="flex min-h-[56px] items-center justify-between gap-12 border-b border-[#F1E4CC] py-8 last:border-0">
            <span className="min-w-0"><span className="block text-[16px] leading-[22px]">{name}</span><span className="line-clamp-2 block text-[14px] leading-[20px] text-[#6B5A49]">{more}</span></span>
            <Quiet label={`Forget: ${name}`} onClick={() => drop(what, name)}>Forget</Quiet>
          </li>
        ))}
      </ul>
      {undo && <div role="status" className="mt-8 flex flex-wrap items-center gap-8 text-[15px]">{undo.what}: forgotten.{(undo.what === 'Your chats' || undo.what === 'Everything') && ' New chats are not kept until you open the app again.'}<Quiet onClick={() => { undo.back(); setUndo(null); patch({}) }}>Undo</Quiet></div>}
      {rows.length > 1 && <Row>{sure ? <><Go onClick={() => drop('all', 'Everything')}>Yes, forget everything</Go><Quiet onClick={() => setSure(false)}>Keep it</Quiet></> : <Quiet onClick={() => setSure(true)}>Forget everything</Quiet>}</Row>}
      <Small>Files you saved and calendar entries are on your phone, not here. If something you type reads as risk, only the day is remembered. This test version also counts which buttons are tapped, without your words.</Small>
    </Box>
  )
}
