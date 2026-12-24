import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Phone } from 'lucide-react'
import { dayIndex } from '../../v15/milestones'
import { deviceZone, helpFor } from '../../v18/help'
import { NIGHT, NIGHT_IN_BED, TONES, draft, nightDoc, type Tone } from '../make'
import { MENU, risky, type Option } from '../registry'
import { canShare, share } from '../paper'
import { returning, type Things, type World } from '../state'
import { Box, Field, Go, PaperButton, Pill, Quiet, Row, Said, Small, Tick, type CardProps } from './ui'

const uid = (now: number) => `w${now}`

/* ------------------------------------------------------------------ help, urgent */
function Lines({ urgent }: { urgent?: boolean }) {
  const h = helpFor(deviceZone())
  const row = 'u-press flex min-h-[60px] items-center gap-12 rounded-16 border border-[#E8D9BC] bg-white px-14 py-10'
  const icon = <span aria-hidden="true" className="v18-gold flex size-40 shrink-0 items-center justify-center rounded-full"><Phone size={17} /></span>
  return (
    <div className="flex flex-col gap-8">
      {h.emergency ? <a className={row} href={`tel:${h.emergency.split(' ')[0]}`}>{icon}<span className="min-w-0"><b className="block text-[16px] font-medium leading-[22px]">{urgent ? 'Call' : 'In danger now:'} {h.emergency}</b><span className="block text-[14px] leading-[20px] text-[#6B5A49]">Emergency number in {h.country}</span></span></a>
        : <p className="text-[16px] font-medium leading-[24px]">{urgent ? 'Call your local emergency number.' : 'In danger now? Call your local emergency number.'}</p>}
      {!urgent && h.lines.map((l) => {
        const [name, how = ''] = l.split(/: (.*)/)
        return <a key={l} className={row} href={`tel:${/\d[\d -]{2,}/.exec(how)?.[0].replace(/[ -]/g, '')}`}>{icon}<span className="min-w-0"><b className="block text-[16px] font-medium leading-[22px]">{name}</b><span className="block text-[14px] leading-[20px] text-[#6B5A49]">{how.charAt(0).toUpperCase() + how.slice(1)}</span></span></a>
      })}
      {!urgent && <a className={row} href="https://findahelpline.com" target="_blank" rel="noreferrer">{icon}<span className="min-w-0"><b className="block text-[16px] font-medium leading-[22px]">findahelpline.com</b><span className="block text-[14px] leading-[20px] text-[#6B5A49]">Free lines, for most countries, also for violence at home</span></span></a>}
    </div>
  )
}
export function HelpCard({ world }: CardProps) {
  // The day is remembered, never the words: the rest of it, nothing is pushed.
  const { risk } = world.keep
  useEffect(() => risk(), [risk])
  return <Box name="help"><Lines /><Small>Or ring someone who can be with you. “I am having a hard time, can you stay on the phone?” is enough to say.</Small></Box>
}
export const UrgentCard = () => (
  <Box name="urgent"><Lines urgent /><Small>Say what you feel, since when, and where you are. If someone is near, tell them now.</Small></Box>
)
export const MedicalCard = ({ data, run }: CardProps) => (
  <Box name="medical">
    <p className="text-[16px] leading-[24px]">Want to take the question along, so it does not get lost?</p>
    <Row><Go onClick={() => run({ label: 'Put it on a note for my doctor', run: 'note', data: { question: data.question } })}>Put it on a note</Go></Row>
    <Small>If you took something and feel unwell now, call your emergency number or a poison line.</Small>
  </Box>
)

