/* Official faculty and second-Enter correction release. */
globalThis.SAN_ENABLE_HOUSING_RELEASE=true;
globalThis.SAN_ENABLE_FACULTY_RELEASE=true;

/* SDSU published bed capacity, not live occupancy. Activated per release; new score editions keep prior results. */
const SAN_BETA_DAILY_EDITION=5,SAN_BETA_PRACTICE_EDITION=8;
const SAN_BETA_HOUSING=(()=>{
 const lottery='https://housing.sdsu.edu/_resources/documents/2026-building-breakdown-chart.pdf';
 const history='https://pdc.sdsu.edu/_resources/files/Draft_Additional_Analysis_Section.pdf#page=133';
 const board='https://www2.calstate.edu/csu-system/board-of-trustees/past-meetings/2020/Documents/July-21-22-FULL-AGENDA.pdf#page=89';
 const evolve='https://ceqanet.lci.ca.gov/2024080979/3';
 const capacity=new Map();
 for(const [key,beds] of Object.entries({mixquic:52,toltec:120,zapotec:130,zacatepec:194,piedradelsol:226,granada:264,villaalvarado:326}))capacity.set(key,{beds,source:lottery,year:'2026–27 housing inventory'});
 for(const [key,beds] of Object.entries({maya:204,olmeca:204,tepeyac:379,tacuba:379,tenochca:382,universitytowers:542,chapultepec:604,zura:612}))capacity.set(key,{beds,source:history,year:'2018 SDSU capacity inventory'});
 for(const [key,beds] of Object.entries({huaxyacac:785,southcampusplaza:800}))capacity.set(key,{beds,source:board,year:'Fall 2019 CSU operating inventory'});
 capacity.set('azteccorner',{beds:588,range:'588–622',source:lottery,year:'2026–27 SDSU allocated beds'});
 capacity.set('texcoco',{beds:650,range:'about 650',source:evolve,year:'approved project design',fixed:60});
 const explicit=new Set(['campus','halls','apart','living','halls-short','halls-multi','sprint-halls','sprint-campus','sprint-apart','sprint-house-one','sprint-named-location','sprint-living','spring-buildings-assembly','spring-buildings-overnight','topic-named-hall']);
 const isHousing=q=>q && (explicit.has(q.id)||/^spring-three-x-campus-housing-|^six-pm-residential-|^spring-four-x-campus-nahuatl-halls$/.test(q.id));
 const entry=a=>capacity.get(Mesa.norm(a.names[0]).replace(/(?:residence)?hall$/,''));
 const pool=new Map(WEEK_BANK.filter(q=>isHousing(q)&&q.a.some(entry)).map(q=>[q.id,q]));
 const cache=new WeakMap();
 const route=ids=>ids?.some(id=>pool.has(id));
 function score(q){
  if(!pool.has(q?.id))return q;
  if(cache.has(q))return cache.get(q);
  const ranked=q.a.map((a,i)=>({a,i,rec:entry(a)})).filter(x=>x.rec&&!x.rec.fixed)
   .sort((a,b)=>a.rec.beds-b.rec.beds||(a.a.points===100?-1:0)-(b.a.points===100?-1:0)||a.i-b.i);
  const broad=q.id==='campus'||q.id==='sprint-campus'||q.id==='sprint-named-location'||q.id==='spring-buildings-assembly'||q.id==='topic-named-hall';
  const oldGold=q.a.findIndex(a=>a.points>=100&&!entry(a)?.fixed);
  const gold=(!broad?ranked[0]?.i:null)??(oldGold>=0?oldGold:ranked[0]?.i??q.a.findIndex(a=>!entry(a)?.fixed));
  const sources=new Set(q.extraSources||[]);
  const a=q.a.map((answer,i)=>{
   const rec=entry(answer),raw=q.sprint?answer.points:Mesa.rarity(answer.points).points;
   const points=i===gold?100:rec?.fixed??(rec?(rec.beds<=150?85:rec.beds<=250?60:rec.beds<=550?30:10):raw===100?85:raw===20?15:raw);
   const band=SAN_SPRINT.tier(points);
   if(rec){sources.add(rec.source);return {...answer,points,rarity:band.name,note:`Published capacity: ${rec.range||rec.beds} beds (${rec.year}). Not current occupancy.`,source:rec.source}}
   return points===answer.points&&q.sprint?answer:{...answer,points,rarity:band.name};
  });
  const shaped={...q,sprint:true,a,extraSources:[...sources]};cache.set(q,shaped);return shaped;
 }
 return {route,score};
})();
function isSanBeta(){return typeof location!=='undefined'&&location.origin==='https://spakshots.github.io'}
function housingReleaseEnabled(){return isSanBeta()||globalThis.SAN_ENABLE_HOUSING_RELEASE===true}
function betaHousingDailyEdition(day,edition,beta=housingReleaseEnabled()){
 if(!beta||edition!==SAN_SPRINT_DAY_EDITION)return edition;
 return SAN_BETA_HOUSING.route(dailyQuestionIds(day,WEEK_BANK,true,edition))?SAN_BETA_DAILY_EDITION:edition;
}


/* Editorial rarity rotates by board, not by player, attempt, or device clock. */
const SAN_RARITY_START='2026-12-15';
const SAN_RARITY_PRACTICE=5;
const SAN_SPRINT_EDITION=7;
const SAN_SPRINT_DAY_EDITION=4;
const balancedSprintQuestions=new WeakMap();
const familiarDeepCuts=new Map(Object.entries({
 'sprint-week-loan-gear':['Cable','Card Reader'],
 'sprint-week-san-holidays':['Veterans Day'],
 'sprint-campussports':['Water Polo'],
 'sprint-allmajors':['Art History','Chemistry','Entrepreneurship','Real Estate'],
 'sprint-libraryspaces':['Esports Engagement Center'],
 'sprint-campusfood':['Which Wich'],
 'sprint-week-sd-cities':['San Marcos','National City','Solana Beach'],
 'sprint-week-water-classes':['Rowing'],
 }).map(([id,names])=>[id,new Set(names.map(Mesa.norm))]));
function balancedSprint(q){
 if(balancedSprintQuestions.has(q))return balancedSprintQuestions.get(q);
 const familiar=familiarDeepCuts.get(q.id);
 const originalOrder=new Map((q.balanceOrder||[]).map((key,i)=>[key,i]));
 const deep=q.a.filter(a=>a.points===85).map(a=>({a,key:Mesa.norm(a.names[0]),familiar:a.names.some(n=>familiar?.has(Mesa.norm(n))||ordinary(a))}));
 deep.sort((a,b)=>Number(b.familiar)-Number(a.familiar)||(originalOrder.get(a.key)??Infinity)-(originalOrder.get(b.key)??Infinity)||rarityHash(q.id+a.key)-rarityHash(q.id+b.key));
 // Take the most borderline third of the 85-point answers, not a random
 // fraction of all answers. Retain a Deep Cut on small banks unless their
 // only one is an edited, familiar outlier. Never touch the 100-point answer.
 const count=Math.max(deep.filter(a=>a.familiar).length,Math.min(Math.max(0,deep.length-1),Math.round(deep.length*.35)));
 const toRare=new Set(deep.slice(0,count).map(x=>x.a));
 const tuned=count?{...q,a:q.a.map(a=>toRare.has(a)?{...a,points:60,rarity:'Rare'}:a)}:q;
 const answerSource='https://markfreemanfilms.sdsu.edu/wp-content/uploads/2020/02/Free-Speech-NYTimes.pdf#page=3';
 const result=q.id==='sprint-week-traditions'?{...tuned,a:[...tuned.a,{names:['The Koala handouts','The Koala','Koala','Koala newspaper'],points:30,rarity:'Schooler',note:'Independent satirical newspaper historically distributed on campus.',source:answerSource}],extraSources:[...tuned.extraSources,answerSource]}:tuned;
 const complete=typeof extendVerifiedCourseArchive==='function'?extendVerifiedCourseArchive(result):result;
 balancedSprintQuestions.set(q,complete);return complete;
}
const rarityOrders=new WeakMap(),rarityVariants=new WeakMap();
const rarityDays=new Map(),rarityDayCounts=new Map();
let rarityLastDay='2026-12-14';
function rarityHash(value){
 let n=2166136261;
 for(let i=0;i<value.length;i++)n=Math.imul(n^value.charCodeAt(i),16777619);
 return n>>>0
}
const SAN_FACULTY_PRACTICE_EDITION=9,SAN_CATEGORY_PRACTICE_EDITION=10;
function facultyReleaseEnabled(){return isSanBeta()||globalThis.SAN_ENABLE_FACULTY_RELEASE===true}
function livePracticeRoute(index,beta=housingReleaseEnabled(),faculty=facultyReleaseEnabled()){
 if(index===BETA_LOCAL_ROOTS_PACK)return faculty?{edition:SAN_FACULTY_PRACTICE_EDITION,ids:BETA_LOCAL_ROOTS.ids.slice()}:null;
 if(index===BETA_EXOPLANETS_PACK)return faculty?{edition:SAN_FACULTY_PRACTICE_EDITION,ids:BETA_EXOPLANETS.ids.slice()}:null;
 if(index===BETA_ROAD_TRIP_PACK)return faculty?{edition:SAN_FACULTY_PRACTICE_EDITION,ids:BETA_ROAD_TRIP.ids.slice()}:null;
 if(index===BETA_NIGHT_SKY_PACK)return faculty?{edition:SAN_FACULTY_PRACTICE_EDITION,ids:BETA_NIGHT_SKY.ids.slice()}:null;
 if(index===BETA_ART_BIRDS_PACK)return faculty?{edition:SAN_FACULTY_PRACTICE_EDITION,ids:BETA_ART_BIRDS.ids.slice()}:null;
 if(index===BETA_BALLPARKS_PACK)return faculty?{edition:SAN_FACULTY_PRACTICE_EDITION,ids:BETA_BALLPARKS.ids.slice()}:null;
 if(index===BETA_TOWN_PACK)return faculty?{edition:SAN_FACULTY_PRACTICE_EDITION,ids:BETA_AROUND_TOWN.ids.slice()}:null;
 if(index===BETA_USGS_PACK)return faculty?{edition:SAN_FACULTY_PRACTICE_EDITION,ids:BETA_GNIS_OUTDOORS.ids.slice()}:null;
 if(index===BETA_BUS_PACK)return faculty?{edition:SAN_FACULTY_PRACTICE_EDITION,ids:BETA_MTS_BUS.ids.slice()}:null;
 if(index===BETA_AFTER_CLASS_PACK)return faculty?{edition:SAN_FACULTY_PRACTICE_EDITION,ids:BETA_AFTER_CLASS.ids.slice()}:null;
 const date=SAN_SPRINT_PRACTICE_DATES[index-SAN_SPRINT_FIRST_PRACTICE];
 if(date){
  if(date>=today())return null;
  const ids=dailyQuestionIds(date,WEEK_BANK,true,SAN_SPRINT_DAY_EDITION);
  if(faculty){const pinned=CATEGORY_ROTATION.dates[date];return {edition:pinned?SAN_CATEGORY_PRACTICE_EDITION:SAN_FACULTY_PRACTICE_EDITION,ids:pinned?pinned.slice():FACULTY_BETA.apply(ids,date,index),date}}
  return {edition:beta&&SAN_BETA_HOUSING.route(ids)?SAN_BETA_PRACTICE_EDITION:SAN_SPRINT_EDITION,ids,date}
 }
 const original=practiceRouteConfig(index);
 if(original&&faculty)return {edition:SAN_FACULTY_PRACTICE_EDITION,ids:FACULTY_BETA.apply(original.ids,null,index)};
 return original?{edition:beta&&SAN_BETA_HOUSING.route(original.ids)?SAN_BETA_PRACTICE_EDITION:SAN_RARITY_PRACTICE,ids:original.ids}:null
}
function rarityBoard(r){
 if(r.mode==='practice')return r.edition===SAN_RARITY_PRACTICE&&Number.isInteger(r.pack)?'p:'+r.pack:null;
 return r.rarityEdition===2&&r.day>=SAN_RARITY_START?'d:'+r.day:null
}
function rarityOccurrence(id,board){
 const data=board.slice(2);
 if(board[0]==='p'){
  let n=0;for(let i=0;i<Number(data);i++)if(practiceRouteConfig(i)?.ids.includes(id))n++;
  return n
 }
 while(rarityLastDay<data){
  rarityLastDay=Mesa.shift(rarityLastDay,1);
  const dayCount=new Map();
  for(const questionId of dailyQuestionIds(rarityLastDay,WEEK_BANK,false)){
   const n=rarityDayCounts.get(questionId)||0;
   dayCount.set(questionId,n);rarityDayCounts.set(questionId,n+1)
  }
  rarityDays.set(rarityLastDay,dayCount)
 }
 return rarityDays.get(data)?.get(id)??rarityHash(data+':'+id)
}
const ordinarySports=new Set(['lacrosse','club lacrosse','men’s lacrosse','women’s lacrosse','menslacrosse','womenslacrosse','lax','baseball','basketball','football','soccer','volleyball','softball','swimming','tennis','trackandfield','cheerleading','ultimatefrisbee','flagfootball'].map(Mesa.norm));
const familiarPlaces=new Set(['hepnerhall','lovelibrary','starbucks','pandaexpress','aztecstudentunion','viejasarena','snapdragonstadium','sdsutransitcenter']);
function ordinary(a){
 return a.names.some(n=>ordinarySports.has(Mesa.norm(n))||familiarPlaces.has(Mesa.norm(n)))
}
function rankedOptions(q){
 const stored=rarityOrders.get(q);if(stored)return stored;
 const rare=q.a.map((a,i)=>({a,i,key:rarityHash(q.id+':candidate:'+Mesa.norm(a.names[0]))})).filter(({a})=>!ordinary(a))
  .sort((x,y)=>y.a.points-x.a.points||x.key-y.key);
 const candidates=rare.filter(x=>x.a.points>=80).slice(0,5);
 for(const entry of rare)if(candidates.length<Math.min(3,rare.length)&&entry.a.points>=65&&!candidates.includes(entry))candidates.push(entry);
 if(!candidates.length&&rare.length)candidates.push(rare[0]);
 if(!candidates.length&&q.a.length)candidates.push({i:0});
 rarityOrders.set(q,candidates);
 return candidates
}
function scoredQuestion(q,r){
 if(!q)return q;
 if(r.mode==='practice'&&[SAN_FACULTY_PRACTICE_EDITION,SAN_CATEGORY_PRACTICE_EDITION].includes(r.edition)){
  const edition=r.edition===SAN_CATEGORY_PRACTICE_EDITION?SAN_BETA_PRACTICE_EDITION:livePracticeRoute(r.pack,true,false)?.edition;
  return scoredQuestion(q,{...r,edition});
 }
 if(r.mode==='practice'&&r.edition===SAN_BETA_PRACTICE_EDITION){
  return SAN_BETA_HOUSING.score(scoredQuestion(q,{...r,edition:r.pack>=SAN_SPRINT_FIRST_PRACTICE?SAN_SPRINT_EDITION:SAN_RARITY_PRACTICE}));
 }
 if(r.mode!=='practice'&&r.rarityEdition===SAN_BETA_DAILY_EDITION){
  return SAN_BETA_HOUSING.score(scoredQuestion(q,{...r,rarityEdition:SAN_SPRINT_DAY_EDITION}));
 }
 if(q.sprint)return (r.mode==='practice'?r.edition===SAN_SPRINT_EDITION:r.rarityEdition===SAN_SPRINT_DAY_EDITION)?balancedSprint(q):q;
 const board=rarityBoard(r);if(!board)return q;
 let cache=rarityVariants.get(q);
 if(!cache){cache=new Map();rarityVariants.set(q,cache)}
 if(cache.has(board))return cache.get(board);
 const choices=rankedOptions(q);
 if(!choices.length)return q;
 const seed=rarityHash(q.id+':'+board[0]),shift=rarityOccurrence(q.id,board);
 const gold=choices[(seed+shift)%choices.length].i;
 const a=q.a.map((answer,i)=>{
  const raw=answer.points;
  if(i===gold)return {...answer,points:100};
  let points=raw;
  if(ordinary(answer)&&raw>=80)points=52;
  else if(raw>=100)points=85;
  else if(!ordinary(answer)&&((raw>=43&&raw<=47)||(raw>=63&&raw<=67)||(raw>=78&&raw<=82))){
   // Nudge a small, fixed subset of borderline answers one adjacent tier.
   const tweak=rarityHash(q.id+':'+Mesa.norm(answer.names[0])+':'+board)%10;
   if(tweak===0)points=raw+4;
   if(tweak===1)points=raw-4;
  }
  return points===raw?answer:{...answer,points}
 });
 const scored={...q,a};cache.set(board,scored);return scored
}

