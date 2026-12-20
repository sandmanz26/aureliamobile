import { ArrowLeft, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useNavigationType } from 'react-router-dom'
import { ChatSummaryV13 } from './ChatSummaryV13'
import { RecentRowV13 } from './RecentRowV13'
import { ExampleChip } from './SectionHeaderV13'
import { groupRecentChats, readRecentChats, recentChatsToShow, removeRecentChat, restoreRecentChat, searchRecentChats, type RecentChat } from './recentChats'

/** Below this many, a glance is faster than typing. */
const SEARCH_FROM = 7

/**
 * /recent (U276): every conversation you have had with Aurelia on this device.
 *
 * Its one job is the way back: reopen a conversation, or play again what it
 * made, without explaining yourself a second time. What you made lives in
 * Library; how it has felt lives in Progress. These are private words, so they
 * can be removed, with an undo instead of a warning.
 */
export default function RecentPageV13() {
  const navigate = useNavigate()
  const arrival = useNavigationType()
  // "See all" is tapped halfway down Home; the list starts at its top. Back keeps your place.
  useEffect(() => {
    if (arrival !== 'POP') window.scrollTo(0, 0)
  }, [arrival])
  const [{ chats: shown, example }] = useState(recentChatsToShow)
  const [chats, setChats] = useState(shown)
  const [now] = useState(() => Date.now())
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(false)
  const [removed, setRemoved] = useState<RecentChat | null>(null)
  const [summaryOf, setSummaryOf] = useState<RecentChat | null>(null)
  const groups = useMemo(() => groupRecentChats(searchRecentChats(chats, query), now), [chats, query, now])

  function remove(id: string) {
    const gone = chats.find((c) => c.id === id)
    if (!gone) return
    removeRecentChat(id)
    const next = readRecentChats()
    setChats(next)
    setRemoved(gone)
    if (next.length === 0) setEditing(false)
  }

  function undo() {
    if (!removed) return
    restoreRecentChat(removed)
    setChats(readRecentChats())
    setRemoved(null)
  }

  return (
    <div
      data-v13-recent-page={example ? 'example' : chats.length ? 'list' : 'empty'}
      className="-mb-72 -mt-[30px] min-h-dvh pb-[120px] pt-[30px] lg:mb-0 lg:mt-0 lg:pb-48 lg:pt-0"
      style={{ background: 'linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 60%, #FFF1DB 100%)' }}
    >
      <div className="mx-auto w-full max-w-[640px] px-20">
        <header className="flex h-68 items-center gap-8">
          <button
            type="button"
            aria-label="Back to Create"
            onClick={() => navigate('/home')}
            className="u-press -ml-10 flex size-44 shrink-0 items-center justify-center rounded-full text-[#231910]"
          >
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
          <div className="flex min-w-0 flex-1 items-center gap-8">
            <h1 className="text-style-title-large text-text-primary">Recent</h1>
            {example && <ExampleChip />}
          </div>
          {chats.length > 0 && !example && (
            <button
              type="button"
              aria-pressed={editing}
              onClick={() => setEditing((e) => !e)}
              className="u-press -mr-8 h-44 px-8 text-[14px] font-medium text-[#8A4B08]"
            >
              {editing ? 'Done' : 'Edit'}
            </button>
          )}
        </header>

        {chats.length === 0 ? (
          <section className="pt-32">
            <h2 className="text-style-title text-text-primary">Nothing here yet.</h2>
            <p className="mt-8 text-[15px] leading-[22px] text-[#6B5A49]">
              Each time you talk with Aurelia, it’s kept here, so you can pick up where you left off.
            </p>
            <Link
              to="/chat?state=empty&from=recent"
              className="u-press mt-24 inline-flex h-48 w-full items-center justify-center rounded-full bg-[#331B04] px-28 text-[15px] font-semibold text-white lg:w-auto"
            >
              Tell Aurelia how you feel
            </Link>
          </section>
        ) : (
          <>
            {chats.length >= SEARCH_FROM && (
              <label className="mb-8 flex h-48 items-center gap-10 rounded-full bg-[#F6EFE4] px-16 focus-within:ring-2 focus-within:ring-[#D69E02]">
                <Search size={17} aria-hidden="true" className="shrink-0 text-[#7A6B5C]" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Find something you said"
                  aria-label="Search your conversations"
                  className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-[#231910] outline-none placeholder:text-[#7A6B5C] [&::-webkit-search-cancel-button]:appearance-none"
                />
              </label>
            )}
            {groups.map((group) => (
              <section key={group.label} aria-labelledby={`recent-${group.key}`} className="mt-20 first:mt-4">
                <h2 id={`recent-${group.key}`} className="text-[13px] font-medium text-[#8A4B08]">
                  {group.label}
                </h2>
                <ul className="mt-4">
                  {group.rows.map((row, i) => (
                    <li key={row.id} className={i ? 'border-t border-[#EFE6D8]' : ''}>
                      <RecentRowV13 row={row} lines={2} onRemove={editing ? () => remove(row.id) : undefined} onSummary={() => setSummaryOf(chats.find((c) => c.id === row.id) ?? null)} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            {groups.length === 0 && (
              <p role="status" className="py-32 text-[15px] leading-[22px] text-[#6B5A49]">
                No conversation mentions “{query.trim()}”.
              </p>
            )}
            <p className="mt-28 text-[12px] leading-[18px] text-[#7A6B5C]">{example ? 'These are examples. Your first conversation replaces them.' : 'Kept on this device only.'}</p>
          </>
        )}

        {summaryOf && <ChatSummaryV13 chat={summaryOf} onClose={() => setSummaryOf(null)} />}

        {removed && (
          <div
            role="status"
            data-v13-recent-undo=""
            className="sticky bottom-[88px] z-20 mt-20 flex min-h-[52px] items-center justify-between gap-12 rounded-full bg-[#331B04] pl-20 pr-8 text-[14px] text-white lg:bottom-24"
          >
            <span>Conversation removed</span>
            <button type="button" onClick={undo} className="u-press h-44 rounded-full px-16 font-semibold text-[#FFE682]">
              Undo
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
