import { ChevronRight, FileText, Minus, Play, Repeat2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AureliaLogo } from '../components/ui/AureliaLogo'
import { PhotoCircle } from '../components/ui/PhotoCircle'
import type { RecentChatRow } from './recentChats'

/**
 * One conversation (U276): tap the words to go back to it, tap play to hear
 * what it made again. `data-insights-label` keeps the person's own words out
 * of click insights, which would otherwise record the row's text; the names
 * are by reference for the same reason (an aria-label is recorded too).
 */
export function RecentRowV13({ row, lines = 1, onRemove, onSummary }: { row: RecentChatRow; lines?: 1 | 2; onRemove?: () => void; onSummary?: () => void }) {
  const titleId = `recent-${row.id}`
  return (
    <div className="flex min-h-[64px] items-center gap-12">
      <Link
        to={row.href}
        data-v13-recent-chat={row.id}
        data-insights-label="Recent conversation"
        className="u-press flex min-w-0 flex-1 items-center gap-12 py-12 text-text-primary"
      >
        <Origin from={row.from} />
        <span className="flex min-w-0 flex-1 flex-col">
          <span id={titleId} className={`text-style-body ${lines === 2 ? 'line-clamp-2' : 'truncate'}`}>
            {row.title}
          </span>
          {row.meta && <span className="text-style-label-regular mt-2 truncate text-text-secondary">{row.meta}</span>}
        </span>
      </Link>
      {onSummary && !onRemove && (
        <button
          type="button"
          aria-haspopup="dialog"
          data-v13-recent-summary={row.id}
          data-insights-label="Conversation summary"
          aria-labelledby={`${titleId}-summary ${titleId}`}
          onClick={onSummary}
          className="u-press flex size-44 shrink-0 items-center justify-center text-[#8A4B08]"
        >
          <span id={`${titleId}-summary`} className="sr-only">Summary of</span>
          <FileText size={18} strokeWidth={1.8} aria-hidden="true" />
        </button>
      )}
      {onRemove ? (
        <button
          type="button"
          data-v13-recent-remove={row.id}
          data-insights-label="Remove conversation"
          aria-labelledby={`${titleId}-remove ${titleId}`}
          onClick={onRemove}
          className="u-press -mr-8 flex size-44 shrink-0 items-center justify-center rounded-full"
        >
          <span id={`${titleId}-remove`} className="sr-only">Remove</span>
          <span aria-hidden="true" className="flex size-26 items-center justify-center rounded-full bg-[#B4532A] text-white">
            <Minus size={15} strokeWidth={2.6} />
          </span>
        </button>
      ) : row.playTo ? (
        <Link
          to={row.playTo}
          data-v13-recent-play={row.id}
          data-insights-label="Play again"
          aria-labelledby={`${titleId}-play ${titleId}`}
          className="u-press -mr-4 flex size-44 shrink-0 items-center justify-center text-[#7A4A0B]"
        >
          <span id={`${titleId}-play`} className="sr-only">Play again:</span>
          <span aria-hidden="true" className="flex size-36 items-center justify-center rounded-full bg-[#FFF2D6]">
            <Play size={14} fill="currentColor" strokeWidth={0} />
          </span>
        </Link>
      ) : (
        <span aria-hidden="true" className="-mr-8 flex size-44 shrink-0 items-center justify-center text-[#C98A00]">
          <ChevronRight size={17} />
        </span>
      )}
    </div>
  )
}

/**
 * Where it came from, before a word is read: Aurelia's mark for something you
 * started, the original's cover with the app's Recreate sign for a remake (U282).
 */
function Origin({ from }: { from: RecentChatRow['from'] }) {
  if (!from) {
    return (
      <span aria-hidden="true" data-v13-origin="yours" className="flex size-40 shrink-0 items-center justify-center rounded-full bg-[#FFF6E0]">
        <AureliaLogo markOnly iconSize={20} />
      </span>
    )
  }
  return (
    <span aria-hidden="true" data-v13-origin="recreated" className="relative size-40 shrink-0">
      <PhotoCircle photo={from.photo} size={40} gradient={from.gradient} alt="" />
      <span className="absolute -bottom-2 -right-4 flex size-20 items-center justify-center rounded-full border-2 border-white bg-[#331B04] text-white">
        <Repeat2 size={11} strokeWidth={2.4} />
      </span>
    </span>
  )
}
