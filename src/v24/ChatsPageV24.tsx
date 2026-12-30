import { ArrowLeft, ChevronRight, Plus, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PageMeta } from '../components/PageMeta'
import { useChatSession } from '../chat/ChatSessionContext'
import { planOf } from './overview'

const when = (at: number, now = Date.now()) => {
  const min = Math.floor((now - at) / 60_000)
  if (min < 1) return 'Just now'
  if (min < 60) return `${min} min ago`
  const h = Math.floor(min / 60)
  return h < 24 ? `${h} h ago` : `${Math.floor(h / 24)} d ago`
}
/**
 * Design 24 (J537): every chat the person has had, in one place they can find: from Me, from Create and from
 * Progress, not only from inside a chat. Each row says what it was about, which plan it belongs to and when; a tap
 * opens it as it was left. Kept on the device. Design 8's rows and buttons.
 */
export default function ChatsPageV24() {
  const navigate = useNavigate()
  const { allChats, openChatId, openChat, removeChat, reset } = useChatSession()
  const list = [...allChats].sort((a, b) => b.at - a.at)
  return (
    <div data-v24-chats-page="" className="mx-auto w-full max-w-[560px] px-20 pb-48 pt-16">
      <PageMeta title="Chats" />
      <div className="flex items-center gap-12">
        <button type="button" aria-label="Back" onClick={() => navigate(-1)} className="u-press flex size-44 shrink-0 items-center justify-center rounded-full border border-border-subtle text-text-primary"><ArrowLeft size={18} aria-hidden="true" /></button>
        <h1 className="text-style-title-large text-text-primary">Chats</h1>
      </div>
      <p className="text-style-body-small mt-8 text-text-secondary">{list.length === 0 ? 'Nothing here yet. A chat is kept once Aurelia has answered in it.' : 'Kept on this phone. Only you see them.'}</p>
      <button
        type="button"
        data-v24-chat-new=""
        onClick={() => { reset([]); navigate('/chat?state=empty') }}
        className="v8-cta text-style-body u-press mt-16 flex min-h-[52px] w-full items-center justify-center gap-8 rounded-full font-medium"
      >
        <Plus size={18} aria-hidden="true" />
        New chat
      </button>
      {list.length > 0 && (
        <ul className="mt-24">
          {list.map((c, i) => (
            <li key={c.id} className={`flex items-center gap-4 ${i ? 'border-t border-border-subtle' : ''}`}>
              <button type="button" data-v24-chat-row="" onClick={() => { if (c.id !== openChatId) openChat(c.id); navigate('/chat') }} className="u-press flex min-h-[64px] min-w-0 flex-1 items-center gap-12 py-8 text-left">
                <span className="min-w-0 flex-1">
                  <span className="text-style-body block truncate text-text-primary">{c.title}</span>
                  <span className="text-style-body-small block truncate text-text-secondary">{[planOf(c), c.id === openChatId ? 'Open now' : when(c.at)].filter(Boolean).join(' · ')}</span>
                </span>
                <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-gold-600" />
              </button>
              {c.id !== openChatId && <button type="button" aria-label={`Delete the chat “${c.title}”`} data-v24-chat-delete="" onClick={() => removeChat(c.id)} className="u-press flex size-44 shrink-0 items-center justify-center rounded-full text-text-secondary"><Trash2 size={18} aria-hidden="true" /></button>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