(()=>{
'use strict';
const M=Mesa,$=s=>document.querySelector(s),main=$('#main');
const scoreApi=globalThis.SAN_SCORE_API||'./api/daily-comparison';
// Dates only: prompts and answers are served by the authoritative release endpoint.
const privateDailyDates=new Set(['2026-12-21','2026-12-23','2026-12-24','2026-12-25','2026-12-26','2026-12-27','2026-12-28','2026-12-29','2026-12-30','2026-12-31']);
const privateRoutes=new Map();
const privateDaily=(mode,day)=>!isSanBeta()&&['daily','replay'].includes(mode)&&
 privateDailyDates.has(day);
function loadPrivateDaily(day){
 if(privateRoutes.has(day))return privateRoutes.get(day);
 const url=new URL('daily-route',new URL(scoreApi,location.href));
 url.searchParams.set('day',day);
 const job=(async()=>{
  const reply=await fetch(url,{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(8000)});
  if(!reply.ok)throw Error('Daily unavailable');
  const r=await reply.json(),tiers=new Set([10,20,30,60,85,100]);
  if(r?.day!==day||r.round!==(privateDailyDates.has(day)?'daily-v5-'+day:day)||r.prompts?.length!==7||
    new Set(r.prompts.map(q=>q?.id)).size!==7||new Set(r.prompts.map(q=>q?.category)).size!==7||
    !r.prompts.some(q=>q.category==='Professors')||
    !r.prompts.every(q=>typeof q?.id==='string'&&typeof q.category==='string'&&typeof q.q==='string'&&
     Array.isArray(q.a)&&q.a.filter(a=>a?.points===100).length===1&&q.a.every(a=>tiers.has(a.points)&&
      Array.isArray(a.names)&&a.names.length&&a.names.every(n=>typeof n==='string'&&n.trim()))))
   throw Error('Invalid Daily route');
  return {...r,prompts:r.prompts.map(q=>({...q,sealedTier:true}))};
 })().catch(error=>{privateRoutes.delete(day);throw error});
 privateRoutes.set(day,job);
 return job;
}
const suggestionApi=new URL('suggestions',new URL(scoreApi,location.href)).href;
const KEY='mesa-rare-v2', EPOCH='2026-12-13', DEPTH_DAY='2026-12-15', STOP_MS=25000;
const VERIFIED_DAILY_BANK=new Map();
for(const [id,q,tag,note,sprint,src,extraSources,sources,rows] of SAN_DAILY_DEPTH_ADDON){
 let question=VERIFIED_DAILY_BANK.get(id);
 if(!question){
  question={id,q,tag,note,sprint,src,extraSources,sources,a:[]};VERIFIED_DAILY_BANK.set(id,question);
 }
 for(const [names,points,source] of rows)question.a.push(source?{names,points,source}:{names,points});
}
const DEC15_QUESTION_FIX='2026-12-15';
const DEC15_DUTCH_BROS={
 names:['Dutch Bros Coffee','Dutch Bros','Dutch Brothers','Dutch Bro’s'],
 points:20,source:'https://www.dutchbros.com/locations/ca/el-cajon',
 note:'Dutch Bros serves the wider SDSU area, and a College Area location was announced.'
};
const dec15Questions=new Map();
function dec15Question(id){
 if(dec15Questions.has(id))return dec15Questions.get(id);
 let q;
 if(id==='dec15-any-sdsu-professor'){
  const base=WEEK_BANK.find(q=>q.id==='beta-faculty-0');
  const byName=new Map(base.a.map(a=>[Mesa.norm(a.names[0]),a]));
  const existing=new Set(base.a.flatMap(a=>a.names.map(Mesa.norm)));
  for(const entry of VERIFIED_DAILY_BANK.values()){
   if(!entry.id.startsWith('daily-depth-faculty-'))continue;
   for(const a of entry.a){
    const key=Mesa.norm(a.names[0]);
    if(!key||existing.has(key)||byName.has(key))continue;
    byName.set(key,{...a,names:[a.names[0]],points:30});
   }
  }
  const lecturerSources=[
   ['https://politicalscience.sdsu.edu/people','Jesús Ayala-Candia|Mytili Bala|Grace Cheng|Luca Dal Pubel|Yvonne Gastelum|James W. Ingram III|John E. Mercurio|James Murren|Santiago Orozco Casas|James Samstad|Matthew Schneider'],
   ['https://ais.sdsu.edu/faculty','Jacob Alvarado Waipuk|Christopher Alvarado Waipuk|Ethan Banegas|Caleigh Cornell|Michael Leonard Cox|Mark Freeland|Desmond Hassing|Kellen M. Hernandez|Linda Locklear|Devon Lee Lomayesva|Cassady Lynch|Diana Ortiz|Caitlyn Thompson'],
   ['https://sociology.sdsu.edu/faculty-and-staff','José Briceño|Luciano N. Cruz|Daniel Davis|Daisy Gomez-Fuentes|Charlene Holkenbrink-Monk|Rachael Horn Langford|Kristopher Kohler|Matthew Rowe|Piero Weiss|Amy Wong']
  ];
  for(const [source,list] of lecturerSources)for(const name of list.split('|')){
   const key=Mesa.norm(name);
   if(existing.has(key)||byName.has(key))continue;
   byName.set(key,{names:[name],points:20,source});
  }
  const a=[...byName.values()];
  const recognized=new Set(a.flatMap(r=>r.names.map(Mesa.norm)));
  for(const [names,source] of SAN_DEC15_FACULTY_ADDITIONS){
   if(recognized.has(Mesa.norm(names[0])))continue;
   const available=names.filter(n=>!recognized.has(Mesa.norm(n)));
   for(const n of available)recognized.add(Mesa.norm(n));
   a.push({names:available,points:30,source});
  }
  q={...base,id,q:'Name any SDSU professor or lecturer.',a,
   note:'Faculty from any SDSU department count. The bank uses official SDSU faculty and department directories.'};
 }else if(id==='sprint-nearby-dining'){
  const base=scoredQuestion(WEEK_BANK.find(q=>q.id===id),{mode:'daily',day:DEC15_QUESTION_FIX,rarityEdition:5});
  if(!base)return undefined;
  const aliases=new Set(DEC15_DUTCH_BROS.names.map(Mesa.norm));
  const a=base.a.some(a=>a.names.some(n=>aliases.has(Mesa.norm(n))))?base.a:[...base.a,DEC15_DUTCH_BROS];
  q={...base,q:'Name an off-campus place to get food or a drink near SDSU.',a};
 }
 if(q)dec15Questions.set(id,q);
 return q;
}
const depthIds=day=>{
 if(day==='2026-12-16'&&typeof SAN_DEC16_ROUTE!=='undefined')return SAN_DEC16_ROUTE;
 const ids=SAN_DAILY_DEPTH_DATES[day];
 const faculty=day==='2026-12-17'&&ids?ids.map(id=>id==='daily-depth-faculty-1'?'verified-history-faculty':id):ids;
 return SAN_JANUARY_ACCESSIBLE.route(SAN_DECEMBER_ACCESSIBLE.route(faculty,day),day);
};
// Dec. 20 only: a distinct question and leaderboard for newly started rides.
const adjustedDailyDate='2026-12-20', adjustedDailyId='dec20-sdsu-sports';
const dec20Sports=(()=>{
 const varsity='https://goaztecs.com/', clubs='https://arc.sdsu.edu/sportclubs/teams',
  im='https://arc.sdsu.edu/intramurals/handbook', wake='https://arc.sdsu.edu/waterski/';
 const rows=[
  [10,varsity,'Football|American football','Basketball|Hoops|Men’s basketball|Women’s basketball','Soccer|Men’s soccer|Women’s soccer','Baseball','Volleyball|Indoor volleyball|Men’s volleyball|Women’s volleyball'],
  [20,varsity,'Softball','Lacrosse|Lax|Men’s lacrosse|Women’s lacrosse','Tennis|Men’s tennis|Women’s tennis','Golf|Men’s golf|Women’s golf','Track and field|Track|Track & field','Swimming|Swim|Swimming and diving'],
  [30,varsity,'Cross country|XC','Diving','Water polo|Men’s water polo|Women’s water polo'],
  [20,clubs,'Beach volleyball|Sand volleyball','Dance|Dance team'],
  [30,clubs,'Cycling|Biking','Ice hockey|Hockey','Rugby|Men’s rugby|Women’s rugby','Ultimate Frisbee|Ultimate|Frisbee|Men’s ultimate frisbee|Women’s ultimate frisbee','Surfing|Surf','Rowing|Crew'],
  [60,clubs,'Skiing|Ski','Snowboarding|Snowboard','Triathlon'],
  [60,wake,'Water skiing|Waterskiing|Waterski','Wakeboarding','Wakesurfing|Wake surfing'],
  [20,im,'Pickleball','Flag football'],
  [30,im,'Badminton','Dodgeball','Kickball'],
  [60,im,'Futsal','Spikeball|Roundnet'],
  [100,im,'Wiffle ball|Whiffle ball']
 ];
 return {id:adjustedDailyId,q:'Name a sport SDSU offers.',tag:'Aztec athletics',
  note:'Varsity, sport clubs, and intramurals all count.',src:varsity,extraSources:[clubs,im,wake],
  a:rows.flatMap(([points,source,...names])=>names.map(name=>({points,source,names:name.split('|')})))};
})();
const newDailyIds=(day,ids)=>!isSanBeta()&&day===adjustedDailyDate
 ?ids.map(id=>id==='spring-wbb-letterwinners'?adjustedDailyId:id):ids;
const dec16Scored=new Map();
function checkedDepthQuestion(r,id){
 if(r.mode==='practice'||r.rarityEdition!==SAN_DAILY_DEPTH_EDITION)return undefined;
 if(id===adjustedDailyId&&r.day===adjustedDailyDate)return dec20Sports;
 if(id==='verified-history-faculty')return {...dec15Question('dec15-any-sdsu-professor'),id,q:'Name an SDSU professor or lecturer, past or present.',note:'Current or former SDSU faculty count. Verified former instructors are worth more.'};
 if(r.day===DEC15_QUESTION_FIX){const q=dec15Question(id);if(q)return q;}
 const q=VERIFIED_DAILY_BANK.get(id)||scoredQuestion(WEEK_BANK.find(q=>q.id===id),{...r,rarityEdition:5});
 if(r.day!=='2026-12-16'||!q||typeof SAN_DEC16_BALANCE==='undefined')return q;
 if(dec16Scored.has(id))return dec16Scored.get(id);
 const p=SAN_DEC16_BALANCE[id];
 if(!p||p.edits.some(([i,name])=>q.a[i]?.names[0]!==name))return q;
 const a=q.a.slice();
 for(const [i,,points,names] of p.edits)a[i]={...a[i],points,names:names||a[i].names};
 const bank=id=>WEEK_BANK.find(item=>item.id===id)?.a||[];
 const known=bank('sprint-aztec-athlete');
 let extra=[];
 if(p.pool==='venues'){
  extra=bank('spring-weekend-indoor-concert-venues')
   .filter(row=>row.names[0]!=='Panama 66 Jazz Nights')
   .map(row=>({...row,source:'https://www.sandiego.org/things-to-do/article/indoor-live-music-venues-in-san-diego'}));
 }else if(p.pool==='athletes'){
  const roster=known.filter(row=>/^https:\/\/goaztecs\.com\/sports\/(?:football|baseball|(?:wo)?mens-basketball)\/roster(?:[/?]|$)/i.test(row.source||'')
   ||/^https:\/\/goaztecs\.com\/(?:2023-football-record-book-pdf|womens-basketball-record-book)(?:[/?]|$)/i.test(row.source||'')
   ||/^(?:Baseball|Football) 20\d{2}(?: |$)/i.test(row.note||''));
  const history=['spring-baseball-big-league-alums','spring-pro-baseball-2026','spring-baseball-california-draftees','spring-baseball-drafted-pitchers','spring-baseball-alltime-pitching','spring-baseball-career-home-runs','spring-baseball-career-steals','spring-baseball-all-america','spring-baseball-freshman-all-america'];
  const familiar=new Map(Object.entries({'tony gwynn':10,'marshall faulk':10,'ty france':30,'stephen strasburg':20,'rashaad penny':30,'donnel pumphrey':30,'matt araiza':30}));
  extra=[...bank('sprint-aztec-football'),...history.flatMap(bank),...roster]
   .map(row=>({...row,points:familiar.get(M.norm(row.names[0]))??(row.points===85?85:60)}));
  extra.unshift({names:['Tony Gwynn','Mr. Padre','Tony Gwynn Sr.'],points:10,source:'https://goaztecs.com/sports/baseball'},
   {names:['Stephen Strasburg','Strasburg'],points:20,source:'https://goaztecs.com/sports/baseball'});
 }
 if(p.pool){
  const used=new Set(a.flatMap(row=>row.names.map(M.norm)));
  for(const row of [...p.add,...extra]){
   if(used.has(M.norm(row.names[0])))continue;
   const names=row.names.filter(name=>{const k=M.norm(name);if(!k||used.has(k))return false;used.add(k);return true});
   if(names.length)a.push({...row,names,points:Math.min(85,row.points)});
  }
 }else a.push(...p.add);
 const adjusted={...q,q:p.prompt,note:p.note??q.note,tag:p.tag,a};dec16Scored.set(id,adjusted);return adjusted;
}
const bankFor=r=>r.mode==='practice'?(r.edition>=4?WEEK_BANK:r.edition===3?BANK_V3:BANK):(r.day>=DEPTH_DAY?WEEK_BANK:BANK);
const questionTier=(q,n)=>q?.sprint?SAN_SPRINT.tier(n):M.badge(n);
const html=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const empty=()=>({results:{},pending:null});
let db;try{db=JSON.parse(localStorage.getItem(KEY))||empty();if(!db.results||typeof db.results!=='object')db=empty()}catch{db=empty()}
// Only December 17's old Daily result is archived locally; no score is destroyed.
const didResetDay='2026-12-17',dailyGeneration='dec17-reset-1';
if(!isSanBeta()&&db.dailyGeneration?.[didResetDay]!==dailyGeneration){
 const prior={daily:db.results[didResetDay],replay:db.replayResults?.[didResetDay],pending:db.pending?.day===didResetDay?db.pending:undefined};
 if(prior.daily||prior.replay||prior.pending)(db.preResetDaily??={})[didResetDay]??=prior;
 delete db.results[didResetDay];
 if(db.replayResults)delete db.replayResults[didResetDay];
 if(db.pending?.day===didResetDay)db.pending=null;
 for(const old of [didResetDay,...[2,3,4,5].map(i=>'daily-v'+i+'-'+didResetDay)]){
  if(db.scoreQueue)delete db.scoreQueue[old];
  try{localStorage.removeItem('sk-score-'+old);localStorage.removeItem('sk-shared-'+old)}catch{}
 }
 (db.dailyGeneration??={})[didResetDay]=dailyGeneration;save();
}
let state=null, result=null, timer=null, toastTimer=null, suggestions=[], suggestionKey="", chosenSuggestion=0, lastMiss=-1000;
const prefs=db.prefs||={call:''};if(!prefs.soundMode){prefs.sound=true;prefs.soundMode='on'}
let uiCueSerial=0;
document.addEventListener('san-aztec-specific-cue',()=>{uiCueSerial++});
function chime(kind,points){
 if(prefs.sound){uiCueSerial++;MesaSfx.play(kind,points)}
}
document.addEventListener('click',e=>{
 if(!e.isTrusted||!prefs.sound)return;
 const target=e.target.closest?.('button,summary,input[type="button"],input[type="submit"],a.btn,a.az-btn,a.az-launch,a.az-back,[role="button"]');
 if(!target||target.matches(':disabled,[aria-disabled="true"],#hear-trolley'))return;
 if(target.matches('a')&&(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey))return;
 // Unlock audio inside the gesture. Wait for the action to play its own sound.
 const before=uiCueSerial;
 MesaSfx.arm();
 const fallbackCue=target.matches('#board-form .board-button')?'board-click':'menu-click';
 setTimeout(()=>{if(uiCueSerial===before)chime(fallbackCue)},0);
},true);
document.querySelector('#mesa-world').addEventListener('san-door-open',()=>chime('door-slide'));
const today=(now=new Date())=>M.routeDate(now,!isSanBeta()), label=d=>new Intl.DateTimeFormat('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'}).format(new Date(d+'T12:00:00Z'));
function flash(message){const t=$('#toast');t.textContent=message;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.textContent='',3200)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(db))}catch{}}
// iPadOS changes the visual viewport when its keyboard opens without
// resizing the layout viewport. Keep the current prompt and dock together.
const typingViewport=window.visualViewport;
const touchTyping=matchMedia('(any-pointer: coarse)');
let typingFrame=0,typingWidth=0,typingFullHeight=0;
function syncRideKeyboard(){
 const body=document.body,v=typingViewport;
 const field=document.activeElement?.id==='guess';
 if(v&&touchTyping.matches){
  const width=document.documentElement.clientWidth;
  const height=Math.max(v.height,innerHeight,document.documentElement.clientHeight);
  if(width!==typingWidth){typingWidth=width;typingFullHeight=height}
  else if(!field)typingFullHeight=height;
  else typingFullHeight=Math.max(typingFullHeight,height);
 }
 const active=!!(v&&touchTyping.matches&&field&&Math.abs(v.scale-1)<.04&&typingFullHeight-v.height>=100);
 body.classList.toggle('ride-keyboard',active);
 body.classList.toggle('ride-keyboard-tight',active&&v.height<260);
 if(active){
  body.style.setProperty('--ride-keyboard-top',Math.round(v.offsetTop)+'px');
  body.style.setProperty('--ride-keyboard-height',Math.floor(v.height)+'px');
 }else{
  body.style.removeProperty('--ride-keyboard-top');
  body.style.removeProperty('--ride-keyboard-height');
 }
}
function queueRideKeyboard(){
 if(!typingFrame)typingFrame=requestAnimationFrame(()=>{typingFrame=0;syncRideKeyboard()})
}
typingViewport?.addEventListener('resize',queueRideKeyboard,{passive:true});
typingViewport?.addEventListener('scroll',queueRideKeyboard,{passive:true});
addEventListener('resize',queueRideKeyboard,{passive:true});
document.addEventListener('focusin',queueRideKeyboard);
document.addEventListener('focusout',queueRideKeyboard);

