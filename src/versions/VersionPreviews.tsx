import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { hasPerScreenChanges, type VersionPreview } from './versions'

type Side = 'before' | 'after'

/**
 * Before/after screenshots in the "What changes" dialog (U247).
 *
 * A horizontal scroll-snap strip, so a phone swipes it natively; arrows,
 * Left/Right keys and the dots move one slide. Each slide toggles Before /
 * After on a phone and shows both side by side from `lg:`. Images are lazy:
 * only the slide in view (and the one next to it) fetches.
 */
export function VersionPreviews({
  previews,
  fromLabel,
  toLabel,
}: {
  previews: (VersionPreview & { beforeUi: number | null })[]
  /** "v8": the version being switched from. */
  fromLabel: string
  toLabel: string
}) {
  const track = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const [side, setSide] = useState<Side>('after')

  // Follow a swipe: the slide whose left edge is nearest the track's.
  useEffect(() => {
    const el = track.current
    if (!el) return
    const onScroll = () => setIndex(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)))
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  function go(i: number) {
    const n = Math.max(0, Math.min(previews.length - 1, i))
    setIndex(n)
    const el = track.current
    el?.scrollTo?.({ left: n * el.clientWidth, behavior: 'smooth' })
  }

  function onKey(e: KeyboardEvent) {
    if (e.key === 'ArrowRight') go(index + 1)
    else if (e.key === 'ArrowLeft') go(index - 1)
    else return
    e.preventDefault()
  }

  const current = previews[index]
  // U250: when every slide carries its own changes, each slide is one screenshot
  // with its bullets beside it (Before / After toggles at every width).
  const beside = hasPerScreenChanges(previews)
  const beforeLabel = (p: VersionPreview & { beforeUi: number | null }) => (p.beforeUi ? fromLabel : 'Previous version')

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Before and after screenshots"
      className="mt-16"
      onKeyDown={onKey}
    >
      <div className="flex items-center justify-between gap-8">
        <div role="group" aria-label="Show" className={`flex rounded-full bg-surface-sunken p-2 ${beside ? '' : 'lg:hidden'}`}>
          {(['before', 'after'] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={side === s}
              onClick={() => setSide(s)}
              className={`text-style-caption u-press h-28 rounded-full px-12 ${
                side === s ? 'bg-surface-default font-semibold text-text-primary shadow-sm' : 'text-text-secondary'
              }`}
            >
              {s === 'before' ? `Before · ${current ? beforeLabel(current) : fromLabel}` : `After · ${toLabel}`}
            </button>
          ))}
        </div>
        {!beside && <p className="text-style-caption hidden text-text-secondary lg:block">Before and after, side by side</p>}
        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label="Previous screen"
            disabled={index === 0}
            onClick={() => go(index - 1)}
            className="u-press grid size-28 place-items-center rounded-full border border-button-secondary-border text-icon-secondary disabled:opacity-40"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            type="button"
            aria-label="Next screen"
            disabled={index === previews.length - 1}
            onClick={() => go(index + 1)}
            className="u-press grid size-28 place-items-center rounded-full border border-button-secondary-border text-icon-secondary disabled:opacity-40"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      <div
        ref={track}
        tabIndex={0}
        aria-live="polite"
        className="mt-8 flex snap-x snap-mandatory overflow-x-auto rounded-16 outline-none [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-brand-default"
      >
        {previews.map((p, i) => {
          const near = Math.abs(i - index) <= 1
          return (
            <div
              key={p.key}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${previews.length}: ${p.screen}`}
              aria-hidden={i !== index}
              className="w-full shrink-0 snap-start"
            >
              {beside ? (
                <div className="flex items-start gap-14">
                  <figure className="shrink-0">
                    <div className="h-[290px] w-[140px] overflow-hidden rounded-16 border border-border-default bg-surface-sunken">
                      {near && (
                        <img
                          src={side === 'before' ? p.before : p.after}
                          alt={`${p.screen}, ${side === 'before' ? beforeLabel(p) : toLabel}`}
                          loading="lazy"
                          decoding="async"
                          width={402}
                          height={874}
                          className="h-full w-full object-cover object-top"
                        />
                      )}
                    </div>
                    <figcaption className="text-style-caption mt-4 text-center text-text-secondary">
                      {side === 'before' ? beforeLabel(p) : toLabel}
                    </figcaption>
                  </figure>
                  <div className="min-w-0 flex-1 pt-4">
                    <p className="text-style-body font-semibold text-text-primary">{p.screen}</p>
                    <ul className="mt-8 flex flex-col gap-8">
                      {p.changes?.map((c) => (
                        <li key={c} className="text-style-body-small flex gap-8 text-text-primary">
                          <span aria-hidden="true" className="mt-7 size-6 shrink-0 rounded-full bg-brand-default" />
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
              <>
              <div className="flex justify-center gap-12">
                {(['before', 'after'] as const).map((s) => (
                  <figure key={s} className={`${side === s ? 'block' : 'hidden'} lg:block`}>
                    <div className="h-[260px] w-[120px] overflow-hidden rounded-12 border border-border-default bg-surface-sunken lg:h-[300px] lg:w-[138px]">
                      {near && (
                        <img
                          src={s === 'before' ? p.before : p.after}
                          alt={`${p.screen}, ${s === 'before' ? beforeLabel(p) : toLabel}`}
                          loading="lazy"
                          decoding="async"
                          width={402}
                          height={874}
                          className="h-full w-full object-cover object-top"
                        />
                      )}
                    </div>
                    <figcaption className="text-style-caption mt-4 text-center text-text-secondary">
                      {s === 'before' ? beforeLabel(p) : toLabel}
                    </figcaption>
                  </figure>
                ))}
              </div>
              <p className="text-style-body-small mt-8 text-center font-semibold text-text-primary">{p.screen}</p>
              <p className="text-style-caption text-center text-text-secondary">{p.caption}</p>
              </>
              )}
            </div>
          )
        })}
      </div>

      <div className="mt-8 flex justify-center gap-6">
        {previews.map((p, i) => (
          <button
            key={p.key}
            type="button"
            aria-label={`Show ${p.screen}`}
            aria-current={i === index}
            onClick={() => go(i)}
            className={`u-tap size-6 rounded-full ${i === index ? 'bg-brand-default' : 'bg-border-default'}`}
          />
        ))}
      </div>
    </section>
  )
}
