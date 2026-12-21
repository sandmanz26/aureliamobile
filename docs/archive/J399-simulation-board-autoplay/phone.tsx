/* -------------------------------------------------------------- the phone */

/* The phone copies the app's own chat (ChatMessageItem, ChatHeader): Aurelia's text flush left in
   body-small, the person's reply as the gold-gradient bubble with the pointed bottom-right corner.
   A tiny label above each Aurelia message names the action, so the type is readable at a glance. */

const USER_BUBBLE = { background: 'linear-gradient(135deg, #FFE270, #FF993B)' }
const SIM_CSS = `@keyframes sim-drop{from{transform:translateY(-120%);opacity:0}}@keyframes sim-in{from{opacity:0;transform:translateY(6px)}}
.sim-in{animation:sim-in 260ms cubic-bezier(.22,1,.36,1)}.sim-drop{animation:sim-drop 380ms cubic-bezier(.22,1,.36,1)}
@media (prefers-reduced-motion: reduce){.sim-in,.sim-drop{animation:none}}`

const ACTION: Record<string, { label: string; icon: LucideIcon }> = {
  typed: { label: 'Asks · typed', icon: PenLine },
  chips: { label: 'Asks', icon: MessageCircleQuestionMark },
  confirm: { label: 'Confirms', icon: CircleCheck },
  rating: { label: 'Check-in', icon: Gauge },
  say: { label: 'Says', icon: MessageCircle },
  next: { label: 'Up next', icon: SkipForward },
  change: { label: 'Offers a tweak', icon: SlidersHorizontal },
  data: { label: 'Insight', icon: ChartColumn },
  insight: { label: 'Insight', icon: Lightbulb },
  flip: { label: 'StateFlip', icon: Sparkles },
}

function ActionTag({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <span className="mb-2 inline-flex items-center gap-4 text-[12px] font-semibold leading-[16px] tracking-[0.02em] text-[#B86E00]">
      <Icon size={12} aria-hidden="true" /> {label}
    </span>
  )
}

/** What the person did with an Aurelia message, once their reply is on screen. */
type ReplyState = { shown: boolean; text: string | null }

function Bubble({ s, name, reply, active, live, speed }: { s: Step; name: string; reply: ReplyState; active: boolean; live: boolean; speed: number }) {
  switch (s.k) {
    case 'ai':
      return <AiMessage e={s.e} n={s.n} active={active} reply={reply} />
    case 'user':
      return s.kind === 'typed' && live ? <TypedReply text={s.text} speed={speed} /> : <UserBubble text={s.text} typed={s.kind === 'typed'} />
    case 'silent':
      return (
        <p className="sim-in flex items-center justify-center gap-6 py-2 text-[13px] text-text-secondary">
          <MessageCircleOff size={13} aria-hidden="true" /> {name} didn’t answer
        </p>
      )
    case 'reminder':
      return <Notification text={s.text} />
    case 'player':
      return <PlayerCard s={s} live={live} speed={speed} />
    case 'steer':
      return s.change === 'referral' ? (
        <div className="sim-in rounded-16 border border-[#F3D9B1] bg-[#FFF7EA] px-14 py-12 text-text-primary">
          <ActionTag icon={LifeBuoy} label="Safety" />
          <p className="text-[14px] leading-[20px]">{s.text}</p>
          <span className="mt-10 inline-flex h-36 items-center gap-6 rounded-full bg-text-primary px-16 text-[13px] font-semibold text-surface-default">
            <LifeBuoy size={14} aria-hidden="true" /> Get help
          </span>
        </div>
      ) : (
        <div className="sim-in">
          <ActionTag icon={Route} label="Adjusts the plan" />
          <p className="rounded-12 bg-background-elevated px-12 py-8 text-[13px] leading-[18px] text-text-primary">{s.text}</p>
        </div>
      )
    case 'end':
      return <EndCard outcome={s.outcome} text={s.text} />
  }
}

