import { useState } from 'react'
import { RecentRowV13 } from './RecentRowV13'
import { SectionHeaderV13 } from './SectionHeaderV13'
import { recentChatRows, recentChatsToShow } from './recentChats'

/**
 * v13 Home / Create "Recent" (U272, U276): your last three conversations.
 * Each goes back to the chat, or plays what it made. "See all" opens /recent.
 * Before the first conversation it shows labelled examples (U279); only
 * someone who removed every conversation sees the one quiet line.
 */
export default function RecentChatsV13() {
  const [{ rows, example }] = useState(() => {
    const shown = recentChatsToShow()
    return { rows: recentChatRows(shown.chats, Date.now()), example: shown.example }
  })
  return (
    <section data-pg-section="create.recent" data-v13-recent-chats={example ? 'example' : rows.length ? 'list' : 'empty'} aria-labelledby="v13-recent" className="mt-32 text-left">
      <SectionHeaderV13
        id="v13-recent"
        pg="create.recent"
        title="Recent"
        example={example}
        caption={rows.length ? 'Go back to a conversation, or play it again.' : 'Your conversations with Aurelia will appear here.'}
        seeAll={rows.length ? { to: '/recent', label: 'See all recent conversations' } : undefined}
      />
      {rows.length > 0 && (
        <ul className="mt-16 rounded-[20px] border border-border-subtle bg-surface-default px-16">
          {rows.map((row, i) => (
            <li key={row.id} className={i ? 'border-t border-[#EFE8DD]' : ''}>
              <RecentRowV13 row={row} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
