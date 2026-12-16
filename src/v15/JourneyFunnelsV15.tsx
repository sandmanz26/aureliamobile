import { JOURNEY_MILESTONE_GOALS, goal } from '../admin/data/productGoals'
import type { ClickEvent } from '../demo/insights/tracker'
import { coachConversions, featuresUsed, kickstartFunnel, milestoneFunnel, screenTimes, type FunnelStep } from './events'

const pct = (n: number) => `${Math.round(n * 100)}%`
const targetOf = (metric: (typeof JOURNEY_MILESTONE_GOALS)[number]['metric']) => {
  const g = goal(metric)
  return g.unit === 'share' ? pct(g.target) : String(g.target)
}

function Funnel({ steps }: { steps: FunnelStep[] }) {
  return (
    <ol className="flex flex-col gap-8">
      {steps.map((s) => (
        <li key={s.label} className="grid grid-cols-[minmax(0,1fr)_96px_36px_44px] items-center gap-10 text-[13px]">
          <span className="truncate text-text-primary">{s.label}</span>
          <span className="h-6 overflow-hidden rounded-full bg-background-elevated">
            <span className="block h-full rounded-full bg-[#ff881b]" style={{ width: `${Math.round(s.share * 100)}%` }} />
          </span>
          <span className="text-right tabular-nums text-text-secondary">{s.people}</span>
          <span className="text-right tabular-nums text-text-secondary">{steps[0].people ? pct(s.share) : '—'}</span>
        </li>
      ))}
    </ol>
  )
}

function Box({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <section className="min-w-0 rounded-16 border border-border-subtle bg-surface-default p-16">
      <h3 className="text-style-body font-semibold text-text-primary">{title}</h3>
      <p className="text-style-caption mt-2 mb-12 text-text-secondary">{hint}</p>
      {children}
    </section>
  )
}

/**
 * /__demo/insights → Guided journeys (design v15): the kickstart funnel, the
 * milestone funnel toward the MVP validation goals, the coach card's assisted
 * conversions, time on each screen and features used. Counted from the
 * `event` lines (src/v15/events.ts), per browser session.
 */
export function JourneyFunnelsV15({ events }: { events: ClickEvent[] }) {
  const ev = events.filter((e) => e.type === 'event')
  const coach = coachConversions(ev)
  const times = screenTimes(ev).slice(0, 8)
  const feats = featuresUsed(ev).slice(0, 8)
  return (
    <section data-v15-funnels="" aria-label="Guided journeys" className="mt-24">
      <h2 className="text-style-title-small font-semibold text-text-primary">Guided journeys (design v15)</h2>
      <p className="text-style-caption mt-4 max-w-[760px] text-text-secondary">
        {ev.length} journey events in these filters, counted per browser session. Measured from this deployment’s visitors; the goals and targets are from the product goals tree.
      </p>
      <div className="mt-12 grid grid-cols-1 gap-16 lg:grid-cols-2">
        <Box title="Kickstart → chapter 1" hint="Opened Start your first StateFlip, answered, pressed Begin, chapter 1 played.">
          <Funnel steps={kickstartFunnel(ev)} />
        </Box>
        <Box title="Milestones (MVP validation)" hint="Of the sessions that began a StateFlip, how many reached each milestone.">
          <Funnel steps={milestoneFunnel(ev)} />
        </Box>
        <Box title="Assisted conversions" hint="The coach card: shown → tapped → a chapter played from it, per moment.">
          {coach.length ? (
            <ul className="flex flex-col gap-14">
              {coach.map((c) => (
                <li key={c.moment}>
                  <p className="mb-6 text-[13px] font-semibold capitalize text-text-primary">{c.moment}</p>
                  <Funnel steps={c.steps} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[13px] text-text-secondary">No coach card shown yet.</p>
          )}
        </Box>
        <Box title="Time on screen and features used" hint="Median seconds per screen (scr.time) and features used (feat.use).">
          <ul className="flex flex-col gap-6 text-[13px]">
            {times.map((t) => (
              <li key={t.page} className="flex justify-between gap-10">
                <span className="truncate text-text-primary">{t.page}</span>
                <span className="tabular-nums text-text-secondary">{t.medianSeconds} s · {t.views}×</span>
              </li>
            ))}
            {feats.map((f) => (
              <li key={f.feature} className="flex justify-between gap-10">
                <span className="truncate text-text-primary">{f.feature}</span>
                <span className="tabular-nums text-text-secondary">{f.uses} uses</span>
              </li>
            ))}
            {!times.length && !feats.length && <li className="text-text-secondary">Nothing yet.</li>}
          </ul>
        </Box>
        <div className="lg:col-span-2">
          <Box title="What each step is evidence for" hint="Milestones mapped to the product goals, with baseline and done when. Targets are read from the goals tree.">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-[13px]">
                <thead className="text-text-secondary">
                  <tr>
                    <th className="py-6 pr-10 font-medium">Step</th>
                    <th className="py-6 pr-10 font-medium">Goal</th>
                    <th className="py-6 pr-10 font-medium">Target</th>
                    <th className="py-6 pr-10 font-medium">Baseline</th>
                    <th className="py-6 font-medium">Done when</th>
                  </tr>
                </thead>
                <tbody>
                  {JOURNEY_MILESTONE_GOALS.map((m) => (
                    <tr key={m.step} className="border-t border-border-subtle align-top text-text-primary">
                      <td className="py-8 pr-10">{m.label}<span className="block text-[12px] text-text-secondary">{m.events}</span></td>
                      <td className="py-8 pr-10">{goal(m.metric).label}</td>
                      <td className="py-8 pr-10 tabular-nums">{targetOf(m.metric)}</td>
                      <td className="py-8 pr-10 text-text-secondary">{m.baseline}</td>
                      <td className="py-8">{m.doneWhen}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Box>
        </div>
      </div>
    </section>
  )
}
