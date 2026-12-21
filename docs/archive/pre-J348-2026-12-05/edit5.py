p = '/home/user/aureliamobile/.claude/worktrees/agent-aaab6a572fd4a5b70/src/admin/pages/brain/AkpExplorerPage.tsx'
s = open(p).read()
def rep(old, new):
    global s
    assert old in s, old
    s = s.replace(old, new)
rep("const TABS: { id: Tab; label: string; icon: LucideIcon }[] = [", "const TABS: { id: Tab; label: string; short: string; icon: LucideIcon }[] = [")
rep("{ id: 'graph', label: 'Graph explorer', icon: Network }", "{ id: 'graph', label: 'Graph explorer', short: 'Graph', icon: Network }")
rep("{ id: 'health', label: 'Health monitor', icon: Activity }", "{ id: 'health', label: 'Health monitor', short: 'Health', icon: Activity }")
rep("{ id: 'history', label: 'Version history', icon: History }", "{ id: 'history', label: 'Version history', short: 'History', icon: History }")
rep('className="flex w-full max-w-full gap-4 overflow-x-auto rounded-12 border border-adm-line bg-adm-surface p-4 lg:w-fit"', 'className="grid w-full max-w-full grid-cols-3 gap-4 rounded-12 border border-adm-line bg-adm-surface p-4 sm:flex sm:w-fit"')
rep("className={`inline-flex shrink-0 items-center gap-6 rounded-8 px-12 py-6", "className={`inline-flex min-w-0 items-center justify-center gap-6 rounded-8 px-10 py-6")
rep("""              <t.icon size={14} aria-hidden="true" />
              {t.label}""", """              <t.icon size={14} aria-hidden="true" className="shrink-0" />
              <span className="sm:hidden">{t.short}</span>
              <span className="hidden sm:inline">{t.label}</span>""")
open(p, 'w').write(s)
