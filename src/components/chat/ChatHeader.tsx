import { ArrowLeft, Menu, MoreHorizontal, Send, Phone, MessagesSquare } from 'lucide-react'
import type { ComponentType } from 'react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import settingsIconImg from '../../assets/icon-menu-settings.png'
import { ChartIncreaseIcon, CloseCircleIcon, PlayIcon } from '../ui/AureliaIcons'
import { CoinPill } from '../ui/CoinPill'

type MenuIcon = ComponentType<{ size?: number; className?: string }>
const HelpIcon: MenuIcon = ({ size, className }) => <Phone size={size} className={className} aria-hidden="true" />

/** Insights uses Aurelia's own chart-increase SVG (AureliaIcons); Settings
 *  is still the supplied flat PNG until an SVG for it arrives. */
function InsightsIcon({ size = 16, className = '' }: { size?: number; className?: string }) {
  return <ChartIncreaseIcon size={size} className={className} />
}
function SettingsIcon({ size = 16, className = '' }: { size?: number; className?: string }) {
  return <img src={settingsIconImg} alt="" style={{ width: size, height: size }} className={className} />
}

interface ChatHeaderProps {
  points: string
  onMenu: () => void
  onPublish: () => void
  /**
   * What the button should say, or null to leave it out.
   *
   * A session that is already out in the world with nothing changed since has
   * nothing to publish, and offering it anyway makes the one control here that
   * changes the world a no-op.
   */
  publishLabel?: 'Publish' | 'Republish' | null
  /** Take it back down. Absent when nothing of this thread is live. */
  onUnpublish?: () => void
  /** Publish is switched off in the /__demo console. */
  canPublish?: boolean
  /** A session with nothing in it has nothing to play, so the button goes. */
  canPlay?: boolean
  /** Where the header's play glyph goes. It was a button with no handler. */
  playTo?: string
  /** What the thing at [playTo] is really called, when a catalogue session is
   *  only standing in for it. */
  playAs?: { title: string; author: string }
  /**
   * Where Settings goes. Left out while the Session settings screen is still
   * switched off — the row stays, as it always has, and closes the menu.
   */
  onSettings?: () => void
  onInsights?: () => void
  /** Opens the list of cuts this thread has made. Left out when it has made
   *  none — a history of nothing is a row that does nothing. */
  /**
   * v4 (U051): the cockpit is full screen with no tab bar, so the menu button
   * becomes Back to Create. Absent, the menu button opens the drawer as before.
   */
  onBack?: () => void
  /** v4 names the two menu rows for where they now go (Session details, Edit session). */
  menuLabels?: { insights: string; settings: string }
  /** v13 (U274): opens this chat's Summary; shown as a header button and a menu row. */
  onSummary?: () => void
  /** v24 (J524): help in the menu, the first row. */
  onHelp?: () => void
  /** v24 (J535): opens the list of the person's chats; the number is how many are kept beside this one. */
  onChats?: () => void
  chatsKept?: number
}

