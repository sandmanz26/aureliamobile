{
const PLANS=/*PLANS*/;
const R=[runIteration(PLANS,0),runIteration(PLANS,1)];
let it=1,flip='sleep',seg='u45s';
const $=id=>document.getElementById(id),pct=v=>Math.round(v*100)+'%';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dark=()=>{const t=document.documentElement.dataset.theme;return t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches)};
const avg=(r,f)=>{const v=Object.values(r.cells).map(f);return v.reduce((a,b)=>a+b,0)/v.length};
function heatC(s){const t=Math.max(0,Math.min(1,s/10)),h=t<.4?18:t<.7?42:140,sat=t<.4?80:t<.7?90:40;return`hsl(${h} ${sat}% ${dark()?26:88-t*12}%)`}
function survC(v){return`hsl(${20+v*120} ${dark()?40:70}% ${dark()?22+v*10:93-v*20}%)`}
const FR=[
 {id:'in',x:0,y:80,w:640,t:'1 · Inputs',h:'Fixed for every iteration',l:'The route comes from the AI brain; the persona panel stays the same so iterations compare fairly.'},
 {id:'pb',x:740,y:80,w:600,t:'2 · Playbook',h:'What this iteration changes',l:'Only the actions around each chapter change. One hypothesis per iteration.'},
 {id:'jr',x:1440,y:80,w:1000,t:'3 · Journey',h:'Who is still there, chapter by chapter',l:''},
 {id:'rs',x:2540,y:80,w:780,t:'4 · Results',h:'Score by StateFlip and persona',l:'Tap a cell to follow that group through the journey and the log.'},
 {id:'nx',x:3420,y:80,w:640,t:'5 · Learn and next',h:'What we learnt, what to try next',l:''}];