function UserBubble({ text, typed }: { text: string; typed?: boolean }) {
  return (
    <div className="sim-in flex flex-col items-end">
      <p className="text-style-body-small max-w-[85%] rounded-tl-16 rounded-tr-16 rounded-bl-16 px-16 py-10 text-text-strong" style={USER_BUBBLE}>{text}</p>
      {typed && <span className="mt-2 inline-flex items-center gap-4 text-[12px] text-text-secondary"><Keyboard size={12} aria-hidden="true" /> typed</span>}
    </div>
  )
}

/** A typed reply: the words appear in the composer, then it is sent as a bubble. */
function TypedReply({ text, speed }: { text: string; speed: number }) {
  const [sent, setSent] = useState(false)
  useEffect(() => {
    const id = window.setTimeout(() => setSent(true), 900 / speed)
    return () => window.clearTimeout(id)
  }, [speed])
  if (sent) return <UserBubble text={text} typed />
  return (
    <div className="sim-in flex items-center gap-8 rounded-full border border-border-subtle bg-surface-default py-6 pl-14 pr-6">
      <span className="min-w-0 flex-1 truncate text-[14px] text-text-primary">{text}<span className="ml-1 inline-block h-14 w-1 animate-pulse bg-text-primary align-middle" /></span>
      <span className="flex size-30 items-center justify-center rounded-full bg-text-primary text-surface-default"><SendHorizontal size={14} aria-hidden="true" /></span>
    </div>
  )
}

function Notification({ text, floating }: { text: string; floating?: boolean }) {
  const day = /\(day (\d+)\)/.exec(text)?.[1]
  const body = text.replace(/\s*\(day \d+\)/, '')
  return (
    <div className={`${floating ? 'sim-drop shadow-lg' : 'sim-in'} flex items-start gap-10 rounded-16 border border-border-subtle bg-surface-default/95 px-12 py-10 backdrop-blur`}>
      <img src={aureliaMark} alt="" className="mt-2 size-24 rounded-8" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between text-[12px] text-text-secondary">
          <b className="font-semibold text-text-primary">Aurelia · Reminder</b>
          {day && <span>Day {day}</span>}
        </span>
        <span className="block text-[13px] leading-[18px] text-text-primary">{body}</span>
      </span>
    </div>
  )
}

function PlayerCard({ s, live, speed }: { s: Extract<Step, { k: 'player' }>; live: boolean; speed: number }) {
  const [fill, setFill] = useState(!live)
  useEffect(() => {
    if (!live) return
    const id = window.requestAnimationFrame(() => setFill(true))
    return () => window.cancelAnimationFrame(id)
  }, [live])
  const note = s.ok
    ? `Played on day ${s.day}${s.tries > 1 ? ` · after ${s.tries - 1} reminder${s.tries > 2 ? 's' : ''}` : ''}`
    : `Not played · ${s.tries} day${s.tries > 1 ? 's' : ''} waiting`
  return (
    <div className="sim-in">
      <ActionTag icon={Play} label="Plays chapter" />
      <div className={`rounded-16 p-12 ${s.ok ? 'bg-text-primary text-surface-default' : 'border border-dashed border-border-subtle text-text-secondary'}`}>
        <div className="flex items-center gap-10">
          <span className={`flex size-36 shrink-0 items-center justify-center rounded-full ${s.ok ? 'bg-[#FFE270] text-text-strong' : 'bg-background-elevated'}`}>
            {s.ok ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14px] font-semibold">{s.lead}</span>
            <span className="block text-[13px] opacity-80">{s.minutes} min · {note}</span>
          </span>
        </div>
        {s.ok && (
          <span className="mt-10 block h-4 overflow-hidden rounded-full bg-white/20">
            <span
              className="block h-full rounded-full bg-[#FFE270] transition-[width] ease-linear"
              style={{ width: fill ? '100%' : '0%', transitionDuration: live ? `${1100 / speed}ms` : '0ms' }}
            />
          </span>
        )}
      </div>
    </div>
  )
}

