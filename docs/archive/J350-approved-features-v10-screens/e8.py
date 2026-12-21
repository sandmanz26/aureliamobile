import os
os.chdir('/home/user/aureliamobile/.claude/worktrees/agent-a71e6ea8bca9ea4a2')
p='src/v10/SteerCheckInV10.tsx'
s=open(p).read()
def rep(a,b):
    global s
    assert a in s, a[:60]
    s=s.replace(a,b,1)
rep("import { LifeBuoy } from 'lucide-react'","import { LifeBuoy, X } from 'lucide-react'\nimport { createPortal } from 'react-dom'")
rep(""" * The check-in that steers (design v10, U261), in the player sheet of your
 * own chapter:""",""" * The check-in that steers (design v10, U261), in a sheet over the player
 * of your own chapter (portalled: the simplified player has no sheet):""")
rep("""  const [result, setResult] = useState<Steer | null>(null)
""","""  const [result, setResult] = useState<Steer | null>(null)
  const [hidden, setHidden] = useState(false)
""")
rep("""  return (
    <section className="flex flex-col gap-16 px-12" aria-label="Check-in">""","""  // While the chapter plays, the sheet steps aside: one pill brings it back.
  if (phase === 'listen' || hidden) {
    return createPortal(
      <button
        type="button"
        onClick={() => (phase === 'listen' ? setPhase('after') : setHidden(false))}
        className="u-press fixed bottom-[calc(96px+env(safe-area-inset-bottom))] left-1/2 z-30 flex h-48 -translate-x-1/2 items-center whitespace-nowrap rounded-full bg-surface-default px-20 text-[15px] text-text-primary shadow-lg"
      >
        {phase === 'listen' ? 'I’ve finished · check in' : 'Check in'}
      </button>,
      document.body,
    )
  }

  return createPortal(
    <section
      data-above-tabbar
      className="u-sheet fixed inset-x-0 bottom-0 z-30 mx-auto flex w-full flex-col gap-16 rounded-t-24 bg-surface-default px-20 pb-[max(24px,env(safe-area-inset-bottom))] pt-20 shadow-[0_-8px_30px_rgba(0,0,0,0.15)] lg:max-w-[640px]"
      aria-label="Check-in"
    >
      <button type="button" aria-label="Close check-in" onClick={() => setHidden(true)} className="u-tap absolute right-16 top-16 text-text-secondary">
        <X size={20} />
      </button>""")
# remove the old listen block
i=s.index("      {phase === 'listen' && (")
j=s.index("      {phase === 'done' && result && (")
s=s[:i]+s[j:]
rep("""    </section>
  )
}""","""    </section>,
    document.body,
  )
}""")
open(p,'w').write(s)
