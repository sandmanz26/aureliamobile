import { ArrowLeft } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AureliaLogo } from '../components/ui/AureliaLogo'
import { AppleMark, GoogleMark } from '../pages/auth/AuthShell'
import type { V12VariantDef } from '../versions/v12Variants'
import { Photo } from './parts'
import { HOUR_PHOTO, SANCTUARY_PHOTO } from './photos'
import { useScrollTop } from './useScrollTop'
import './v12.css'

/**
 * Sign In, design v12 round seven: quiet architectural entry matching both
 * light travertine (12.1/12.3) and obsidian dark (12.2/12.4). Uses bespoke
 * sanctuary photography with zero people and clean high-contrast controls.
 */
export default function SignInV12({ variant, onComplete }: { variant: V12VariantDef; onComplete: () => void }) {
  useScrollTop()
  const navigate = useNavigate()
  const location = useLocation()
  const dark = variant.variant === 2 || variant.variant === 4
  const heroPhoto = dark ? HOUR_PHOTO.night : SANCTUARY_PHOTO

  return (
    <div
      data-tablet="signin"
      className={`v12x ${dark ? 'dark' : ''} flex min-h-dvh flex-col lg:items-center lg:justify-center lg:p-40`}
    >
      <div className="relative flex min-h-dvh w-full flex-col overflow-hidden sm:mx-auto sm:max-w-[480px] lg:mx-0 lg:min-h-0 lg:h-[min(640px,calc(100dvh-80px))] lg:w-[min(1040px,calc(100vw-80px))] lg:max-w-none lg:flex-row lg:rounded-[30px] lg:bg-[var(--card)] lg:p-14 lg:shadow-[0_0_0_0.5px_var(--hair),0_28px_72px_-24px_rgba(0,0,0,0.35)]">
        {/* Photographic sanctuary half */}
        <div className="relative min-h-[340px] w-full flex-1 lg:h-full lg:w-[460px] lg:flex-none lg:overflow-hidden lg:rounded-[22px]">
          <Photo src={heroPhoto} eager />
          {/* Mobile fade seamlessly into travertine or obsidian */}
          <div
            aria-hidden="true"
            className="absolute inset-0 lg:hidden"
            style={{
              background:
                'linear-gradient(180deg, rgba(10,8,6,0.22) 0%, rgba(10,8,6,0) 35%, var(--bg) 96%, var(--bg) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 hidden bg-[linear-gradient(180deg,rgba(10,8,6,0.18)_0%,rgba(10,8,6,0)_40%,rgba(10,8,6,0.72)_100%)] lg:block"
          />
          <div className="absolute inset-x-28 bottom-28 hidden text-white lg:block">
            <p className="t-foot text-white/75">Aurelia</p>
            <h2 className="mt-6 text-[28px] font-medium leading-[33px] tracking-[-0.026em]">
              Wellness, shaped around how you feel.
            </h2>
            <p className="t-foot mt-10 max-w-[360px] text-white/80">
              Meditations, soundscapes and breathwork composed in a quiet conversation, for this moment rather than a playlist.
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-label="Back"
          onClick={() => navigate('/home')}
          className="glass-btn press absolute left-20 top-16 z-20 size-42 lg:left-28 lg:top-28"
        >
          <ArrowLeft size={19} />
        </button>

        <div className="pointer-events-none absolute inset-x-0 top-18 z-10 flex justify-center lg:inset-x-auto lg:left-[244px] lg:top-28 lg:-translate-x-1/2">
          <AureliaLogo inverse iconSize={28} />
        </div>

        {/* Clean sign-in controls */}
        <div className="relative z-10 flex shrink-0 flex-col px-24 pb-[max(28px,env(safe-area-inset-bottom))] pt-8 lg:flex-1 lg:items-center lg:justify-center lg:px-56 lg:py-48 lg:*:w-full lg:*:max-w-[360px]">
          <p className="t-foot gold">Private space</p>
          <h1 className="t-editorial mt-6">Welcome to Aurelia.</h1>
          <p className="t-body ink2 mt-8">Sign in to continue your plan and keep what helps.</p>

          <div className="mt-28 flex flex-col gap-12">
            <button
              type="button"
              onClick={onComplete}
              className="card press flex h-52 w-full items-center justify-center gap-12 rounded-full! text-[15px] font-medium"
            >
              <GoogleMark />
              Continue with Google
            </button>
            <button
              type="button"
              onClick={onComplete}
              className="begin press h-52! w-full justify-center"
            >
              <span className={dark ? '[&_svg]:text-[#0b0a09]!' : '[&_svg]:text-[#fdfbf7]!'}>
                <AppleMark />
              </span>
              Continue with Apple
            </button>
          </div>

          <p className="t-micro ink3 mt-28 text-center">
            By continuing, you agree to Aurelia{' '}
            <span className="underline">Privacy Policy</span> and <span className="underline">Terms of Use</span>
          </p>
          <p className="t-foot ink2 mt-12 text-center">
            New here?{' '}
            <Link to="/signup" state={location.state} className="gold press font-medium">
              Create an account
            </Link>{' '}
            ·{' '}
            <Link to="/forgot-password" state={location.state} className="gold press font-medium">
              Forgot password?
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