function fIn(){return`<h3>StateFlips (4)</h3><div class="cards c2">${Object.entries(FLIPS).map(([k,f])=>`<div class="it${k===flip?' on':''}" data-flip="${k}"><b>${esc(f.title)}</b><span class="m">40 chapters · ~71 days · difficulty ${f.diff}</span></div>`).join('')}</div>
<div class="note" style="margin-top:6px">Mood ch 1–9 · Habit ch 10–22 · Skill ch 23–40, from the AI brain’s plans. Difficulty is our assumption.</div>
<h3>Persona groups (8 × 25 people)</h3><div class="cards c2">${SEGS.map(s=>`<div class="it${s.id===seg?' on':''}" data-seg="${s.id}"><b>${esc(s.name)}</b><span class="pill">AI comfort ${Math.round(s.ai*10)}/10</span><span class="pill">time ${Math.round(s.time*10)}/10</span><span class="pill">wearable ${Math.round(s.wear*100)}%</span></div>`).join('')}</div>`}
function fPb(){const pb=PLAYBOOKS[it],a=R[it].acts;let n=0;const st=k=>{n++;const v=a[k];return`<div class="step"><span class="n">${n}</span><span><b>${KIND[k].label}</b><span class="note"> · ${KIND[k].ui}</span></span><em>${pct(v.won/v.seen)}</em></div>`};
 return`<div class="it" style="background:var(--soft);border:0"><b>${esc(pb.name)}</b><span class="m">${esc(pb.hypo)}</span></div>
<h3>Every chapter, in this order</h3><div class="flow"><div class="when">Before the chapter</div>${pb.before.map(st).join('')}<div class="step play"><span class="n">▶</span><span><b>Play the chapter</b></span><em></em></div><div class="when">After the chapter</div>${pb.after.map(st).join('')}</div>
<div class="note" style="margin-top:8px">Right column: how often personas responded to that action.</div>
${it?`<h3>Compared with iteration 0</h3><div class="note">Iteration 0 had 5 actions per chapter: 3 chat questions before, a typed “how did it feel?” and a nudge after.</div>`:''}`}
function fJr(){const plan=PLANS[flip],c=R[it].cells[flip+'|'+seg],S={m:['Mood','ch 1–9 · settle'],h:['Habit','ch 10–22 · make it routine'],s:['Skill','ch 23–40 · do it alone']};
 return`<div class="note" style="margin:-10px 0 14px;font-size:14px">${esc(FLIPS[flip].title)} · ${esc(SEGS.find(s=>s.id===seg).name)} · share still on the journey at each chapter</div>`+['m','h','s'].map(L=>`<div class="stage"><div class="lab"><b>${S[L][0]}</b><span>${S[L][1]}</span></div><div class="tiles">${plan.ch.filter(x=>x[5]===L).map(([n,lead,min,kind])=>{const v=c.surv[n]||0;return`<div class="tile${kind==='d'?' d':''}${n===plan.flip?' f':''}" style="background:${survC(v)}" title="${esc(lead)}"><b>Ch ${n}</b>${n===plan.flip?' · Flip':''}<div class="v">${pct(v)}</div>${min} min${kind==='d'?' · light':''}</div>`}).join('')}</div></div>`).join('')+
 `<div class="note">Dashed = lighter chapter. Green outline = StateFlip. ${c.topDrop?`Most people who stop, stop at chapter ${c.topDrop}.`:''}</div>
<h3>One persona from this group, chapters 1–3</h3><div class="log">${logH()}</div>`}
function logH(){const{log:L,o}=sampleLog(PLANS,it,flip,seg);return L.map(x=>x.k==='play'?`<div class="ln"><code>Ch ${x.n}</code><span>▶ Plays ${esc(x.lead)} · ${x.min} min</span></div>`:x.k==='drop'?`<div class="ln bad"><code>Ch ${x.n}</code><span><b>Stops.</b> Never opens chapter ${x.n}.</span></div>`:`<div class="ln${x.ok?'':' bad'}"><code>Ch ${x.n} ${x.when}</code><span>${KIND[x.k].label} → ${x.ok?'responds':'no, '+x.why}</span></div>`).join('')+`<div class="note">${o.flipped?'This persona reached the StateFlip.':'This persona stopped after chapter '+o.reached+'.'}</div>`}
function fRs(){const r=R[it],b=R[0],k=[['Score',avg(r,c=>c.score).toFixed(1),avg(b,c=>c.score).toFixed(1)],['End of Mood',pct(avg(r,c=>c.m9)),pct(avg(b,c=>c.m9))],['Halfway',pct(avg(r,c=>c.h16)),pct(avg(b,c=>c.h16))],['StateFlip',pct(avg(r,c=>c.flip)),pct(avg(b,c=>c.flip))]];
 let t='<tr><th></th>'+SEGS.map(s=>`<th>${esc(s.name)}</th>`).join('')+'</tr>';
 for(const f in FLIPS)t+=`<tr><th>${FLIPS[f].name}</th>`+SEGS.map(s=>{const key=f+'|'+s.id,c=r.cells[key],d=c.score-b.cells[key].score;return`<td class="${f===flip&&s.id===seg?'sel':''}" data-f="${f}" data-s="${s.id}" tabindex="0" style="background:${heatC(c.score)}">${c.score.toFixed(1)}${it?`<small>${d>=0?'+':''}${d.toFixed(1)}</small>`:''}</td>`}).join('')+'</tr>';
 const c=r.cells[flip+'|'+seg],cb=b.cells[flip+'|'+seg];
 return`<div class="kp">${k.map(([l,v,w])=>`<div><span>${l}</span><b>${v}</b><span>${it?'was '+w:'baseline'}</span></div>`).join('')}</div>
<table class="heat">${t}</table><div class="note">Score 0–10 = end of Mood ×0.35 + halfway ×0.30 + StateFlip ×0.35. Small number: change against iteration 0.</div>
<h3>Selected: ${esc(FLIPS[flip].name)} × ${esc(SEGS.find(s=>s.id===seg).name)}</h3>
${[['End of Mood (ch 9)',c.m9,cb.m9],['Halfway (ch 16)',c.h16,cb.h16],['StateFlip (ch 40)',c.flip,cb.flip]].map(([l,v,w])=>`<div class="hb"><span>${l}</span><i><b style="width:${v*100}%"></b></i><em>${pct(v)}</em></div>${it?`<div class="note" style="margin:-4px 0 4px">iteration 0: ${pct(w)}</div>`:''}`).join('')}`}
function worst(r,n){return Object.entries(r.cells).sort((a,b)=>a[1].score-b[1].score).slice(0,n).map(([k,c])=>{const[f,s]=k.split('|');return`${FLIPS[f].name} × ${SEGS.find(x=>x.id===s).name} (${c.score.toFixed(1)})`})}
function fNx(){const r=R[it],a=r.acts;let h;
 if(!it)h=`<ul><li>Typed questions are the weak link: “How did it feel?” answered ${pct(a.check.won/a.check.seen)} of the time.</li><li>Most journeys end in chapters 1–3, before any insight shows it is working.</li><li>Lowest: ${worst(r,3).map(esc).join('; ')}.</li></ul><div class="next"><b>Iteration 1</b>Ask less, show more: one-tap check-in before, insight card after.</div>`;
 else{const up=Object.keys(r.cells).filter(k=>r.cells[k].score>R[0].cells[k].score).length;h=`<ul><li>${up} of 32 groups improved; average ${avg(R[0],c=>c.score).toFixed(1)} → ${avg(r,c=>c.score).toFixed(1)}.</li><li>“Under 45, unsure about AI” moved most on sleep: ${R[0].cells['sleep|u45s'].score.toFixed(1)} → ${r.cells['sleep|u45s'].score.toFixed(1)}.</li><li>Still lowest: ${worst(r,3).map(esc).join('; ')}. They still stop in chapters 1–3.</li></ul><div class="next"><b>Proposed iteration 2</b>One change, chapters 1–3 only: a shorter first chapter and the check-in at the person’s own evening hour.</div>`}
 return h+`<h3>How the winning actions look in the app</h3><div class="cards c2"><div class="phone"><span class="note">Before · one-tap check-in</span><div class="bub">How was last night?</div><div class="chips"><span>Better</span><span>Same</span><span>Rough</span></div></div>
<div class="phone"><span class="note">After · insight card</span><div class="bub"><b>Slow breathing helps you most</b><div class="ib"><span>Slow breathing</span><i class="t" style="width:90%"></i></div><div class="ib"><span>Rain</span><i style="width:60%"></i></div></div></div>
<div class="phone" style="grid-column:1/-1"><span class="note">After · next chapter</span><div class="nx"><b>Chapter 4 · tomorrow, 22:30</b><br>Breath Synchronization · 5 min. Ready when you are.</div></div></div>
<h3>How to read this</h3><ul class="note"><li>Fast mode: rules and weights, no AI playing personas. Every weight is our assumption.</li><li>Simulated journeys rank ideas; they do not predict real retention.</li></ul>`}
const BODY={in:fIn,pb:fPb,jr:fJr,rs:fRs,nx:fNx};
function render(){$('world').innerHTML=FR.map(f=>`<section class="frame" id="f-${f.id}" style="left:${f.x}px;top:${f.y}px;width:${f.w}px"><div class="k">${f.t}</div><h2>${f.h}</h2>${f.l?`<p class="lead">${f.l}</p>`:''}${BODY[f.id]()}</section>`).join('')+FR.slice(0,-1).map(f=>`<div class="arrow" style="left:${f.x+f.w+14}px;top:${f.y+60}px;width:${70}px"></div>`).join('');
 [0,1].forEach(i=>$('it'+i).setAttribute('aria-pressed',i===it));
 $('world').querySelectorAll('[data-flip]').forEach(e=>e.onclick=()=>{flip=e.dataset.flip;sync()});
 $('world').querySelectorAll('[data-seg]').forEach(e=>e.onclick=()=>{seg=e.dataset.seg;sync()});
 $('world').querySelectorAll('td[data-f]').forEach(e=>{const go=()=>{flip=e.dataset.f;seg=e.dataset.s;sync()};e.onclick=go;e.onkeydown=k=>{if(k.key==='Enter'){go()}}})}