function mount(markup,navName='play',focus=true,scene=false){
 const riding=markup.startsWith('<section class="ride');
 MesaWorld.view(scene?'home':riding?'ride':'utility');document.body.classList.toggle('home-view',scene);document.body.classList.toggle('ride-view',riding);
 if(!scene)document.body.classList.remove('first-load');
 main.innerHTML=markup;syncRideKeyboard();if(focus){window.scrollTo(0,0);main.focus({preventScroll:true})}
}
function stop(){clearInterval(timer);timer=null}
let homeDay='',resetAt=0,playedEntrance=false,scoreRevisitTicket=false;
function homeClock(){const target=$('#rollover');if(!target)return;const now=new Date(),day=today(now);if(homeDay!==day){homeDay=day;resetAt=M.nextRouteReset(now,!isSanBeta());if(target.dataset.day!==day){home(false);return}}const sec=Math.max(0,Math.ceil((resetAt-now)/1000));target.textContent='Next route in '+[Math.floor(sec/3600),Math.floor(sec%3600/60),sec%60].map(x=>String(x).padStart(2,'0')).join(':')}
function revealFirstArrival(view){
 function launch(){
  if(document.visibilityState==='hidden'&&view?.isConnected)return;
  document.removeEventListener('visibilitychange',launch);
  if(!view?.isConnected)return;
  view.classList.add('scene-first-load');document.body.classList.add('first-load');
  if(prefs.sound){
   const unlock=new AbortController(),arm=e=>{if(e.isTrusted&&prefs.sound)MesaSfx.arm()};
   for(const type of ['pointerup','keydown'])document.addEventListener(type,arm,{capture:true,signal:unlock.signal});
   setTimeout(()=>unlock.abort(),1600);
   MesaSfx.arm();
  }
  MesaWorld.arrive(()=>{if(view.isConnected&&prefs.sound&&!dialog.open)MesaSfx.play('arrive')});
  setTimeout(()=>{view.classList.remove('scene-first-load');document.body.classList.remove('first-load')},1050);
 }
 if(document.visibilityState==='hidden')document.addEventListener('visibilitychange',launch);
 else launch();
}
let latestRideIntent=0;
function home(focus=true){
 latestRideIntent++;
 stop();const scoreRideBack=scoreRevisitTicket&&!!main.querySelector('.run-ticket');
 scoreRevisitTicket=false;
 const travelMs=MesaWorld.to(0);const d=today(),done=db.results[d],pending=db.pending?.day===d,ready=!done&&!pending;
 const carried=globalThis.SanHomeReturn?.consume();
 const returning=Boolean(carried||main.querySelector('.run-ticket'));
 const intro=!returning&&!playedEntrance&&!matchMedia('(prefers-reduced-motion: reduce)').matches;playedEntrance=true;
 mount(`<section class="title-screen" aria-label="San Krillion title screen">
 <div class="title-shade" aria-hidden="true"></div>
 <div class="scene-title"><div class="scene-kicker">San Diego State edition</div><h1 class="selectable-wordmark">San Krillion</h1><p class="scene-description">Rarer answers take you farther.</p></div>
 <div class="scene-bottom"><form id="board-form" class="boarding"><button class="board-button${ready?' board-ready':''}" type="submit">${done?'View today’s score':pending?'Resume daily':'Begin Ride'}</button></form>
 <div class="scene-under"><button class="scene-how" data-go="choose-practice" aria-haspopup="dialog">Unlimited practice</button><button class="scene-how" data-go="help">How to play</button><button class="scene-how arrival-replay" id="hear-trolley" type="button" aria-label="Hear trolley: replay the arrival with sound"><span aria-hidden="true">♪</span> Hear trolley</button></div>
 <p class="scene-credits" id="rollover" data-day="${d}">New route at ${isSanBeta()?'midnight':'9 p.m.'} Pacific.</p></div></section>`,'play',focus,true);
 if(scoreRideBack&&prefs.sound){const view=$('.title-screen');globalThis.SanAztecAudio?.scoreRide(travelMs,true,()=>view?.isConnected&&!$('#az-modal[open]'));}
 if(intro)revealFirstArrival($('.title-screen'));
 else if(returning)queueMicrotask(()=>globalThis.SanHomeReturn?.play());
 $('#hear-trolley').addEventListener('click',e=>{
  const button=e.currentTarget;
  // Arm synchronously on the trusted click; replay only the arrival sound, even if other cues are muted.
  button.disabled=true;
  MesaSfx.play('hear-trolley');
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)MesaWorld.arrive();
  setTimeout(()=>{button.disabled=false},1610);
 });
 $('#board-form').addEventListener('submit',e=>{e.preventDefault();e.currentTarget.querySelector('.board-button')?.classList.remove('board-ready');start('daily')});homeClock();flushScores()
}
const practiceRoundDate=index=>SAN_SPRINT_PRACTICE_DATES[index-SAN_SPRINT_FIRST_PRACTICE];
const practiceDateText=day=>new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(day+'T12:00:00Z'));
function practiceDateUnlocked(index,day=today()){
 const date=practiceRoundDate(index);
 return !date||date<day;
}
function pastReplayTicket(day){
 const saved=db.replayResults?.[day]||db.archiveResults?.[day];
 return saved?.rows?.length===7?saved:null;
}
function pastDailyDates(day=today()){
 const dates=[];
 for(let date=M.shift(day,-1);date>=EPOCH;date=M.shift(date,-1))dates.push(date);
 return dates;
}
function availablePracticePacks(facultyPreference){
 return PRACTICE_PACKS.map((_,i)=>i).filter(i=>!practiceRoundDate(i)&&!!livePracticeRoute(i,undefined,facultyPreference));
}
function practiceDisplayName(index){
 const date=practiceRoundDate(index);
 if(date)return 'Practice · '+practiceDateText(date);
 const n=availablePracticePacks().indexOf(index);
 return n>=0?'Round '+(n+1):'Practice';
}
function practicePack(requested,facultyPreference){
 const available=availablePracticePacks(facultyPreference);
 const seed=Number.isInteger(requested)?requested:Number.isInteger(db.practiceDepthNext)?db.practiceDepthNext:68;
 const next=available.find(i=>i>=seed)??available[0];
 db.practiceDepthNext=available[(available.indexOf(next)+1)%available.length];save();return next;
}
function choosePractice(ranked=false){
 const current=Number.isInteger(db.practiceDepthNext)?db.practiceDepthNext:68;
 const currentRecord=i=>{const edition=livePracticeRoute(i,undefined,ranked?false:undefined)?.edition;return edition===SAN_CATEGORY_PRACTICE_EDITION?db.practiceBetaCategoryResults?.[i]:edition===SAN_FACULTY_PRACTICE_EDITION?db.practiceBetaFacultyResults?.[i]:edition===SAN_BETA_PRACTICE_EDITION?db.practiceBetaHousingResults?.[i]:edition===SAN_SPRINT_EDITION?db.practiceBalanceResults?.[i]:db.practiceRarityResults?.[i]};
 const themes=new Map([
  [66,'Campus essentials'],[67,'Greek life & athletics'],[68,'Streets & stadiums'],[69,'Campus shortcuts'],[70,'San Diego by trolley'],
  [BETA_AFTER_CLASS_PACK,'San Diego After Class'],[BETA_BUS_PACK,'Ride the Bus'],[BETA_USGS_PACK,'From Peaks to the Coast'],
  [BETA_TOWN_PACK,'Around Town'],[BETA_BALLPARKS_PACK,'Ballparks and Box Scores'],[BETA_ART_BIRDS_PACK,'Art and Wings'],
  [BETA_NIGHT_SKY_PACK,'Mount Laguna Night Sky'],[BETA_ROAD_TRIP_PACK,'California Road Trip'],[BETA_EXOPLANETS_PACK,'Worlds Beyond the Sun'],[BETA_LOCAL_ROOTS_PACK,'San Diego Roots']
 ]);
 const available=availablePracticePacks(ranked?false:undefined);
 const preferred=available.includes(current)?current:available[0];
 const dates=ranked?[]:pastDailyDates();
 const names=new Map(availablePracticePacks().map((i,n)=>[i,n+1]));
 const rides=available.map((i,index)=>{
  const record=currentRecord(i),title=themes.get(i)||'';
  return `<li><button type="button" class="practice-round-choice" data-practice-round="${i}" tabindex="${!dates.length&&index===0?0:-1}">
   <span class="practice-round-copy"><strong>Round ${names.get(i)}</strong>${title?`<span>${html(title)}</span>`:''}</span>
   <span class="practice-round-tail">${record?`<span class="practice-round-score">${M.score(record.rows)} pts</span>`:i===preferred?'<span class="practice-round-next">Up next</span>':''}<span class="practice-round-arrow" aria-hidden="true">›</span></span>
  </button></li>`;
 }).join('');
 const past=dates.map((day,index)=>{
  const themed=SAN_SPRINT.days[day]?.theme,record=pastReplayTicket(day);
  return `<li><button type="button" class="practice-round-choice" data-practice-day="${day}" tabindex="${index===0?0:-1}"${record?' aria-label="View score for '+html(practiceDateText(day))+': '+M.score(record.rows)+' points"':''}>
   <span class="practice-round-copy"><strong>${html(practiceDateText(day))}</strong>${themed?`<span>${html(themed)}</span>`:''}</span>
   <span class="practice-round-tail">${record?`<span class="practice-round-score">${M.score(record.rows)} pts</span>`:'<span class="practice-round-next">Replay</span>'}<span class="practice-round-arrow" aria-hidden="true">›</span></span>
  </button></li>`;
 }).join('');
 info(ranked?'Ranked practice rounds':'Practice rounds',`<section class="practice-picker" aria-labelledby="dialog-title"><p class="practice-picker-intro">7 stops · 25 seconds per stop</p>
 ${past||rides?`<div class="practice-round-list practice-collections" id="practice-round-list" aria-label="Available practice rounds">
 ${past?`<section aria-labelledby="practice-past-heading"><h3 id="practice-past-heading">Past daily rounds</h3><ul>${past}</ul></section>`:''}
 ${rides?`<section aria-labelledby="practice-standalone-heading"><h3 id="practice-standalone-heading">${ranked?'Ranked practice':'Standalone practice'}</h3><ul>${rides}</ul></section>`:''}
 </div>`:'<p>No practice rounds are available yet.</p>'}</section>`);
 const list=$('#practice-round-list');
 if(!list)return;
 list.addEventListener('click',e=>{
  const target=e.target.closest('.practice-round-choice');
  if(!target||!list.contains(target))return;
  const date=target.dataset.practiceDay;
  if(date){
   if(ranked||!pastDailyDates().includes(date))return;
   dialog.close();start('replay',date);return;
  }
  const pick=Number(target.dataset.practiceRound);
  if(practiceRoundDate(pick)||!availablePracticePacks(ranked?false:undefined).includes(pick))return;
  dialog.close();start('practice',today(),pick,ranked?false:undefined);
 });
 list.addEventListener('keydown',e=>{
  if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
  const buttons=[...list.querySelectorAll('.practice-round-choice')],at=buttons.indexOf(e.target);
  if(at<0)return;
  e.preventDefault();
  const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:Math.min(buttons.length-1,Math.max(0,at+(e.key==='ArrowDown'?1:-1)));
  buttons[at].tabIndex=-1;buttons[next].tabIndex=0;buttons[next].focus();
 });
}

