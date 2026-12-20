import { ChevronDown, Hourglass, Image as ImageIcon, Mic, Music } from 'lucide-react'
import { useState } from 'react'
import { clock, EXAMPLE_SCRIPT_LABEL, exampleScript, parseLine, PHASE_NAME, type ScriptPhase } from '../../data/exampleScript'

/*
 * The example script for sleep chapter 7 (U201, J278), drawn from
 * data/exampleScript.ts. Used on AKP proposal 2.1 (Build section and the AFTER
 * card preview) and on How a session is built, under the worked example.
 * U207 (J290): a colour band per phase, an icon per cue (pause, voice, music,
 * image) and AKP chips.
 */

/** One colour per phase, from the admin series, so the scroll reads as four bands. */
const PHASE_COLOR: Record<ScriptPhase['phase'], string> = {
  arrive: 'var(--color-adm-gold)',
  practise: 'var(--color-adm-s1)',
  settle: 'var(--color-adm-s5)',
  close: 'var(--color-adm-s3)',
}
const tint = (c: string, pct: number) => `color-mix(in srgb, ${c} ${pct}%, transparent)`

function Line({ line }: { line: string }) {
  return (
    <p className="text-14 leading-relaxed text-adm-ink">
      {parseLine(line).map((p, i) =>
        p.kind === 'text' ? <span key={i}>{p.text} </span>
        : p.kind === 'pause' ? <span key={i} className="mr-4 inline-flex items-center gap-2 rounded-4 bg-adm-hover px-4 align-middle text-12 tabular-nums text-adm-muted" aria-label={`pause ${p.seconds} seconds`}><Hourglass size={11} aria-hidden="true" />{p.seconds}s</span>
        : <span key={i} className="mr-4 inline-flex items-center gap-2 rounded-4 border border-adm-line px-4 align-middle text-12 text-adm-ink-2 italic"><Mic size={11} aria-hidden="true" />{p.text}</span>,
      )}
    </p>
  )
}

function Phase({ p, i }: { p: ScriptPhase; i: number }) {
  const c = PHASE_COLOR[p.phase]
  return (
    <li className="flex min-w-0 flex-col gap-8 rounded-12 border-l-4 p-12 sm:p-16" style={{ borderLeftColor: c, backgroundColor: tint(c, 8) }} data-testid="script-phase">
      <div className="flex flex-wrap items-center justify-between gap-8">
        <strong className="flex items-center gap-8 text-15 font-semibold text-adm-ink">
          <span className="flex size-24 items-center justify-center rounded-full text-12 text-adm-ink" style={{ backgroundColor: tint(c, 35) }}>{i + 1}</span>
          {PHASE_NAME[p.phase]}
        </strong>
        <span className="text-12 tabular-nums text-adm-ink-2">{clock(p.startS)}–{clock(p.endS)} · {p.words} words (brief {p.targetWords})</span>
      </div>
      <div className="flex flex-col gap-6">{p.lines.map((l) => <Line key={l} line={l} />)}</div>
      <div className="flex flex-wrap gap-6 text-12 text-adm-ink">
        <span className="inline-flex items-center gap-6 rounded-full bg-adm-surface px-8 py-2"><Music size={14} className="shrink-0" style={{ color: c }} aria-hidden="true" />{p.musicBpm} BPM · −{Math.abs(p.duckDb)} dB under voice</span>
        <span className="inline-flex min-w-0 items-start gap-6 rounded-12 bg-adm-surface px-8 py-2"><ImageIcon size={14} className="mt-2 shrink-0" style={{ color: c }} aria-hidden="true" /><span className="min-w-0">{p.image}</span></span>
      </div>
      <ul className="flex flex-wrap gap-4" aria-label="AKPs that shaped it">
        {p.akps.map((a) => (
          <li key={a.id} className="inline-flex max-w-full items-center gap-4 rounded-full border px-8 py-2 text-12 text-adm-ink" style={{ borderColor: tint(c, 55) }}>
            <span className="size-6 shrink-0 rounded-full" style={{ backgroundColor: c }} aria-hidden="true" />
            <span className="min-w-0">{a.name}{a.role ? ` · ${a.role}` : ''}</span>
          </li>
        ))}
      </ul>
    </li>
  )
}

/** The whole script, phase by phase. */
export function ExampleScript() {
  const s = exampleScript()
  const bpm = s.phases.map((p) => p.musicBpm)
  return (
    <div className="flex min-w-0 flex-col gap-12" data-testid="example-script">
      <div className="flex flex-col gap-4">
        <h3 className="text-16 font-semibold text-adm-ink">Example script: sleep chapter {s.chapter}</h3>
        <p className="rounded-8 border-l-4 border-adm-ink-2 bg-adm-hover px-12 py-8 text-13 text-adm-ink">{EXAMPLE_SCRIPT_LABEL}</p>
        <p className="text-13 text-adm-ink-2">{s.minutes} minutes, {s.words} words (brief {s.targetWords}), {s.phases.length} phases, {s.tone}. Music {bpm[0]} → {bpm[bpm.length - 1]} BPM. Hourglass = a pause; microphone = how the voice reads it.</p>
      </div>
      <ol className="flex min-w-0 flex-col gap-8">{s.phases.map((p, i) => <Phase key={p.phase} p={p} i={i} />)}</ol>
    </div>
  )
}

/** First two lines, with "Read the whole script" expanding inline. */
export function ExampleScriptPreview() {
  const [open, setOpen] = useState(false)
  const s = exampleScript()
  const first = s.phases[0]
  return (
    <div className="flex min-w-0 flex-col gap-6" data-testid="script-preview">
      {open ? (
        <ExampleScript />
      ) : (
        <>
          <span className="text-12 text-adm-muted">{PHASE_NAME[first.phase]} · {clock(first.startS)}–{clock(first.endS)} · example by us</span>
          {first.lines.slice(0, 2).map((l) => <Line key={l} line={l} />)}
        </>
      )}
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="inline-flex min-h-40 w-fit items-center gap-6 text-13 font-medium text-adm-ink underline underline-offset-2">
        <ChevronDown size={14} className={open ? 'rotate-180' : ''} aria-hidden="true" />
        {open ? 'Show less' : `Read the whole script (${s.words} words)`}
      </button>
    </div>
  )
}
