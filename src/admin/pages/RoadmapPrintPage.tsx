import { Fragment, useEffect, useMemo, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link, useSearchParams } from 'react-router-dom'
import { FileDown } from 'lucide-react'
import {
  ASSUMPTIONS,
  BRANCHES,
  DECISIONS,
  GTM,
  LANES,
  MARKETING,
  NEXT_TWO_WEEKS,
  PERSONAS,
  PHASES,
  PHASE_METRICS,
  PHASE_PLANS,
  POSITIONING,
  PRO_BRANCHES,
  PRO_COMPETITORS,
  PRO_GTM,
  PRO_METRICS,
  PRO_TRACK,
  RACI,
  RISKS,
  blockedBy,
  criticalPath,
  gateRanges,
  milestones,
  schedule,
  whereWeAre,
  type Phase,
} from '../data/roadmap'
import { Gantt } from '../components/roadmap/Gantt'
import { LANE_COLOR, fmtDate, fmtMonth, laneLabel, lower, moneyRange, planOf, weeksText } from '../components/roadmap/format'
import { BUILD } from '../../lib/build'

/**
 * /admin/roadmap/print (staging only, RELEASES.roadmap): the Roadmap as a
 * clean A4 report the product owner hands to the business owner. Same
 * approach as the Feature review report: rendered through a portal outside
 * the app shell (index.css hides #root while it is open, so no admin chrome
 * prints), always light, one section per page, the timeline on a landscape
 * page. "Export PDF" on the Roadmap opens it with ?print=1, which calls
 * window.print(); scripts/report/roadmap-pdf.mjs prints the same view to
 * docs/reports/ with Playwright. Every figure is read from data/roadmap.ts;
 * nothing is typed in here, and no internal ids are shown.
 */

function Page({ children, land = false }: { children: ReactNode; land?: boolean }) {
  return <section className={`frp-page flex flex-col gap-10 ${land ? 'rmp-land' : ''}`}>{children}</section>
}

