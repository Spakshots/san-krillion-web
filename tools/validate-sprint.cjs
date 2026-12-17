/* Run from the repository root. The optional argument receives a full JSON export. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({console});
const html=fs.readFileSync('index.html','utf8');
const files=[...html.matchAll(/src="\.\/(js\/[^"?]+)/g)].map(m=>m[1])
 .filter(f=>!(/world|sound|host-config|core\/game/.test(f)));
for(const f of files)vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
const inspect=src=>vm.runInContext(src,ctx);
const game=fs.readFileSync('js/core/game.js','utf8');
const roundKey=game.slice(game.indexOf('function roundKey('),game.indexOf('function tokenKey('));
vm.runInContext(roundKey,ctx);
const data=JSON.parse(inspect(`JSON.stringify((()=>{
 const dates=Object.keys(SAN_SPRINT.days);
 if(dates.length<30||dates.length>90||PRACTICE_PACKS.length!==71+dates.length)throw Error('The original 71 practice sets must remain alongside all dated sets');
 return dates.map((date,i)=>{
  const route=SAN_SPRINT.days[date],ids=dailyQuestionIds(date,WEEK_BANK,true,SAN_SPRINT_DAY_EDITION);
  const p=i+SAN_SPRINT_FIRST_PRACTICE,practice=livePracticeRoute(p);
  if(practice.edition!==SAN_SPRINT_EDITION||JSON.stringify(practice.ids)!==JSON.stringify(ids))throw Error('Practice membership drift '+date);
  const shuffled=shufflePracticeQuestions(practice.ids,()=>0);
  if(shuffled.join()===ids.join()||shuffled.slice().sort().join()!==ids.slice().sort().join())throw Error('Shuffle changed membership '+date);
  if(JSON.stringify(dailyQuestionIds(date,WEEK_BANK,true,SAN_SPRINT_DAY_EDITION))!==JSON.stringify(ids))throw Error('Shuffling changed daily '+date);
  if(JSON.stringify(dailyQuestionIds(date,WEEK_BANK,true,3))!==JSON.stringify(route.ids))throw Error('Legacy route membership drift '+date);
  const dailyBoard=roundKey({mode:'daily',rarityEdition:SAN_SPRINT_DAY_EDITION,day:date,tiered:true,rows:ids});
  const practiceBoard=roundKey({mode:'practice',edition:SAN_SPRINT_EDITION,pack:p,day:date,tiered:true,rows:ids});
  const questions=ids.map(id=>WEEK_BANK.find(q=>q.id===id)).map(q=>{
   const daily=scoredQuestion(q,{mode:'daily',rarityEdition:SAN_SPRINT_DAY_EDITION,day:date});
   const practice=scoredQuestion(q,{mode:'practice',edition:SAN_SPRINT_EDITION,pack:p});
   if(daily!==practice||scoredQuestion(q,{mode:'daily',rarityEdition:3,day:date})!==q||scoredQuestion(q,{mode:'practice',edition:6,pack:p})!==q)throw Error('Prior or paired score drift '+q.id);
   const expectedBonus=q.id==='sprint-week-traditions'?1:0;
   const historic=q.id==='sprint-courses'?daily.a.slice(q.a.length):[];
   if(historic.length&&historic.some(a=>!a.archive||a.points!==60||!a.source.startsWith('https://caa.sdsu.edu/')))throw Error('Unverified archive source');
   if(daily.a.length!==q.a.length+expectedBonus+historic.length||daily.a.slice(0,q.a.length).some((a,i)=>a!==q.a[i]&&(q.a[i].points!==85||a.points!==60||a.names!==q.a[i].names)))throw Error('Illegal score change '+q.id);
   if(expectedBonus&&(daily.a.at(-1).names[0]!=='The Koala handouts'||daily.a.at(-1).points!==30))throw Error('Incorrect traditions addition');
   return daily;
  });
  for(const q of questions){
   for(const a of q.a)for(const s of a.names){
    if(Mesa.match(q,s)!==a)throw Error('Collision '+q.id+' '+s)
   }
   const counts=SanAnswerExplorer.counts(q);
   if(counts.get(100)!==1||SanAnswerExplorer.browse(q,100,'').total!==1)throw Error('Bad scorecard bank '+q.id);
   if(q.a.some(a=>a.points===15)&&!counts.get(15))throw Error('Too Clever mislabeled');
  }
  return {date,theme:route.theme,dailyLeaderboard:dailyBoard,practiceNumber:p+1,practiceLeaderboard:practiceBoard,practiceOrder:'reshuffled on every attempt',questions};
 });
})())`));
assert.ok(data.length>=30&&data.length<=90);
assert.equal(data[0].date,'2026-12-15');
assert.equal(data[29].date,'2027-01-13');
const seen=new Set(),keys=new Set(),distinct=new Set(),sources=new Set(); let entries=0,aliases=0,flags=0;
const norm=inspect('Mesa.norm');
for(const [i,day] of data.entries()){
 assert.equal(day.questions.length,7);
 assert.equal(day.dailyLeaderboard,'daily-v4-'+day.date);
 assert.equal(day.practiceLeaderboard,'practice-v7-'+(i+72));
 for(const key of [day.dailyLeaderboard,day.practiceLeaderboard]){assert.ok(!keys.has(key));keys.add(key)}
 for(const q of day.questions){
  assert.ok(!seen.has(norm(q.q)),q.q);seen.add(norm(q.q));
  assert.ok(q.a.length>=6,q.id);
  assert.ok(q.src?.startsWith('https://'),q.id);
  sources.add(q.src);for(const url of q.extraSources)sources.add(url);
  assert.equal(q.a.filter(a=>a.points===100).length,1,q.id);
  for(const a of q.a){
   assert.ok([10,15,30,60,85,100].includes(a.points));assert.ok(a.names[0]);
   distinct.add(norm(a.names[0]));entries++;aliases+=a.names.length-1;
   if(a.points>=85)assert.ok(a.source?.startsWith('https://'),q.id);
   if(a.points===15){assert.ok(a.rarityBasis);flags++}
  }
 }
}
assert.equal(seen.size,data.length*7);
assert.ok(entries>=20000);
const counts={days:data.length,prompts:seen.size,entriesAcrossPrompts:entries,distinctCanonicalStrings:distinct.size,additionalAliasEntries:aliases,tooCleverFlags:flags,sources:sources.size};
console.log(JSON.stringify(counts));
if(process.argv[2]){
 const tierSystem=[['Plankton',10],['Too Clever',15],['Schooler',30],['Rare',60],['Deep Cut',85],['One in a Krillion',100]].map(([label,points])=>({label,points}));
 const routes=data.map(d=>({...d,questions:d.questions.map(q=>({id:q.id,tag:q.tag,prompt:q.q,hint:q.note,sourceUrls:[q.src,...q.extraSources],answers:q.a.map(a=>({name:a.names[0],aliases:a.names.slice(1),points:a.points,tier:a.rarity,...(a.tags?{tags:a.tags}:{}),...(a.note?{note:a.note}:{}),...(a.source?{source:a.source}:{}),...(a.rarityBasis?{rarityBasis:a.rarityBasis}:{})}))}))}));
 const meta={timeZone:'America/Los_Angeles',stats:counts,scope:'Public source snapshots and dated catalogs or rosters. Alias counts exclude spelling variants handled by universal normalization. Published results do not collect the answer guesses needed for empirical rarity; labels are editorial. Repeated answers across different questions are intentional.',tierSystem,routes};
 fs.writeFileSync(process.argv[2],JSON.stringify(meta,null,2)+'\n');
}
