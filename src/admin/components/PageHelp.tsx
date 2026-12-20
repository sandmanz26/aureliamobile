import { CircleHelp } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Drawer } from './Drawer'
import { GENERAL_HELP, helpFor } from '../data/pageHelp'
import { tagLabel, versionOf } from '../data/elementVersions'
import { RELEASES } from '../../versions/releases'

const helpVersion = versionOf('admin.help')

/**
 * The header's Help button and its drawer (U189, J252): what this page is,
 * how to read it, its words, and the admin's general furniture. A drawer so
 * the page itself stays as it is; full width on a phone (Drawer's own rule).
 */
export function PageHelpButton({ pathname, title, hint }: { pathname: string; title: string; hint?: string }) {
  const [open, setOpen] = useState(false)
  const help = helpFor(pathname, hint)
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Help: ${title}`}
        className="flex shrink-0 items-center gap-4 rounded-full bg-adm-hover px-8 py-2 text-12 font-medium text-adm-ink-2 hover:text-adm-ink focus-visible:outline-2 focus-visible:outline-adm-accent"
      >
        <CircleHelp size={14} aria-hidden="true" />
        <span className="hidden sm:inline">Help</span>
      </button>
      <Drawer open={open} title={title} kicker="Help · this page" onClose={() => setOpen(false)}>
        <div className="flex flex-col gap-20 text-13 text-adm-ink">
          {help ? (
            <>
              <p className="text-14">{help.what}</p>
              {help.how && (
                <section className="flex flex-col gap-6">
                  <h3 className="text-12 font-semibold uppercase tracking-wider text-adm-muted">How to use it</h3>
                  <ol className="flex list-decimal flex-col gap-4 pl-18">
                    {help.how.map((s) => <li key={s}>{s}</li>)}
                  </ol>
                </section>
              )}
              {help.terms && (
                <section className="flex flex-col gap-6">
                  <h3 className="text-12 font-semibold uppercase tracking-wider text-adm-muted">Words on this page</h3>
                  <dl className="flex flex-col gap-8">
                    {help.terms.map(([t, m]) => (
                      <div key={t}><dt className="font-semibold">{t}</dt><dd className="text-adm-ink-2">{m}</dd></div>
                    ))}
                  </dl>
                </section>
              )}
              {help.note && <p className="rounded-8 bg-adm-hover px-12 py-8 text-adm-ink-2">{help.note}</p>}
            </>
          ) : (
            <p>No notes for this page yet.</p>
          )}
          <section className="flex flex-col gap-6 border-t border-adm-line pt-16">
            <h3 className="text-12 font-semibold uppercase tracking-wider text-adm-muted">Everywhere in the admin</h3>
            <dl className="flex flex-col gap-8">
              {GENERAL_HELP.map(([t, m]) => (
                <div key={t}><dt className="font-semibold">{t}</dt><dd className="text-adm-ink-2">{m}</dd></div>
              ))}
            </dl>
            {RELEASES.elementVersions && helpVersion && (
              <p className="text-11 text-adm-muted">This Help drawer: {tagLabel(helpVersion)} ({helpVersion.history[0].uid}).</p>
            )}
            <p className="text-adm-ink-2">More words: <Link className="font-medium text-adm-accent underline" to="/admin/dictionary" onClick={() => setOpen(false)}>Dictionary</Link>.</p>
          </section>
        </div>
      </Drawer>
    </>
  )
}
