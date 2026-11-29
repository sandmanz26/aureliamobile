import { ArrowDown, ArrowRight, ArrowUp, Minus, PanelRightOpen } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Panel } from '../../components/ui'
import { buyerTests, pctOf, usd, type BuyerTestModel } from '../../data/buyerTestList'
import { useDetail } from './DetailDrawer'

/*
 * Buyer agent report → Summary: every buyer test, newest first (U164, J220).
 * A row opens the shared reports drawer with that test's summary, what it
 * is made of and what changed from the test before, then "View full
 * detail". Every figure comes from data/buyerTestList.ts.
 */

const fmtDate = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

function Delta({ v, label }: { v: number; label: string }) {
  const Icon = v > 0 ? ArrowUp : v < 0 ? ArrowDown : Minus
  const tone = v > 0 ? 'text-adm-good-ink' : v < 0 ? 'text-adm-critical-ink' : 'text-adm-muted'
  return (
    <span className={`inline-flex items-center gap-2 tabular-nums ${tone}`}>
      <Icon size={12} aria-hidden="true" />
      <span className="sr-only">{v > 0 ? 'up' : v < 0 ? 'down' : 'no change'} </span>
      {Math.abs(v)} pts <span className="text-adm-muted">{label}</span>
    </span>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-6 border-t border-adm-line pt-10">
      <h3 className="text-12 font-semibold text-adm-ink">{title}</h3>
      {children}
    </section>
  )
}

function Rows({ rows }: { rows: { label: string; text: string }[] }) {
  return (
    <dl className="flex flex-col gap-6 text-12">
      {rows.map((r) => (
        <div key={r.label} className="flex min-w-0 flex-col gap-2">
          <dt className="font-semibold text-adm-ink-2">{r.label}</dt>
          <dd className="break-words text-adm-ink">{r.text}</dd>
        </div>
      ))}
    </dl>
  )
}

function FullDetail({ t }: { t: BuyerTestModel }) {
  const cls = 'inline-flex items-center gap-6 self-start rounded-8 bg-adm-ink px-12 py-8 text-13 font-medium text-adm-surface hover:opacity-90'
  const body = (
    <>
      View full detail <ArrowRight size={14} aria-hidden="true" />
    </>
  )
  return (
    <div className="flex flex-wrap items-center gap-8 border-t border-adm-line pt-12">
      {t.full.to.startsWith('/') ? (
        <Link to={t.full.to} data-full-detail className={cls}>
          {body}
        </Link>
      ) : (
        // Tests 8 and 9 live in this page's Detail tab: a real navigation, as the Summary lines do, so the tab and the anchor both apply.
        <a href={t.full.to} data-full-detail className={cls}>
          {body}
        </a>
      )}
      <span className="text-12 text-adm-muted">{t.full.label}</span>
    </div>
  )
}

