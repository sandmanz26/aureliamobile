import { Box, CloudOff, CloudUpload, ExternalLink, Lock, MousePointerClick, PencilLine, RotateCcw, Undo2, Unlock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useFeatureFlags } from '../demo/FeatureFlags'
import { IconSetCard } from '../demo/IconSetCard'
import type { ModuleKind } from '../demo/modules'
import {
  ANNOTATIONS_FLAG,
  CLICKS_FLAG,
  DEMO_MODULES,
  MOBILE_WEB_BREAKPOINT,
  NETWORK3D_FLAG,
  NETWORK3D_MOTION_FLAG,
  SITE_LOCK_FLAG,
} from '../demo/modules'
import { SITE_PASSWORD, forgetUnlock, rememberUnlock } from '../demo/siteLock'
import { BuildBadge } from '../components/ui/BuildBadge'
import { BuildStamp } from '../components/ui/BuildStamp'

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (value: boolean) => void
  label: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-24 w-44 shrink-0 rounded-full transition-colors ${
        checked ? 'bg-brand-default' : 'bg-border-subtle'
      }`}
    >
      <span
        className={`absolute top-2 size-20 rounded-full bg-surface-default shadow-sm transition-all ${
          checked ? 'left-22' : 'left-2'
        }`}
      />
    </button>
  )
}

// Hidden presenter console (/__demo — not linked from anywhere in the app).
// Controls which modules a client can reach during a walkthrough. State lives
// in localStorage and syncs across tabs, so this can stay open on a second
// screen while the demo runs.
export function DemoControlPage() {
  const {
    flags,
    isEnabled,
    setFlag,
    setAll,
    reset,
    publish,
    revertToPublished,
    sync,
    dirty,
    publishing,
    lastPublishedAt,
    scope,
  } = useFeatureFlags()

  const activeCount = DEMO_MODULES.filter((mod) => isEnabled(mod.id)).length

  return (
    <div className="min-h-screen bg-background-default px-20 py-32 lg:px-48">
      <div className="mx-auto max-w-[860px]">
        <header className="flex flex-wrap items-end justify-between gap-16 border-b border-border-subtle pb-24">
          <div>
            {/* Ahead of the panel below, because the first thing to know about
                this console is which site's scope it publishes. */}
            <div className="flex flex-wrap items-center gap-10">
              <p className="text-style-caption uppercase tracking-widest text-text-secondary">Presenter console</p>
              <BuildBadge />
            </div>
            <h1 className="text-style-headline mt-4 text-text-primary">Demo scope</h1>

            <p className="text-style-body-small mt-8 max-w-[560px] text-text-secondary">
              Choose what the client can reach in today’s walkthrough. A module that is off stays visible in the
              navigation but cannot be clicked or opened by URL. {activeCount} of {DEMO_MODULES.length} modules active.
            </p>
            <p className="text-style-caption mt-8 max-w-[560px] text-text-secondary">
              This console is a presentation aid — it is not part of the product and would not ship. The back office
              below <em>is</em> part of the product: it is a feature being demonstrated, not a control over the demo.
            </p>

            <div className="text-style-caption mt-12 flex flex-wrap items-center gap-x-10 gap-y-4">
              {sync === 'loading' && <span className="text-text-secondary">Checking shared config…</span>}
              {sync === 'synced' && (
                <>
                  <span className="inline-flex items-center gap-4 text-success-600">
                    <span className="size-6 rounded-full bg-success-600" />
                    Shared config connected
                  </span>
                  <span className="text-text-secondary">
                    {dirty
                      ? 'You have unpublished changes — only this browser sees them.'
                      : 'Everyone opening the site sees this scope.'}
                  </span>
                  {lastPublishedAt && (
                    <span className="text-text-secondary">
                      Last published {new Date(lastPublishedAt).toLocaleTimeString()}
                    </span>
                  )}
                  {/* Staging and production keep separate flag sets, so
                      "everyone" means everyone on *this* site. Name the key
                      the server is actually writing rather than leave it to
                      be inferred from the URL. */}
                  {scope && <span className="font-mono text-text-secondary">{scope}</span>}
                </>
              )}
              {sync === 'local-only' && (
                <span className="inline-flex items-center gap-4 text-text-secondary">
                  <CloudOff size={13} />
                  This browser only — connect a KV store in Vercel to share the scope across devices.
                </span>
              )}
              {sync === 'error' && <span className="text-danger-600">Publish failed — changes stayed local.</span>}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-8">
            {dirty && (
              <button
                type="button"
                onClick={revertToPublished}
                className="text-style-label flex items-center gap-6 rounded-full border border-border-subtle px-16 py-8 text-text-primary hover:bg-background-elevated"
              >
                <Undo2 size={14} />
                Discard changes
              </button>
            )}
            <button
              type="button"
              onClick={() => void publish()}
              disabled={publishing || sync === 'local-only'}
              title={sync === 'local-only' ? 'No shared store connected — see the note below' : undefined}
              className="text-style-label flex items-center gap-6 rounded-full bg-icon-strong px-16 py-8 text-text-inverse disabled:opacity-40"
            >
              <CloudUpload size={14} />
              {publishing ? 'Publishing…' : dirty ? 'Publish for everyone' : 'Published'}
            </button>
            <button
              type="button"
              onClick={() => setAll(true)}
              className="text-style-label rounded-full border border-border-subtle px-16 py-8 text-text-primary hover:bg-background-elevated"
            >
              Enable all
            </button>
            <button
              type="button"
              onClick={() => setAll(false)}
              className="text-style-label rounded-full border border-border-subtle px-16 py-8 text-text-primary hover:bg-background-elevated"
            >
              Disable all
            </button>
            <button
              type="button"
              onClick={reset}
              className="text-style-label flex items-center gap-6 rounded-full border border-border-subtle px-16 py-8 text-text-primary hover:bg-background-elevated"
            >
              <RotateCcw size={14} />
              Reset
            </button>
            <Link
              to="/admin"
              className="text-style-label flex items-center gap-6 rounded-full border border-border-subtle px-16 py-8 text-text-primary hover:bg-background-elevated"
            >
              Open back office
              <ExternalLink size={14} />
            </Link>
            <Link
              to="/home"
              className="text-style-label flex items-center gap-6 rounded-full bg-brand-default px-16 py-8 text-text-strong"
            >
              Open app
              <ExternalLink size={14} />
            </Link>
          </div>
        </header>

        {/* First thing under the header, before any switch: what is running.
            Every question below it is meaningless if the page itself is stale. */}
        <div className="mt-24">
          <BuildStamp />
        </div>

        <SiteLockCard />

        <AnnotationsCard />

        <InsightsCard />

        <IconSetCard />
        <Network3DCard />

        {(['consumer', 'admin'] as ModuleKind[]).map((kind) => (
        <section key={kind} className="mt-24 flex flex-col gap-12">
          <div className="flex items-baseline gap-8">
            <h2 className="text-style-body font-semibold text-text-primary">
              {kind === 'consumer' ? 'Consumer app' : 'Back office'}
            </h2>
            <span className="text-style-caption text-text-secondary">
              {kind === 'consumer'
                ? 'What an end user sees.'
                : 'The operator admin at /admin — a product feature, shown like any other screen.'}
            </span>
          </div>
          {DEMO_MODULES.filter((m) => m.kind === kind).map((mod) => {
            const on = flags[mod.id] !== false
            return (
              <div
                key={mod.id}
                className={`rounded-16 border border-border-subtle bg-surface-default p-20 transition-opacity ${
                  on ? '' : 'opacity-60'
                }`}
              >
                <div className="flex items-start justify-between gap-16">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-8">
                      <h2 className="text-style-body font-semibold text-text-primary">{mod.label}</h2>
                      {mod.route && (
                        <code className="text-style-caption rounded-full bg-background-elevated px-8 py-2 text-text-secondary">
                          {mod.route}
                        </code>
                      )}
                      {!mod.built && (
                        <span className="text-style-caption rounded-full bg-background-elevated px-8 py-2 text-text-secondary">
                          not built
                        </span>
                      )}
                    </div>
                    <p className="text-style-body-small mt-4 text-text-secondary">{mod.description}</p>
                  </div>
                  <Toggle checked={on} onChange={(value) => setFlag(mod.id, value)} label={`Enable ${mod.label}`} />
                </div>

                {mod.features && (
                  <div className="mt-16 flex flex-col gap-2 border-t border-border-subtle pt-16">
                    {mod.features.map((feature) => {
                      const key = `${mod.id}.${feature.id}`
                      return (
                        <div
                          key={key}
                          className={`flex items-center justify-between gap-16 rounded-12 px-12 py-10 ${
                            on ? '' : 'pointer-events-none opacity-50'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-style-body-small text-text-primary">{feature.label}</p>
                            <p className="text-style-caption text-text-secondary">{feature.description}</p>
                          </div>
                          <Toggle
                            checked={flags[key] !== false}
                            onChange={(value) => setFlag(key, value)}
                            label={`Enable ${feature.label}`}
                          />
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </section>
        ))}

        <p className="text-style-caption mt-24 text-text-secondary">
          This page is unlisted — reachable only at <code>/__demo</code>. It is a presentation aid, not access control:
          the endpoint behind Publish is unauthenticated, so anyone who knows this URL can change what the demo shows.
          Fine for a walkthrough; put it behind auth before it guards anything that matters.
        </p>
      </div>
    </div>
  )
}

