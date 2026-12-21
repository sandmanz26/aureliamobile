/**
 * A Journey row (U271): the summary only, one tap opens its pop-up. It used
 * to unfold in place as an accordion; the details now live in
 * `JourneyDetailSheet`, so the list stays a list.
 */
function SanctuaryJourneyCard({
  session,
  onOpen,
}: {
  session: JourneyChatSession
  onOpen: () => void
}) {
  const delta = session.nowScore - session.startScore
  const dip = session.mood === 'dip'
  const visual = domainVisualOf(session.id)
  const DomainIcon = visual.Icon
  const pct = Math.min(100, Math.max(8, Math.round((session.chaptersDone / Math.max(session.totalChapters, 1)) * 100)))

  return (
    <article
      data-journey-session={session.id}
      data-journey-mood={session.mood}
      className="overflow-hidden rounded-[24px] border border-[#EDE5D9] bg-surface-default shadow-[0_8px_24px_-20px_rgba(44,27,10,0.2)]"
    >
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={onOpen}
        className="u-press block w-full text-left"
      >
        <span className="flex w-full items-center gap-14 p-16">
          <span className="relative size-54 shrink-0 overflow-hidden rounded-[16px] bg-[#241503] shadow-sm">
            <img src={visual.photo} alt="" className="size-full object-cover" />
            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
            <span
              aria-hidden="true"
              className="absolute bottom-5 right-5 flex size-20 items-center justify-center rounded-full bg-white/92 text-[#331B04] shadow-sm"
            >
              <DomainIcon size={11} strokeWidth={2.2} />
            </span>
          </span>

          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-6">
              <span className={`text-[11px] font-semibold ${dip ? 'text-[#B4532A]' : 'text-[#9A5B0C]'}`}>{session.phase}</span>
              <span aria-hidden="true" className="text-[11px] text-[#C8BAA6]">·</span>
              <span className="truncate text-[12px] tabular-nums text-text-secondary">
                {session.chaptersDone} of {session.totalChapters} chapters
              </span>
            </span>
            <span className="mt-2 block truncate text-[17px] font-medium leading-[22px] tracking-[-0.015em] text-[#231910]">
              {session.title}
            </span>
            <span className="mt-2 block truncate text-[12px] text-[#7A6B5C]">{session.flipLabel}</span>
          </span>

          <span className="flex shrink-0 flex-col items-end gap-6">
            <span
              className={`inline-flex items-center gap-4 rounded-full px-9 py-3 text-[11px] font-semibold ${
                dip ? 'bg-[#FBEAE2] text-[#A84820]' : 'bg-[#EAF5EC] text-[#2E6F3E]'
              }`}
            >
              {dip && <TrendingDown size={11} strokeWidth={2.3} aria-hidden="true" />}
              {dip ? 'Dipping' : delta >= 10 ? 'Improving' : 'Steadier'}
            </span>
            <ChevronRight size={16} aria-hidden="true" className="text-[#B09B82]" />
          </span>
        </span>
        <span className="block px-16 pb-14">
          <span className="block h-5 w-full overflow-hidden rounded-full bg-[#F2EAE0]">
            <span
              className="block h-full rounded-full"
              style={{
                width: `${pct}%`,
                background: dip
                  ? 'linear-gradient(90deg, #E07A4B, #C55628)'
                  : `linear-gradient(90deg, ${visual.barFrom}, ${visual.barTo})`,
              }}
            />
          </span>
        </span>
      </button>
    </article>
  )
}

