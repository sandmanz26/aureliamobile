import { CalendarDays, ChevronRight, Link2 } from 'lucide-react'
import { akpName, chapterLength, planLead } from '../brain'
import { DEFAULT_FLIP, PLANNED_MINUTES, readCheckIns, readFlip, readPacing } from '../v10/store'
import type { V12VariantDef } from '../versions/v12Variants'
import { NumbersList, Photo } from './parts'
import { useScrollTop } from './useScrollTop'
import { PROGRESS_PHOTO } from './photos'
import { careLine, changeLine, dayPart, milestoneFor, monthTotals, nextMilestone, numberRows, planName, whatHelped } from './store'
import './v12.css'

/**
 * Design v12 round seven: the quiet close after a chapter (in the check-in
 * sheet). Unified luxury editorial language across all four variants — adapts
 * seamlessly to light travertine (12.1/12.3) and obsidian dark (12.2/12.4) via
 * .v12x tokens. One acknowledgement, plain-word change, tomorrow's gentle
 * preview, and Done. No score box, no coach rule, no offer.
 */
export function SoftCloseV12({ before, after, chapter, variant, onDone }: { before: number; after: number; chapter: number; variant: V12VariantDef; onDone: () => void }) {
  const flip = readFlip() ?? DEFAULT_FLIP
  const next = planLead(flip.id, chapter + 1)
  const pacing = readPacing()
  const minutes = chapterLength(PLANNED_MINUTES, pacing.mode, pacing.minutes)
  const evening = ['evening', 'night'].includes(dayPart())
  const dark = variant.variant === 2 || variant.variant === 4

  return (
    <div
      className={`v12x ${dark ? 'dark' : ''} v12-close v12-close-${variant.variant} -mx-20 -mb-24 flex min-h-0! flex-col px-24 pb-[max(28px,env(safe-area-inset-bottom))] pt-8`}
      style={{ minHeight: 0 }}
    >
      <p className="text-[24px] font-medium leading-[31px] tracking-[-0.024em]">{careLine(before, after)}</p>
      <p className="t-body ink2 mt-10">{changeLine(before, after)}</p>
      <div className="mt-24 border-t border-[var(--hair)] pt-18">
        <p className="t-foot gold font-medium">Tomorrow, if you’d like</p>
        <p className="t-body mt-6">
          {next?.name ?? 'Your next practice'}, about {minutes} minutes.
        </p>
      </div>
      <button type="button" onClick={onDone} className="begin press mt-24 h-52! w-full justify-center">
        {evening ? 'Done for tonight' : 'Done for now'}
      </button>
    </div>
  )
}

/**
 * Progress, design v12 round seven: opens on a sunlit plaster meditation alcove
 * photograph with your month in plain words (totals, never a streak), then a
 * refined vertical-gold-accented reflection on what helped most, Apple Health
 * style numbers, and calm architectural rows for Plan and Data sources.
 */
export function CareProgressV12({
  variant,
  onOpenPlan,
  onOpenSources,
}: {
  variant: V12VariantDef
  onOpenPlan?: () => void
  onOpenSources?: () => void
}) {
  const list = readCheckIns()
  useScrollTop()
  const flip = readFlip() ?? DEFAULT_FLIP
  const helped = whatHelped(list)
  const reached = milestoneFor(list.length)
  const ahead = nextMilestone(list.length)
  const totals = monthTotals(list)

  return (
    <section aria-label="Your month so far" className={`v12x v12-care-${variant.variant} mt-16 min-h-0! bg-transparent!`} style={{ minHeight: 0 }}>
      <div className="photo rise relative h-[360px]">
        <Photo src={PROGRESS_PHOTO} eager />
        <div className="absolute inset-x-0 bottom-0 z-10 p-22 text-white">
          <p className="t-foot text-white/78">Your month so far</p>
          <p className="mt-6 text-[26px] font-medium leading-[31px] tracking-[-0.024em]">
            {totals.chapters
              ? `${totals.chapters} ${totals.chapters === 1 ? 'chapter' : 'chapters'}, about ${totals.minutes} minutes for yourself.`
              : `${planName(flip).replace(/^y/, 'Y')} begins with one chapter.`}
          </p>
          {reached && <p className="t-body mt-8 text-white/84">{reached.line}</p>}
        </div>
      </div>

      <div className="rise rise-2 mt-24 border-l-[1.5px] border-[var(--gold)] pl-16">
        <p className="t-body">
          {helped ? (
            <>
              What seems to help you most is <span className="font-medium">{akpName(helped.lead).toLowerCase()}</span>. You left about {helped.lift} {helped.lift === 1 ? 'point' : 'points'} lighter, {helped.plays} times.
            </>
          ) : (
            'After a few chapters, you’ll see here what helps you most, from your own check-ins.'
          )}
        </p>
        {ahead && (
          <p className="t-foot ink2 mt-8">
            {ahead.at - list.length === 1
              ? 'One more chapter to the next small moment.'
              : `${ahead.at - list.length} chapters to the next small moment. No hurry.`}
          </p>
        )}
      </div>

      <NumbersList rows={numberRows(list)} empty={!list.length} title="In numbers" more={false} />

      {(onOpenPlan || onOpenSources) && (
        <nav aria-label="Plan and sources" className="card mt-24 px-20">
          {onOpenPlan && (
            <button type="button" onClick={onOpenPlan} className="hair press flex min-h-[56px] w-full items-center justify-between gap-12 text-left">
              <span className="flex items-center gap-12">
                <CalendarDays size={18} strokeWidth={1.6} className="ink2" aria-hidden="true" />
                <span className="t-body">Your plan</span>
              </span>
              <ChevronRight size={17} className="ink3" aria-hidden="true" />
            </button>
          )}
          {onOpenSources && (
            <button type="button" onClick={onOpenSources} className="hair press flex min-h-[56px] w-full items-center justify-between gap-12 text-left">
              <span className="flex items-center gap-12">
                <Link2 size={18} strokeWidth={1.6} className="ink2" aria-hidden="true" />
                <span className="t-body">Data sources</span>
              </span>
              <ChevronRight size={17} className="ink3" aria-hidden="true" />
            </button>
          )}
        </nav>
      )}
    </section>
  )
}
