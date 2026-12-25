import type { JourneyV15 } from '../v15/useJourneyV15'
import { ARC } from './brain'
import { adoptSample, standing19 } from './tonight'

/**
 * Design v19 (J504): where the StateFlip stands, on Journey. Until now the plan was done by counting chapters to the
 * end; here it is read from the person's own check-ins: which of the three steps they are on, how many of the last
 * chapters left them lighter, which practices work for them and which are resting. No score, nothing to keep up.
 */
const INK = 'text-[#331B04]'
const SOFT = 'text-[#6B5A49]'

export function StandingV19({ j }: { j: JourneyV15 }) {
  if (!j.flip || !j.progress) return null
  adoptSample(j.flip, j.checkIns, !!j.record?.example, j.record?.minutes ?? 10)
  const s = standing19(j.flip, j.checkIns, j.progress.done)
  return (
    <section data-v19-standing={s.state.flipped ? 'flipped' : s.state.heavy ? 'heavy' : `step-${s.state.stage}`} aria-labelledby="v19-standing" className="v18-card v18-in mt-24 rounded-24 px-18 py-16">
      <p className="flex items-center gap-8 text-[13px] font-semibold uppercase tracking-[0.06em] text-[#A0611A]">
        {s.state.flipped ? 'This has changed' : `Step ${s.state.stage} of ${ARC.stages.length}`}
        {j.record?.example && <span className="rounded-full bg-[#F3EADB] px-8 py-1 text-[11px] font-medium tracking-[0.04em] text-[#75644F]">Example</span>}
      </p>
      <h3 id="v19-standing" className={`mt-4 text-[20px] font-medium leading-[26px] ${INK}`}>{s.state.flipped ? `${j.flip.good.charAt(0).toUpperCase()}${j.flip.good.slice(1)}, by your own answers` : s.stage}</h3>
      <ol aria-hidden="true" className="mt-12 flex gap-6">
        {ARC.stages.map((st) => (
          <li key={st.id} className={`h-6 flex-1 rounded-full ${st.n <= s.state.stage ? 'v18-gold' : 'bg-[#EADFCF]'}`} />
        ))}
      </ol>
      <p className={`mt-12 text-[15px] leading-[22px] ${SOFT}`}>{s.line}</p>
      {s.state.of > 0 && (
        <ol data-v19-last="" aria-label={`The last ${s.state.of} check-ins: ${s.state.good} lighter`} className="mt-10 flex gap-6">
          {j.checkIns.slice(-ARC.flip.window).map((c) => (
            <li key={c.at} className={`size-12 rounded-full ${c.mood >= ARC.good ? 'v18-gold' : c.mood <= ARC.hard ? 'bg-[#B9A58C]' : 'bg-[#EADFCF]'}`} />
          ))}
        </ol>
      )}
      {(s.works.length > 0 || s.resting.length > 0) && (
        <dl className="mt-14 grid gap-8 border-t border-[#EADFCF] pt-12 text-[15px] leading-[22px]">
          {s.works.length > 0 && (
            <div data-v19-works="">
              <dt className={SOFT}>Works for you</dt>
              <dd className={`font-medium ${INK}`}>{s.works.join(' · ')}</dd>
            </div>
          )}
          {s.resting.length > 0 && (
            <div data-v19-resting="">
              <dt className={SOFT}>Resting for now</dt>
              <dd className={INK}>{s.resting.join(' · ')}</dd>
            </div>
          )}
        </dl>
      )}
    </section>
  )
}
