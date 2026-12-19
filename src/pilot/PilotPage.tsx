import { ArrowLeft, Check, ClipboardList, EyeOff, LifeBuoy, LogOut, ShieldCheck, Stethoscope } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { PageMeta } from '../components/PageMeta'
import { RELEASES } from '../versions/releases'
import { storeVersion } from '../versions/versions'
import { normaliseCode } from './shape'
import { join, readPilot } from './store'

/**
 * /pilot?code=XXXXXXXX (U317, J424): the invite to the real check-in pilot, staging only. One screen of consent in
 * plain words (what is collected, what is not, not medical care, Get help now, how to stop and delete), then the
 * existing StateFlip flow in design v15 (/start). A browser already in the pilot sees where it stands instead.
 * Outside sign-in like /help-now: a participant has no account, only a random id on this device.
 */

const COLLECT: { icon: typeof Check; title: string; line: string }[] = [
  { icon: ClipboardList, title: 'What we collect', line: 'Your check-ins (a face, a word or a number, before and after a chapter), which chapters you play and when, and a short note if you choose to write one.' },
  { icon: EyeOff, title: 'What we never collect', line: 'No name, email, phone number, contacts or location. You get a random id on this phone instead of a name.' },
  { icon: Stethoscope, title: 'This is not medical care', line: 'Aurelia is a wellbeing app being tested. It does not diagnose or treat anything. If you are struggling, talk to someone.' },
  { icon: LogOut, title: 'Stop any time', line: 'Stop using it whenever you like. Settings → Delete my data removes everything we hold for you. All pilot data is deleted when the pilot ends.' },
]

function Shell({ children, back }: { children: ReactNode; back?: () => void }) {
  return (
    <div data-pilot-page="" className="flex min-h-dvh flex-col bg-[radial-gradient(120%_60%_at_50%_0%,#FFF1DB_0%,#FFFFFF_62%)] lg:items-center lg:justify-center lg:py-40">
      <PageMeta title="Aurelia pilot" />
      <div className="flex w-full flex-1 flex-col lg:max-w-[520px] lg:flex-none lg:rounded-24 lg:bg-white lg:shadow-[0_5px_24px_4px_rgba(0,0,0,0.05)]">
        <header className="flex h-64 shrink-0 items-center gap-12 px-20">
          {back && (
            <button type="button" aria-label="Back" onClick={back} className="u-press flex size-40 shrink-0 items-center justify-center rounded-12 bg-white text-text-primary shadow-sm">
              <ArrowLeft size={18} />
            </button>
          )}
          <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#A0611A]">Aurelia pilot</span>
        </header>
        <main className="flex flex-1 flex-col px-20 pb-[max(24px,env(safe-area-inset-bottom))] pt-4">{children}</main>
      </div>
    </div>
  )
}

const PRIMARY = 'u-press flex h-56 w-full items-center justify-center gap-10 rounded-full bg-[#331B04] text-[17px] font-semibold text-white disabled:opacity-40'

