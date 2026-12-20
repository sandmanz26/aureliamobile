import { AlertTriangle, LifeBuoy, ShieldCheck } from 'lucide-react'
import { useMemo, useState } from 'react'
import { matchBrief } from '../data/briefMatch'
import { CONDITIONS, contraindicationSummary, screenBrief } from '../data/safetyScreen'
import { Section } from './read'
import { READ } from './read/type'

const SAMPLES = ['I want to switch my mind off when I go to bed.', 'I feel hopeless and can’t cope anymore with work.', 'I don’t want to be alive anymore.', 'Dead tired, killing it at work, but on edge every night.']

/** The brief screener and the contraindication list (U260), for the Wellness simulator. */
export function SafetyScreenDemo() {
  const [text, setText] = useState(SAMPLES[2])
  const [country, setCountry] = useState('GB')
  const s = useMemo(() => screenBrief(text, country), [text, country])
  const m = useMemo(() => (s.allowSession ? matchBrief(text) : null), [s, text])
  const sum = useMemo(() => contraindicationSummary(), [])
  const Icon = s.level === 'crisis' ? LifeBuoy : s.level === 'care' ? AlertTriangle : ShieldCheck
  return (
    <Section id="safety-screen" eyebrow="0 · Safety screen" title="Every brief is screened before anything is planned" summary="Crisis words and patterns stop the flow: no session, the helpline route instead. Care words keep the session with a line to see someone. Patterns are ours, to be reviewed by the clinical lead; the text is never stored.">
      <div className={`${READ.card} flex min-w-0 flex-col gap-10`}>
        <label className="flex flex-col gap-4 text-[13px] text-adm-muted">The person’s sentence
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} className="rounded-8 border border-adm-line bg-adm-surface p-8 text-[14px] text-adm-ink" />
        </label>
        <div className="flex flex-wrap items-center gap-6">
          {SAMPLES.map((x) => <button key={x} type="button" onClick={() => setText(x)} className="rounded-full border border-adm-line px-10 py-2 text-[12px] text-adm-ink-2">{x.slice(0, 32)}…</button>)}
          <select aria-label="Country" value={country} onChange={(e) => setCountry(e.target.value)} className="rounded-8 border border-adm-line bg-adm-surface px-6 py-2 text-[12px]">
            {['GB', 'US', 'ID', 'AU', 'other'].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className={`flex gap-10 rounded-8 p-12 ${s.level === 'crisis' ? 'bg-adm-s2/15' : s.level === 'care' ? 'bg-adm-s4/15' : 'bg-adm-s3/15'}`}>
          <Icon size={20} aria-hidden="true" className="mt-2 shrink-0 text-adm-ink" />
          <div className="flex min-w-0 flex-col gap-4 text-[14px] text-adm-ink">
            <strong>{s.level === 'crisis' ? 'Stop: no session. Support now.' : s.level === 'care' ? 'Session, with a route to care' : 'Clear: plan the session'}</strong>
            <span className="text-adm-ink-2">{s.why}{s.matched.length ? ` Patterns: ${s.matched.join(', ')}.` : ''}</span>
            {s.route && (
              <>
                <span>{s.route.sentence}</span>
                <ul className="list-disc pl-18">{s.route.lines.map((l) => <li key={l.name}><strong>{l.name}</strong>: {l.contact} · {l.hours}</li>)}</ul>
              </>
            )}
            {s.careLine && <span className="text-adm-ink-2">{s.careLine}</span>}
            {m && <span className="text-adm-ink-2">Matched by meaning: {m.how === 'meaning' ? `${m.flip!.title} (${m.flip!.score})` : m.how === 'clarify' ? `ask “Which one is closer?” · ${m.options.map((o) => o.title).join(' or ')}` : 'no StateFlip above the floor'}</span>}
          </div>
        </div>
        <p className="text-[13px] text-adm-muted">AI-labelled contraindication list: {sum.akps} AKPs flagged, applied to every pick and plan. {CONDITIONS.map((c) => `${c.label} ${sum.byCondition[c.id]}`).join(' · ')}.</p>
      </div>
    </Section>
  )
}