const validRider=value=>/^[A-Za-z0-9][A-Za-z0-9 _-]{1,38}[A-Za-z0-9]$/.test(value);
window.addEventListener('sk-first-rider-saved',e=>{
 const name=String(e.detail||'');if(!validRider(name))return;
 prefs.rider=name;prefs.call=name;save();
});
async function start(mode,day=today(),pick,facultyPreference){
 const intent=++latestRideIntent;
 let manifest;
 if(mode==='daily'&&day!==today())return home();
 if(mode==='replay'){
  if(!pastDailyDates().includes(day))return home();
  const record=pastReplayTicket(day);
  if(record){chime('advance');result={...record,mode:'replay',day};showResults();return}
 }
 if(!(mode==='daily'&&db.results[day])&&!validRider(prefs.rider||'')){
  editRider(()=>start(mode,day,pick,facultyPreference));return
 }
 if(prefs.sound)MesaSfx.arm();
 const oldPending=mode==='daily'&&db.pending?.day===day?db.pending:null;
 const done=mode==='daily'?db.results[day]:null;
 const legacyReplay=mode==='replay'&&db.results[day]&&!db.results[day].sealedRound;
 if((privateDaily(mode,day)&&!oldPending&&!done&&!legacyReplay)||oldPending?.sealedRound){
  flash('Loading Daily ride…');
  try{
   manifest=await loadPrivateDaily(day);
   if(oldPending&&manifest.round!==oldPending.sealedRound)throw Error('Round mismatch');
   if(intent!==latestRideIntent)return;
  }catch{
   if(intent===latestRideIntent)flash('Daily ride is unavailable. Try again in a moment.');
   return;
  }
 }
 if(intent!==latestRideIntent)return;
 if(mode==='daily'&&day!==today())return home();
 stop();if(mode==='daily'&&db.results[day]){chime('advance');result={...db.results[day],tiered:!!db.results[day].tiered,mode,day};showResults(!!main.querySelector('#board-form'));return}
 // Reset only unfinished copies of the replaced launch lineup. Completed tickets,
 // pending score submissions and date-keyed leaderboards remain untouched.
 if(mode==='daily'&&day===DEC15_QUESTION_FIX&&db.pending?.day===day&&db.pending.routeIds?.[0]==='topic-dec15-design-title'){
  db.pending=null;save();
 }
 if(mode==='daily'&&db.pending?.day===day){state=db.pending;if(manifest)state.privatePrompts=manifest.prompts;if(!state.routeIds)state.routeIds=state.rarityEdition===SAN_DAILY_DEPTH_EDITION&&depthIds(state.day)?depthIds(state.day).slice():state.day<DEPTH_DAY?M.route(bankFor(state),state.seed).map(q=>q.id):dailyQuestionIds(state.day,bankFor(state),state.rarityEdition>=3,state.rarityEdition);if(!state.tiered){state.rows=state.rows.map(row=>row.points?{...row,points:M.rarity(row.points).points,examplePoints:M.rarity(row.examplePoints).points}:row);state.tiered=true;persist()}if(state.inTransit){nextRound();return}if(state.idx>=7){finish();return}MesaWorld.to(M.distance(state.rows));renderRound();return}
 state={mode,day,edition:mode==='practice'?SAN_RARITY_PRACTICE:undefined,rarityEdition:mode==='practice'?undefined:SAN_SPRINT.days[day]?betaHousingDailyEdition(day,SAN_SPRINT_DAY_EDITION):day>=SAN_RARITY_START?2:undefined,seed:mode==='practice'?String(Date.now()):day,idx:0,rows:[],deadline:null,reveal:false,inTransit:false,tiered:true};
 if(manifest){
  state.sealedRound=manifest.round;state.privatePrompts=manifest.prompts;
  state.routeIds=manifest.prompts.map(q=>q.id);
 }else if(mode==='practice'){state.pack=practicePack(pick,facultyPreference);let round=livePracticeRoute(state.pack,undefined,facultyPreference);if(!round){state.pack=practicePack(0,facultyPreference);round=livePracticeRoute(state.pack,undefined,facultyPreference)}state.edition=round.edition;state.routeIds=shufflePracticeQuestions(round.ids)}
 else{
  state.routeIds=dailyQuestionIds(state.day,bankFor(state),true,state.rarityEdition);
  if(facultyReleaseEnabled()&&state.day>='2026-12-15'){
   state.routeIds=FACULTY_BETA.apply(CATEGORY_ROTATION.apply(state.routeIds,state.day),state.day);
   if(SAN_SPRINT.days[state.day])state.rarityEdition=SAN_BETA_DAILY_EDITION;
  }
  const deeper=depthIds(state.day);
  if(deeper){state.routeIds=newDailyIds(state.day,deeper).slice();state.rarityEdition=SAN_DAILY_DEPTH_EDITION;}
 }
 nextRound();MesaWorld.depart?.();chime('depart')
}
function persist(){if(state?.mode==='daily'){const {privatePrompts,...saved}=state;db.pending=saved;save()}}
function nextRound(focusInput=false){
 stop();if(state.idx>=7){finish();return}
 state.reveal=false;state.inTransit=false;state.deadline=Date.now()+STOP_MS;
 MesaWorld.to(M.distance(state.rows));persist();renderRound(focusInput);
}
const DEC14_PAVILION_ANSWERS=[{"names":["Ellen Ochoa Pavilion","Ochoa Pavilion","West Commons"],"points":72,"source":"https://president.sdsu.edu/task-force-groups/honorary-namings"},{"names":["Charles B. Bell Jr. Pavilion","Charles B. Bell Pavilion","Charles Bell Pavilion","Bell Pavilion","East Commons"],"points":76,"source":"https://president.sdsu.edu/task-force-groups/honorary-namings"}];
const sharedCampusSpots=[
 ["Love Library",["Malcolm A. Love Library","SDSU Library"],20,"https://library.sdsu.edu/spaces/floor-maps"],
 ["Allan Bailey Library",["Bailey Library"],60,"https://alumni.sdsu.edu/page/eventspaces"],
 ["Library Addition",["SDSU Library Addition","Library Dome"],30,"https://library.sdsu.edu/spaces/floor-maps"],
 ["Esports Engagement Center",["Esports","EEC","SDSU Esports Engagement Center","Esports Center"],30,"https://esports.sdsu.edu/"],
 ["After-Hours Study Area",["24/7 Study Area","Library After-Hours Study Area"],60,"https://library.sdsu.edu/news/2025/hours-change"],
 ["Digital Humanities Center",["DHC","SDSU Digital Humanities Center"],60,"https://library.sdsu.edu/digital-humanities-center"],
 ["build IT Makerspace",["build IT","Library Makerspace"],60,"https://library.sdsu.edu/technology"],
 ["Mural Lounge",["Love Library Mural Lounge"],60,"https://library.sdsu.edu/spaces/floor-maps/love-library-2nd-floor"],
 ["Commuter Resource Center",["CRC","Commuter Resource Room"],60,"https://commuter.sdsu.edu/resource-center"],
 ["Aztec Student Union Student Lounge",["Student Union Lounge","Aztec Student Union Lounge"],60,"https://as.sdsu.edu/union/studentlounge/"]
]
;
const gatheringWording=new Set(['name a gathering spot or landmark on the sdsu campus.','name an sdsu campus landmark or gathering spot.']);
const sharedCampusCache=new WeakMap();
function addCampusGathering(q,r){
 if(!q||!gatheringWording.has(q.q.toLowerCase())||(!['practice','dev-preview'].includes(r.mode)&&r.day<'2026-12-17'))return q;
 if(sharedCampusCache.has(q))return sharedCampusCache.get(q);
 const a=q.a.slice(),owners=new Map(),sources=new Set(q.extraSources||[]);
 a.forEach((x,i)=>x.names.forEach(n=>{const k=M.norm(n);if(!owners.has(k))owners.set(k,i)}));
 for(const [name,aliases,points,source] of sharedCampusSpots){
  const names=[name,...aliases],indices=[...new Set(names.map(n=>owners.get(M.norm(n))).filter(Number.isInteger))];
  if(indices.length>1)continue;
  const i=indices[0]??a.length;
  const fresh=names.filter(n=>{const k=M.norm(n);if(owners.has(k))return false;owners.set(k,i);return true});
  if(fresh.length){a[i]=a[i]?{...a[i],names:[...a[i].names,...fresh]}:{names:fresh,points,source};sources.add(source)}
 }
 const patched={...q,a,extraSources:[...sources]};sharedCampusCache.set(q,patched);return patched;
}
function forQuestion(r,id){
 if(r.sealedRound)return r.privatePrompts?.find(q=>q.id===id);
 const base=SanCollegeDining.enrich(SAN_GREEK_ALIASES.enrich(checkedDepthQuestion(r,id)||scoredQuestion(bankFor(r).find(q=>q.id===id),r)));
 const club=r.day==='2026-12-16'&&id==='sprint-club-association'?WEEK_BANK.find(v=>v.id==='week-student-clubs'):null;
 const enriched=SanVerifiedCampus.enrich(base,r,club);
 const scoped=r.mode==='practice'?enriched:SAN_JANUARY_ACCESSIBLE.enrich(SAN_DECEMBER_ACCESSIBLE.word(enriched,r.day),r.day);
 const q=SanCampusDirectory.apply(SanOrgWave2.apply(SanFacultyWave2.apply(SanCurrentVenues.apply(addCampusGathering(SanAnswerExpansion.apply(scoped,r),r),r),r),r),r);
 if(!q||r.mode==='practice'||r.day!=='2026-12-14'||id!=='campus2')return q;
 return {...q,a:[...q.a,...DEC14_PAVILION_ANSWERS]};
}
function current(){return forQuestion(state,state.routeIds[state.idx])}
function track(s){return '<ol class="track" aria-label="Seven trivia rounds">'+Array.from({length:7},(_,i)=>{const r=s.rows[i],cl=r?(r.points?'hit':'miss'):i===s.idx?'live':'';return `<li class="${cl}" ${i===s.idx?'aria-current="step"':''}><span class="dot" aria-hidden="true">${r?(r.points?'✓':'·'):''}</span><span class="track-num" aria-hidden="true">${i+1}</span><span class="visually-hidden">Round ${i+1}${r?(r.points?' scored':' passed'):''}</span></li>`}).join('')+'</ol>'}
const levels=[[0,'Hepner Plaza','#ffcc83'],[450,'College Avenue','#ffb880'],[1050,'Stadium District','#ffa69c'],[1760,'Mission Valley','#a7dfcd'],[2480,'City Overlook','#bdd1ff'],[3150,'Bay Promenade','#ffe1a2']];
function zone(z){return levels.filter(x=>z>=x[0]).at(-1)||levels[0]}
function ride(body,cls='',z=0){
 const [_,name,color]=zone(z);
 return `<section class="ride ${cls}" aria-label="${html(name)}" style="--stop-color:${cls==='answering'?'#f8f8fb':color}">
 <div class="ride-shade" aria-hidden="true"></div><div class="scanlines" aria-hidden="true"></div>
 ${body}</section>`
}
// Score against accepted input; display the matched database name.
const answerLabel=row=>row.answer||row.guess||'Answer accepted';
function renderRound(focusInput=false){
 stop();suggestions=[];suggestionKey="";chosenSuggestion=0;const q=current(),s=state;if(!q)return finish();const r=s.rows[s.idx], z=M.distance(s.rows),willWait=s.reveal&&MesaWorld.isMoving(), modeName=s.mode==='dev-preview'?'Dev preview':s.mode==='daily'?'Daily route':s.mode==='archive'?'Archive route':s.mode==='replay'?'Daily replay':'Practice route', band=questionTier(q,r?.points||0);
 const prompt=`<section class="prompt-card" aria-labelledby="question">
 <h2 class="question" id="question">${html(sanPlainPrompt(q.q,s))}</h2><p class="hint" id="hint">${html(q.note)}</p></section>`;
 const dock=`<div class="answer-dock"><form class="answer-form" id="guess-form">
 <div class="clock-dial" id="clock-dial" role="timer" aria-label="Seconds remaining"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"></circle><circle id="clock-progress" class="clock-progress" cx="24" cy="24" r="21" pathLength="100" stroke-dasharray="100"></circle></svg><span class="clock" id="clock">${STOP_MS/1000}</span></div>
 <input id="guess" maxlength="140" aria-label="Your answer" aria-describedby="hint feedback" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="Type an answer…">
 <button class="btn primary" type="submit">GO</button></form>
 <div class="timer" aria-hidden="true"><span id="bar"></span></div>
 <div class="answer-status"><div class="answer-messages"><p class="feedback" id="feedback" role="status"></p><div id="correction" class="correction" role="group" aria-label="Spelling corrections" hidden></div></div><div class="subrow"><button class="linklike" data-go="skip">Skip</button></div></div></div>`;
 const reveal=r?`<div class="reveal ${r.points?'scored':'short-stop'}" style="--band:${band.color}" data-tier="${band.points===100?'San Krillion':band.name}">
 <div class="ticket-hero">${popPixels(r.points)}${r.points===100?'<span class="gold-rings" aria-hidden="true"><i></i><i></i></span><span class="gold-sweep" aria-hidden="true"></span>':''}<div class="tier-icon">${MesaEmblems.icon(r.points)}</div>
 <h2 class="tier-title">${band.name}</h2>
 <p class="guess-reveal">${r.points?'“'+html(answerLabel(r))+'”':r.reason==='time'?'Time’s up':'Stop skipped'}</p>
 <p class="score-lift"><span class="visually-hidden">+${r.points} points, ${M.rideDistance(r.points)} meters</span><span class="bigpoints" aria-hidden="true">+<b class="stamp-numeric">${r.points}</b> PTS</span><span class="gain" aria-hidden="true">${r.points?'+'+M.rideDistance(r.points)+' m':'0 m'}</span></p>
 <p class="tier-comment">${MesaEmblems.copy(r.points)}</p></div>
 ${s.mode!=='dev-preview'?`<div class="missing-answer"><button type="button" class="missing-answer-toggle" aria-expanded="false" aria-controls="missing-answer-form">Missing something?</button>
 <form id="missing-answer-form" class="missing-answer-form" hidden>
  <label class="visually-hidden" for="missing-answer-text">What’s missing from this question?</label>
  <div class="missing-answer-entry"><input id="missing-answer-text" name="suggestion" required minlength="3" maxlength="240" placeholder="What answer should count?" autocomplete="off" aria-describedby="missing-answer-note"><button type="submit" class="btn">Send</button></div>
  <small id="missing-answer-note">If you can, include a public source. No personal info.</small>
 </form><p class="missing-answer-status" role="status"></p></div>`:''}
 <div class="buttons"><button class="btn primary" id="advance" data-go="advance" data-label="${s.idx===6?'See final ticket':'Next question'}" ${willWait?'data-waiting disabled':''}>${willWait?'Rolling…':s.idx===6?'See final ticket':'Next question'}</button></div></div>`:'';
 const hud=`<div class="round-hud"><div class="round-key"><h1 class="round-label">${s.mode==='dev-preview'?'DEV PREVIEW · ':''}STOP ${s.idx+1}/7</h1><span class="visually-hidden">${modeName} · ${html(zone(z)[1])}</span>${track(s)}</div>
 <div class="ride-meters"><span class="score-pill" id="live-score">${M.score(s.rows)} pts</span><span class="score-pill" id="live-height">${M.distanceLabel(z)}</span></div></div>`;
 const body=s.reveal?`<div class="ride-inner">${hud}<div class="ride-space" aria-hidden="true"></div><article class="panel ride-panel ticket-revealed">${reveal}</article></div>`:`<div class="ride-inner stage-layout">${hud}${prompt}${dock}</div>`
 mount(ride(body,s.reveal?(r?.points===100?'revealing deep-ticket':'revealing'):'answering',z),s.mode==='archive'?'archive':'play',false);
 window.scrollTo(0,0);
 if(s.reveal){if(s.mode!=='dev-preview')bindMissingAnswer(q.id);if(r?.points&&willWait)animateReward(r,band);if(!willWait&&!dialog.open)$('#advance').focus({preventScroll:true});return}
 const f=$('#guess-form');f.addEventListener('submit',e=>{e.preventDefault();submit()});const entry=$('#guess');entry.addEventListener('input',clearCorrection);
 // Keep the iPad keyboard from dismissing and shifting the target before a tap's click.
 $('#correction').addEventListener('pointerdown',e=>{
  if(document.activeElement===entry&&e.button===0&&e.target.closest('button.suggestion'))e.preventDefault();
 });
 entry.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.code==='NumpadEnter'){
   if(e.isComposing||e.keyCode===229)return;
   e.preventDefault();
   if(!e.repeat)submit();
   return;
  }
  if(!suggestions.length)return;
  if(e.key==='Escape'){e.preventDefault();clearCorrection();return}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();chosenSuggestion=chosenSuggestion<0?(e.key==='ArrowDown'?0:suggestions.length-1):(chosenSuggestion+(e.key==='ArrowDown'?1:suggestions.length-1))%suggestions.length;drawCorrection()}
 });
 if(s.deadline){tick();if(!state.reveal)timer=setInterval(tick,150)}
 if(!s.reveal&&(focusInput||matchMedia('(any-pointer:fine)').matches)&&entry.isConnected){entry.focus({preventScroll:true});}
}
function bindMissingAnswer(question){
 const toggle=$('.missing-answer-toggle'),form=$('#missing-answer-form'),field=$('#missing-answer-text'),status=$('.missing-answer-status');
 const send=form.querySelector('button[type="submit"]');
 toggle.addEventListener('click',()=>{
  const open=form.hidden;form.hidden=!open;toggle.setAttribute('aria-expanded',String(open));
  if(open)field.focus({preventScroll:true});
 });
 field.addEventListener('input',()=>field.setCustomValidity(''));
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(send.disabled)return;
  const suggestion=field.value.trim();
  if(suggestion.length<3){field.setCustomValidity('Enter at least 3 characters.');field.reportValidity();return}
  send.disabled=true;status.textContent='Sending…';
  try{
   const response=await fetch(suggestionApi,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,suggestion}),cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(12000)});
   if(!response.ok)throw Error(response.status===429?'Submission limit reached. Try again tomorrow.':'Couldn’t send just now. Try again.');
   if(!(await response.json()).ok)throw Error('Couldn’t send just now. Try again.');
   form.reset();form.hidden=true;toggle.hidden=true;status.textContent='Thanks. Suggestion sent.';
   if(!$('#advance')?.disabled)$('#advance')?.focus({preventScroll:true});
  }catch(e){status.textContent=e.message.startsWith('Submission limit')?e.message:'Couldn’t send just now. Try again.';}
  finally{send.disabled=false;}
 });
}
function animateReward(r,band){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const numeric=$('.stamp-numeric');
 if(numeric){const began=performance.now(),ms=r.points>=85?460:330;
  const roll=t=>{if(!numeric.isConnected)return;const k=Math.min(1,Math.max(0,(t-began)/ms));
   numeric.textContent=String(Math.round(r.points*(1-Math.pow(1-k,2))));
   if(k<1)requestAnimationFrame(roll)};
  requestAnimationFrame(roll);
 }
 const from=$('.tier-icon'),to=$('#live-score');if(!from||!to||!from.animate)return;
 const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();
 if(a.top<0||a.bottom>innerHeight||b.top<0)return;
 const x=a.x+a.width/2,y=a.y+a.height/2,dx=b.x+b.width/2-x,dy=b.y+b.height/2-y;
 const chip=document.createElement('span');chip.className='flight-score';chip.setAttribute('aria-hidden','true');
 chip.style.cssText='--flight-color:'+band.color+';left:'+x+'px;top:'+y+'px';chip.textContent='+'+r.points;
 main.appendChild(chip);
 const flight=chip.animate([
  {transform:'translate(-50%,-50%) scale(.60)',opacity:0,offset:0},
  {transform:'translate(-50%,-150%) scale(1.16)',opacity:1,offset:.23},
  {transform:`translate(calc(-50% + ${dx*.52}px),calc(-50% + ${dy*.48-21}px)) scale(.90)`,opacity:1,offset:.73},
  {transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.32)`,opacity:0,offset:1}
 ],{duration:r.points>=85?790:630,delay:125,easing:'cubic-bezier(.32,.12,.28,1)',fill:'both'});
 flight.finished.then(()=>{chip.remove();if(to.isConnected)to.animate([{transform:'translateY(0) scale(1)'},{transform:'translateY(-7px) scale(1.15)',outline:'3px solid '+band.color,offset:.35},{transform:'translateY(2px) scale(.98)',offset:.66},{transform:'translateY(0) scale(1)'}],{duration:365,easing:'ease-out'})},()=>chip.remove())
}
function tick(){
 if(!state?.deadline||state.reveal||state.inTransit)return;
 const ms=Math.max(0,state.deadline-Date.now()),clock=$('#clock');if(!clock)return;
 if(!ms){lock(null,'time');return}
 const sec=Math.ceil(ms/1000),ratio=Math.min(1,ms/STOP_MS);
 if(clock.textContent!==String(sec))clock.textContent=sec;
 $('#clock-progress').style.strokeDashoffset=String((1-ratio)*100);
 $('#bar').style.transform='scaleX('+ratio+')';
}

function popPixels(points){
 if(!points)return '';const n=points===100?18:points>=85?13:points>=60?10:6;
 return '<span class="pop-pixels" aria-hidden="true">'+Array.from({length:n},(_,i)=>{
  const a=(i/n)*Math.PI*2,d=(points>=85?123:68)+(i%4)*13;
  return `<i style="--dx:${Math.round(Math.cos(a)*d)}px;--dy:${Math.round(Math.sin(a)*d*.63)}px;--delay:${i%4*22}ms"></i>`
 }).join('')+'</span>';
}
function clearCorrection(){
 suggestions=[];suggestionKey='';chosenSuggestion=0;$('#guess').removeAttribute('aria-invalid');const box=$('#correction');box.hidden=true;box.replaceChildren();$('#feedback').textContent='';
}
function drawCorrection(){
 const box=$('#correction');$('#feedback').textContent='';
 box.innerHTML=suggestions.map((x,i)=>`<button type="button" class="suggestion" data-go="correct" data-day="${i}" data-highlighted="${i===chosenSuggestion}" aria-label="Accept ${html(x.names[0])}">${html(x.names[0])}</button>`).join('');
 box.hidden=false;
 const viewport=$('.answer-messages'),selected=box.children[chosenSuggestion];
 viewport.scrollTop=0;
 if(selected)viewport.scrollTop=Math.max(0,selected.getBoundingClientRect().bottom-viewport.getBoundingClientRect().bottom);
}
function submit(){
 if(!state||state.reveal||state.inTransit)return;
 if(state.deadline&&Date.now()>=state.deadline){lock(null,'time');return}
 const inp=$('#guess'),v=inp.value.trim(),key=M.norm(v);
 if(!key){clearCorrection();$('#feedback').textContent='Type an answer first.';inp.focus();return}
 if(suggestions.length&&key===suggestionKey){acceptCorrection(chosenSuggestion);return}
 const q=current(),a=M.match(q,v);
 // Any expansion or alternate label is a proposal, never an automatic score.
 if(a&&key===M.norm(a.names[0])&&!SAN_GREEK_ALIASES.symbolic(q,v)){lock(a,'answer',v);return}
 clearCorrection();
 const partials=M.personNameSuggestions(q,v);
 const people=partials.length?[...new Set([...(a?[a]:[]),...partials])]:[];
 if(people.length>6){
  $('#feedback').textContent='More than one match. Type a full name.';
  inp.focus({preventScroll:true});return;
 }
 suggestions=people.length?people:a?[a]:SAN_GREEK_ALIASES.ambiguous(q,v)?[]:M.suggest(q,v);
 if(people.length>1)chosenSuggestion=-1;
 suggestionKey=key;
 if(suggestions.length){drawCorrection();inp.focus({preventScroll:true})}
 else {
  const feedback=$('#feedback');feedback.textContent='Not an answer';
  inp.setAttribute('aria-invalid','true');inp.focus({preventScroll:true});
  const end=inp.value.length;inp.setSelectionRange(end,end);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&inp.animate){
   inp.getAnimations().forEach(a=>a.cancel());
   inp.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(5px)'},{transform:'translateX(-4px)'},{transform:'translateX(3px)'},{transform:'translateX(0)'}],{duration:230,easing:'ease-out'})
  }
  if(performance.now()-lastMiss>220){lastMiss=performance.now();chime('miss')}
 }
}
function acceptCorrection(i){
 if(!state||state.reveal||state.inTransit||!suggestions[i]||M.norm($('#guess')?.value.trim()||'')!==suggestionKey)return;
 if(state.deadline&&Date.now()>=state.deadline){lock(null,'time');return}
 lock(suggestions[i],'answer',suggestions[i].names[0]);
}
function lock(a,reason='answer',guess=''){
 if(!state||state.reveal||state.inTransit)return;stop();const q=current(),hit=a?(state.sealedRound?M.badge(a.points):q.sprint?SAN_SPRINT.tier(a.points):M.rarity(a.points)):M.badge(0);
 const from=M.score(state.rows);
 state.rows[state.idx]={id:q.id,...(state.sealedRound?{prompt:q.q,category:q.category}:{}),answer:a?.names[0]||'',guess:a?guess:'',points:hit.points,reason};state.reveal=true;
 MesaWorld.feedback(hit.points,hit.color,from);MesaWorld.to(M.distance(state.rows));chime(a?'correct':'brake',hit.points);persist();renderRound()
}
function advance(){if(!state?.reveal||MesaWorld.isMoving())return;chime('advance');state.idx++;nextRound(true)}
function finish(){
 stop();result={mode:state.mode,day:state.day,pack:state.pack,rows:state.rows.slice(),tiered:true,timedPractice:state.mode==='practice',edition:state.edition,rarityEdition:state.rarityEdition};
 if(state.sealedRound){result.sealedRound=state.sealedRound;result.privatePrompts=state.privatePrompts}
 if(state.mode==='dev-preview'){showResults();return}
 if(state.mode==='daily'){db.results[state.day]={rows:result.rows,tiered:true,rarityEdition:state.rarityEdition,sealedRound:state.sealedRound};db.pending=null}
 else if(state.mode==='practice'){const key=state.edition===SAN_CATEGORY_PRACTICE_EDITION?'practiceBetaCategoryResults':state.edition===SAN_FACULTY_PRACTICE_EDITION?'practiceBetaFacultyResults':state.edition===SAN_BETA_PRACTICE_EDITION?'practiceBetaHousingResults':state.edition===SAN_SPRINT_EDITION?'practiceBalanceResults':state.edition>=SAN_RARITY_PRACTICE?'practiceRarityResults':state.edition===4?'practiceRefreshResults':'practiceDepthResults';db[key]??={};db[key][state.pack]=result}
 else if(state.mode==='replay'){db.replayResults??={};const {privatePrompts,...saved}=result;if(db.replayResults[state.day])result=db.replayResults[state.day];else db.replayResults[state.day]=saved;}
 else if(state.mode==='archive'&&!db.results[state.day]){db.archiveResults??={};db.archiveResults[state.day]=result}
 queueScore(result);save();showResults()
}
function roundKey(r){
 if(!r?.tiered||r.mode==='dev-preview'||r.rows?.length!==7)return null;
 if(r.mode==='practice'&&[9,10].includes(r.edition))return null; // Keep beta faculty practice local until a fresh ranking namespace is enabled.
 if(r.mode==='practice')return Number.isInteger(r.pack)?'practice-'+(r.edition>=3?'v'+r.edition+'-':r.timedPractice?'v2-':'v1-')+(r.pack+1):null;
 if(r.sealedRound&&[r.day,'daily-v5-'+r.day].includes(r.sealedRound))return r.sealedRound;
 if(r.day===adjustedDailyDate&&r.rows.some(row=>row?.id===adjustedDailyId))return 'daily-v5-'+r.day;
 return r.day&&[2,3,4,5].includes(r.rarityEdition)?'daily-v'+r.rarityEdition+'-'+r.day:r.day||null;
}
function tokenKey(round){return scoreScope+'score-'+round}
const scoreScope=isSanBeta()?'sk-beta-':'sk-';
function sharedKey(round){return scoreScope+'shared-'+round}
const scoreRequests=new Map();
function queueScore(r){
 const round=roundKey(r);
 // The ticket and local save must work even when leaderboard publishing is unavailable.
 if(!round||!globalThis.isSecureContext)return;
 let token='';
 try{
  if(localStorage.getItem(sharedKey(round)))return;
  token=localStorage.getItem(tokenKey(round))||'';
 }catch{}
 if(!token){
  try{token=globalThis.crypto?.randomUUID?.()||''}catch{}
  if(!token)return;
  try{localStorage.setItem(tokenKey(round),token)}catch{}
 }
 db.scoreQueue??={};db.scoreQueue[round]??={round,token,stops:r.rows.map(x=>x.points),...(validRider(prefs.rider||'')?{rider:prefs.rider}:{})}
}
function submitQueued(round){
 if(!globalThis.isSecureContext)return Promise.resolve(null);
 if(scoreRequests.has(round))return scoreRequests.get(round);
 const data=db.scoreQueue?.[round];if(!data)return Promise.resolve(null);
 const job=(async()=>{
  try{
   const payload=round===didResetDay&&!isSanBeta()?{...data,generation:dailyGeneration}:data;
   const reply=await fetch(scoreApi,{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify(payload),signal:AbortSignal.timeout(6000),keepalive:true});
   if(!reply.ok)return null;
   const d=await reply.json();
   delete db.scoreQueue[round];save();
   try{localStorage.setItem(sharedKey(round),'1')}catch{}
   return d
  }catch{return null}
 })().finally(()=>scoreRequests.delete(round));
 scoreRequests.set(round,job);return job
}
function flushScores(){for(const round of Object.keys(db.scoreQueue||{}))submitQueued(round)}
function routeLog(r){
 const questions=bankFor(r);
 return `<ol class="simple-log" aria-label="Ranks by question">${r.rows.map((row,i)=>{
  const q=r.sealedRound?forQuestion(r,row.id):checkedDepthQuestion(r,row.id)||questions.find(q=>q.id===row.id),band=questionTier(q,row.points),place=q?.tag||row.category||'Campus trivia';
  const why=row.points?band.name:row.reason==='time'?'Timed out':'Skipped';
  const picked=row.points?answerLabel(row):row.reason==='time'?'Time expired':'No answer';
  return `<li style="--ink:${row.points?band.color:'#a5afc2'}">
   <details class="stop-entry" name="answer-stops" data-stop="${i}">
    <summary class="stop-summary"><span class="simple-log-number">${i+1}</span>
     <span class="stop-copy"><span class="simple-log-question" title="${html(sanPlainPrompt(q?.q||row.prompt||place,r))}">${html(sanPlainPrompt(q?.q||row.prompt||place,r))}</span><span class="stop-guess">${html(picked)}</span></span>
     <span class="simple-log-tier">${row.points?MesaEmblems.icon(band.points):''}${why}</span><strong class="stop-points">+${row.points}</strong></summary>
    <div class="score-disclosure-body"><div class="answer-explorer" data-explorer></div></div>
   </details>
  </li>`
 }).join('')}</ol>`
}
const displayTierGroups=tiers=>tiers.filter(t=>t.points!==15).map(t=>{
 const values=t.points===20&&tiers.some(b=>b.points===15)?[15,20]:[t.points];
 return {...t,values,pointsLabel:values.join(' or ')};
});
function mountAnswerExplorer(details,q){
 const panel=details.querySelector('[data-explorer]');
 if(!panel||panel.dataset.ready)return;
 panel.dataset.ready='1';
 if(!q){panel.textContent='No answer list is available for this older stop.';return}
 const {browse,counts,pageSize}=SanAnswerExplorer,totals=counts(q);
 const groups=displayTierGroups(q.sprint?SAN_SPRINT.tiers:M.TIERS);
 let tier=0,hits=[],shown=0;
 const label='Search answers at stop '+(Number(details.dataset.stop)+1);
 const sources=[...new Set([q.src,...(q.extraSources||[])])].filter(url=>typeof url==='string'&&url.startsWith('https://'));
 function sourceName(url){
  const u=new URL(url),host=u.hostname.replace(/^www\./,''),path=u.pathname;
  if(path.includes('2020-2021-general-catalog'))return '2020–21 SDSU catalog';
  if(host==='goaztecs.com'){
   if(path==='/football-archives')return 'SDSU football archives';
   if(path.includes('aztecs-drafted-in-the-nfl'))return 'SDSU NFL draft history';
   if(path.includes('hall-of-fame'))return 'Aztec Hall of Fame';
   const team=path.match(/^\/sports\/([^/]+)\/roster/)?.[1];
   if(team)return 'SDSU '+team.replace(/^(mens|womens)-/,(_,sex)=>sex.slice(0,-1)+'’s ').replace(/-/g,' ')+' roster';
  }
  if(host==='data.sandiego.gov')return 'City of San Diego street data';
  if(path.includes('college-cpu-addendum'))return 'College Area street map';
  if(path.includes('/community-plans'))return 'City of San Diego community plans';
  if(host==='eatatsdsu.com')return 'SDSU Dining';
  if(host==='sdmts.com')return 'MTS station list';
  if(host==='registrar.sdsu.edu')return 'SDSU Registrar';
  if(host==='admissions.sdsu.edu')return 'SDSU admissions';
  return host
 }
 panel.innerHTML=`<div class="answer-categories" role="group" aria-label="Filter answers by points"><button type="button" data-tier="0" aria-pressed="true">All <span>${q.a.length}</span></button>${groups.slice().reverse().map(b=>{const n=b.values.reduce((sum,p)=>sum+(totals.get(p)||0),0);return `<button type="button" data-tier="${b.points}" aria-pressed="false" ${n?'':'disabled'} style="--answer-ink:${b.color}" title="${b.pointsLabel} points">${b.name} <span>${n}</span></button>`}).join('')}</div>
  <input type="search" class="answer-search" placeholder="Search answers…" aria-label="${label}" autocomplete="off">
  <p class="answer-count" role="status"></p><ul class="explorer-list" tabindex="0" aria-label="Accepted answers"></ul>
  ${sources.length?`<details class="explorer-sources"><summary>Sources</summary><div class="score-disclosure-body"><div>${sources.map(url=>`<a href="${html(url)}" target="_blank" rel="noopener">${html(sourceName(url))}</a>`).join('')}</div></div></details>`:''}`;
 const field=panel.querySelector('input'),list=panel.querySelector('.explorer-list'),msg=panel.querySelector('.answer-count');
 function append(){
  if(shown>=hits.length)return;
  const next=hits.slice(shown,shown+pageSize*2);
  list.insertAdjacentHTML('beforeend',next.map(x=>`<li style="--answer-ink:${x.band.color}"><span>${html(x.name)}${x.note?`<small>${html(x.note)}${x.archive?' · 2020–21 catalog':''}</small>`:''}</span><strong>+${x.band.points}<span class="visually-hidden"> points</span></strong></li>`).join(''));
  shown+=next.length;
 }
 function draw(){
  const category=groups.find(b=>b.points===tier);
  const found=browse(q,category?.values||0,field.value,Infinity);
  hits=found.rows;shown=0;list.replaceChildren();list.scrollTop=0;append();
  msg.textContent=(found.total===0?'No matching answers':`${found.total} accepted answer${found.total===1?'':'s'}`)+(category&&found.total?' · '+category.name+' · '+category.pointsLabel+' pts':'');
 }
 list.addEventListener('scroll',()=>{
  if(list.scrollHeight-list.scrollTop-list.clientHeight<Math.max(160,list.clientHeight))append();
 },{passive:true});
 panel.querySelector('.answer-categories').addEventListener('click',e=>{
  const b=e.target.closest('[data-tier]');if(!b)return;tier=Number(b.dataset.tier);
  for(const el of panel.querySelectorAll('[data-tier]'))el.setAttribute('aria-pressed',String(el===b));
  draw()
 });
 field.addEventListener('input',draw);
 draw()
}
function animateScoreDisclosures(ticket,prepareStop){
 if(typeof ticket?.animate!=='function'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const stops=[...ticket.querySelectorAll('.stop-entry')];
 // Native grouping is the fallback; with motion, fold the old row as the next opens.
 for(const stop of stops)stop.removeAttribute('name');
 const folding=new WeakMap();
 const desired=d=>folding.get(d)?.open??d.open;
 function move(d,open){
  const body=d.querySelector(':scope > .score-disclosure-body');if(!body)return;
  const underway=folding.get(d),start=d.open?body.getBoundingClientRect().height:0;
  if(underway)underway.run.cancel();
  if(!open&&body.contains(document.activeElement))d.querySelector(':scope > summary').focus({preventScroll:true});
  if(open){d.open=true;if(d.classList.contains('stop-entry'))prepareStop(d)}
  const target=open?body.scrollHeight:0;
  d.dataset.folding=open?'open':'closed';
  body.style.overflow='clip';
  const run=body.animate([{height:start+'px',opacity:start?1:.4},{height:target+'px',opacity:open?1:.4}],
   {duration:open?255:205,easing:open?'cubic-bezier(.22,.72,.26,1)':'cubic-bezier(.4,0,.55,1)',fill:'both'});
  folding.set(d,{run,open});
  run.finished.then(()=>{
   if(folding.get(d)?.run!==run)return;
   d.open=open;delete d.dataset.folding;body.style.overflow='';folding.delete(d);run.cancel();
  },()=>{});
 }
 ticket.addEventListener('click',e=>{
  const summary=e.target.closest('summary'),d=summary?.parentElement;
  if(!d?.matches('.stop-entry,.leaderboard,.explorer-sources')||!d.querySelector(':scope > .score-disclosure-body'))return;
  e.preventDefault();const open=!desired(d);
  if(open&&d.classList.contains('stop-entry'))for(const other of stops)if(other!==d&&desired(other))move(other,false);
  move(d,open)
 })
}
function showResults(scoreRevisit=false){
 stop();const r=result,n=M.score(r.rows),z=M.distance(r.rows);scoreRevisitTicket=scoreRevisit&&r.mode==='daily';
 const preview=r.mode==='dev-preview';
 const stamp=preview?'Dev preview · '+practiceDateText(r.day):r.mode==='daily'?'Route #'+M.number(r.day):r.mode==='archive'?'Archive #'+M.number(r.day):r.mode==='replay'?'Daily replay · '+practiceDateText(r.day):Number.isInteger(r.pack)?practiceDisplayName(r.pack):'Practice';
 const travelMs=MesaWorld.to(z);mount(ride(`<div class="result-inner run-shell"><article class="run-ticket simple-ticket" aria-labelledby="run-title">
  <div class="scorecard-brand"><span class="score-wordmark">San Krillion</span><span class="simple-route">${stamp}</span></div>
  <header class="simple-score"><div><h1 id="run-title">${n}<span> pts</span></h1></div>
  ${roundKey(r)?'<div class="simple-standing" id="compare-result" role="status"></div>':''}</header>
  ${roundKey(r)?'<details class="leaderboard" id="leaderboard"><summary>Leaderboard</summary><div class="score-disclosure-body"><p class="leaderboard-note" id="leaderboard-note">Loading this round…</p><ol id="leaderboard-scores"></ol></div></details>':''}
  ${r.mode==='practice'&&[SAN_FACULTY_PRACTICE_EDITION,SAN_CATEGORY_PRACTICE_EDITION].includes(r.edition)?'<p class="caption">Faculty practice · unranked</p>':''}
  ${routeLog(r)}
  ${preview?'<p class="caption" id="dev-preview-replay-status" role="status">No scores saved or posted.</p>':''}
  <footer class="simple-actions">${r.mode==='practice'?`<button class="btn primary" data-go="${facultyReleaseEnabled()&&![SAN_FACULTY_PRACTICE_EDITION,SAN_CATEGORY_PRACTICE_EDITION].includes(r.edition)?'ranked-practice-next':'practice'}"${Number.isInteger(r.pack)?` data-day="${(r.pack+1)%PRACTICE_PACKS.length}"`:''}>Next practice</button>`:''}${preview?'<button class="btn primary" data-go="dev-preview-again">Play again</button>':'<button class="btn share-score-trigger" data-go="share" aria-haspopup="dialog">Share scorecard</button>'}<button class="btn ${r.mode==='practice'?'quiet':'primary quiet'}" data-go="home">Back to campus</button></footer>
 </article></div>`,'ride-results',z),r.mode==='archive'?'archive':'play');
 if(scoreRevisitTicket&&prefs.sound){const view=$('.simple-ticket');globalThis.SanAztecAudio?.scoreRide(travelMs,false,()=>view?.isConnected);}
 globalThis.SanCardPop?.play($('.simple-ticket'),'ticket');
 SanShareCard.warm();
 const prepareStop=async details=>{
  const row=r.rows[Number(details.dataset.stop)];
  if(r.sealedRound&&!r.privatePrompts){
   try{
    const route=await loadPrivateDaily(r.day);
    if(route.round!==r.sealedRound||!details.isConnected||!details.open)return;
    r.privatePrompts=route.prompts;
   }catch{
    const el=details.querySelector('[data-explorer]');
    if(el)el.textContent='Answers unavailable. Close and reopen to retry.';
    return;
   }
  }
  mountAnswerExplorer(details,forQuestion(r,row?.id))
 };
 for(const details of main.querySelectorAll('.stop-entry'))details.addEventListener('toggle',()=>{if(details.open)prepareStop(details)});
 animateScoreDisclosures($('.simple-ticket'),prepareStop);
 if($('#compare-result'))renderComparison(r,n)
}
async function renderComparison(r,score){
 const round=roundKey(r),out=$('#compare-result'),note=$('#leaderboard-note');if(!round||!out)return;
 if(!globalThis.isSecureContext){
  out.textContent='Saved in this browser';
  if(note)note.textContent='The live leaderboard requires a secure connection.';
  return
 }
 const waiting=!!db.scoreQueue?.[round];
 const submission=waiting?await submitQueued(round):null;
 if(!out.isConnected)return;
 try{
  let d=submission;
  if(!d||Number(d.score)!==score){
   let token='';try{token=localStorage.getItem(tokenKey(round))||''}catch{}
   const query=new URLSearchParams({round,score:String(score)});
   const reply=await fetch(scoreApi+'?'+query,{headers:token?{'X-Score-Token':token}:{},signal:AbortSignal.timeout(6000)});
   if(!reply.ok)throw Error('No comparison');
   d=await reply.json()
  }
  if(!out.isConnected)return;
  if(Number.isInteger(d.percent)&&d.percent>=0&&d.percent<=100){
   out.innerHTML=`<strong>Better than ${d.percent}%</strong><meter min="0" max="100" value="${d.percent}" aria-label="Percent of other riders beaten">${d.percent}%</meter>`;
   out.title='Same round only. Ties aren’t counted as beaten.'
  }else out.textContent=waiting&&!submission?'Sync pending':'Not enough scores to compare yet';
  const leaderboard=$('#leaderboard'),summary=leaderboard?.querySelector('summary');
  if(summary)summary.textContent=d.rank?(d.recorded===score?'Leaderboard · #':'Leaderboard · First ride #')+d.rank:'Leaderboard';
  if(note)note.textContent=waiting&&!submission?'Your score will sync when you reconnect.':d.rank?
   (d.recorded===score?'Your rank: ':`First ride: ${d.recorded} pts · `)+`#${d.rank}`:
   'Top scores for this round';
  renderDevRiderCount(r,out);
  const list=$('#leaderboard-scores');
  if(list)list.innerHTML=d.top?.length?d.top.map(x=>`<li${x.yours?' class="your-rank"':''}><span>#${x.rank}</span><span>${html(x.name)}${x.yours?' · You':''}</span><strong>${x.score} pts</strong></li>`).join(''):'<li>No scores posted yet.</li>';
 }catch{
  if(!out.isConnected)return;
  out.textContent=waiting&&!submission?'Sync pending':'';
  if(note)note.textContent='Scores are unavailable right now.'
 }
}
function archive(){
 stop();const d=today(),days=[...new Set([...Array.from({length:14},(_,i)=>M.shift(d,-1-i)),...Object.keys(db.results),...Object.keys(db.archiveResults||{}),...Object.keys(db.replayResults||{})])].filter(x=>x>=EPOCH&&x<d).sort().reverse();
 mount(`<section class="page"><div class="eyebrow">Past tickets</div><h1 class="pageheading">Route archive.</h1><p>Revisit the last 14 daily routes and older tickets saved on this browser. Archive games don’t change your streak.</p><div class="panel"><ul class="archive-list">${days.length?days.map(x=>`<li><div><b>Route ${String(M.number(x)).padStart(2,'0')}</b><div class="caption">${label(x)}${db.results[x]?' · '+M.score(db.results[x].rows)+' pts':''}</div></div><button class="btn" data-go="past" data-day="${x}">${(db.results[x]||pastReplayTicket(x))?'Review':'Play route'}</button></li>`).join(''):'<li>Past routes will appear here after the first daily resets.</li>'}</ul><button class="linklike" data-go="daily">Go to today’s route</button></div></section>`,'archive')
}
function stats(){
 stop();const dates=Object.keys(db.results).sort().reverse(),best=Math.max(0,...dates.map(d=>M.score(db.results[d].rows)));
 const practiceTickets=(records,action,visible=()=>true)=>Object.values(records||{}).filter(r=>Number.isInteger(r.pack)&&practiceDateUnlocked(r.pack)&&visible(r)).sort((a,b)=>a.pack-b.pack)
  .map(r=>`<li>${html(practiceDisplayName(r.pack))} · ${M.score(r.rows)} pts<button class="btn" data-go="${action}" data-day="${r.pack}">Review</button></li>`).join('');
 const timed=practiceTickets(db.practiceBetaCategoryResults,'beta-category-ticket')+practiceTickets(db.practiceBetaFacultyResults,'beta-faculty-ticket')+practiceTickets(db.practiceBetaHousingResults,'beta-housing-ticket')+practiceTickets(db.practiceBalanceResults,'balance-ticket')+practiceTickets(db.practiceRarityResults,'rotating-ticket',r=>r.edition!==6);
 const previous=practiceTickets(db.practiceRarityResults,'rotating-ticket',r=>r.edition===6)+practiceTickets(db.practiceRefreshResults,'refresh-ticket')+practiceTickets(db.practiceDepthResults,'depth-ticket')+practiceTickets(db.practiceTimedResults,'practice-ticket');
 const old=practiceTickets(db.practiceResults,'untimed-ticket');
 const tickets=(timed?`<h2>Practice tickets</h2><ul class="archive-list">${timed}</ul>`:'')+(previous?`<details><summary>Earlier practice tickets</summary><ul class="archive-list">${previous}</ul></details>`:'')+(old?`<details><summary>Older untimed practice tickets</summary><ul class="archive-list">${old}</ul></details>`:'');
 mount(`<section class="page"><div class="eyebrow">Your ticket book</div><h1 class="pageheading">Local stats.</h1><p>Daily results and practice tickets are saved on this browser. Practice and archive plays don’t change the daily streak.</p><div class="tiles"><div><span class="caption">Daily runs</span><strong>${dates.length}</strong></div><div><span class="caption">Best score</span><strong>${best}</strong></div><div><span class="caption">Current streak</span><strong>${M.streak(db.results,today())}</strong></div></div><div class="buttons"><button class="btn primary" data-go="daily">${db.results[today()]?'View today’s score':'Play today’s route'}</button><button class="btn" data-go="archive">Browse archive</button></div>${tickets}</section>`,'stats')
}
const dialog=$('#info');
let backdropPress=false;
function outsideDialog(e){
 const r=dialog.getBoundingClientRect();
 return e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)
}
dialog.addEventListener('pointerdown',e=>{backdropPress=outsideDialog(e)});
dialog.addEventListener('click',e=>{
 const dismiss=backdropPress&&dialog.open&&outsideDialog(e);
 backdropPress=false;
 if(!dismiss)return;
 if(e.isTrusted)chime('menu-dismiss');
 dialog.close();
});
dialog.addEventListener('pointercancel',()=>{backdropPress=false});
dialog.addEventListener('close',()=>{backdropPress=false;
 if(!dialog.open&&state?.reveal&&!$('#advance')?.disabled&&document.activeElement===document.body)$('#advance')?.focus({preventScroll:true})
});
function rarityGuide(){
 const date=today(),tiers=SAN_SPRINT.days[date]?SAN_SPRINT.tiers:M.TIERS;
 return '<ol class="rarity-guide">'+displayTierGroups(tiers).map(t=>`<li style="--band:${t.color}"><span class="guide-tier">${MesaEmblems.icon(t.points)}${t.name}</span><strong>${t.pointsLabel} pts</strong><small>${t.values.map(M.rideDistance).join(' or ')} m</small></li>`).join('')+'</ol>'}
