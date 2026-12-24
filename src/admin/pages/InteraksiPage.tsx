import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { InteractionCard } from '../../interactions/cards'
import { LEFT_OUT, PLANNED, testsFor } from '../../interactions/planned'
import { answerTo, entry, pick, REGISTRY, type CardData, type Entry, type Id, type Need, type Option } from '../../interactions/registry'
import { previewWorld, type Ctx } from '../../interactions/state'
import { Badge, inputClass, PageHeader, Panel } from '../components/ui'

/**
 * Admin → Interaksi (J502): every answer the chat can give, drawn from the registry the chat picks from. The previews are the chat's own
 * cards on an example person whose storage is this page's memory: nothing tapped here is kept.
 */
interface Turn { key: number; said: string; id: Id; text: string; data: CardData }

function Preview({ says, over }: { says: string; over?: Partial<Ctx> }) {
  const [world] = useState(() => previewWorld(over))
  const turn = (key: number, said: string, option?: Option): Turn => {
    const a = answerTo(option?.about ?? said, world.ctx, option?.run)
    return a ? { key, said, id: a.id, text: a.text, data: { ...a.data, ...option?.data } } : { key, said, id: 'session', text: entry('session').reply('', world.ctx).text, data: {} }
  }
  const [turns, setTurns] = useState<Turn[]>(() => [turn(0, says)])
  const [left, setLeft] = useState('')
  return (
    <div className="flex flex-col gap-6 rounded-16 bg-[#FFFAF0] p-14 text-[#331B04]">
      {turns.map((t) => (
        <div key={t.key} className="flex flex-col gap-4">
          <p className="ml-32 self-end rounded-16 rounded-tr-4 bg-[#331B04] px-14 py-8 text-[15px] leading-[21px] text-white">{t.said}</p>
          <p className="mr-24 mt-6 text-[15px] leading-[22px]">{t.text}</p>
          <InteractionCard
            id={t.id} data={t.data} world={world}
            patch={(d) => setTurns((all) => all.map((x) => (x.key === t.key ? { ...x, data: { ...x.data, ...d } } : x)))}
            run={(o) => setTurns((all) => [...all, o.run === 'help' ? { key: all.length, said: 'Something that reads as risk', ...help() } : turn(all.length, o.label, o)])}
            go={(p) => setLeft(`In the app this opens ${p}.`)}
            begin={(m) => setLeft(`In the app this starts the chapter${m ? `, ${m} minutes` : ''}.`)}
          />
        </div>
      ))}
      {left && <p role="status" className="text-[13px] leading-[18px] text-[#6B5A49]">{left}</p>}
    </div>
  )
}
const help = () => ({ id: 'help' as Id, text: entry('help').reply('', previewWorld().ctx).text, data: {} })

const STATUS = { works: ['good', 'Works now'], example: ['warning', 'Example only'] } as const
const Fact = ({ name, children }: { name: string; children: string }) => (
  <div className="min-w-0"><dt className="text-11 font-semibold uppercase tracking-[0.06em] text-adm-muted">{name}</dt><dd className="mt-2 text-[14px] leading-[1.5] text-adm-ink">{children}</dd></div>
)

function Answer({ e }: { e: Entry }) {
  const [say, setSay] = useState(0)
  const [round, setRound] = useState(0)
  const [tone, label] = STATUS[e.status]
  return (
    <article id={e.id} data-entry={e.id} className="grid min-w-0 scroll-mt-40 gap-16 border-t border-adm-line/70 pt-18 first:border-0 first:pt-0 lg:grid-cols-2 lg:gap-28">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-8"><h3 className="text-[17px] font-semibold leading-[1.3] text-adm-ink">{e.title}</h3><Badge tone={tone}>{label}</Badge></div>
        <p className="mt-6 text-[14px] leading-[1.5] text-adm-ink-2">{e.back}</p>
        <div className="mt-12 flex flex-wrap gap-6" role="group" aria-label={`What a person might say: ${e.title}`}>
          {e.says.map((s, i) => <button key={s} type="button" aria-pressed={i === say} onClick={() => { setSay(i); setRound(round + 1) }} className={`min-h-[40px] rounded-12 border px-12 py-6 text-left text-[13px] leading-[1.35] ${i === say ? 'border-adm-gold bg-adm-hover text-adm-ink' : 'border-adm-line text-adm-ink-2 hover:bg-adm-hover'}`}>“{s}”</button>)}
        </div>
        <dl className="mt-16 grid gap-12">
          <Fact name="When">{e.when}</Fact><Fact name="Never">{e.never + (e.rest ? ' Rests on a day when something typed read as risk.' : '')}</Fact><Fact name="Uses">{e.uses}</Fact><Fact name="AI">{e.ai ?? 'No. Set rules and fixed words.'}</Fact>
        </dl>
        <details className="mt-12"><summary className="min-h-[36px] cursor-pointer text-[13px] font-medium text-adm-ink-2">Tests that hold it</summary><ul className="flex flex-col gap-4 pl-16 text-[13px] leading-[1.45] text-adm-ink-2">{testsFor(e.id).map((t) => <li key={t} className="list-disc">{t}</li>)}</ul></details>
      </div>
      <div className="min-w-0">
        <Preview key={round} says={e.says[say]} over={e.id === 'breathe' ? { health: null } : e.id === 'help' || e.id === 'start' ? { plan: null } : undefined} />
        <button type="button" onClick={() => setRound(round + 1)} className="mt-6 inline-flex min-h-[40px] items-center gap-6 rounded-8 px-8 text-[13px] font-medium text-adm-ink-2 hover:bg-adm-hover"><RotateCcw size={13} aria-hidden="true" />Start over</button>
      </div>
    </article>
  )
}

