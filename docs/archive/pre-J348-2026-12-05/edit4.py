p = '/home/user/aureliamobile/.claude/worktrees/agent-aaab6a572fd4a5b70/src/admin/pages/lab/AkpGraph.tsx'
s = open(p).read()
def rep(old, new):
    global s
    assert old in s, old
    s = s.replace(old, new)
rep("followPath = true, caption, minimap = false }: {", "followPath = true, caption, minimap = false, listLimit }: {")
rep("""  minimap?: boolean
}) {""", """  minimap?: boolean
  /** U218: below lg, list this many first with a Show more (all when absent). */
  listLimit?: number
}) {
  const [listN, setListN] = useState(listLimit ?? Infinity)""")
rep("""        {nodes.map((n) => {
          const out = links.filter((l) => l.from === n.id)""", """        {nodes.slice(0, listN).map((n) => {
          const out = links.filter((l) => l.from === n.id)""")
i = s.index("data-akp-graph-list>")
j = s.index("      </ul>\n", i) + len("      </ul>\n")
s = s[:j] + """      {nodes.length > listN && (
        <button type="button" onClick={() => setListN(listN + (listLimit ?? nodes.length))} className="self-start rounded-8 border border-adm-line px-10 py-6 text-12 font-medium text-adm-ink hover:bg-adm-hover lg:hidden" data-akp-graph-more>
          Show {Math.min(listLimit ?? nodes.length, nodes.length - listN)} more of {nodes.length - listN}
        </button>
      )}
""" + s[j:]
open(p, 'w').write(s)
p = '/home/user/aureliamobile/.claude/worktrees/agent-aaab6a572fd4a5b70/src/admin/pages/brain/AkpExplorerPage.tsx'
s = open(p).read()
rep("            minimap\n", "            minimap\n            listLimit={12}\n")
open(p, 'w').write(s)
