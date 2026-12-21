  const ink = BG[card].ink
  // The share card waits for the person; a flipped card waits until it is turned back.
  const auto = card !== 'share' && !flipped
  const last = i >= cards.length - 1

  return createPortal(
    <div className="fixed inset-x-0 bottom-0 top-[var(--staging-bar,0px)] z-[1000] flex items-center justify-center bg-[#0D0701] lg:bg-[#0D0701]/90" role="dialog" aria-modal="true" aria-label="Your journey">
      <div
        key={`bg-${card}`}
        className={`v8-wrapped ${BG[card].cls} v8-grain v8-card-in relative flex h-full w-full flex-col overflow-hidden lg:h-[min(874px,94%)] lg:w-[402px] lg:rounded-32 ${paused ? 'v8-paused' : ''}`}
      >
        {/* Progress bar, back, title pill, sound */}
        <div className="relative z-10 flex flex-col gap-10 px-12 pt-[max(10px,env(safe-area-inset-top))]">
          <div className="flex gap-4" aria-hidden="true">
            {cards.map((c, k) => (
              <span key={c} className="h-3 flex-1 overflow-hidden rounded-full bg-white/25">
                {k < i && <span className="block h-full w-full bg-white" />}
                {k === i && (
                  <span
                    key={`${c}-${auto}`}
                    className={`block h-full w-full bg-white ${auto ? 'v8-bar-fill' : ''}`}
                    style={{ '--v8-dwell': `${DWELL_MS}ms` } as CSSProperties}
                    onAnimationEnd={() => go(1)}
                  />
                )}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-8">
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close your journey"
              className="u-press flex size-48 shrink-0 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur"
            >
              <ArrowLeft size={24} aria-hidden="true" />
            </button>
            <span className="flex h-40 min-w-0 flex-1 items-center gap-8 rounded-full bg-black/35 px-14 text-[14px] font-bold leading-[18px] text-white backdrop-blur">
              <AudioLines size={16} aria-hidden="true" className="shrink-0" />
              <span className="truncate">Your journey{d.example ? ' · Example' : ''}</span>
            </span>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-pressed={!muted}
              aria-label={muted ? 'Sound off' : 'Sound on'}
              className="u-press flex size-48 shrink-0 items-center justify-center rounded-full text-white"
            >
              {muted ? <VolumeX size={26} aria-hidden="true" /> : <Volume2 size={26} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* The card; taps and swipes on it move the story */}
        <div
          className="relative z-10 flex min-h-0 flex-1 touch-pan-y select-none flex-col px-24"
          onPointerDown={onDown}
          onPointerUp={onUp}
          onPointerCancel={() => {
            start.current = null
            setPaused(false)
          }}
        >
          <div key={card} className="flex min-h-0 flex-1 flex-col items-center justify-center text-center" style={{ color: ink }} aria-live="polite">
            <p className="sr-only">
              {LABEL[card]}, card {i + 1} of {cards.length}
            </p>
            <Card
              id={card}
              d={d}
              flipped={flipped}
              onFlip={() => setFlipped((f) => !f)}
              onPlay={() => {
                onClose()
                navigate('/chat')
              }}
              onReplay={() => {
                setFlipped(false)
                setI(0)
              }}
            />
          </div>
        </div>

        {/* Next ↓ and Share this story, as in the reference */}
        <div className="relative z-10 flex items-end gap-12 px-20 pb-[max(24px,env(safe-area-inset-bottom))]">
          <div className="flex w-56 shrink-0 flex-col items-center gap-6">
            {!last && (
              <>
                <span className="rounded-4 bg-black/40 px-6 py-2 text-[12px] leading-[16px] text-white" aria-hidden="true">
                  Next
                </span>
                <button type="button" onClick={() => go(1)} aria-label="Next card" className="u-press flex size-56 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur">
                  <ArrowDown size={24} aria-hidden="true" />
                </button>
              </>
            )}
          </div>
          <div className="flex flex-1 justify-center">
            <SharePill d={d} />
          </div>
          <div className="w-56 shrink-0" aria-hidden="true" />
        </div>
      </div>
    </div>,
    document.body,
  )
}

function Big({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`v8-big v8-cond ${className}`}>{children}</p>
}

function Card({
  id,
  d,
  flipped,
  onFlip,
  onPlay,
  onReplay,
}: {
  id: StoryCardId
  d: StoryData
  flipped: boolean
  onFlip: () => void
  onPlay: () => void
  onReplay: () => void
}) {
  if (id === 'chapters')
    return (
      <div className="flex flex-col items-center gap-12">
        <p className="text-[24px] font-extrabold leading-[30px]">Off to a start</p>
        <Big className="text-[180px] leading-[160px]">{d.chaptersDone}</Big>
        <p className="v8-cond text-[34px] leading-[38px]">chapters in</p>
        <p className="max-w-[300px] text-[17px] leading-[24px] opacity-85">Your sleep is already moving. Your pillow noticed.</p>
      </div>
    )
  if (id === 'score')
    return (
      <div className="flex w-full flex-col items-center gap-16">
        <p className="text-[24px] font-extrabold leading-[30px]">Sleep score</p>
        <Big className="flex items-baseline gap-10 text-[112px] leading-[104px]">
          <span className="opacity-45">{d.start}</span>
          <span className="text-[48px]" aria-label="to">→</span>
          <span>{d.now}</span>
        </Big>
        <p className="text-[17px] leading-[24px] opacity-85">Up {d.now - d.start} points. Quietly impressive.</p>
        <FaceLine d={d} />
      </div>
    )
  if (id === 'way')
    return (
      <div className="flex w-full flex-col items-center gap-12">
        <p className="text-[24px] font-extrabold leading-[30px]">You’re</p>
        <Big className="text-[168px] leading-[150px]">
          {d.percent}
          <span className="text-[80px]">%</span>
        </Big>
        <p className="v8-cond text-[30px] leading-[34px]">of the way to sleeping well</p>
        <span className="mt-8 block h-8 w-full max-w-[300px] overflow-hidden rounded-full bg-white/20" aria-hidden="true">
          <span className="block h-full rounded-full bg-current" style={{ width: `${Math.max(4, d.percent)}%` }} />
        </span>
        <p className="text-[16px] leading-[22px] opacity-85">Good sleep is {d.target}. Small steps add up.</p>
      </div>
    )
  if (id === 'driver' && d.driver) {
    const x = d.driver
    return (
      <div className="flex w-full flex-col items-center gap-16">
        <p className="v8-rank text-[44px] leading-[44px]">#1</p>
        <button
          type="button"
          onClick={onFlip}
          aria-pressed={flipped}
          aria-label={flipped ? `${x.name}: ${x.minutes} minutes, ${x.chapters} chapters, ${x.days} days, about ${x.share}% of your gain. Tap to flip back` : `What helped most: ${x.name}. Tap to flip`}
          className="relative block h-[408px] w-[300px] max-w-full text-left text-white"
        >
          <CardStackBack count={2} />
          <span className="absolute inset-0">
            <CollectibleCardV8
              band="Your journey · Top technique"
              bandNumber={x.share}
              title={x.name}
              stats={[
                { label: 'Minutes', value: String(x.minutes) },
                { label: 'Of your gain', value: `~${x.share}%` },
              ]}
              back={{
                why: d.example ? 'Example: led the most of your first chapters.' : 'It led the most of your chapters so far.',
                facts: [
                  { label: 'First played', value: 'Chapter 1' },
                  { label: 'Chapters', value: String(x.chapters) },
                  { label: 'Days', value: String(x.days) },
                ],
                power: Math.min(100, Math.max(5, x.share)),
                top: { label: 'Top technique', value: x.name },
              }}
              art={<BreathArt />}
              flipped={flipped}
            />
          </span>
        </button>
        <p className="text-[15px] leading-[20px] text-white/90">
          Tap to flip
          <br />
          Swipe for next
        </p>
      </div>
    )
  }
  if (id === 'next' && d.next)
    return (
      <div className="flex flex-col items-center gap-12">
        <p className="text-[24px] font-extrabold leading-[30px]">Tonight</p>
        <Big className="text-[88px] leading-[84px]">Chapter {d.next.chapter}</Big>
        <p className="text-[17px] leading-[24px] opacity-85">{d.next.minutes} minutes. Before bed, phone face down.</p>
        <button
          type="button"
          onClick={onPlay}
          aria-label={`Play Chapter ${d.next.chapter}`}
          className="u-press mt-16 flex h-56 items-center gap-10 rounded-full bg-[#FFF8EE] px-28 text-[17px] font-extrabold text-[#1E0F02] shadow-[0_16px_40px_rgba(0,0,0,0.35)]"
        >
          <Play size={18} fill="currentColor" aria-hidden="true" /> Play
        </button>
      </div>
    )
  return (
    <div className="flex flex-col items-center gap-12">
      <p className="text-[24px] font-extrabold leading-[30px]">That’s your story</p>
      <Big className="text-[96px] leading-[92px]">
        {d.start} → {d.now}
      </Big>
      <p className="v8-cond text-[28px] leading-[32px]">sleep score, {d.chaptersDone} chapters in</p>
      <button type="button" onClick={onReplay} className="u-press mt-12 flex h-44 items-center justify-center gap-8 rounded-full px-16 text-[15px] font-semibold opacity-85">
        <RotateCcw size={16} aria-hidden="true" /> Watch again
      </button>
    </div>
  )
}

/**
 * Mood faces along a tiny line: the five faces spread over the 0–100 score,
 * with pins for where you are and good sleep (the start is the big number above).
 */
function FaceLine({ d }: { d: StoryData }) {
  const pins = [
    { s: d.now, label: 'Now', strong: true },
    { s: d.target, label: 'Goal', strong: false },
  ]
  return (
    <div className="relative mt-8 h-[92px] w-full max-w-[320px]" role="img" aria-label={`On a line of five faces from 0 to 100: started at ${d.start}, now ${d.now}, good sleep at ${d.target}`}>
      <span className="absolute inset-x-0 top-[19px] h-2 rounded-full bg-white/20" aria-hidden="true" />
      <span className="absolute left-0 top-[19px] h-2 rounded-full bg-current" style={{ width: `${d.now}%` }} aria-hidden="true" />
      {MOOD_FACES.map((src, k) => (
        <img key={src} src={src} alt="" className={`absolute top-0 size-40 -translate-x-1/2 ${k === faceFor(d.now) ? '' : 'opacity-40'}`} style={{ left: `${10 + k * 20}%` }} />
      ))}
      {pins.map((p) => (
        <span key={p.label} className="absolute top-[52px] flex -translate-x-1/2 flex-col items-center" style={{ left: `${p.s}%` }}>
          <span className={`h-8 w-2 rounded-full bg-current ${p.strong ? '' : 'opacity-50'}`} aria-hidden="true" />
          <span className={`mt-4 text-[12px] leading-[16px] ${p.strong ? 'font-bold' : 'opacity-70'}`}>{p.label}</span>
        </span>
      ))}
    </div>
  )
}

/** A calm, abstract breath for the card's circle: rings, drawn rather than photographed. */
function BreathArt() {
  return (
    <svg viewBox="0 0 148 148" className="size-full" aria-hidden="true">
      <defs>
        <radialGradient id="v8-breath" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFC24D" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#9A86EE" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="148" height="148" fill="#2A1605" />
      <circle cx="74" cy="74" r="70" fill="url(#v8-breath)" opacity="0.6" />
      <circle cx="74" cy="74" r="52" fill="none" stroke="#BFE6D8" strokeOpacity="0.45" strokeWidth="1.5" />
      <circle cx="74" cy="74" r="36" fill="none" stroke="#FFC24D" strokeOpacity="0.7" strokeWidth="1.5" />
      <circle cx="74" cy="74" r="20" fill="#FFF1DB" />
    </svg>
  )
}

function SharePill({ d }: { d: StoryData }) {
  const [copied, setCopied] = useState(false)
  async function share() {
    const text = shareText(d)
    try {
      if (navigator.share) {
        await navigator.share({ title: 'My Aurelia journey', text })
        return
      }
      await navigator.clipboard?.writeText(text)
      setCopied(true)
    } catch {
      // Cancelled by the person, or no clipboard: nothing to report.
    }
  }
  return (
    <button type="button" onClick={share} className="u-press flex h-56 items-center justify-center rounded-full bg-white px-28 text-[17px] font-extrabold text-[#121212] shadow-[0_10px_30px_rgba(0,0,0,0.3)]">
      {copied ? 'Copied' : 'Share this story'}
    </button>
  )
}