/**
 * The one switch here that changes what a stranger sees, so it gets its own
 * card rather than a row among thirty module toggles.
 */
function SiteLockCard() {
  const { flags, setFlag, dirty } = useFeatureFlags()
  const locked = flags[SITE_LOCK_FLAG] !== false

  return (
    <section className="mt-24 rounded-16 border border-border-subtle bg-surface-default p-16">
      <div className="flex flex-wrap items-start justify-between gap-16">
        <div className="flex min-w-0 gap-12">
          <span
            className={`flex size-36 shrink-0 items-center justify-center rounded-full ${
              locked ? 'bg-brand-default text-text-strong' : 'bg-background-elevated text-icon-default'
            }`}
          >
            {locked ? <Lock size={17} /> : <Unlock size={17} />}
          </span>
          <div className="min-w-0">
            <h2 className="text-style-body font-semibold text-text-primary">
              Password in front of the site
            </h2>
            <p className="text-style-body-small mt-2 text-text-secondary">
              {locked
                ? 'Everyone hits a password before they see the app. This console stays open, so you cannot shut yourself out of it.'
                : 'Anyone with the link walks straight in.'}{' '}
              The password is{' '}
              <code className="rounded-4 bg-background-elevated px-6 py-1">{SITE_PASSWORD}</code>.
            </p>
          </div>
        </div>

        <Toggle
          checked={locked}
          onChange={(next) => {
            // Switching the lock on would otherwise eject whoever just did it
            // straight to the password screen. They are in this console, so
            // they have the password; remember them and let them carry on.
            if (next) rememberUnlock()
            setFlag(SITE_LOCK_FLAG, next)
          }}
          label="Password in front of the site"
        />
      </div>

      <p className="text-style-caption mt-12 text-text-secondary">
        {dirty
          ? 'Changed here but not published — visitors still get the last published setting. Press Publish for everyone above.'
          : 'This is not security. The check runs in the browser and the password ships in the JavaScript, so treat it as a “do not wander in”, never as protection.'}
      </p>

      <button
        type="button"
        onClick={() => {
          forgetUnlock()
          window.location.reload()
        }}
        className="text-style-label mt-12 rounded-full border border-border-subtle px-16 py-8 text-text-primary hover:bg-background-elevated"
      >
        Forget this browser
      </button>
    </section>
  )
}

