import { readFileSync } from 'node:fs'
const root = '/home/user/aureliamobile/.claude/worktrees/agent-a8b6cc6bf8c44cdf5'
const { createServer } = await import(root + '/node_modules/vite/dist/node/index.js')
const server = await createServer({ root, configFile: root + '/vite.config.ts', logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const sim = await server.ssrLoadModule('/src/admin/data/simulation/simulation.ts')
const tt = await server.ssrLoadModule('/src/admin/data/simulation/toThread.ts')
const tl = await server.ssrLoadModule('/src/admin/data/simulation/timeline.ts')
await server.close()
const n = process.argv[2] ?? '4'
const d = JSON.parse(readFileSync(`${root}/src/admin/data/simulation/seriesB-iteration${n}.json`, 'utf8'))
const sent = (t) => t.split(/(?<=[.?:])\s+/).map(s=>s.trim()).filter(Boolean)
const tmpl = (s) => s.replace(/\b\d+(-minute| minutes| min)\b/g,'N$1').replace(/\b(Maya|Tomás|Siti|Ken|Lina|Arjun|Sofia|Budi|Grace|Hana)\b/g,'NAME').replace(/(Tonight|This afternoon|This morning|tonight|this afternoon|this morning)/g,'WHEN').replace(/(wind-down|reset|breather|session)/g,'NOUN')
const aiSentPersons = new Map(), aiSentCount = new Map()
let aiBub=0, aiQ=0, aiWords=0, aiAck=0, userMsgs=0, userTyped=0, userTap=0, userReady=0, rating=0, ratingWithWords=0, initiations=0, userWords=0, userWordMsgs=0
const lat=[]; const perP={}
let echo=0, echoOpp=0, crossRef=0
let readyAfterConsent=0, consentAsks=0
const ACKRE=/^(Okay\.|Got it\.|Thanks, that helps\.|Noted\.|Makes sense\.|Right\.|Good to know\.|Thanks for the note\.|Noted, thank you\.|Thanks for saying\.|Good to hear\.|Glad it eased a little\.|Nice that it helped a bit\.)/
const STOP=new Set('the a an i to and of it is in on was my me at for that this but not so with just be have had as like its im i’m it’s about what all get got after again'.split(' '))
for (const p of d.personas) {
  const pp = perP[p.id] = {name:p.name, msgs:0, words:[], lower:0, endPunct:0, emoji:0, initiations:0, chapters:p.chapters.length, typed:0, rating:0, ratingWords:0, ready:0, chips:0, lifeMentions:[], laterRef:0}
  const said = []
  for (const c of p.chapters) {
    const steps = tt.withBuilds(c, sim.thread(p, c))
    const stamps = tl.stampChapter(p, c, steps)
    steps.forEach((s,i)=>{
      if (s.k==='ai'||s.k==='steer') {
        const t = s.k==='ai'?s.e.text:s.text
        aiBub++; aiWords += t.split(/\s+/).length; if (t.includes('?')) aiQ++
        if (ACKRE.test(t)) aiAck++
        for (const x of sent(t)) { const k=tmpl(x); aiSentCount.set(k,(aiSentCount.get(k)??0)+1); if(!aiSentPersons.has(k)) aiSentPersons.set(k,new Set()); aiSentPersons.get(k).add(p.id) }
        if (s.k==='ai' && s.e.ui==='confirm') consentAsks++
        // references to earlier persona content (content words from earlier persona typed messages appearing)
        if (said.length) { const lw=t.toLowerCase(); if (said.some(w=>lw.includes(w))) crossRef++ }
      }
      if (s.k==='user') {
        userMsgs++; pp.msgs++
        const prev = steps[i-1]
        const isRating = prev?.k==='ai' && prev.e.ui==='rating'
        const words = isRating ? (s.text.includes(' · ') ? s.text.split(' · ').slice(1).join(' · ') : '') : s.text
        if (isRating) { rating++; pp.rating++; if (words) { ratingWithWords++; pp.ratingWords++ } }
        if (s.text==='Ready') { userReady++; pp.ready++ }
        if (s.kind==='typed') { userTyped++; pp.typed++ } else userTap++
        const ini = steps[i+1]?.k==='ai' && steps[i+1].e.userFirst
        if (ini) { initiations++; pp.initiations++ }
        if (words && (s.kind==='typed'||isRating)) {
          userWordMsgs++; const w=words.trim().split(/\s+/); userWords+=w.length; pp.words.push(w.length)
          if (words===words.toLowerCase()) pp.lower++
          if (/[.!?]$/.test(words.trim())) pp.endPunct++
          if (/\p{Extended_Pictographic}|:\)|:\(|:\//u.test(words)) pp.emoji++
          // echo: does next AI line reuse any content word (len>=4) from this message?
          const cw = w.map(x=>x.toLowerCase().replace(/[^a-z’']/g,'')).filter(x=>x.length>=4 && !STOP.has(x))
          const nextAi = steps.slice(i+1).find(x=>x.k==='ai'||x.k==='steer')
          if (cw.length>=2 && nextAi) { echoOpp++; const t=(nextAi.k==='ai'?nextAi.e.text:nextAi.text).toLowerCase(); if (cw.some(x=>t.includes(x))) echo++ }
          if (w.length>=6) for (const x of cw) if (x.length>=5) said.push(x)
        }
        if (stamps[i] && stamps[i-1]) lat.push(((stamps[i].day-stamps[i-1].day)*1440+stamps[i].at-stamps[i-1].at))
      }
    })
  }
}
const cross = [...aiSentPersons].filter(([k,v])=>v.size>=5).map(([k,v])=>[aiSentCount.get(k),v.size,k]).sort((a,b)=>b[0]-a[0])
const distinctT = aiSentCount.size, totalS=[...aiSentCount.values()].reduce((a,b)=>a+b,0)
console.log({aiBub, aiQ, aiQshare:(aiQ/aiBub).toFixed(2), aiWordsPerBubble:(aiWords/aiBub).toFixed(1), aiContentFreeAck:aiAck, consentAsks, distinctSentenceTemplates:distinctT, totalSentences:totalS, typeTokenRatio:(distinctT/totalS).toFixed(3)})
console.log('AI sentence templates used by >=5 of 10 personas:', cross.length, 'covering', cross.reduce((a,b)=>a+b[0],0), 'of', totalS, 'sentences')
console.log(cross.slice(0,30).map(x=>`${x[0]}x/${x[1]}p  ${x[2]}`).join('\n'))
console.log({userMsgs,userTyped,userTap,userReady,readyShare:(userReady/userMsgs).toFixed(2),rating,ratingWithWords,initiations,userWordMsgs, meanWords:(userWords/userWordMsgs).toFixed(1), echoOpp, echo, crossRefBubblesToEarlierPersonaWords:crossRef})
lat.sort((a,b)=>a-b); const q=(f)=>lat[Math.floor(f*(lat.length-1))]
console.log('latency min: p10',q(.1),'p25',q(.25),'median',q(.5),'p75',q(.75),'p90',q(.9), 'share<=5min', (lat.filter(x=>x<=5).length/lat.length).toFixed(2), 'exact2min', (lat.filter(x=>x===2).length/lat.length).toFixed(2))
const latH={}; for(const x of lat){const b=x<=1?'<=1':x<=2?'2':x<=3?'3':x<=5?'4-5':x<=15?'6-15':x<=60?'16-60':x<=240?'61-240':'>240'; latH[b]=(latH[b]??0)+1}; console.log(latH)
for (const [id,pp] of Object.entries(perP)) { const w=pp.words.sort((a,b)=>a-b); console.log(id, `msgs ${pp.msgs} ready ${pp.ready} typed ${pp.typed} rating ${pp.rating} (+words ${pp.ratingWords}) init ${pp.initiations} wordMsgs ${w.length} medW ${w[Math.floor(w.length/2)]} maxW ${w[w.length-1]} lower ${pp.lower} endPunct ${pp.endPunct} emoji ${pp.emoji}`) }
