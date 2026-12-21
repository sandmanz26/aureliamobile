import { Bell, CircleCheck, Pause, Play } from 'lucide-react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import aureliaMark from '../assets/aurelia-mark.png'
import type { SimItem, SimScreen } from '../admin/data/simulation/toThread'
import { AuthProvider } from '../auth/AuthContext'
import { useChatSession } from '../chat/ChatSessionContext'
import type { Message } from '../chat/thread'
import { ChatComposer } from '../components/chat/ChatComposer'
import { ChatHeader } from '../components/chat/ChatHeader'
import { ChatMessageItem } from '../components/chat/ChatMessageItem'
import { SessionProgressCardV2 } from '../components/chat/SessionProgressCardV2'
import { SessionReasoningCard } from '../components/chat/SessionReasoningCard'
import { CARD_SHADOW } from '../lib/shadows'
import { ThinkingV13 } from '../v13/ThinkingV13'
import { CoachEyebrow, CoachOrb, CoachSurface } from '../v15/CoachCardV15'
import { sourceById } from '../admin/data/sourceRegistry'
import type { SheetItem } from '../admin/data/simulation/simulation'
import { AddSheet } from '../components/chat/AddSheet'
import { ChapterCard } from '../components/chat/ChapterCard'
import { MetricChip } from '../components/chat/ProactiveMessage'
import { ChartMediumIcon } from '../components/ui/AureliaIcons'
import type { Card } from '../admin/data/simulation/simulation'
import type { Insight } from '../chat/proactive'

/** A day with no reading repeats the day before (the sparkline needs seven points; nothing is invented above it). */
const fillGaps = (xs: (number | null)[]) => { let last = xs.find((v) => v !== null) ?? 0; return xs.map((v) => (v === null ? last : (last = v))) }
import type { AddOption } from '../chat/addOptions'
import orb432hz from '../assets/orb-432hz.png'
import sessionThumb from '../assets/session-thumb.png'
import orbIncreaseYellow from '../assets/orb-increase-yellow.png'
import orbLessMovement from '../assets/orb-less-movement.png'
import { SimChatSessionProvider } from './SimChatSessionProvider'

const noop = () => {}

/**
 * The consumer chat screen, rebuilt from the app's own parts for the admin Simulation Board (U294):
 * ChatHeader, ChatMessageItem (bubbles and the tap-to-send prompts), SessionProgressCardV2 and
 * SessionReasoningCard (the build flow), ThinkingV13 (Aurelia thinking) and ChatComposer, laid out
 * with ChatPage's own shell classes. Read-only: every handler is a no-op.
 * Only the day pill, the time line, the missed-day gap, the notices and the insight card are small
 * additions, in the same tokens, because the app has no equivalent yet.
 * J453 / U346: design v15 (was 14), ChatPage's v15 shell and footer padding, and the data cards on CoachCardV15's own surface.
 */
export function SimChatScreen({ screen, onOpenChapter }: { screen: SimScreen; onOpenChapter?: (ch: number) => void }) {
  const messages = useMemo(() => screen.items.flatMap((x) => (x.type === 'message' ? [x.message] : [])), [screen.items])
  return (
    // AuthProvider is in memory only (the header's coin pill asks who is signed in).
    <AuthProvider>
      <SimChatSessionProvider messages={messages}>
        <SimChatBody screen={screen} onOpenChapter={onOpenChapter} />
      </SimChatSessionProvider>
    </AuthProvider>
  )
}

