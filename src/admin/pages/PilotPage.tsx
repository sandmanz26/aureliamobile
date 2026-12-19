import {
  Ban,
  CalendarDays,
  CircleCheck,
  CircleSlash,
  ClipboardCheck,
  Copy,
  Download,
  FileText,
  KeyRound,
  Lock,
  Plus,
  Scale,
  ShieldAlert,
  Sigma,
  Target,
  Ticket,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { PageHeader } from '../components/ui'
import { fetchPilotAdmin, pilotAdminCommand, pilotKeys, type PilotData } from '../../api/pilot'
import { HttpError } from '../../lib/http'
import { readString, removeKey, writeString } from '../../lib/storage'
import { PILOT_PLAN, exportJson, feedLearning, pilotStats, weightLine } from '../data/pilot/pilot'
import { Big } from './SimulationScore'
import { InfoTip } from './SimulationInfoTip'

/**
 * Admin → Wellness model → Real check-in pilot (U317, J424; staging only, RELEASES.checkinPilot). Invite codes, what
 * came in (pseudonymous ids only), the export in the simulator's shape, the learning loop run read-only on the real
 * check-ins, and the pre-registered plan. Every read needs the pilot admin token: it is asked for here, kept only in
 * sessionStorage (gone when the tab closes) and sent as a header; it is never in the bundle.
 */

const HEAD = 'flex items-center gap-6 text-11 font-semibold uppercase tracking-[0.08em] text-adm-muted'
const CARD = 'rounded-8 border border-adm-line bg-adm-surface px-12 py-10'
const BTN = 'inline-flex h-32 items-center gap-6 rounded-6 border border-adm-line bg-adm-surface px-10 text-12 font-medium text-adm-ink hover:bg-adm-hover disabled:opacity-50'
const TOKEN_KEY = 'aurelia.pilot.adminToken'

const pct = (x: number | null) => (x === null ? '–' : `${Math.round(x * 100)}%`)

function Section({ icon: Icon, title, tip, children, id }: { icon: LucideIcon; title: string; tip: string; children: ReactNode; id: string }) {
  return (
    <section aria-label={title} className="min-w-0" data-pilot-section={id}>
      <h2 className={HEAD}><Icon size={12} aria-hidden="true" /> {title}<InfoTip label={title}>{tip}</InfoTip></h2>
      <div className="mt-8">{children}</div>
    </section>
  )
}

function PlanCard() {
  const P = PILOT_PLAN
  const rows: { icon: LucideIcon; label: string; value: string; tip: string }[] = [
    { icon: Target, label: 'Goal', value: 'Real responses replace A-resp', tip: 'Replace the simulator’s assumed reactions (A-resp) with real check-ins, and learn which lead AKPs help whom.' },
    { icon: Users, label: 'Size', value: `${P.people.min}–${P.people.max} people · ${P.weeks.min}–${P.weeks.max} weeks`, tip: 'The internal team and friends first, by invite only. About 4 chapters a week gives 150–300 check-ins.' },
    { icon: Scale, label: 'Enough to rank', value: `${P.rank.checkins} check-ins · ${P.rank.people} people · ${P.rank.days} days`, tip: `Answered check-ins with a known lead AKP, from at least ${P.rank.people} people with ${P.rank.perPerson}+ each, at least ${P.rank.days} days after the first consent. A lead AKP is ranked only with ${P.perLead.checkins}+ check-ins from ${P.perLead.people}+ people.` },
    { icon: Sigma, label: 'Felt better', value: `More up than down · p < ${P.p}`, tip: 'The Simulation Board’s rule on felt mood: more check-ins up than down, median above 0, sign test p < 0.1. Same for worse.' },
    { icon: ShieldAlert, label: 'Stop rules', value: `${P.stop.length} written`, tip: P.stop.join(' ') },
  ]
  return (
    <section aria-label="Pilot plan" className={CARD} data-pilot-plan="">
      <p className={HEAD}><FileText size={12} aria-hidden="true" /> Pre-registered plan<InfoTip label="Pre-registered plan">Written and committed before any pilot data existed ({P.registered}). The numbers here are read from the same constants the page uses. Full plan: {P.doc}.</InfoTip><span className="ml-auto rounded-full bg-adm-good/20 px-8 py-1 normal-case tracking-normal text-adm-good-ink">Registered before data</span></p>
      <ul className="mt-8 grid gap-8 sm:grid-cols-2 xl:grid-cols-5">
        {rows.map((r) => (
          <li key={r.label} className="min-w-0 rounded-6 bg-adm-hover px-10 py-8">
            <p className="flex items-center gap-6 text-11 text-adm-muted"><r.icon size={12} aria-hidden="true" />{r.label}<InfoTip label={r.label}>{r.tip}</InfoTip></p>
            <p className="mt-2 text-13 font-semibold text-adm-ink">{r.value}</p>
          </li>
        ))}
      </ul>
      <p className="mt-8 break-words text-11 text-adm-muted">{P.doc}</p>
    </section>
  )
}

function TokenForm({ onToken, error }: { onToken: (t: string) => void; error: string | null }) {
  const [value, setValue] = useState('')
  function submit(e: FormEvent) {
    e.preventDefault()
    if (value.trim()) onToken(value.trim())
  }
  return (
    <form onSubmit={submit} className={`${CARD} max-w-[560px]`} data-pilot-token-form="">
      <p className={HEAD}><Lock size={12} aria-hidden="true" /> Pilot admin token<InfoTip label="Pilot admin token">The pilot’s data is health-adjacent and /admin has no sign-in, so every read needs this token. It is checked on the server against PILOT_ADMIN_TOKEN, kept only in this tab (sessionStorage) and never built into the app.</InfoTip></p>
      <div className="mt-8 flex flex-wrap gap-8">
        <input type="password" autoComplete="off" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Paste the token" aria-label="Pilot admin token" className="h-32 min-w-0 flex-1 rounded-6 border border-adm-line bg-adm-surface px-10 text-13 text-adm-ink" />
        <button type="submit" className={BTN}><KeyRound size={13} aria-hidden="true" /> Unlock</button>
      </div>
      {error && <p role="alert" className="mt-6 text-12 text-adm-critical-ink" data-pilot-token-error="">{error}</p>}
    </form>
  )
}

function NotConfigured({ kv, token, production }: { kv?: boolean; token?: boolean; production?: boolean }) {
  const item = (ok: boolean | undefined, label: string) => (
    <li className="flex items-center gap-6 text-12 text-adm-ink">{ok ? <CircleCheck size={13} className="text-adm-good-ink" aria-hidden="true" /> : <CircleSlash size={13} className="text-adm-critical-ink" aria-hidden="true" />}{label}</li>
  )
  return (
    <div className={`${CARD} max-w-[560px]`} data-pilot-not-configured="">
      <p className={HEAD}><Ban size={12} aria-hidden="true" /> Not configured on this site<InfoTip label="Not configured">The endpoint stores nothing and reads nothing until the staging Vercel project has a KV store and a PILOT_ADMIN_TOKEN of at least 24 characters. It never runs on production.</InfoTip></p>
      <ul className="mt-8 space-y-4">
        {item(kv, 'KV store (KV_REST_API_URL, KV_REST_API_TOKEN)')}
        {item(token, 'PILOT_ADMIN_TOKEN (24+ characters)')}
        {item(production === false || production === undefined ? true : false, 'Not production')}
      </ul>
    </div>
  )
}

function Bars({ rows, max }: { rows: { key: string; label: string; value: number }[]; max: number }) {
  return (
    <ul className="space-y-4">
      {rows.map((r) => (
        <li key={r.key} className="grid grid-cols-[72px_1fr_32px] items-center gap-8 text-12">
          <span className="truncate text-adm-ink-2">{r.label}</span>
          <span className="h-8 overflow-hidden rounded-full bg-adm-hover"><span className="block h-full rounded-full bg-adm-s1" style={{ width: `${max ? (r.value / max) * 100 : 0}%` }} /></span>
          <span className="text-right tabular-nums text-adm-ink">{r.value}</span>
        </li>
      ))}
    </ul>
  )
}

function Progress({ label, value, goal }: { label: string; value: number; goal: number }) {
  const done = value >= goal
  return (
    <li className="min-w-0">
      <p className="flex items-baseline justify-between gap-8 text-12"><span className="text-adm-ink-2">{label}</span><span className={`tabular-nums ${done ? 'text-adm-good-ink' : 'text-adm-ink'}`}>{value} / {goal}</span></p>
      <span className="mt-4 block h-6 overflow-hidden rounded-full bg-adm-hover"><span className={`block h-full rounded-full ${done ? 'bg-adm-good' : 'bg-adm-warning'}`} style={{ width: `${Math.min(100, (value / goal) * 100)}%` }} /></span>
    </li>
  )
}

function Codes({ data, token }: { data: PilotData; token: string }) {
  const qc = useQueryClient()
  const [label, setLabel] = useState('')
  const [copied, setCopied] = useState<string | null>(null)
  const stats = useMemo(() => pilotStats(data), [data])
  const run = useMutation({
    mutationFn: (body: Parameters<typeof pilotAdminCommand>[1]) => pilotAdminCommand(token, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['pilot', 'admin'] }),
  })
  const link = (code: string) => `${window.location.origin}/pilot?code=${code}`
  return (
    <div className={CARD} data-pilot-codes="">
      <form
        className="flex flex-wrap gap-8"
        onSubmit={(e) => {
          e.preventDefault()
          run.mutate({ admin: 'create-code', ...(label.trim() ? { label: label.trim() } : {}) })
          setLabel('')
        }}
      >
        <input value={label} onChange={(e) => setLabel(e.target.value.slice(0, 40))} placeholder="Batch label, no names (optional)" aria-label="Batch label" className="h-32 min-w-0 flex-1 rounded-6 border border-adm-line bg-adm-surface px-10 text-13 text-adm-ink" />
        <button type="submit" className={BTN} disabled={run.isPending} data-pilot-new-code=""><Plus size={13} aria-hidden="true" /> New code</button>
      </form>
      {run.isError && <p role="alert" className="mt-6 text-12 text-adm-critical-ink">{run.error instanceof Error ? run.error.message : 'Failed'}</p>}
      {stats.perCode.length === 0 ? (
        <p className="mt-8 text-12 text-adm-muted">No codes yet.</p>
      ) : (
        <ul className="mt-8 divide-y divide-adm-line">
          {stats.perCode.map((c) => (
            <li key={c.code} className="flex flex-wrap items-center gap-8 py-6 text-12" data-pilot-code={c.code}>
              <span className={`font-mono text-13 ${c.revoked ? 'text-adm-muted line-through' : 'text-adm-ink'}`}>{c.code}</span>
              {c.label && <span className="truncate text-adm-ink-2">{c.label}</span>}
              <span className="text-adm-muted">{c.people} joined</span>
              <span className="ml-auto flex gap-6">
                {!c.revoked && (
                  <button type="button" className={BTN} onClick={() => { void navigator.clipboard?.writeText(link(c.code)); setCopied(c.code) }} aria-label={`Copy invite link for ${c.code}`}>
                    <Copy size={13} aria-hidden="true" /> {copied === c.code ? 'Copied' : 'Link'}
                  </button>
                )}
                {c.revoked ? (
                  <span className="inline-flex h-32 items-center rounded-full bg-adm-hover px-8 text-11 text-adm-muted">Revoked</span>
                ) : (
                  <button type="button" className={BTN} disabled={run.isPending} onClick={() => run.mutate({ admin: 'revoke-code', code: c.code })} aria-label={`Revoke ${c.code}`}>
                    <Ban size={13} aria-hidden="true" /> Revoke
                  </button>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Dashboard({ data, token }: { data: PilotData; token: string }) {
  const s = useMemo(() => pilotStats(data), [data])
  const feed = useMemo(() => feedLearning(data), [data])
  const days = s.perDay.slice(-28)
  const maxDay = Math.max(1, ...days.map((d) => d.checkins))
  const fmtMax = Math.max(1, s.formats.face, s.formats.word, s.formats.number)

  function download() {
    const blob = new Blob([JSON.stringify(exportJson(data), null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pilot-export-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className="space-y-20">
      <div className="grid grid-cols-2 gap-8 xl:grid-cols-4" data-pilot-stats="">
        <Big icon={Users} label="Participants" value={String(s.participants)} sub={`${s.started} started · ${s.active7} active 7 d`} tip="Pseudonymous ids that gave consent. Started = played a chapter. Active = did something in the last 7 days." />
        <Big icon={ClipboardCheck} label="Check-ins" value={String(s.checkins)} sub={`${s.chapters} chapters played`} tip="Answered check-ins (before and now), after a chapter." />
        <Big icon={CircleCheck} label="Completion" value={pct(s.completion)} sub="check-ins ÷ chapters" tip="A skipped check-in counts against it." />
        <Big icon={ShieldAlert} label="Safety flags" value={String(s.safety.crisis + s.safety.care)} sub={`${s.safety.crisis} crisis · ${s.safety.care} care`} cls={s.safety.crisis ? 'text-adm-critical-ink' : 'text-adm-ink'} tip="Notes that matched a safety word. The note itself is never stored, only the flag. Any crisis flag: tell the clinical lead the same day (stop rules)." />
      </div>

      <div className="grid gap-16 lg:grid-cols-2">
        <Section icon={CalendarDays} title="Check-ins per day" tip="Last 28 days from the first consent, by the device's time of the check-in." id="per-day">
          <div className={CARD}>
            {days.length === 0 ? <p className="text-12 text-adm-muted">Nothing yet.</p> : (
              <div className="flex h-[96px] items-end gap-2" role="img" aria-label={`Check-ins per day, last ${days.length} days`}>
                {days.map((d) => (
                  <span key={d.date} title={`${d.date}: ${d.checkins} check-ins, ${d.chapters} chapters`} className="min-w-0 flex-1 rounded-t-2 bg-adm-s1" style={{ height: `${Math.max(2, (d.checkins / maxDay) * 100)}%`, opacity: d.checkins ? 1 : 0.2 }} />
                ))}
              </div>
            )}
          </div>
        </Section>
        <Section icon={Ticket} title="Formats used" tip="Face, word or number, rotating face → word → face → word → number, as in the simulator. A face or a word is read as its band's top on 0–10." id="formats">
          <div className={CARD}>
            <Bars max={fmtMax} rows={[{ key: 'face', label: 'Face', value: s.formats.face }, { key: 'word', label: 'Word', value: s.formats.word }, { key: 'number', label: 'Number', value: s.formats.number }]} />
            <p className="mt-6 text-11 text-adm-muted">{s.notes} notes kept</p>
          </div>
        </Section>
      </div>

      <Section icon={Target} title="Board metrics, real" tip="The Simulation Board’s metrics where a 3–4 week pilot can measure them; names and targets from the brain’s metric registry. Felt better uses the board’s verdict rule (sign test, p < 0.1)." id="metrics">
        <ul className="grid grid-cols-2 gap-8 xl:grid-cols-4">
          {s.metrics.map((m) => (
            <li key={m.id} className={`${CARD} min-w-0`}>
              <p className="truncate text-11 text-adm-muted">{m.label}</p>
              <p className="mt-4 flex items-baseline gap-6"><span className="text-[22px] font-semibold leading-none tabular-nums text-adm-ink">{m.id === 'chapters-week' ? (m.value ?? '–') : pct(m.value)}</span>{m.target !== null && <span className="text-11 text-adm-muted">target {m.id === 'chapters-week' ? m.target : pct(m.target)}</span>}</p>
              <p className="mt-4 truncate text-11 text-adm-ink-2">{m.n}</p>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-12 text-adm-ink" data-pilot-felt={s.felt.verdict}>
          Felt: {s.felt.up} up · {s.felt.down} down · {s.felt.same} same · p {s.felt.p < 0.001 ? '< 0.001' : s.felt.p} → <b>{s.felt.verdict === 'none' ? 'no check-ins yet' : s.felt.verdict === 'early' ? `read from ${PILOT_PLAN.feltFrom} check-ins` : s.felt.verdict === 'unclear' ? 'not clear yet' : `felt ${s.felt.verdict}`}</b>
        </p>
      </Section>

      <Section icon={Scale} title="Feed to learning loop" tip="The board’s learning loop (lead-only credit, Beta weights, Thompson sampling) run read-only on the real check-ins. Nothing here reaches the app. The pilot sees only chapters played, not offers skipped, so the next-play part of the credit can only add." id="learning">
        <div className={CARD} data-pilot-feed={feed.met.all ? 'ranked' : 'too-few'}>
          <p className="text-14 font-semibold text-adm-ink" data-pilot-n="">{feed.line}</p>
          <ul className="mt-8 grid gap-10 sm:grid-cols-3">
            <Progress label="Check-ins, known lead" value={feed.n} goal={PILOT_PLAN.rank.checkins} />
            <Progress label={`People with ${PILOT_PLAN.rank.perPerson}+`} value={feed.people} goal={PILOT_PLAN.rank.people} />
            <Progress label="Days since first consent" value={feed.days} goal={PILOT_PLAN.rank.days} />
          </ul>
          {feed.leads.length > 0 && (
            <div className="mt-12 overflow-x-auto">
              <table className="w-full min-w-[480px] text-12">
                <thead><tr className="text-left text-11 text-adm-muted"><th className="py-4 font-medium">Lead AKP</th><th className="font-medium">StateFlip</th><th className="text-right font-medium">Check-ins</th><th className="text-right font-medium">People</th><th className="text-right font-medium">Mean Δ</th><th className="text-right font-medium">Weight</th></tr></thead>
                <tbody>
                  {feed.leads.map((l) => (
                    <tr key={l.id} className="border-t border-adm-line" data-pilot-lead={l.id}>
                      <td className="py-4 text-adm-ink">{l.id}</td>
                      <td className="text-adm-ink-2">{l.flips.join(', ')}</td>
                      <td className="text-right tabular-nums">{l.checkins}</td>
                      <td className="text-right tabular-nums">{l.people}</td>
                      <td className="text-right tabular-nums">{l.meanDelta > 0 ? '+' : ''}{l.meanDelta}</td>
                      <td className="text-right tabular-nums">{l.row ? <span title={weightLine(l.row)}>{l.row.weight}</span> : <span className="text-adm-muted">too few</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {feed.draws.length > 0 && (
            <ul className="mt-10 space-y-4 text-12" data-pilot-draws="">
              {feed.draws.map((d) => <li key={d.flip} className="text-adm-ink-2">If it chose now · {d.flip}: <b className="text-adm-ink">{d.pick}</b> (one seeded Thompson draw among {d.draws.length})</li>)}
            </ul>
          )}
          <p className="mt-10 flex flex-wrap items-center gap-6 text-12 text-adm-ink-2" data-pilot-aresp="">
            A-resp assumed a person × AKP spread of ±{feed.aResp.assumedSd} mood points (sd).
            Real: {feed.aResp.realSd === null ? `not enough yet (${feed.aResp.pairs} person × AKP pairs with 2+ check-ins; 5 needed)` : `±${feed.aResp.realSd} from ${feed.aResp.pairs} pairs`}.
            <InfoTip label="A-resp">The simulator’s assumption A-resp gives each person a fixed reaction to each lead AKP (half shared, half their own) that moves mood by up to 1.5 points. The real spread of person × lead mean mood changes is what replaces it. The app keeps one lead per plan layer, so a lead is confounded with the chapter number: this is a direction, not a causal ranking.</InfoTip>
          </p>
        </div>
      </Section>

      <div className="grid gap-16 lg:grid-cols-2">
        <Section icon={Ticket} title="Invite codes" tip="Codes are made on the server. A link is /pilot?code=…; revoking stops new joins and new check-ins on that code, and keeps what came in. Labels are for batches, never names." id="codes">
          <Codes data={data} token={token} />
        </Section>
        <Section icon={Download} title="Export" tip="Every participant in the simulator’s persona and chapter shape, pseudonymous ids only, so the generators and the board can read real data like a simulated iteration." id="export">
          <div className={CARD}>
            <p className="text-12 text-adm-ink-2">{s.participants} participants · {s.checkins} check-ins · {data.deleted} deleted on request{s.dropped ? ` · ${s.dropped} malformed rows left out` : ''}</p>
            <button type="button" className={`${BTN} mt-8`} onClick={download} data-pilot-export=""><Download size={13} aria-hidden="true" /> Download JSON</button>
          </div>
        </Section>
      </div>
    </div>
  )
}

export function PilotPage() {
  const [token, setToken] = useState(() => readString(TOKEN_KEY, 'session') ?? '')
  // A new try per token entered (the token itself never goes into a query key).
  const [attempt, setAttempt] = useState(0)
  const query = useQuery({
    queryKey: pilotKeys.admin(attempt),
    queryFn: ({ signal }) => fetchPilotAdmin(token, signal),
    retry: false,
    meta: { reportErrors: false },
  })
  const status = query.error instanceof HttpError ? query.error.status : null

  function saveToken(t: string) {
    writeString(TOKEN_KEY, t, 'session')
    setToken(t)
    setAttempt((n) => n + 1)
  }
  function forget() {
    removeKey(TOKEN_KEY, 'session')
    setToken('')
    setAttempt((n) => n + 1)
  }

  const d = query.data
  return (
    <div className="space-y-20" data-pilot-admin="">
      <PageHeader
        title="Real check-in pilot"
        eyebrow="Wellness model"
        description="Real people, real check-ins, by invite only, on staging. Pseudonymous ids only."
        actions={token && d?.configured ? <button type="button" onClick={forget} className={BTN}><Lock size={13} aria-hidden="true" /> Forget token</button> : undefined}
      />
      <PlanCard />
      {query.isPending ? (
        <p className="text-12 text-adm-muted">Loading…</p>
      ) : d && !d.configured ? (
        <NotConfigured kv={d.kv} token={d.token} production={d.production} />
      ) : d && d.configured ? (
        <Dashboard data={d} token={token} />
      ) : status === 401 || status === 429 ? (
        <TokenForm onToken={saveToken} error={token ? (status === 429 ? 'Too many tries. Wait a minute.' : 'That token was not accepted.') : null} />
      ) : (
        <p role="alert" className="flex items-center gap-6 text-12 text-adm-critical-ink"><CircleSlash size={13} aria-hidden="true" /> Couldn’t reach /api/pilot{query.error instanceof Error ? `: ${query.error.message}` : ''}.</p>
      )}
    </div>
  )
}
