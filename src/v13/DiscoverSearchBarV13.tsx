import { Clock, Search, Sparkles, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { SessionGridCard } from '../components/ui/SessionGridCard'
import { PUBLISHED_SESSIONS, totalMinutes, type SessionRecord } from '../lib/sessions'
import { buildChatStateUrl } from './chatParams'

export type QuickIntentId = 'all' | 'quick' | 'sleep' | 'calm' | 'meditations' | 'energy' | 'music'

const QUICK_INTENTS: readonly { id: QuickIntentId; label: string; timed?: boolean }[] = [
  { id: 'all', label: 'All' },
  { id: 'quick', label: 'Under 15m', timed: true },
  { id: 'sleep', label: 'Sleep' },
  { id: 'calm', label: 'Calm' },
  { id: 'meditations', label: 'Meditations' },
  { id: 'energy', label: 'Focus & energy' },
  { id: 'music', label: 'Soundscapes' },
]

function matchesIntent(session: SessionRecord, intent: QuickIntentId): boolean {
  if (intent === 'all') return true
  if (intent === 'quick') return totalMinutes(session) <= 15
  if (intent === 'sleep') return session.category === 'Sleep'
  if (intent === 'calm') return session.category === 'Calm'
  if (intent === 'meditations') return session.category === 'Meditations'
  if (intent === 'energy') return session.category === 'Energy'
  if (intent === 'music') return session.category === 'Music'
  return true
}

/**
 * Minimalist top Search + Intent/Duration Filter bar for Design v13 Discover.
 *
 * Lets a visitor narrow the catalogue in under 5 seconds by keyword, creator,
 * mood, or short duration — with 1-tap inline audio preview directly on results.
 */
export function DiscoverSearchBarV13() {
  const [query, setQuery] = useState('')
  const [intent, setIntent] = useState<QuickIntentId>('all')
  const navigate = useNavigate()

  const trimmed = query.trim().toLowerCase()
  const filtering = trimmed.length > 0 || intent !== 'all'

  const matches = useMemo(() => {
    if (!filtering) return []
    return PUBLISHED_SESSIONS.filter((s) => {
      if (!matchesIntent(s, intent)) return false
      if (!trimmed) return true
      const hay = `${s.title} ${s.summary} ${s.description} ${s.author} ${s.category}`.toLowerCase()
      return hay.includes(trimmed)
    })
  }, [filtering, intent, trimmed])

  return (
    <section
      data-pg-section="discover.search"
      aria-label="Search and filter Discover"
      data-v13-discover-search=""
      className="mb-20 flex flex-col gap-12"
    >
      {/* Tactile warm search field */}
      <div className="relative flex items-center">
        <Search
          size={16}
          strokeWidth={1.85}
          aria-hidden="true"
          className="pointer-events-none absolute left-14 text-[#8A7C6D]"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search sleep, calm, soundscapes, or creators..."
          aria-label="Search sessions, moods, or creators"
          className="h-44 w-full rounded-full border border-[#E7DEC9] bg-white/92 pl-40 pr-38 text-[13.5px] text-[#231910] shadow-[0_6px_20px_-14px_rgba(44,27,10,0.2)] outline-none transition-colors placeholder:text-[#8A7C6D] focus:border-[#D69E02] focus:bg-white"
        />
        {query.length > 0 && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setQuery('')}
            className="u-press absolute right-10 flex size-26 items-center justify-center rounded-full bg-[#F5EFE6] text-[#6B5A49]"
          >
            <X size={13} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Quick intent & duration chips */}
      <div
        role="group"
        aria-label="Quick mood and duration filters"
        className="-mx-20 flex gap-8 overflow-x-auto px-20 pb-2 lg:-mx-24 lg:px-24"
      >
        {QUICK_INTENTS.map((item) => {
          const active = intent === item.id
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setIntent(item.id)}
              className={`u-press inline-flex h-34 shrink-0 items-center gap-5 whitespace-nowrap rounded-full border px-13 text-[12px] font-medium transition-all ${
                active
                  ? 'border-[#331B04] bg-[#331B04] text-white shadow-xs'
                  : 'border-[#E7DEC9] bg-white/88 text-[#5C4D3D] hover:bg-[#FAF4E8]'
              }`}
            >
              {item.timed && <Clock size={12} strokeWidth={2} aria-hidden="true" />}
              {item.label}
            </button>
          )
        })}
      </div>

      {/* Live filtered results panel (shown whenever search or a quick filter is active) */}
      {filtering && (
        <div
          data-v13-discover-results=""
          className="u-fade rounded-[22px] border border-[#EDE5D9] bg-white/95 p-16 shadow-[0_12px_32px_-24px_rgba(44,27,10,0.22)]"
        >
          <div className="flex items-center justify-between gap-10">
            <p className="text-[13px] font-medium text-[#231910]">
              {matches.length === 0
                ? 'No matching sessions yet'
                : `${matches.length} matching ${matches.length === 1 ? 'session' : 'sessions'}`}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setIntent('all')
              }}
              className="u-press text-[12px] font-medium text-[#8A5A1E]"
            >
              Reset
            </button>
          </div>

          {matches.length > 0 ? (
            <div className="mt-14 grid grid-cols-2 gap-12 sm:grid-cols-3 lg:grid-cols-4">
              {matches.slice(0, 6).map((session) => (
                <SessionGridCard key={session.slug} session={session} inlinePreview />
              ))}
            </div>
          ) : (
            <div className="mt-12 flex flex-col items-start gap-10 rounded-[16px] bg-[#FAF5EC] p-14">
              <p className="text-[13px] leading-[19px] text-[#6B5A49]">
                Didn’t find an exact match for “{query.trim()}”? Aurelia can compose one tailored to your mood in under a minute.
              </p>
              <button
                type="button"
                onClick={() =>
                  navigate(
                    buildChatStateUrl({
                      state: 'empty',
                      from: 'home',
                      ask: query.trim() ? `Create a calm session for ${query.trim()}.` : undefined,
                    }),
                  )
                }
                className="u-press inline-flex h-36 items-center gap-6 rounded-full bg-[#331B04] px-14 text-[12px] font-semibold text-white"
              >
                <Sparkles size={13} aria-hidden="true" />
                Create it in Chat
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
