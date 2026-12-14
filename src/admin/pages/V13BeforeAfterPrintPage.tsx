import { FileDown } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link, useSearchParams } from 'react-router-dom'
import { BUILD } from '../../lib/build'
import { V13_BRIEF_DATE, V13_COMPARISONS, V13_VALIDATION_LEVERS } from '../data/v13Brief'

/**
 * `/admin/versions/v13/print` — Clean light-mode A4 visual PDF export of the
 * Design v13 changelog, with labeled UI state screenshots and crisp editorial
 * heading hierarchy. Opens Print / Save as PDF automatically on `?print=1`.
 */

function Page({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`frp-page flex flex-col gap-14 ${className}`}>{children}</section>
}

export function V13BeforeAfterPrintPage() {
  const [params] = useSearchParams()
  const [exportedOn] = useState(() =>
    new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
  )

  useEffect(() => {
    const root = document.documentElement
    const prevTheme = root.getAttribute('data-theme')
    const prevTitle = document.title
    root.setAttribute('data-theme', 'light')
    document.title = 'Aurelia v13 · Visual Changelog & UI States'
    let timer: number | undefined
    if (params.get('print') === '1') {
      timer = window.setTimeout(() => window.print(), 900)
    }
    return () => {
      if (timer) window.clearTimeout(timer)
      document.title = prevTitle
      if (prevTheme === null) root.removeAttribute('data-theme')
      else root.setAttribute('data-theme', prevTheme)
    }
  }, [params])

  return createPortal(
    <div className="frp adm-root bg-white text-adm-ink" data-print-report="v13-before-after">
      <div className="frp-noprint sticky top-0 z-20 flex flex-wrap items-center justify-between gap-8 border-b border-adm-line bg-adm-surface px-16 py-8">
        <Link to="/admin/changelog" className="text-[14px] font-semibold text-adm-ink hover:underline">
          ← Back to Changelog
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-6 rounded-8 bg-adm-s1-solid px-14 py-6 text-[14px] font-semibold text-adm-on-solid"
        >
          <FileDown size={16} aria-hidden="true" />
          Print or save as PDF
        </button>
      </div>

      <div className="frp-body mx-auto flex max-w-[794px] flex-col px-16 py-16 print:max-w-none print:p-0">
        {/* PAGE 1 — Header, Validation Levers & First Visual Workstream */}
        <Page>
          <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-adm-brand-ink">
            Aurelia · Design v13 Visual Changelog
          </span>
          <h1 className="text-[30px] font-semibold leading-[1.15] tracking-[-0.025em] text-adm-ink">
            Design v13 — Visual Upgrade &amp; UI States
          </h1>
          <p className="text-[13.5px] leading-[1.5] text-adm-ink-2">
            Built on v8 across Home, Discover, Chat, Progress, Data Sources, and Admin Intelligence. Focused on first-visit activation, honest retention mechanics, and clear differentiation against static meditation libraries.
          </p>
          <p className="text-[11px] text-adm-muted">
            Updated {V13_BRIEF_DATE} · Exported {exportedOn} · v{BUILD.version} ({BUILD.commit})
          </p>

          <div className="grid grid-cols-2 gap-10">
            {V13_VALIDATION_LEVERS.map((lever) => (
              <div key={lever.id} className="rounded-10 border border-adm-line p-10">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.07em] text-adm-brand-ink">
                  {lever.metric}
                </p>
                <p className="mt-3 text-[14px] font-semibold text-adm-ink">{lever.headline}</p>
                <p className="mt-3 text-[11.5px] leading-[1.45] text-adm-ink-2">{lever.impact}</p>
              </div>
            ))}
          </div>

          {V13_COMPARISONS.slice(0, 1).map((item) => (
            <article key={item.id} className="flex flex-col gap-8 rounded-10 border border-adm-line p-12">
              <div>
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.07em] text-adm-brand-ink">
                  {item.number} · {item.area}
                </span>
                <h2 className="mt-2 text-[16px] font-semibold text-adm-ink">{item.title}</h2>
              </div>
              <div className="grid grid-cols-3 gap-8 text-[11px] leading-[1.4]">
                <p className="text-adm-ink-2"><strong className="text-adm-ink">Why:</strong> {item.reason}</p>
                <p className="text-adm-ink-2"><strong className="text-adm-ink">UX:</strong> {item.uxImpact}</p>
                <p className="text-adm-ink"><strong className="text-adm-brand-ink">Validation:</strong> {item.validationLift}</p>
              </div>
              <div className="grid grid-cols-4 items-start gap-8 pt-4">
                {item.beforeShot && (
                  <figure className="flex flex-col items-center gap-4">
                    <span className="rounded-full border border-adm-line px-6 py-1 text-[9px] font-semibold text-adm-muted">
                      {item.beforeLabel ?? 'Before · v8'}
                    </span>
                    <img
                      src={item.beforeShot}
                      alt={`${item.area} before`}
                      className="h-[220px] w-auto rounded-10 border border-adm-line object-contain"
                    />
                  </figure>
                )}
                {item.afterShots.map((shot) => (
                  <figure key={shot.src} className="flex flex-col items-center gap-4">
                    <span className="rounded-full bg-adm-brand-soft px-6 py-1 text-[9px] font-semibold text-adm-brand-ink">
                      {shot.stateTag}
                    </span>
                    <img
                      src={shot.src}
                      alt={`${shot.stateTag}: ${shot.caption}`}
                      className="h-[220px] w-auto rounded-10 border border-adm-ink-2 object-contain"
                    />
                    <figcaption className="text-center text-[9px] leading-[1.3] text-adm-ink-2">
                      {shot.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </article>
          ))}
        </Page>

        {/* Remaining A4 pages — two visual workstreams per page */}
        {Array.from({ length: Math.ceil((V13_COMPARISONS.length - 1) / 2) }, (_, pageIdx) => 1 + pageIdx * 2).map((startIdx) => (
          <Page key={startIdx}>
            {V13_COMPARISONS.slice(startIdx, startIdx + 2).map((item) => {
              const hasWide = item.afterShots.some((s) => s.wide)
              const totalCols = (item.beforeShot ? 1 : 0) + item.afterShots.length
              return (
                <article key={item.id} className="flex flex-col gap-8 rounded-10 border border-adm-line p-12">
                  <div>
                    <span className="text-[10.5px] font-semibold uppercase tracking-[0.07em] text-adm-brand-ink">
                      {item.number} · {item.area}
                    </span>
                    <h2 className="mt-2 text-[16px] font-semibold text-adm-ink">{item.title}</h2>
                  </div>
                  <div className="grid grid-cols-3 gap-8 text-[11px] leading-[1.4]">
                    <p className="text-adm-ink-2"><strong className="text-adm-ink">Why:</strong> {item.reason}</p>
                    <p className="text-adm-ink-2"><strong className="text-adm-ink">UX:</strong> {item.uxImpact}</p>
                    <p className="text-adm-ink"><strong className="text-adm-brand-ink">Validation:</strong> {item.validationLift}</p>
                  </div>
                  <div
                    className={`grid items-start gap-8 pt-4 ${
                      hasWide
                        ? 'grid-cols-2'
                        : totalCols >= 5
                          ? 'grid-cols-5'
                          : totalCols === 4
                            ? 'grid-cols-4'
                            : totalCols === 3
                              ? 'grid-cols-3'
                              : 'grid-cols-2'
                    }`}
                  >
                    {item.beforeShot && (
                      <figure className="flex flex-col items-center gap-4">
                        <span className="rounded-full border border-adm-line px-6 py-1 text-[9px] font-semibold text-adm-muted">
                          {item.beforeLabel ?? 'Before · v8'}
                        </span>
                        <img
                          src={item.beforeShot}
                          alt={`${item.area} before`}
                          className="h-[225px] w-auto rounded-10 border border-adm-line object-contain"
                        />
                      </figure>
                    )}
                    {item.afterShots.map((shot) => (
                      <figure key={shot.src} className="flex flex-col items-center gap-4">
                        <span className="rounded-full bg-adm-brand-soft px-6 py-1 text-[9px] font-semibold text-adm-brand-ink">
                          {shot.stateTag}
                        </span>
                        <img
                          src={shot.src}
                          alt={`${shot.stateTag}: ${shot.caption}`}
                          className={
                            shot.wide
                              ? 'h-auto w-full rounded-10 border border-adm-ink-2 object-contain'
                              : 'h-[225px] w-auto rounded-10 border border-adm-ink-2 object-contain'
                          }
                        />
                        <figcaption className="text-center text-[9px] leading-[1.3] text-adm-ink-2">
                          {shot.caption}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </article>
              )
            })}
          </Page>
        ))}
      </div>
    </div>,
    document.body,
  )
}