/** The Journey pop-up (U271): summary, mood in words, chapters, what helped, then chat. */
function JourneyDetailSheet({
  session,
  onClose,
  onChat,
  onContinue,
  onWatchStory,
}: {
  session: JourneyChatSession
  onClose: () => void
  onChat: () => void
  onContinue: () => void
  onWatchStory?: () => void
}) {
  const dip = session.mood === 'dip'
  return (
    <V13Dialog
      name={`journey-${session.id}`}
      eyebrow={journeyDates(session)}
      title={session.title}
      onClose={onClose}
      footer={
        <div className="flex flex-col gap-8">
          <button
            type="button"
            data-autofocus=""
            onClick={onChat}
            className="u-press inline-flex h-48 w-full items-center justify-center gap-8 rounded-full bg-[#331B04] text-[14px] font-semibold text-white"
          >
            <MessageCircle size={16} aria-hidden="true" />
            Talk about this in chat
          </button>
          <button
            type="button"
            onClick={onClose}
            className="u-press inline-flex h-44 w-full items-center justify-center rounded-full text-[14px] font-medium text-[#5C4D3D]"
          >
            Close
          </button>
        </div>
      }
    >
      <p className="text-[14px] leading-[20px] text-[#5C4D3D]">{session.flipLabel}</p>

      <div className={`mt-14 rounded-[18px] px-14 py-12 ${dip ? 'bg-[#FCF3ED]' : 'bg-[#FAF5EC]'}`}>
        <p className="text-[12px] font-medium text-[#7A6B5C]">How it has felt</p>
        <p data-journey-mood-words="" className="mt-2 text-[15px] leading-[21px] text-[#231910]">
          {moodInWords(session)}
        </p>
        <div className="mt-8">
          <WellnessGraphV13 points={session.points} tone="light" mood={session.mood} compact />
        </div>
      </div>

      {dip && session.recoveryNote && (
        <div data-journey-dip-note="" className="mt-12 flex items-start gap-10 rounded-[16px] bg-[#FDF4EE] px-13 py-11">
          <Feather size={14} strokeWidth={2} aria-hidden="true" className="mt-2 shrink-0 text-[#A84820]" />
          <p className="text-[13px] leading-[18px] text-[#7D5642]">{session.recoveryNote}</p>
        </div>
      )}

      <p className="mt-18 text-[12px] font-medium text-[#7A6B5C]">Chapters</p>
      <ol className="mt-6">
        {session.chapterLog.map((ch, i) => (
          <li
            key={ch.number}
            className={`flex min-h-[52px] items-center gap-12 py-8 ${i ? 'border-t border-[#EFE8DD]' : ''}`}
          >
            <span
              aria-hidden="true"
              className={`flex size-24 shrink-0 items-center justify-center rounded-full ${
                ch.dipped ? 'bg-[#FBE4D8] text-[#B4532A]' : 'bg-[#FFF2D8] text-[#9A5B0C]'
              }`}
            >
              {ch.dipped ? <TrendingDown size={12} strokeWidth={2.4} /> : <Check size={12} strokeWidth={3} />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14px] text-[#231910]">
                Ch {ch.number} · {ch.title}
              </span>
              <span className={`block text-[12px] ${ch.dipped ? 'text-[#A85A3A]' : 'text-[#8A7C6D]'}`}>{ch.shift}</span>
            </span>
            <span className="shrink-0 text-[12px] tabular-nums text-[#8A7C6D]">{ch.minutes} min</span>
          </li>
        ))}
        <li className="flex min-h-[52px] items-center gap-12 border-t border-[#EFE8DD] py-8">
          <span aria-hidden="true" className="flex size-24 shrink-0 items-center justify-center rounded-full border border-dashed border-[#C79A52]">
            <span className="size-6 rounded-full bg-[#D69E02]" />
          </span>
          <span className="min-w-0 flex-1 truncate text-[14px] text-[#7A4A0B]">
            Up next · Ch {session.nextChapter.number} · {session.nextChapter.title}
          </span>
          <span className="shrink-0 text-[12px] tabular-nums text-[#9A5B0C]">{session.nextChapter.minutes} min</span>
        </li>
      </ol>

      <div className="mt-16 flex items-center gap-10 rounded-[14px] bg-[#FAF5EC] px-12 py-10 text-[13px]">
        <Sparkles size={14} aria-hidden="true" className="shrink-0 text-[#A86209]" />
        <span className="min-w-0 flex-1 text-[#6B5A49]">
          What helped most: <strong className="font-semibold text-[#231910]">{session.topDriver}</strong>
        </span>
      </div>

      <div className="mt-14 flex flex-wrap gap-x-18 gap-y-4">
        <button type="button" onClick={onContinue} className="u-press inline-flex min-h-[44px] items-center gap-6 text-[13px] font-medium text-[#8A4B08]">
          <Play size={12} fill="currentColor" aria-hidden="true" />
          {dip ? 'Gentle' : 'Continue'} Ch {session.nextChapter.number} · {session.nextChapter.minutes} min
        </button>
        {onWatchStory && (
          <button type="button" onClick={onWatchStory} className="u-press inline-flex min-h-[44px] items-center text-[13px] font-medium text-[#8A4B08]">
            Watch your story
          </button>
        )}
      </div>
    </V13Dialog>
  )
}