/** The drawer body for one test: summary, made of, changed, then the way to the full detail. */
export function TestDrawerBody({ t }: { t: BuyerTestModel }) {
  return (
    <div className="flex flex-col gap-12">
      <Section title="What was tested">
        <Rows rows={[...(t.offers.a ? [{ label: 'Offer A', text: t.offers.a }] : []), { label: t.offers.a ? 'Offer B' : 'Offer', text: t.offers.b }]} />
      </Section>
      <Section title="Who was asked">
        <p className="text-12 text-adm-ink">{t.panel.note}</p>
      </Section>
      <Section title="Headline results (simulated)">
        <dl className="grid grid-cols-2 gap-8">
          {[
            ...(t.tryA ? [['Would try A', `${pctOf(t.tryA)} (${t.tryA.k} of ${t.tryA.n})`]] : []),
            [t.tryA ? 'Would try B' : 'Would try', `${pctOf(t.tryB)} (${t.tryB.k} of ${t.tryB.n})`],
            ...(t.payA ? [['Would pay A', `${pctOf(t.payA)} (${t.payA.k} of ${t.payA.n})`]] : []),
            [t.payA ? 'Would pay B' : 'Would pay', `${pctOf(t.payB)} (${t.payB.k} of ${t.payB.n})`],
            ['Fair price', t.fair ? `${usd(t.fair.low)}–${usd(t.fair.high)}` : 'Not asked'],
          ].map(([l, v]) => (
            <div key={l} className="flex min-w-0 flex-col gap-2 rounded-8 border border-adm-line bg-adm-bg p-10">
              <dt className="text-11 text-adm-muted">{l}</dt>
              <dd className="text-14 font-semibold break-words tabular-nums text-adm-ink">{v}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section title="Top objections">
        <ol className="flex list-decimal flex-col gap-2 pl-18 text-12 text-adm-ink">
          {t.objections.map((o) => (
            <li key={o.label}>
              {o.label} <span className="tabular-nums text-adm-muted">({o.count} of {o.n})</span>
            </li>
          ))}
        </ol>
      </Section>
      <Section title="What this test is made of">
        <Rows rows={t.madeOf.map((m) => ({ label: m.label, text: m.value }))} />
      </Section>
      <Section title="What changed from the previous test">
        {t.changed.warnings.map((w) => (
          <p key={w} className="rounded-8 border border-adm-line bg-adm-bg p-8 text-12 text-adm-ink">
            <span className="font-semibold">Not like for like. </span>
            {w}
          </p>
        ))}
        <Rows rows={t.changed.lines} />
        {t.changed.flips && (
          <p className="text-12 text-adm-ink">
            <span className="font-semibold">People who flipped: {t.changed.flips.count}. </span>
            {t.changed.flips.note}
          </p>
        )}
      </Section>
      <FullDetail t={t} />
    </div>
  )
}

export function BuyerTestList() {
  const tests = useMemo(() => buyerTests(), [])
  const open = useDetail()
  return (
    <Panel title="Every buyer test, newest first" description="Simulated people, not real buyers. Tap a test for what it was made of and what changed from the one before.">
      <ul className="flex flex-col gap-8" aria-label="Buyer tests">
        {tests.map((t) => (
          <li key={t.version}>
            <button
              type="button"
              data-test-row={t.version}
              onClick={() =>
                open({
                  kicker: `Buyer test ${t.version} · ${fmtDate(t.date)}`,
                  title: `Test ${t.version}: ${t.what}`,
                  labels: ['prediction'],
                  extra: <TestDrawerBody t={t} />,
                })
              }
              className="flex w-full min-w-0 flex-col gap-6 rounded-8 border border-adm-line bg-adm-surface p-12 text-left hover:bg-adm-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adm-ink"
            >
              <span className="flex w-full flex-wrap items-baseline gap-8">
                <span className="text-14 font-semibold text-adm-ink">Test {t.version}</span>
                <span className="text-12 text-adm-muted">{fmtDate(t.date)}</span>
                {t.latest && <span className="rounded-full bg-adm-ink px-8 py-2 text-11 font-semibold text-adm-surface">Latest</span>}
                <span className="ml-auto inline-flex items-center gap-4 text-12 text-adm-ink-2">
                  {t.panel.size} people <PanelRightOpen size={12} aria-hidden="true" />
                </span>
              </span>
              <span className="text-13 text-adm-ink">{t.what}</span>
              <span className="flex flex-wrap gap-x-16 gap-y-4 text-12 text-adm-ink-2">
                <span>
                  Would try <span className="font-semibold tabular-nums text-adm-ink">{pctOf(t.tryB)}</span>
                </span>
                <span>
                  Would pay <span className="font-semibold tabular-nums text-adm-ink">{pctOf(t.payB)}</span>
                </span>
                <span>
                  Fair price <span className="font-semibold tabular-nums text-adm-ink">{t.fair ? `${usd(t.fair.low)}–${usd(t.fair.high)}` : 'not asked'}</span>
                </span>
              </span>
              <span className="flex flex-wrap gap-x-16 gap-y-4 text-12">
                {t.delta ? (
                  <>
                    <span className="text-adm-muted">vs test {t.previous}:</span>
                    <Delta v={t.delta.try} label="try" />
                    <Delta v={t.delta.pay} label="pay" />
                    {!t.delta.likeForLike && <span className="text-adm-muted">different offer</span>}
                  </>
                ) : (
                  <span className="text-adm-muted">First test</span>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
