import { ArrowDown, ArrowRight, ShieldCheck } from 'lucide-react'
import type { ReactNode } from 'react'
import { Badge, PageHeader } from '../components/ui'
import { pct } from '../data/aiBrain'
import { v8MetricRows } from '../data/v8Metrics'

/*
 * Admin → Reports → v8 before / after (U222, J311). The business owner's
 * standing rule: every version update gets a simple before → after page to
 * sign off, and (7 Dec 2026) every feature in it wired to an MVP metric
 * target, "so we have a red line". Screens are screenshots of staging in v7
 * (before) and v8 (after), 402px wide, saved in public/admin/versions/v8/.
 * Metric targets and the v7 "before" come from the AI brain (brainMetrics());
 * the v8 uplifts are assumptions until real usage exists. Staging only
 * (RELEASES.uiV8).
 */

const IMG = '/admin/versions/v8'

function Shot({ src, alt }: { src: string; alt: string }) {
  return <img src={`${IMG}/${src}`} alt={alt} loading="lazy" width={402} height={874} className="mx-auto h-auto w-full max-w-[260px] rounded-16 border border-adm-line bg-adm-hover" />
}

function Compare({ id, title, before, after, note }: { id: string; title: string; before: ReactNode; after: ReactNode; note?: ReactNode }) {
  const side = (tag: string, body: ReactNode, accent: boolean) => (
    <div className={`flex min-w-0 flex-col gap-12 rounded-16 border p-16 ${accent ? 'border-adm-ink-2 bg-adm-surface' : 'border-adm-line bg-adm-hover'}`}>
      <span className="text-11 font-semibold uppercase tracking-wider text-adm-muted">{tag}</span>
      {body}
    </div>
  )
  return (
    <section id={id} aria-label={title} className="flex min-w-0 flex-col gap-12">
      <h2 className="text-19 font-semibold text-adm-ink">{title}</h2>
      <div className="grid min-w-0 items-stretch gap-12 lg:grid-cols-[minmax(0,1fr)_32px_minmax(0,1fr)]">
        {side('Before · v7', before, false)}
        <ArrowRight className="mx-auto hidden self-center text-adm-muted lg:block" aria-hidden="true" />
        <ArrowDown className="mx-auto text-adm-muted lg:hidden" size={20} aria-hidden="true" />
        {side('After · v8', after, true)}
      </div>
      {note && <p className="text-12 text-adm-ink-2">{note}</p>}
    </section>
  )
}

