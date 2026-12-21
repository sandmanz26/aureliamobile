p='/home/user/aureliamobile/.claude/worktrees/agent-ac4606ae40c1ec833/src/admin/next/naming/nameRules.ts'
s=open(p).read()
s=s.replace("""    const tail = w.slice(2).filter((t) => !isStop(t))
    const end = tail.findIndex((t, i) => i > 0 && (isPrep(t) || /^(and|is|are|was|it)$/.test(bare(t)) || /,$/.test(tail[i - 1])))
    const np = end > 0 ? tail.slice(0, end) : tail""","""    const tail = w.slice(2)
    const end = tail.findIndex((t, i) => i > 0 && (isPrep(t) || /^(and|or|is|are|was|it)$/.test(bare(t)) || /,$/.test(tail[i - 1])))
    const np = (end > 0 ? tail.slice(0, end) : tail).filter((t) => !isStop(t))""")
old=s[s.index("  const long = words(name)"):s.index("  return long.length >= 2")]
s=s.replace(old,"  const long = words(name).filter((w) => /^[A-Za-z][a-z]{3,}/.test(w) && !/[a-z][A-Z]/.test(w) && !PROPER.has(w.replace(/[^A-Za-z]/g, '')))\n")
s=s.replace("""    .replace(/\\s+\\/\\s+/g, ' or ')""","""    .replace(/\\s+\\/\\s+/g, ' or ')
    .replace(/([A-Za-z])\\/([A-Za-z])/g, '$1 or $2')""")
open(p,'w').write(s)
