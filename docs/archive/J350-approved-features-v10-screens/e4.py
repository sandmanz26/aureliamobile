import os
os.chdir('/home/user/aureliamobile/.claude/worktrees/agent-a71e6ea8bca9ea4a2')
def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        if a not in s: raise SystemExit(f'MISSING in {p}: {a[:70]}')
        s=s.replace(a,b,1)
    open(p,'w').write(s)
edit('src/pages/HomePage.tsx',[
("import { useState } from 'react'","import { lazy, Suspense, useDeferredValue, useState } from 'react'"),
("import { useUiVersion } from '../versions/useUiVersion'","import { useUiVersion } from '../versions/useUiVersion'\nimport { useV10 } from '../v10/useV10'\n\n// v10 (U261): a plan for every brief, and one Next for you card. Both load the AI brain, lazily.\nconst FlipPlanCardV10 = lazy(() => import('../v10/FlipPlanCardV10'))\nconst NextForYouV10 = lazy(() => import('../v10/NextForYouV10'))"),
("  const v9 = useUiVersion() >= 9 && RELEASES.uiV9\n","  const v9 = useUiVersion() >= 9 && RELEASES.uiV9\n  const v10 = useV10()\n"),
("""          {/* "How are you feeling?" (U036)""","""          {v10 && <BriefPlan ask={ask} onStart={() => gate('/chat', { ask: ask.trim() })} />}

          {/* "How are you feeling?" (U036)"""),
("""        {/* Recreate from Community */}""","""        {v10 && member && (
          <Suspense fallback={null}>
            <NextForYouV10 />
          </Suspense>
        )}
        {/* Recreate from Community */}"""),
])
s=open('src/pages/HomePage.tsx').read()
s+='''
/** v10 (U261): the plan for what is typed, once it reads as a sentence. */
function BriefPlan({ ask, onStart }: { ask: string; onStart: () => void }) {
  const brief = useDeferredValue(ask.trim())
  if (brief.split(/\\s+/).length < 3) return null
  return (
    <Suspense fallback={null}>
      <FlipPlanCardV10 brief={brief} onStart={onStart} />
    </Suspense>
  )
}
'''
open('src/pages/HomePage.tsx','w').write(s)
