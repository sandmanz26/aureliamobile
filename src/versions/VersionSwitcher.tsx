import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, Sparkles, X } from 'lucide-react'
import { IS_PRODUCTION, OFFERED_VERSIONS, hasPerScreenChanges, readVersion, resolvePreviews, storeVersion, versionLabel } from './versions'
import { VersionPreviews } from './VersionPreviews'

/**
 * Picker for the design versions in `versions.ts`, on staging and (since U054)
 * production.
 *
 * Choosing a version never applies straight away: a dialog first lists what
 * changes, so whoever is reviewing knows what to look for before the screen
 * moves under them.
 */
export function VersionSwitcher({ dark = false }: { dark?: boolean }) {
  const [current, setCurrent] = useState(readVersion)
  const [pending, setPending] = useState<number | null>(null)

  useEffect(() => {
    const sync = () => setCurrent(readVersion())
    window.addEventListener('aurelia:ui-version', sync)
    return () => window.removeEventListener('aurelia:ui-version', sync)
  }, [])

  // Values are staging ids; labels are this site's own numbers (production
  // has its own short list since U055).
  const target = OFFERED_VERSIONS.find((v) => v.ui === pending)
  const from = OFFERED_VERSIONS.find((v) => v.ui === current)
  // U247: with screenshots the dialog becomes a column whose middle scrolls,
  // so Cancel / Switch stay in view at 402px. Without, it is as before.
  const previews = target ? resolvePreviews(target.previews, current) : []
  const rich = previews.length > 0

  return (
    <>
      <label
        className={`text-style-caption relative flex items-center gap-4 rounded-full border px-8 py-2 leading-none ${
          dark ? 'border-white/20 text-white/80' : 'border-black/15 text-text-primary'
        }`}
      >
        <span className="sr-only">Design version</span>
        <select
          value={current}
          onChange={(e) => setPending(Number(e.target.value))}
          className="cursor-pointer appearance-none bg-transparent pr-12 outline-none"
        >
          {OFFERED_VERSIONS.map((v) => (
            <option key={v.ui} value={v.ui} className={dark ? 'bg-[#1B1006] text-white' : 'bg-white text-black'}>
              v{versionLabel(v)}
            </option>
          ))}
        </select>
        <ChevronDown size={10} className="pointer-events-none absolute right-6" />
      </label>

      {target &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-20 u-fade"
            onClick={() => setPending(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="version-title"
              onClick={(e) => e.stopPropagation()}
              className={`u-pop w-full max-w-[440px] rounded-24 bg-surface-default p-24 text-left shadow-[0_24px_64px_-16px_rgba(27,16,6,0.35)] ${
                rich ? 'flex max-h-[calc(100dvh-40px)] flex-col pb-0 lg:max-w-[560px]' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-16">
                <div>
                  <p className="text-style-caption flex items-center gap-6 text-text-brand">
                    <Sparkles size={12} /> Switch from v{versionLabel(from, current)} to v{versionLabel(target)}
                  </p>
                  <h2 id="version-title" className="text-style-title-large mt-6 text-text-primary">
                    What changes in {target.name}
                  </h2>
                  <p className="text-style-body-small mt-4 text-text-secondary">{target.summary}</p>
                </div>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setPending(null)}
                  className="u-press u-tap text-icon-secondary"
                >
                  <X size={18} />
                </button>
              </div>

              {rich && (
                <div className="-mr-8 mt-4 min-h-0 flex-1 overflow-y-auto pr-8">
                  <VersionPreviews previews={previews} fromLabel={`v${versionLabel(from, current)}`} toLabel={`v${versionLabel(target)}`} />
                  {/* U250: bullets beside each screenshot replace the grouped list. */}
                  {!hasPerScreenChanges(previews) && <Changes changes={target.changes} />}
                  <Note />
                </div>
              )}

              {!rich && (
                <>
                  <div className="-mr-8 mt-16 flex max-h-[min(52dvh,420px)] flex-col gap-16 overflow-y-auto pr-8">
                    <Changes changes={target.changes} inline />
                  </div>
                  <Note />
                </>
              )}

              <div
                className={`mt-20 flex justify-end gap-8 ${
                  rich ? 'sticky bottom-0 -mx-24 mt-0 border-t border-border-subtle bg-surface-default px-24 py-16' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => setPending(null)}
                  className="text-style-body-small u-press h-40 rounded-full border border-button-secondary-border px-16 text-text-primary"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    storeVersion(target.ui)
                    setCurrent(target.ui)
                    setPending(null)
                  }}
                  className="text-style-body-small u-press h-40 rounded-full bg-interactive-primary px-16 text-text-inverse"
                >
                  Switch to v{target.id}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}

function Note() {
  return (
    <p className="text-style-caption mt-16 text-text-secondary">
      {IS_PRODUCTION
        ? 'Saved in this browser only. Everyone else still sees v1.'
        : 'Staging only, saved in this browser. Production is not affected.'}
    </p>
  )
}

function Changes({ changes, inline = false }: { changes: { group: string; items: string[] }[]; inline?: boolean }) {
  return (
    <div className={inline ? 'contents' : 'mt-16 flex flex-col gap-16'}>
    {changes.map((section) => (
      <section key={section.group}>
        <h3 className="text-style-caption font-semibold uppercase tracking-wide text-text-secondary">
          {section.group}
        </h3>
        <ul className="mt-6 flex flex-col gap-6">
          {section.items.map((c) => (
            <li key={c} className="text-style-body-small flex gap-8 text-text-primary">
              <span aria-hidden="true" className="mt-7 size-6 shrink-0 rounded-full bg-brand-default" />
              {c}
            </li>
          ))}
        </ul>
      </section>
    ))}
    </div>
  )
}