export default function PilotPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { signIn } = useAuth()
  const [record, setRecord] = useState(readPilot)
  const fromLink = normaliseCode(params.get('code'))
  const [typed, setTyped] = useState('')
  const code = fromLink ?? normaliseCode(typed)
  const [agree, setAgree] = useState(false)
  const [state, setState] = useState<'idle' | 'sending' | 'not-open' | 'invalid' | 'offline'>('idle')

  /** Into the app as the pilot runs it: design v15, signed in without an account. */
  function enter(to: string) {
    if (RELEASES.uiV15) storeVersion(15)
    signIn()
    navigate(to)
  }

  async function consent() {
    if (!code || !agree) return
    setState('sending')
    const r = await join(code)
    if (!r.ok) return setState(r.reason)
    setRecord(readPilot())
    enter('/start')
  }

  if (record) {
    return (
      <Shell>
        <span className="flex size-48 items-center justify-center rounded-full bg-[#FFF1DB] text-[#331B04]"><ShieldCheck size={24} aria-hidden="true" /></span>
        <h1 className="mt-18 text-[28px] font-medium leading-[34px] tracking-[-0.02em] text-text-primary">You’re in the pilot</h1>
        <p className="mt-8 text-[15px] leading-[22px] text-text-secondary">
          {record.played === 0 ? 'Play your first chapter and check in after it.' : `${record.played} chapter${record.played === 1 ? '' : 's'} played, ${record.answered} check-in${record.answered === 1 ? '' : 's'}.`}
        </p>
        <p className="mt-16 rounded-16 bg-[#FFF7EA] px-14 py-12 text-[14px] leading-[20px] text-text-primary" data-pilot-id="">
          Your pilot id <span className="font-mono">…{record.pid.slice(-4)}</span> · no name, no email.
        </p>
        <div className="mt-auto flex flex-col gap-10 pt-24">
          <button type="button" className={PRIMARY} onClick={() => enter(record.played === 0 ? '/start' : '/home')}>Continue</button>
          <button type="button" className="u-press mx-auto py-8 text-[14px] text-text-secondary" onClick={() => enter('/settings')}>Delete my data</button>
          <Link to="/help-now" className="u-press mx-auto inline-flex items-center gap-6 py-8 text-[14px] font-medium text-[#8A4B08]"><LifeBuoy size={16} aria-hidden="true" />Get help now</Link>
        </div>
      </Shell>
    )
  }

  return (
    <Shell back={() => navigate('/home')}>
      <h1 className="text-[28px] font-medium leading-[34px] tracking-[-0.02em] text-text-primary">Try Aurelia with real check-ins</h1>
      <p className="mt-8 text-[15px] leading-[22px] text-text-secondary">A small, invite-only test. After each chapter you tell us how you feel, so Aurelia learns what helps.</p>

      <ul className="mt-20 flex flex-col gap-12" aria-label="Before you join">
        {COLLECT.map((c) => (
          <li key={c.title} className="flex items-start gap-12">
            <span className="flex size-36 shrink-0 items-center justify-center rounded-full bg-[#FFF1DB] text-[#331B04]"><c.icon size={18} aria-hidden="true" /></span>
            <span className="min-w-0">
              <span className="block text-[15px] font-semibold leading-[22px] text-text-primary">{c.title}</span>
              <span className="block text-[14px] leading-[20px] text-text-secondary">{c.line}</span>
            </span>
          </li>
        ))}
      </ul>

      <Link to="/help-now" className="u-press mt-14 inline-flex items-center gap-8 self-start py-8 text-[15px] font-medium text-[#8A4B08]" data-pilot-help="">
        <LifeBuoy size={16} aria-hidden="true" />
        Get help now
      </Link>

      {!fromLink && (
        <label className="mt-12 block">
          <span className="text-[14px] font-medium text-text-primary">Invite code</span>
          <input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            placeholder="8 letters and numbers"
            className="mt-6 h-48 w-full rounded-12 border border-[#EADFCF] bg-white px-14 font-mono text-[16px] uppercase tracking-[0.12em] text-text-primary outline-none focus:border-[#C98A00]"
          />
        </label>
      )}

      <label className="mt-16 flex items-start gap-12 rounded-16 border border-[#EADFCF] bg-white p-14">
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-2 size-20 shrink-0 accent-[#331B04]" data-pilot-agree="" />
        <span className="text-[14px] leading-[20px] text-text-primary">I’m 18 or over, I’ve read this and I agree to take part.</span>
      </label>

      {state !== 'idle' && state !== 'sending' && (
        <p role="alert" className="mt-12 text-[14px] leading-[20px] text-[#8A2E14]" data-pilot-error={state}>
          {state === 'not-open' ? 'The pilot isn’t open on this site yet.' : state === 'invalid' ? 'This invite isn’t valid. Ask for a new link.' : 'Couldn’t reach Aurelia. Check your connection and try again.'}
        </p>
      )}

      <div className="mt-auto pt-24">
        <button type="button" className={PRIMARY} disabled={!code || !agree || state === 'sending'} onClick={consent} data-pilot-join="">
          {state === 'sending' ? 'Joining…' : 'Join the pilot'}
        </button>
      </div>
    </Shell>
  )
}
