cd /home/user/aureliamobile/.claude/worktrees/agent-a7e081c75abb69f54
L=$(node --input-type=module -e "import { createServer } from 'vite'; const s = await createServer({ root: process.cwd(), logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' }); const m = await s.ssrLoadModule('/src/demo/siteLock.ts'); await s.close(); process.stdout.write(m.SITE_PASSWORD)")
time node docs/simulation/board/series-b/audit/page-probe.mjs http://localhost:5199 "$L"
