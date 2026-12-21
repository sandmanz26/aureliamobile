import os
os.chdir('/home/user/aureliamobile/.claude/worktrees/agent-a71e6ea8bca9ea4a2')
def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        if a not in s: raise SystemExit(f'MISSING in {p}: {a[:70]}')
        s=s.replace(a,b,1)
    open(p,'w').write(s)

edit('src/pages/PlayerPage.tsx',[
("import { useCallback, useEffect, useRef, useState } from 'react'","import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'"),
("import { useUiVersion } from '../versions/useUiVersion'","import { useUiVersion } from '../versions/useUiVersion'\nimport { useV10 } from '../v10/useV10'\n\n// v10 (U261): the check-in that steers, in place of the v4 chapter check-in.\nconst SteerCheckInV10 = lazy(() => import('../v10/SteerCheckInV10'))"),
("  const v4 = useUiVersion() >= 4\n  const [journey]","  const v4 = useUiVersion() >= 4\n  const v10 = useV10()\n  const [journey]"),
("""          {ownChapter ? (
            <ChapterCheckIn""","""          {ownChapter && v10 ? (
            <Suspense fallback={null}>
              <SteerCheckInV10 />
            </Suspense>
          ) : ownChapter ? (
            <ChapterCheckIn"""),
])

edit('src/pages/ChatPage.tsx',[
("import { useEffect, useEffectEvent, useRef, useState } from 'react'","import { lazy, Suspense, useEffect, useEffectEvent, useRef, useState } from 'react'"),
("  const v9 = useUiVersion() >= 9 && RELEASES.uiV9\n","  const v9 = useUiVersion() >= 9 && RELEASES.uiV9\n  // v10 (U261): the plan for the brief, proactive chat from the plans, Get help now.\n  const v10 = useV10()\n"),
("""      proactive={proactive}
      onPlay""","""      proactive={proactive}
      plan={v10}
      onPlay"""),
("""          {/* v8 (U243): the latest thing in the thread, so it is what the chat opens on. */}""","""          {/* v10 (U261): the person's latest words, matched to a plan in plain words. */}
          {v10 && lastBrief && (
            <Suspense fallback={null}>
              <FlipPlanCardV10 brief={lastBrief} />
            </Suspense>
          )}

          {/* v8 (U243): the latest thing in the thread, so it is what the chat opens on. */}"""),
("""            {v9 ? 'Aurelia can make mistakes.' : 'Aurelia AI can make mistakes. Check important info.'}
          </p>""","""            {v9 ? 'Aurelia can make mistakes.' : 'Aurelia AI can make mistakes. Check important info.'}
            {v10 && (
              <>
                {' '}
                <Link to="/help-now" className="u-tap text-text-secondary underline underline-offset-2">
                  Get help now
                </Link>
              </>
            )}
          </p>"""),
("  const sends = counted.filter","  const lastBrief = [...messages].reverse().find((m) => m.from === 'user' && !m.attachment && m.text.trim().length > 0)?.text ?? null\n  const sends = counted.filter"),
])
s=open('src/pages/ChatPage.tsx').read()
lines=s.split('\n')
# add imports after the RELEASES import
for i,l in enumerate(lines):
    if l.startswith("import { RELEASES }"):
        lines.insert(i+1,"import { useV10 } from '../v10/useV10'")
        break
s='\n'.join(lines)
# lazy const after imports: before first 'const ' or 'export function ChatPage'
idx=s.index('\nexport function ChatPage')
s=s[:idx]+"\n\n// v10 (U261): loads the AI brain, so only when shown.\nconst FlipPlanCardV10 = lazy(() => import('../v10/FlipPlanCardV10'))\n"+s[idx:]
open('src/pages/ChatPage.tsx','w').write(s)
print('Link' in s.split('export function ChatPage')[0])
