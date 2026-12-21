{
const PLANS=/*PLANS*/;
const R=[runIteration(PLANS,0),runIteration(PLANS,1)];
let it=1,flip='sleep',seg='u45s';
const $=id=>document.getElementById(id),pct=v=>Math.round(v*100)+'%';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function avg(r,f){const v=Object.values(r.cells).map(f);return v.reduce((a,b)=>a+b,0)/v.length}
function color(s){const t=Math.max(0,Math.min(1,s/10));const h=t<.4?18:t<.7?42:140;const l=document.documentElement.dataset.theme==='dark'||matchMedia('(prefers-color-scheme: dark)').matches&&document.documentElement.dataset.theme!=='light'?28:88-t*14;return`hsl(${h} ${t<.4?80:t<.7?90:40}% ${l}%)`}
function kpis(){const r=R[it],b=R[0];const k=[['Average score',avg(r,c=>c.score).toFixed(1)+' / 10',it?'was '+avg(b,c=>c.score).toFixed(1):'baseline'],['Reach end of Mood (ch 9)',pct(avg(r,c=>c.m9)),it?'was '+pct(avg(b,c=>c.m9)):''],['Reach halfway (ch 16)',pct(avg(r,c=>c.h16)),it?'was '+pct(avg(b,c=>c.h16)):''],['StateFlip reached',pct(avg(r,c=>c.flip)),it?'was '+pct(avg(b,c=>c.flip)):'']];
 $('kpis').innerHTML=k.map(([l,v,s])=>`<div class="kpi"><span>${l}</span><b>${v}</b><span>${s}</span></div>`).join('');
 $('headline').textContent=it?'Asking less and showing more lifted 31 of 32 groups':'Five chat actions per chapter lose most people early';}
function heat(){let h='<tr><th>StateFlip</th>'+SEGS.map(s=>`<th>${esc(s.name)}</th>`).join('')+'</tr>';
 for(const f in FLIPS){h+=`<tr><th>${FLIPS[f].name}</th>`+SEGS.map(s=>{const k=f+'|'+s.id,c=R[it].cells[k],d=c.score-R[0].cells[k].score;
  return`<td class="c${f===flip&&s.id===seg?' sel':''}" data-f="${f}" data-s="${s.id}" style="background:${color(c.score)}" tabindex="0" aria-label="${FLIPS[f].name}, ${esc(s.name)}: ${c.score}">${c.score.toFixed(1)}${it?`<small>${d>=0?'+':''}${d.toFixed(1)}</small>`:''}</td>`}).join('')+'</tr>'}
 $('heat').innerHTML=h;
 $('heat').querySelectorAll('td.c').forEach(td=>{const go=()=>{flip=td.dataset.f;seg=td.dataset.s;$('flipSel').value=flip;$('segSel').value=seg;render()};td.onclick=go;td.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}})}
function acts(){const a=R[it].acts;$('acts').innerHTML=Object.entries(a).sort((x,y)=>y[1].won/y[1].seen-x[1].won/x[1].seen).map(([k,v])=>{const p=v.won/v.seen;return`<div class="bar"><span>${KIND[k].label}<br><span class="mute small">${KIND[k].ui}</span></span><i><b style="width:${p*100}%;background:${p<.55?'var(--orange)':'var(--gold)'}"></b></i><em>${pct(p)}</em></div>`}).join('')}
function worst(r,n){return Object.entries(r.cells).sort((a,b)=>a[1].score-b[1].score).slice(0,n).map(([k,c])=>{const[f,s]=k.split('|');return`${FLIPS[f].name} × ${SEGS.find(x=>x.id===s).name} (${c.score.toFixed(1)})`})}
function learn(){const r=R[it];let h;
 if(!it){const a=r.acts;h=`<ul class="tight"><li>Typed questions are the weak link: “How did it feel?” gets an answer ${pct(a.check.won/a.check.seen)} of the time, the opening question ${pct(a.ask.won/a.ask.seen)}.</li><li>Most journeys end in the first 3 chapters, before any insight shows the person it is working.</li><li>Lowest cells: ${worst(r,3).map(esc).join('; ')}.</li><li><b>Next:</b> ask less before a chapter, and replace the after-chapter question with something that shows what helped.</li></ul>`}
 else{const up=Object.keys(r.cells).filter(k=>r.cells[k].score>R[0].cells[k].score).length;h=`<ul class="tight"><li>${up} of ${Object.keys(r.cells).length} cells improved; average score ${avg(R[0],c=>c.score).toFixed(1)} → ${avg(r,c=>c.score).toFixed(1)}.</li><li>“Under 45, unsure about AI” moved the most: ${R[0].cells['sleep|u45s'].score.toFixed(1)} → ${r.cells['sleep|u45s'].score.toFixed(1)} on sleep. Chips and cards ask nothing of them in words.</li><li>Still lowest: ${worst(r,3).map(esc).join('; ')}. Shift workers and severe starts still drop in chapters 1–3.</li><li><b>Proposed iteration 2:</b> one change only, for the first 3 chapters: a lighter start (shorter chapter, and the check-in timed to the person’s own evening, not a fixed hour).</li></ul>`}
 $('learn').innerHTML=h}