function SimChatBody({ screen, onOpenChapter }: { screen: SimScreen; onOpenChapter?: (ch: number) => void }) {
  const { messages } = useChatSession()
  const byId = useMemo(() => new Map(messages.map((m) => [m.id, m])), [messages])
  const scrollRef = useRef<HTMLDivElement>(null)
  const [typedSent, setTypedSent] = useState<string | null>(null)
  const typed = screen.typedLive && typedSent !== screen.typedLive ? screen.typedLive : null

  // A typed reply sits in the composer for a moment, then is sent, as a person would.
  useEffect(() => {
    if (!screen.typedLive) return
    const text = screen.typedLive
    const id = window.setTimeout(() => setTypedSent(text), 900)
    return () => window.clearTimeout(id)
  }, [screen.typedLive])

  useLayoutEffect(() => {
    const el = scrollRef.current
    if (!el) return
    if (screen.focus != null) {
      el.querySelector<HTMLElement>(`[data-message-id="${screen.focus}"]`)?.scrollIntoView?.({ block: 'center' })
    } else if (screen.follow) el.scrollTop = el.scrollHeight
  }, [screen, typed, typedSent])

  const items = typedSent && screen.typedLive === typedSent
    ? [...screen.items, { type: 'message' as const, key: 'typed-sent', message: { id: 99_999, from: 'user' as const, text: typedSent, at: 0, status: 'read' as const } }]
    : screen.items

  return (
    // ChatPage's own shell (v15): the height under the staging bar, the same background.
    <div className="relative flex h-[calc(100dvh-var(--staging-bar,0px))] flex-col bg-background-default">
      <ChatHeader points="1,323" canPlay={false} onMenu={noop} onBack={noop} onSummary={noop} onPublish={noop} publishLabel={null} />
      {screen.banner && (
        <div data-sim-banner="" className="sim-drop absolute inset-x-8 top-8 z-20 flex items-start gap-10 rounded-16 border border-border-subtle bg-surface-default/95 px-12 py-10 shadow-lg backdrop-blur">
          <img src={aureliaMark} alt="" className="mt-2 size-24 rounded-8" />
          <span className="min-w-0 flex-1">
            <span className="flex items-center justify-between text-[12px] text-text-secondary">
              <b className="font-semibold text-text-primary">Aurelia</b>
              <span>{screen.banner.time}</span>
            </span>
            <span className="block text-[13px] leading-[18px] text-text-primary">{screen.banner.text}</span>
            {screen.banner.clash && <span className="mt-2 block text-[12px] font-semibold text-[#B86E00]">Lands during {screen.banner.clash}</span>}
          </span>
        </div>
      )}
      {screen.sheet && <SimSheet key={`${screen.sheet.sheet.ch}-${screen.sheet.added.length}`} s={screen.sheet} />}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-20">
        <div className="mx-auto flex min-h-full max-w-[402px] flex-col gap-4 pb-16">
          {items.map((x, i) => (
            <Item key={x.key} x={x} prev={items[i - 1]} message={x.type === 'message' ? byId.get(x.message.id) ?? x.message : undefined} onOpenChapter={onOpenChapter} />
          ))}
          {screen.typing && <ThinkingV13 />}
        </div>
      </div>
      {/* J453: ChatPage's footer as design v15 draws it (safe-area padding; v15 is not on the v9 branch, so the long caveat). */}
      <div className="flex flex-col gap-8 pb-[max(20px,env(safe-area-inset-bottom))] pt-8">
        <p className="px-20 text-center text-[12px] font-light leading-[19px] text-[#9D9D9D]">Aurelia AI can make mistakes. Check important info.</p>
        <div className="px-20">
          <div className="mx-auto max-w-[402px]">
            <ChatComposer key={typed ?? 'idle'} initialValue={typed ?? undefined} onSend={noop} onVoice={noop} onAdd={noop} disabled={screen.typing} />
          </div>
        </div>
      </div>
    </div>
  )
}

