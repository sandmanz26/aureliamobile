import { ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import logoHomepage from '../assets/logo-homepage.svg'

const SCROLL_THRESHOLD = 240

function readStagingBarHeight(): number {
  if (typeof window === 'undefined') return 0
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--staging-bar')) || 0
}

/**
 * Refined frosted-glass sticky top bar for signed-out visitors in Design v13.
 *
 * Stays hidden at the top of /home while the hero (Aurelia mark + Ask composer)
 * is in view, then glides in flush below StagingBar once the visitor scrolls past
 * the hero sentinel (with a window.scrollY > 240 fallback for cross-browser and
 * test reliability).
 */
export function SignedOutStickyBarV13({
  onStart,
  audioControl,
}: {
  onStart: () => void
  audioControl?: ReactNode
}) {
  const sentinelRef = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return

    const evaluate = () => {
      const y = window.scrollY || window.pageYOffset || 0
      if (y <= 120) {
        setVisible(false)
        return
      }
      if (y > SCROLL_THRESHOLD) {
        setVisible(true)
        return
      }
      const el = sentinelRef.current
      if (el) {
        const bar = readStagingBarHeight()
        setVisible(el.getBoundingClientRect().top <= bar + 12)
      }
    }

    evaluate()

    let observer: IntersectionObserver | null = null
    const sentinel = sentinelRef.current
    if (sentinel && typeof IntersectionObserver !== 'undefined') {
      const bar = readStagingBarHeight()
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0]
          if (!entry) return
          const y = window.scrollY || window.pageYOffset || 0
          if (y <= 120) {
            setVisible(false)
            return
          }
          setVisible((!entry.isIntersecting && entry.boundingClientRect.top <= bar + 12) || y > SCROLL_THRESHOLD)
        },
        { rootMargin: `-${bar}px 0px 0px 0px`, threshold: 0 },
      )
      observer.observe(sentinel)
    }

    window.addEventListener('scroll', evaluate, { passive: true })
    window.addEventListener('resize', evaluate, { passive: true })
    return () => {
      observer?.disconnect()
      window.removeEventListener('scroll', evaluate)
      window.removeEventListener('resize', evaluate)
    }
  }, [])

  function scrollToTop() {
    if (typeof window === 'undefined') return
    const reduced = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <>
      <div
        ref={sentinelRef}
        aria-hidden="true"
        data-v13-signedout-sentinel=""
        className="pointer-events-none -mt-px h-px w-full"
      />

      {typeof document !== 'undefined' &&
        createPortal(
          <div
            data-v13-signedout-sticky=""
            data-visible={visible ? 'true' : 'false'}
            aria-hidden={!visible}
            style={{ top: 'var(--staging-bar, 0px)' }}
            className={`fixed inset-x-0 z-40 border-b border-[#EAE2D6]/90 bg-[#FDFBF7]/92 shadow-[0_10px_28px_-18px_rgba(36,21,3,0.22)] backdrop-blur-xl transition-[opacity,transform] duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none lg:left-(--app-sidebar) ${
              visible ? 'pointer-events-auto translate-y-0 opacity-100' : 'pointer-events-none -translate-y-8 opacity-0'
            }`}
          >
            <div className="mx-auto flex h-56 max-w-[960px] items-center justify-between gap-12 px-20 lg:px-24">
              <div className="flex min-w-0 items-center gap-10">
                <button
                  type="button"
                  aria-label="Back to top"
                  tabIndex={visible ? 0 : -1}
                  onClick={scrollToTop}
                  className="u-press -ml-4 flex size-36 shrink-0 items-center justify-center rounded-full"
                >
                  <img src={logoHomepage} alt="Aurelia" width={28} height={28} className="block size-28" />
                </button>
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium leading-[18px] tracking-[-0.01em] text-[#241503] sm:text-[14px]">
                    Start your first session
                  </p>
                  <p className="hidden truncate text-[11px] leading-[15px] text-[#6B5A45] sm:block">
                    Personalised audio in under a minute
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-8">
                {audioControl}
                <button
                  type="button"
                  tabIndex={visible ? 0 : -1}
                  onClick={onStart}
                  className="u-press inline-flex h-36 shrink-0 items-center gap-6 whitespace-nowrap rounded-full bg-[#331B04] px-16 text-[13px] font-semibold text-white shadow-[0_6px_16px_-8px_rgba(51,27,4,0.45)] transition-colors hover:bg-[#241503]"
                >
                  Start free
                  <ArrowRight size={13} strokeWidth={2.2} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
