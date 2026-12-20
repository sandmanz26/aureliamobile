import { ArrowRight, ArrowUp, Mic, Pause, Play } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAudioPlayer } from '../audio/AudioPlayerContext'
import { useSignInGate } from '../auth/useSignInGate'
import { AureliaLogo } from '../components/ui/AureliaLogo'
import { STORIES } from '../lib/journeys'
import { findSession } from '../lib/sessions'
import type { V12VariantDef } from '../versions/v12Variants'
import { ConstellationHero } from './ConstellationHero'
import { Photo } from './parts'
import { DISCOVER_PHOTO, HOUR_PHOTO, PROGRESS_PHOTO, SANCTUARY_PHOTO, WAYS } from './photos'
import { ASK_EXAMPLES, dayPart } from './store'
import { useScrollTop } from './useScrollTop'
import './v12.css'

const PREVIEWS: { label: string; line: string; slug: string; src: string; ask: string }[] = [
  { label: 'Sleep', line: 'Wind down for the night', slug: 'night-rain-sleep', src: WAYS[0].src, ask: WAYS[0].ask },
  { label: 'Breathwork', line: 'Three slow minutes', slug: 'ocean-breath', src: WAYS[1].src, ask: WAYS[1].ask },
  { label: 'Deep calm', line: 'Let your shoulders drop', slug: 'dream-drift', src: WAYS[2].src, ask: WAYS[2].ask },
  { label: 'Focus', line: 'Quiet, steady attention', slug: 'clear-skies', src: DISCOVER_PHOTO, ask: 'Calm focus sound for deep work' },
]

const PRINCIPLES = [
  { num: '01', title: 'Say it in one sentence', body: 'No twenty-minute quiz. Tell Aurelia how tonight actually feels, in plain words.' },
  { num: '02', title: 'Composed for this moment', body: 'Voice, breath, and soundscape shaped around your state rather than a generic playlist.' },
  { num: '03', title: 'Adapts gently with you', body: 'No fragile streaks. Each chapter listens to what helped and softens when days are heavy.' },
]

/**
 * Signed-out Home, design v12 round seven: matches the exact luxury minimalist
 * aesthetic of 12.1 Paper, 12.2 Night, 12.3 Cover, and 12.4 Constellation so
 * visitors experience the brand before signing in.
 *
 * Preserves every pre-login product contract:
 * - Typing a sentence and sending hands off via useSignInGate('/chat', { ask })
 *   so their words travel through sign-in.
 * - Tapping Play on a preview plays audio immediately before sign-in.
 */
