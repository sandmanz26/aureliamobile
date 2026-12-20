import { Headphones, Pause, Play } from 'lucide-react'
import { useAudioPlayer } from '../audio/AudioPlayerContext'
import { CHAT_DUMMY_TRACKS, type DummyChatTrack } from '../audio/dummyTracks'

/**
 * Compact calming dummy-music preview bar for Design v13 Chat.
 *
 * Lets the user audition any of Aurelia's 3 synthesized 20s soothing soundscapes
 * (`Night Rain Sleep`, `Calm Exhale Reset`, `Morning Clarity`) directly inside Chat
 * with instant play/pause feedback and live equalizer bars.
 */
export function ChatDummyMusicStripV13() {
  const { track, playing, playTrack } = useAudioPlayer()

  function handleToggle(item: DummyChatTrack) {
    playTrack({
      slug: `chat-preview-${item.id}`,
      href: `/play/${item.slug}`,
      title: item.title,
      author: `Aurelia · ${item.mood}`,
      photo: item.photo,
      gradient: item.gradient,
      audioSrc: item.audioSrc,
    })
  }

  return (
    <section
      aria-label="Preview calm soundscapes"
      data-v13-chat-audio-strip=""
      className="mt-16 rounded-[20px] border border-[#EDE5D9] bg-[#FCF9F3] p-14"
    >
      <div className="flex items-center justify-between gap-8">
        <div className="flex items-center gap-7">
          <span
            aria-hidden="true"
            className="flex size-24 items-center justify-center rounded-full bg-[#FFF1D4] text-[#9A5B0C]"
          >
            <Headphones size={12} strokeWidth={2.2} />
          </span>
          <p className="text-[12px] font-medium text-[#231910]">Preview a calming soundscape</p>
        </div>
        <span className="text-[11px] text-[#8A7C6D]">20s calm loop</span>
      </div>

      <div className="mt-10 flex gap-8 overflow-x-auto pb-2">
        {CHAT_DUMMY_TRACKS.map((item) => {
          const isThisPlaying = track?.slug === `chat-preview-${item.id}` && playing
          return (
            <button
              key={item.id}
              type="button"
              data-v13-chat-track={item.id}
              aria-pressed={isThisPlaying}
              onClick={() => handleToggle(item)}
              className={`u-press flex shrink-0 items-center gap-9 rounded-[15px] border px-11 py-8 text-left transition-colors ${
                isThisPlaying
                  ? 'border-[#E6B86A] bg-[#FFF8EA] text-[#231910] shadow-xs'
                  : 'border-[#EAE2D6] bg-white text-[#231910] hover:bg-[#FAF5EC]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`flex size-28 shrink-0 items-center justify-center rounded-full ${
                  isThisPlaying ? 'bg-[#331B04] text-[#FFE682]' : 'bg-[#F5EEE2] text-[#331B04]'
                }`}
              >
                {isThisPlaying ? (
                  <Pause size={12} fill="currentColor" />
                ) : (
                  <Play size={12} fill="currentColor" className="translate-x-[0.5px]" />
                )}
              </span>
              <span className="min-w-0">
                <span className="block whitespace-nowrap text-[12px] font-medium leading-[15px]">
                  {item.title}
                </span>
                <span className="mt-1 flex items-center gap-5 whitespace-nowrap text-[10.5px] leading-[13px] text-[#7A6B5C]">
                  {isThisPlaying ? (
                    <>
                      <span aria-hidden="true" className="inline-flex h-9 items-end gap-[2px]">
                        <span className="u-eq-bar h-full w-[2px] rounded-full bg-[#E58A1F]" />
                        <span className="u-eq-bar h-full w-[2px] rounded-full bg-[#D97706]" style={{ animationDelay: '180ms' }} />
                        <span className="u-eq-bar h-full w-[2px] rounded-full bg-[#F5B73B]" style={{ animationDelay: '360ms' }} />
                      </span>
                      Playing now
                    </>
                  ) : (
                    item.mood
                  )}
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
