import { Pencil, Play, Plus, Shuffle, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSignInGate } from '../auth/useSignInGate'
import { CoverImage } from '../components/ui/CoverImage'
import { CURRENT_USER } from '../lib/people'
import { SESSIONS, durationLabel, isPublished, isRecreated, recentSessions } from '../lib/sessions'
import { useScrollTop } from './useScrollTop'
import './v12.css'

/**
 * Library, design v12 round seven: your created and played sessions laid out
 * as a calm editorial index — photographic thumbnails, hairline dividers, a
 * quiet status dot instead of loud coloured badges, and a refined New session
 * action.
 */
export default function LibraryV12() {
  useScrollTop()
  const gate = useSignInGate()
  const [scope, setScope] = useState<'mine' | 'played'>('mine')
  const [deleted, setDeleted] = useState<string[]>([])

  const shown = (scope === 'mine' ? SESSIONS.filter((s) => s.author === CURRENT_USER) : recentSessions()).filter(
    (s) => !deleted.includes(s.slug),
  )

  return (
    <div className="v12x relative -mt-[30px] pb-[150px] pt-[56px] lg:mt-0 lg:pt-24">
      <div className="mx-auto max-w-[440px] px-20 lg:max-w-[760px] lg:px-24">
        <header className="rise flex items-end justify-between gap-12">
          <div>
            <h1 className="t-editorial">Library</h1>
            <p className="t-foot ink2 mt-6">Sessions you made and the ones you return to.</p>
          </div>
          <button
            type="button"
            onClick={() => gate('/chat', { fresh: true })}
            className="begin press shrink-0 px-16!"
            style={{ height: 40 }}
          >
            <Plus size={15} aria-hidden="true" /> New
          </button>
        </header>

        <div className="words mt-22" role="tablist" aria-label="Library view">
          <button type="button" role="tab" aria-selected={scope === 'mine'} aria-pressed={scope === 'mine'} onClick={() => setScope('mine')}>
            Created
          </button>
          <button type="button" role="tab" aria-selected={scope === 'played'} aria-pressed={scope === 'played'} onClick={() => setScope('played')}>
            Played
          </button>
        </div>

        {shown.length === 0 ? (
          <div className="card mt-20 px-20 py-36 text-center">
            <p className="t-body ink2">Nothing here yet. Anything you make in chat appears here.</p>
          </div>
        ) : (
          <div className="card rise rise-2 mt-18 px-18">
            {shown.map((s) => {
              const published = isPublished(s)
              const editable = s.author === CURRENT_USER
              return (
                <article key={s.slug} className="hair flex items-center gap-14 py-14">
                  <Link
                    to={`/play/${s.slug}`}
                    state={{ origin: editable ? 'own' : 'community' }}
                    aria-label={`Play ${s.title}`}
                    className="press relative size-[56px] shrink-0 overflow-hidden rounded-16"
                  >
                    <CoverImage photo={s.photo} gradient={s.gradient} width={160} height={160} scrim={false} />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/22 text-white">
                      <Play size={15} fill="currentColor" className="ml-[1px]" aria-hidden="true" />
                    </span>
                  </Link>

                  <Link to={`/chat/${s.slug}`} className="min-w-0 flex-1">
                    <p className="t-body truncate font-medium">{s.title}</p>
                    <p className="t-foot ink2 mt-2 flex items-center gap-6 truncate">
                      {isRecreated(s) && <Shuffle size={12} aria-hidden="true" className="shrink-0" />}
                      <span className="truncate">{s.author}</span>
                      <span aria-hidden="true">·</span>
                      <span className="shrink-0">{durationLabel(s)}</span>
                    </p>
                    {editable && (
                      <p className="t-micro ink2 mt-4 flex items-center gap-6">
                        <span
                          aria-hidden="true"
                          className="inline-block size-6 rounded-full"
                          style={{ background: published ? 'var(--gold)' : 'var(--ink3)' }}
                        />
                        {published ? 'Published' : 'Draft'}
                      </p>
                    )}
                  </Link>

                  {editable && (
                    <div className="flex shrink-0 items-center gap-6">
                      <Link
                        to="/session-settings"
                        state={{ slug: s.slug }}
                        aria-label={`Edit ${s.title}`}
                        className="press flex size-36 items-center justify-center rounded-full bg-[var(--fill)] text-[var(--ink2)]"
                      >
                        <Pencil size={15} />
                      </Link>
                      <button
                        type="button"
                        aria-label={`Delete ${s.title}`}
                        onClick={() => {
                          if (confirm(`Delete “${s.title}”? This cannot be undone.`)) setDeleted((list) => [...list, s.slug])
                        }}
                        className="press flex size-36 items-center justify-center rounded-full bg-[var(--fill)] text-[var(--ink2)]"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
