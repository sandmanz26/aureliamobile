p = '/home/user/aureliamobile/.claude/worktrees/agent-aaab6a572fd4a5b70/src/admin/pages/brain/AkpExplorerPage.tsx'
s = open(p).read()
def rep(old, new):
    global s
    assert old in s, old
    s = s.replace(old, new)
rep("  const [linked, setLinked] = useState<string | null>(null)\n", "  /* A drag or Connect link says what it did, with an undo, as on AKPs. */\n  const [linked, setLinked] = useState<{ id: string; text: string; undone?: boolean } | null>(null)\n")
rep("""      store.commit([...store.edits, makeEdit('link-add', from, store.who, { to, type: t })])
      setLinked(`${a.name} ${LINK_TEXT[t]} ${akpByIdAny(to)?.name ?? to}. Saved as an edit; undo it in the AKP’s drawer.`)""", """      const e = makeEdit('link-add', from, store.who, { to, type: t })
      store.commit([...store.edits, e])
      setLinked({ id: e.id, text: `${a.name} ${LINK_TEXT[t]} ${akpByIdAny(to)?.name ?? to}` })""")
rep("""        <p role="status" className="min-h-16 text-12 font-medium text-adm-ink" data-explorer-linked>
          {linked}
        </p>""", """        <p role="status" className="min-h-16 text-12 font-medium text-adm-ink" data-explorer-linked>
          {linked && (
            <>
              {linked.undone ? `Undone: ${linked.text}.` : `Linked: ${linked.text}. Saved as an edit. `}
              {!linked.undone && (
                <button
                  type="button"
                  onClick={() => {
                    store.commit(store.edits.filter((x) => x.id !== linked.id))
                    setLinked({ ...linked, undone: true })
                  }}
                  className="u-tap font-semibold text-adm-accent underline underline-offset-2"
                  data-explorer-undo
                >
                  Undo
                </button>
              )}
            </>
          )}
        </p>""")
open(p, 'w').write(s)