/* ------------------------------------------------------------------ choices */
export function OptionsCard({ data, run, id }: CardProps) {
  const options: Option[] = data.options ?? (id === 'cannot' ? [{ label: 'What can you do?', run: 'menu' }] : MENU)
  return (
    <div data-interaction={id} className="u-message mt-10 flex max-w-[420px] flex-wrap gap-8">
      {options.map((o) => (
        <button key={o.label} type="button" disabled={data.state === 'made'} onClick={() => run(o)} className="v18-choice u-press min-h-[44px] rounded-full border border-[#EAD9B6] bg-white px-16 py-8 text-left text-[15px] leading-[20px] text-[#331B04]">{o.label}</button>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ awake at night */
const Steps = ({ lines }: { lines: string[] }) => <ol className="flex flex-col gap-8">{lines.map((l, i) => <li key={i} className="flex gap-10 text-[16px] leading-[24px]"><span className="font-medium text-[#8A5A14]">{i + 1}</span><span className="min-w-0">{l}</span></li>)}</ol>
export function NightCard({ data, world, patch, run }: CardProps) {
  const kept = world.ctx.things.night
  const [lines, setLines] = useState(kept?.lines ?? NIGHT)
  const [inBed, setInBed] = useState(kept?.inBed ?? false)
  const [dark, setDark] = useState(false)
  const [edit, setEdit] = useState(false)
  const swap = () => {
    const from = inBed ? NIGHT_IN_BED : NIGHT
    const to = inBed ? NIGHT : NIGHT_IN_BED
    // Only the lines they have not changed themselves.
    setLines(lines.map((l, i) => (l === from[i] ? to[i] : l)))
    setInBed(!inBed)
  }
  if (data.state === 'made' && kept)
    return (
      <Box name="night">
        <Steps lines={kept.lines} />
        <Row>
          <Go onClick={() => setDark(true)}>Open it dimmed</Go>
          <PaperButton quiet label="Card to print" doc={() => nightDoc(world.ctx, kept.lines)} />
          <Quiet onClick={() => { setEdit(true); patch({ state: undefined }) }}>Change it</Quiet>
        </Row>
        <Small>Kept in this browser. Tell me “I’m awake” at night and it opens here.</Small>
        {dark && <Dimmed lines={kept.lines} onClose={() => setDark(false)} />}
      </Box>
    )
  return (
    <Box name="night">
      {edit ? <div className="flex flex-col gap-10">{lines.map((l, i) => <Field key={i} label={`${i + 1}`} rows={2} max={120} value={l} onChange={(v) => setLines(lines.map((x, k) => (k === i ? v : x)))} />)}</div> : <Steps lines={lines} />}
      <div className="mt-8"><Tick on={inBed} onClick={swap}>Getting up at night is not easy or not safe for me</Tick></div>
      <Row>
        <Go disabled={!lines.some((l) => l.trim())} onClick={() => {
          if (risky(...lines)) return run({ label: '', run: 'help' })
          world.keep.things({ ...world.ctx.things, night: { lines: lines.map((l) => l.trim()).filter(Boolean), inBed } })
          patch({ state: 'made' })
        }}>Keep this plan</Go>
        {!edit && <Quiet onClick={() => setEdit(true)}>Change the words</Quiet>}
      </Row>
    </Box>
  )
}
/** At night the screen itself keeps people awake: near black, small dim words, nothing moving. */
function Dimmed({ lines, onClose }: { lines: string[]; onClose: () => void }) {
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Your plan for the night" className="fixed inset-0 z-[95] flex flex-col justify-center overflow-y-auto bg-[#0D0703] px-28 py-40 text-[#B08A55]">
      <ol className="mx-auto flex max-w-[420px] flex-col gap-28">{lines.map((l, i) => <li key={i} className="text-[20px] font-light leading-[30px]">{l}</li>)}</ol>
      <button type="button" autoFocus onClick={onClose} className="mx-auto mt-48 min-h-[48px] px-24 text-[15px] text-[#8F6F44] outline-offset-4">Close</button>
    </div>,
    document.body,
  )
}

/* ------------------------------------------------------------------ a worry, put down */
export function WorryCard({ data, world, patch, run }: CardProps) {
  const was = (data.value as { id: string } | undefined)?.id
  const kept = world.ctx.things.worries.find((w) => w.id === was)
  const [text, setText] = useState(data.topic ?? '')
  const [step, setStep] = useState('')
  const without = (t: Things) => t.worries.filter((w) => w.id !== was)
  if (data.state === 'made')
    return (
      <Box name="worry">
        <Said>{kept ? 'It is down. It comes back once, tomorrow, when you open this chat.' : 'It is gone from here.'}</Said>
        {kept && <Small>“{kept.text}”{kept.step ? ` First step: ${kept.step}` : ''}</Small>}
        {kept && <Row>
          <Quiet onClick={() => { world.keep.things({ ...world.ctx.things, worries: without(world.ctx.things) }); setText(kept.text); setStep(kept.step); patch({ state: undefined }) }}>Take it back</Quiet>
        </Row>}
      </Box>
    )
  return (
    <Box name="worry">
      <Field label="What keeps coming back" rows={2} value={text} onChange={setText} />
      <div className="mt-10"><Field label="One small first step, if there is one" rows={1} value={step} onChange={setStep} /></div>
      <Row>
        <Go disabled={!text.trim()} onClick={() => {
          if (risky(text, step)) return run({ label: '', run: 'help' })
          const { ctx } = world
          const w = { id: uid(ctx.now), text: text.trim(), step: step.trim(), day: dayIndex(ctx.now), seen: false }
          world.keep.things({ ...ctx.things, worries: [...ctx.things.worries, w] })
          patch({ state: 'made', value: { id: w.id } })
        }}>Put it down</Go>
      </Row>
    </Box>
  )
}

/** The worry coming back, once, on a later day. Shown at the top of the chat; Today may mount the same one. */
export function WorryReturn({ world }: { world: World }) {
  const [w] = useState(() => returning(world.ctx.things, world.ctx.now))
  const [said, setSaid] = useState('')
  if (!w || world.ctx.risk) return null
  const set = (next: 'gone' | 'step' | 'later') => {
    const { ctx } = world
    const worries = next === 'gone' ? ctx.things.worries.filter((x) => x.id !== w.id) : ctx.things.worries.map((x) => (x.id === w.id ? { ...x, seen: next === 'step', day: next === 'later' ? dayIndex(ctx.now) : x.day } : x))
    world.keep.things({ ...ctx.things, worries })
    setSaid(next === 'gone' ? 'Gone.' : next === 'step' ? 'Just that one, then.' : 'All right. Tomorrow, then.')
  }
  return (
    <Box name="worry-return">
      {said ? <Said>{said}</Said> : (
        <>
          <p className="text-[16px] leading-[24px]">You put this down for later: “{w.text}”</p>
          {w.step && <Small>Your first step: {w.step}</Small>}
          <Row><Go onClick={() => set('gone')}>It can go</Go>{w.step && <Quiet onClick={() => set('step')}>I’ll do the step</Quiet>}<Quiet onClick={() => set('later')}>One more day</Quiet></Row>
        </>
      )}
    </Box>
  )
}

/* ------------------------------------------------------------------ a message */
const WHO = ['friend', 'partner', 'mum', 'boss']
export function MessageCard({ data, patch }: CardProps) {
  const was = data.value as { text: string; tone: Tone } | undefined
  const [who, setWho] = useState(data.person ?? null)
  const [tone, setTone] = useState<Tone>(was?.tone ?? 'plain')
  const [text, setText] = useState(was?.text ?? draft(data.person ?? null, 'plain'))
  const [said, setSaid] = useState('')
  const change = (w: string | null, t: Tone) => {
    // A change of tone never overwrites words they typed themselves.
    if (text === draft(who, tone)) { const next = draft(w, t); setText(next); patch({ value: { text: next, tone: t } }) }
    setWho(w); setTone(t); setSaid('')
  }
  const type = (v: string) => { setText(v); setSaid(''); patch({ value: { text: v, tone } }) }
  const own = text !== draft(who, tone)
  return (
    <Box name="message">
      {!data.person && <div className="mb-10 flex flex-wrap gap-8">{WHO.map((w) => <Pill key={w} on={who === w} onClick={() => change(who === w ? null : w, tone)}>{w === 'mum' ? 'Family' : w.charAt(0).toUpperCase() + w.slice(1)}</Pill>)}</div>}
      <Field label="Your message" rows={5} max={800} value={text} onChange={type} />
      {!own && <div className="mt-10 flex flex-wrap gap-8">{TONES.map((t) => <Pill key={t.id} on={tone === t.id} onClick={() => change(who, t.id)}>{t.label}</Pill>)}</div>}
      {risky(text) && <div className="mt-12"><p className="mb-8 text-[16px] leading-[24px]">You can still send this. Someone is also there right now:</p><Lines /></div>}
      <Row>
        <Go disabled={!text.trim()} onClick={() => void navigator.clipboard?.writeText(text).then(() => { setSaid('Copied. Paste it wherever you two talk.'); patch({ state: 'made' }) }, () => setSaid('This browser would not copy. Hold the text to select it.'))}>Copy it</Go>
        {canShare() && <Quiet onClick={() => void share({ text }).then((ok) => { if (ok) { setSaid('Handed to your phone.'); patch({ state: 'made' }) } })}>Send it myself</Quiet>}
      </Row>
      {said ? <p role="status" className="mt-8 text-[14px] leading-[20px] text-[#6B5A49]">{said}</p> : <Small>I don’t send anything. You do, or you don’t.</Small>}
    </Box>
  )
}