function Item({ x, prev, message, onOpenChapter }: { x: SimItem; prev?: SimItem; message?: Message; onOpenChapter?: (ch: number) => void }) {
  switch (x.type) {
    case 'day':
      // The app's own "Today" pill, naming the day instead.
      return <p className="text-style-caption mx-auto my-8 rounded-full bg-background-elevated px-12 py-4 text-text-secondary">{x.label}</p>
    case 'gap':
      return <p className="text-style-caption mx-auto my-4 rounded-full border border-dashed border-border-subtle px-12 py-4 text-text-secondary">{x.label}</p>
    case 'chapter':
      return (
        <button type="button" data-sim-open={x.ch} onClick={() => onOpenChapter?.(x.ch)} className="sticky top-0 z-[1] -mx-20 mt-12 flex items-center gap-8 bg-background-default/95 px-20 py-6 text-[13px] text-text-secondary backdrop-blur">
          <span className="h-px flex-1 bg-border-subtle" />
          <b className="font-semibold text-text-primary">{x.label}</b>
          <span className="h-px flex-1 bg-border-subtle" />
        </button>
      )
    case 'time': {
      const mine = x.label.startsWith('You')
      return <p className={`mt-10 text-[12px] leading-[16px] text-text-secondary ${mine ? 'text-right' : ''}`}>{x.label}</p>
    }
    case 'message': {
      const m = message ?? x.message
      const startsRun = !prev || prev.type !== 'message' || prev.message.from !== m.from
      const item = (
        <ChatMessageItem
          message={m}
          startsRun={startsRun}
          showRecommendations={false}
          deckOpen={false}
          canApply={false}
          applied={[]}
          recommendations={[]}
          onToggleRecommendation={noop}
          onOpenDeck={noop}
          onSendPrompt={noop}
        />
      )
      // J429: how to answer a check-in is a caption over its chips, not a sentence in the coach's mouth.
      return x.hint ? <>{item}<p data-sim-hint="" className="-mt-2 text-[12px] leading-[16px] text-text-secondary">{x.hint}</p></> : item
    }
    case 'build':
      return (
        <div className="u-message mt-12">
          {x.state === 'building' ? <SessionProgressCardV2 title={x.title} /> : x.plain ? <ChapterReady title={x.title} status={x.status} /> : <SessionReasoningCard title={x.title} status={x.status} />}
        </div>
      )
    case 'apply':
      // U311: the app's own proposal card (ChapterCard): Review changes / Apply changes; a record once answered.
      return (
        <div className="u-message mt-8" data-sim-apply>
          <ChapterCard
            title={x.title}
            count={x.offer.length}
            recommendations={x.offer.map((o) => ({ id: o.id, title: o.label, description: o.dim, orb: ORB[o.dim] ?? orb432hz, preview: '' }))}
            onReview={x.open ? noop : undefined}
            onApply={x.open ? noop : undefined}
          />
        </div>
      )
    case 'card':
      if (x.card.kind === 'plan' || x.card.kind === 'weekly' || x.card.kind === 'ranking' || (x.card.kind === 'insight' && x.card.title)) return <RichCard card={x.card} />
      // Series B: a card the brain filled from data sources, in the v15 coach-card style (CoachOrb, warm gradient).
      if (x.card.brain?.length || x.card.sources?.length) {
        const ins = x.card.kind === 'insight'
        return (
          <CoachSurface data-sim-datacard={x.card.kind} className="u-message mt-8">
            <div className="flex items-start gap-12">
              <CoachOrb size={24} />
              <div className="min-w-0 flex-1">
                <CoachEyebrow>{ins ? 'Insight from your data' : 'Your check-ins and data'}</CoachEyebrow>
                {x.card.rows?.map((r) => (
                  <span key={r.id} className="flex justify-between border-t border-[#F1DDB4] py-4 text-[13px] text-text-primary">
                    <span className="truncate">{r.plain ?? r.name}</span><b className="tabular-nums">+{r.avg} · {r.n}×</b>
                  </span>
                ))}
                {x.card.lines.map((l) => <p key={l} className={`mt-6 ${ins ? 'text-[15px] leading-[22px] text-text-primary' : 'text-[13px] leading-[18px] text-[#6B5A49]'}`}>{l}</p>)}
                {x.card.brain?.some((b) => b.trigger) && <p className="mt-6 text-[12px] leading-[16px] text-[#6B5A49]">Linked to: {[...new Set(x.card.brain.flatMap((b) => (b.trigger ? [b.trigger] : [])))].join(', ')}</p>}
                <p className="mt-8 text-[11px] leading-[14px] text-[#A0611A]">Summaries only · from {[...new Set([...(x.card.brain?.flatMap((b) => b.sources) ?? []), ...(x.card.sources ?? [])])].map((id) => sourceById(id)?.name ?? id).join(', ')}</p>
              </div>
            </div>
          </CoachSurface>
        )
      }
      return (
        <div className={`u-message mt-8 rounded-16 bg-surface-default px-16 py-12 ${CARD_SHADOW}`}>
          <p className="text-style-label mb-6 text-text-primary">{x.card.kind === 'data' ? 'Your check-ins' : 'What helped'}</p>
          {x.card.rows?.map((r) => (
            <span key={r.id} className="flex justify-between border-t border-border-subtle py-4 text-[13px] text-text-primary">
              <span className="truncate">{r.plain ?? r.name}</span><b className="tabular-nums">+{r.avg} · {r.n}×</b>
            </span>
          ))}
          {x.card.lines.map((l) => <span key={l} className="block text-[13px] leading-[18px] text-text-secondary">{l}</span>)}
        </div>
      )
    case 'answer':
      // J435: what the person tapped in a widget (the check-in scale, the change sheet), on their side, as pills.
      return (
        <div data-sim-answer={x.kind} aria-label={x.text} className="mt-4 flex flex-wrap justify-end gap-6">
          {x.pills.map((p, k) => (
            <span key={k} className="inline-flex items-center gap-6 rounded-full border border-border-subtle bg-surface-default px-12 py-6 text-[14px] leading-[20px] text-text-primary">
              {p.label && <span className="text-[12px] leading-[16px] text-text-secondary">{p.label}</span>}
              <span>{p.value}</span>
            </span>
          ))}
        </div>
      )
    case 'notice': {
      const Icon = x.icon === 'play' ? Play : x.icon === 'pause' ? Pause : x.icon === 'bell' ? Bell : CircleCheck
      return (
        <p className={`text-style-caption mx-auto my-6 flex max-w-[330px] items-center gap-6 rounded-full px-12 py-4 text-center ${x.tone === 'clash' ? 'bg-[#FFF1DB] text-[#8A4B0F]' : 'bg-background-elevated text-text-secondary'}`}>
          <Icon size={12} aria-hidden="true" className="shrink-0" /> <span>{x.text}</span>
        </p>
      )
    }
  }
}