function sync(){$('flipSel').value=flip;$('segSel').value=seg;render()}
$('flipSel').innerHTML=Object.entries(FLIPS).map(([k,f])=>`<option value="${k}">${esc(f.title)}</option>`).join('');
$('segSel').innerHTML=SEGS.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('');
$('flipSel').onchange=e=>{flip=e.target.value;render()};$('segSel').onchange=e=>{seg=e.target.value;render()};
document.querySelectorAll('[data-it]').forEach(b=>b.onclick=()=>{it=+b.dataset.it;render()});
/* pan and zoom */
const vp=$('vp'),W=$('world');let s=.3,tx=0,ty=0;const ptr=new Map();let pinch=0,moved=false;
const apply=()=>{W.style.transform=`translate(${tx}px,${ty}px) scale(${s})`};
const zoomAt=(f,cx,cy)=>{const ns=Math.min(1.6,Math.max(.12,s*f));tx=cx-(cx-tx)*ns/s;ty=cy-(cy-ty)*ns/s;s=ns;apply()};
function fitTo(x,y,w,h){const vw=innerWidth,vh=innerHeight-140;s=Math.min(1.2,Math.max(.12,Math.min(vw/(w+80),vh/(h+60))));tx=(vw-w*s)/2-x*s;ty=80+(vh-h*s)/2-y*s;apply()}
const fitAll=()=>{const h=Math.max(...FR.map(f=>$('f-'+f.id).offsetHeight))+80;fitTo(0,80,4060,h)};
const goFrame=f=>{const vw=innerWidth;s=Math.min(1,Math.max(.2,(vw-40)/(f.w+40)));tx=(vw-f.w*s)/2-f.x*s;ty=90-f.y*s+10;apply()};
vp.addEventListener('pointerdown',e=>{if(e.target.closest('td[data-f],[data-flip],[data-seg]'))return;vp.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);moved=false;vp.classList.add('drag')});
vp.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;const[px,py]=ptr.get(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);
 if(ptr.size===2){const[a,b]=[...ptr.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoomAt(d/pinch,(a[0]+b[0])/2,(a[1]+b[1])/2);pinch=d}else{tx+=e.clientX-px;ty+=e.clientY-py;moved=true;apply()}});