/**
 * The review overlay (src/demo/annotations/). A tool for whoever is giving or
 * reviewing the demo, like the lock — so its own card, not a module row, and
 * Enable all / Disable all leave it alone.
 */
function AnnotationsCard() {
  const { flags, setFlag, dirty } = useFeatureFlags()
  const on = flags[ANNOTATIONS_FLAG] === true

  return (
    <section className="mt-16 rounded-16 border border-border-subtle bg-surface-default p-16">
      <div className="flex flex-wrap items-start justify-between gap-16">
        <div className="flex min-w-0 gap-12">
          <span
            className={`flex size-36 shrink-0 items-center justify-center rounded-full ${
              on ? 'bg-brand-default text-text-strong' : 'bg-background-elevated text-icon-default'
            }`}
          >
            <PencilLine size={17} />
          </span>
          <div className="min-w-0">
            <h2 className="text-style-body font-semibold text-text-primary">Review annotations</h2>
            <p className="text-style-body-small mt-2 text-text-secondary">
              {on
                ? `On the mobile web layout — any window narrower than ${MOBILE_WEB_BREAKPOINT}px — a small pen button floats over every screen. Pin numbered notes anywhere, drag them, save them to a .txt and open one back; a note in the list takes you to its screen.`
                : 'Off — nobody sees the annotation button.'}
            </p>
          </div>
        </div>

        <Toggle
          checked={on}
          onChange={(next) => setFlag(ANNOTATIONS_FLAG, next)}
          label="Review annotations"
        />
      </div>

      <p className="text-style-caption mt-12 text-text-secondary">
        {dirty
          ? 'Changed here but not published — only this browser sees it. Press Publish for everyone above.'
          : `Never shown at ${MOBILE_WEB_BREAKPOINT}px and wider, nor on this console. Notes stay in each reviewer’s browser; the .txt is how they travel.`}
      </p>
    </section>
  )
}

