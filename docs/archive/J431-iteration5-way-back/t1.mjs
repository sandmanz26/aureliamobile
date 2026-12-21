await import('/home/user/aureliamobile/.claude/worktrees/agent-a06cd73ce0f8c80d4/docs/simulation/board/series-b/hooks/register.mjs')
globalThis.__SIM_ENGINE_ONLY__ = true
const t = Date.now()
const { ENGINE: E } = await import('/home/user/aureliamobile/.claude/worktrees/agent-a06cd73ce0f8c80d4/docs/simulation/board/series-b/iteration1/simulate.mjs')
console.log('ok', Object.keys(E).length, Date.now() - t)