const up=e=>{ptr.delete(e.pointerId);pinch=0;if(!ptr.size)vp.classList.remove('drag')};
vp.addEventListener('pointerup',up);vp.addEventListener('pointercancel',up);
vp.addEventListener('wheel',e=>{e.preventDefault();if(e.ctrlKey||e.metaKey||Math.abs(e.deltaY)>Math.abs(e.deltaX)&&!e.shiftKey&&e.deltaMode===0&&Math.abs(e.deltaY)>=40)zoomAt(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY);else{tx-=e.deltaX;ty-=e.deltaY;apply()}},{passive:false});
$('zi').onclick=()=>zoomAt(1.25,innerWidth/2,innerHeight/2);$('zo').onclick=()=>zoomAt(.8,innerWidth/2,innerHeight/2);$('fit').onclick=fitAll;
addEventListener('keydown',e=>{if(e.target.closest('select'))return;if(e.key==='+'||e.key==='=')$('zi').click();if(e.key==='-')$('zo').click();if(e.key==='0')fitAll()});
$('nav').innerHTML=FR.map(f=>`<button data-go="${f.id}">${f.t}</button>`).join('');
$('nav').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>goFrame(FR.find(f=>f.id===b.dataset.go)));
sync();requestAnimationFrame(fitAll);addEventListener('resize',fitAll);
}
