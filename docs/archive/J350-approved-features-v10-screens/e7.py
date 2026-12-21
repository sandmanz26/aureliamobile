import os
os.chdir('/home/user/aureliamobile/.claude/worktrees/agent-a71e6ea8bca9ea4a2')
p='src/pages/PlayerPage.tsx'
s=open(p).read()
a="""          {ownChapter && v10 ? (
            <Suspense fallback={null}>
              <SteerCheckInV10 />
            </Suspense>
          ) : ownChapter ? ("""
assert a in s
s=s.replace(a,"""          {ownChapter ? (""",1)
lines=s.split('\n')
assert lines[542]=='      </section>', lines[542]
lines.insert(543,"""
      {/* v10 (U261): the check-in that steers. The simplified player has no
          sheet, so it brings its own, portalled (see the sheets rule). */}
      {ownChapter && v10 && (
        <Suspense fallback={null}>
          <SteerCheckInV10 />
        </Suspense>
      )}""")
open(p,'w').write('\n'.join(lines))