function info(title,body){$('#dialog-title').textContent=title;$('#dialog-body').innerHTML=body;if(!dialog.open)dialog.showModal();else $('#dialog-title').focus()}
function showMenu(openOptions=false){
 info('Menu',`<nav class="menu-list" aria-label="Game menu">
 <button data-menu="daily">Daily</button><button data-menu="choose-practice">Practice rounds</button>
 ${facultyReleaseEnabled()?'<button data-menu="ranked-practice">Ranked classic practice</button>':''}
 <button data-menu="archive">Archive</button><button data-menu="stats">Stats</button><button data-menu="dev">Dev</button></nav>
 <details class="menu-options" ${openOptions?'open':''}><summary>Options</summary>
 <button id="menu-sound" data-menu="sound" aria-pressed="${prefs.sound}">Sound: ${prefs.sound?'On':'Off'}</button>
 <button data-menu="rider">Rider name</button><button data-menu="help">How to play</button><button data-menu="sources">Sources</button></details>`)
}

const devSessionKey='sk-dev-session-v1',devCountKey='sk-dev-scorecard-counts-v1';
let devSessionMemory=null,devCountMemory=false;
function getDevSession(){
 try{
  const from=JSON.parse(localStorage.getItem(devSessionKey)||'null');
  if(from)devSessionMemory=from;
 }catch{}
 const session=devSessionMemory;
 if(!session||typeof session.token!=='string'||!/^[0-9a-f]{64}$/.test(session.token)||!Number.isFinite(session.expires)||session.expires<=Date.now()){
  if(session)forgetDevSession();
  return null;
 }
 return session;
}
function saveDevSession(session){
 if(!session||typeof session.token!=='string'||!/^[0-9a-f]{64}$/.test(session.token)||!Number.isFinite(session.expires)||session.expires<=Date.now())
  throw Error('Dev could not start a remembered session.');
 devSessionMemory=session;
 try{localStorage.setItem(devSessionKey,JSON.stringify(session))}catch{}
}
function forgetDevSession(){
 devSessionMemory=null;
 try{localStorage.removeItem(devSessionKey)}catch{}
 document.querySelectorAll('[data-dev-rider-count]').forEach(node=>node.remove());
}
function devCountsEnabled(){
 try{return localStorage.getItem(devCountKey)==='on'}catch{return devCountMemory}
}
function setDevCounts(value){
 devCountMemory=value;try{localStorage.setItem(devCountKey,value?'on':'off')}catch{}
 if(result&&$('#compare-result'))renderDevRiderCount(result,$('#compare-result'));
}
async function fetchDevStats(payload){
 const endpoint=new URL('dev-stats',new URL(scoreApi,location.href));
 const reply=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(8000)});
 let data;
 try{data=await reply.json()}catch{throw Error('Dev stats are unavailable right now.')}
 if(!reply.ok){
  // A response for a stale token must not clear a newer session.
  if(reply.status===401&&payload.session&&getDevSession()?.token===payload.session)forgetDevSession();
  throw Object.assign(Error(typeof data?.error==='string'?data.error:'Dev stats are unavailable right now.'),{status:reply.status});
 }
 return data;
}
async function renderDevRiderCount(record,slot){
 if(!slot?.isConnected)return;
 slot.querySelector('[data-dev-rider-count]')?.remove();
 const round=roundKey(record),session=getDevSession();
 if(!round||!session||!devCountsEnabled())return;
 try{
  const data=await fetchDevStats({action:'count',session:session.token,round});
  if(!slot.isConnected||!devCountsEnabled()||getDevSession()?.token!==session.token||!Number.isSafeInteger(data.count)||data.count<0)return;
  slot.querySelector('[data-dev-rider-count]')?.remove();
  const count=document.createElement('small');count.dataset.devRiderCount='';count.textContent=data.count.toLocaleString('en-US')+(data.count===1?' rider':' riders');slot.append(count);
 }catch{}
}
function devPreviewDate(day){
 const next=new Date(day+'T12:00:00Z');next.setUTCDate(next.getUTCDate()+1);
 return next.toISOString().slice(0,10);
}
async function openDevPreview(button,status){
 const session=getDevSession();
 if(!session)return showDeveloperUnlock('Unlock Dev to preview.');
 button.disabled=true;
 try{
  const data=await fetchDevStats({action:'stats',session:session.token});
  if(!button.isConnected||getDevSession()?.token!==session.token)return;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(data.today?.day))throw Error('Preview unavailable.');
  const day=devPreviewDate(data.today.day),ids=depthIds(day);
  const next={mode:'dev-preview',day,rarityEdition:SAN_DAILY_DEPTH_EDITION,seed:day,idx:0,rows:[],deadline:null,reveal:false,inTransit:false,tiered:true,routeIds:ids?.slice()};
  if(!Array.isArray(ids)||ids.length!==7||new Set(ids).size!==7||!ids.every(id=>forQuestion(next,id)?.a?.length)){
   status.textContent='Tomorrow’s route is not ready to preview.';return;
  }
  if(dialog.open)dialog.close();
  if(prefs.sound)MesaSfx.arm();
  stop();state=next;nextRound();MesaWorld.depart?.();chime('depart');
 }catch(error){
  if(!button.isConnected)return;
  if(error.status===401){showDeveloperUnlock('Dev locked. Enter the password again.');return}
  status.textContent='Preview unavailable right now. Try again.';
 }finally{if(button.isConnected)button.disabled=false}
}
function replayDevPreview(){
 return openDevPreview($('[data-go="dev-preview-again"]'),$('#dev-preview-replay-status'));
}
function mountDeveloperStats(data){
 const clean=row=>row&&/^\d{4}-\d{2}-\d{2}$/.test(row.day)&&Number.isInteger(row.runs)&&row.runs>=0&&['average','best'].every(k=>row[k]===null||(Number.isInteger(row[k])&&row[k]>=0&&row[k]<=700))&&Number.isInteger(row.high)&&row.high>=0;
 if(!clean(data.today)||!Array.isArray(data.last7)||data.last7.length!==7||!data.last7.every(clean))throw Error('Dev stats are unavailable.');
 const stat=num=>num===null?'—':num.toLocaleString('en-US');
 const label=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',month:'short',day:'numeric'});
 const recent=data.last7.slice(1).map(row=>`<li><span>${label.format(new Date(row.day+'T12:00:00Z'))}</span><strong>${stat(row.runs)}</strong></li>`).join('');
 info('Dev stats',`<section class="dev-stats" aria-label="Private daily ride stats"><div class="dev-count"><strong>${stat(data.today.runs)}</strong><span>Completed daily runs today</span></div><p class="caption">Posted scores, not unique visitors · San Diego time</p><div class="buttons"><button type="button" class="btn" id="dev-preview">Preview tomorrow’s ride</button></div><p class="caption" id="dev-preview-status" role="status">Unlimited tries. No scores saved or posted.</p><label class="dev-choice"><input type="checkbox" id="dev-show-scorecard-counts"${devCountsEnabled()?' checked':''}> Show rider counts on my scorecards</label><dl class="dev-metrics"><div><dt>Average</dt><dd>${stat(data.today.average)}</dd></div><div><dt>Best score</dt><dd>${stat(data.today.best)}</dd></div><div><dt>450+ points</dt><dd>${stat(data.today.high)}</dd></div></dl><h3>Previous six days</h3><ol class="dev-stats-days">${recent}</ol><button type="button" class="linklike dev-lock" id="dev-lock">Lock Dev on this browser</button></section>`);
 $('#dev-preview').addEventListener('click',event=>openDevPreview(event.currentTarget,$('#dev-preview-status')));
 const box=$('#dev-show-scorecard-counts');
 box.addEventListener('change',()=>setDevCounts(box.checked));
 $('#dev-lock').addEventListener('click',()=>{
  const session=getDevSession();
  setDevCounts(false);forgetDevSession();
  if(session)fetchDevStats({action:'lock',session:session.token}).catch(()=>{});
  showDeveloperUnlock();
 });
}
function showDeveloperUnlock(status=''){
 info('Dev stats','<form id="dev-stats-form" class="rider-form"><label for="dev-stats-password">Developer password</label><input id="dev-stats-password" type="password" autocomplete="current-password" maxlength="128" required><p class="caption">This browser remembers the unlock for 30 days. The password isn’t saved.</p><div role="status" id="dev-stats-status" aria-live="polite"></div><button class="btn primary" type="submit">Unlock stats</button></form>');
 const form=$('#dev-stats-form'),field=$('#dev-stats-password'),message=$('#dev-stats-status'),go=form.querySelector('button');
 message.textContent=status;
 field.focus({preventScroll:true});
 form.addEventListener('submit',async evt=>{
  evt.preventDefault();if(go.disabled||!field.value)return;
  const password=field.value;field.value='';go.disabled=true;message.textContent='Checking…';
  try{
   const data=await fetchDevStats({action:'unlock',password});
   if(!form.isConnected||!dialog.open)return;
   saveDevSession(data.session);mountDeveloperStats(data);
   if(result&&$('#compare-result'))renderDevRiderCount(result,$('#compare-result'));
  }catch(err){
   if(!form.isConnected||!dialog.open)return;
   message.textContent=err.name==='TimeoutError'||err instanceof TypeError?'Dev stats are unavailable right now.':err.message;
   field.focus({preventScroll:true});
  }finally{if(form.isConnected)go.disabled=false}
 });
}
function showDeveloperStats(){
 const session=getDevSession();if(!session)return showDeveloperUnlock();
 info('Dev stats','<p id="dev-stats-loading" role="status">Loading Dev stats…</p>');
 const marker=$('#dev-stats-loading');
 fetchDevStats({action:'stats',session:session.token}).then(data=>{
  if(marker?.isConnected&&dialog.open)mountDeveloperStats(data);
 }).catch(err=>{
  if(marker?.isConnected&&dialog.open)showDeveloperUnlock(err.status===401?'Dev locked. Enter the password again.':'Dev stats are unavailable right now.');
 });
}
addEventListener('storage',event=>{
 if(event.key===devSessionKey||event.key===null){
  devSessionMemory=null;
  if(!getDevSession()){
   document.querySelectorAll('[data-dev-rider-count]').forEach(node=>node.remove());
   if(dialog.open&&dialog.querySelector('.dev-stats'))showDeveloperUnlock('Dev is locked.');
  }
 }
 if((event.key===devSessionKey||event.key===devCountKey||event.key===null)&&result&&$('#compare-result'))renderDevRiderCount(result,$('#compare-result'));
});

