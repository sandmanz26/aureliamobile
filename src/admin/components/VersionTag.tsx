import { History } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { RELEASES } from '../../versions/releases'
import { shortDate, tagLabel, versionOf } from '../data/elementVersions'
import { Drawer } from './Drawer'

/**
 * Version label on an admin element (U194, J264): a small chip, "v4 · 4 Dec ·
 * was v3", that opens a drawer with the element's version history, what each
 * update changed and links to the previous or next version where one exists.
 * Reads `elementVersions.ts`; renders nothing for an element not listed there
 * or while `RELEASES.elementVersions` is off.
 */
export function VersionTag({ id }: { id: string }) {
  const [open, setOpen] = useState(false)
  const e = versionOf(id)
  if (!RELEASES.elementVersions || !e) return null
  const [now] = e.history
  return (
    <>
      <button
        type="button"
        data-version-tag={e.key}
        onClick={() => setOpen(true)}
        aria-label={`${e.name}: version ${now.version}, ${shortDate(now.date)}. Show version history`}
        className="inline-flex max-w-full items-center gap-4 rounded-full border border-adm-line bg-adm-surface px-8 py-2 text-11 font-medium whitespace-nowrap text-adm-ink-2 hover:bg-adm-hover"
      >
        <History size={12} aria-hidden />
        <span className="truncate">{tagLabel(e)}</span>
      </button>
      <Drawer open={open} title={e.name} kicker="Version history" onClose={() => setOpen(false)}>
        <div className="flex flex-col gap-16">
          <p className="text-13 text-adm-ink-2">
            Now on <strong className="text-adm-ink">{now.version}</strong> since {shortDate(now.date)} ({now.uid}). Newest first; each line is one update from the update log.
          </p>
          <ol className="flex flex-col">
            {e.history.map((h, i) => (
              <li key={`${h.uid}-${i}`} className="relative flex gap-12 pb-14 pl-20 before:absolute before:top-6 before:left-4 before:size-8 before:rounded-full before:bg-adm-ink-2/60 after:absolute after:top-16 after:bottom-0 after:left-[7.5px] after:w-px after:bg-adm-line last:after:hidden first:before:bg-adm-accent">
                <div className="min-w-0">
                  <p className="text-12 text-adm-muted">
                    <span className="font-semibold text-adm-ink">{h.version}</span> · {shortDate(h.date)} · {h.uid}
                    {i === 0 && <span className="ml-6 rounded-4 bg-adm-hover px-4 text-10 font-semibold tracking-wide uppercase">now</span>}
                  </p>
                  <p className="mt-2 text-13 text-adm-ink">{h.change}</p>
                </div>
              </li>
            ))}
          </ol>
          {e.related && (
            <div className="flex flex-col gap-6 border-t border-adm-line pt-12">
              <p className="text-11 font-semibold tracking-wide text-adm-muted uppercase">Other versions</p>
              {e.related.map((r) => (
                <Link key={r.to} to={r.to} onClick={() => setOpen(false)} className="text-13 font-medium text-adm-accent underline-offset-2 hover:underline">
                  {r.label}
                </Link>
              ))}
            </div>
          )}
          <p className="text-11 text-adm-muted">Version numbers are ours, counted from the update log (docs/UPDATE-LOG.md).</p>
        </div>
      </Drawer>
    </>
  )
}

/** The current page's tag, for PageHeader: looks the route up in the registry. */
export function RouteVersionTag() {
  const { pathname } = useLocation()
  return <VersionTag id={pathname} />
}
