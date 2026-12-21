import sys
root = sys.argv[1]
def edit(p, a, b):
    s = open(p).read()
    assert s.count(a) == 1, a
    open(p, 'w').write(s.replace(a, b))
edit(root + '/src/App.tsx', "const V7BeforeAfterPage = lazy(() => import('./admin/pages/V7BeforeAfterPage').then((m) => ({ default: m.V7BeforeAfterPage })))\n",
     "const V7BeforeAfterPage = lazy(() => import('./admin/pages/V7BeforeAfterPage').then((m) => ({ default: m.V7BeforeAfterPage })))\nconst V8BeforeAfterPage = lazy(() => import('./admin/pages/V8BeforeAfterPage').then((m) => ({ default: m.V8BeforeAfterPage })))\n")
edit(root + '/src/App.tsx', '''                  <V7BeforeAfterPage />
                </ModuleGuard>
              } />
            )}
''', '''                  <V7BeforeAfterPage />
                </ModuleGuard>
              } />
            )}
            {/* U222 (J311): design v8 (cards, simple copy, metric targets) before / after, for sign-off. Staging only (RELEASES). */}
            {RELEASES.uiV8 && (
              <Route path="versions/v8" element={
                <ModuleGuard module="admin">
                  <V8BeforeAfterPage />
                </ModuleGuard>
              } />
            )}
''')
edit(root + '/src/admin/AdminLayout.tsx', "re-planned after check-ins), before → after, with your decisions' }] : []),\n",
     "re-planned after check-ins), before → after, with your decisions' }] : []),\n          ...(RELEASES.uiV8 ? [{ to: '/admin/versions/v8', label: 'v8 before / after', flag: 'admin', hint: 'Design version 8: the app made simple (journey story, swipe cards, fewer words), each feature wired to an MVP metric target' }] : []),\n")