function editRider(onReady){
 info(onReady?'Pick a username':'Rider username',`<form id="rider-form" class="rider-form"><label for="call-sign">Username</label><input id="call-sign" required minlength="3" maxlength="40" placeholder="MesaRider" value="${html(prefs.rider||'')}" autocomplete="off" autofocus aria-describedby="rider-rules"><small id="rider-rules">3–40 characters. Use letters, numbers, spaces, dashes or underscores. Start and end with a letter or number.</small><button class="btn primary" type="submit">${onReady?'Start ride':'Save username'}</button></form>`);
 const form=$('#rider-form'),field=$('#call-sign');
 field.focus({preventScroll:true});
 field.addEventListener('input',()=>field.setCustomValidity(''));
 field.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||e.isComposing||e.keyCode===229||e.repeat)return;
  e.preventDefault();
  form.requestSubmit(form.querySelector('button[type=submit]'));
 });
 form.addEventListener('submit',e=>{
  e.preventDefault();const name=field.value.trim();
  if(!validRider(name)){field.setCustomValidity('Enter a username using the rules above.');field.reportValidity();return}
  prefs.rider=name;prefs.call=name;save();
  if(onReady){dialog.close();onReady()}else showMenu(true)
 });
}
$('#menu').onclick=()=>showMenu();
$('#dialog-body').addEventListener('click',e=>{
 const b=e.target.closest('[data-menu]');if(!b)return;const key=b.dataset.menu;
 if(key==='sound'){prefs.sound=!prefs.sound;prefs.soundMode=prefs.sound?'on':'off';save();b.textContent='Sound: '+(prefs.sound?'On':'Off');b.setAttribute('aria-pressed',prefs.sound);if(prefs.sound)chime('preview');return}
 if(key==='dev'){showDeveloperStats();return}
 if(key==='rider'){editRider();return}if(key==='help'||key==='sources'){go(key);return}
 dialog.close();go(key)
});
$('#help').onclick=()=>info('How to play','<p><strong>Think obscure, not incorrect.</strong> Each of seven prompts has a list of valid answers. A more obscure answer earns more points and sends the trolley farther from Hepner Hall. Each point moves you 5 meters on the same track.</p><ol><li>You have 25 seconds per stop in every mode.</li><li>Type one answer and lock it in. A wrong guess doesn’t deduct time. Retry while the round clock runs. Click or tap a spelling suggestion to use it, press Enter again to use the highlighted one, or keep typing.</li><li>Unlimited practice has ' + availablePracticePacks().length + ' standalone seven-question rounds. Past daily rides unlock at '+(isSanBeta()?'midnight':'9 p.m.')+' Pacific. Your replay compares with riders from that date. You can finish one replay per date on this browser. Expanded practice and older practice tickets are ranked separately. The daily picks seven distinct categories including professors. Everyone gets the same daily lineup; practice can shuffle the order. Scorecards compare the same round across all time. Your public username and score post automatically. Guesses stay on this browser. Only the first score for a round on this browser counts. Open a stop on your finished ticket to browse the answers and point values.</li></ol><p>Rarer answers move you farther. These are the ticket ranks:</p>'+rarityGuide());
$('#sources').onclick=()=>info('Sources & scoring','<p>San Krillion is a fan-made game. Rarity points are editorial estimates, not player percentages. Only answers in the curated lists are scored. Common abbreviations and accents are accepted. Near-miss spellings get a confirmation choice. The Mesa Line is an imagined trolley route through San Diego. <a href="./assets/audio/CREDITS.txt" target="_blank" rel="noopener">Sound credit</a>.</p><ul><li><a href="https://caa.sdsu.edu/curriculum/university-catalog" target="_blank" rel="noopener">SDSU University Catalog</a></li><li><a href="https://as.sdsu.edu/union/pdfs/UnionFloorPlans.pdf" target="_blank" rel="noopener">Aztec Student Union floor plans</a></li><li><a href="'+S.map+'" target="_blank" rel="noopener">SDSU Campus Directory</a></li><li><a href="'+S.places+'" target="_blank" rel="noopener">SDSU campus landmarks</a></li><li><a href="'+S.halls+'" target="_blank" rel="noopener">SDSU housing communities</a></li><li><a href="'+S.sports+'" target="_blank" rel="noopener">SDSU athletics facilities</a></li><li><a href="https://goaztecs.com/sports/hall-of-fame/roster" target="_blank" rel="noopener">Aztec Hall of Fame</a></li><li><a href="https://www.sandiegosigmachi.org/about/honors-distinctions" target="_blank" rel="noopener">Sigma Chi alumni honors</a>, <a href="https://kappadelta.org/press-releases/kappa-delta-sorority-hosts-open-house-showcase-renovated-national-headquarters-and-museum/" target="_blank" rel="noopener">Kappa Delta honorees</a>, <a href="https://www.gammaphibeta.org/gpb/5f165ad7-3f06-4276-a8b0-7efa48343bab/Carnation-and-Honor-Roll" target="_blank" rel="noopener">Gamma Phi Beta honorees</a></li><li><a href="'+S.trolley+'" target="_blank" rel="noopener">SDSU Green Line guide</a></li></ul>');
async function share(){
 const r=result;
 if(!r?.rows)return;
 const label=r.mode==='practice'?(Number.isInteger(r.pack)?practiceDisplayName(r.pack):'Practice')
  :(r.mode==='replay'?'Replay':'Daily ride')+' · '+practiceDateText(r.day);
 const card={label,score:M.score(r.rows),distance:M.distanceLabel(M.distance(r.rows)),points:r.rows.map(x=>x.points)};
 const opener=document.activeElement,gameUrl='https://sankrillion.com/';
 info('Share scorecard','<div class="score-share-preview" aria-busy="true"><p role="status" class="score-share-status">Making your image…</p></div><div class="score-share-actions" hidden><button type="button" class="btn primary" id="score-native-share" hidden>Share image</button><a class="btn" id="score-download">Save image</a></div>');
 globalThis.SanCardPop?.play(dialog,'modal');
 const preview=$('.score-share-preview'),status=$('.score-share-status'),actions=$('.score-share-actions');
 let url;
 dialog.addEventListener('close',()=>{
  if(url)setTimeout(()=>URL.revokeObjectURL(url),30000);
  if(opener?.isConnected&&document.activeElement!==opener)opener.focus({preventScroll:true});
 },{once:true});
 try{
  const blob=await SanShareCard.make(card,MesaWorld.shareCoach);
  if(!preview.isConnected||!dialog.open)return;
  const name='san-krillion-'+(r.mode==='practice'?'practice-'+(Number.isInteger(r.pack)?r.pack+1:'ride'):r.day)+'.png';
  url=URL.createObjectURL(blob);
  const image=new Image();image.width=1080;image.height=1080;
  image.alt='San Krillion '+card.label+': '+card.score+' points, '+card.distance;
  image.src=url;
  const artwork=document.createElement('div');artwork.className='score-share-artwork';
  const gameLink=document.createElement('a');gameLink.className='score-share-title-link';
  gameLink.href=gameUrl;gameLink.target='_blank';gameLink.rel='noopener';
  gameLink.setAttribute('aria-label','Play San Krillion (opens in a new tab)');gameLink.title='Play San Krillion';
  artwork.append(image,gameLink);preview.prepend(artwork);preview.setAttribute('aria-busy','false');
  const save=$('#score-download');save.href=url;save.download=name;
  const button=$('#score-native-share');
  const fileShare=typeof File==='function'?{files:[new File([blob],name,{type:'image/png'})]}:null;
  const withLink=fileShare?{...fileShare,url:gameUrl}:null;
  let shareData=null;
  try{
   if(navigator.share&&withLink){
    if(navigator.canShare?.(withLink))shareData=withLink;
    else if(navigator.canShare?.(fileShare))shareData=fileShare;
   }
  }catch{}
  status.textContent=shareData?'Share it with friends or save a copy.':'Save the image, then attach it to a message or post.';
  button.hidden=!shareData;actions.hidden=false;
  button.addEventListener('click',async()=>{
   if(button.disabled)return;
   button.disabled=true;
   try{await navigator.share(shareData)}
   catch(error){if(error?.name!=='AbortError')status.textContent='Sharing wasn’t available. Save the image and attach it instead.'}
   finally{button.disabled=false}
  });
 }catch{
  if(!preview.isConnected||!dialog.open)return;
  preview.setAttribute('aria-busy','false');
  status.textContent='The image couldn’t be made. Close this window and try again.';
 }
}
function go(id,day){
 if(id.endsWith('-ticket')&&!practiceDateUnlocked(Number(day)))return stats();
 switch(id){
 case'dev-preview-again':return replayDevPreview();
 case'help':return $('#help').click();case'sources':return $('#sources').click();
 case'daylight':return info('San Diego daylight','<p>The route follows daylight at SDSU, regardless of your device’s time zone. The warm twilight backdrop appears at dawn and dusk. Right now: <strong>'+(Mesa.sunAngle(new Date())>=-.833?'day':'night')+'</strong>.</p>');
 case'home':return home();case'daily':return start('daily');case'practice':return start('practice',today(),day===undefined?undefined:Number(day));case'replay':return start('replay',result?.day||today());
 case'choose-practice':return choosePractice();case'ranked-practice':return choosePractice(true);
 case'ranked-practice-next':return start('practice',today(),day===undefined?undefined:Number(day),false);case'archive':return archive();case'stats':return stats();case'past':if(db.results[day]){result={...db.results[day],mode:'archive',day};return showResults()}return start('replay',day);
 case'beta-category-ticket':if(db.practiceBetaCategoryResults?.[day]){result={...db.practiceBetaCategoryResults[day],mode:'practice',pack:Number(day),edition:SAN_CATEGORY_PRACTICE_EDITION,timedPractice:true};return showResults()}return stats();
 case'beta-faculty-ticket':if(db.practiceBetaFacultyResults?.[day]){result={...db.practiceBetaFacultyResults[day],mode:'practice',pack:Number(day),edition:SAN_FACULTY_PRACTICE_EDITION,timedPractice:true};return showResults()}return stats();
 case'beta-housing-ticket':if(db.practiceBetaHousingResults?.[day]){result={...db.practiceBetaHousingResults[day],mode:'practice',pack:Number(day),edition:SAN_BETA_PRACTICE_EDITION,timedPractice:true};return showResults()}return stats();
 case'balance-ticket':if(db.practiceBalanceResults?.[day]){result={...db.practiceBalanceResults[day],mode:'practice',pack:Number(day),edition:SAN_SPRINT_EDITION,timedPractice:true};return showResults()}return stats();
 case'rotating-ticket':if(db.practiceRarityResults?.[day]){result={...db.practiceRarityResults[day],mode:'practice',pack:Number(day),edition:db.practiceRarityResults[day].edition??SAN_RARITY_PRACTICE,timedPractice:true};return showResults()}return stats();
 case'refresh-ticket':if(db.practiceRefreshResults?.[day]){result={...db.practiceRefreshResults[day],mode:'practice',pack:Number(day),edition:4,timedPractice:true};return showResults()}return stats();
 case'depth-ticket':if(db.practiceDepthResults?.[day]){result={...db.practiceDepthResults[day],mode:'practice',pack:Number(day),edition:3,timedPractice:true};return showResults()}return stats();
 case'practice-ticket':if(db.practiceTimedResults?.[day]){result={...db.practiceTimedResults[day],mode:'practice',pack:Number(day),timedPractice:true};return showResults()}return stats();
 case'untimed-ticket':if(db.practiceResults?.[day]){result={...db.practiceResults[day],mode:'practice',pack:Number(day),timedPractice:false};return showResults()}return stats();
 case'correct':return acceptCorrection(Number(day));case'skip':return lock(null,'skip');case'advance':return advance();case'share':return share();
 }
}
main.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)go(b.dataset.go,b.dataset.day)});
$('#home').onclick=home;
document.addEventListener('keydown',e=>{
 if(e.key!=='Enter'||e.isComposing)return;
 if(e.repeat){e.preventDefault();return}
 const next=$('#advance');
 if(!state?.reveal||!next||dialog.open||e.target?.closest?.('button,a,input,textarea,select'))return;
 if(!next.disabled){e.preventDefault();advance()}
},true);
addEventListener('online',()=>{flushScores();if(result&&$('#compare-result'))renderComparison(result,M.score(result.rows))});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&timer)tick()});
// Rubber-band only the idle title on touch screens. The document never reaches pull-to-refresh.
function installTitlePull(){
 let pull=null;
 const root=document.documentElement,body=document.body;
 const enabled=()=>body.classList.contains('home-view')&&!dialog.open&&
   matchMedia('(pointer:coarse) and (max-width:950px)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const reset=()=>{pull=null;body.classList.remove('phone-pulling');root.style.removeProperty('--phone-squeeze')};
 document.addEventListener('touchstart',e=>{
  if(!enabled()||window.scrollY>1||e.touches.length!==1||e.target.closest?.('button,a,input,select,textarea,dialog'))return;
  const touch=e.touches[0];pull={id:touch.identifier,x:touch.clientX,y:touch.clientY,active:false};
 },{passive:true});
 document.addEventListener('touchmove',e=>{
  if(!pull)return;
  if(!enabled()||e.touches.length!==1){reset();return}
  const t=e.touches[0];if(t.identifier!==pull.id){reset();return}
  const dy=t.clientY-pull.y,dx=t.clientX-pull.x;
  if(!pull.active){
   if(dy< -5||Math.abs(dx)>Math.max(9,dy)){reset();return}
   if(dy<6)return;
   pull.active=true;body.classList.add('phone-pulling');
  }
  if(e.cancelable)e.preventDefault();
  root.style.setProperty('--phone-squeeze',String(.095*(1-Math.exp(-Math.max(0,dy)/125))));
 },{passive:false});
 document.addEventListener('touchend',reset,{passive:true});
 document.addEventListener('touchcancel',reset,{passive:true});
 window.addEventListener('blur',reset);
}
installTitlePull();
if(globalThis.SanBootDaily?.homeArrival())playedEntrance=true;
home(false);setInterval(homeClock,1000);
})();