function EndCard({ outcome, text }: { outcome: Outcome; text: string }) {
  const Icon = OUTCOME_ICON[outcome]
  const tone = outcome === 'flip' ? 'bg-[#FFF6D6] border-[#F5DC8A]' : outcome === 'care' ? 'bg-[#FFF7EA] border-[#F3D9B1]' : 'bg-background-elevated border-border-subtle'
  return (
    <div className={`sim-in rounded-16 border px-14 py-14 text-center ${tone}`}>
      <Icon size={22} className="mx-auto text-text-primary" aria-hidden="true" />
      <p className="mt-6 text-[15px] font-semibold text-text-primary">{outcome === 'flip' ? 'Journey complete' : outcome === 'care' ? 'Plan paused for safety' : 'Journey ended'}</p>
      <p className="mt-2 text-[13px] leading-[18px] text-text-secondary">{text}</p>
    </div>
  )
}

function AiMessage({ e, n, active, reply }: { e: LogEntry; n: number; active: boolean; reply: ReplyState }) {
  const tag = ACTION[e.ui] ?? ACTION.say
  const chosen = reply.shown ? reply.text : null
  return (
    <div className={`sim-in -mx-6 rounded-12 px-6 py-4 pr-24 transition-colors ${active ? 'bg-[#FFF8E6]' : ''}`} data-step={n}>
      <ActionTag icon={tag.icon} label={tag.label} />
      <p className="text-style-body-small text-text-primary">
        <span className="mr-4 inline-flex size-16 items-center justify-center rounded-full bg-background-elevated align-[1px] text-[10px] font-bold text-text-secondary" title="Matches Behind the scenes">{n}</span>
        {e.text}
      </p>
      {e.ui === 'confirm' && (
        <div className="mt-8 flex gap-8">
          {(e.opts ?? ['Ready', 'Not now']).map((o, i) => {
            const on = chosen === o
            return (
              <span key={o} aria-pressed={on} className={`inline-flex h-36 flex-1 items-center justify-center rounded-full text-[14px] font-semibold transition-all ${on ? 'scale-[0.97] bg-text-primary text-surface-default shadow-inner' : i === 0 ? 'border border-text-primary text-text-primary' : 'border border-border-subtle text-text-secondary'}`}>
                {o}
              </span>
            )
          })}
        </div>
      )}
      {e.ui !== 'confirm' && (e.opts || e.offer) && (
        <div className="mt-8 flex flex-wrap gap-6">
          {(e.opts ?? [...(e.offer ?? []).map((o) => o.label), 'Keep as is']).map((o) => <Chipish key={o} label={o} on={chosen === o} />)}
        </div>
      )}
      {e.ui === 'chips' && !e.opts && chosen && <div className="mt-8"><Chipish label={chosen} on /></div>}
      {e.ui === 'typed' && !reply.shown && (
        <div className="mt-8 flex items-center gap-8 rounded-full border border-border-subtle px-14 py-8 text-[13px] text-text-secondary">
          <PenLine size={13} aria-hidden="true" /> Type your answer…
        </div>
      )}
      {e.ui === 'rating' && e.checkin && <RatingScale before={e.checkin.before} after={reply.shown && reply.text ? e.checkin.after : null} />}
      {e.card && (
        <div className="mt-8 rounded-16 border border-border-subtle bg-surface-default px-14 py-12 shadow-[0_5px_24px_4px_rgba(0,0,0,0.05)]">
          <span className="mb-6 flex items-center gap-6 text-[14px] font-semibold text-text-primary">
            {e.card.kind === 'data' ? <ChartColumn size={15} aria-hidden="true" /> : <Lightbulb size={15} aria-hidden="true" />}
            {e.card.kind === 'data' ? 'Your check-ins' : 'What helped'}
          </span>
          {e.card.rows?.map((r) => (
            <span key={r.id} className="flex justify-between border-t border-border-subtle py-4 text-[13px] text-text-primary">
              <span className="truncate">{r.name}</span><b className="tabular-nums">+{r.avg} · {r.n}×</b>
            </span>
          ))}
          {e.card.lines.map((l) => <span key={l} className="block text-[13px] leading-[18px] text-text-secondary">{l}</span>)}
        </div>
      )}
      {e.ui === 'flip' && (
        <p className="mt-8 inline-flex items-center gap-4 rounded-full bg-[#FFE270] px-12 py-6 text-[13px] font-semibold text-text-strong"><CircleCheck size={13} aria-hidden="true" /> StateFlip reached</p>
      )}
    </div>
  )
}

