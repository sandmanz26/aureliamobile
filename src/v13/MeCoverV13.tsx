import { readJourney } from '../lib/journey'
import { V13_GOLD, V13_GOLD_TEXT, v13MonthTotals } from './meCover'
import { DEFAULT_FLIP, readFlip } from '../v10/store'
import { SANCTUARY_PHOTO } from '../v12/photos'

/**
 * Me, design v13 (U267): the v12 cover layout in Aurelia's own light tone.
 * The travertine colonnade photo (no person) with a warm wash at its foot,
 * the person's own avatar on a gold ring overlapping it, and two quiet stat
 * cards. White surfaces, espresso text, the gold → orange gradient as accent.
 */
export default function MeCoverV13({ name, place, photo }: { name: string; place: string; photo: string }) {
  const totals = v13MonthTotals(readJourney()?.checkIns ?? [])
  const working = (readFlip() ?? DEFAULT_FLIP).good

  return (
    <div data-v13-me-cover data-pg-section="me.cover" className="mt-20">
      <div className="relative h-[264px] overflow-hidden rounded-[20px] bg-background-elevated">
        <img src={SANCTUARY_PHOTO} alt="" className="absolute inset-0 size-full object-cover" />
        {/* Soft scrim so the white name stays legible, then a gold wash at the foot. */}
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(60,36,5,0)_40%,rgba(60,36,5,0.55)_100%)]" />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[96px] opacity-45 mix-blend-soft-light"
          style={{ background: 'linear-gradient(0deg, #FFD242 0%, rgba(255,136,27,0.4) 45%, rgba(255,230,130,0) 100%)' }}
        />
        <div className="absolute inset-x-0 bottom-0 flex items-end gap-14 p-20">
          <span className="shrink-0 rounded-full p-[3px] shadow-md" style={{ background: V13_GOLD }}>
            <img src={photo} alt="" className="block size-[64px] rounded-full border-2 border-surface-default object-cover" />
          </span>
          <div className="min-w-0 pb-4 text-white">
            <p className="text-style-title-large truncate">{name}</p>
            <p className="text-style-label-regular mt-2 text-white/85">{place}</p>
          </div>
        </div>
      </div>

      <div className="mt-16 grid grid-cols-2 gap-12">
        <div className="rounded-[20px] border border-border-subtle bg-surface-default p-16">
          <p data-pg="me.cover.month" className="text-style-label-regular text-text-secondary">This month</p>
          <p className="mt-6 flex flex-wrap items-baseline gap-x-6">
            <span className="text-style-headline bg-clip-text text-transparent tabular-nums" style={{ backgroundImage: V13_GOLD_TEXT }}>
              {totals.chapters}
            </span>
            <span className="text-style-label-regular text-text-secondary">
              {totals.chapters === 1 ? 'chapter' : 'chapters'} · {totals.minutes} min
            </span>
          </p>
        </div>
        <div className="rounded-[20px] border border-border-subtle bg-surface-default p-16">
          <p data-pg="me.cover.working" className="text-style-label-regular text-text-secondary">Working on</p>
          {/* As tall as the figure beside it, so both cards sit on one line. */}
          <p className="text-style-body mt-6 flex min-h-40 items-end pb-5 text-text-primary">{working}</p>
        </div>
      </div>
    </div>
  )
}
