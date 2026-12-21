const d=require(process.cwd()+'/src/admin/data/simulation/seriesB-iteration4.json');
const rows=d.iteration.seeds.rows;
const keys=['goal','uplift','feltUplift','flip','care','drop','played','chosen','random','topShare','randomTopShare','explored','firstTries','tried','distinct','leadResp','usd','checkins'];
const med=a=>{a=[...a].sort((x,y)=>x-y);const n=a.length;return n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2}
for(const k of keys){const f=rows.map(r=>r.assumed.first[k]),s=rows.map(r=>r.assumed.second[k]);const dd=s.map((x,i)=>+(x-f[i]).toFixed(3));
console.log(k.padEnd(14),'ctrl med',med(f),'4th med',med(s),'Δ med',med(dd),'+',dd.filter(x=>x>0).length,'-',dd.filter(x=>x<0).length);}
// correlation goal vs felt delta
const g=rows.map(r=>r.assumed.second.goal-r.assumed.first.goal), u=rows.map(r=>r.assumed.second.feltUplift-r.assumed.first.feltUplift), p=rows.map(r=>r.assumed.second.played-r.assumed.first.played);
const cor=(a,b)=>{const ma=a.reduce((x,y)=>x+y)/a.length,mb=b.reduce((x,y)=>x+y)/b.length;let s=0,sa=0,sb=0;for(let i=0;i<a.length;i++){s+=(a[i]-ma)*(b[i]-mb);sa+=(a[i]-ma)**2;sb+=(b[i]-mb)**2}return s/Math.sqrt(sa*sb)}
console.log('corr Δgoal,Δfelt',cor(g,u).toFixed(2),'corr Δfelt,Δplayed',cor(u,p).toFixed(2),'corr Δgoal,Δplayed',cor(g,p).toFixed(2));
// asIs
const ai=rows.map(r=>[r.asIs.first.goal,r.asIs.second.goal,r.asIs.first.feltUplift,r.asIs.second.feltUplift]);console.log('asIs equal goal?',ai.every(x=>x[0]===x[1]));
