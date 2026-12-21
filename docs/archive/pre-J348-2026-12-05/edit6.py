p = '/home/user/aureliamobile/.claude/worktrees/agent-aaab6a572fd4a5b70/src/admin/pages/brain/AkpExplorerPage.tsx'
s = open(p).read()
def rep(old, new):
    global s
    assert old in s, old
    s = s.replace(old, new)
rep("const pct = (n: number, d: number) => (d ? `${Math.round((n / d) * 100)}%` : '0%')", "const pct = (n: number, d: number) => (!d || !n ? '0%' : n / d < 0.01 ? 'under 1%' : `${Math.round((n / d) * 100)}%`)")
rep('<div className="grid min-w-0 grid-cols-1 gap-8 sm:grid-cols-5">', '<div className="grid min-w-0 grid-cols-2 gap-8 sm:grid-cols-5">')
open(p, 'w').write(s)
