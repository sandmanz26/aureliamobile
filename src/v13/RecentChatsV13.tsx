import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AureliaLogo } from '../components/ui/AureliaLogo'
import { readRecentChats, recentChatRows } from './recentChats'

/**
 * v13 Home / Create "Recent" (U272): your last three conversations with
 * Aurelia, each a 60px row on one white card with hairline dividers: the gold
 * mark, the first brief on one line, when and what it made, a chevron.
 *
 * Empty keeps the heading and one quiet line rather than hiding: Create is
 * where conversations start, and saying they will collect here is what tells
 * someone Aurelia keeps them. No "See all": there is no list of chats yet.
 */
export default function RecentChatsV13() {
  const [rows] = useState(() => recentChatRows(readRecentChats(), Date.now()))
  return (
    <section data-v13-recent-chats={rows.length ? 'list' : 'empty'} aria-labelledby="v13-recent" className="mt-32 text-left">
      <h2 id="v13-recent" className="text-style-title-large text-text-primary">
        Recent
      </h2>
      {rows.length === 0 ? (
        <p className="text-style-label-regular mt-4 text-text-secondary">
          Your conversations with Aurelia will appear here.
        </p>
      ) : (
        <ul className="mt-14 rounded-[20px] border border-border-subtle bg-surface-default px-16">
          {rows.map((row, i) => (
            <li key={row.id} className={i ? 'border-t border-[#EFE8DD]' : ''}>
              <Link
                to={row.href}
                data-v13-recent-chat={row.id}
                className="u-press flex min-h-[60px] items-center gap-12 py-10 text-text-primary"
              >
                <span
                  aria-hidden="true"
                  className="flex size-32 shrink-0 items-center justify-center rounded-full bg-[#FFF6E0]"
                >
                  <AureliaLogo markOnly iconSize={18} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-style-body-small truncate">{row.title}</span>
                  <span className="text-style-caption mt-2 truncate text-text-secondary">{row.meta}</span>
                </span>
                <ChevronRight size={17} className="shrink-0 text-[#C98A00]" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