function InsightsCard() {
  const { flags, setFlag, dirty } = useFeatureFlags()
  const on = flags[CLICKS_FLAG] !== false

  return (
    <section className="mt-16 rounded-16 border border-border-subtle bg-surface-default p-16">
      <div className="flex flex-wrap items-start justify-between gap-16">
        <div className="flex min-w-0 gap-12">
          <span
            className={`flex size-36 shrink-0 items-center justify-center rounded-full ${
              on ? 'bg-brand-default text-text-strong' : 'bg-background-elevated text-icon-default'
            }`}
          >
            <MousePointerClick size={17} />
          </span>
          <div className="min-w-0">
            <h2 className="text-style-body font-semibold text-text-primary">Click insights</h2>
            <p className="text-style-body-small mt-2 text-text-secondary">
              {on
                ? 'Recording anonymous taps and screen-to-screen moves on this deployment — no typed text, no names. Read them back as top taps, paths and a heatmap over the real screen.'
                : 'Off — nothing is recorded.'}
            </p>
            <Link to="/__demo/insights" className="text-style-body-small mt-8 inline-flex items-center gap-6 font-medium text-text-brand">
              Open click insights <ExternalLink size={13} />
            </Link>
          </div>
        </div>
        <Toggle checked={on} onChange={(next) => setFlag(CLICKS_FLAG, next)} label="Click insights" />
      </div>
      {dirty && (
        <p className="text-style-caption mt-12 text-text-secondary">
          Changed here but not published — only this browser follows it. Press Publish for everyone above.
        </p>
      )}
    </section>
  )
}

function Network3DCard() {
  const { flags, setFlag, dirty } = useFeatureFlags()
  const on = flags[NETWORK3D_FLAG] === true
  const motion = flags[NETWORK3D_MOTION_FLAG] !== false

  return (
    <section className="mt-16 rounded-16 border border-border-subtle bg-surface-default p-16">
      <div className="flex flex-wrap items-start justify-between gap-16">
        <div className="flex min-w-0 gap-12">
          <span
            className={`flex size-36 shrink-0 items-center justify-center rounded-full ${
              on ? 'bg-brand-default text-text-strong' : 'bg-background-elevated text-icon-default'
            }`}
          >
            <Box size={17} />
          </span>
          <div className="min-w-0">
            <h2 className="text-style-body font-semibold text-text-primary">3D network</h2>
            <p className="text-style-body-small mt-2 text-text-secondary">
              {on
                ? 'Home’s closing artwork (the figure among the orange nodes) is a live Three.js scene instead of the PNG — same positions, same colours, now with depth.'
                : 'Hidden — Home shows the original PNG. Switch on to see the Three.js version in its place.'}
            </p>
            <Link to="/home" className="text-style-body-small mt-8 inline-flex items-center gap-6 font-medium text-text-brand">
              Open Home (bottom of the page) <ExternalLink size={13} />
            </Link>
          </div>
        </div>
        <Toggle checked={on} onChange={(next) => setFlag(NETWORK3D_FLAG, next)} label="3D network" />
      </div>
      {on && (
        <div className="mt-12 flex items-center justify-between gap-16 rounded-12 bg-background-elevated px-12 py-10">
          <div className="min-w-0">
            <p className="text-style-body-small font-medium text-text-primary">Motion</p>
            <p className="text-style-caption text-text-secondary">
              {motion
                ? 'Slow orbit that follows the pointer, dashes flowing to the figure, halos breathing. Pauses off-screen and for reduced-motion users.'
                : 'Held still at its rest pose — looks exactly like the PNG.'}
            </p>
          </div>
          <Toggle checked={motion} onChange={(next) => setFlag(NETWORK3D_MOTION_FLAG, next)} label="3D network motion" />
        </div>
      )}
      {dirty && (
        <p className="text-style-caption mt-12 text-text-secondary">
          Changed here but not published — only this browser follows it. Press Publish for everyone above.
        </p>
      )}
    </section>
  )
}
