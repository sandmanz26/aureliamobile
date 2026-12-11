import { DEFAULT_FLIP, readCheckIns, readFlip } from '../v10/store'
import { Photo } from './parts'
import { useScrollTop } from './useScrollTop'
import { SANCTUARY_PHOTO } from './photos'
import { monthTotals, planName } from './store'
import './v12.css'

/**
 * Me, design v12 round seven: opens on Aurelia's bespoke twilight architectural
 * sanctuary courtyard with the person's own portrait, name, this month's quiet
 * totals, and the plan named by where it goes. Never another person's photo
 * under your name.
 */
export default function MeCoverV12({ name, place, photo }: { name: string; place: string; photo: string }) {
  useScrollTop()
  const list = readCheckIns()
  const totals = monthTotals(list)
  const plan = planName(readFlip() ?? DEFAULT_FLIP)

  return (
    <div className="v12x mt-18 min-h-0! bg-transparent!" style={{ minHeight: 0 }}>
      <div className="photo rise relative h-[288px]">
        <Photo src={SANCTUARY_PHOTO} eager />
        <div className="absolute inset-x-0 bottom-0 z-10 flex items-end gap-16 p-20 text-white">
          <img src={photo} alt="" className="size-[64px] shrink-0 rounded-full object-cover ring-2 ring-white/80" />
          <div className="min-w-0">
            <p className="text-[24px] font-medium leading-[28px] tracking-[-0.022em]">{name}</p>
            <p className="t-foot mt-2 text-white/78">{place}</p>
          </div>
        </div>
      </div>

      <div className="rise rise-2 mt-16 grid grid-cols-2 gap-12">
        <div className="card p-18">
          <p className="t-foot ink2">This month</p>
          <p className="mt-4">
            <span className="t-num">{totals.chapters}</span>{' '}
            <span className="t-foot ink2">chapters · {totals.minutes} min</span>
          </p>
        </div>
        <div className="card p-18">
          <p className="t-foot ink2">Working on</p>
          <p className="t-body mt-4 font-medium leading-[21px]">
            {plan.replace(/^your plan for /, '').replace(/^./, (c) => c.toUpperCase())}
          </p>
        </div>
      </div>
    </div>
  )
}
