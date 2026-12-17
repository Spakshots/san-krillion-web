// The seven daily sets are pinned by San Diego date, not selected randomly.
const MESA_WEEK=Object.freeze({
 '2026-12-15':Object.freeze({theme:'The Campus Shortcut',ids:['campus2','week-loan-gear','campusfood','week-languages','college-streets','week-traditions','week-san-holidays']}),
 '2026-12-16':Object.freeze({theme:'From the Stands to the Sand',ids:['week-sd-cities','campussports','allmajors','libraryspaces','week-beach-day','week-music','any-trolley']}),
 '2026-12-17':Object.freeze({theme:'The Local’s List',ids:['week-student-clubs','week-balboa','week-fitness','courses','campuscoffee','week-study-abroad','week-arc-gear']}),
 '2026-12-18':Object.freeze({theme:'Friday Lights',ids:['week-proteams','aztec-football','week-nights','week-support-centers','week-airports','week-portal','unionfood']}),
 '2026-12-19':Object.freeze({theme:'Pacific Day Off',ids:['week-water-classes','week-zoo-wildlife','week-city-parks','week-certificates','campus-art','week-aztec-bowls','week-transfer-stops']}),
 '2026-12-20':Object.freeze({theme:'The Sunday Sampler',ids:['halls','week-library-branches','week-engineer-clubs','week-dh-topics','week-green-campus','week-padres-hof','farmers-market']}),
 '2026-12-21':Object.freeze({theme:'One Last Lap',ids:['week-study-help','clubsport','week-campus-codes','week-local-colleges','week-as-gov','week-food-access','aztec-athlete']})
});
for(const entry of Object.values(MESA_WEEK))Object.freeze(entry.ids);
const SAN_SPRINT_FIRST_PRACTICE=PRACTICE_PACKS.length;
const SAN_SPRINT_PRACTICE_DATES=Object.keys(SAN_SPRINT.days);
for(const day of SAN_SPRINT_PRACTICE_DATES)PRACTICE_PACKS.push(SAN_SPRINT.days[day].ids);
const WEEK_BANK=Object.freeze([...BANK_V3,...SAN_WEEK_NEW,...SAN_SPRINT.bank]);
function shufflePracticeQuestions(ids,random=Math.random){
 const ordered=ids.slice();
 for(let i=ordered.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1));[ordered[i],ordered[j]]=[ordered[j],ordered[i]];
 }
 return ordered;
}
const TROLLEY_TRIVIA=new Set(['blue','blue-north','blue-south','east','west','trolley','any-trolley','week-transfer-stops','green-downtown','green-mission','orange','orange-east','parking-green']);
const PRACTICE_REPLACEMENTS=[
 'campusfood','campus2','allmajors','college-streets','halls','arts','sports','courses','libraryspaces','campussports',
 'campuscoffee','unionrooms','clubsport','frats','city-communities','aztec-athlete','rec','campus','psfamajors',
 'unionfood','sororities','psyandsoc','academic','farmers-market','campus-art','colleges','greek-alumni'
].filter(id=>BANK_V3.some(q=>q.id===id));
function practiceRouteConfig(index,packs=PRACTICE_PACKS){
 const original=packs[index];
 if(!original)return null;
 // Keep the specifically labeled trolley round unchanged for players who want it.
 if(index===70)return {edition:3,ids:original.slice()};
 const keptTransit=index%2===0?original.findIndex(id=>TROLLEY_TRIVIA.has(id)):-1;
 const used=new Set(original.filter((id,i)=>!TROLLEY_TRIVIA.has(id)||i===keptTransit));
 let edits=0;
 const ids=original.map((id,slot)=>{
  if(!TROLLEY_TRIVIA.has(id)||slot===keptTransit)return id;
  let shift=(index*7+slot*11)%PRACTICE_REPLACEMENTS.length;
  while(used.has(PRACTICE_REPLACEMENTS[shift]))shift=(shift+1)%PRACTICE_REPLACEMENTS.length;
  const replacement=PRACTICE_REPLACEMENTS[shift];used.add(replacement);edits++;return replacement
 });
 return {edition:edits?4:3,ids}
}
// Rotate two subject slots a day after the curated week. Keep the other
// slots familiar, even when somebody plays several days in a row.
const ROTATING_STOPS=Object.freeze([
 ['week-traditions','week-support-centers','week-portal','reserve-sdsu-colleges','week-campus-codes'],
 ['week-loan-gear','week-food-access','unionfood','week-arc-gear'],
 ['week-proteams','week-aztec-bowls','week-padres-hof','reserve-aztec-hall','reserve-pac12','aztec-athlete'],
 ['week-city-parks','week-sd-cities','week-beach-day','reserve-state-parks','week-balboa','week-library-branches'],
 ['week-languages','reserve-winter-courses','week-certificates','week-dh-topics','week-study-abroad','week-study-help','reserve-csu'],
 ['week-engineer-clubs','week-student-clubs','week-as-gov','week-green-campus','reserve-sd-events','reserve-stages','week-nights','week-music'],
 ['week-zoo-wildlife','reserve-birch','week-fitness','week-water-classes','week-airports','reserve-national-parks','week-local-colleges','week-san-holidays']
].map(group=>Object.freeze(group)));
// Date-pinned people prompts do not modify published boards or practice cohorts.
const PEOPLE_SPOTLIGHT = Object.freeze({
 '2026-12-22': [2,'current-aztecs-26'],
 '2026-12-24': [5,'current-ifc-board-26'],
 '2026-12-26': [5,'current-cpa-board-26'],
 '2027-01-04': [5,'public-sorority-members-26']
});
function dailyQuestionIds(day,bank=WEEK_BANK,season=true,edition=0){
 if(season&&SAN_SPRINT.days[day])return (edition>=4&&SAN_SPRINT.topical[day]||SAN_SPRINT.days[day].ids).slice();
 const scheduled=MESA_WEEK[day];
 if(scheduled)return scheduled.ids.slice();
 const ids=Mesa.questionRoute(bank,day).map(q=>q.id);
 if(day<'2026-12-22')return ids;
 const n=Mesa.number(day),weekday=n%7,lineWeek=Math.floor(n/7);
 const railDay=weekday===0||weekday===3;
 const available=new Set(bank.map(q=>q.id));
 const used=new Set(ids);
 function replace(slot,options,offset){
  const previous=ids[slot];
  for(let i=0;i<options.length;i++){
   const candidate=options[(i+offset)%options.length];
   if(!available.has(candidate)||used.has(candidate))continue;
   used.delete(previous);used.add(candidate);ids[slot]=candidate;return;
  }
 }
 const geography=3;
 const chosen=new Set([weekday,(weekday+3)%7]);
 if(!railDay&&TROLLEY_TRIVIA.has(ids[geography]))chosen.add(geography);
 for(const slot of chosen){
  if(railDay&&TROLLEY_TRIVIA.has(ids[slot]))continue;
  replace(slot,ROTATING_STOPS[slot],lineWeek+slot);
 }
 const spotlight=PEOPLE_SPOTLIGHT[day];
 if(spotlight&&available.has(spotlight[1]))ids[spotlight[0]]=spotlight[1];
 return ids;
}
