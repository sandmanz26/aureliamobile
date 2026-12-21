import { Brain, Calculator, Cpu, Dices, FileJson, Globe2, Ruler, Scale } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Drawer } from '../components/Drawer'
import { InfoTip } from './SimulationInfoTip'
import { loadManifest } from '../data/simulation/manifests'

/**
 * Formula & variables (J447): the product owner, "each iteration has a formula and variables it carries; those must be
 * stored in JSON so we can see them quickly at any time". Reads the run's manifest
 * (docs/simulation/board/series-b/manifests/<key>.json, written by lib/manifest.mjs) and nothing else; few words, the long
 * text behind ⓘ. Lazy: a manifest is fetched only when its drawer opens.
 */

// oxlint-disable-next-line no-explicit-any
type Any = any

function Block({ icon, title, tip, children }: { icon: ReactNode; title: string; tip?: string; children: ReactNode }) {
  return (
    <section className="border-t border-adm-line pt-12 first:border-t-0 first:pt-0">
      <h3 className="flex items-center gap-6 text-13 font-semibold text-adm-ink [&>svg]:shrink-0 [&>svg]:text-adm-muted">{icon}{title}{tip && <InfoTip label={title}>{tip}</InfoTip>}</h3>
      <div className="mt-8 text-12 text-adm-ink-2">{children}</div>
    </section>
  )
}
const Code = ({ children }: { children: ReactNode }) => <code className="block overflow-x-auto whitespace-pre-wrap break-words rounded-8 bg-adm-hover px-8 py-6 font-mono text-[11px] leading-[1.5] text-adm-ink">{children}</code>
const Row = ({ k, v }: { k: string; v: ReactNode }) => (
  <div className="flex min-w-0 gap-8 py-2"><dt className="w-[132px] shrink-0 text-adm-muted">{k}</dt><dd className="min-w-0 break-words tabular-nums text-adm-ink">{v}</dd></div>
)
const val = (x: unknown) => (typeof x === 'object' && x !== null ? JSON.stringify(x) : String(x))

