/* Simulation engine: seeded, rules + weights (fast mode). All weights are assumptions. */
const FLIPS={sleep:{name:'Sleep',title:'Bad sleep → good sleep',diff:1.25},stress:{name:'Stress',title:'Persistent stress → tranquility',diff:1.0},anxiety:{name:'Anxiety',title:'Anxious, on edge → security',diff:1.15},'low-mood':{name:'Low mood',title:'Low mood → emotional vitality',diff:1.2}};
const SEGS=[
 {id:'u45s',name:'Under 45, unsure about AI',ai:.3,talk:.35,data:.5,wear:.5,time:.5,motiv:.55,sev:.6},
 {id:'u45b',name:'Under 45, busy, tech-native',ai:.85,talk:.4,data:.7,wear:.7,time:.3,motiv:.55,sev:.5},
 {id:'mid',name:'45–60, steady routine',ai:.55,talk:.65,data:.45,wear:.4,time:.6,motiv:.6,sev:.55},
 {id:'60p',name:'60+, gentle pace',ai:.35,talk:.75,data:.3,wear:.25,time:.8,motiv:.6,sev:.55},
 {id:'par',name:'Parent, little time',ai:.6,talk:.35,data:.4,wear:.45,time:.2,motiv:.6,sev:.65},
 {id:'shift',name:'Shift worker',ai:.55,talk:.5,data:.55,wear:.6,time:.35,motiv:.5,sev:.75},
 {id:'sev',name:'Severe start, low energy',ai:.5,talk:.4,data:.35,wear:.35,time:.5,motiv:.4,sev:.9},
 {id:'dat',name:'Data lover, wearable on',ai:.8,talk:.55,data:.95,wear:1,time:.5,motiv:.65,sev:.5}];
const KIND={
 ask:{label:'Question in chat',ui:'Chat question',base:.72,gain:.05,cost:.07},
 intent:{label:'Set tonight’s intention',ui:'Chat question',base:.7,gain:.06,cost:.05},
 ready:{label:'Confirm ready',ui:'Chat button',base:.86,gain:.03,cost:.03},
 check:{label:'How did it feel?',ui:'Chat question',base:.66,gain:.05,cost:.07},
 nudge:{label:'Nudge to next chapter',ui:'Next-chapter card',base:.74,gain:.07,cost:.04},
 tap:{label:'One-tap check-in',ui:'Check-in chips',base:.86,gain:.05,cost:.03},
 insight:{label:'What helped (insight)',ui:'Insight card',base:.7,gain:.11,cost:.02}};
const PLAYBOOKS={
 0:{name:'Iteration 0 · Baseline',hypo:'The business owner’s 100-action pattern, as written: every chapter gets 3 chat actions before (ask how it was, set an intention, confirm ready) and 2 after (ask how it felt, nudge to the next chapter).',before:['ask','intent','ready'],after:['check','nudge']},
 1:{name:'Iteration 1 · Ask less, show more',hypo:'One change, from iteration 0’s worst cells: people stop answering questions. Before each chapter, the 3 chat actions become 1 one-tap check-in. After it, the typed question becomes an insight card about what helped, then the nudge.',before:['tap'],after:['insight','nudge']}};