// Figma "Top Header" — 44px circular surface buttons either side of a
// 96x44 points pill. The trailing "more" button opens the dropdown
// (Figma node "dropdown", 140x175).
export function ChatHeader({
  points,
  onMenu,
  onPublish,
  onUnpublish,
  publishLabel = 'Publish',
  canPublish = true,
  canPlay = true,
  playTo = '/play/dolphins-frequency',
  playAs,
  onSettings,
  onInsights,
  onBack,
  menuLabels = { insights: 'Insights', settings: 'Settings' },
  onSummary,
  onHelp,
  onChats,
  chatsKept = 0,
}: ChatHeaderProps) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function onClickAway(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickAway)
    return () => document.removeEventListener('mousedown', onClickAway)
  }, [open])

  return (
    <header data-chat-header="" className="flex items-center justify-between px-20 py-12">
      {/* Opens the mobile drawer, which doesn't exist at lg: — the desktop
          sidebar is already the nav. Hidden rather than left out, since a
          `justify-between` header with only one child left snaps that child
          to the start instead of the end; the spacer after it is what every
          other header with this same button already does (see HomePage's,
          Explore's) to keep the coin pill / more-menu pinned right. */}
      {onBack ? (
        <button
          type="button"
          aria-label="Back"
          onClick={onBack}
          className="flex size-44 items-center justify-center rounded-12 bg-surface-default text-icon-strong shadow-[0_5px_24px_4px_rgba(0,0,0,0.05)] lg:hidden"
        >
          <ArrowLeft size={20} />
        </button>
      ) : (
        <button
          type="button"
          aria-label="Open menu"
          onClick={onMenu}
          className="flex size-44 items-center justify-center rounded-12 bg-surface-default text-icon-strong shadow-[0_5px_24px_4px_rgba(0,0,0,0.05)] lg:hidden"
        >
          <Menu size={20} />
        </button>
      )}
      <span className="hidden lg:block" />

      <div className="flex items-center gap-8">
        {canPlay && (
          <Link
            to={playTo}
            state={{ origin: 'own', ...(playAs ? { as: playAs } : {}) }}
            aria-label="Play session"
            className="u-press flex size-44 items-center justify-center rounded-12 bg-surface-default text-icon-strong shadow-[0_5px_24px_4px_rgba(0,0,0,0.05)]"
          >
            <PlayIcon size={20} />
          </Link>
        )}

        {onSummary && (
          <button
            type="button"
            onClick={onSummary}
            aria-haspopup="dialog"
            data-chat-summary-open=""
            className="u-press flex h-44 items-center rounded-12 bg-surface-default px-14 text-[14px] font-medium text-text-primary shadow-[0_5px_24px_4px_rgba(0,0,0,0.05)]"
          >
            Summary
          </button>
        )}

        {onChats && (
          <button
            type="button"
            onClick={onChats}
            aria-haspopup="dialog"
            aria-label={chatsKept ? `Your chats, ${chatsKept + 1}` : 'Your chats'}
            data-v24-chats-open=""
            className="u-press flex h-44 items-center gap-6 rounded-12 bg-surface-default px-14 text-[14px] font-medium text-text-primary shadow-[0_5px_24px_4px_rgba(0,0,0,0.05)]"
          >
            <MessagesSquare size={18} aria-hidden="true" />
            Chats{chatsKept ? ` · ${chatsKept + 1}` : ''}
          </button>
        )}

        <CoinPill points={points} className="shadow-[0_5px_24px_4px_rgba(0,0,0,0.05)]" />

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            aria-label="More options"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="flex size-44 items-center justify-center rounded-12 bg-surface-default text-icon-strong shadow-[0_5px_24px_4px_rgba(0,0,0,0.05)]"
          >
            <MoreHorizontal size={20} />
          </button>

          {open && (
            <div className={`absolute right-0 top-[52px] z-20 ${onHelp ? 'w-[244px]' : 'w-[186px]'} rounded-24 bg-surface-default p-12 shadow-lg`}>
              {(
                [
                  // No Version history row. The frame's Chapters tab is
                  // headed "Version History" and lists the same cuts, so the
                  // menu was offering a second door to one room — and the
                  // two lists did not even agree, since the sheet held this
                  // thread's builds while Chapters holds the catalogue's.
                  // Insights is the door.
                  ...(onHelp ? [{ label: 'Need someone now?', icon: HelpIcon, run: onHelp }] : []),
                  { label: menuLabels.insights, icon: InsightsIcon, run: onInsights },
                  { label: menuLabels.settings, icon: SettingsIcon, run: onSettings },
                  ...(onSummary ? [{ label: 'Summary', icon: InsightsIcon, run: onSummary }] : []),
                ] satisfies { label: string; icon: MenuIcon; run?: () => void }[]
              ).map((item) => {
                const Icon = item.icon
                // A row with no handler used to render exactly like a live one:
                // it highlighted, it closed the menu, and it did nothing. That
                // is what an unbuilt feature looks like, and Insights was read
                // as unbuilt for precisely this reason — it only has a
                // destination once the session has been saved and has a slug.
                // Say so instead of failing silently.
                const ready = Boolean(item.run)
                return (
                  <button
                    key={item.label}
                    type="button"
                    disabled={!ready}
                    title={ready ? undefined : 'Available once this session is saved'}
                    onClick={() => {
                      setOpen(false)
                      item.run?.()
                    }}
                    className="text-style-body u-press flex w-full items-center gap-12 rounded-12 px-8 py-10 text-left text-text-primary hover:bg-background-elevated disabled:pointer-events-none disabled:opacity-40"
                  >
                    <Icon size={19} className="shrink-0 text-icon-strong" />
                    {item.label}
                  </button>
                )
              })}

              {/* Publish is the one thing here that changes the world, so it is
                  the button and not a third row of the list. */}
              {canPublish && publishLabel && (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false)
                    onPublish()
                  }}
                  /* Brown, not the blue gradient it carried. Blue appears
                     nowhere else in this product, so the loudest control in
                     the app was also the only thing wearing another brand. */
                  className="text-style-body-small u-press mt-8 flex h-44 w-full items-center justify-center gap-8 rounded-full bg-interactive-primary font-medium text-text-inverse"
                >
                  <Send size={17} />
                  {publishLabel}
                </button>
              )}

              {/* Outlined, not filled: taking something down is a real action
                  but not the one being encouraged, and two solid buttons
                  stacked would argue with each other. */}
              {canPublish && onUnpublish && (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false)
                    onUnpublish()
                  }}
                  className="text-style-body u-press mt-8 flex h-44 w-full items-center justify-center gap-8 rounded-full border border-[#d6d6d6] text-text-primary"
                >
                  <CloseCircleIcon size={17} />
                  Unpublish
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