function RatingScale({ before, after }: { before: number; after: number | null }) {
  return (
    <div className="mt-8">
      <div className="grid grid-cols-11 gap-2" aria-label={after == null ? 'Mood scale 0–10, not answered' : `Mood ${before} before, ${after} after`}>
        {Array.from({ length: 11 }, (_, v) => (
          <span
            key={v}
            className={`flex h-26 items-center justify-center rounded-4 text-[12px] tabular-nums transition-colors ${after === v ? 'bg-text-primary font-bold text-surface-default' : after != null && before === v ? 'border border-text-primary text-text-primary' : 'bg-background-elevated text-text-secondary'}`}
          >
            {v}
          </span>
        ))}
      </div>
      {after != null && <p className="mt-4 text-[12px] text-text-secondary">Before <b className="text-text-primary">{before}</b> → after <b className="text-text-primary">{after}</b></p>}
    </div>
  )
}

function Chipish({ label, on }: { label: string; on: boolean }) {
  return (
    <span className={`rounded-full border px-12 py-6 text-[13px] transition-colors ${on ? 'border-text-primary bg-text-primary font-semibold text-surface-default' : 'border-border-subtle bg-surface-default text-text-secondary'}`}>
      {label}
    </span>
  )
}

function Typing() {
  return (
    <span className="inline-flex w-fit gap-4 rounded-full bg-background-elevated px-12 py-10" aria-label="Aurelia is typing">
      {[0, 1, 2].map((i) => <span key={i} className="size-5 animate-pulse rounded-full bg-text-secondary" style={{ animationDelay: `${i * 150}ms` }} />)}
    </span>
  )
}

/** Steps for one chapter as the phone shows them: the thread, plus a closing card on a StateFlip. */
function stepsOf(p: Persona, c: Chapter): Step[] {
  const s = thread(p, c)
  if (c.n === p.end.ch && p.end.outcome === 'flip') s.push({ k: 'end', outcome: 'flip', text: `${p.name} played all ${FLIP_CHAPTER} chapters and reached the StateFlip.` })
  return s
}

function replyFor(steps: Step[], i: number, shown: number): ReplyState {
  const nx = steps[i + 1]
  if (!nx || (nx.k !== 'user' && nx.k !== 'silent')) return { shown: false, text: null }
  return { shown: shown > i + 1, text: nx.k === 'user' ? nx.text : null }
}

function PhoneHeader({ c }: { c: Chapter }) {
  return (
    <div className="flex items-center gap-10 border-b border-border-subtle bg-surface-default px-14 py-10">
      <img src={aureliaMark} alt="" className="size-32 rounded-full" />
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold leading-[18px] text-text-primary">Aurelia</span>
        <span className="block truncate text-[13px] leading-[16px] text-text-secondary">Chapter {c.n} · {c.steered.lead ?? c.brain.lead}</span>
      </span>
      <span className="shrink-0 rounded-full bg-background-elevated px-8 py-2 text-[12px] text-text-secondary">Day {c.brain.day}</span>
    </div>
  )
}

