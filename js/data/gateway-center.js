/* SDSU Gateway Center is distinct from the adjacent Extended Studies Center.
   Match its directory aliases only in prompts whose scope includes the building. */
(()=>{
 const directory='https://library2.sdsu.edu/wayfinder/wayfinder.php?kiosk=0&urlid=26';
 const enrollment='https://globalcampus.sdsu.edu/about-sdsu-global-campus/maps-directions-parking/';
 const meeting='https://globalcampus.sdsu.edu/about-sdsu-global-campus/rooms-facilities/conference-facilities-versatile-conference-rooms/';
 const teaching='https://cesblog.sdsu.edu/the-american-language-institute-opens-at-sdsu/';
 const labels=['Gateway Center','GC','Gateway Center Building','SDSU Gateway Center','Global Campus Gateway Center','Research Foundation Gateway Center','Gateway'];
 const tags=['campus-building','academic','global-campus','registration','conference-facility'];
 const ids=new Set(['campus','class','campus2','sprint-campus','sprint-class','sprint-campus2','sprint-named-location','sprint-two-part','sprint-center-word','spring-extra-where-is-bcb']);
 for(const q of new Set([...BANK,...BANK_V3,...SAN_WEEK_NEW,...SAN_SPRINT.bank])){
  if(!ids.has(q.id))continue;
  const row=q.a.find(a=>Mesa.norm(a.names[0])==='gatewaycenter');
  if(!row&&q.id==='spring-extra-where-is-bcb')continue;
  const owned=new Set(q.a.flatMap(a=>a.names.map(Mesa.norm)));
  const variants=labels.filter(n=>!owned.has(Mesa.norm(n)));
  const detail='SDSU Global Campus registration and conference facilities on Hardy Avenue. The official campus building code is GC.';
  const dietary=q.id==='spring-extra-where-is-bcb';
  if(row){
   row.names.push(...variants);
   row.tags=[...tags,...(dietary?['dining-location']:[])];
   row.source??=directory;
   row.note??=detail;
  }else{
   if(!variants.includes('Gateway Center'))throw new Error('Gateway Center canonical spelling already belongs to a different entry: '+q.id);
   q.a.push({names:variants,points:60,rarity:'Rare',tags,source:q.id.endsWith('class')?teaching:meeting,note:detail});
  }
  q.extraSources=[...new Set([...(q.extraSources||[]),directory,enrollment,meeting,...(q.id.endsWith('class')?[teaching]:[])])];
 }
})();