export default function WelcomeHomeV12({ variant }: { variant: V12VariantDef }) {
  useScrollTop()
  const gate = useSignInGate()
  const { track, playing, load, toggle } = useAudioPlayer()
  const [ask, setAsk] = useState('')
  const dark = variant.variant === 2 || variant.variant === 4
  const part = dayPart()

  function submitAsk(e: React.FormEvent) {
    e.preventDefault()
    const text = ask.trim()
    gate('/chat', text ? { ask: text } : undefined)
  }

  function playPreview(slug: string) {
    const session = findSession(slug)
    if (!session) return gate('/chat')
    if (track?.slug === session.slug) return toggle()
    load({
      slug: session.slug,
      href: `/play/${session.slug}`,
      title: session.title,
      author: session.author,
      photo: session.photo,
      gradient: session.gradient,
    })
    toggle()
  }

  const topBar = (onPhoto: boolean) => (
    <header className="relative z-20 flex items-center justify-between py-14">
      <div className="flex items-center gap-8">
        <AureliaLogo inverse={onPhoto || dark} iconSize={26} />
      </div>
      <button
        type="button"
        onClick={() => gate()}
        className={`press flex h-38 items-center rounded-full px-18 text-[14px] font-medium ${
          onPhoto ? 'glass-btn' : 'begin px-18!'
        }`}
        style={!onPhoto ? { height: 38 } : undefined}
      >
        Sign in
      </button>
    </header>
  )

  const composer = (lifted = false) => (
    <div className={`v12c ${dark ? 'v12c-dark' : ''} rise rise-2 relative z-20 ${lifted ? '-mt-[44px]' : 'mt-24'}`}>
      <form onSubmit={submitAsk} aria-label="Tell Aurelia what you need" className="composer">
        <label htmlFor="v12-guest-ask" className="c-title">What would help right now?</label>
        <div className="c-field">
          <textarea
            id="v12-guest-ask"
            rows={2}
            value={ask}
            onChange={(e) => setAsk(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                submitAsk(e)
              }
            }}
            placeholder={`Try “${ASK_EXAMPLES[0]}”`}
          />
        </div>
        <div className="c-actions">
          <button
            type="button"
            onClick={() => gate('/chat', { startVoice: true })}
            className="c-icon press"
            aria-label="Speak instead"
          >
            <Mic size={18} aria-hidden="true" />
          </button>
          <button type="submit" className="c-send press" aria-label="Start with Aurelia">
            <ArrowUp size={18} strokeWidth={2.4} aria-hidden="true" />
          </button>
        </div>
      </form>
    </div>
  )

  return (
    <div className={`v12x ${dark ? 'dark' : ''} relative -mt-[30px] pb-[140px] pt-[30px] lg:mt-0 lg:pt-0`}>
      <div className="mx-auto max-w-[440px] px-20 lg:max-w-[760px] lg:px-24">
        {/* Variant-specific luxury opening hero */}
        {variant.variant === 4 ? (
          <>
            {topBar(false)}
            <div className="-mt-12">
              <ConstellationHero />
            </div>
            <div className="rise relative -mt-[70px]">
              <p className="t-foot gold">Generative wellness</p>
              <h1 className="t-editorial mt-8">Wellness shaped around how you feel tonight.</h1>
              <p className="t-body ink2 mt-10 max-w-[340px]">
                Tell Aurelia what is on your mind. Receive a calm, private session built for this exact moment.
              </p>
            </div>
            {composer(false)}
          </>
        ) : variant.variant === 2 ? (
          <>
            {topBar(false)}
            <div className="rise pt-12">
              <p className="t-foot gold">Quiet, personal wellness</p>
              <h1 className="t-editorial mt-8">Wellness shaped around how you feel tonight.</h1>
              <p className="t-body ink2 mt-10 max-w-[340px]">
                Personal meditations, breathwork and soundscapes generated from a single sentence.
              </p>
            </div>
            {composer(false)}
            <div className="photo rise rise-3 mt-28 h-[240px]">
              <Photo src={SANCTUARY_PHOTO} eager />
              <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-12 p-20 text-white">
                <div>
                  <p className="t-foot text-white/76">Your private sanctuary</p>
                  <p className="mt-4 text-[21px] font-medium leading-[26px] tracking-[-0.02em]">Begin in three minutes</p>
                </div>
                <button type="button" onClick={() => gate('/chat')} className="begin begin-gold press shrink-0">
                  Start free
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            <header className={`hero ${variant.variant === 3 ? 'hero-tall' : ''} -mx-20 -mt-[30px] lg:mx-0 lg:mt-20 lg:rounded-[30px]`}>
              <Photo src={variant.variant === 3 ? SANCTUARY_PHOTO : HOUR_PHOTO[part]} eager />
              <div className="absolute inset-x-0 top-0 z-20 px-20 pt-[30px] lg:px-24 lg:pt-16">{topBar(true)}</div>
              <div className="absolute inset-x-0 bottom-0 z-10 px-20 pb-[72px] text-white lg:px-28">
                <p className="t-foot rise text-white/78">Generative wellness</p>
                <h1 className="hero-title rise mt-8">Wellness shaped around how you feel.</h1>
                <p className="t-body rise rise-2 mt-10 max-w-[340px] text-white/84">
                  Meditations, breathwork and soundscapes composed for this moment, not pulled from a shelf.
                </p>
              </div>
            </header>
            {composer(true)}
          </>
        )}

        {/* Instant audio previews before sign-in */}
        <section className="rise rise-3 mt-36" aria-labelledby="v12-guest-listen">
          <div className="flex items-baseline justify-between">
            <h2 id="v12-guest-listen" className="t-title">Listen before you sign in</h2>
            <button type="button" onClick={() => gate('/chat')} className="t-foot gold press">
              Create yours
            </button>
          </div>
          <div className="-mx-20 mt-16 flex snap-x gap-12 overflow-x-auto px-20 pb-4 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-2 lg:overflow-visible lg:px-0">
            {PREVIEWS.map((p) => {
              const isThisPlaying = track?.slug === p.slug && playing
              return (
                <article key={p.label} className="photo photo-deep relative h-[220px] w-[200px] shrink-0 snap-start lg:w-auto">
                  <Photo src={p.src} />
                  <div className="absolute inset-x-14 top-14 z-20 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => playPreview(p.slug)}
                      aria-label={isThisPlaying ? `Pause ${p.label}` : `Play ${p.label} preview`}
                      className="glass-btn press size-38"
                    >
                      {isThisPlaying ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" className="ml-[1px]" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => gate('/chat', { ask: p.ask })}
                      className="glass-btn press h-32 px-12 text-[12px] font-medium"
                    >
                      Shape this
                    </button>
                  </div>
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-16 text-white">
                    <p className="text-[18px] font-medium leading-[22px] tracking-[-0.018em]">{p.label}</p>
                    <p className="t-foot mt-2 text-white/78">{p.line}</p>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        {/* Quiet 3-step editorial manifesto */}
        <section className="mt-40" aria-labelledby="v12-guest-how">
          <h2 id="v12-guest-how" className="t-title">How Aurelia works</h2>
          <ol className="card mt-16 px-20">
            {PRINCIPLES.map((step) => (
              <li key={step.num} className="hair flex items-start gap-16 py-18">
                <span className="t-foot gold shrink-0 pt-2 font-medium tabular-nums">{step.num}</span>
                <div className="min-w-0">
                  <p className="t-body font-medium">{step.title}</p>
                  <p className="t-foot ink2 mt-4">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Real people, in their own words */}
        <section className="mt-40" aria-labelledby="v12-guest-stories">
          <h2 id="v12-guest-stories" className="t-title">From people like you</h2>
          <div className="-mx-20 mt-16 flex snap-x gap-14 overflow-x-auto px-20 pb-4 [scrollbar-width:none] lg:mx-0 lg:px-0">
            {STORIES.map((s) => (
              <button
                key={s.slug}
                type="button"
                onClick={() => gate(`/journeys/${s.slug}`)}
                className="photo photo-deep press relative h-[300px] w-[236px] shrink-0 snap-start text-left"
              >
                <img src={s.photo} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" />
                <div className="absolute inset-x-0 bottom-0 z-10 p-18 text-white">
                  <p className="text-[18px] font-medium leading-[23px] tracking-[-0.018em]">{s.title}</p>
                  <p className="t-foot mt-6 text-white/76">{s.author} · {s.minutes} min read</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Quiet closing sanctuary invitation */}
        <section className="mt-40" aria-label="Begin your practice">
          <div className="photo photo-deep relative h-[280px]">
            <Photo src={PROGRESS_PHOTO} />
            <div className="absolute inset-x-0 bottom-0 z-10 p-22 text-white">
              <p className="t-foot text-white/78">Free to begin · no card needed</p>
              <p className="mt-6 text-[26px] font-medium leading-[30px] tracking-[-0.024em]">Your first chapter takes three minutes.</p>
              <div className="mt-18 flex items-center gap-12">
                <button type="button" onClick={() => gate('/chat')} className="begin begin-light press">
                  Begin now <ArrowRight size={15} aria-hidden="true" />
                </button>
                <Link to="/help-now" className="t-foot press text-white/80 underline underline-offset-4">
                  Need help now?
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