/**
 * U311 (Iteration 3rd): AI replies as varied as the app's chat. Each card uses the app's own parts and styles where they
 * exist: the plan card is FlipPlanCardV10's layout, the weekly card is ProactiveMessage's "Here's your week" with its own
 * MetricChip (sparkline) and "Example readings" pill, the insight card is Progress → Insights' card. The ranking bars have
 * no app equivalent yet, so they are drawn in the same tokens. Every number comes from the run; nothing is invented here.
 */
function RichCard({ card }: { card: Card }) {
  if (card.kind === 'plan' && card.plan) {
    const p = card.plan
    return (
      <section aria-label={card.title} data-sim-rich="plan" className="u-message mt-8 flex flex-col gap-10 rounded-[20px] border border-[#EFA63C]/50 bg-[#FFF8EC] p-14 text-left">
        <p className="text-[12px] font-medium uppercase leading-[16px] tracking-[0.08em] text-[#8A5A1E]">{card.title}</p>
        <p className="text-[17px] leading-[23px] text-text-primary">From {p.from.toLowerCase()} to {p.to.toLowerCase()}</p>
        <p className="text-[14px] leading-[20px] text-text-secondary">{p.blocks[0]?.stage ? `${p.chapters} short chapters, one a day, in ${p.blocks.length === 1 ? 'this part' : `${p.blocks.length} parts`}:` : p.stage ? `This stage, of ${p.chapters} chapters in all:` : `${p.chapters} short chapters, one a day. First:`}</p>
        <ol className="flex flex-col gap-4">
          {p.blocks.map((b) => (
            <li key={b.from} className="flex gap-8 text-[14px] leading-[20px] text-text-primary">
              <span className="w-64 shrink-0 tabular-nums text-text-secondary">Ch. {b.from === b.to ? b.from : `${b.from}–${b.to}`}</span>
              <span className="min-w-0 truncate">{b.lead}</span>
            </li>
          ))}
        </ol>
        {p.more > 0 && <p className="text-[12px] leading-[16px] text-text-secondary">+ {p.more} more</p>}
      </section>
    )
  }
  if (card.kind === 'weekly' && card.metrics) {
    return (
      <section aria-label={card.title} data-sim-rich="weekly" className="u-message mt-8 flex flex-col gap-12 rounded-24 rounded-tl-8 border border-border-subtle bg-surface-default p-16">
        <div className="flex items-center gap-8">
          <p className="text-[16px] leading-[22px] text-text-primary">{card.title}</p>
          <span className="ml-auto rounded-full bg-background-elevated px-8 py-2 text-[12px] leading-[16px] text-text-secondary">{card.label ?? 'Example readings'}</span>
        </div>
        <ul className="grid gap-8">
          {card.metrics.map((m) => (
            <MetricChip key={m.signal} insight={{ kind: m.signal.startsWith('sleep') ? 'sleep' : 'late', source: m.source, label: m.label, value: m.value, change: m.change, spark: fillGaps(m.spark), weight: 1 } satisfies Insight} />
          ))}
        </ul>
        <p className="text-[11px] leading-[14px] text-text-secondary">Summaries only · from {[...new Set(card.metrics.map((m) => sourceById(m.source)?.name ?? m.source))].join(', ')}</p>
      </section>
    )
  }
  if (card.kind === 'ranking' && card.rows) {
    const max = Math.max(...card.rows.map((r) => Math.abs(r.avg)), 1)
    return (
      <section aria-label={card.title} data-sim-rich="ranking" className={`u-message mt-8 rounded-[20px] bg-surface-default p-16 ${CARD_SHADOW}`}>
        <p className="text-[16px] leading-[22px] text-text-primary">{card.title}</p>
        <p className="text-[12px] leading-[16px] text-text-secondary">From your own check-ins: change during each practice</p>
        <ul className="mt-10 flex flex-col gap-8">
          {card.rows.slice(0, 4).map((r) => (
            <li key={r.id} className="flex flex-col gap-4">
              <span className="flex justify-between text-[14px] leading-[18px] text-text-primary"><span className="truncate">{r.plain ?? r.name}</span><span className="tabular-nums text-text-secondary">{r.avg > 0 ? '+' : ''}{r.avg} · {r.n}×</span></span>
              <span className="h-8 w-full overflow-hidden rounded-full bg-background-elevated"><span className="block h-full rounded-full" style={{ width: `${Math.max(4, (Math.max(0, r.avg) / max) * 100)}%`, background: r.avg > 0 ? '#FF881B' : '#D9D2C8' }} /></span>
            </li>
          ))}
        </ul>
      </section>
    )
  }
  return (
    <article data-sim-rich="insight" className={`u-message mt-8 flex gap-12 rounded-[20px] bg-surface-default p-16 ${CARD_SHADOW}`}>
      <ChartMediumIcon size={20} className="shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-8">
        <h2 className="text-[14px] leading-[19px] text-text-primary">{card.title}</h2>
        {card.lines.map((l) => <p key={l} className="text-[12px] font-light! leading-[19px] text-[#525252]">{l}</p>)}
        {card.brain?.length ? <span className="text-[10px] leading-[15px] text-[#9a9a9a]">From {[...new Set(card.brain.flatMap((b) => b.sources))].map((id) => sourceById(id)?.name ?? id).join(', ')} · summaries only</span> : null}
      </div>
    </article>
  )
}