function TryIt() {
  const [text, setText] = useState('')
  const [asked, setAsked] = useState('')
  const got = asked ? pick(asked) : null
  return (
    <Panel id="try" title="Try a sentence" description="The same rules as in the chat. What you type stays on this page.">
      <form className="flex flex-wrap gap-10" onSubmit={(ev) => { ev.preventDefault(); setAsked(text.trim()) }}>
        <input aria-label="A sentence a person might type" value={text} onChange={(ev) => setText(ev.target.value)} placeholder="I keep going over tomorrow" className={`${inputClass} min-w-0 flex-1`} />
        <button type="submit" className="min-h-[40px] rounded-8 bg-adm-ink px-16 text-[14px] font-medium text-adm-surface">See what it picks</button>
      </form>
      {got && (
        <div className="grid min-w-0 gap-16 lg:grid-cols-2 lg:gap-28" aria-live="polite">
          <div className="min-w-0">
            <p className="text-[18px] font-semibold leading-[1.3] text-adm-ink" data-picked={got.id}>{entry(got.id).title}</p>
            <p className="mt-6 text-[14px] leading-[1.5] text-adm-ink-2">{got.why}</p>
            {got.others.length > 0 && <p className="mt-8 text-[13px] leading-[1.5] text-adm-ink-2">Also matched, less strongly or lower in the list: {got.others.map((o) => entry(o).title).join(', ')}.</p>}
            <a href={`#${got.id}`} className="mt-8 inline-flex min-h-[40px] items-center text-[13px] font-medium text-adm-ink underline underline-offset-4">All about this answer</a>
          </div>
          <Preview key={asked} says={asked} />
        </div>
      )}
    </Panel>
  )
}

export function InteraksiPage() {
  const needs = [...new Set(REGISTRY.map((e) => e.need))] as Need[]
  const works = REGISTRY.filter((e) => e.status === 'works').length
  return (
    <div className="flex min-w-0 flex-col gap-20">
      <PageHeader title="Interaksi" description={`Every answer the chat can give, from the list the chat itself uses. ${works} work now, ${REGISTRY.length - works} is an example only, ${PLANNED.length} wait. Tap the previews: they are the real cards on an example person.`} />
      <TryIt />
      <nav aria-label="What the person needs" className="flex flex-wrap gap-8">
        {needs.map((n) => <a key={n} href={`#need-${needs.indexOf(n)}`} className="inline-flex min-h-[40px] items-center rounded-full border border-adm-line bg-adm-surface px-14 text-[13px] font-medium text-adm-ink hover:bg-adm-hover">{n}</a>)}
        <a href="#not-yet" className="inline-flex min-h-[40px] items-center rounded-full border border-adm-line bg-adm-surface px-14 text-[13px] font-medium text-adm-ink hover:bg-adm-hover">Not yet, and left out</a>
      </nav>
      {needs.map((n, i) => <Panel key={n} id={`need-${i}`} title={n}><div className="flex min-w-0 flex-col gap-22">{REGISTRY.filter((e) => e.need === n).map((e) => <Answer key={e.id} e={e} />)}</div></Panel>)}
      <Panel id="not-yet" title="Not yet, and left out">
        <div className="grid min-w-0 gap-24 lg:grid-cols-2 lg:gap-28">
          <ul className="flex flex-col gap-14">{PLANNED.map((p) => <li key={p.title}><div className="flex flex-wrap items-center gap-8"><h3 className="text-[15px] font-semibold text-adm-ink">{p.title}</h3><Badge>Not yet</Badge>{p.ai && <Badge tone="info">Needs AI</Badge>}</div><p className="mt-4 text-[14px] leading-[1.5] text-adm-ink-2">{p.back} Waits for: {p.waits.charAt(0).toLowerCase() + p.waits.slice(1)}</p></li>)}</ul>
          <ul className="flex flex-col gap-14">{LEFT_OUT.map((p) => <li key={p.title}><div className="flex flex-wrap items-center gap-8"><h3 className="text-[15px] font-semibold text-adm-ink">{p.title}</h3><Badge>Left out</Badge></div><p className="mt-4 text-[14px] leading-[1.5] text-adm-ink-2">{p.why}</p></li>)}</ul>
        </div>
      </Panel>
    </div>
  )
}
