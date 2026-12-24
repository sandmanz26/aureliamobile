import { lazy, Suspense, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, Check, ChevronUp, CircleDollarSign, LogOut, Plus, RotateCcw, User, UserX } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { GoogleMark } from './auth/AuthShell'
import { useAuth } from '../auth/AuthContext'
import { PageMeta } from '../components/PageMeta'
import { CoinPill } from '../components/ui/CoinPill'
import { resetOnboarding } from '../lib/onboarding'
import { resetJourney } from '../lib/journey'
import { useUiVersion } from '../versions/useUiVersion'
import { useV10 } from '../v10/useV10'
import { inPilot } from '../pilot/store'

// v10 (U261): pace, one daily reminder and health notes.
const PacingSettingsV10 = lazy(() => import('../v10/PacingSettingsV10'))
// U317: Delete my data, only on a browser in the real check-in pilot (staging).
const PilotSettings = lazy(() => import('../pilot/PilotSettings'))

/** One tappable line in the list under the accounts block. Plain — every row
 *  here reads the same, Account Deletion included. */
function Row({ icon, label, onClick }: { icon: ReactNode; label: string; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="u-press flex h-64 w-full items-center gap-12 border-t border-[#D6D6D6] text-left text-text-primary"
    >
      <span className="shrink-0">{icon}</span>
      <span className="text-style-body">{label}</span>
    </button>
  )
}

/**
 * "Are you sure?" — Account Deletion had no handler at all, the same gap
 * "New session" and a profile card's controls used to have. There is no
 * backend to delete anything from, so confirming does what deleting an
 * account would have to anyway: end the session. Cancel and the backdrop
 * both back out without touching it.
 */