function Points({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-4 text-13 text-adm-ink">
      {items.map((t) => (
        <li key={t} className="flex gap-8">
          <span className="mt-7 size-4 shrink-0 rounded-full bg-adm-ink-2" aria-hidden="true" />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  )
}

export function V8BeforeAfterPage() {
  const rows = v8MetricRows()
  return (
    <div className="flex flex-col gap-40">
      <PageHeader
        title="v8 before / after"
        description="Design version 8 on staging: the app made simple. Progress as a story of full-screen cards, what to do next as cards you swipe, and far fewer words on Plan and Data sources. Every feature is wired to an MVP metric target."
        actions={<Badge tone="warning">Staging only · for approval</Badge>}
      />

      <section id="v8-metrics" aria-label="Features wired to MVP targets" className="flex min-w-0 flex-col gap-12">
        <h2 className="text-19 font-semibold text-adm-ink">The red line: feature → metric target</h2>
        <p className="text-13 text-adm-ink-2">
          Targets and the v7 figure are the AI brain’s (Admin → AI brain, MVP targets; v7 = the buyer agents’ current prediction). The uplifts are <strong className="font-semibold text-adm-ink">assumptions</strong>, in percentage points, until real usage replaces them.
        </p>
        <div className="min-w-0 overflow-x-auto rounded-12 border border-adm-line bg-adm-surface">
          <table className="w-full min-w-[760px] text-left text-13">
            <thead className="border-b border-adm-line text-11 uppercase tracking-wider text-adm-muted">
              <tr>
                <th className="px-12 py-8 font-semibold">v8 feature</th>
                <th className="px-12 py-8 font-semibold">Product metric</th>
                <th className="px-12 py-8 font-semibold">Assumed uplift</th>
                <th className="px-12 py-8 font-semibold">v7 → v8</th>
                <th className="px-12 py-8 font-semibold">MVP target</th>
                <th className="px-12 py-8 font-semibold">Wellness effect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-adm-line">
              {rows.map((r) => (
                <tr key={r.id} className="align-top">
                  <td className="px-12 py-10 font-medium text-adm-ink">
                    {r.feature}
                    <span className="mt-2 block text-12 font-normal text-adm-ink-2">{r.why}</span>
                  </td>
                  <td className="px-12 py-10 text-adm-ink">
                    {r.metric}
                    <span className="mt-2 block text-12 text-adm-ink-2">{r.brainLabel ? `Brain: ${r.brainLabel}` : 'Not in the brain yet (proposed)'}</span>
                  </td>
                  <td className="px-12 py-10 tabular-nums text-adm-ink">
                    +{Math.round(r.uplift * 100)} pts <Badge tone="neutral">assumed</Badge>
                  </td>
                  <td className="px-12 py-10 tabular-nums text-adm-ink">{r.before == null || r.after == null ? '—' : `${pct(r.before)} → ${pct(r.after)}`}</td>
                  <td className="px-12 py-10 tabular-nums text-adm-ink">{r.target == null ? 'None yet' : pct(r.target)}</td>
                  <td className="px-12 py-10 text-adm-ink-2">{r.wellness}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-12 text-adm-ink-2">
          Check-in rate has no target in the brain; it is read against its nearest one, “Back after a week”. Share rate has none either and is shown as a proposal, not invented. Wellness runs chapter completion → StateFlip progress: each finished chapter is an uplift on the sleep score in the model.
        </p>
      </section>

      <Compare
        id="v8-story"
        title="1 · Progress becomes a story"
        before={
          <>
            <Shot src="before-goals.webp" alt="v7 Progress, Your goals: a chart with mood faces, steps X Y Z, three statistic rows and paragraphs" />
            <Points items={['A chart, three stat rows, steps, layers and paragraphs on one screen', '“From 25 to 32: 11% of the way to sleeping well (85).”']} />
          </>
        }
        after={
          <div className="grid gap-12 sm:grid-cols-3">
            <Shot src="after-story-1.webp" alt="Story card: 3, chapters in" />
            <Shot src="after-story-2.webp" alt="Story card: Your sleep score 25 → 32 with mood faces" />
            <Shot src="after-story-4b.webp" alt="Story flip card, back: minutes, chapters, days and share of gain for the top technique" />
          </div>
        }
        note="Six cards: chapters in, sleep score, how far, what helped most (flip), next up (Play), share. Tap or swipe; a bar at the top; close at any time. Before the first check-in, a small “Example” chip."
      />

      <Compare
        id="v8-deck"
        title="2 · Recommended needs as swipe cards"
        before={<Points items={['The next chapter is a button inside each Game Plan card', 'Related needs only through a search sheet of 125']} />}
        after={
          <>
            <Shot src="after-journey.webp" alt="Progress → Journey: the story cover and the For you deck with Chapter 4 on top" />
            <Points items={['Chapter 4 · technique from it · Mental stillness · Calm', 'Right: play (chapter, technique) or add to the plan (StateFlip); left: skip']} />
          </>
        }
      />

      <Compare
        id="v8-copy"
        title="3 · Fewer words on Plan and Data sources"
        before={
          <>
            <Shot src="before-plan.webp" alt="v7 Plan: Coach Planner header paragraph, Game Plan cards with a paragraph and a chart each" />
            <Points items={['“17 chapters and about 6 weeks to go at 15 minutes a day. Aurelia makes 149 minutes of audio for you; mood chapters once, habit chapters twice…”']} />
          </>
        }
        after={
          <div className="grid gap-12 sm:grid-cols-2">
            <Shot src="after-plan.webp" alt="v8 Plan: Your plan, big chapters-to-go and weeks numbers, one Start button, More" />
            <Shot src="after-sources.webp" alt="v8 Data sources: Your apps, one sentence, the list with logos" />
          </div>
        }
        note="Same data and actions: the chart, totals and re-plan rule are behind More on each plan."
      />

      <p className="flex items-start gap-8 rounded-12 border border-adm-line bg-adm-surface p-16 text-14 text-adm-ink">
        <ShieldCheck size={18} className="mt-2 shrink-0 text-adm-good-ink" aria-hidden="true" />
        <span>
          <strong className="font-semibold">What stays:</strong> versions 1–7 are unchanged; v8 is picked from the Design menu on staging and is not offered on production. The lead’s Figma patterns for the swipe cards are still to come.
        </span>
      </p>
    </div>
  )
}