function chmap(){const pb=PLAYBOOKS[it],plan=PLANS[flip],S={m:'Mood · chapters 1–9',h:'Habit · chapters 10–22',s:'Skill · chapters 23–40'};let h='',cur='';
 plan.ch.forEach(([n,lead,min,kind,day,layer])=>{if(layer!==cur){if(cur)h+='</div>';cur=layer;h+=`<div class="stage">${S[layer]}</div><div class="chmap">`}
  h+=`<div class="ch ${layer}${kind==='d'?' d':''}${n===plan.flip?' flip':''}"><h4>Ch. ${n}${n===plan.flip?' · StateFlip':''}</h4><div class="ld">${esc(lead)} · ${min} min${kind==='d'?' · lighter':''} · day ${day}</div><ol>${pb.before.map(k=>`<li>${KIND[k].label}</li>`).join('')}<li><b>Play chapter</b></li>${pb.after.map(k=>`<li>${KIND[k].label}</li>`).join('')}</ol></div>`});
 $('chmap').innerHTML=h+'</div>';
 $('maptitle').textContent=`Chapter map · ${FLIPS[flip].title}`;
 $('mapsub').textContent=`${plan.ch.length} chapters in the plan, StateFlip at chapter ${plan.flip}, about ${plan.days} days (AI brain). ${pb.before.length+pb.after.length} actions per chapter in this iteration.`}
function log(){const{p,log:L,o}=sampleLog(PLANS,it,flip,seg);const sn=SEGS.find(s=>s.id===seg).name;
 $('logsub').textContent=`${sn} · ${FLIPS[flip].name} · ${p.wear?'wearable on':'no wearable'} · this persona ${o.flipped?'reached the StateFlip':'stopped after chapter '+o.reached}.`;
 $('log').innerHTML=L.map(x=>x.k==='play'?`<div class="ln"><code>Ch ${x.n}</code><span>▶ Plays chapter ${x.n} · ${esc(x.lead)} · ${x.min} min</span></div>`:x.k==='drop'?`<div class="ln bad"><code>Ch ${x.n}</code><span><b>Stops here.</b> Does not open chapter ${x.n}.</span></div>`:`<div class="ln${x.ok?'':' bad'}"><code>Ch ${x.n} · ${x.when}</code><span>Aurelia: ${KIND[x.k].label} → ${x.ok?'responds':'no response, '+x.why}</span></div>`).join('')}
function funnel(){const c=R[it].cells[flip+'|'+seg],b=R[0].cells[flip+'|'+seg];const rows=[['End of Mood (ch 9)',c.m9,b.m9],['Halfway (ch 16)',c.h16,b.h16],['StateFlip (ch 40)',c.flip,b.flip]];
 $('funnel').innerHTML=rows.map(([l,v,w])=>`<div class="bar"><span>${l}</span><i><b style="width:${v*100}%"></b></i><em>${pct(v)}</em></div>`+(it?`<div class="mute small" style="margin:-6px 0 0">iteration 0: ${pct(w)}</div>`:'')).join('');
 $('drop').textContent=c.topDrop?`Most people who stop, stop at chapter ${c.topDrop}.`:'Nobody stopped in this cell.'}
function render(){[0,1].forEach(i=>$('it'+i).setAttribute('aria-pressed',i===it));$('hypo').innerHTML=`<h3>${esc(PLAYBOOKS[it].name)}</h3><p>${esc(PLAYBOOKS[it].hypo)}</p>`;kpis();heat();acts();learn();chmap();log();funnel()}
$('flipSel').innerHTML=Object.entries(FLIPS).map(([k,f])=>`<option value="${k}">${f.title}</option>`).join('');
$('segSel').innerHTML=SEGS.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('');
$('flipSel').value=flip;$('segSel').value=seg;
$('flipSel').onchange=e=>{flip=e.target.value;render()};$('segSel').onchange=e=>{seg=e.target.value;render()};
document.querySelectorAll('[data-it]').forEach(b=>b.onclick=()=>{it=+b.dataset.it;render()});
render();
}
