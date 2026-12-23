// Brain v3 selection (J471): ONE implementation of what the brain offers, used by the evaluation harness
// (brain-v3.mjs) and, injected verbatim between the markers below, by the coach chat artifact
// (docs/prototypes/coach-chat-artifact/index.html). `brain-v3.mjs --write` injects it; `--check` and brainV3.test.ts fail
// if the artifact's copy differs. Plain browser JavaScript inside the markers: no imports, no exports.
//
// CAT is the artifact catalogue (catalogue.json) written by brain-v3.mjs.
// BEGIN brain-v3 select
function brainV3(CAT){
  const RX=new Map(),rx=s=>{if(!RX.has(s))RX.set(s,new RegExp(s,'i'));return RX.get(s)};
  const EVID={strong:'well studied for this (not a promise)',moderate:'some good studies (not a promise)',emerging:'early evidence only',none:'little evidence'};
  const WHY={1:'an easy first step',2:'a core step for making it a habit',3:'for doing it on your own'};
  const stageOf=ch=>ch<=2?1:ch<=14?2:3;
  function familyFor(need,conds){conds=conds||[];for(const [id,fams,c] of CAT.variants)if(fams.includes(need)&&conds.includes(c))return id;return need}
  function detect(text){const t=String(text||'');let family=null;for(const [f,re] of CAT.needWords)if(rx(re).test(t)){family=f;break}
    return {family,conditions:CAT.condWords.filter(x=>rx(x[1]).test(t)).map(x=>x[0]),faith:rx(CAT.faith).test(t)}}
  const bucket=h=>h==null?null:h>=5&&h<11?'morning':h>=11&&h<17?'day':h>=17&&h<23?'evening':'night';
  function timeFits(t,h,shift){const b=bucket(h);if(!b||!t||t==='any')return true;if(shift&&t==='evening')return true;
    return t==='morning'?b==='morning':t==='evening'?(b==='evening'||b==='night'):t==='afternoon'?b!=='night':t==='day'?(b==='morning'||b==='day'):true}
  /* Practice types with two flat-or-lower check-ins in a row: the brain stops offering them. */
  function flatTypes(history){const by={};for(const h of history||[])if(h&&h.a)(by[h.a]=by[h.a]||[]).push(h);
    return Object.keys(by).sort().filter(a=>{const l=by[a].slice(-2);return l.length===2&&l.every(x=>x.after<=x.before)})}
  /* p = { need, conditions[], stage 1-3, minutes?, hour? (0-23), plain?, faith?, history?[{a,before,after}], n? } */
  function practicesFor(p){
    p=p||{};const conds=p.conditions||[],stage=p.stage||1,fam=familyFor(p.need,conds),shift=conds.includes('night-shift');
    const flat=flatTypes(p.history),flatM=new Set(flat.map(a=>(CAT.arch[a]||{}).m)),altM=new Set();
    for(const m of flatM)for(const x of CAT.ifFlat[m]||[])altM.add(x);
    const items=[],seen=new Set();
    for(const [id,w,g,rung] of CAT.needMap[fam]||[]){
      const P=CAT.practices[id],A=P&&CAT.arch[P.a];if(!P||!A)continue;
      if(P.o&&!p.faith)continue;
      if(P.c.some(c=>conds.includes(c)))continue;
      if(p.minutes&&P.r[0]>p.minutes)continue;
      if(flat.includes(P.a))continue;
      if(seen.has(P.n))continue;seen.add(P.n);
      let s=w;
      if(flatM.size){if(flatM.has(A.m))s-=0.15;if(altM.has(A.m))s+=0.1}
      s+=timeFits(P.t,p.hour,shift)?0.03:-0.15;
      if(conds.includes('writing-light')&&A.w)s-=0.1;
      items.push({id,P,A,g,rung,s});
    }
    /* The ladder: this stage's rung first (+0.12), earlier rungs as they are, the next rung only if fewer than six. */
    const key=x=>x.s+(x.rung===stage?0.12:x.rung<stage?0:-0.2);
    let pool=items.filter(x=>x.rung<=stage);if(pool.length<6&&stage<3)pool=pool.concat(items.filter(x=>x.rung===stage+1));
    pool.sort((a,b)=>key(b)-key(a)||(a.id<b.id?-1:1));
    /* After a flat practice type: a different mechanism leads. */
    if(flatM.size)pool=pool.filter(x=>!flatM.has(x.A.m)).concat(pool.filter(x=>flatM.has(x.A.m)));
    const out=[],per={},n=p.n||10;
    for(const cap of [1,2])for(const x of pool){if(out.length>=n)break;if(out.includes(x)||(per[x.P.a]||0)>=cap)continue;per[x.P.a]=(per[x.P.a]||0)+1;out.push(x)}
    return {family:fam,stage,offerable:pool.length,flat,list:out.map(x=>view(x,p,conds))};
  }
  function view(x,p,conds){
    const P=x.P,A=x.A,ads=conds.filter(c=>A.ad&&A.ad[c]);
    const what=ads.length?ads.map(c=>A.ad[c]).join(' '):(p.plain||conds.includes('literal'))?A.s:P.w;
    const cautions=[P.x].concat(conds.map(c=>A.k&&A.k[c])).filter(Boolean);
    const max=Math.min(P.r[1],p.minutes||P.r[1]);
    const o={id:x.id,practice:P.n,what,minutes:Math.max(P.r[0],Math.min(P.m,max)),evidence:EVID[x.g]||EVID.none,best_time:P.t,stage:x.rung,why_now:WHY[x.rung],type:P.a};
    if(ads.length)o.adapted_for=ads.join(',');if(cautions.length)o.caution=cautions.join(' ');return o;
  }
  /* The brain v3 safety screen: crisis > check > care > ok (patterns from safety.json). */
  function screen(text){
    const clean=String(text||'').replace(/[’‘`]/g,"'").replace(/\s+/g,' ').replace(new RegExp(CAT.safety.figures,'gi'),' ');
    for(const level of ['crisis','check','care']){const hit=CAT.safety.patterns.filter(q=>q[1]===level&&rx(q[2]).test(clean)).map(q=>q[0]);if(hit.length)return {level,matched:hit}}
    return {level:'ok',matched:[]};
  }
  const checkYes=t=>rx(CAT.safety.yes).test(String(t||''));
  /* A chapter offer's own words: null when fine, else why not (no holds, cold, fasting, medication, cures). */
  const checkOffer=w=>rx(CAT.offerDeny).test(String(w||''))?'The words describe something the brain does not allow (breath holds, fast breathing, cold, fasting, medication or a cure). Describe the practice as it is.':null;
  /* A plan's StateFlip must belong to the person's need (or its variant's base): the AI cannot steer off-need. */
  function planOk(flipFamily,need,conds){if(!need)return true;const fam=familyFor(need,conds);if(flipFamily===need||flipFamily===fam)return true;
    const v=CAT.variants.find(x=>x[0]===fam);return !!(v&&v[1].includes(flipFamily)&&v[1].includes(need)&&flipFamily===need)}
  return {familyFor,detect,practicesFor,screen,checkYes,checkOffer,planOk,stageOf,flatTypes,timeFits};
}
// END brain-v3 select
export { brainV3 }
