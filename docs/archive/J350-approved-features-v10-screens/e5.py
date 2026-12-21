import os
os.chdir('/home/user/aureliamobile/.claude/worktrees/agent-a71e6ea8bca9ea4a2')
def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        if a not in s: raise SystemExit(f'MISSING in {p}: {a[:70]}')
        s=s.replace(a,b,1)
    open(p,'w').write(s)
edit('src/App.tsx',[
("const V9BeforeAfterPage = lazy(() => import('./admin/pages/V9BeforeAfterPage').then((m) => ({ default: m.V9BeforeAfterPage })))",
 "const V9BeforeAfterPage = lazy(() => import('./admin/pages/V9BeforeAfterPage').then((m) => ({ default: m.V9BeforeAfterPage })))\nconst V10BeforeAfterPage = lazy(() => import('./admin/pages/V10BeforeAfterPage').then((m) => ({ default: m.V10BeforeAfterPage })))\nconst HelpNowPageV10 = lazy(() => import('./v10/HelpNowPageV10'))"),
("""                  <V9BeforeAfterPage />
                </ModuleGuard>
              } />
            )}""","""                  <V9BeforeAfterPage />
                </ModuleGuard>
              } />
            )}
            {/* U261 (J350): design v10 (the seven approved features) before / after, for sign-off. Staging only (RELEASES). */}
            {RELEASES.uiV10 && (
              <Route path="versions/v10" element={
                <ModuleGuard module="admin">
                  <V10BeforeAfterPage />
                </ModuleGuard>
              } />
            )}"""),
("""            <Route
              path="/help"
              element={""","""            {/* U261: "Get help now" (design v10). Open without signing in: help must never sit behind an account. */}
            {RELEASES.uiV10 && <Route path="/help-now" element={<Suspense fallback={null}><HelpNowPageV10 /></Suspense>} />}
            <Route
              path="/help"
              element={"""),
])
edit('src/admin/AdminLayout.tsx',[
("""          ...(RELEASES.uiV9 ? [{ to: '/admin/versions/v9',""","""          ...(RELEASES.uiV10 ? [{ to: '/admin/versions/v10', label: 'v10 before / after', flag: 'admin', hidden: true, hint: 'Design version 10: the seven approved features on screen (first chapter, safety, a plan per brief, check-in, pace, proactive chat, monthly recap)' }] : []),
          ...(RELEASES.uiV9 ? [{ to: '/admin/versions/v9',"""),
])
