import { ArrowDown, ArrowRight, ExternalLink, FileDown, Swords } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/ui'
import { V13_BRIEF_DATE, V13_COMPARISONS, V13_VALIDATION_LEVERS } from '../data/v13Brief'

/**
 * Design v13 visual changelog (`/admin/changelog` default tab, and direct route
 * `/admin/versions/v13`).
 *
 * Straightforward visual review: goes directly from the 4 market validation
 * levers into the 11 workstreams with real labeled UI state screenshots
 * (zero redundant summary tables or text-pill walls).
 */
export function V13BeforeAfterPage({ embedded = false }: { embedded?: boolean }) {
  return (
    <div data-admin-v13-brief="" className="flex flex-col gap-28">
      {!embedded && (
        <PageHeader
          eyebrow={`Design v13 · ${V13_BRIEF_DATE}`}
          title="v13 before / after"
          description="11 visual workstreams with live UI state screenshots, rationale, UX impact, and market validation lift."
          actions={
            <div className="flex flex-wrap items-center gap-8">
              <Link
                to="/admin/reports/competitor-research"
                className="inline-flex h-36 items-center gap-6 rounded-8 border border-adm-line bg-adm-surface px-12 text-12 font-medium text-adm-ink hover:bg-adm-hover"
              >
                <Swords size={14} aria-hidden="true" />
                Competitor research
              </Link>
              <Link
                to="/admin/versions/v13/print?print=1"
                data-v13-export-pdf=""
                className="inline-flex h-36 items-center gap-6 rounded-8 bg-adm-s1-solid px-14 text-13 font-semibold text-adm-on-solid shadow-xs hover:opacity-95"
              >
                <FileDown size={15} aria-hidden="true" />
                Export PDF
              </Link>
            </div>
          }
        />
      )}

      {/* 4 Market Validation Levers */}
      <section aria-label="Market validation lift" className="grid gap-12 sm:grid-cols-2 xl:grid-cols-4">
        {V13_VALIDATION_LEVERS.map((lever) => (
          <div
            key={lever.id}
            className="flex flex-col gap-6 rounded-12 border border-adm-line bg-adm-surface p-16 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
          >
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-adm-brand-ink">
              {lever.metric}
            </span>
            <p className="text-[16px] font-semibold leading-[1.3] tracking-[-0.01em] text-adm-ink">
              {lever.headline}
            </p>
            <p className="text-13 leading-[1.5] text-adm-ink-2">{lever.impact}</p>
          </div>
        ))}
      </section>

      {/* Visual Workstreams & Labeled UI State Screens */}
      <div className="flex flex-col gap-28">
        {V13_COMPARISONS.map((item) => {
          const hasWide = item.afterShots.some((s) => s.wide)
          const shotCount = item.afterShots.length
          const afterGridCols = hasWide
            ? 'lg:grid-cols-2'
            : shotCount >= 4
              ? 'sm:grid-cols-2 xl:grid-cols-4'
              : shotCount === 3
                ? 'sm:grid-cols-3'
                : shotCount === 2
                  ? 'sm:grid-cols-2'
                  : ''

          return (
            <section
              key={item.id}
              id={`v13-${item.id}`}
              data-v13-compare={item.id}
              aria-label={`${item.area}: ${item.title}`}
              className="flex min-w-0 flex-col gap-16 rounded-16 border border-adm-line bg-adm-surface p-20 shadow-[0_1px_2px_rgba(0,0,0,0.03)] lg:p-24"
            >
              {/* Section Heading Hierarchy */}
              <div className="flex flex-wrap items-start justify-between gap-10 border-b border-adm-line/70 pb-14">
                <div className="min-w-0">
                  <div className="flex items-center gap-8">
                    <span className="inline-flex h-22 items-center rounded-6 bg-adm-brand-soft px-7 text-[11px] font-semibold tracking-[0.06em] text-adm-brand-ink tabular-nums">
                      {item.number}
                    </span>
                    <span className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-adm-muted">
                      {item.area}
                    </span>
                  </div>
                  <h2 className="mt-6 text-[20px] font-semibold leading-[1.25] tracking-[-0.02em] text-adm-ink lg:text-[22px]">
                    {item.title}
                  </h2>
                </div>
                {item.liveLinks && item.liveLinks.length > 0 && (
                  <div className="flex flex-wrap items-center gap-6">
                    {item.liveLinks.map((link) => (
                      <Link
                        key={link.to + link.label}
                        to={link.to}
                        className="inline-flex h-28 items-center gap-4 rounded-full border border-adm-line bg-adm-bg px-10 text-11 font-medium text-adm-ink hover:border-adm-gold hover:bg-adm-hover"
                      >
                        {link.label}
                        <ExternalLink size={10} aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Concise 3-Column Rationale / UX / Validation Strip */}
              <div className="grid gap-12 rounded-12 border border-adm-line bg-adm-bg/70 p-14 text-13 lg:grid-cols-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-adm-muted">Why</p>
                  <p className="mt-4 leading-[1.5] text-adm-ink-2">{item.reason}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-adm-muted">UX impact</p>
                  <p className="mt-4 leading-[1.5] text-adm-ink-2">{item.uxImpact}</p>
                </div>
                <div className="lg:border-l lg:border-adm-line lg:pl-12">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-adm-brand-ink">
                    Market validation
                  </p>
                  <p className="mt-4 font-semibold leading-[1.5] text-adm-ink">{item.validationLift}</p>
                </div>
              </div>

              {/* Visual Screens & UI States */}
              {item.beforeShot ? (
                <div
                  className={`grid min-w-0 items-stretch gap-14 ${
                    shotCount >= 3
                      ? 'xl:grid-cols-[minmax(0,0.85fr)_24px_minmax(0,3fr)]'
                      : 'lg:grid-cols-[minmax(0,1fr)_24px_minmax(0,2fr)]'
                  }`}
                >
                  <figure className="flex min-w-0 flex-col items-center gap-10 rounded-14 border border-adm-line bg-adm-hover/70 p-14">
                    <span className="self-start rounded-full border border-adm-line bg-adm-surface px-9 py-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-adm-muted">
                      {item.beforeLabel ?? 'Before · v8'}
                    </span>
                    <img
                      src={item.beforeShot}
                      alt={`${item.area} before in v8`}
                      loading="lazy"
                      width={402}
                      height={874}
                      className="h-auto w-full max-w-[215px] rounded-16 border border-adm-line shadow-xs"
                    />
                  </figure>

                  <ArrowRight
                    className={`mx-auto hidden self-center text-adm-muted ${shotCount >= 3 ? 'xl:block' : 'lg:block'}`}
                    aria-hidden="true"
                  />
                  <ArrowDown
                    className={`mx-auto text-adm-muted ${shotCount >= 3 ? 'xl:hidden' : 'lg:hidden'}`}
                    size={18}
                    aria-hidden="true"
                  />

                  <div className="flex min-w-0 flex-col gap-12 rounded-14 border border-adm-line bg-adm-bg p-14">
                    <div className="flex items-center justify-between gap-8">
                      <span className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-adm-brand-ink">
                        {item.afterLabel}
                      </span>
                      <span className="text-[11px] font-medium text-adm-muted">
                        {shotCount} {shotCount === 1 ? 'screen' : 'screens'}
                      </span>
                    </div>
                    <div className={`grid gap-14 ${afterGridCols}`}>
                      {item.afterShots.map((shot) => (
                        <figure
                          key={shot.src}
                          data-v13-state-shot={shot.stateTag}
                          className="flex flex-col items-center gap-8 rounded-12 border border-adm-line/70 bg-adm-surface p-10"
                        >
                          <span className="self-start rounded-full bg-adm-brand-soft px-8 py-2 text-[11px] font-semibold text-adm-brand-ink">
                            {shot.stateTag}
                          </span>
                          <img
                            src={shot.src}
                            alt={`${shot.stateTag}: ${shot.caption}`}
                            loading="lazy"
                            width={shot.wide ? 1280 : 402}
                            height={shot.wide ? 800 : 874}
                            className={`h-auto w-full rounded-14 border border-adm-line shadow-xs ${
                              shot.wide ? 'max-w-[540px]' : 'max-w-[215px]'
                            }`}
                          />
                          <figcaption className="text-center text-12 leading-[1.4] text-adm-ink-2">
                            {shot.caption}
                          </figcaption>
                        </figure>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex min-w-0 flex-col gap-12 rounded-14 border border-adm-line bg-adm-bg p-14">
                  <div className="flex items-center justify-between gap-8">
                    <span className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-adm-brand-ink">
                      {item.afterLabel}
                    </span>
                    <span className="text-[11px] font-medium text-adm-muted">
                      {shotCount} {shotCount === 1 ? 'screen' : 'screens'}
                    </span>
                  </div>
                  <div className={`grid gap-14 ${afterGridCols}`}>
                    {item.afterShots.map((shot) => (
                      <figure
                        key={shot.src}
                        data-v13-state-shot={shot.stateTag}
                        className="flex flex-col items-center gap-8 rounded-12 border border-adm-line/70 bg-adm-surface p-10"
                      >
                        <span className="self-start rounded-full bg-adm-brand-soft px-8 py-2 text-[11px] font-semibold text-adm-brand-ink">
                          {shot.stateTag}
                        </span>
                        <img
                          src={shot.src}
                          alt={`${shot.stateTag}: ${shot.caption}`}
                          loading="lazy"
                          width={shot.wide ? 1280 : 402}
                          height={shot.wide ? 800 : 874}
                          className={`h-auto w-full rounded-14 border border-adm-line shadow-xs ${
                            shot.wide ? 'max-w-full' : 'max-w-[230px]'
                          }`}
                        />
                        <figcaption className="text-center text-12 leading-[1.4] text-adm-ink-2">
                          {shot.caption}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}