function Phone({ header, children, overlay, tall, scrollRef }: { header: ReactNode; children: ReactNode; overlay?: ReactNode; tall?: boolean; scrollRef?: React.Ref<HTMLDivElement> }) {
  return (
    <div className="mx-auto w-full max-w-[380px] rounded-[36px] border-[7px] border-adm-ink bg-adm-ink shadow-xl">
      <div className="relative overflow-hidden rounded-[29px] bg-surface-default" style={{ fontFamily: 'Mulish, sans-serif' }}>
        <div className="flex h-24 items-center justify-center bg-surface-default"><span className="h-5 w-64 rounded-full bg-adm-ink/80" /></div>
        {header}
        <div ref={scrollRef} aria-live="polite" className={`flex flex-col gap-10 overflow-y-auto px-16 pb-16 pt-12 ${tall ? 'h-[min(78vh,760px)]' : 'h-[min(64vh,540px)]'}`}>
          {children}
        </div>
        {overlay}
      </div>
    </div>
  )
}

/* ------------------------------------------------------- the replay player */

function Controls({ s, act, c, max, total, persona }: { s: AutoState; act: (a: AutoAction) => void; c: Chapter; max: number; total: number; persona: string }) {
  return (
    <div className="sticky top-[var(--staging-bar,0px)] z-10 -mx-14 flex flex-wrap items-center gap-6 border-y border-adm-line bg-adm-surface/95 px-14 py-6 backdrop-blur lg:static lg:mx-0 lg:rounded-8 lg:border lg:px-8">
      {s.playing ? <IconBtn label="Pause" icon={Pause} onClick={() => act({ t: 'pause' })} /> : <IconBtn label="Play" icon={Play} onClick={() => act({ t: 'play' })} />}
      <IconBtn label="Replay this chapter" icon={RotateCcw} onClick={() => act({ t: 'replay' })} />
      <IconBtn label="Previous chapter" icon={ChevronLeft} onClick={() => act({ t: 'go', idx: s.idx - 1 })} disabled={s.idx <= 0} />
      <span className="min-w-56 text-center text-12 tabular-nums text-adm-ink">Ch {c.n} of {max}</span>
      <IconBtn label="Next chapter" icon={ChevronRight} onClick={() => act({ t: 'go', idx: s.idx + 1 })} disabled={s.idx >= max - 1} />
      <div role="radiogroup" aria-label="Speed" className="inline-flex rounded-8 border border-adm-line p-2">
        {SPEEDS.map((v) => (
          <button key={v} type="button" role="radio" aria-checked={s.speed === v} onClick={() => act({ t: 'speed', s: v })} className={`h-22 rounded-4 px-6 text-12 font-medium tabular-nums ${s.speed === v ? 'bg-adm-ink text-adm-surface' : 'text-adm-ink-2 hover:bg-adm-hover'}`}>
            {v}×
          </button>
        ))}
      </div>
      <label className="inline-flex cursor-pointer items-center gap-6 text-12 font-medium text-adm-ink">
        <input type="checkbox" role="switch" checked={s.auto} onChange={(e) => act({ t: 'auto', on: e.target.checked })} className="peer sr-only" />
        <span className={`relative h-16 w-28 rounded-full transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-adm-s1 ${s.auto ? 'bg-adm-good' : 'bg-adm-axis'}`}>
          <span className={`absolute top-2 size-12 rounded-full bg-white transition-all ${s.auto ? 'left-14' : 'left-2'}`} />
        </span>
        Autoplay
      </label>
      <button type="button" onClick={() => act({ t: 'all' })} disabled={s.shown >= total && !s.playing} className="inline-flex h-28 items-center gap-4 rounded-8 border border-adm-line px-8 text-12 font-medium text-adm-ink hover:bg-adm-hover disabled:opacity-40">
        <Expand size={13} aria-hidden="true" /> Show all
      </button>
      <span className="ml-auto text-12 tabular-nums text-adm-muted" aria-live="polite">
        {s.done ? `End of ${persona}’s journey` : s.countdown ? `Next chapter in ${s.countdown}…` : `${Math.min(s.shown, total)}/${total}`}
      </span>
    </div>
  )
}

