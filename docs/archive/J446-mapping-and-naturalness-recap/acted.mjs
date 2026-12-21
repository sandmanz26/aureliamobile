import { COACH } from '/home/user/aureliamobile/.claude/worktrees/agent-a4a0e020b186e6bfa/docs/simulation/board/series-b/lib/coach/index.mjs'
import { readFileSync } from 'node:fs'
const R='/home/user/aureliamobile/.claude/worktrees/agent-a4a0e020b186e6bfa/src/admin/data/simulation/'
const rep=JSON.parse(readFileSync(R+'seriesB-report.json','utf8'))
const file={1:'iteration1',2:'iteration2',3:'iteration3',4:'iteration4',5:'iteration5','5b':'iteration5b',6:'iteration6','7a1':'iteration7a1','8a1':'iteration8a1'}
for(const run of rep.runs){const d=JSON.parse(readFileSync(R+`seriesB-${file[run.key]}.json`,'utf8'));
 const out=[];for(const m of Object.values(COACH)){if(!run.product.includes(m.id))continue; if(m.acted) out.push(`${m.id}.acted=${m.acted(d.personas)}`)}
 // pool sizes
 const sizes={};let ch=0;for(const p of d.personas)for(const c of p.chapters){ch++;const n=(c.choice?.pool??c.choice?.cands??[]).length;sizes[n]=(sizes[n]||0)+1}
 console.log(run.key,out.join(' '),'poolsizes',JSON.stringify(sizes))}
