import { useRef, useState } from 'react'

/**
 * Design v13 Discover hero: the business owner's film in the hero card.
 *
 * Same box, 20px radius and centred white play disc as the photo hero it
 * replaces in v13 only. Nothing loads but the poster until the play tap
 * (`preload="none"`), and it never autoplays, so reduced motion is respected
 * by construction. The tap is the user gesture, so it plays with sound;
 * native controls appear once it is playing. Media lives in
 * `public/media/v13/` and is never precached by the service worker.
 */
export const DISCOVER_HERO_VIDEO = '/media/v13/discover-hero.mp4'
export const DISCOVER_HERO_POSTER = '/media/v13/discover-hero-poster.webp'

export function DiscoverHeroVideoV13() {
  const ref = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)

  const play = () => {
    const video = ref.current
    if (!video) return
    video.muted = false
    setStarted(true)
    void video.play().catch(() => {
      // A browser that still refuses sound plays muted; controls unmute.
      video.muted = true
      void video.play().catch(() => {})
    })
  }

  return (
    <div
      data-pg-section="discover.hero"
      data-tablet="explore-hero"
      data-testid="discover-hero-video"
      className="relative block aspect-[362/244] w-full overflow-hidden rounded-[20px]"
      style={{ background: 'linear-gradient(160deg, var(--color-info-900), var(--color-danger-500))' }}
    >
      <video
        ref={ref}
        src={DISCOVER_HERO_VIDEO}
        poster={DISCOVER_HERO_POSTER}
        preload="none"
        playsInline
        muted
        controls={started}
        // The card is narrower than the poster: a centred crop cut the left eye off
        // (business owner, U278). From the left edge both eyes show, play disc between
        // them. The film itself stays centred.
        className={`absolute inset-0 size-full object-cover ${started ? 'object-center' : 'object-left'}`}
      />
      {!started && (
        <button
          type="button"
          onClick={play}
          aria-label="Play today’s film"
          className="absolute inset-0 flex items-center justify-center"
        >
          <span className="flex size-56 items-center justify-center rounded-full bg-white/80 backdrop-blur-sm">
            <span
              className="ml-2 size-0"
              style={{
                borderTop: '10px solid transparent',
                borderBottom: '10px solid transparent',
                borderLeft: '15px solid rgba(0,0,0,0.8)',
              }}
            />
          </span>
        </button>
      )}
    </div>
  )
}
