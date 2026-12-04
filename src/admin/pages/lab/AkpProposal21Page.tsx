import { ArrowDown, ArrowRight, Check, ChevronRight, Copy } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, PageHeader } from '../../components/ui'
import { GROUP_FILL } from '../../data/akpProposal'
import { structureHeadline } from '../../data/akpProposal2'
import { business18, DEFAULTS, PROTOTYPE_BUSINESS, sessionBuild, wellnessDepth, whatsappMessage } from '../../data/akpProposal21'
import { Compare, Proposal2Structure } from './akpProposalParts'

/*
 * Admin → AI brain → AKP proposal 2.1 (U199, J275). The business owner's four
 * questions on the 2.0 tree, answered on the page: Wellness one level deeper,
 * 18 drafted Business dimensions, how a session (and its prompt, script and
 * video) is built, and the defaults we follow unless he says otherwise.
 * BEFORE · 2.0 is 2.0's own AFTER, drawn by the shared part. Changes no data.
 */

const n = (x: number) => x.toLocaleString('en-US')
const link = 'underline underline-offset-2'
const card = 'flex min-w-0 flex-col gap-8 rounded-12 border border-adm-line bg-adm-surface p-16'
const H2 = ({ children }: { children: string }) => <h2 className="text-19 font-semibold text-adm-ink">{children}</h2>

function Answers() {
  const w = wellnessDepth()
  const c = (name: string) => n(w.find((d) => d.name === name)?.count ?? 0)
  const items: { q: string; a: string; to: string; label: string }[] = [
    { q: 'Why does Business not have the 18 dimensions?', a: 'The 18 in your Figma Make prototype are Product’s. Business’s were never shared with us, so we drafted 18 from your Marketing ReadMe, Brand workbook and funnel.', to: '#p21-business', label: 'See the 18' },
    { q: 'Wellness looks too simple.', a: '2.0 showed only the branches. 2.1 opens each one: Outcome → Mechanism → Method → Technique → Skill, with real AKP counts and names.', to: '#p21-wellness', label: 'See the tree' },
    { q: 'What is inside Script, Music, Image?', a: `Script is ${c('Script')} AKPs (PathAtlas methods, frameworks, DOJO concepts, techniques…); Music ${c('Music')}, Image ${c('Image')}, Voice ${c('Voice')}, Video ${c('Video')}.`, to: '#p21-wellness', label: 'Open Script' },
    { q: 'How do we build the dynamic prompts?', a: 'One template with slots. Each slot is refilled per person and per chapter from the check-in score, preferences and time.', to: '#p21-build', label: 'See the slots' },
    { q: 'How do we build the script or a video?', a: 'Meta → Path → Script → Production Brief → Voice, Music, Image, Video → Assembly. Sleep chapter 7 is filled in below.', to: '#p21-build', label: 'See the diagram' },
  ]
  return (
    <section id="p21-answers" aria-label="Your questions, answered" className="flex min-w-0 flex-col gap-12" data-testid="p21-answers">
      <H2>Your questions, answered</H2>
      <ol className="grid min-w-0 gap-8 lg:grid-cols-2">
        {items.map((x, i) => (
          <li key={x.q} className={`${card} ${i === items.length - 1 ? 'lg:col-span-2' : ''}`}>
            <span className="text-14 font-semibold text-adm-ink">{i + 1}. {x.q}</span>
            <span className="text-13 text-adm-ink-2">{x.a}</span>
            <a className={`${link} text-13 font-medium text-adm-ink`} href={x.to}>{x.label} →</a>
          </li>
        ))}
      </ol>
    </section>
  )
}

