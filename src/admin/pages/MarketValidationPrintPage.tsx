import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link, useSearchParams } from 'react-router-dom'
import { FileDown } from 'lucide-react'
import { RELEASES } from '../../versions/releases'
import { ASSUMPTIONS, CALIBRATION_FACTOR, CROSS_CHECKS, DAYS, SEEDS, calibration, headline, sensitivity, validate, type Criterion } from '../data/marketValidation'
import { BUILD } from '../../lib/build'

/**
 * /admin/brain-dashboard/market-validation/print (U263, staging only,
 * RELEASES.dashValidation): the Dashboard's simulated market validation as a
 * clean A4 report, rendered through a portal outside the app shell like the
 * Feature review report (admin.css hides #root while .frp is open), always
 * light. "Export PDF" on the Dashboard opens it with ?print=1, which calls
 * window.print().
 */

function Page({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`frp-page flex flex-col gap-14 ${className}`}>{children}</section>
}
function H2({ children }: { children: string }) {
  return <h2 className="border-b border-adm-line pb-6 text-[22px] font-semibold leading-[1.25] text-adm-ink">{children}</h2>
}
const p = 'text-[14px] leading-[1.55] text-adm-ink-2'
const pct = (x: number, d = 1) => `${(Math.round(x * 100 * 10 ** d) / 10 ** d).toFixed(d)}%`
const val = (c: Criterion, x: number) => (c.id === 'safety-misses' ? String(Math.round(x)) : pct(x))

