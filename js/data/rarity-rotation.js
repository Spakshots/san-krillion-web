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
function livePracticeRoute(index){
 const date=SAN_SPRINT_PRACTICE_DATES[index-SAN_SPRINT_FIRST_PRACTICE];
 if(date)return {edition:SAN_SPRINT_EDITION,ids:dailyQuestionIds(date,WEEK_BANK,true,SAN_SPRINT_DAY_EDITION),date};
 const original=practiceRouteConfig(index);
 return original?{edition:SAN_RARITY_PRACTICE,ids:original.ids}:null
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