function ChapterSim({ p, c, s, act, steps, next, max }: { p: Persona; c: Chapter; s: AutoState; act: (a: AutoAction) => void; steps: Step[]; next?: Chapter; max: number }) {
  const visible = steps.slice(0, s.shown)
  const lastAi = [...visible].reverse().find((x) => x.k === 'ai')
  const activeN = lastAi && lastAi.k === 'ai' ? lastAi.n : 0
  const aiSteps = steps.filter((x): x is Extract<Step, { k: 'ai' }> => x.k === 'ai')
  const scroller = useRef<HTMLDivElement>(null)
  const latest = visible[visible.length - 1]
  const typing = s.playing && !s.countdown && steps[s.shown]?.k === 'ai'
  useEffect(() => {
    const el = scroller.current
    if (el && s.playing) el.scrollTop = el.scrollHeight
  }, [s.shown, s.playing, typing])
  const jumpTo = (n: number) => {
    const i = steps.findIndex((x) => x.k === 'ai' && x.n === n)
    if (i >= 0) act({ t: 'jump', shown: i + 1 })
  }
  const overlay = (
    <>
      {s.playing && latest?.k === 'reminder' && (
        <div className="absolute inset-x-8 top-28 z-10"><Notification text={latest.text} floating /></div>
      )}
      {s.countdown > 0 && next && (
        <div className="absolute inset-x-12 bottom-12 z-10 flex items-center gap-10 rounded-16 bg-adm-ink/92 px-14 py-10 text-white shadow-lg sim-in">
          <span className="flex size-32 shrink-0 items-center justify-center rounded-full border-2 border-[#FFE270] text-[15px] font-bold tabular-nums">{s.countdown}</span>
          <span className="min-w-0 flex-1 text-[13px] leading-[17px]">
            <span className="block text-white/70">Next · Chapter {next.n} of {max}</span>
            <b className="block truncate">{next.steered.lead ?? next.brain.lead}</b>
          </span>
          <button type="button" onClick={() => act({ t: 'go', idx: s.idx + 1 })} className="rounded-full bg-white/15 px-10 py-4 text-[12px] font-semibold hover:bg-white/25">Go now</button>
        </div>
      )}
    </>
  )
  return (
    <div className="grid gap-12 lg:grid-cols-[380px_minmax(0,1fr)]">
      <Phone header={<PhoneHeader c={c} />} overlay={overlay} scrollRef={scroller}>
        {visible.map((x, i) => (
          <Bubble
            key={`${c.n}-${i}`}
            s={x}
            name={p.name}
            reply={replyFor(steps, i, s.shown)}
            active={s.playing && x.k === 'ai' && x.n === activeN}
            live={s.playing && i === visible.length - 1}
            speed={s.speed}
          />
        ))}
        {typing && <Typing />}
      </Phone>
      <BehindScenes items={aiSteps} upTo={s.shown >= steps.length ? Infinity : activeN} active={activeN} chapter={c} onJump={jumpTo} />
    </div>
  )
}

/* ------------------------------------------------------ behind the scenes */

