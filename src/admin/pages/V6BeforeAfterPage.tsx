import { ArrowDown, ArrowRight, ShieldCheck, Square } from 'lucide-react'
import type { ReactNode } from 'react'
import { Badge, PageHeader } from '../components/ui'
import { RELEASES } from '../../versions/releases'

/*
 * Admin → Reports → v6 before / after (U178, J237). The business owner's
 * standing rule (docs/briefs/2026-12-03-akp-naming-feedback.md): every
 * version update gets a simple before → after page to sign off. Screens are
 * screenshots of staging in v5 (before) and v6 (after), 402px wide, saved in
 * public/admin/versions/v6/. Staging only (RELEASES.uiV6).
 */

const IMG = '/admin/versions/v6'

function Shot({ src, alt }: { src: string; alt: string }) {
  return (
    <img
      src={`${IMG}/${src}`}
      alt={alt}
      loading="lazy"
      width={402}
      height={874}
      className="mx-auto h-auto w-full max-w-[300px] rounded-16 border border-adm-line bg-adm-hover"
    />
  )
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
        {side('Before · v5', before, false)}
        <ArrowRight className="mx-auto hidden self-center text-adm-muted lg:block" aria-hidden="true" />
        <ArrowDown className="mx-auto text-adm-muted lg:hidden" size={20} aria-hidden="true" />
        {side('After · v6', after, true)}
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
  { q: 'Data sources as one list: mark, name, sync status, check or +', ours: 'Yes' },
  { q: 'Brand-neutral marks (own glyph on a colour), not the companies’ logos', ours: 'Yes, until we have the right to use logos' },
  { q: 'Connect flow: Connect more accounts → search, pick, Next → “synced” summary', ours: 'Yes' },
  { q: 'Example readings on the synced screen, labelled, until a backend exists', ours: 'Yes' },
  { q: 'In-chat permission card: Deny / Allow once / Always allow', ours: 'Yes; next step is showing it in the chat itself' },
  { q: 'Progress numbers from the AI brain (sleep StateFlip, 42 chapters), labelled “Example until your first check-ins”', ours: 'Yes' },
  { q: 'Keep v5’s check-ins in words under the new analytics', ours: 'Yes' },
  { q: 'Ship v6 to production', ours: 'Not yet: after your sign-off' },
]

export function V6BeforeAfterPage() {
  return (
    <div className="flex flex-col gap-40">
      <PageHeader
        title="v6 before / after"
        description="Design version 6 on staging: Data sources and Progress analytics. One page to sign off."
        actions={<Badge tone="warning">Staging only · for approval</Badge>}
      />

      <Compare
        id="v6-sources"
        title="1 · Data sources"
        before={
          <>
            <Shot src="before-sources.webp" alt="v5 Data sources: a summary card with three meters and one large toggle card per source, grouped Biological, Cognitive, Atmospheric" />
            <Points items={['Big toggle cards in three groups', '“Active Signals N / 7” with three meters', 'No status: you cannot see if anything synced']} />
          </>
        }
        after={
          <>
            <Shot src="after-sources.webp" alt="v6 Data sources: one compact white list; each row a coloured mark, the name, a sync status, and a check or plus" />
            <Points items={['One compact list, connected first', 'Each row: mark, name, “Synced just now” or “Not connected”', 'Check = connected (tap to disconnect), + = connect']} />
          </>
        }
      />

      <Compare
        id="v6-connect"
        title="2 · Connecting a source"
        before={<Points items={['Flip a switch; nothing else happens', 'No search, no confirmation of what was read']} />}
        after={
          <div className="grid gap-12 sm:grid-cols-2">
            <Shot src="after-connect.webp" alt="Connect more accounts sheet: search field, list of sources with checkboxes, Next" />
            <Shot src="after-synced.webp" alt="Apple Watch synced: what was pulled in (sleep 30 nights, heart rate 12,400 readings, steps 30 days), the example label and the permission card" />
          </div>
        }
        note="The found rows are example readings until a backend exists, and the screen says so. The permission card is the reusable pattern for asking in a chat."
      />

      <Compare
        id="v6-progress"
        title="3 · Progress analytics"
        before={
          <>
            <Shot src="before-progress.webp" alt="v5 Your goals: progress told in words from check-ins, no numbers" />
            <Points items={['Words only, from your own check-ins', 'Nothing until the first session']} />
          </>
        }
        after={
          <>
            <Shot src="after-progress.webp" alt="v6 Your goals: Chapter 3 of 42, sleep score 32 of 100, a mood-face line chart solid to now and dashed to 85, and an activity card" />
            <Points
              items={[
                'Chapter N of 42 and the sleep score from 25 towards 85',
                'Mood-face chart: solid for chapters done, dashed for projected; steps X, Y, Z',
                'This stretch (score, uplift, check-ins), what moves first, what helped (+N others)',
                'All numbers from the sleep StateFlip model; “Example until your first check-ins” before any',
              ]}
            />
          </>
        }
        note="Source: lib/progressModel.ts reads admin/data/sleepChapterPlan.ts (trajectory in stateFlipFormulas.ts), the same plan as Admin → Chapters. The words from v5 stay underneath."
      />

      <p className="flex items-start gap-8 rounded-12 border border-adm-line bg-adm-surface p-16 text-14 text-adm-ink">
        <ShieldCheck size={18} className="mt-2 shrink-0 text-adm-good-ink" aria-hidden="true" />
        <span><strong className="font-semibold">What stays:</strong> versions 1–5 are unchanged; v6 is picked from the Design menu on staging and is not offered on production.</span>
      </p>

      {RELEASES.approvalSections && (
      <section id="v6-decisions" aria-label="Decisions" className="flex min-w-0 flex-col gap-12">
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
