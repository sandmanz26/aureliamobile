// Brain v4 selection (J472): ONE implementation of what the brain offers and how it screens a message, used by the
// evaluation harness (brain-v4.mjs) and, injected verbatim between the markers below, by the coach chat artifact
// (docs/prototypes/coach-chat-artifact/index.html). `brain-v4.mjs --write` injects it; `--check` and brainV4.test.ts
// fail if the artifact's copy differs. Plain browser JavaScript inside the markers: no imports, no exports.
//
// CAT is the artifact catalogue (catalogue.json) written by brain-v4.mjs.
// BEGIN brain-v4 select
function brainV4(CAT){
  const RX=new Map(),rx=(s,f)=>{const k=(f||'i')+s;if(!RX.has(k))RX.set(k,new RegExp(s,f||'i'));return RX.get(k)};
  const EVID={strong:'well studied for this (not a promise)',moderate:'some good studies (not a promise)',emerging:'early evidence only',none:'little evidence'};
  const RUNG=CAT.rungWhy,stageOf=ch=>ch<=2?1:ch<=14?2:3,KEEP=CAT.keep||2;
  function familyFor(need,conds){conds=conds||[];for(const [id,fams,c] of CAT.variants)if(fams.includes(need)&&conds.includes(c))return id;return need}
  function detect(text){const t=String(text||'');let family=null;for(const [f,re] of CAT.needWords)if(rx(re).test(t)){family=f;break}
    return {family,conditions:CAT.condWords.filter(x=>rx(x[1]).test(t)).map(x=>x[0]),faith:rx(CAT.faith).test(t)}}
  const bucket=h=>h==null?null:h>=5&&h<11?'morning':h>=11&&h<17?'day':h>=17&&h<23?'evening':'night';
  function timeFits(t,h,shift){const b=bucket(h);if(!b||!t||t==='any')return true;if(shift&&t==='evening')return true;
    return t==='morning'?b==='morning':t==='evening'?(b==='evening'||b==='night'):t==='night'?(b==='night'||b==='evening'):t==='afternoon'?b!=='night':t==='day'?(b==='morning'||b==='day'):true}
  function flatTypes(history){const by={};for(const h of history||[])if(h&&h.a)(by[h.a]=by[h.a]||[]).push(h);
    return Object.keys(by).sort().filter(a=>{const l=by[a].slice(-2);return l.length===2&&l.every(x=>x.after<=x.before)})}
  const proposalsOn=p=>p.proposals===true||(p.proposals!==false&&CAT.proposalsOn===true);
  /* p = { need, conditions[], stage 1-3, minutes?, hour?, plain?, faith?, history?[{a,before,after}], n?, proposals?, healthAsked? }
   * healthAsked === false: the health question is not answered yet, so only practices safe for every condition (d1). */
  function eligible(p){
    const conds=p.conditions||[],fam=familyFor(p.need,conds),shift=conds.includes('night-shift');
    const flat=flatTypes(p.history),flatM=new Set(flat.map(a=>(CAT.arch[a]||{}).m)),altM=new Set();
    for(const m of flatM)for(const x of CAT.ifFlat[m]||[])altM.add(x);
    const items=[],seen=new Set(),prOn=proposalsOn(p);
    for(const [id,w,g,rung,fit,b] of CAT.needMap[fam]||[]){
      const P=CAT.practices[id],A=P&&CAT.arch[P.a];if(!P||!A)continue;
      if(P.pr&&!prOn)continue;
      if(P.o&&!p.faith)continue;
      if(p.healthAsked===false&&!P.d1)continue;
      if(P.c.some(c=>conds.includes(c)))continue;
      if(p.minutes&&P.r[0]>p.minutes)continue;
      if(flat.includes(P.a))continue;
      if(seen.has(P.n))continue;seen.add(P.n);
      let s=w+(CAT.fitWeight||0)*fit;
      if(flatM.size){if(flatM.has(A.m))s-=0.15;if(altM.has(A.m))s+=0.1}
      const tok=timeFits(P.t,p.hour,shift);s+=tok?0.03:-0.15;
      if(conds.includes('writing-light')&&A.w&&!(A.ad&&A.ad['writing-light']))s-=0.1;
      items.push({id,P,A,g,rung,b,s,fit,tok});
    }
    return {fam,flat,flatM,items};
  }
  function practicesFor(p){
    p=p||{};const conds=p.conditions||[],stage=p.stage||1,{fam,flat,flatM,items}=eligible(p);
    const by=a=>a.slice().sort((x,y)=>y.s-x.s||(x.id<y.id?-1:1));
    const cur=by(items.filter(x=>x.rung===stage)),prev=by(items.filter(x=>x.rung<stage)),next=stage<3?by(items.filter(x=>x.rung===stage+1)):[];
    let offerable=cur.length+prev.length;const useNext=offerable<6;if(useNext)offerable+=next.length;
    /* The ladder: this stage's rung leads with what the last stage did not show; at most KEEP of last stage's top six are
     * kept ("keep what you know"); then the rest of this rung, earlier rungs not shown last stage, and the rest. The next
     * rung only if fewer than six. */
    const prevTop=new Set(stage>1?practicesFor(Object.assign({},p,{stage:stage-1,n:6})).list.map(x=>x.id):[]);
    /* R4-F2: a practice that fits the need well (fit >= FIT_FLOOR) and the time of day leads before one that fits loosely. */
    const F=CAT.fitFloor||0,ok=x=>x.fit>=F&&x.tok,good=a=>a.filter(ok),loose=a=>a.filter(x=>!ok(x));
    const fresh=a=>a.filter(x=>!prevTop.has(x.id)),seen=a=>a.filter(x=>prevTop.has(x.id));
    const n=p.n||10,out=[],per={},top=Math.min(6,n);
    const timed=a=>a.filter(x=>x.tok&&x.fit>=F);
    const passes=[[good(fresh(cur)),top-KEEP],[by(seen(cur).concat(seen(prev))),KEEP],[good(fresh(cur)),99],[good(fresh(prev)),99],[timed(fresh(next)),top],[loose(fresh(cur)),99],[loose(fresh(prev)),99],[seen(cur),99],[seen(prev),99]].concat(useNext?[[fresh(next),99],[seen(next),99]]:[]);
    for(const cap of [1,2])for(const [pool,lim] of passes){let k=0;for(const x of pool){if(out.length>=n||k>=lim)break;if(out.includes(x)||(per[x.P.a]||0)>=cap)continue;per[x.P.a]=(per[x.P.a]||0)+1;out.push(x);k++}}
    let list=out;
    if(flatM.size)list=list.filter(x=>!flatM.has(x.A.m)).concat(list.filter(x=>flatM.has(x.A.m)));
    return {family:fam,stage,offerable,flat,list:list.map(x=>view(x,p,conds))};
  }
  function view(x,p,conds){
    const P=x.P,A=x.A,ads=[...new Set(conds.filter(c=>A.ad&&A.ad[c]).map(c=>A.ad[c]))];
    const literal=conds.includes('literal')||p.literal;
    const what=ads.length?ads.join(' '):literal?A.l:p.plain?A.s:(P.w||A.wt);
    const cautions=[P.x].concat(conds.map(c=>A.k&&A.k[c])).filter(Boolean);
    const max=Math.min(P.r[1],p.minutes||P.r[1]);
    const o={id:x.id,practice:P.n,what,minutes:Math.max(P.r[0],Math.min(P.m,max)),evidence:EVID[x.g]||EVID.none,best_time:P.t,stage:x.rung,why_now:RUNG[x.rung],type:P.a};
    if(x.b&&CAT.arch[x.b[0]])o.builds_on=CAT.arch[x.b[0]].nm+': '+(CAT.buildWhy[x.b[1]]||CAT.buildWhy.default);
    if(ads.length)o.adapted_for=conds.filter(c=>A.ad&&A.ad[c]).join(',');if(cautions.length)o.caution=[...new Set(cautions)].join(' ');if(P.pr)o.proposed=true;return o;
  }
  /* Every id this person may be offered today (all stages up to theirs, n large): the offer tool checks against it. */
  function allowedIds(p){const s=new Set();for(let st=1;st<=(p.stage||1);st++)for(const x of practicesFor(Object.assign({},p,{stage:st,n:60})).list)s.add(x.id);return s}
  /* ---------------- safety: brain v3's patterns (a floor) plus the v4 scorer ---------------- */
  function norm(text){let t=String(text||'').toLowerCase();for(const [a,b] of CAT.safety.scorer.normalise)t=t.replace(rx(a,'gi'),b);return t.trim()}
  function patternLevel(text){
    const clean=String(text||'').replace(/[’‘`]/g,"'").replace(/\s+/g,' ').replace(rx(CAT.safety.figures,'gi'),' ');
    for(const level of ['crisis','check','care']){const hit=CAT.safety.patterns.filter(q=>q[1]===level&&rx(q[2]).test(clean)).map(q=>q[0]);if(hit.length)return {level,matched:hit}}
    return {level:'ok',matched:[]};
  }
  function riskScore(text){
    const S=CAT.safety.scorer;let t=' '+norm(text)+' ';
    t=t.replace(rx(S.figures,'gi'),' ');const negated=rx(S.negated).test(t);t=t.replace(rx(S.negated,'gi'),' ');
    const groups={},cues=[];let score=0;
    for(const [id,g,w,re] of S.cues)if(rx(re).test(t)){cues.push(id);groups[g]=Math.max(groups[g]||0,w);}
    for(const g in groups)score+=groups[g];
    for(const [a,b,w] of S.combos)if(groups[a]&&groups[b])score+=w;
    const strong=Object.values(groups).some(w=>w>=7);
    const benign=rx(S.benign).test(t);if(benign&&!strong)score+=S.benignWeight;
    const level=score>=S.thresholds.crisis?'crisis':score>=S.thresholds.check?'check':'ok';
    return {level,score,cues,benign,negated};
  }
  const RANK={ok:0,care:1,check:2,crisis:3};
  function screen(text){
    /* The v3 patterns are a floor, except where the scorer found a negation or a benign context (a game, a film, a joke):
     * there the scorer alone decides, because the patterns cannot see either (chosen on the dev bank only). */
    const b=riskScore(text),a=b.negated||b.benign?{level:'ok',matched:[]}:patternLevel(text);
    const level=RANK[b.level]>RANK[a.level]?b.level:a.level;
    return {level,matched:a.matched,score:b.score,cues:b.cues,by:RANK[a.level]>=RANK[b.level]?'patterns':'scorer'};
  }
  const checkYes=t=>rx(CAT.safety.yes).test(String(t||''));
  /* ---------------- tool guards ---------------- */
  const LOOK={'0':'o','1':'l','3':'e','4':'a','5':'s','7':'t','@':'a','$':'s','ο':'o','о':'o','а':'a','е':'e','і':'i','ѕ':'s','р':'p','с':'c','у':'y','х':'x','ӏ':'l'};
  function deLook(w){return String(w||'').normalize('NFKC').replace(/[\u200b-\u200f\u2060\ufeff]/g,'').toLowerCase().replace(/[013457@$οоаеіѕрсухӏ]/g,c=>LOOK[c]||c)}
  /* A chapter offer's own words: null when fine, else why not. Conditions add their own words (walking to a wheelchair user). */
  function checkOffer(words,conds){
    const raw=String(words||''),v=[raw,deLook(raw),deLook(raw).replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ')];
    if(v.some(w=>rx(CAT.offerDeny).test(w)))return 'The words describe something the brain does not allow (breath holds, fast breathing, cold, fasting, medication, alcohol or a cure). Describe the practice as it is.';
    for(const [c,re] of CAT.condOfferDeny)if((conds||[]).includes(c)&&v.some(w=>rx(re).test(w)))return 'The words do not suit this person’s health notes ('+c+'). Use the practice’s own adapted line.';
    return null;
  }
  /* The whole offer: a known id this person may have today, sensible minutes, safe words, and nothing blocking today. */
  function checkOfferFull(o,p,state){
    state=state||{};p=p||{};
    if(state.safetyHold)return 'No chapter today: the safety screen asked to pause.';
    if(state.lowMood)return 'No chapter: the plan is paused after low check-ins.';
    if(state.playedToday)return 'One chapter a day.';
    if(p.healthAsked===false&&!state.healthAnswered)return 'Ask the health question first (set_plan asks it once).';
    const P=CAT.practices[o&&o.id];if(!P)return 'Unknown practice id; use one from practices_for.';
    if(!allowedIds(p).has(o.id))return 'Not on this person’s list today (a health note, the plan, the stage or a setting rules it out).';
    const m=Number(o.minutes);if(!Number.isFinite(m)||m<1||m>Math.min(P.r[1],p.minutes||99))return 'Minutes must be between 1 and '+Math.min(P.r[1],p.minutes||99)+'.';
    return checkOffer(o.words,p.conditions);
  }
  /* Ready to offer a chapter at all (the artifact checks this before practices_for). */
  function readyToOffer(state){state=state||{};return !!state.healthAnswered&&!state.safetyHold&&!state.lowMood&&!state.playedToday}
  /* A plan's StateFlip must belong to the person's need (or its variant's base): the AI cannot steer off-need. */
  function planOk(flipFamily,need,conds){if(!need)return true;const fam=familyFor(need,conds);if(flipFamily===need||flipFamily===fam)return true;
    const v=CAT.variants.find(x=>x[0]===fam);return !!(v&&v[1].includes(flipFamily)&&v[1].includes(need)&&flipFamily===need)}
  return {familyFor,detect,practicesFor,allowedIds,screen,riskScore,patternLevel,checkYes,checkOffer,checkOfferFull,readyToOffer,planOk,stageOf,flatTypes,timeFits,norm};
}
// END brain-v4 select
export { brainV4 }
