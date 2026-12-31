import { useState } from 'react'
import { STORIES } from '../lib/journeys'
import type { Category } from '../lib/sessions'
import { FIRST_KIND, KINDS, PICK, ROWS, creatorsFor, rowSessions, type DiscoverVariant } from './discoverLab'
import { Card, Creators, Lead, RAIL, Row, Section, StoryCard } from './discoverParts'

/**
 * Discover on design 24, two designs for review (J545), built from a study of how well-made browse pages work.
 * Both share every rule and every part; they differ in one decision:
 *   1 · One pick     one session leads the page with a line on why; the catalogue follows in three sets, each
 *                    drawn the way that fits its size: a row to swipe, a short list, a last row.
 *   2 · One filter   five kinds to choose from; one lead picture and a list of full rows follow the choice.
 * Trusted Creators is the second section in both. The page stays still: the loading shimmer of a cover does not
 * loop here (`animate-none`), and nothing is a `section`, so the app's scroll reveal does not run.
 */
function Stories() {
  return (
    <Section title="In their own words" to="/journeys">
      <div className="grid grid-cols-2 gap-12 lg:grid-cols-6 lg:gap-16">
        {STORIES.map((s) => <StoryCard key={s.slug} story={s} />)}
      </div>
    </Section>
  )
}

/** 1 · One pick: one session leads; its row leaves it out, so every session is on the page once. */
function Editor() {
  const [evening, morning, still] = ROWS
  return (
    <>
      <Lead session={PICK} />
      <Section title={evening.title}>
        <div data-v24-rail={evening.id} className={`${RAIL} lg:grid-cols-6 lg:gap-x-16`}>
          {rowSessions(evening.categories, PICK).map((s) => <Card key={s.slug} session={s} />)}
        </div>
      </Section>
      <Creators />
      {/* Four sessions are a list, not a row to swipe: all four are read at once, with their lengths in a column. */}
      <Section title={morning.title}>
        <div data-v24-list={morning.id} className="lg:grid lg:grid-cols-2 lg:gap-x-32">
          {rowSessions(morning.categories).map((s) => <Row key={s.slug} session={s} />)}
        </div>
      </Section>
      <Stories />
      <Section title={still.title}>
        <div data-v24-rail={still.id} className={`${RAIL} lg:grid-cols-6 lg:gap-x-16`}>
          {rowSessions(still.categories).map((s) => <Card key={s.slug} session={s} />)}
        </div>
      </Section>
    </>
  )
}

/**
 * 2 · One filter: five words in one line; the lead picture and the list are that kind and nothing else. The
 * creators follow the choice too: those who make the chosen kind come first, the rest after.
 */
function Filter() {
  const [kind, setKind] = useState<Category>(FIRST_KIND)
  const now = KINDS.find((k) => k.category === kind) ?? KINDS[0]
  const [lead, ...rest] = rowSessions([now.category])
  return (
    <>
      <div role="group" aria-label="Kind of session" data-v24-filter="" className="mb-16 flex justify-between border-b border-border-subtle lg:justify-start lg:gap-40">
        {KINDS.map((k) => (
          <button key={k.category} type="button" aria-pressed={k.category === kind} data-v24-kind={k.category} onClick={() => setKind(k.category)} className="-mb-px flex min-h-[44px] min-w-[44px] items-stretch text-left">
            <span className={`text-style-body-small flex items-center border-b-2 ${k.category === kind ? 'border-interactive-primary text-text-primary' : 'border-transparent text-text-secondary'}`}>{k.label}</span>
          </button>
        ))}
      </div>
      <Lead key={lead.slug} session={lead} wide />
      <Section title={now.title}>
        {/* The floating ask steps aside over the list too, so the first screen has one gold thing. */}
        <div data-v24-list={now.category} data-v24-clear="" className="lg:grid lg:grid-cols-2 lg:gap-x-32">
          {rest.map((s) => <Row key={s.slug} session={s} />)}
        </div>
      </Section>
      <Creators people={creatorsFor(now.category)} />
      <Stories />
    </>
  )
}

export default function DiscoverVariantsV24({ variant }: { variant: DiscoverVariant }) {
  return (
    <div data-v24-discover-variant={variant} className="[&_.u-shimmer]:animate-none!">
      {variant === 'editor' && <Editor />}
      {variant === 'filter' && <Filter />}
    </div>
  )
}
