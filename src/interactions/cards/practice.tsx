import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { HEALTH_CHOICES, LIGHT_MINUTES, PRACTICES, canPace, cueAt, leftWords, phaseAt, timeline, type HealthNote } from '../../v18/practice'
import { feel } from '../../v18/sound'
import { SunV18 } from '../../v18/SunV18'
import { BREATHS, breathWord } from '../../v18/today'
import { canRead, useReader } from '../../v18/useChapter'
import { Box, Go, Pill, Quiet, Row, Said, Small, type CardProps } from './ui'

/** Seconds since it began, pausing with it. */
function useSeconds(running: boolean, total: number, onEnd: () => void) {
  const [t, setT] = useState(0)
  useEffect(() => {
    if (!running) return
    let last = Date.now()
    const id = window.setInterval(() => {
      const now = Date.now()
      const step = (now - last) / 1000
      last = now
      setT((v) => Math.min(total, v + step))
    }, 250)
    return () => window.clearInterval(id)
  }, [running, total])
  const over = t >= total
  useEffect(() => {
    if (over && running) onEnd()
  }, [over, running, onEnd])
  return [t, setT] as const
}

/** Once it begins, the light and the line are what matters: bring them to the middle of the screen. */
function useInView(ref: RefObject<HTMLDivElement | null>, on: boolean) {
  useEffect(() => {
    if (on) ref.current?.scrollIntoView?.({ block: 'center', behavior: 'smooth' })
  }, [ref, on])
}

export function PracticeCard({ data, patch, run }: CardProps) {
  const p = PRACTICES[data.practice ?? 'senses']
  const { cues, total } = useMemo(() => timeline(p, LIGHT_MINUTES), [p])
  const [stage, setStage] = useState<'idle' | 'on' | 'paused'>('idle')
  const [aloud, setAloud] = useState(false)
  const [end] = useState(() => () => { setStage('idle'); feel('rest'); patch({ state: 'finished' }) })
  const [t, setT] = useSeconds(stage === 'on', total, end)
  const box = useRef<HTMLDivElement>(null)
  useInView(box, stage !== 'idle')
  const cue = cueAt(cues, t)
  useReader(cue.say, stage === 'on' && aloud)
  const begin = () => { setT(0); setStage('on'); feel('begin') }
  if (stage === 'idle')
    return (
      <Box name="practice">
        {data.state === 'finished' ? <Said>That was it. Stay as you are, for as long as you like.</Said> : <><p className="text-[17px] font-medium leading-[24px]">{p.name}</p><Small>Three minutes, line by line. Stop whenever you like. Not while driving.</Small></>}
        <Row>
          {data.state === 'finished' ? <Quiet onClick={begin}>Once more</Quiet> : <><Go onClick={begin}>Begin</Go><Quiet onClick={() => run({ label: 'Something else', run: 'menu' })}>Something else</Quiet></>}
        </Row>
      </Box>
    )
  const next = cues.find((c) => c.at > t + 0.3)
  return (
    <Box name="practice" ref={box}>
      <div className="flex flex-col items-center text-center">
        <SunV18 size={112} breath={cue.paced && stage === 'on' ? phaseAt(t - cue.at) : null} still={stage === 'paused'} />
        <p key={cue.at} aria-live="polite" className="v18-line mt-8 flex min-h-[60px] items-center text-[20px] font-light leading-[28px]">{cue.say}</p>
        <p className="text-[14px] leading-[20px] text-[#6B5A49]">{stage === 'paused' ? 'Paused' : leftWords(total - t)}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-x-8">
          <Quiet onClick={() => setStage(stage === 'on' ? 'paused' : 'on')}>{stage === 'on' ? 'Pause' : 'Go on'}</Quiet>
          {next && <Quiet onClick={() => setT(next.at)}>Next line</Quiet>}
          {canRead() && <Quiet onClick={() => setAloud(!aloud)}>{aloud ? 'Stop reading' : 'Read it to me'}</Quiet>}
          <Quiet onClick={end}>Stop here</Quiet>
        </div>
      </div>
    </Box>
  )
}

/** The one health question, asked where it matters: before paced breath. */
export function HealthAsk({ start, onKeep }: { start: HealthNote[]; onKeep: (h: HealthNote[]) => void }) {
  const [on, setOn] = useState(start)
  return (
    <>
      <p className="text-[16px] leading-[24px]">Does any of this apply to you? Some practices are better left out then.</p>
      <div className="mt-10 flex flex-wrap gap-8">
        {HEALTH_CHOICES.map((c) => <Pill key={c.id} on={on.includes(c.id)} onClick={() => setOn(on.includes(c.id) ? on.filter((x) => x !== c.id) : [...on, c.id])}>{c.label}</Pill>)}
      </div>
      <Row><Go onClick={() => onKeep(on)}>{on.length ? 'Keep that in mind' : 'None of these'}</Go></Row>
    </>
  )
}

export function BreatheCard(props: CardProps) {
  const { data, world, patch } = props
  const [on, setOn] = useState(false)
  const [asked, setAsked] = useState(world.ctx.health !== null)
  const total = BREATHS * 10
  const box = useRef<HTMLDivElement>(null)
  useInView(box, on)
  const [end] = useState(() => () => { setOn(false); feel('rest'); patch({ state: 'finished' }) })
  const [t, setT] = useSeconds(on, total, end)
  if (!asked) return <Box name="breathe"><HealthAsk start={[]} onKeep={(h) => { world.keep.health(h); setAsked(true) }} /></Box>
  if (!canPace(world.ctx.health)) return <PracticeCard {...props} data={{ ...data, practice: 'senses' }} />
  const phase = phaseAt(t)
  return (
    <Box name="breathe" ref={box}>
      <div className="flex flex-col items-center text-center">
        <SunV18 size={136} breath={on ? phase : null} still={!on} />
        {on ? (
          <>
            <p aria-live="polite" className="mt-8 text-[22px] font-light leading-[30px]">{breathWord(phase)}</p>
            <p className="text-[14px] leading-[20px] text-[#6B5A49]">Breath {Math.min(BREATHS, Math.floor(t / 10) + 1)} of {BREATHS}</p>
            <Quiet onClick={end}>Stop here</Quiet>
          </>
        ) : (
          <>
            <p className="mt-8 text-[16px] leading-[24px]">{data.state === 'finished' ? 'One slow minute. That is all it was.' : 'In as it grows, out as it settles. If it feels like work, breathe your own way.'}</p>
            <Row><Go onClick={() => { setT(0); setOn(true); feel('begin') }}>{data.state === 'finished' ? 'Once more' : 'Start the minute'}</Go></Row>
          </>
        )}
      </div>
    </Box>
  )
}
