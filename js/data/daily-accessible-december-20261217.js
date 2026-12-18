/* Dec 17–31 audience pass. Only future regular Daily routes/replays are changed. */
const SAN_DECEMBER_ACCESSIBLE=(()=>{
 const swaps={
 '2026-12-17':{'spring-civic-art-park':'spring-countymap-shop','topic-around-campus-92115-street':'topic-county-public-street','spring-mens-soccer-letterwinners':'sprint-aztec-athlete','spring-buildings-assembly':'sprint-campus'},
 '2026-12-18':{'sprint-aztec-athlete':'week-proteams','spring-three-x-campus-presentation-room':'sprint-libraryspaces','spring-fresh-sdsu-masters':'sprint-campusfood'},
 '2026-12-19':{'spring-civic-art-library':'beta-city-county-library','spring-three-x-campus-keyed-podium':'sprint-halls'},
 '2026-12-20':{'sprint-city-roads-east':'any-trolley','spring-academic3-dept-digital-humanities':'topic-writing','sprint-club-three':'sprint-week-student-clubs'},
 '2026-12-21':{'sprint-classroom-directory':'sprint-campus','spring-archive-ge-exp-humanities':'sprint-courses'},
 '2026-12-22':{'beta-civic-art-sd':'spring-countymap-museum','sprint-city-roads-avenue':'sprint-college-streets'},
 '2026-12-23':{'depth-food-a-to-m':'sprint-nearby-dining','sprint-catalog-both':'sprint-courses','spring-four-x-campus-ge-abroad-europe':'week-study-abroad','spring-research-centers':'sprint-campus2'},
 '2026-12-24':{'spring-volleyball-history-letters':'sprint-current-aztecs-26','spring-program-acad-urban':'topic-biol-course','sprint-city-roads-drive':'sprint-city-roads-near'},
 '2026-12-25':{'sprint-city-roads-street':'sprint-week-study-abroad','depth-majors-multiword':'sprint-allmajors','spring-womens-golf-letters':'sprint-campussports','beta-usgs-waterways':'sprint-week-city-parks'},
 '2026-12-26':{'depth-trolley-multiword':'any-trolley'},
 '2026-12-27':{'beta-usgs-valleys':'spring-countymap-beach','spring-four-x-campus-transfer-general-only':'spring-degree-current-directory','spring-baseball-drafted-pitchers':'beta-padres-box-score','spring-weekend-nat-exhibition-archive':'spring-countymap-museum'},
 '2026-12-28':{'sprint-roster-union-soft':'sprint-aztec-athlete','beta-usgs-summits':'beta-usgs-coast','spring-four-x-campus-ge-abroad-history':'sprint-any-trolley','depth-food-multiword':'sprint-campusfood'},
 '2026-12-29':{'depth-sdsu-library-research-subjects':'sprint-libraryspaces','spring-civic-walking':'sprint-week-city-parks','spring-softball-letters':'sprint-aztec-football','depth-clubs-four-words':'sprint-week-student-clubs'},
 '2026-12-30':{'depth-sd-art-s-to-z':'spring-countymap-shop','depth-local-dining-food-word':'sprint-nearby-dining','beta-padres-box-score':'sprint-current-aztecs-26'},
 '2026-12-31':{'depth-classroom-2':'sprint-campus','spring-aztec-football-early-picks':'week-proteams'}
 };
 // Plain-language wording only where the eligibility and geography stay the same.
 const labels={
 'beta-city-county-library':'Name a public library you can visit in San Diego County.',
 'sprint-named-location':'Name a place on SDSU’s main campus from its campus directory.',
 'sprint-week-city-parks':'Name a City of San Diego park.',
 'sprint-city-communities':'Name a community on San Diego’s community planning map.',
 'spring-countymap-museum':'Name a museum in San Diego County.',
 'spring-countymap-shop':'Name a mall, shopping plaza, or major retail chain in San Diego County.',
 'depth-city-recreation-centers':'Name a recreation or community center in the City of San Diego.',
 'depth-county-official-parks':'Name a park, preserve, garden, or trail from San Diego County Parks.',
 'spring-countymap-beach':'Name a beach in San Diego County.',
 'spring-wbb-letterwinners':'Name an SDSU women’s basketball player through the 2024–25 season.',
 'spring-mens-hoops-history-letters':'Name an SDSU men’s basketball player through the 2025–26 season.',
 'sprint-roster-union-base':'Name an SDSU baseball player from the 2022–2025 seasons.',
 'spring-degree-classes-wgss':'Name a Women’s, Gender, and Sexuality Studies class at SDSU.',
 'beta-usgs-coast':'Name a bay, beach, island, or coastal point in San Diego County.',
 'week-study-abroad':'Name a country or territory you can study abroad in through SDSU.',
 'sprint-week-study-abroad':'Name a country or territory you can study abroad in through SDSU.',
 'topic-music-prefix':'Name an SDSU music course with a MUSIC course code.',
 'topic-business-finance-course':'Name an SDSU accounting or finance class with an ACCTG or FIN course code.',
 'topic-chemistry-course':'Name an SDSU chemistry class with a CHEM course code.',
 'topic-biol-course':'Name an SDSU biology class with a BIOL course code.'
 };
 const shopping=[
  {names:['Fashion Valley','Fashion Valley Mall'],points:10,source:'https://www.simon.com/mall/fashion-valley'},
  {names:['Mission Valley Mall','Westfield Mission Valley','Mission Valley Shopping Center','Mission Valley Center','Mission Valley Center East','The Valley','The Valley San Diego'],points:10,source:'https://localleasing.centennialrec.com/en/buildings/mission-valley'},
  {names:['Hazard Center','Hazard Center Shopping Center'],points:30,source:'https://www.sdmts.com/hazard-center'},
  {names:['Mission Valley West','Mission Valley Center West','Westfield Mission Valley West'],points:30,source:'https://sihiproperties.com/property/mission-valley-west/'},
  {names:['Westfield UTC Shopping Mall','Westfield UTC','UTC','UTC Mall'],points:10,source:'https://www.westfield.com/en/united-states/utc'},
  {names:['Westfield Plaza Bonita','Plaza Bonita','Plaza Bonita Mall'],points:10,source:'https://www.nationalcityca.gov/community/visitors/westfield-plaza-bonita-mall'},
  {names:['North County Mall','Mershops North County','North County Fair'],points:30,source:'https://www.northcountymall.com/location'}
 ];
 const retail=[{"names":["Target","Target College Grove","College Grove Target","Target San Diego College Grove"],"points":10,"source":"https://www.target.com/store-locator/find-stores/san%20diego%2Cca"},{"names":["Walmart","Wal-Mart","Walmart Supercenter","College Grove Walmart","Walmart College Avenue"],"points":10,"source":"https://www.walmart.com/store-directory/ca/san%20diego"},{"names":["Costco","Costco Wholesale","Costco Mission Valley"],"points":10,"source":"https://www.costco.com/w/-/ca/mission-valley/488"},{"names":["Best Buy","BestBuy"],"points":10,"source":"https://stores.bestbuy.com/ca/san-diego.html"},{"names":["IKEA","IKEA San Diego"],"points":10,"source":"https://www.ikea.com/us/en/stores/san-diego/"},{"names":["The Home Depot","Home Depot","Home Depot Mission Valley"],"points":10,"source":"https://corporate.homedepot.com/news/company/now-open-new-home-depot-mission-valley-ca"},{"names":["Ralphs","Ralph's","Ralphs Grocery"],"points":10,"source":"https://www.ralphs.com/stores/grocery/ca/san-diego"},{"names":["Vons","Von's"],"points":10,"source":"https://local.vons.com/ca/san-diego.html"},{"names":["Sprouts Farmers Market","Sprouts"],"points":10,"source":"https://www.sprouts.com/store/ca/san-diego/university-city/"}];
 function shoppingAnswers(q){
  const a=q.a.slice(),used=new Set(a.flatMap(row=>row.names.map(Mesa.norm)));
  for(const row of [...shopping,...retail]){
   const i=a.findIndex(r=>Mesa.norm(r.names[0])===Mesa.norm(row.names[0]));
   const additions=row.names.filter(n=>!used.has(Mesa.norm(n)));
   if(!additions.length)continue;
   if(i>=0)a[i]={...a[i],names:[...a[i].names,...additions]};
   else if(additions[0]===row.names[0])a.push({...row,names:additions});
   for(const n of additions)used.add(Mesa.norm(n));
  }
  return a;
 }
 const variety={"2026-12-18":{"daily-depth-faculty-2":"sprint-frats"},"2026-12-20":{"daily-depth-faculty-4":"spring-countymap-beach"},"2026-12-22":{"sprint-college-streets":"depth-city-recreation-centers","daily-depth-faculty-w2-0":"sprint-halls"},"2026-12-24":{"daily-depth-faculty-w2-2":"sprint-campusfood"},"2026-12-26":{"daily-depth-faculty-w2-4":"sprint-sororities","sprint-park-three":"depth-county-official-parks","spring-countymap-shop":"sprint-nearby-dining"},"2026-12-28":{"daily-depth-faculty-w2-6":"sprint-allmajors"},"2026-12-29":{"topic-county-public-street":"sprint-halls"},"2026-12-30":{"daily-depth-faculty-w3-1":"sprint-named-location"}};
 function route(ids,day){const map=swaps[day],more=variety[day];return ids&&(map||more)?ids.map(id=>{const first=map?.[id]||id;return more?.[first]||first;}):ids;}
 function word(q,day){
  if(!swaps[day]||!q)return q;
  const qText=labels[q.id]||q.q.replace(/\blisted in\b(?= [A-Z])/,'in');
  if(q.id==='spring-countymap-shop'&&(day==='2026-12-17'||day==='2026-12-30'))return {...q,q:qText,a:shoppingAnswers(q)};
  return qText===q.q?q:{...q,q:qText};
 }
 return {route,word,swaps};
})();
