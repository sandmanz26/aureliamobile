import json, re, sys, subprocess, os
R = '/home/user/aureliamobile/.claude/worktrees/agent-adcd71eb8f39ad0bf'
c = json.load(open(sys.argv[1]))
J, U, sha, date = c['J'], c['U'], c['sha'], c['date']
def rd(p): return open(os.path.join(R, p)).read()
def wr(p, s): open(os.path.join(R, p), 'w').write(s)
def insert_after_last(s, pattern, line):
    m = list(re.finditer(pattern, s, re.M))
    assert m, pattern
    e = s.index('\n', m[-1].end()) + 1
    return s[:e] + line + '\n' + s[e:]
patch = f"docs/update-log/patches/{U}-{sha}.patch"
subprocess.run(f"git format-patch -1 {sha} --stdout > {patch}", shell=True, cwd=R, check=True)
jrow = f"| {J} | {date} | Code | {c['jtext']} {U} (`{sha}`). File: `docs/requests/{c['file']}` | done |"
urow = f"| {U} | `{sha}` | {date} | {c['utext']} | [patch](patches/{U}-{sha}.patch) |"
s = rd('docs/WORK-JOURNAL.md'); s = insert_after_last(s, r'^\| J\d{3} \| 2026', jrow); wr('docs/WORK-JOURNAL.md', s)
s = rd('docs/UPDATE-LOG.md'); s = insert_after_last(s, r'^\| U\d{3} \| `', urow)
sec = f"### {U} — {c['title']}\n\n- **Commit:** `{sha}` · **Patch:** [`patches/{U}-{sha}.patch`](patches/{U}-{sha}.patch) · **Request:** {J} (`docs/requests/{c['file']}`)\n- **Ask:** {c['ask']}\n- **Done:** {c['done']}\n- **Revert:** `git revert --no-commit {sha}` then `git checkout HEAD -- docs/`.\n- **Verified:** {c['verified']}\n\n"
i = s.index('## Entries\n') + len('## Entries\n\n'); s = s[:i] + sec + s[i:]; wr('docs/UPDATE-LOG.md', s)
s = rd('docs/HANDOFF.md')
s = insert_after_last(s, r'^\| J\d{3} \| 2026', jrow)
s = insert_after_last(s, r'^\| U\d{3} \| `', urow.replace('](patches/', '](update-log/patches/'))
s = re.sub(r'\*\*State as of J\d+ / U\d+\*\* \([^)]*\)', f"**State as of {J} / {U}** ({c['datelong']})", s)
s = s.replace("**Newest (", c['newest'] + "\n\n**Before that (", 1)
s = re.sub(r'\*\*Numbering as of [^*]*\*\* last U = \*\*U\d+\*\*, last J = \*\*J\d+\*\* \(', f"**Numbering as of {c['datelong']}:** last U = **{U}**, last J = **{J}** ({U}/{J}: {c['short']}; ", s)
wr('docs/HANDOFF.md', s)
s = rd('docs/CHANGE-LOG.md')
entry = f"### {date} — {c['title']} ({U}, {J})\n\n{c['changelog']}\n\nReached: `web_app` and `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.\n\n"
i = s.index('### 2026-'); s = s[:i] + entry + s[i:]; wr('docs/CHANGE-LOG.md', s)
s = rd('docs/requests/INDEX.md')
s = s.replace("| --- | --- | --- | --- | --- |\n", f"| --- | --- | --- | --- | --- |\n| {J} | {date} | [{c['title']}]({c['file']}) | {c['by']} | {U} |\n", 1); wr('docs/requests/INDEX.md', s)
wr('docs/requests/' + c['file'], c['request'].replace('{SHA}', sha).replace('{PATCH}', patch))
s = rd('docs/AI-KNOWLEDGE.md')
s = re.sub(r'\*\*Covers up to J\d+\*\* · updated [^\n]*', f"**Covers up to {J}** · updated {c['datelong']}", s)
s = s.replace("## 0 · Standing rules (deduplicated, current)\n", "## 0 · Standing rules (deduplicated, current)\n" + c['knowledge'] + "\n", 1)
wr('docs/AI-KNOWLEDGE.md', s)
s = rd('docs/briefs/EUGENE-CONTEXT.md')
s = s.replace("| --- | --- | --- | --- |\n| A", f"| --- | --- | --- | --- |\n{c['arow']}\n| A", 1)
m = re.search(r'\*\*(\d+) rows\*\* \(rows 1–62 are his own inputs; rows 63 to (\d+)', s)
n = int(m.group(1)) + 1
s = insert_after_last(s, r'^\| \d+ \| 2026-1\d-\d\d', f"| {n} | {date} | {c['timeline']} | `docs/requests/{c['file']}` | {J} / {U} | **on staging** |")
s = s.replace(m.group(0), f"**{n} rows** (rows 1–62 are his own inputs; rows 63 to {n}", 1)
s = re.sub(r'^\*\*Last updated ([^:]*):', lambda m: f"**Last updated {date}: {c['aid']}, {c['ashort']} ({J}); earlier {m.group(1)}:", s, count=1, flags=re.M)
wr('docs/briefs/EUGENE-CONTEXT.md', s)
print('ok', n)
