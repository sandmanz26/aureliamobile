import { useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { DataTable, type Column } from '../../components/DataTable'
import { Drawer } from '../../components/Drawer'
import { VersionTag } from '../../components/VersionTag'
import { Badge } from '../../components/ui'
import { Disclosure } from '../../components/read'
import { SEGMENT_ORDER } from '../../data/audienceCnn'
import { IDENTITY_DIMENSIONS } from '../../data/personaIdentityV4'
import {
  CLUSTER_CAP, FIELD_LABEL, QUESTIONS, allocation, generatePersonasV5, metricsV4, metricsV5, summaryV5,
  type PersonaV5, type Provenance, type V5Field,
} from '../../data/personasV5'

const ID_NAME = Object.fromEntries(IDENTITY_DIMENSIONS.map((d) => [d.key, d.name])) as Record<string, string>
const SEG_TONE: Record<string, string> = {
  Demographics: 'bg-adm-s1', Behavior: 'bg-adm-s2', Interest: 'bg-adm-s3', Lifestyle: 'bg-adm-s4', Psychographics: 'bg-adm-s5',
}

function Prov({ p }: { p: Provenance }) {
  if (p === 'his') return <Badge tone="info">his</Badge>
  if (p === 'ours') return <Badge tone="warning">ours</Badge>
  return <Badge>computed</Badge>
}

const pct = (x: number) => `${Math.round(x * 100)}%`
const split = (m: Map<string, number> | null, order: string[]) =>
  m ? order.map((k) => `${k} ${(m.get(k) ?? 0).toLocaleString('en-US')}`).join(' · ') : 'not carried (0 of 1,000)'

type Tab = 'people' | 'coverage'

/**
 * Persona set v5 (staging): 1,000 people generated from the business owner's
 * Audience CNN clusters. Assumption, until he answers: his clusters are the
 * targeting layer and people are made from them; set v4 stays as it was.
 */
export function PersonasV5View() {
  const ps = useMemo(() => generatePersonasV5(), [])
  const s = useMemo(() => summaryV5(), [])
  const [tab, setTab] = useState<Tab>('people')
  const [open, setOpen] = useState<PersonaV5 | null>(null)
  return (
    <section className="flex min-w-0 flex-col gap-20 rounded-16 border border-adm-line bg-adm-surface p-16 lg:p-24">
      <div className="flex min-w-0 flex-col gap-10">
        <div className="flex flex-wrap items-center gap-8">
          <h2 className="text-20 font-semibold leading-[1.3] text-adm-ink">Set v5: 1,000 people made from his clusters</h2>
          <VersionTag id="personas.v5" />
        </div>
        <p className="max-w-[68ch] text-15 leading-[1.6] text-adm-ink-2">Each person starts from one of the business owner's {s.clusters} Audience CNN clusters. Made-up people for forming ideas, not evidence.</p>
        {/* U224: the long description, the assumption and the legend stay one tap away. */}
        <Disclosure label="What each person carries, and our assumption">
          <p className="max-w-[68ch] text-15 leading-[1.6] text-adm-ink-2">
            Each person starts from one of the business owner's {s.clusters} Audience CNN clusters and carries its segment and type, targeting answers
            from his Segments tab, answers to his 15 onboarding questions that place them back in their own type, behavioural states, the 12-part
            Wellness Identity, a mindspace, two StateFlips and a buyer side. Made-up people for forming ideas, not evidence.
          </p>
          <p className="flex max-w-[68ch] flex-wrap items-center gap-6 text-15 leading-[1.6] text-adm-ink-2">
            <Badge tone="warning">assumption</Badge>
            He has not said whether his clusters replace our life situations or sit above them. We assume above: clusters are who we target, and people
            are made from them. Set v4 stays as it was.
          </p>
        </Disclosure>
        <p className="flex flex-wrap items-center gap-6 text-13 text-adm-ink-2">
          <Prov p="his" /> copied from his sheet <Prov p="ours" /> a rule or template we drafted, to review <Prov p="computed" /> worked out by a fixed rule
        </p>
      </div>

      <WhatChanged />

      <div role="tablist" aria-label="Set v5 view" className="flex w-fit max-w-full flex-wrap gap-4 rounded-8 border border-adm-line bg-adm-surface p-4">
        {([['people', 'People'], ['coverage', 'Clusters → people']] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`rounded-4 px-10 py-6 text-12 font-medium ${tab === id ? 'bg-adm-ink text-adm-surface' : 'text-adm-ink-2 hover:bg-adm-hover'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'people' ? <PeopleList ps={ps} onOpen={setOpen} /> : <Coverage />}
      <PersonaDrawer p={open} onClose={() => setOpen(null)} />
    </section>
  )
}

/* ---------------------------------------------------------- What changed */

function WhatChanged() {
  const a = useMemo(() => metricsV4(), [])
  const b = useMemo(() => metricsV5(), [])
  const s = useMemo(() => summaryV5(), [])
  const rows: { label: string; v4: string; v5: string; note?: string }[] = [
    { label: 'People', v4: a.count.toLocaleString('en-US'), v5: b.count.toLocaleString('en-US') },
    { label: 'Groups covered', v4: `${a.groups.covered} of ${a.groups.of} ${a.groups.label}`, v5: `${b.groups.covered} of ${b.groups.of} ${b.groups.label}` },
    { label: 'StateFlips covered (main one per person)', v4: String(a.flips), v5: String(b.flips), note: `v5: ${s.fallbackClusters} clusters had no word match and use their area's most common StateFlip (${s.fallback} people, marked fallback)` },
    { label: 'Segment split', v4: split(a.segment, [...SEGMENT_ORDER]), v5: split(b.segment, [...SEGMENT_ORDER]) },
    { label: 'B2C / B2B / B2B2C split', v4: split(a.business, ['B2C', 'B2B', 'B2B2C']), v5: split(b.business, ['B2C', 'B2B', 'B2B2C']) },
    { label: 'Fields from his data / ours', v4: `${pct(a.hisShare)} his · ${pct(a.oursShare)} ours`, v5: `${pct(b.hisShare)} his · ${pct(b.oursShare)} ours · ${pct(1 - b.hisShare - b.oursShare)} computed`, note: 'Share of the ten fields on each person. v4 is our generator on cited figures; none of it is his.' },
  ]
  return (
    <div className="flex min-w-0 flex-col gap-12 rounded-12 border border-adm-line p-16 lg:p-20">
      <div className="flex flex-col gap-4">
        <h3 className="text-16 font-semibold text-adm-ink">What changed from v4</h3>
        <p className="text-13 text-adm-muted">The same six measures for both sets.</p>
      </div>
      {/* U224: a header row on desktop, labelled pairs on a phone, room between rows. */}
      <div aria-hidden className="hidden border-b border-adm-line pb-8 text-12 font-semibold uppercase tracking-[0.08em] text-adm-muted lg:grid lg:grid-cols-[220px_1fr_1fr] lg:gap-16">
        <span>Measure</span><span>Set v4</span><span>Set v5</span>
      </div>
      <ul className="flex flex-col divide-y divide-adm-line">
        {rows.map((r) => (
          <li key={r.label} className="grid grid-cols-1 gap-6 py-12 text-14 leading-[1.5] lg:grid-cols-[220px_1fr_1fr] lg:gap-16">
            <span className="font-semibold text-adm-ink">{r.label}</span>
            <span className="text-adm-ink-2"><span className="text-adm-muted lg:sr-only">v4 </span>{r.v4}</span>
            <span className="text-adm-ink"><span className="text-adm-muted lg:sr-only">v5 </span>{r.v5}</span>
            {r.note && <span className="text-13 leading-[1.5] text-adm-muted lg:col-span-3">{r.note}</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------ People list */

interface Row {
  id: string
  name: string
  cluster: string
  segment: string
  type: string
  area: string
  flip: string
  business: string
  states: string
}

function PeopleList({ ps, onOpen }: { ps: PersonaV5[]; onOpen: (p: PersonaV5) => void }) {
  const byId = useMemo(() => new Map(ps.map((p) => [p.id, p])), [ps])
  const rows: Row[] = useMemo(() => ps.map((p) => ({
    id: p.id,
    name: p.name,
    cluster: p.cluster.name,
    segment: p.cluster.segment,
    type: p.cluster.type,
    area: p.primary.areaLabel,
    flip: `${p.primary.title}${p.primary.how === 'fallback' ? ' (fallback)' : ''}`,
    business: p.buyer.business,
    states: p.statesFrom,
  })), [ps])
  const options = (k: keyof Row) => [...new Set(rows.map((r) => r[k]))].sort()
  const columns: Column<Row>[] = [
    { key: 'id', header: 'ID', sortable: true, width: '72px' },
    {
      key: 'name',
      header: 'Person',
      sortable: true,
      render: (r) => (
        <button type="button" className="text-left font-medium text-adm-ink underline-offset-2 hover:underline" onClick={() => onOpen(byId.get(r.id)!)}>
          {r.name}
        </button>
      ),
    },
    { key: 'cluster', header: 'Cluster', sortable: true },
    { key: 'segment', header: 'Segment', sortable: true },
    { key: 'area', header: 'Area', sortable: true },
    { key: 'flip', header: 'Main StateFlip' },
    { key: 'business', header: 'Buyer', sortable: true },
    { key: 'states', header: 'States', sortable: true, render: (r) => <Prov p={r.states as Provenance} /> },
  ]
  return (
    <DataTable
      rows={rows}
      columns={columns}
      searchKeys={['id', 'name', 'cluster', 'type', 'flip']}
      filters={[
        { key: 'segment', label: 'Segment', options: options('segment') },
        { key: 'cluster', label: 'Cluster', options: options('cluster') },
        { key: 'area', label: 'Area', options: options('area') },
      ]}
      onRowClick={(r) => onOpen(byId.get(r.id)!)}
      exportName="aurelia-personas-v5"
      pageSize={20}
    />
  )
}

/* --------------------------------------------------------------- Coverage */

function Coverage() {
  const al = useMemo(() => allocation(), [])
  const s = useMemo(() => summaryV5(), [])
  const max = Math.max(...al.map((a) => a.people))
  return (
    <div className="flex min-w-0 flex-col gap-12">
      <p className="text-12 text-adm-ink-2">
        <Badge tone="warning">assumption</Badge>{' '}
        Each cluster's weight is its segment's share of his 215 rows, split over the segment's clusters, times 0.5 + 0.5 × the mean of his Entropy Gain
        and Utility Index (scaled 0–1 over the {s.clusters} clusters). At least 1 person each, at most {CLUSTER_CAP}. Result: all {s.covered} clusters
        covered, {Math.min(...al.map((a) => a.people))}–{max} people each. His 20 repeated names are one cluster with both ids kept; its people
        alternate between the ids.
      </p>
      <ul className="grid grid-cols-1 gap-8 lg:grid-cols-5">
        {s.bySegment.map(([seg, n]) => (
          <li key={seg} className="flex items-center gap-8 rounded-8 border border-adm-line px-10 py-8 text-12">
            <span className={`size-8 shrink-0 rounded-full ${SEG_TONE[seg]}`} aria-hidden />
            <span className="min-w-0 flex-1 text-adm-ink">{seg}</span>
            <span className="tabular-nums text-adm-muted">{n}</span>
          </li>
        ))}
      </ul>
      {SEGMENT_ORDER.map((seg) => {
        const xs = al.filter((a) => a.cluster.segment === seg)
        return (
          <details key={seg} className="rounded-8 border border-adm-line">
            <summary className="flex cursor-pointer items-center gap-8 px-12 py-10 text-13 font-semibold text-adm-ink">
              <span className={`size-8 shrink-0 rounded-full ${SEG_TONE[seg]}`} aria-hidden />
              {seg}
              <span className="text-12 font-normal text-adm-muted">{xs.length} clusters · {xs.reduce((n, a) => n + a.people, 0)} people</span>
            </summary>
            <ul className="flex flex-col gap-6 px-12 pb-12">
              {xs.map((a) => (
                <li key={a.cluster.name} className="flex min-w-0 flex-col gap-2 text-12">
                  <div className="flex min-w-0 items-baseline justify-between gap-8">
                    <span className="min-w-0 truncate text-adm-ink">{a.cluster.name} <span className="text-adm-muted">· {a.cluster.type}</span></span>
                    <span className="shrink-0 tabular-nums text-adm-muted">{a.people}</span>
                  </div>
                  <div className="h-4 overflow-hidden rounded-full bg-adm-hover">
                    <div className={`h-full rounded-full ${SEG_TONE[seg]}`} style={{ width: `${(a.people / max) * 100}%` }} />
                  </div>
                  <span className="text-11 text-adm-muted">
                    states {a.cluster.states.length ? `his (${a.cluster.states.length})` : 'ours (3, drafted)'}
                    {a.cluster.ids.length > 1 ? ` · ids ${a.cluster.ids.join(', ')}` : ''}
                  </span>
                </li>
              ))}
            </ul>
          </details>
        )
      })}
    </div>
  )
}

/* ----------------------------------------------------------------- Drawer */

function Field({ f, p, children }: { f: V5Field; p: PersonaV5; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-6">
      <h3 className="flex flex-wrap items-center gap-6 text-12 font-semibold tracking-wider text-adm-muted uppercase">
        {FIELD_LABEL[f]} <Prov p={p.provenance[f]} />
      </h3>
      {children}
    </section>
  )
}

function PersonaDrawer({ p, onClose }: { p: PersonaV5 | null; onClose: () => void }) {
  return (
    <Drawer open={!!p} title={p?.name ?? ''} kicker={p ? `${p.id} · set v5 · made-up person` : ''} onClose={onClose}>
      {p && (
        <div className="flex flex-col gap-16 text-13 text-adm-ink">
          <p className="text-12 text-adm-ink-2">{p.story}</p>
          <Field f="cluster" p={p}>
            <p className="font-medium">{p.cluster.name}</p>
            <p className="text-12 text-adm-ink-2">{p.cluster.segment} · {p.cluster.type} · sheet id {p.cluster.sheetId}{p.cluster.ids.length > 1 ? ` (also ${p.cluster.ids.filter((x) => x !== p.cluster.sheetId).join(', ')})` : ''}</p>
            <p className="text-12 text-adm-ink-2">{p.cluster.description}</p>
          </Field>
          <Field f="body" p={p}>
            <p className="text-12">{p.age} · {p.country} · borrowed from set v4 person {p.baseId}, matched on age band and gender</p>
          </Field>
          <Field f="attributes" p={p}>
            <ul className="grid grid-cols-1 gap-4 text-12 sm:grid-cols-2">
              {p.attributes.map((a) => (
                <li key={a.type} className="flex justify-between gap-8 rounded-4 bg-adm-hover/60 px-8 py-4">
                  <span className="text-adm-muted">{a.type}</span>
                  <span className="text-right">{a.value}</span>
                </li>
              ))}
            </ul>
            <p className="text-11 text-adm-muted">His options; which one is ours, from the answers below and the cluster's words.</p>
          </Field>
          <Field f="answers" p={p}>
            <ol className="flex flex-col gap-4 text-12">
              {QUESTIONS.map((q, i) => (
                <li key={q.id} className="flex flex-col gap-2 border-b border-adm-line pb-4 last:border-0">
                  <span className="text-adm-ink-2">{i + 1}. {q.prompt}</span>
                  <span className="font-medium">{p.answers[q.id]}</span>
                </li>
              ))}
            </ol>
            <p className="text-12">
              Placed in: <strong>{p.placedType ?? 'no type'}</strong>{' '}
              {p.placedType === p.cluster.type ? <Badge tone="good">matches the cluster's type</Badge> : <Badge tone="critical">does not match</Badge>}
            </p>
            <p className="text-11 text-adm-muted">His questions say which type each fills, not how a person is placed: the placement rule is ours (three answers per type).</p>
          </Field>
          <Field f="states" p={p}>
            <ul className="flex flex-col gap-6">
              {p.states.map((s) => (
                <li key={s.id} className="rounded-8 bg-adm-hover/60 px-10 py-6">
                  <p className="font-medium">{s.name} <span className="text-11 text-adm-muted">{s.id}</span></p>
                  <p className="text-12 text-adm-ink-2">{s.description}</p>
                </li>
              ))}
            </ul>
            {p.statesFrom === 'ours' && <p className="text-11 text-adm-muted">Drafted by a fixed template: the three behaviour categories of his BS 2 tab that share most words with the cluster, plus its description. Not his.</p>}
          </Field>
          <Field f="primary" p={p}>
            <p>{p.primary.id} · {p.primary.title} <span className="text-12 text-adm-muted">· {p.primary.areaLabel}</span> {p.primary.how === 'fallback' && <Badge tone="warning">fallback</Badge>}</p>
          </Field>
          <Field f="secondary" p={p}>
            <p>{p.secondary ? <>{p.secondary.id} · {p.secondary.title} <span className="text-12 text-adm-muted">· {p.secondary.areaLabel}</span> {p.secondary.how === 'fallback' && <Badge tone="warning">fallback</Badge>}</> : 'none'}</p>
            <Link to="/admin/stateflips" onClick={onClose} className="text-12 font-medium text-adm-accent underline">Open StateFlips</Link>
          </Field>
          <Field f="buyer" p={p}>
            <p className="text-12">{p.buyer.business} · {p.buyer.income} income · price sensitivity {p.buyer.priceSensitivity} · {p.buyer.aiAttitude} about AI · {p.buyer.readsEnglish ? 'reads English' : 'does not read English'}</p>
          </Field>
          <Field f="identity" p={p}>
            <ul className="flex flex-col gap-4 text-12">
              {p.identity.map((d) => (
                <li key={d.key} className="flex flex-col gap-2">
                  <span><span className="text-adm-muted">{ID_NAME[d.key]}: </span>{d.value}</span>
                  <span className="text-11 text-adm-muted">{d.detail}</span>
                </li>
              ))}
            </ul>
          </Field>
          <Field f="mindspace" p={p}>
            <ul className="flex flex-col gap-4 text-12">
              {(['wellness', 'product', 'business', 'brand'] as const).map((k) => (
                <li key={k}><span className="text-adm-muted capitalize">{k}: </span>{p.mindspace[k].headline}</li>
              ))}
            </ul>
          </Field>
        </div>
      )}
    </Drawer>
  )
}
