import type { LucideIcon } from 'lucide-react'
import { CalendarDays, ChevronRight, CloudSun, Dumbbell, HeartPulse, ListChecks, MessagesSquare, Smartphone, Watch } from 'lucide-react'
import { useState } from 'react'
import { z } from 'zod'
import { CONSENT_STATES, transition, type ConsentMap, type ConsentState } from '../admin/data/dataConsent'
import { LEGACY_SOURCE, PRIVACY_PROMISE, appSources, isNativeOnly, type DataSource, type SourceCategory } from '../admin/data/sourceRegistry'
import { readSources } from '../lib/sourceSync'
import { onboardingAnswers } from '../lib/onboarding'
import { readJson, writeJson } from '../lib/storage'
import { SectionHeaderV13 } from '../v13/SectionHeaderV13'

/**
 * Design v15 (U299): Progress → Data sources read from the AI brain's source
 * registry (src/admin/data/sourceRegistry.ts). The brief's approved sources in
 * its priority; Apple Health and Health Connect say they are connected in the
 * Aurelia app (no fake web connect); the prototype's existing extras stay,
 * labelled; removed sources are never shown. v13–v14 keep DataSourcesV13.
 */
const CATEGORY_ICON: Record<SourceCategory, LucideIcon> = {
  'wearable-hub': HeartPulse,
  wearable: Watch,
  training: Dumbbell,
  productivity: ListChecks,
  calendar: CalendarDays,
  environment: CloudSun,
  internal: MessagesSquare,
}

const KEY = 'aurelia.sources.v15'
const schema = z.record(z.string(), z.enum(CONSENT_STATES))

/** First visit: what v6–v14 had connected on this device, mapped to the registry (Apple Watch → Apple Health). */
function initialConsent(): ConsentMap {
  const stored = readJson<ConsentMap | null>(KEY, schema.nullable(), null)
  if (stored) return stored
  const legacy = readSources(onboardingAnswers()?.wearable)
  const out: ConsentMap = {}
  for (const [id, synced] of Object.entries(legacy)) {
    const to = LEGACY_SOURCE[id]
    if (to && synced !== null && !isNativeOnly({ platform: appSources().find((s) => s.id === to)?.platform ?? 'internal' })) out[to] = 'connected'
  }
  return out
}

function Row({ source, state, onToggle }: { source: DataSource; state: ConsentState; onToggle: () => void }) {
  const Icon = CATEGORY_ICON[source.category]
  const native = isNativeOnly(source)
  const on = state === 'connected'
  const status = native ? 'Available in the Aurelia app' : state === 'paused' ? 'Paused' : on ? 'Connected' : source.data
  return (
    <li data-source={source.id} data-source-state={native ? 'native' : state} className="flex items-center gap-12 px-14 py-12">
      <span aria-hidden="true" className="flex size-34 shrink-0 items-center justify-center rounded-12 bg-[#FFF1DB] text-[#8A4B00]">
        <Icon size={17} strokeWidth={2} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-6 truncate text-[15px] font-medium text-text-primary">
          {source.name}
          {source.status === 'existing' && <span className="rounded-full bg-[#F3EDE4] px-6 py-1 text-[10px] font-semibold text-text-secondary">Existing</span>}
        </p>
        <p className={`text-[12px] leading-[17px] ${on ? 'text-[#2F7A33]' : state === 'paused' ? 'text-[#A85F08]' : 'text-text-secondary'}`}>{status}</p>
      </div>
      {native ? (
        <Smartphone size={16} className="shrink-0 text-text-secondary" aria-label={`${source.name}: connect it in the Aurelia app`} />
      ) : (
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label={on ? `Pause ${source.name}` : state === 'paused' ? `Resume ${source.name}` : `Connect ${source.name}`}
          onClick={onToggle}
          className={`u-press relative h-26 w-46 shrink-0 rounded-full transition-colors ${on ? 'bg-[#331B04]' : state === 'paused' ? 'bg-[#EED7B4]' : 'bg-[#E4DDD2]'}`}
        >
          <span aria-hidden="true" className={`absolute top-3 size-20 rounded-full bg-white shadow-sm transition-all ${on ? 'left-23' : 'left-3'}`} />
        </button>
      )}
    </li>
  )
}

export function DataSourcesV15({ onRequest, fromChat = false }: { onRequest: () => void; fromChat?: boolean }) {
  const [consent, setConsent] = useState<ConsentMap>(initialConsent)
  const list = appSources()
  const approved = list.filter((s) => s.status === 'approved')
  const extras = list.filter((s) => s.status === 'existing')

  function toggle(id: string) {
    const cur = consent[id] ?? 'not-connected'
    const next = transition(cur, cur === 'connected' ? 'pause' : cur === 'paused' ? 'resume' : 'connect')
    const map = { ...consent, [id]: next }
    setConsent(map)
    writeJson(KEY, map)
  }

  const section = (label: string, items: DataSource[]) => (
    <section aria-label={label} className="flex flex-col gap-8">
      <h3 className="text-style-label text-text-secondary">{label}</h3>
      <ul className="divide-y divide-[#EFE8DE] overflow-hidden rounded-[20px] border border-[#EAE2D6] bg-surface-default">
        {items.map((s) => <Row key={s.id} source={s} state={consent[s.id] ?? 'not-connected'} onToggle={() => toggle(s.id)} />)}
      </ul>
    </section>
  )

  return (
    <div data-v15-sources className="mt-20 flex flex-col gap-18">
      <SectionHeaderV13 title={fromChat ? 'Choose what Aurelia can read' : 'Your sources'} caption={PRIVACY_PROMISE} />
      {section('Health and activity', approved)}
      {section('Also available', extras)}
      <button
        type="button"
        onClick={onRequest}
        className="u-press flex items-center justify-between rounded-[18px] border border-[#EAE2D6] bg-surface-default px-16 py-12 text-[14px] font-medium text-text-primary"
      >
        Missing an app?
        <ChevronRight size={16} className="text-text-secondary" aria-hidden="true" />
      </button>
    </div>
  )
}