function DeleteAccountDialog({ onConfirm, onClose }: { onConfirm: () => void; onClose: () => void }) {
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return createPortal(
    <div
      className="u-fade fixed inset-0 z-50 flex items-center justify-center bg-icon-strong/20 px-20"
      onClick={onClose}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="flex w-full max-w-[362px] flex-col items-center gap-32 rounded-24 bg-surface-default px-20 pb-20 pt-24 text-center"
      >
        {/* Figma 16744:6819 groups icon+copy (gap 24, copy itself gap 8) apart
            from the button row (gap 32 from that group) — one flat gap-16
            for all four children read as one rhythm where the frame draws
            three different ones. */}
        <div className="flex flex-col items-center gap-24">
          {/* A filled badge, not lucide's outline glyph — the frame draws a
              solid coral triangle with a white mark inside, not a stroke
              icon, at 64px. */}
          <svg width="64" height="64" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"
              className="fill-feedback-error"
            />
            <rect x="11" y="9" width="2" height="6" rx="1" fill="white" />
            <circle cx="12" cy="17.5" r="1" fill="white" />
          </svg>
          <div className="flex flex-col items-center gap-8">
            <h2 className="text-style-title text-text-primary">Are you sure?</h2>
            <p className="text-style-body-small-light text-text-secondary">
              Deleting your account will permanently remove your account and data. You won&rsquo;t be able to sign in
              again. Are you sure you want to continue?
            </p>
          </div>
        </div>
        <div className="flex w-full gap-8">
          <button
            type="button"
            onClick={onClose}
            className="u-press flex h-56 flex-1 items-center justify-center rounded-16 border border-[#D6D6D6] text-style-body text-text-primary"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="u-press flex h-56 flex-1 items-center justify-center rounded-16 bg-feedback-error text-style-body font-medium text-text-inverse"
          >
            Delete Account
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

interface ConnectedAccount {
  name: string
  email: string
}

/** The account signed in before any of this screen's own dummy accounts. */
const PRIMARY_ACCOUNT: ConnectedAccount = { name: 'Adam Nilson', email: 'adamnilson@gmail.com' }

/** Offered one at a time on each "Add another Google account" press — there
 *  is no real OAuth flow to hand this to, so a plausible second (then third)
 *  account is what pressing it actually does, same as Sign Up "creating" an
 *  account with no backend behind it either. */
const EXTRA_ACCOUNTS: ConnectedAccount[] = [
  { name: 'Alex Rivera', email: 'alex.rivera@gmail.com' },
  { name: 'Sam Osei', email: 'sam.osei@gmail.com' },
]

/**
 * Only one account is ever the one you're signed in with — a tick on every
 * connected account said otherwise, which is not a state a real Google
 * multi-account switcher can be in. Switching is real enough to ask about
 * rather than do silently on a tap: it changes whose plays, credits and
 * history the rest of the app shows.
 */
function SwitchAccountDialog({
  account,
  onConfirm,
  onClose,
}: {
  account: ConnectedAccount
  onConfirm: () => void
  onClose: () => void
}) {
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return createPortal(
    <div
      className="u-fade fixed inset-0 z-50 flex items-center justify-center bg-icon-strong/20 px-20"
      onClick={onClose}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="flex w-full max-w-[362px] flex-col items-center gap-16 rounded-24 bg-surface-default px-24 py-32 text-center"
      >
        <span className="flex size-48 shrink-0 items-center justify-center rounded-full bg-[#FFF1DB]">
          <GoogleMark />
        </span>
        <h2 className="text-style-title text-text-primary">Switch to {account.name}?</h2>
        <p className="text-style-body-small text-text-secondary">
          Aurelia will switch to showing {account.name}&rsquo;s credits, sessions and history instead. You can switch
          back the same way.
        </p>
        <div className="mt-8 flex w-full gap-12">
          <button
            type="button"
            onClick={onClose}
            className="u-press flex h-47 flex-1 items-center justify-center rounded-full border border-[#D6D6D6] text-style-body text-text-primary"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="u-press flex h-47 flex-1 items-center justify-center rounded-full bg-icon-strong text-style-body font-medium text-text-inverse"
          >
            Switch
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

/**
 * Figma 16523:13934 — what the gear on the profile opens.
 *
 * This is also where sign-out lives. It had been unreachable from anywhere in
 * the UI since it left the drawer, which meant the only way out of an account
 * was to reload the page.
 */

export function AccountSettingsPage() {
  const { signOut } = useAuth()
  const v4 = useUiVersion() >= 4
  const v10 = useV10()
  const [pilot] = useState(inPilot)
  const navigate = useNavigate()
  const [accountsOpen, setAccountsOpen] = useState(true)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [addedAccounts, setAddedAccounts] = useState<ConnectedAccount[]>([])
  const [activeEmail, setActiveEmail] = useState(PRIMARY_ACCOUNT.email)
  const [switchTarget, setSwitchTarget] = useState<ConnectedAccount | null>(null)
  const accounts = [PRIMARY_ACCOUNT, ...addedAccounts]

  /**
   * Leaves the account, from either door.
   *
   * `navigate` first, `signOut` after: this screen is behind `RequireAuth`,
   * and calling them in the other order — or even in the same tick — let
   * `signOut`'s re-render land while the route was still `/settings`, so
   * `RequireAuth` saw a signed-out user on a guarded page and threw the
   * departure to `/login` out from under it. Measured: the navigate to
   * `/home` was landing and then being overwritten ~20ms later. Not a
   * one-off — Log Out had the same bug, silently, since the screen shipped.
   */
  function endSession() {
    navigate('/home')
    setTimeout(signOut, 50)
  }

  function deleteAccount() {
    setConfirmingDelete(false)
    endSession()
  }

  return (
    <div data-desk="settings" className="mx-auto max-w-[960px] px-20 py-16 lg:px-24 lg:py-24">
      <PageMeta title="Settings" />
      <header className="u-sticky-top flex items-center justify-between gap-12">
        <div className="flex min-w-0 items-center gap-20">
          {/* Back, not the drawer: this screen is opened by the gear on your
              own profile, so the way out is the way you came. */}
          <button
            type="button"
            aria-label="Back"
            onClick={() => navigate(-1)}
            className="u-press flex size-44 shrink-0 items-center justify-center rounded-12 bg-surface-default text-icon-default shadow-sm"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-style-title-large-regular truncate text-text-primary">Settings</h1>
        </div>
        <CoinPill points="1,323" className="shadow-sm" />
      </header>

      {/* U317: hidden in the real check-in pilot, whose participants have no account (the rows are sample data). */}
      {!pilot && <section className="mt-32">
        <button
          type="button"
          onClick={() => setAccountsOpen((open) => !open)}
          aria-expanded={accountsOpen}
          className="flex h-56 w-full items-center gap-16 text-text-primary"
        >
          <User size={24} className="shrink-0" />
          <span className="text-style-body flex-1 text-left">Connected Accounts</span>
          <ChevronUp
            size={20}
            className={`shrink-0 transition-transform ${accountsOpen ? '' : 'rotate-180'}`}
          />
        </button>

        {accountsOpen && (
          <div className="mt-20 flex flex-col gap-12">
            {/* Only the active account gets the tick — the frame draws
                `tick-square` once, for the account you're signed in with, not
                a row of independent toggles. Tapping any other one asks
                first: switching changes whose credits, sessions and history
                the rest of the app shows, which is not a silent action. */}
            {accounts.map((account) => {
              const active = account.email === activeEmail
              return (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => !active && setSwitchTarget(account)}
                  aria-pressed={active}
                  className="u-press flex items-center gap-12 rounded-[20px] bg-surface-default p-16 text-left shadow-sm"
                >
                  <span className="flex size-32 shrink-0 items-center justify-center rounded-full bg-[#FFF1DB]">
                    <GoogleMark />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="text-style-body-small block truncate text-text-primary">{account.name}</span>
                    <span className="text-style-caption block truncate text-text-secondary">{account.email}</span>
                  </span>
                  {active && (
                    <Check
                      size={24}
                      className="shrink-0 text-icon-default"
                      aria-label="Signed in with this account"
                    />
                  )}
                </button>
              )
            })}

            {addedAccounts.length < EXTRA_ACCOUNTS.length && (
              <button
                type="button"
                onClick={() => setAddedAccounts((current) => [...current, EXTRA_ACCOUNTS[current.length]])}
                className="u-press flex h-48 items-center justify-center gap-8 rounded-12 border border-[#D6D6D6] bg-surface-default"
              >
                <Plus size={20} className="text-icon-default" />
                <span className="text-style-body-small text-icon-strong">Add another Google account</span>
              </button>
            )}
          </div>
        )}
      </section>}

      {v10 && (
        <div className="mt-32">
          <Suspense fallback={<div className="h-[600px]" />}>
            <PacingSettingsV10 />
          </Suspense>
        </div>
      )}

      {pilot && (
        <div className="mt-32">
          <Suspense fallback={null}>
            <PilotSettings />
          </Suspense>
        </div>
      )}

      <div className="mt-32">
        {/* "Credit Redemption" in the frame, not "Coin". The product calls the
            currency credits everywhere else — including the screen this opens. */}
        <Row
          icon={<CircleDollarSign size={24} />}
          label="Credit Redemption"
          onClick={() => navigate('/credits')}
        />
        {/* v4 (U047): onboarding again, from scratch — for someone whose goal
            has changed, and for whoever is demoing the first run. */}
        {v4 && (
          <Row
            icon={<RotateCcw size={24} />}
            label="Replay onboarding"
            onClick={() => {
              resetOnboarding()
              // The chapters belong to the first session onboarding made (U050).
              resetJourney()
              navigate('/welcome')
            }}
          />
        )}
        <Row icon={<UserX size={24} />} label="Account Deletion" onClick={() => setConfirmingDelete(true)} />
        <Row icon={<LogOut size={24} />} label="Log Out" onClick={endSession} />
      </div>

      {confirmingDelete && (
        <DeleteAccountDialog onConfirm={deleteAccount} onClose={() => setConfirmingDelete(false)} />
      )}
      {switchTarget && (
        <SwitchAccountDialog
          account={switchTarget}
          onConfirm={() => {
            setActiveEmail(switchTarget.email)
            setSwitchTarget(null)
          }}
          onClose={() => setSwitchTarget(null)}
        />
      )}
    </div>
  )
}