export function FormulaDrawer({ id, label, open, onClose }: { id: string; label: string; open: boolean; onClose: () => void }) {
  const [m, setM] = useState<{ id: string; data: Any } | null>(null)
  useEffect(() => {
    if (!open) return
    const p = loadManifest(id)
    if (!p) return
    let live = true
    void p.then((data) => { if (live) setM({ id, data }) })
    return () => { live = false }
  }, [open, id])
  const d = m?.id === id ? m.data : null
  const v = d?.variables
  return (
    <Drawer open={open} onClose={onClose} wide kicker="Formula & variables" title={label} icon={<span className="inline-flex size-40 items-center justify-center rounded-full bg-adm-hover text-adm-ink-2"><Calculator size={18} aria-hidden="true" /></span>}
      meta={d ? <span className="text-12 text-adm-muted">{d.baseline ? `vs ${d.baseline.short}` : 'Baseline'} · rule {d.rule.id} · {v.seeds.discovery.count} seeds</span> : null}>
      {!d ? <p className="text-13 text-adm-muted">Loading…</p> : (
        <div data-sim-formula={d.key} className="flex flex-col gap-16">
          <Block icon={<Scale size={14} />} title="Verdict" tip={d.rule.text ?? undefined}>
            <p className="mb-6">{d.formula.step}</p>
            {d.rule.formula && <Code>{d.rule.formula}</Code>}
            {d.rule.thresholds && (
              <dl className="mt-8" data-sim-formula-rule={d.rule.id}>
                {Object.entries(d.rule.thresholds as Record<string, unknown>).map(([k, x]) => <Row key={k} k={k} v={val(x)} />)}
              </dl>
            )}
            <p className="mt-6 text-adm-muted">Tests: {d.tests.map((t: Any) => t.title).join(' · ')}</p>
          </Block>
          <Block icon={<Ruler size={14} />} title={`Metrics (${d.metrics.length})`}>
            <ul className="flex flex-col gap-8">
              {d.metrics.map((x: Any) => (
                <li key={x.id} data-sim-formula-metric={x.id}>
                  <p className="flex flex-wrap items-center gap-x-6"><b className="font-semibold text-adm-ink">{x.title.split(':')[0]}</b><span className="text-11 text-adm-muted">{x.role}{x.better ? ` · ${x.better} is better` : ''}</span>{x.formula && <InfoTip label={x.title.split(':')[0]}>{x.formula}</InfoTip>}{x.value && <span className="ml-auto tabular-nums text-adm-ink-2">{x.value.prev} → {x.value.now}</span>}</p>
                  <Code>{x.expr}</Code>
                </li>
              ))}
            </ul>
          </Block>
          <Block icon={<Dices size={14} />} title="Seeds">
            <dl>
              <Row k="discovery" v={`${v.seeds.discovery.count} · ${v.seeds.discovery.first} … ${v.seeds.discovery.last}`} />
              {v.seeds.confirmation && <Row k="confirmation" v={`${v.seeds.confirmation.count} · ${v.seeds.confirmation.first} … ${v.seeds.confirmation.last}`} />}
              <Row k="people" v={v.seeds.people} />
              {v.power && <Row k="power" v={`${v.power.adopted ?? '–'} adopted of ${v.power.seedsTotal ?? '–'} · ${v.power.resamples ?? '–'} resamples · null ${v.power.null}`} />}
            </dl>
          </Block>
          <Block icon={<Globe2 size={14} />} title="World and assumptions" tip="Each reality the run reads and every registered assumption with its numeric values (assumptions/ASSUMPTIONS.json).">
            <dl>{Object.entries(v.reality as Record<string, Any>).map(([k, r]) => <Row key={k} k={`reality · ${k}`} v={`${r.label}${r.values ? ` ${val(r.values)}` : ''}`} />)}</dl>
            <ul className="mt-6 flex flex-col gap-4">
              {v.world.map((w: Any) => (
                <li key={w.id} data-sim-formula-world={w.id}>
                  <span className="text-adm-ink">{w.title}</span>
                  {w.assumption?.values && <InfoTip label={w.assumption.id}>{w.assumption.what}</InfoTip>}
                  {w.assumption?.values && <Code>{JSON.stringify(w.assumption.values)}</Code>}
                </li>
              ))}
            </ul>
          </Block>
          <Block icon={<Brain size={14} />} title={`Coach modules on (${v.coach.length})`}>
            <ul className="flex flex-wrap gap-6">
              {v.coach.map((c: Any) => (
                <li key={c.id} data-sim-formula-coach={c.id} title={c.params ? JSON.stringify(c.params) : c.title} className={`rounded-full px-8 py-2 text-11 ${c.changed ? 'bg-adm-gold/25 font-semibold text-adm-ink' : 'bg-adm-hover text-adm-ink-2'}`}>{c.id}</li>
              ))}
            </ul>
            {v.learner && <Code>{`learner ${JSON.stringify(v.learner)}`}</Code>}
          </Block>
          <Block icon={<Cpu size={14} />} title="Cost model and engine">
            <dl>
              <Row k="per chapter ($)" v={Object.entries(v.cost.perChapterByMinutes).map(([min, x]) => `${min} min ${x}`).join(' · ')} />
              <Row k="price / person" v={`$${v.cost.reportPrice} · ${v.cost.preset}, stage ${v.cost.stage}, chat not priced`} />
              <Row k="engine" v={`${v.engine.hash} · frozen ${v.engine.frozen} · ${v.engine.files} files`} />
              <Row k="generator" v={d.provenance.generator} />
            </dl>
          </Block>
          <p className="flex items-center gap-6 text-11 text-adm-muted"><FileJson size={12} aria-hidden="true" />docs/simulation/board/series-b/manifests/{d.key}.json · run sha {d.provenance.runSha256.slice(0, 12)}</p>
        </div>
      )}
    </Drawer>
  )
}
