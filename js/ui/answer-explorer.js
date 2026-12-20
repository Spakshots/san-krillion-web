(()=>{
"use strict";
const pageSize=24;
const cache=new WeakMap();
function browse(question,tier,query,limit=pageSize){
 const term=Mesa.norm(query);
 let catalog=cache.get(question);
 if(!catalog){
  catalog=question.a.map(a=>({name:a.names[0],band:question.sealedTier?Mesa.badge(a.points):question.sprint?SAN_SPRINT.tier(a.points):Mesa.rarity(a.points),note:a.note||'',archive:!!a.archive,terms:[...a.names,a.note||''].map(Mesa.norm)}))
   .sort((a,b)=>b.band.points-a.band.points||a.name.localeCompare(b.name,'en',{numeric:true}));
  cache.set(question,catalog)
 }
 const scores=Array.isArray(tier)?new Set(tier):tier?new Set([tier]):null;
 const hits=catalog.filter(a=>(!scores||scores.has(a.band.points))&&(!term||a.terms.some(n=>n.includes(term))));
 return {rows:hits.slice(0,limit),total:hits.length};
}
function counts(question){
 const totals=new Map();
 for(const answer of question.a){
  const score=question.sealedTier||question.sprint?answer.points:Mesa.rarity(answer.points).points;
  totals.set(score,(totals.get(score)||0)+1);
 }
 return totals
}
globalThis.SanAnswerExplorer={browse,counts,pageSize};
})();
