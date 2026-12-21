import os
os.chdir('/home/user/aureliamobile/.claude/worktrees/agent-a71e6ea8bca9ea4a2')
def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        if a not in s: raise SystemExit(f'MISSING in {p}: {a[:70]}')
        s=s.replace(a,b,1)
    open(p,'w').write(s)
edit('src/pages/SessionDetailPage.tsx',[
("import { useState } from 'react'","import { lazy, Suspense, useState } from 'react'\nimport { useV10 } from '../v10/useV10'\n\n// v10 (U261): contraindication notes when the person's health notes apply.\nconst SafetyNotesV10 = lazy(() => import('../v10/SafetyNotesV10'))"),
("""  const recreate = useRecreateTarget(session)

  // An unknown slug""","""  const recreate = useRecreateTarget(session)
  const v10 = useV10()

  // An unknown slug"""),
("""        <section className="mt-24">
          <h2 className="text-style-body text-text-primary">Recreate your own version</h2>""","""        {v10 && (
          <Suspense fallback={null}>
            <SafetyNotesV10 text={`${session.title} ${session.description} ${session.tags.join(' ')}`} />
          </Suspense>
        )}

        <section className="mt-24">
          <h2 className="text-style-body text-text-primary">Recreate your own version</h2>"""),
])
edit('src/pages/AccountSettingsPage.tsx',[
("import { useEffect, useState } from 'react'","import { lazy, Suspense, useEffect, useState } from 'react'"),
("import { useUiVersion } from '../versions/useUiVersion'","import { useUiVersion } from '../versions/useUiVersion'\nimport { useV10 } from '../v10/useV10'\n\n// v10 (U261): pace, one daily reminder and health notes.\nconst PacingSettingsV10 = lazy(() => import('../v10/PacingSettingsV10'))"),
("  const v4 = useUiVersion() >= 4\n  const navigate","  const v4 = useUiVersion() >= 4\n  const v10 = useV10()\n  const navigate"),
("""      <div className="mt-32">
        {/* "Credit Redemption""","""      {v10 && (
        <div className="mt-32">
          <Suspense fallback={<div className="h-[600px]" />}>
            <PacingSettingsV10 />
          </Suspense>
        </div>
      )}

      <div className="mt-32">
        {/* "Credit Redemption"""),
])
edit('src/pages/WellnessPage.tsx',[
("import { useUiVersion } from '../versions/useUiVersion'","import { useUiVersion } from '../versions/useUiVersion'\nimport { useV10 } from '../v10/useV10'"),
("  const v9 = useUiVersion() >= 9 && RELEASES.uiV9\n","  const v9 = useUiVersion() >= 9 && RELEASES.uiV9\n  // v10 (U261): the monthly recap drives the story.\n  const Journey = useV10() ? ProgressRecapV10 : JourneyV8\n"),
("""            <JourneyV8
              insights={v9 && <ProgressInsightsV9 />}""","""            <Journey
              insights={v9 && <ProgressInsightsV9 />}"""),
("const JourneyV8 = lazy(() => import('../components/wellness/JourneyV8'))","const JourneyV8 = lazy(() => import('../components/wellness/JourneyV8'))\nconst ProgressRecapV10 = lazy(() => import('../v10/ProgressRecapV10'))"),
])
