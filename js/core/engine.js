(function(scope){
const DAY=86400000;
function cityDate(now=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(now)}
// Route labels stay unchanged: the next labelled ride opens at 9 p.m. Pacific.
const rolloverCutover = Date.parse('2026-12-20T05:00:00Z');
const rolloverHour = new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hour:'numeric',hourCycle:'h23'});
function routeDate(now=new Date(),evening=true){
 const day=cityDate(now);
 return evening&&+now>=rolloverCutover&&Number(rolloverHour.format(now))>=21?shift(day,1):day;
}
function nextRouteReset(now=new Date(),evening=true){
 const day=routeDate(now,evening);
 let lo=+now,hi=lo+26*3600000;
 while(hi-lo>1){
  const mid=Math.floor((lo+hi)/2);
  if(routeDate(new Date(mid),evening)===day)lo=mid;else hi=mid;
 }
 return hi;
}
function shift(d,n){return new Date(Date.parse(d+'T12:00:00Z')+n*DAY).toISOString().slice(0,10)}
function number(d){return Math.max(1,1+Math.round((Date.parse(d)-Date.parse('2026-12-13'))/DAY))}
const greek={α:'alpha',β:'beta',γ:'gamma',δ:'delta',ε:'epsilon',ζ:'zeta',η:'eta',θ:'theta',ι:'iota',κ:'kappa',λ:'lambda',μ:'mu',ν:'nu',ξ:'xi',ο:'omicron',π:'pi',ρ:'rho',σ:'sigma',ς:'sigma',τ:'tau',υ:'upsilon',φ:'phi',χ:'chi',ψ:'psi',ω:'omega'};
function norm(s){return String(s).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[α-ω]/g,c=>greek[c]||c).replace(/&/g,'and').replace(/[^a-z0-9]/g,'')}
function dist(a,b){const grid=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=0;j<=b.length;j++)grid[0][j]=j;for(let i=1;i<=a.length;i++){for(let j=1;j<=b.length;j++){grid[i][j]=Math.min(grid[i-1][j]+1,grid[i][j-1]+1,grid[i-1][j-1]+(a[i-1]!==b[j-1]));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])grid[i][j]=Math.min(grid[i][j],grid[i-2][j-2]+1)}}return grid[a.length][b.length]}
const questionIndexes=new WeakMap();
function questionIndex(q){
 let old=questionIndexes.get(q);
 if(old&&old.count===q.a.length)return old;
 const exact=new Map(),byLength=new Map();
 for(const answer of q.a)for(const name of answer.names){
  const key=norm(name);if(!key||exact.has(key))continue;
  exact.set(key,answer);
  if(key.length>=4){
   const pool=byLength.get(key.length)||[];pool.push([key,answer]);byLength.set(key.length,pool);
  }
 }
 old={count:q.a.length,exact,byLength};questionIndexes.set(q,old);return old
}
function match(q,v){const k=norm(v);return k?questionIndex(q).exact.get(k)||null:null}
function confirmShorthand(q,raw,answer){
 const short=String(raw).trim().replace(/^the\s+/i,'');
 // Real building codes and full alternate titles remain exact acceptance.
 // A single word standing in for a longer label needs player confirmation.
 if(!/^[\p{L}\p{N}]+$/u.test(short)||short.length<4)return null;
 const candidate=answer||match(q,short);
 if(!candidate)return null;
 const key=norm(short),names=candidate.names[0].match(/[\p{L}\p{N}]+/gu)||[];
 if(key===norm(candidate.names[0])||names.length<2)return null;
 return norm(names[0])===key||(key==='frisbee'&&norm(candidate.names[0])==='ultimatefrisbee')?candidate:null;
}
// First- or last-name shorthand is useful on people prompts, not on buildings, teams or courses.
function asksForPerson(q){
 const title=String(q.q||q.prompt||'').trim();
 if(/^name\s+(?:someone|anyone|(?:an?|any)\s+(?:player|professor|lecturer|coach|artist|athlete|presenter|person|member))\b/i.test(title))return true;
 if(/^name\s+an?\s+Aztec\s+(?:named|listed\s+as|marked\s+as)\s+an?\s+[^,.;]{0,75}\b(?:pitcher|player|athlete)\b/i.test(title))return true;
 const head=title.match(/^name\s+(?:an?|any|one)\s+(.+?)(?=\s+(?:in|at|from|for|on|who|whose|that|which|with|of|by|during|listed|marked|named|drafted|recognized|the)\b|[.,?;]|$)/i)?.[1];
 return !!head&&/\b(?:professors?|lecturers?|faculty(?: members?)?|instructors?|players?|athletes?|quarterbacks?|pitchers?|runners?|coaches?|alum(?:nus|na|ni)?|graduates?|students?|presenters?|researchers?|artists?|members?|draftees?|letterwinners?|olympians?|medalists?|performers?|inductees?|authors?|filmmakers?|actors?|people|persons?)$/i.test(head);
}
const suffixes=new Set(['jr','sr','ii','iii','iv','v']);
const particles=new Set(['al','bin','da','de','del','della','der','di','dos','du','la','le','st','ten','ter','van','von']);
const nameWord=/^[\p{L}\p{M}]+(?:['’.-][\p{L}\p{M}]+)*\.?$/u;
function findSurnames(q,index){
 if(index.surnames)return index.surnames;
 const map=new Map();index.surnames=map;
 if(!asksForPerson(q))return map;
 for(const a of q.a){
  const parts=String(a.names[0]).trim().replace(/,\s*(?=(?:Jr|Sr|II|III|IV|V)\b)/i,' ').split(/\s+/);
  if(parts.length>2&&suffixes.has(norm(parts.at(-1))))parts.pop();
  if(parts.length<2||!parts.every(part=>nameWord.test(part)))continue;
  let start=parts.length-1;
  const keys=new Set([norm(parts[start]),norm(parts[0])]);
  while(start>1&&particles.has(norm(parts[start-1]))){start--;keys.add(norm(parts.slice(start).join(' ')))}
  for(const k of keys){
   if(!k)continue;
   if(!map.has(k))map.set(k,[]);
   map.get(k).push(a);
  }
 }
 for(const list of map.values())list.sort((a,b)=>a.names[0].localeCompare(b.names[0]));
 return map;
}
function personNameSuggestions(q,v){
 const parts=String(v).trim().split(/\s+/);
 if(!parts.length||!parts.every(part=>nameWord.test(part)))return [];
 const index=questionIndex(q);
 return findSurnames(q,index).get(norm(v))||[];
}
function suggest(q,v){
 const key=norm(v),len=key.length;if(len<4||len>70)return [];
 const index=questionIndex(q);if(index.exact.has(key))return [];
 // Expand a familiar shorthand only when this prompt contains that real answer.
 const explicit=key==='frisbee'?index.exact.get('ultimatefrisbee'):key==='eastfalls'?index.exact.get('eastfallsviewdrive'):null;
 if(explicit)return [explicit];
 let best=len>=9?2:1;
 const matches=new Set();
 for(let size=len-best;size<=len+best;size++){
  if(Math.abs(size-len)>best)continue;
  for(const [target,answer] of index.byLength.get(size)||[]){
   const d=dist(key,target);
   if(d<best){best=d;matches.clear()}
   if(d===best)matches.add(answer)
  }
 }
 return matches.size<=2?[...matches].sort((a,b)=>a.names[0].localeCompare(b.names[0])):[];
}
const TIERS=[
 {name:'High Schooler',points:10,color:'#c7d0e6',symbol:'⬜'},
 {name:'Freshman',points:20,color:'#95e3ac',symbol:'🟩'},
 {name:'Sophomore',points:30,color:'#85e1f5',symbol:'🟦'},
 {name:'Junior',points:60,color:'#f49bbf',symbol:'🟥'},
 {name:'Senior',points:85,color:'#cab0ff',symbol:'🟪'},
 {name:'1 in San Krillion',points:100,color:'#ffcf62',symbol:'🟨'}
];
function rarity(raw){return TIERS[raw>=100?5:raw>=80?4:raw>=65?3:raw>=45?2:raw>=25?1:0]}
function badge(points){if(!points)return {name:'No travel',points:0,color:'#f0b19e',symbol:'▫️'};return TIERS.find(x=>x.points===points)||rarity(points)}
function tier(points){return badge(points).name}
function hash(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
const slots=[['campus','class'],['halls','apart','living'],['sports','rec'],['trolley','west','east'],['academic'],['campus2','arts'],['game2']];
function route(bank,seed){let n=hash(seed);function rnd(max){let t=n=(n+0x6D2B79F5)>>>0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)%max}const ids=slots.map(choices=>choices[rnd(choices.length)]);for(let i=ids.length-1;i>0;i--){const j=rnd(i+1);[ids[i],ids[j]]=[ids[j],ids[i]]}return ids.map(id=>bank.find(q=>q.id===id))}
function journeyRoute(bank,seed){const current=route(bank,seed);return slots.map(options=>current.find(q=>options.includes(q.id)))}
const expansionDate='2026-12-15';
const expandedSlots=[
 ['campus','class','studenthelp'],
 ['halls','apart','living','unionfood'],
 ['sports','rec','clubsport','intramural'],
 ['trolley','west','east'],
 ['academic','courses','mathclass','engineeringdegree','artsmajor'],
 ['campus2','arts','unionrooms','libraryspaces'],
 ['game2','clubsport','intramural']
];
function questionRoute(bank, seed, practice=false){
 if(!practice && seed<expansionDate)return journeyRoute(bank,seed);
 const picked=new Set();
 const accessible=seed>='2026-12-18'&&!practice,hasDepth=accessible&&bank.some(q=>q.id==='college-streets');
 const slotsForDate=accessible?[
  ['campus','campus2','class'],['campusfood','unionfood','halls','campuscoffee'],
  ['aztec-athlete','campussports','clubsport','sports',...(hasDepth?['aztec-football']:[])],['trolley','west','east',...(hasDepth?['college-streets','college-streets','any-trolley','city-communities']:[])],
  ['courses','allmajors','engineeringdegree','artsmajor'],
  ['frats','sororities','arts','libraryspaces',...(hasDepth?['campus-art']:[])],['game2','intramural','rec','studenthelp']
 ]:seed>='2026-12-16'?expandedSlots.map((slot,i)=>slot.concat(({1:['campusfood','bellfood','campuscoffee'],2:['campussports','mbb2526','wbb2526','softball26','lax26'],5:['frats','sororities','ifcfrats','cpasororities','culturalgreek']})[i]||[])):expandedSlots;
 return slotsForDate.map((slot,i)=>{
  const options=(i===4&&seed===expansionDate?['courses']:i===4&&practice?['courses','mathclass']:!accessible&&i===4&&seed>='2026-12-17'?slot.concat(['allmajors','psfamajors']):slot)
   .filter(id=>!picked.has(id));
  const pick=options[hash(seed+':line-2:'+i)%options.length];
  picked.add(pick);
  return bank.find(q=>q.id===pick);
 });
}
function rideDistance(points){return Math.round(Math.max(0,Math.min(100,Number(points)||0))*5)}
function distance(rows){return rows.reduce((sum,r)=>sum+rideDistance(r.points),0)}
function distanceLabel(m){return m>=1000?(m/1000).toFixed(2)+' km':m+' m'}
function sunAngle(at){
 const n=+at/86400000-10957.5,d=Math.PI/180;
 const g=(357.528+.9856003*n)*d,l=(280.46+.9856474*n+1.915*Math.sin(g)+.020*Math.sin(2*g))*d,e=(23.439-.0000004*n)*d;
 const dec=Math.asin(Math.sin(e)*Math.sin(l)), ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l));
 const h=(280.46061837+360.98564736629*n-117.0719)*d-ra,lat=32.7757*d;
 return Math.asin(Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(h))/d;
}
function skyWindow(now,kind,seed=0){
 const bird=kind==='flock',first=bird?6:13,every=bird?32:47,len=bird?6:1.02;
 if(now<first)return null;
 const k=Math.floor((now-first)/every);
 const jitter=hash(kind+'|'+seed+'|'+k)% (bird?10:19);
 const start=first+k*every+jitter/(k===0?2:1);
 const t=(now-start)/len;
 return t>=0&&t<1?{t,k}:null;
}
// One short intensity change at a time; the star itself never grows.
function starLight(seconds,id){
 const length=3.7+(id*19%37)*.17, offset=(id*13%41)*.21;
 const phase=((seconds+offset)%length+length)%length;
 const window=.71+(id%4)*.07,p=phase/window;
 const flash=p<1?Math.pow(Math.sin(p*Math.PI),1.45):0;
 const floor=.25+(id*17%23)*.0056;
 return floor+.49*flash;
}
function score(rows){return rows.reduce((s,r)=>s+r.points,0)}
function streak(results,today){let day=results[today]?today:shift(today,-1),n=0;while(results[day]){n++;day=shift(day,-1)}return n}
function summary(day,rows){return `San Krillion #${number(day)} · ${score(rows)}/700\n`+distanceLabel(distance(rows))+' from Hepner Hall\n'+rows.map(r=>badge(r.points).symbol).join('')+'\n7 stops · SDSU deep-cut trivia'}
scope.Mesa={cityDate,routeDate,nextRouteReset,shift,number,norm,dist,match,confirmShorthand,suggest,personNameSuggestions,surnameSuggestions:personNameSuggestions,tier,badge,rarity,TIERS,route,journeyRoute,questionRoute,rideDistance,distance,distanceLabel,sunAngle,skyWindow,starLight,score,streak,summary};
})(typeof module==='object'?module.exports:globalThis);