function WellnessTree() {
  const dims = wellnessDepth()
  const subs = dims.reduce((s, d) => s + d.layers.reduce((t, l) => t + l.subs.length, 0), 0)
  return (
    <section id="p21-wellness" aria-label="Wellness with depth" className="flex min-w-0 flex-col gap-12" data-testid="p21-wellness">
      <H2>Wellness with depth</H2>
      <p className="text-13 text-adm-ink-2">Three levels: dimension → layer → sub-branch. {n(dims.reduce((s, d) => s + d.count, 0))} Wellness AKPs in {dims.length} dimensions and {subs} sub-branches, counted from today’s catalogue. Tap a layer to see its sub-branches and 3 real AKP names each.</p>
      <figure aria-label="Wellness tree" className="flex min-w-0 flex-col gap-12 rounded-16 border-t-4 border-adm-line bg-adm-surface p-12 lg:p-20" style={{ borderTopColor: GROUP_FILL.wellness }}>
        <span className="flex items-baseline gap-8"><span className="size-8 rounded-full bg-adm-ink-2" aria-hidden /><strong className="text-14 font-semibold text-adm-ink">Wellness</strong><span className="text-12 text-adm-ink-2">makes media for the product</span></span>
        <ul className="grid min-w-0 gap-12 lg:grid-cols-2">
          {dims.map((d) => (
            <li key={d.name} className="min-w-0">
              <details open className="group/d min-w-0 border-l-2 border-adm-line pl-12">
                <summary className="flex cursor-pointer list-none items-center gap-6 py-2 text-13">
                  <ChevronRight size={14} className="shrink-0 text-adm-muted transition-transform group-open/d:rotate-90" aria-hidden="true" />
                  <span className="rounded-full border border-adm-line bg-adm-hover px-10 py-2 font-semibold text-adm-ink">{d.name}</span>
                  <span className="tabular-nums text-adm-ink-2">{n(d.count)}</span>
                </summary>
                <ul className="mt-4 flex flex-col gap-4 pl-8">
                  {d.layers.map((l) => (
                    <li key={l.layer} className="relative min-w-0 pl-12 before:absolute before:top-12 before:left-0 before:h-px before:w-8 before:bg-adm-ink-2/40">
                      <details className="group/l min-w-0">
                        <summary className="flex cursor-pointer list-none items-start gap-6 py-2 text-12">
                          <ChevronRight size={12} className="mt-3 shrink-0 text-adm-muted transition-transform group-open/l:rotate-90" aria-hidden="true" />
                          <span className="min-w-0">
                            <strong className="font-semibold text-adm-ink">{l.layer}</strong> <span className="tabular-nums text-adm-ink">{n(l.count)}</span>
                            <span className="text-adm-ink-2"> · {l.subs.slice(0, 3).map((s) => `${s.name} ${n(s.count)}`).join(', ')}{l.subs.length > 3 ? ` +${l.subs.length - 3}` : ''}</span>
                          </span>
                        </summary>
                        <ul className="mt-2 mb-6 flex flex-col gap-4 border-l border-adm-line pl-12">
                          {l.subs.map((s) => (
                            <li key={s.name} className="min-w-0 text-12">
                              <span className="font-medium text-adm-ink">{s.name}</span> <span className="tabular-nums text-adm-ink-2">{n(s.count)}</span>
                              <span className="block text-11 break-words text-adm-muted">e.g. {s.examples.join(' · ')}</span>
                            </li>
                          ))}
                        </ul>
                      </details>
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
        </ul>
      </figure>
      <p className="text-12 text-adm-ink-2">Counted by <span className="font-mono">universalOf()</span> over every AKP: dimension, universal layer, then the sheet’s own layer name. Person context is not an AKP layer: it is what we know about the person, and it fills the prompt’s slots. Every AKP is in <Link className={link} to="/admin/akps">AKPs</Link>.</p>
    </section>
  )
}

function Business() {
  const dims = business18()
  const total = dims.reduce((s, d) => s + d.count, 0)
  const fromHis = dims.filter((d) => d.source !== 'ours').length
  return (
    <section id="p21-business" aria-label="Business: 18 dimensions" className="flex min-w-0 flex-col gap-12" data-testid="p21-business">
      <div className="flex flex-wrap items-center gap-8"><H2>Business: 18 dimensions</H2><Badge tone="warning">Draft, ours, to review</Badge></div>
      <p className="rounded-12 border-l-4 bg-adm-hover px-12 py-10 text-13 text-adm-ink" style={{ borderLeftColor: GROUP_FILL.business }}>
        <strong className="font-semibold">Your Figma Make Business dimensions were never shared with us; send them and we replace this draft.</strong> The prototype’s 18 are Product’s (Product now has 13 from your UI/UX sheet + 5 we drafted). Your prototype’s figure for Business: {n(PROTOTYPE_BUSINESS.akps)} AKPs and {PROTOTYPE_BUSINESS.champions} champions (your prototype figure, not ours).
      </p>
      <p className="text-13 text-adm-ink-2">Built on the same logic you gave for Marketing (“same logic for Business”): campaign goals, levers, audience states, growth vectors, strategies, tactics, story arcs, voices, aesthetics, anchors, channels, adaptive knobs; plus your Brand workbook, the business funnel, the B2B2C report and our five branches. {fromHis} of 18 come from your materials. All {n(total)} Business AKPs land in exactly one, by our draft rule. Nothing in the live data or the 2.0 tree changes.</p>
      <ol className="grid min-w-0 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {dims.map((d, i) => (
          <li key={d.id} className={card}>
            <span className="flex items-baseline justify-between gap-8">
              <span className="min-w-0 text-14 font-semibold text-adm-ink">{i + 1}. {d.name}</span>
              <span className="shrink-0 text-19 leading-none font-semibold tabular-nums text-adm-ink">{d.count}</span>
            </span>
            <span className="text-12 text-adm-ink-2">{d.purpose}</span>
            <span className="flex flex-wrap gap-4 text-11">
              {d.segments.filter((s) => s.count).map((s) => <span key={s.segment} className="rounded-full bg-adm-hover px-6 py-2 tabular-nums text-adm-ink">{s.segment} {s.count}</span>)}
              {d.count === 0 && <span className="rounded-full bg-adm-hover px-6 py-2 text-adm-ink">0 Business AKPs · fed by {d.brandRows} rows of your {d.brandFeed}</span>}
            </span>
            {d.examples.length > 0 && <span className="text-11 break-words text-adm-muted">e.g. {d.examples.join(' · ')}</span>}
            <span className="mt-auto flex flex-wrap items-center gap-6 border-t border-adm-line pt-6 text-11 text-adm-ink-2">
              <span>Source: <strong className="font-semibold text-adm-ink">{d.source === 'ours' ? 'ours' : `your ${d.source.replace(/^his /, '')}`}</strong>{d.echoes ? ` (${d.echoes})` : ''}</span>
              <span>· {d.status}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="text-12 text-adm-ink-2">Segments: B2C, B2B, B2B2C or Shared, by the same rule as 2.0. Mapping rule: plays by funnel step, prices by kind of offer, metrics by what they measure; written in <span className="font-mono">akpProposal21.ts</span>, yours to correct.</p>
    </section>
  )
}

function Build() {
  const s = sessionBuild()
  return (
    <section id="p21-build" aria-label="How a session is built" className="flex min-w-0 flex-col gap-12" data-testid="p21-build">
      <H2>How a session is built</H2>
      <p className="text-13 text-adm-ink-2">One chain, filled in for sleep chapter {s.brief.chapterNumber}. Each box: what it does, then what it holds for this chapter.</p>
      <ol className="flex min-w-0 flex-col items-stretch gap-4 lg:grid lg:grid-cols-6 lg:gap-8">
        {s.stages.map((st, i) => (
          <li key={st.id} className="flex min-w-0 flex-col gap-4 lg:flex-row">
            <div className="flex min-w-0 flex-1 flex-col gap-4 rounded-12 border border-adm-line bg-adm-surface p-12">
              <span className="text-11 font-semibold tracking-wider text-adm-muted uppercase">{i + 1}</span>
              <strong className="text-13 font-semibold text-adm-ink">{st.name}</strong>
              <span className="text-12 text-adm-ink-2">{st.what}</span>
              <span className="mt-auto rounded-8 bg-adm-hover p-8 text-11 break-words text-adm-ink">{st.filled}</span>
            </div>
            {i < s.stages.length - 1 && <ArrowDown size={16} className="mx-auto shrink-0 text-adm-muted lg:hidden" aria-hidden="true" />}
          </li>
        ))}
      </ol>
      <div className="grid min-w-0 gap-12 lg:grid-cols-2">
        <div className={card}>
          <h3 className="text-14 font-semibold text-adm-ink">What makes the prompt dynamic</h3>
          <p className="text-12 text-adm-ink-2">The template stays; its slots are refilled for every person and every chapter, from check-ins, preferences and time.</p>
          <ul className="flex flex-col divide-y divide-adm-line">
            {s.slots.map((x) => (
              <li key={x.slot} className="grid min-w-0 grid-cols-[104px_minmax(0,1fr)] gap-8 py-4 text-12">
                <span className="font-mono text-adm-ink">{x.slot}</span>
                <span className="min-w-0"><span className="text-adm-ink">{x.value}</span> <span className="text-adm-muted">← {x.from}</span></span>
              </li>
            ))}
          </ul>
        </div>
        <div className={card}>
          <h3 className="text-14 font-semibold text-adm-ink">The filled prompt (chapter {s.brief.chapterNumber})</h3>
          <pre className="min-w-0 overflow-x-auto rounded-8 bg-adm-hover p-12 text-11 whitespace-pre-wrap text-adm-ink">{s.prompt}</pre>
          <p className="text-12 text-adm-ink-2">Next week the score, step and lead AKP differ, so the same template gives a different script.</p>
        </div>
      </div>
      <div className={card}>
        <h3 className="text-14 font-semibold text-adm-ink">And a video</h3>
        <ol className="flex flex-wrap items-center gap-6 text-12">
          {[`Cinematic AKPs (${s.video.count})`, 'Shot list from the script', `Supplier: ${s.supplier.name}`, 'Assembly with voice and music'].map((x, i, a) => (
            <li key={x} className="flex items-center gap-6">
              <span className="rounded-full border border-adm-line bg-adm-hover px-10 py-4 text-adm-ink">{x}</span>
              {i < a.length - 1 && <ArrowRight size={14} className="text-adm-muted" aria-hidden="true" />}
            </li>
          ))}
        </ol>
        <p className="text-12 text-adm-ink-2">e.g. {s.video.examples.join(' · ')}. {s.supplier.examples}. Sleep uses no video: audio and still images only.</p>
      </div>
      <p className="text-13 text-adm-ink-2">Every step with its status: <Link className={link} to="/admin/session-builder">How a session is built</Link>.</p>
    </section>
  )
}

function Message() {
  const [done, setDone] = useState(false)
  const text = whatsappMessage(typeof window === 'undefined' ? undefined : window.location.origin)
  return (
    <section id="p21-message" aria-label="WhatsApp message" className="flex min-w-0 flex-col gap-12">
      <H2>Message to send</H2>
      <div className={card}>
        <pre className="min-w-0 text-13 break-words whitespace-pre-wrap text-adm-ink">{text}</pre>
        <button
          type="button"
          onClick={() => void navigator.clipboard?.writeText(text).then(() => setDone(true), () => setDone(false))}
          className="inline-flex w-fit items-center gap-6 rounded-8 border border-adm-line bg-adm-hover px-12 py-6 text-13 font-medium text-adm-ink hover:border-adm-ink-2"
        >
          {done ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
          {done ? 'Copied' : 'Copy message'}
        </button>
      </div>
    </section>
  )
}

export function AkpProposal21Page() {
  const w = wellnessDepth()
  const subs = w.reduce((s, d) => s + d.layers.reduce((t, l) => t + l.subs.length, 0), 0)
  return (
    <div className="flex flex-col gap-40">
      <PageHeader
        title="AKP proposal 2.1"
        description="Your four questions on 2.0, answered on one page. Nothing in the AKP data changes until you approve."
        actions={<Badge tone="warning">Proposal 2.1 · not built</Badge>}
      />
      <Answers />
      <Compare
        id="p21-compare"
        title="Before → after"
        beforeTag="Before · 2.0"
        afterTag="After · 2.1"
        before={{ ...structureHeadline(), body: <Proposal2Structure /> }}
        after={{ big: '3', small: 'levels deep, 18 Business dimensions', body: (
          <ul className="flex flex-col gap-6 text-13">
            <li className="rounded-8 bg-adm-hover px-10 py-8 text-adm-ink"><strong className="font-semibold">Wellness</strong> dimension → layer → {subs} sub-branches, with real AKPs. <a className={link} href="#p21-wellness">Tree</a></li>
            <li className="rounded-8 bg-adm-hover px-10 py-8 text-adm-ink"><strong className="font-semibold">Business</strong> 5 branches → 18 dimensions (draft). <a className={link} href="#p21-business">Grid</a></li>
            <li className="rounded-8 bg-adm-hover px-10 py-8 text-adm-ink"><strong className="font-semibold">Build</strong> one diagram: prompt slots, script, media, video. <a className={link} href="#p21-build">Diagram</a></li>
            <li className="rounded-8 bg-adm-hover px-10 py-8 text-adm-ink"><strong className="font-semibold">Defaults</strong> {DEFAULTS.length} we follow unless you say otherwise. <a className={link} href="#p21-defaults">List</a></li>
          </ul>
        )}}
      >
        <p className="text-12 text-adm-ink-2">Before is 2.0’s after, drawn by the same part as <Link className={link} to="/admin/akp-proposal-2">AKP proposal 2.0</Link>. Product, Brand and Analysis are unchanged.</p>
      </Compare>
      <WellnessTree />
      <Business />
      <Build />
      <section id="p21-defaults" aria-label="Defaults" className="flex min-w-0 flex-col gap-12">
        <H2>Defaults we will use unless you say otherwise</H2>
        <ul className="flex flex-col divide-y divide-adm-line rounded-12 border border-adm-line bg-adm-surface">
          {DEFAULTS.map((d) => (
            <li key={d.id} className="flex min-w-0 items-baseline gap-10 px-16 py-10 text-13">
              <span className="w-56 shrink-0 font-mono text-11 text-adm-muted">{d.id}</span>
              <span className="min-w-0 text-adm-ink">{d.text}</span>
            </li>
          ))}
        </ul>
      </section>
      <Message />
      <p className="text-12 text-adm-ink-2">Earlier versions stay: <Link className={link} to="/admin/akp-proposal-2">AKP proposal 2.0</Link> · <Link className={link} to="/admin/akp-proposal">AKP proposal 1.0</Link>.</p>
    </div>
  )
}