function BehindScenes({ items, upTo, active, chapter, onJump }: { items: { n: number; e: LogEntry }[]; upTo: number; active: number; chapter: Chapter; onJump: (n: number) => void }) {
  const akpName = useMemo(() => new Map(chapter.akps.map((a) => [a.id, a.name])), [chapter])
  const [open, setOpen] = useState(false)
  const list = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const ol = list.current
    const li = ol?.querySelector<HTMLElement>(`[data-bts="${active}"]`)
    if (!ol || !li || ol.scrollHeight <= ol.clientHeight) return
    const top = li.offsetTop - ol.offsetTop
    if (top < ol.scrollTop || top + li.offsetHeight > ol.scrollTop + ol.clientHeight) ol.scrollTo?.({ top: Math.max(0, top - 24), behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }, [active])
  const cur = items.find((x) => x.n === active)
  return (
    <section aria-label="Behind the scenes" className="min-w-0">
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-11 font-semibold uppercase tracking-[0.08em] text-adm-muted">Behind the scenes</h3>
        <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="inline-flex items-center gap-4 text-12 font-medium text-adm-info-ink lg:hidden">
          {open ? 'Show current only' : `All ${items.length + 1} steps`}
          <ChevronDown size={13} className={`transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      </div>
      <ol ref={list} className="relative divide-y divide-adm-line rounded-8 border border-adm-line bg-adm-surface lg:max-h-[620px] lg:overflow-y-auto">
        {items.map(({ n, e }) => (
          <BtsItem key={n} n={n} e={e} dim={n > upTo} active={n === active} akpName={akpName} chapter={chapter} onJump={onJump} hideMobile={!open && n !== (cur?.n ?? items[0]?.n)} />
        ))}
        <li className={`items-start gap-8 px-10 py-6 text-12 text-adm-ink-2 ${open ? 'flex' : 'hidden lg:flex'}`}>
          <Play size={13} className="mt-2 shrink-0" aria-hidden="true" />
          <span><b className="text-adm-ink">Player</b> · play chance {chapter.play.p}, {chapter.play.attempts.map((a) => `day ${a.day}: roll ${a.roll} ${a.ok ? '✓' : '✗'}`).join(', ')}</span>
        </li>
        {chapter.steer && (
          <li className={`items-start gap-8 px-10 py-6 text-12 text-adm-ink-2 ${open ? 'flex' : 'hidden lg:flex'}`}>
            <Gauge size={13} className="mt-2 shrink-0" aria-hidden="true" />
            <span><b className="text-adm-ink">Brain steer()</b> · {chapter.steer.change}{chapter.steer.why ? ` · ${chapter.steer.why}` : ''}</span>
          </li>
        )}
      </ol>
    </section>
  )
}

function BtsItem({ n, e, dim, active, akpName, chapter, onJump, hideMobile }: { n: number; e: LogEntry; dim: boolean; active: boolean; akpName: Map<string, string>; chapter: Chapter; onJump: (n: number) => void; hideMobile: boolean }) {
  const [open, setOpen] = useState(false)
  const Icon = AGENT_ICON[e.agent] ?? MessageCircle
  const bo = useContext(BoContext).get(e.id)
  return (
    <li data-bts={n} className={`px-10 py-6 transition-[opacity,background-color] ${hideMobile ? 'hidden lg:block' : ''} ${dim ? 'opacity-35' : ''} ${active ? 'bg-[#FFF8E6]' : ''}`}>
      <div className="flex items-start gap-8">
        <button type="button" onClick={() => onJump(n)} aria-label={`Replay to message ${n}`} title="Jump the replay to this message" className="mt-1 inline-flex size-20 shrink-0 items-center justify-center rounded-full bg-adm-hover text-[10px] font-bold text-adm-ink-2 hover:bg-adm-ink hover:text-adm-surface focus-visible:outline-2 focus-visible:outline-adm-s1">{n}</button>
        <button type="button" onClick={() => onJump(n)} className="min-w-0 flex-1 text-left text-12 leading-[1.45] focus-visible:outline-2 focus-visible:outline-adm-s1">
          <span className="inline-flex items-center gap-4 font-semibold text-adm-ink"><Icon size={13} aria-hidden="true" />{e.agent}</span>
          <code className="ml-6 rounded-4 bg-adm-hover px-4 text-[10px] text-adm-ink-2">BO {e.id}</code>
          {e.akps.length > 0 && <span className="ml-6 text-[10px] text-adm-muted">{e.akps.length} AKP</span>}
          <span className="block text-adm-ink-2">{bo?.rationale ?? ''}</span>
        </button>
        <button type="button" aria-expanded={open} aria-label={`Details for message ${n}`} onClick={() => setOpen((o) => !o)} className="mt-1 inline-flex size-20 shrink-0 items-center justify-center rounded-4 text-adm-muted hover:bg-adm-hover focus-visible:outline-2 focus-visible:outline-adm-s1">
          <ChevronDown size={13} className={`transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      </div>
      {open && (
        <dl className="ml-28 mt-4 grid grid-cols-[84px_minmax(0,1fr)] gap-x-8 gap-y-2 text-11 leading-[1.45] text-adm-ink-2">
          <dt className="text-adm-muted">Action</dt><dd className="text-adm-ink">{bo?.action ?? '—'}</dd>
          <dt className="text-adm-muted">UI element</dt><dd>{e.ui}{bo?.uiux ? ` · ${bo.uiux}` : ''}</dd>
          <dt className="text-adm-muted">AKPs used</dt>
          <dd>{e.akps.length ? e.akps.map((id) => `${id} ${akpName.get(id) ?? ''}`.trim()).join(' · ') : 'none'}</dd>
          {e.swap && (<><dt className="text-adm-muted">Swap</dt><dd>{e.swap.dim}: {e.swap.id} {e.swap.name}</dd></>)}
          <dt className="text-adm-muted">System</dt><dd><code className="text-[10px]">{e.sys}</code></dd>
          {e.reply && e.reply.kind !== 'n/a' && (<><dt className="text-adm-muted">Rule</dt><dd>{e.reply.rule}</dd><dt className="text-adm-muted">Roll</dt><dd className="tabular-nums">{e.reply.roll} vs {e.reply.thr}</dd></>)}
          <dt className="sr-only">Chapter</dt><dd className="sr-only">{chapter.n}</dd>
        </dl>
      )}
    </li>
  )
}

/* The business owner's action rows by id, for the Behind-the-scenes details. */
const BoContext = createContext<Map<string, SimData['coverage'][number]>>(new Map())

/* ---------------------------------------------------------- all chapters */

/** Every chapter's thread, fully expanded in one phone, like scrolling the real chat history. */
function AllChapters({ p, onOpen }: { p: Persona; onOpen: (n: number) => void }) {
  const states = useMemo(() => timeline(p), [p])
  return (
    <Phone
      tall
      header={
        <div className="flex items-center gap-10 border-b border-border-subtle bg-surface-default px-14 py-10">
          <img src={aureliaMark} alt="" className="size-32 rounded-full" />
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-semibold leading-[18px] text-text-primary">Aurelia</span>
            <span className="block truncate text-[13px] leading-[16px] text-text-secondary">{p.name} · all {p.chapters.length} chapters</span>
          </span>
        </div>
      }
    >
      {p.chapters.map((c) => {
        const steps = stepsOf(p, c)
        return (
          <section key={c.n} id={`sim-ch-${c.n}`} aria-label={`Chapter ${c.n}`} className="flex flex-col gap-10">
            <button type="button" onClick={() => onOpen(c.n)} title="Open this chapter in the per-chapter replay" className="sticky top-0 z-[1] -mx-16 flex items-center gap-8 bg-surface-default/95 px-16 py-6 text-[13px] text-text-secondary backdrop-blur hover:text-text-primary">
              <span className="h-px flex-1 bg-border-subtle" />
              <span className={`size-8 shrink-0 rounded-2 ${STEP_BG[states[c.n - 1]]}`} aria-label={STEP_LABEL[states[c.n - 1]]} />
              <b className="font-semibold text-text-primary">Chapter {c.n}</b> · Day {c.brain.day}
              <span className="h-px flex-1 bg-border-subtle" />
            </button>
            {steps.map((x, i) => <Bubble key={i} s={x} name={p.name} reply={replyFor(steps, i, steps.length)} active={false} live={false} speed={1} />)}
          </section>
        )
      })}
    </Phone>
  )
}