function rng(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function fit(k,p){switch(k){
 case'ask':case'check':return -.3*(1-p.talk)-.2*(1-p.ai);
 case'intent':return -.2*(1-p.time)-.1*(1-p.talk);
 case'ready':return -.05*(1-p.ai);
 case'tap':return -.06*(1-p.ai);
 case'insight':return .18*p.data+(p.wear?.12:.04)-.05*(1-p.ai);
 case'nudge':return .12*p.motiv-.05*(1-p.time);}return 0}
const REASON={ask:'felt questioned',check:'did not want to type',intent:'no time to plan',ready:'skipped',tap:'ignored the chips',insight:'did not read it',nudge:'not tonight'};
const LAYER={m:1,h:1.15,s:.8};
function makePersona(seg,i,r){const j=()=>(r()-.5)*.3,c=v=>Math.min(1,Math.max(0,v));return{seg:seg.id,i,ai:c(seg.ai+j()),talk:c(seg.talk+j()),data:c(seg.data+j()),wear:r()<seg.wear,time:c(seg.time+j()),motiv:c(seg.motiv+j()),sev:c(seg.sev+j())}}
function runOne(plan,flip,p,pb,seed,log){
 const r=rng(seed),F=FLIPS[flip];let E=p.motiv,reached=0,won={},seen={};
 for(const ch of plan.ch){const[n,lead,min,kind,,layer]=ch;let hooked=false;
  const acts=[...pb.before.map(k=>['before',k]),...pb.after.map(k=>['after',k])];
  acts.forEach(([when,k],idx)=>{const K=KIND[k];const fat=Math.max(0,idx-2)*.06*(1-p.talk);
   const pr=Math.min(.97,Math.max(.03,K.base+fit(k,p)-fat-.1*(p.sev-.5)));const ok=r()<pr;
   seen[k]=(seen[k]||0)+1;if(ok){won[k]=(won[k]||0)+1;E=Math.min(1.2,E+K.gain);if(when==='after'&&(k==='insight'||k==='nudge'))hooked=true}else E=Math.max(0,E-K.cost);
   if(log&&n<=3)log.push({n,when,k,ok,why:ok?'':REASON[k],lead});
   if(when==='before'&&idx===pb.before.length-1&&log&&n<=3)log.push({n,when:'play',k:'play',ok:true,lead,min})});
  let h=.075*F.diff*(LAYER[layer]||1)*(1.55-E)*(n<=3?1.5:1)*(kind==='d'?.7:1)*(hooked?.72:1)*(.8+.4*p.sev);
  if(r()<h){if(log)log.push({n,when:'drop',k:'drop',ok:false});return{reached:n-1,won,seen,flipped:false}}
  reached=n;E=E+(.55-E)*.08;if(n>=plan.flip)return{reached:n,won,seen,flipped:true}}
 return{reached,won,seen,flipped:false}}
function runIteration(plans,it,per=25){const pb=PLAYBOOKS[it],cells={},acts={};
 for(const flip in FLIPS){const plan=plans[flip];
  SEGS.forEach((seg,si)=>{const r=rng(1000+si*97+flip.length*13);let fl=0,m9=0,h16=0,drop={},surv=new Array(plan.ch.length+1).fill(0);
   for(let i=0;i<per;i++){const p=makePersona(seg,i,r);const o=runOne(plan,flip,p,pb,(si+1)*7919+i*31+flip.length*101);
    for(let c=1;c<=o.reached;c++)surv[c]++;if(o.flipped)fl++;if(o.reached>=9)m9++;if(o.reached>=16)h16++;if(!o.flipped){drop[o.reached+1]=(drop[o.reached+1]||0)+1}
    for(const k in o.seen){acts[k]=acts[k]||{seen:0,won:0};acts[k].seen+=o.seen[k];acts[k].won+=o.won[k]||0}}
   const score=Math.round(10*(.35*m9/per+.3*h16/per+.35*Math.min(1,fl/per/.25))*10)/10;
   const topDrop=Object.entries(drop).sort((a,b)=>b[1]-a[1])[0];
   cells[flip+'|'+seg.id]={surv:surv.map(v=>v/per),flip:fl/per,m9:m9/per,h16:h16/per,score,topDrop:topDrop?+topDrop[0]:null}})}
 return{cells,acts}}
function sampleLog(plans,it,flip,segId){const seg=SEGS.find(s=>s.id===segId),r=rng(1000+SEGS.indexOf(seg)*97+flip.length*13);const p=makePersona(seg,0,r);const log=[];const o=runOne(plans[flip],flip,p,PLAYBOOKS[it],(SEGS.indexOf(seg)+1)*7919+flip.length*101,log);return{p,log,o}}
if(typeof module!=='undefined')module.exports={FLIPS,SEGS,KIND,PLAYBOOKS,runIteration,sampleLog};