export function MarketValidationPrintPage() {
  const [params] = useSearchParams()
  const [date] = useState(() => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }))
  const v10 = validate('v10')
  const v5 = validate('v5')
  // Design v11, proposed (staging only): the market-validation UX beside v10 and v5.
  const v11 = RELEASES.uiV11 ? validate('v11') : null
  const cal = calibration()
  const sens = sensitivity()

  useEffect(() => {
    const root = document.documentElement
    const before = root.getAttribute('data-theme')
    root.setAttribute('data-theme', 'light')
    document.title = 'Simulated market validation · report'
    let t: number | undefined
    if (params.get('print') === '1') t = window.setTimeout(() => window.print(), 900)
    return () => {
      if (t) window.clearTimeout(t)
      if (before === null) root.removeAttribute('data-theme')
      else root.setAttribute('data-theme', before)
    }
  }, [params])

  return createPortal(
    <div className="frp adm-root bg-white text-adm-ink" data-print-report="market-validation">
      <div className="frp-noprint sticky top-0 z-20 flex flex-wrap items-center justify-between gap-8 border-b border-adm-line bg-adm-surface px-16 py-8">
        <Link to="/admin/brain-dashboard" className="text-[14px] font-semibold text-adm-ink hover:underline">← Back to the Dashboard</Link>
        <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-6 rounded-8 bg-adm-s1-solid px-12 py-6 text-[14px] font-semibold text-adm-on-solid">
          <FileDown size={16} aria-hidden="true" /> Print or save as PDF
        </button>
      </div>
      <div className="frp-body mx-auto flex max-w-[794px] flex-col px-16 py-16 print:max-w-none print:p-0">
        <Page>
          <span className="text-[13px] font-semibold uppercase tracking-[0.1em] text-adm-muted">Aurelia · AI brain dashboard</span>
          <h1 className="text-[34px] font-semibold leading-[1.15] tracking-[-0.02em] text-adm-ink">Simulated market validation</h1>
          <p className="text-[18px] leading-[1.5] text-adm-ink">{headline(v11 ?? v10)}</p>
          <p className={p}>{date} · version {BUILD.version} · {BUILD.commit}</p>
          <p className="rounded-8 border border-adm-warning bg-adm-warning/10 px-10 py-8 text-[14px] leading-[1.5] text-adm-ink">Simulated agents, not real users. {v10.agents.toLocaleString('en-US')} persona v5 agents, a {DAYS}-day day-by-day journey (the 30-day window plus the days 30–36 that productGoals reads), {SEEDS.length} seeds. Targets from productGoals. Real validation has not been tested.</p>
          <H2>The six criteria</H2>
          <table className="w-full border-collapse text-left text-[13px]">
            <thead><tr className="border-b border-adm-line text-adm-muted"><th className="py-4">Criterion</th><th>Target</th><th>v10 P50 (P10–P90)</th><th>v10</th><th>v5 P50 (P10–P90)</th><th>v5</th>{v11 && <><th>v11 P50 (P10–P90)</th><th>v11</th></>}</tr></thead>
            <tbody>
              {v10.criteria.map((c, i) => {
                const b = v5.criteria[i]
                return (
                  <tr key={c.id} className="border-b border-adm-line">
                    <td className="py-4 pr-8 font-medium">{c.label}</td>
                    <td>{c.id === 'safety-misses' ? '0' : `≥ ${pct(c.target, 0)}`}</td>
                    <td>{val(c, c.p50)} ({val(c, c.p10)}–{val(c, c.p90)})</td>
                    <td className="font-semibold">{c.pass ? 'Pass' : 'Fail'}</td>
                    <td>{val(b, b.p50)} ({val(b, b.p10)}–{val(b, b.p90)})</td>
                    <td className="font-semibold">{b.pass ? 'Pass' : 'Fail'}</td>
                    {v11 && (
                      <>
                        <td>{val(v11.criteria[i], v11.criteria[i].p50)} ({val(v11.criteria[i], v11.criteria[i].p10)}–{val(v11.criteria[i], v11.criteria[i].p90)})</td>
                        <td className="font-semibold">{v11.criteria[i].pass ? 'Pass' : 'Fail'}</td>
                      </>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
          {v11 && <p className={p}>Design v11, the current design: {v11.passed} of 6 (v10, the previous design: {v10.passed} of 6). It is v10 plus your week, welcome back, a reminder that learns the hour, the change after each chapter and why, Plus offered after a chapter that helped with a 7-day trial, and indirect crisis phrases routed to help. Its effect sizes are assumed, not measured; the trial and the reminder are mock and count at the mock weight.</p>}
        </Page>
        <Page>
          <H2>Calibration</H2>
          <p className={p}>The same engine on a generic meditation app, against published medians. Calibration factor on the daily chance of opening: {CALIBRATION_FACTOR} (grid fit to day 1, 7 and 30). Mean absolute error {pct(cal.meanAbsError, 2)}; {cal.allWithin ? 'every benchmark within its tolerance' : 'some benchmarks outside their tolerance'}.</p>
          <table className="w-full border-collapse text-left text-[13px]">
            <thead><tr className="border-b border-adm-line text-adm-muted"><th className="py-4">Benchmark</th><th>Published</th><th>Engine</th><th>Error</th><th>Source</th></tr></thead>
            <tbody>{cal.rows.map((r) => <tr key={r.id} className="border-b border-adm-line"><td className="py-4">{r.label}</td><td>{pct(r.benchmark)}</td><td>{pct(r.simulated)}</td><td>{(r.error * 100).toFixed(2)} pts</td><td>{r.source}<br /><span className="text-adm-muted">{r.url}</span></td></tr>)}</tbody>
          </table>
          <ul className="flex list-disc flex-col gap-4 pl-18">{CROSS_CHECKS.map((c) => <li key={c.url} className={p}>Cross-check, not fitted: {c.label}, {c.value} ({c.url})</li>)}</ul>
          <H2>What drives the result</H2>
          <table className="w-full border-collapse text-left text-[13px]">
            <thead><tr className="border-b border-adm-line text-adm-muted"><th className="py-4">Assumption (±25%)</th><th>Criteria passing, low → high</th><th>Swing</th></tr></thead>
            <tbody>{sens.map((s) => <tr key={s.id} className="border-b border-adm-line"><td className="py-4">{s.label}</td><td>{s.lowPassed} → {s.highPassed}</td><td>{s.swing.toFixed(2)}</td></tr>)}</tbody>
          </table>
          <ul className="flex list-disc flex-col gap-4 pl-18">{ASSUMPTIONS.map((a) => <li key={a.id} className={p}><b className="text-adm-ink">{a.label}.</b> {a.line}</li>)}</ul>
          <H2>Limits</H2>
          <ul className="flex list-disc flex-col gap-4 pl-18">
            <li className={p}>Every behavioural constant is ours; only the generic profile’s retention is fitted to published data, and that is a whole-category median.</li>
            <li className={p}>No persona agent carries a risk flag; safety is tested with twelve probe briefs through the design’s screen.</li>
            <li className={p}>“Pays” is intent at the free limit: nothing can be bought yet.</li>
          </ul>
        </Page>
      </div>
    </div>,
    document.body,
  )
}
