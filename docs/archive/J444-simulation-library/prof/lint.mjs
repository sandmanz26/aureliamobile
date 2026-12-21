const S = await import('/home/user/aureliamobile/.claude/worktrees/agent-a7e081c75abb69f54/docs/simulation/board/series-b/audit/seedArms.mjs')
const { E, G, ARMS, seedsOf, h, hn } = S
const pooled = []
let tSeed = 0
for (const seed of seedsOf('5').slice(0, 21)) { E.setSeed(seed); const ps = JSON.parse(JSON.stringify(ARMS['5']())); const t = Date.now(); G.lintRun({ personas: ps }, h); G.lintNatural({ personas: ps }, hn); tSeed += Date.now() - t; pooled.push(...ps) }
console.log('per-seed lint total ms', tSeed)
for (const k of [50, 100, 210]) { const t = Date.now(); G.lintNatural({ personas: pooled.slice(0, k) }, hn); console.log('pooled', k, 'people ms', Date.now() - t) }
