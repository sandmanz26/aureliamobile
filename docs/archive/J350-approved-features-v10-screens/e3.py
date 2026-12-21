import os
os.chdir('/home/user/aureliamobile/.claude/worktrees/agent-a71e6ea8bca9ea4a2')
def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        if a not in s: raise SystemExit(f'MISSING in {p}: {a[:70]}')
        s=s.replace(a,b,1)
    open(p,'w').write(s)
edit('src/components/chat/ProactiveMessage.tsx',[
("import { SourceTile } from '../wellness/SourceTile'","import { SourceTile } from '../wellness/SourceTile'\nimport { standInSlug, writeFlip } from '../../v10/store'"),
("  onPlay: (slug: string) => void\n","  onPlay: (slug: string) => void\n  /** Design v10 (U261): open with the plan chapter the insight recommends (`recommendFromPlan`), one card and Start. */\n  plan?: boolean\n"),
("export function ProactiveMessage({ proactive, onPlay, onDismiss, onRestore, onConnect }: ProactiveMessageProps) {","export function ProactiveMessage({ proactive, onPlay, onDismiss, onRestore, onConnect, plan: planFirst = false }: ProactiveMessageProps) {"),
("""      <ul className="grid gap-8 lg:grid-cols-3">
        {media.map((m) => {""","""      {planFirst && proactive.plan ? (
        <PlanCard
          rec={proactive.plan}
          onStart={() => {
            const p = proactive.plan!
            const [bad, good] = p.flipTitle.split(' → ')
            writeFlip({ id: p.flip, title: p.flipTitle, bad, good: good ?? '' })
            onPlay(standInSlug(p.flip))
          }}
        />
      ) : (
      <ul className="grid gap-8 lg:grid-cols-3">
        {media.map((m) => {"""),
("""        })}
      </ul>

      {why && first && (""","""        })}
      </ul>
      )}

      {why && planFirst && proactive.plan && (
        <p className="rounded-16 bg-background-elevated px-14 py-10 text-[14px] leading-[20px] text-text-secondary">
          I looked at your {joinNames(insights.map((i) => WORD[i.kind]))} from {names}. This is chapter {proactive.plan.chapter} of your plan for {proactive.plan.flipTitle.split(' → ')[0].toLowerCase()}.
        </p>
      )}
      {why && !planFirst && first && ("""),
("""        {media[0] && (
          <button type="button" onClick={() => onPlay(media[0].slug)}""","""        {media[0] && !(planFirst && proactive.plan) && (
          <button type="button" onClick={() => onPlay(media[0].slug)}"""),
])
s=open('src/components/chat/ProactiveMessage.tsx').read()
s+='''
/** v10 (U261): the plan chapter the lead insight recommends, in plain words, with one Start. */
function PlanCard({ rec, onStart }: { rec: NonNullable<Proactive['plan']>; onStart: () => void }) {
  return (
    <div className="flex flex-col gap-8 rounded-[20px] border border-[#EFA63C]/50 bg-[#FFF8EC] p-16">
      <p className="text-[12px] font-medium uppercase leading-[16px] tracking-[0.08em] text-[#8A5A1E]">
        Chapter {rec.chapter} · {rec.minutes} min
      </p>
      <p className="text-[16px] leading-[22px] text-text-primary">{rec.line}</p>
      <button type="button" onClick={onStart} className="u-press mt-4 flex h-44 items-center justify-center gap-6 self-start rounded-full bg-[#331B04] px-18 text-[15px] text-white">
        <Play size={14} fill="currentColor" aria-hidden="true" /> Start
      </button>
    </div>
  )
}
'''
open('src/components/chat/ProactiveMessage.tsx','w').write(s)
