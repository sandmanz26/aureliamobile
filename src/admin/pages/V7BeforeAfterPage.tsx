import { ArrowDown, ArrowRight, ShieldCheck, Square } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Badge, PageHeader } from '../components/ui'
import { ACTUALS_RULE, LISTENS_RULE, flipTime, sleepTime } from '../data/chapters'
import { flipNumbers, stateFlipById } from '../data/stateFlips'
import { RELEASES } from '../../versions/releases'

/*
 * Admin → Reports → v7 before / after (U182, J241). The business owner's
 * standing rule: every version update gets a simple before → after page to
 * sign off. Screens are screenshots of staging in v6 (before) and v7 (after),
 * 402px wide, saved in public/admin/versions/v7/. Staging only (RELEASES.uiV7).
 */

const IMG = '/admin/versions/v7'

function Shot({ src, alt }: { src: string; alt: string }) {
  return <img src={`${IMG}/${src}`} alt={alt} loading="lazy" width={402} height={874} className="mx-auto h-auto w-full max-w-[300px] rounded-16 border border-adm-line bg-adm-hover" />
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
        {side('Before · v6', before, false)}
        <ArrowRight className="mx-auto hidden self-center text-adm-muted lg:block" aria-hidden="true" />
        <ArrowDown className="mx-auto text-adm-muted lg:hidden" size={20} aria-hidden="true" />
        {side('After · v7', after, true)}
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

const DECISIONS: { q: string; ours: string }[] = [
  { q: 'Coach Planner as the first tab of Progress (Plan · Your goals · Data sources); the four bottom tabs stay', ours: 'Yes' },
  { q: 'Up to 3 needs in parallel, picked from all 125 StateFlips (6 most asked for first, search for the rest)', ours: 'Yes' },
  { q: 'Game Plan card numbers from the AI brain: chapters, listening minutes, days at 15 minutes a day', ours: 'Yes, labelled “Predicted by Aurelia’s model”' },
  { q: 'Listens per chapter: mood 1, habit 2 (the next night), skill 2–3', ours: 'Yes, as an assumption until real listening data' },
  { q: 'One daily check-in for all plans: five faces, “Did the session help?” per plan, an optional note', ours: 'Yes' },
  { q: 'Re-plan after every check-in from predicted vs actual (behind: re-plan at your pace + one more listen; ahead: shorter)', ours: 'Yes' },
  { q: 'Real calendar context (busy days, a sprint demo) shapes the plan', ours: 'Next: needs calendar access (Data sources)' },
  { q: 'Ship v7 to production', ours: 'Not yet: after your sign-off' },
]

export function V7BeforeAfterPage() {
  const sleep = sleepTime()
  const sleepFlip = stateFlipById('SF-PHY-01')
  const calm = stateFlipById('SF-EMO-12')
  const sleepMid = sleepFlip ? flipTime(flipNumbers(sleepFlip).medianChapters) : null
  const calmT = calm ? flipTime(flipNumbers(calm).medianChapters) : null
  return (
    <div className="flex flex-col gap-40">
      <PageHeader
        title="v7 before / after"
        description="Design version 7 on staging: the Coach Planner. Up to three StateFlips in parallel, each with a game plan predicted by the AI brain and re-planned after every check-in."
        actions={<Badge tone="warning">Staging only · for approval</Badge>}
      />

      <Compare
        id="v7-plan"
        title="1 · Game plans, three in parallel"
        before={
          <>
            <Shot src="before-progress.webp" alt="v6 Progress: Your goals opens on one sleep card, chapter 3 of 42, from the model" />
            <Points items={['One goal (sleep), one path', 'No plan: nothing says when to listen, or how long it takes']} />
          </>
        }
        after={
          <>
            <Shot src="after-plans.webp" alt="v7 Progress → Plan: Coach Planner with a check-in card, a two-week calendar with coloured lines per plan, and Game Plan cards" />
            <Points
              items={[
                'Pick up to 3 needs; each gets a Game Plan card: done / total ring, chapters · minutes · days',
                'Start Chapter N (m min) and Open in Chat',
                'Predicted vs actual chart on every card',
              ]}
            />
          </>
        }
        note={
          <>
            Numbers: sleep in full is {sleep.chapters} chapters, {sleep.aiMinutes} AI-made minutes, {sleep.listens} listens, {sleep.totalMinutes} listening minutes, {sleep.days} days at 15 min a day
            {sleepMid && calmT ? `; for the middle person sleep is ${sleepMid.chapters} chapters / ${sleepMid.days} days and anxiety → calm ${calmT.chapters} / ${calmT.days}` : ''}. Rules: <Link className="underline underline-offset-2" to="/admin/chapters#ch-time">Chapters → Time</Link>.
          </>
        }
      />

      <Compare
        id="v7-calendar"
        title="2 · The calendar"
        before={<Points items={['No calendar: chapters have no day']} />}
        after={
          <>
            <Shot src="after-calendar.webp" alt="Two-week calendar: each day has a coloured line per plan with a chapter that day, today ringed, and the selected day's chapters listed below" />
            <Points items={['This week and next, a coloured line per plan on each day with a chapter', 'Tap a day: which chapter of which plan, first listen or again', 'Habit chapters come back the next night; skill chapters two or three times']} />
          </>
        }
        note={LISTENS_RULE}
      />

      <Compare
        id="v7-checkin"
        title="3 · Check-in and re-plan"
        before={<Points items={['Check-ins only fed the words in “In your words”', 'The model never changed after them']} />}
        after={
          <div className="grid gap-12 sm:grid-cols-2">
            <Shot src="after-checkin.webp" alt="Daily check-in sheet: five faces, did the session help per plan (Yes/No), an optional note, Check in and update my plans" />
            <Shot src="after-replanned.webp" alt="A Game Plan card after check-ins: predicted dashed line, actual solid line below it, and the note Updated after your check-in with the new chapter count" />
          </div>
        }
        note={ACTUALS_RULE}
      />

      <p className="flex items-start gap-8 rounded-12 border border-adm-line bg-adm-surface p-16 text-14 text-adm-ink">
        <ShieldCheck size={18} className="mt-2 shrink-0 text-adm-good-ink" aria-hidden="true" />
        <span>
          <strong className="font-semibold">What stays:</strong> versions 1–6 are unchanged; v7 is picked from the Design menu on staging and is not offered on production. Plans and check-ins stay in this browser until a backend exists.
        </span>
      </p>

      {RELEASES.approvalSections && (
      <section id="v7-decisions" aria-label="Decisions" className="flex min-w-0 flex-col gap-12">
        <h2 className="text-19 font-semibold text-adm-ink">Your decisions</h2>
        <ul className="flex flex-col divide-y divide-adm-line rounded-12 border border-adm-line bg-adm-surface">
          {DECISIONS.map((d, i) => (
            <li key={d.q} className="flex min-w-0 items-start gap-12 px-16 py-10 text-13">
              <Square size={16} className="shrink-0 text-adm-muted" aria-hidden="true" />
              <span className="w-24 shrink-0 font-semibold tabular-nums text-adm-ink">D{i + 1}</span>
              <span className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-12">
                <span className="min-w-0 flex-1 text-adm-ink">{d.q}</span>
                <span className="text-12 text-adm-ink-2">Our view: {d.ours}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
      )}
    </div>
  )
}