/** A simulated sheet row as the app's own AddOption (J408). No improveScore: the brain has no measured effect to show. */
const ORB: Record<string, string> = { Music: orb432hz, Voice: orbIncreaseYellow, Image: orbLessMovement, Script: orbIncreaseYellow }
function asOption(x: SheetItem, experiment: boolean): AddOption {
  return {
    id: x.id,
    title: experiment ? x.name : x.label ?? x.name,
    description: experiment ? `${x.dim} · ${x.id}` : `${x.dim}: ${x.id} ${x.name}${x.replaces ? `, instead of ${x.replaces.name}` : ''}`,
    orb: ORB[x.dim] ?? orb432hz,
    kind: x.dim === 'Image' ? 'visual' : x.dim === 'Script' ? 'movement' : 'sound',
    ...(experiment ? { channel: x.dim === 'Image' ? ('Visuals' as const) : ('Audio' as const) } : {}),
    why: experiment ? `nothing measured yet. It ${x.from ?? 'serves this goal'}.` : `this chapter. It is a ${x.basis ?? 'brain tweak'}${x.replaces ? ` and would replace ${x.replaces.id} ${x.replaces.name}` : ''}.`,
  }
}

/** The chat's own "+" sheet (AddSheet) with a simulated chapter's rows and picks; read-only, can be closed. */
function SimSheet({ s }: { s: NonNullable<SimScreen['sheet']> }) {
  const [open, setOpen] = useState(true)
  const options = useMemo(() => ({ diagnosis: s.sheet.diagnosis.map((x) => asOption(x, false)), experiments: s.sheet.experiments.map((x) => asOption(x, true)) }), [s.sheet])
  if (!open) return null
  return <AddSheet added={s.added} onToggle={noop} onApply={noop} onClose={() => setOpen(false)} options={options} basis={s.sheet.context} nextLabel={`Chapter ${s.sheet.ch}`} />
}

/**
 * J429: the chapter as the person sees it once it is made: its plain label ("Tonight · 3 min wind-down") and a play
 * button, in SessionReasoningCard's own card style, without that card's "Here it is: Reasoning" header (the coach's
 * own message says the chapter is ready, so the header read as a second, empty sentence).
 */
function ChapterReady({ title, status }: { title: string; status: string }) {
  return (
    <div data-sim-chapter="" className="flex items-center gap-12 rounded-16 bg-surface-default p-12 shadow-[0_5px_24px_4px_rgba(0,0,0,0.05)]">
      <div className="relative shrink-0">
        <img src={sessionThumb} alt="" className="size-54 rounded-full object-cover" />
        <span className="absolute inset-0 flex items-center justify-center text-text-inverse"><Play size={20} fill="currentColor" /></span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-style-body-small truncate text-text-primary">{title}</p>
        <p className="text-style-caption truncate text-text-secondary">{status}</p>
      </div>
    </div>
  )
}
