p = 'docs/simulation/board/series-b/audit/audit.mjs'
s = open(p).read()
s = s.replace("  person: await server.ssrLoadModule('/src/admin/data/simulation/personLearner.ts'),\n}", "  person: await server.ssrLoadModule('/src/admin/data/simulation/personLearner.ts'),\n  // J441: the business owner's metrics and the Cost report they reuse.\n  owner: await server.ssrLoadModule('/src/admin/data/simulation/ownerMetrics.ts'),\n  report: await server.ssrLoadModule('/src/admin/data/reportSummaries.ts'),\n}", 1)
block = open('/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/audit_block.mjs').read()
s = s.replace("\nconst summary = { checks: checks.length", "\n" + block + "\nconst summary = { checks: checks.length", 1)
open(p, 'w').write(s)