function Head({ eyebrow, title, lead }: { eyebrow?: string; title: string; lead?: string }) {
  return (
    <header className="flex flex-col gap-3 border-b border-adm-line pb-6">
      {eyebrow && <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-adm-muted">{eyebrow}</span>}
      <h2 className="text-[22px] font-semibold leading-[1.25] text-adm-ink">{title}</h2>
      {lead && <p className={`${p} max-w-[640px]`}>{lead}</p>}
    </header>
  )
}

const p = 'text-[13px] leading-[1.45] text-adm-ink-2'
const h3 = 'text-[15px] font-semibold leading-[1.3] text-adm-ink'
const eyebrow = 'text-[13px] font-semibold uppercase tracking-[0.06em] text-adm-muted'

function Bullets({ items }: { items: string[] }) {
  return <ul className="flex list-disc flex-col gap-2 pl-16">{items.map((t) => <li key={t} className="text-[13px] leading-[1.4] text-adm-ink">{t}</li>)}</ul>
}

function Box({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rmp-card flex min-w-0 flex-1 flex-col gap-4 rounded-8 border border-adm-line p-10">
      <span className={eyebrow}>{title}</span>
      {children}
    </div>
  )
}

function Fact({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className={eyebrow}>{label}</dt>
      <dd className="text-[13px] leading-[1.4] text-adm-ink">{value}</dd>
    </div>
  )
}

function Table({ head, rows, widths }: { head: string[]; rows: ReactNode[][]; widths?: string[] }) {
  return (
    <table className="w-full table-fixed border-collapse text-left">
      {widths && <colgroup>{widths.map((w, i) => <col key={i} style={{ width: w }} />)}</colgroup>}
      <thead>
        <tr>{head.map((h) => <th key={h} scope="col" className="border-b border-adm-ink px-6 py-4 text-[13px] font-semibold text-adm-ink">{h}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className="break-inside-avoid border-b border-adm-line align-top">
            {r.map((c, j) => <td key={j} className={`px-6 py-3 text-[13px] leading-[1.4] ${j === 0 ? 'font-semibold text-adm-ink' : 'text-adm-ink'}`}>{c}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const phaseName = (id: Phase['id']) => { const x = PHASES.find((y) => y.id === id)!; return `Phase ${x.n} · ${x.name}` }
const proTotal = PRO_TRACK.reduce<[number, number]>((a, t) => [a[0] + t.budget[0], a[1] + t.budget[1]], [0, 0])
const total = PHASE_PLANS.reduce<[number, number]>((a, t) => [a[0] + t.budget[0], a[1] + t.budget[1]], [0, 0])

export function RoadmapPrintPage() {
  const [params] = useSearchParams()
  const now = useMemo(() => whereWeAre(), [])
  const [date] = useState(() => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }))
  const ranges = gateRanges()
  const sched = schedule()
  const crit = criticalPath()
  const months = milestones()

  useEffect(() => {
    const root = document.documentElement
    const before = root.getAttribute('data-theme')
    root.setAttribute('data-theme', 'light')
    document.title = 'Roadmap · report'
    let t: number | undefined
    if (params.get('print') === '1') t = window.setTimeout(() => window.print(), 900)
    return () => {
      if (t) window.clearTimeout(t)
      if (before === null) root.removeAttribute('data-theme')
      else root.setAttribute('data-theme', before)
    }
  }, [params])

  return createPortal(
    <div className="frp rmp adm-root bg-white text-adm-ink" data-print-report="">
      <div className="frp-noprint sticky top-0 z-20 flex flex-wrap items-center justify-between gap-8 border-b border-adm-line bg-adm-surface px-16 py-8">
        <Link to="/admin/roadmap" className="text-[14px] font-semibold text-adm-ink hover:underline">← Back to the roadmap</Link>
        <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-6 rounded-8 bg-adm-s1-solid px-12 py-6 text-[14px] font-semibold text-adm-on-solid">
          <FileDown size={16} aria-hidden="true" /> Print or save as PDF
        </button>
      </div>

      <div className="frp-body mx-auto flex max-w-[794px] flex-col px-16 py-16 print:max-w-none print:p-0">
        {/* Cover */}
        <Page>
          <div className="frp-cover flex flex-1 flex-col justify-between gap-24">
            <div className="flex flex-col gap-12 pt-48">
              <span className="text-[13px] font-semibold uppercase tracking-[0.1em] text-adm-muted">Aurelia · proposal</span>
              <h1 className="text-[40px] font-semibold leading-[1.1] tracking-[-0.02em] text-adm-ink">Roadmap</h1>
              <p className="max-w-[540px] text-[18px] leading-[1.5] text-adm-ink-2">From a designed prototype to a product real people use and pay for: four phases, each ending in a go / no-go gate with a worst-case branch, and Aurelia Pro, the corporate wellness track, planned beside them.</p>
              <p className="max-w-[540px] text-[14px] leading-[1.5] text-adm-ink-2">Starts Monday {fmtDate(0)} · {PHASES.length} phases · {moneyRange(total)} for the consumer plan plus about {moneyRange(proTotal)} for Aurelia Pro, inside the phase budgets.</p>
            </div>
            <div className="flex flex-col gap-6 border-t border-adm-line pt-12">
              <p className={p}><span className="font-semibold text-adm-ink">Prepared for:</span> the business owner</p>
              <p className={p}><span className="font-semibold text-adm-ink">Prepared by:</span> the product owner</p>
              <p className={p}><span className="font-semibold text-adm-ink">Date:</span> {date} · version {BUILD.version}</p>
              <p className="rounded-8 border border-adm-warning bg-adm-warning/10 px-10 py-8 text-[13px] leading-[1.5] text-adm-ink">This is a proposal. Every duration is a range, every headcount an assumption and every target a target, not a forecast: no real user, supplier or buyer exists today. The business owner’s Backend API Plan v2 (Pilot) has not been read yet; only its 200-hour figure has reached us.</p>
            </div>
          </div>
        </Page>

        {/* Executive summary */}
        <Page>
          <Head eyebrow="Summary" title="Executive summary" />
          <h3 className={h3}>Where we are today</h3>
          <p className={p}>{`Real-market readiness is ${now.real} of 100 against ${now.built} for the design. Aurelia is a ${now.stage.toLowerCase()}: no backend, no connected supplier, no real user and no safety floor yet.${now.next ? ` ${now.next} needs a real score of ${now.pilotRealAt}.` : ''}`}</p>
          <div className="grid grid-cols-4 gap-8">
            {[
              [`${now.real} / 100`, 'Real-market readiness', `Design ${now.built} / 100`],
              [String(now.world.realUsers), 'Real users', `${now.world.interviews} interviews held`],
              [String(now.world.suppliersConnected), 'Suppliers connected', `${now.world.sessionsGenerated} sessions generated`],
              [`${now.world.safetyPiecesLive} of ${now.world.safetyPiecesNeeded}`, 'Safety pieces live', `Backend ${now.world.backendHoursBuilt} of about ${now.world.backendHoursPlanned} hours`],
            ].map(([v, l, n]) => (
              <div key={l} className="rounded-8 border border-adm-line p-10">
                <div className="text-[24px] font-semibold tabular-nums text-adm-ink">{v}</div>
                <div className="text-[13px] font-semibold text-adm-ink">{l}</div>
                <div className="text-[13px] text-adm-muted">{n}</div>
              </div>
            ))}
          </div>
          <h3 className={h3}>The four phases at a glance</h3>
          <Table
            head={['Phase', 'Length', 'Gate window', 'Budget', 'People', 'Real readiness at the gate']}
            widths={['22%', '11%', '19%', '13%', '19%', '16%']}
            rows={PHASES.map((ph, i) => [
              <span key="n">{`Phase ${ph.n} · ${ph.name}`}</span>,
              weeksText(ph.weeks),
              `${fmtMonth(ranges[i].lo)} – ${fmtMonth(ranges[i].hi)}`,
              moneyRange(planOf(ph.id).budget),
              ph.headcount.replace(/\s*\(.*$/, ''),
              `${ph.realAtExit[0]}–${ph.realAtExit[1]} of 100`,
            ])}
          />
          <ul className="flex list-disc flex-col gap-4 pl-16">
            <li className={p}><span className="font-semibold text-adm-ink">The first go / no-go on real people is Gate 1,</span> between {fmtDate(ranges[1].lo)} and {fmtDate(ranges[1].hi)}. Gate 0 only asks whether it is safe to invite strangers.</li>
            <li className={p}><span className="font-semibold text-adm-ink">{crit.length} pieces of work set the pilot date.</span> A week late on any of them is a week late at the gate; everything else has slack and gives way first.</li>
            <li className={p}><span className="font-semibold text-adm-ink">Every gate has a worst-case branch,</span> with the number that triggers it, the signal that comes before, and the fork if the branch fails too: {BRANCHES.length} for the consumer plan and {PRO_BRANCHES.length} for Aurelia Pro.</li>
            <li className={p}><span className="font-semibold text-adm-ink">Aurelia Pro is a fifth lane,</span> not an afterthought: design partners first, then paid pilots, then contracts, about {moneyRange(proTotal)} in all, with an HR dashboard that only ever shows aggregate, anonymous figures.</li>
            <li className={p}><span className="font-semibold text-adm-ink">{DECISIONS.length} decisions are needed from the business owner.</span> The first three unblock the backend this month.</li>
          </ul>
          <h3 className={h3}>{`The ${crit.length} pieces of work that set the pilot date`}</h3>
          <Table
            head={['Order', 'Work', 'Workstream', 'Weeks']}
            widths={['9%', '41%', '30%', '20%']}
            rows={crit.map((b, i) => [String(i + 1), b.label, laneLabel(b.lane), `${b.from}–${b.to}`])}
          />
          <p className="rounded-8 border border-adm-line bg-adm-hover px-10 py-8 text-[13px] leading-[1.5] text-adm-ink"><strong>Not yet read:</strong> the Backend API Plan v2 (Pilot). Only its 200-hour figure has reached us, so every backend date here is a range around that figure and moves once the plan is read.</p>
        </Page>

        {/* Timeline (landscape) */}
        <Page land>
          <div className="flex items-end justify-between gap-16 border-b border-adm-line pb-4">
            <h2 className="text-[22px] font-semibold leading-[1.25] text-adm-ink">Timeline, gates and worst-case branches</h2>
            <p className={`${p} max-w-[420px] text-right`}>{`Each phase is drawn at the middle of its range from ${fmtDate(0)}. The critical path is outlined; the dashed branches under the gates are the worst cases.`}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-16 gap-y-4 text-[13px] text-adm-ink-2">
            {LANES.map((l) => (
              <span key={l.id} className="inline-flex items-center gap-6"><span aria-hidden="true" className="size-10 rounded-2" style={{ background: LANE_COLOR[l.id] }} />{l.label}</span>
            ))}
            <span className="inline-flex items-center gap-6"><span aria-hidden="true" className="h-10 w-16 rounded-4 border-2 border-adm-accent" />Critical path</span>
          </div>
          <div className="rmp-gantt"><Gantt /></div>
        </Page>

        {/* One or two pages per phase */}
        {PHASES.map((ph, i) => {
          const plan = planOf(ph.id)
          return (
            <Fragment key={ph.id}>
              <Page>
                <Head eyebrow={`Phase ${ph.n} · ${weeksText(ph.weeks)} · ${moneyRange(plan.budget)}`} title={ph.name} />
                <p className="text-[15px] leading-[1.5] text-adm-ink">{ph.goal}</p>
                <dl className="grid grid-cols-4 gap-10 rounded-8 border border-adm-line p-10">
                  <Fact label="Length" value={`${weeksText(ph.weeks)} (${fmtDate(sched[i].start)} to ${fmtDate(sched[i].end)} at the middle)`} />
                  <Fact label="Budget" value={moneyRange(plan.budget)} />
                  <Fact label="People" value={ph.headcount} />
                  <Fact label="Real readiness at the gate" value={`${ph.realAtExit[0]}–${ph.realAtExit[1]} of 100`} />
                </dl>
                <h3 className={h3}>Deliverables by workstream</h3>
                <div className="grid grid-cols-2 gap-8">
                  {LANES.map((l) => (
                    <div key={l.id} className={l.id === 'pro' ? 'col-span-2 flex' : 'flex'}><Box title={l.label}><Bullets items={ph.deliverables[l.id]} /></Box></div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-8">
                  <Box title="Team"><Bullets items={ph.team} /></Box>
                  <Box title={`Budget · ${moneyRange(plan.budget)}`}><Bullets items={plan.budgetSplit} /></Box>
                </div>
              </Page>
              <Page>
                <Head eyebrow={`Phase ${ph.n} · ${ph.name}`} title="Hiring, gate and exit" />
                <h3 className={h3}>Hiring by role and week</h3>
                <Table head={['Role', 'When', 'Type']} widths={['56%', '24%', '20%']} rows={plan.hiring.map((h) => [h.role, h.when, h.type])} />
                <h3 className={h3}>{ph.gate.name}</h3>
                <div className="rmp-card flex flex-col gap-6 rounded-8 border border-adm-ink p-10">
                  <p className="text-[14px] font-semibold leading-[1.4] text-adm-ink">{ph.gate.question}</p>
                  <p className={p}><span className="font-semibold text-adm-ink">Go:</span> {ph.gate.go}</p>
                  <p className={p}><span className="font-semibold text-adm-ink">No-go:</span> {ph.gate.noGo}</p>
                  <p className={p}>Earliest week {ranges[i].lo} ({fmtDate(ranges[i].lo)}), latest week {ranges[i].hi} ({fmtDate(ranges[i].hi)}).</p>
                </div>
                <h3 className={h3}>Gate KPIs and the line below which we branch</h3>
                <Table head={['KPI', 'Target', 'Branch below']} widths={['40%', '25%', '35%']} rows={plan.gateKpis.map((k) => [k.kpi, k.target, k.branchBelow])} />
                <div className="grid grid-cols-2 gap-8">
                  <Box title="Exit criteria"><Bullets items={ph.exit.map((e) => e.text)} /></Box>
                  <Box title="What we will not do"><Bullets items={plan.notDo} /></Box>
                </div>
              </Page>
            </Fragment>
          )
        })}

        {/* Aurelia Pro */}
        <Page>
          <Head eyebrow="Aurelia Pro (corporate wellness)" title="A planned track beside the consumer plan" lead={`Team plans for employers, sold to HR and People leads, built on the consumer engine. Design partners first, then paid pilots, then contracts. About ${moneyRange(proTotal)} across the four phases, inside the phase budgets. HR only ever sees aggregate, anonymous figures, and never a group under 10 people.`} />
          <Table
            head={['Phase', 'What Pro is in this phase', 'Budget', 'Gate']}
            widths={['16%', '46%', '11%', '27%']}
            rows={PRO_TRACK.map((t) => [phaseName(t.phase), t.headline, moneyRange(t.budget), t.gate.name.replace(/^Pro gate \d · /, '')])}
          />
          <h3 className={h3}>What competitors sell to employers</h3>
          <Table head={['Competitor', 'Offer', 'Price (public estimate)']} widths={['18%', '44%', '38%']} rows={PRO_COMPETITORS.map((c) => [c.name, c.offer, c.price])} />
          <p className="text-[13px] text-adm-muted">No vendor publishes a list price; figures are procurement-platform and review-site estimates.</p>
          <Box title="Positioning">
            <p className="text-[13px] leading-[1.45] text-adm-ink">{POSITIONING.statement}</p>
          </Box>
        </Page>
        {PRO_TRACK.map((t) => (
          <Page key={t.phase}>
            <Head eyebrow={`Aurelia Pro · ${phaseName(t.phase)}`} title={t.gate.name.replace(/^Pro gate \d · /, 'Gate: ')} lead={t.headline} />
            <div className="grid grid-cols-2 gap-10">
              <Box title="Offer"><Bullets items={t.offer} /></Box>
              <Box title="Pricing hypotheses"><Bullets items={t.pricing} /></Box>
            </div>
            <dl className="grid grid-cols-2 gap-10 rounded-8 border border-adm-line p-10">
              <Fact label="Ideal customer" value={`${t.icp.size}; ${lower(t.icp.industries)}`} />
              <Fact label="Buyer" value={t.icp.buyer} />
              <Fact label="Sales motion" value={t.motion} />
              <Fact label="Team" value={t.team} />
            </dl>
            <h3 className={h3}>{`${t.gate.name} · KPIs`}</h3>
            <Table head={['KPI', 'Target', 'Branch below']} widths={['38%', '27%', '35%']} rows={t.gate.kpis.map((k) => [k.kpi, k.target, k.branchBelow])} />
            <div className="grid grid-cols-2 gap-10">
              <Box title="Depends on"><Bullets items={t.dependencies} /></Box>
              <Box title={`Pro budget · ${moneyRange(t.budget)}`}><p className={p}>Inside the phase budget of {moneyRange(planOf(t.phase).budget)}, beside the consumer plan.</p></Box>
            </div>
          </Page>
        ))}

        {/* Marketing */}
        <Page>
          <Head eyebrow="Marketing" title="Positioning and who we recruit first" lead={POSITIONING.statement} />
          <dl className="grid grid-cols-2 gap-10 rounded-8 border border-adm-line p-10">
            <Fact label="Category" value={POSITIONING.category} />
            <Fact label="Against" value={POSITIONING.against} />
            <Fact label="Proof" value={POSITIONING.proof} />
            <Fact label="Claims rule" value="Wellness words only: “helps you wind down”, never “treats insomnia”." />
          </dl>
          <h3 className={h3}>Who we recruit first</h3>
          <p className={p}>{`Drawn from four of the five segments of the persona set (${now.bySegment.map(([s, n]) => `${s} ${n}`).join(' · ')} of ${now.personas.toLocaleString('en-US')}). They describe who we recruit; they are not measured people.`}</p>
          <div className="grid grid-cols-2 gap-8">
            {PERSONAS.map((x) => (
              <Box key={x.name} title={x.segment}>
                <span className={h3}>{x.name}</span>
                <p className={p}>{x.who}</p>
                <p className="text-[13px] leading-[1.4] text-adm-ink">{x.why}</p>
                <p className="text-[13px] text-adm-muted">Reach: {x.channel}</p>
              </Box>
            ))}
          </div>
        </Page>
        {GTM.map((g) => {
          const m = MARKETING.find((x) => x.phase === g.phase)!
          return (
            <Page key={g.phase}>
              <Head eyebrow={`Marketing · ${phaseName(g.phase)}`} title={`Go-to-market · ${moneyRange(g.budget)}`} lead={m.positioning} />
              <dl className="grid grid-cols-2 gap-10 rounded-8 border border-adm-line p-10">
                <Fact label="Ideal customer" value={m.icp} />
                <Fact label="Message" value={m.message} />
                <Fact label="Pricing" value={m.pricing} />
                <Fact label="Funnel targets" value={m.funnel.map((f) => `${f.metric}: ${f.target}`).join(' · ')} />
              </dl>
              <h3 className={h3}>Channel plan</h3>
              <Table head={['Channel', 'Budget', 'Goal']} widths={['42%', '16%', '42%']} rows={g.channelPlan.map((c) => [c.channel, c.budget, c.goal])} />
              <div className="grid grid-cols-2 gap-10">
                <Box title="Pricing experiments"><Bullets items={g.pricingExperiments} /></Box>
                <Box title="Hypotheses to test"><Bullets items={m.hypotheses} /></Box>
                <Box title="Content themes"><Bullets items={g.contentThemes} /></Box>
                <Box title="Launch moments"><Bullets items={g.launchMoments} /></Box>
                <Box title="Partnerships"><Bullets items={g.partnerships} /></Box>
                <Box title="Brand and PR"><Bullets items={g.brandPr} /></Box>
              </div>
            </Page>
          )
        })}
        <Page>
          <Head eyebrow="Marketing · Aurelia Pro" title="Corporate go-to-market per phase" lead="Founder-led discovery first, then pilots as references, then benefit platforms and brokers. Spend sits inside the Pro budget." />
          {PRO_GTM.map((g) => (
            <div key={g.phase} className="rmp-card flex flex-col gap-4">
              <h3 className={h3}>{`${phaseName(g.phase)} · ${moneyRange(g.budget)}`}</h3>
              <Table head={['Channel', 'Budget', 'Goal']} widths={['46%', '14%', '40%']} rows={g.channels.map((c) => [c.channel, c.budget, c.goal])} />
              <p className={p}><span className="font-semibold text-adm-ink">Partners:</span> {g.partners}. <span className="font-semibold text-adm-ink">Content:</span> {g.content.join('; ')}.</p>
            </div>
          ))}
        </Page>

        {/* Risks and branches */}
        <Page>
          <Head eyebrow="Risks" title="What could go wrong, and the line that says it has" lead="Each risk has a measurable trigger and a contingency; the worst cases that cut a gate have their own branch on the following pages." />
          <Table
            head={['Risk', 'Likelihood', 'Impact', 'Trigger', 'Contingency', 'Owner']}
            widths={['19%', '9%', '8%', '20%', '28%', '16%']}
            rows={RISKS.map((r) => [r.risk, r.likelihood, r.impact, r.trigger, r.mitigation, r.owner])}
          />
          <h3 className="mt-8 border-b border-adm-line pb-4 text-[18px] font-semibold text-adm-ink">The branch from each gate to its contingency</h3>
          <p className={p}>If the trigger is hit, the contingency path runs instead of the plan; if that fails too, the next fork applies.</p>
          {BRANCHES.map((b) => (
            <div key={b.id} className="rmp-card flex flex-col gap-4 rounded-8 border border-adm-line p-8">
              <div className="flex items-baseline justify-between gap-8">
                <span className="text-[15px] font-semibold text-adm-ink">{b.risk}</span>
                <span className="text-[13px] text-adm-muted">{PHASES[Number(b.gate.slice(1))].gate.name}</span>
              </div>
              <dl className="grid grid-cols-2 gap-x-12 gap-y-4">
                <Fact label="Trigger" value={b.trigger} />
                <Fact label="Early warning" value={b.earlyWarning} />
                <Fact label={`Contingency · ${b.path}`} value={b.detail} />
                <Fact label="Time and money" value={`${b.cost}. ${b.costImpact}.`} />
                <Fact label="Owner" value={b.owner} />
                <Fact label="If that fails too" value={`${b.then.trigger}: ${lower(b.then.path)}`} />
              </dl>
            </div>
          ))}
          <h3 className="mt-8 border-b border-adm-line pb-4 text-[18px] font-semibold text-adm-ink">Where the corporate track can fail</h3>
          <p className={p}>Three worst cases for Aurelia Pro, each with the number that triggers it, the signal before it and the contingency. None of them stops the consumer plan.</p>
          {PRO_BRANCHES.map((b) => (
            <div key={b.id} className="rmp-card flex flex-col gap-4 rounded-8 border border-adm-line p-8">
              <div className="flex items-baseline justify-between gap-8">
                <span className="text-[15px] font-semibold text-adm-ink">{b.risk}</span>
                <span className="text-[13px] text-adm-muted">{b.gate}</span>
              </div>
              <dl className="grid grid-cols-2 gap-x-12 gap-y-4">
                <Fact label="Trigger" value={b.trigger} />
                <Fact label="Early warning" value={b.earlyWarning} />
                <Fact label="Contingency" value={b.contingency} />
                <Fact label="Impact" value={b.impact} />
                <Fact label="Owner" value={b.owner} />
              </dl>
            </div>
          ))}
        </Page>

        {/* Milestones */}
        <Page>
          <Head eyebrow="Month by month" title="What ships, and what it waits for" lead="A piece of work ships in the month its bar ends on the timeline (the middle of each range). Critical-path items are marked; “Blocked by” names what must land first." />
          <table className="w-full table-fixed border-collapse text-left">
            <colgroup><col style={{ width: '13%' }} /><col style={{ width: '22%' }} /><col style={{ width: '35%' }} /><col style={{ width: '30%' }} /></colgroup>
            <thead>
              <tr>{['Month', 'Workstream', 'Item', 'Blocked by'].map((h) => <th key={h} scope="col" className="border-b border-adm-ink px-6 py-4 text-[13px] font-semibold text-adm-ink">{h}</th>)}</tr>
            </thead>
            <tbody>
              {months.flatMap((m) => [
                ...m.gates.map((g) => (
                  <tr key={`${m.month}-${g}`} className="break-inside-avoid border-b border-adm-line bg-adm-hover align-top">
                    <td className="px-6 py-4 text-[13px] font-semibold text-adm-ink">{m.month}</td>
                    <td className="px-6 py-4 text-[13px] font-semibold text-adm-ink">Gate</td>
                    <td className="px-6 py-4 text-[13px] font-semibold text-adm-ink" colSpan={2}>{g}</td>
                  </tr>
                )),
                ...m.ships.map((s) => (
                  <tr key={`${m.month}-${s.id}`} className="break-inside-avoid border-b border-adm-line align-top">
                    <td className="px-6 py-4 text-[13px] font-semibold tabular-nums text-adm-ink">{m.month}</td>
                    <td className="px-6 py-4 text-[13px] text-adm-ink-2">{laneLabel(s.lane)}</td>
                    <td className={`px-6 py-4 text-[13px] text-adm-ink ${s.critical ? 'font-semibold' : ''}`}>{s.label}{s.critical ? ' (critical path)' : ''}</td>
                    <td className="px-6 py-4 text-[13px] text-adm-ink-2">{blockedBy(s.id).join(', ')}</td>
                  </tr>
                )),
              ])}
            </tbody>
          </table>

        {/* Metrics */}
          <Head eyebrow="Targets per phase" title="Activation, retention, NPS, paid share and readiness" lead="Funnel targets are the Business funnel’s own; NPS and the sleep outcome are our judgement. Before the pilot nothing is measured on strangers, so Phase 0 reads “internal only”. Each is a target, not a forecast." />
          <Table
            head={['Metric', ...PHASES.map((x) => `Phase ${x.n} · ${x.name}`)]}
            widths={['20%', '20%', '20%', '20%', '20%']}
            rows={PHASE_METRICS.map((m) => [m.label, ...PHASES.map((x) => m.values[x.id])])}
          />
          <h3 className={h3}>Aurelia Pro (B2B)</h3>
          <p className={p}>Seat and buying targets per phase, from the product goals. Counted per seat and per company; HR never sees a person.</p>
          <Table
            head={['Metric', ...PHASES.map((x) => `Phase ${x.n} · ${x.name}`)]}
            widths={['20%', '20%', '20%', '20%', '20%']}
            rows={PRO_METRICS.map((m) => [m.label, ...PHASES.map((x) => m.values[x.id])])}
          />
        </Page>

        {/* Assumptions and decisions */}
        <Page>
          <Head eyebrow="Decisions" title={`${DECISIONS.length} decisions for the business owner`} lead="The first three unblock the backend this month; the rest are needed before Gate 0." />
          <Table
            head={['', 'Decision', 'Options', 'We recommend', 'Needed by']}
            widths={['5%', '19%', '23%', '33%', '20%']}
            rows={DECISIONS.map((d) => [d.id, d.question, d.options, d.recommend, d.by])}
          />
          <h3 className={h3}>The next two weeks: what starts now</h3>
          <Table head={['When', 'What', 'Owner']} widths={['14%', '64%', '22%']} rows={NEXT_TWO_WEEKS.map((n) => [n.when, n.what, n.owner])} />
        </Page>
        <Page>
          <Head eyebrow="Limits and owners" title="Assumptions and who owns what" />
          <ul className="flex list-disc flex-col gap-4 pl-16">{ASSUMPTIONS.map((a) => <li key={a} className="text-[13px] leading-[1.45] text-adm-ink">{a}</li>)}</ul>
          <h3 className={h3}>Phase assumptions</h3>
          <div className="grid grid-cols-2 gap-8">
            {PHASES.map((ph) => (
              <Box key={ph.id} title={`Phase ${ph.n} · ${ph.name}`}><Bullets items={ph.assumptions} /></Box>
            ))}
          </div>
          <h3 className={h3}>Who owns what</h3>
          <p className={p}>Roles, not names: one accountable role per workstream, the people who do the work, who is asked and who is told.</p>
          <Table
            head={['Workstream', 'Accountable', 'Responsible', 'Consulted', 'Informed']}
            widths={['16%', '22%', '24%', '22%', '16%']}
            rows={RACI.map((r) => [laneLabel(r.lane), r.accountable, r.responsible, r.consulted, r.informed])}
          />
        </Page>
      </div>
    </div>,
    document.body,
  )
}
