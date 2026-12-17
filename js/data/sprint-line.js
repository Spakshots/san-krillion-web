/* 30-day winter timetable. This file freezes answers and point values across
   the daily board and its corresponding practice board (not their rankings). */
const SAN_SPRINT=(()=>{
'use strict';
const old=[...BANK_V3,...SAN_WEEK_NEW],byId=new Map(old.map(q=>[q.id,q])),pools={},unique=new Set();
// These frozen banks reuse course names, catalog codes and aliases across
// many stops. Normalize each distinct string at most once per compilation.
const normalized=new Map();
const norm=value=>{
 const cached=normalized.get(value);
 if(cached!==undefined)return cached;
 const key=Mesa.norm(value);
 normalized.set(value,key);return key;
};
const editorialGuess=new Set('Hepner Hall;Love Library;Aztec Student Union;Montezuma Hall;Conrad Prebys Aztec Student Union;Metzli;Viejas Arena;Snapdragon Stadium;Linda Vista;Panda Express;Starbucks;The Halal Shack;Jamal’s Chicken;Big City Bagels Cafe;Texcoco;Chapultepec;Zura Hall;Lacrosse;Ultimate Frisbee;Cheerleading;Marshall Faulk;Kawhi Leonard;Tony Gwynn;Donnel Pumphrey;Rashaad Penny;College Avenue;Montezuma Road;Old Town Transit Center;SDSU Transit Center;Balboa Park;Pacific Beach;Ocean Beach;Calculus I;Introductory Psychology;Psychology;Computer Science;Business Administration;Aerospace Engineering;African Studies;Alpha Phi;Sigma Chi'.split(';').map(norm));
const traps=new Set('Metzli;Montezuma Hall;Aztec Student Union;Conrad Prebys Aztec Student Union;Linda Vista;Texcoco;The Halal Shack;Jamal’s Chicken;Big City Bagels Cafe;Ultimate Frisbee;Cheerleading;Donnel Pumphrey;Rashaad Penny;Montezuma Road;SDSU Transit Center;Calculus for the Life Sciences;Aerospace Engineering'.split(';').map(norm));
const pointNames={10:'High Schooler',15:'Freshman',20:'Freshman',30:'Sophomore',60:'Junior',85:'Senior',100:'1 in San Krillion'};
const tiers=Object.entries(pointNames).map(([n,name])=>({...Mesa.badge(+n===15?20:+n),name,points:+n}));
const tier=n=>tiers.find(x=>x.points===n)||Mesa.badge(n);
const hash=s=>{let n=2166136261;for(const c of s)n=Math.imul(n^c.codePointAt(0),16777619);return n>>>0};
const title=a=>a.names[0];
const canonical=a=>norm(title(a));
const sourceRows=k=>SAN_SPRINT_SOURCES[k][1].split(';').map(row=>({names:row.split('|')}));
const sourceLink=k=>SAN_SPRINT_SOURCES[k][0];
const sourcesOf=q=>[q?.src,...(q?.extraSources||[])].filter(x=>x?.startsWith('https://'));
const WELCOME_START='2026-12-15',END='2027-01-13';
function merge(rows){
 const list=new Map();
 for(const row of rows){
  if(!row.names?.[0])continue;
  const key=canonical(row),entry=list.get(key);
  if(!entry)list.set(key,{...row,names:[...row.names]});
  else {entry.names.push(...row.names);entry.note??=row.note;entry.source??=row.source}
 }
 const owned=new Set(list.keys()),counts=new Map();
 for(const a of list.values())for(const name of new Set(a.names.slice(1).map(norm))){
  counts.set(name,(counts.get(name)||0)+1)
 }
 return Array.from(list.values()).map(a=>{
  const seen=new Set([canonical(a)]);
  return {...a,names:[title(a),...a.names.slice(1).filter(n=>{
   const k=norm(n);if(!k||seen.has(k)||owned.has(k)||counts.get(k)!==1)return false;
   seen.add(k);return true
  })]}
 });
}
function make(id,tag,q,note,sources,rows){
 return {id:'sprint-'+id,tag,q,note,src:sources[0],extraSources:[...new Set(sources.slice(1))],a:merge(rows),sprint:true}
}
function put(group,q,min=8){
 const stamp=norm(q.q);
 if(q.a.length<min||unique.has(stamp))return false;
 (pools[group]??=[]).push(q);unique.add(stamp);return true
}
function from(group,id,q,accept=()=>true,slug=id,rawNote){
 const a=byId.get(id);if(!a)throw Error('Unknown prompt '+id);
 const rows=a.a.filter(accept);
 return put(group,make(slug,a.tag,q||a.q,rawNote||(q?'Use the specific scope in the prompt.':a.note),sourcesOf(a),rows))
}
function sourced(group,k,q,note='',filter=()=>true,slug=k){
 return put(group,make(slug,group,q,note,[sourceLink(k)],sourceRows(k).filter(filter)))
}
function combined(group,slug,q,note,keys){
 return put(group,make(slug,group,q,note,keys.map(sourceLink),keys.flatMap(k=>sourceRows(k).map(a=>({...a,source:sourceLink(k)})))))
}
function cohort(slug,group,title,filter,sources=[]){
 const a=byId.get('current-aztecs-26');return put(group,make(slug,a.tag,title,'Official 2026–27 varsity rosters. Full names are safest.',sources.length?sources:sourcesOf(a),a.a.filter(x=>filter(x.note||''))))
}
const has=(re)=>a=>re.test(title(a));
const ends=(s)=>has(new RegExp('(?:^| )'+s+'$','i'));
const starts=(letters)=>has(new RegExp('^['+letters+']','i'));
const words=(a)=>title(a).match(/[\p{L}\p{N}]+/gu)||[];
const noWord=(re)=>a=>!re.test(title(a));
const borrowed=[
 ['campus','campus class academic arts sports rec unionrooms libraryspaces campus-hall unionmeet librarywork performindoor reserve-stages'],
 ['students','apart living frats sororities ifcfrats cpasororities culturalgreek intramural week-portal week-as-gov week-food-access week-support-centers week-engineer-clubs week-nights week-arc-gear week-fitness week-student-clubs week-green-campus'],
 ['courses','uppermath psyandsoc math-nocalc math-100 artsmajor psfamajors week-dh-topics reserve-winter-courses colleges reserve-csu'],
 ['places','city-communities week-balboa week-library-branches reserve-state-parks reserve-national-parks week-sd-cities week-beach-day week-city-parks college-streets week-airports week-local-colleges'],
 ['sport','aztec-football aztec-athlete reserve-aztec-hall reserve-pac12 mbb2526 wbb2526 softball26 lax26 week-padres-hof week-proteams week-aztec-bowls clubsport campussports womensvarsity'],
 ['culture','bellfood campuscoffee campus-art farmers-market week-music week-traditions week-zoo-wildlife week-water-classes reserve-birch reserve-sd-events week-san-holidays week-study-abroad week-languages week-certificates week-loan-gear']
];
const originalWeek=[
 ['campus2','week-loan-gear','campusfood','week-languages','college-streets','week-traditions','week-san-holidays'],
 ['week-sd-cities','campussports','allmajors','libraryspaces','week-beach-day','week-music','any-trolley'],
 ['week-student-clubs','week-balboa','week-fitness','courses','campuscoffee','week-study-abroad','week-arc-gear'],
 ['week-proteams','aztec-football','week-nights','week-support-centers','week-airports','week-portal','unionfood'],
 ['week-water-classes','week-zoo-wildlife','week-city-parks','week-certificates','campus-art','week-aztec-bowls','week-transfer-stops'],
 ['halls','week-library-branches','week-engineer-clubs','week-dh-topics','week-green-campus','week-padres-hof','farmers-market'],
 ['week-study-help','clubsport','week-campus-codes','week-local-colleges','week-as-gov','week-food-access','aztec-athlete']
];
const housingAdd=['https://housing.sdsu.edu/communities','https://housing.sdsu.edu/move-in/maps'];
function enriched(id){
 const base=byId.get(id);if(!base)throw Error(id);
 let a=base.a,src=sourcesOf(base);
 // Add site labels without turning a brand’s store or department into several scores.
 if(id==='halls'){a=[...a,...sourceRows('housing')];src.push(...housingAdd)}
 if(id==='campusfood'){a=[...a,...sourceRows('dining')];src.push(sourceLink('dining'))}
 if(id==='libraryspaces'){a=[...a,...sourceRows('libraryLL'),...sourceRows('libraryLA')];src.push(sourceLink('libraryLL'))}
 if(id==='aztec-football'){a=[...a,...sourceRows('historical').map(x=>({...x,source:sourceLink('historical')}))];src.push(sourceLink('historical'))}
 if(id==='aztec-athlete'){
  for(const seasons of Object.values(SAN_SPRINT_ROSTERS))for(const [url,names] of Object.values(seasons)){
   src.push(url);a=[...a,...names.map(n=>({names:[n],source:url}))]
  }
 }
 if(id==='week-campus-codes'){
  const general=new Set(sourceRows('rooms').map(x=>x.names[0].match(/^[A-Z]+/)[0]));
  a=a.filter(x=>general.has(x.names[0]));const source=sourceLink('rooms');
  for(const code of general)if(!a.some(x=>norm(x.names[0])===norm(code)))a.push({names:[code],source});
  src.push(source);
 }
 return make(id,base.tag,base.q,base.note,src,a)
}
const usedBase=new Set(originalWeek.flat());
for(const [group,ids] of borrowed)for(const id of ids.split(' '))if(!usedBase.has(id))from(group,id);
for(const [id,q,test] of [
 ['suffix-hall','Name a place in the SDSU main-campus directory whose name ends in “Hall.”',ends('Hall')],
 ['letter-name','Name an SDSU site with an official directory abbreviation that starts with A, E, or L.',a=>a.names.slice(1).some(x=>/^[AEL][A-Z]{0,3}$/.test(x))],
 ['initial-c','Name a place in the SDSU main-campus directory whose listed name starts with C.',starts('C')],
 ['two-part','Name a two-word place in the SDSU main-campus directory.',a=>words(a).length===2],
 ['named-location','Name a main-campus location listed in the SDSU Campus Directory.',()=>true],
 ['western-words','Name an SDSU main-campus directory place whose name includes a compass direction.',has(/\b(North|South|East|West)\b/i)],
 ['center-word','Name a main-campus place in the SDSU directory with “Center” in its name.',has(/\bCenter\b/i)],
 ['beyond-arc','Name a main-campus directory location with a three-letter building code.',a=>/^[A-Z]{3}$/.test(a.names[1]||'')],
 ['long-code','Name a location with a four-letter abbreviation in the SDSU Campus Directory.',a=>/^[A-Z]{4}$/.test(a.names[1]||'')]
])sourced('campus','directory',q,'The official name or official directory code counts.',test,id);
sourced('campus','rooms','Name a room from the SDSU ITS classroom directory.','Include the building code and room number.',()=>true,'classroom-directory');
for(const [names,label,slug] of [
 ['AH|AL|SH|SHW','Adams Humanities, Arts and Letters, or Storm Hall','humanities-classroom'],
 ['HH|HT|LH','Hepner Hall, Hardy Memorial Tower, or Lamden Hall','old-halls-classroom'],
 ['E|ENS|GMCS|P|PS','Engineering, ENS, GMCS, Physics, or Physical Sciences','stem-classroom'],
 ['SSE|SSW|PSFA','Student Services or Professional Studies and Fine Arts','services-classroom'],
 ['HH','Hepner Hall','hepner-classroom'],
 ['AH','Adams Humanities','adams-classroom'],
 ['GMCS','Geology, Mathematics and Computer Science','gmcs-classroom']
]){
 const re=new RegExp('^(?:'+names+')[0-9]');
 sourced('campus','rooms','Name a room in '+label+' from the SDSU ITS classroom directory.','Include the building code and room number.',has(re),slug)
}
for(const [k,q,group] of [
 ['union1','Name a labeled space on the Aztec Student Union’s first floor.','campus'],
 ['union2','Name a labeled space on the Aztec Student Union’s second floor.','campus'],
 ['libraryLL','Name a named place on a Love Library floor map.','campus'],
 ['libraryLA','Name a named place on a Library Addition floor map.','campus'],
 ['walkin','Name a numbered walk-in study room in Love Library.','campus'],
 ['plaza','Name a place to get food or groceries at South Campus Plaza.','culture'],
 ['dining','Name a food or drink vendor whose menu SDSU Dining publishes.','culture'],
 ['localparks','Name a park or recreation spot shown on the City’s College Area recreation map.','places'],
 ['historical','Name a player from SDSU football’s official 1921–59 all-decade team.','sport'],
 ['silver','Name a stop on the MTS Silver Line vintage trolley’s holiday loop.','rail'],
 ['minorsCAL','Name an undergraduate minor listed by SDSU’s College of Arts and Letters.','courses'],
 ['minorsBusiness','Name one of the minors offered by SDSU’s Fowler College of Business.','courses'],
 ['deptCAL','Name a department within SDSU’s College of Arts and Letters.','courses'],
 ['deptSciences','Name a department in SDSU’s College of Sciences.','courses'],
 ['deptArts','Name a school or ROTC program in SDSU’s College of Professional Studies and Fine Arts.','courses']
])sourced(group,k,q);
combined('campus','upper-union','Name a labeled space on the second or third floor of the Aztec Student Union.','The Union floor plans are the reference.',['union2','union3']);
combined('courses','departments','Name a department or school in SDSU’s Arts and Letters, Sciences, Education, or PSFA colleges.','A specific department or school, not its parent college.',['deptCAL','deptSciences','deptEducation','deptArts']);
const archiveLink='https://caa.sdsu.edu/_resources/files/curriculum/general-catalog-archive/2020s/2020-2021-general-catalog.pdf';
const courseBase=byId.get('courses'),coursesByCode=new Map(courseBase.a.map(a=>[canonical(a),a]));
function courseBank(id,q,select){
 const answer=ARCHIVE_COURSES.filter(([code,name])=>select(code,name)).map(([code,name])=>{
  const local=coursesByCode.get(norm(code));
  return {names:[code,name,code+' '+name,...(local?.names||[])],note:name,archive:true,source:archiveLink,points:local?.points}
 });
 put('courses',make(id,'From the catalog',q,'Use the exact topic in the prompt. A course code works; an unambiguous title works too.',[archiveLink],answer))
}
for(const [slug,label,re] of [
 ['film-media','“film,” “cinema,” “media,” or “television”',/\b(film|cinema|media|television)\b/i],
 ['food-study','“food,” “cooking,” “nutrition,” or “restaurant”',/\b(foods?|cooking|nutrition|restaurant)\b/i],
 ['california-border','“San Diego,” “California,” or “border”',/\b(san diego|california|border)\b/i],
 ['sport-study','“sport,” “athletics,” “fitness,” or “exercise”',/\b(sports?|athletics|fitness|exercise)\b/i],
 ['sky-study','“space,” “astronomy,” “solar,” “planet,” or “stars”',/\b(space|astronomy|solar|planets?|stars)\b/i],
 ['ecology-study','“environmental,” “climate,” “sustainability,” or “ecology”',/\b(environmental|climate|sustainability|ecology)\b/i],
 ['justice-study','“law,” “legal,” “justice,” or “crime”',/\b(law|legal|justice|crime)\b/i],
 ['numbers-study','“statistics,” “data,” “programming,” or “computer”',/\b(statistics|data|programming|computer)\b/i],
 ['body-study','“health,” “medicine,” “medical,” or “nursing”',/\b(health|medicine|medical|nursing)\b/i],
 ['arts-study','“art,” “photography,” “painting,” or “sculpture”',/\b(art|photography|painting|sculpture)\b/i],
 ['field-lab','“field,” “laboratory,” or “practicum”',/\b(field|laboratory|practicum)\b/i],
 ['history-lab','the word “history”',/\bhistory\b/i],
 ['global-titles','“world,” “global,” or “international”',/\b(world|global|international)\b/i],
 ['prefix-creative','“introduction,” “introductory,” or “fundamentals”',/\b(introduction|introductory|fundamentals)\b/i]
])courseBank(slug,'Name a course with '+label+' in its title in the 2020–21 SDSU catalog.',(_,name)=>re.test(name));
for(const [id,label,re] of [
 ['lower-hundreds','a 100-level course',/^[^0-9]+\b1\d\d/],
 ['upper-hundreds','a 400-level course',/^[^0-9]+\b4\d\d/],
 ['prefix-aero','an aerospace engineering course (A E)',/^A E /],
 ['prefix-dance','a Dance course',/^DANCE /],
 ['prefix-astro','an Astronomy course',/^ASTR[^0-9]* /],
 ['prefix-music','a Music course',/^MUSIC /],
 ['prefix-journal','a Journalism and Media Studies course (JMS)',/^JMS /],
 ['prefix-ocean','an ENS or BIOL course',/^(ENS|BIOL) /],
 ['prefix-phys','a Physics or Chemistry course',/^(PHYS|CHEM) /]
])courseBank(id,'Name '+label+' in the 2020–21 SDSU catalog.',code=>re.test(code));

const hist=SAN_SPRINT_HISTORIC_COURSES;
const histByCode=new Map(hist.map(([code,title])=>[norm(code),title]));
const allCurrent=ARCHIVE_COURSES;
function exactCatalog(id,q,data,sources,archival=false){
 const a=data.map(([code,name])=>{
  const local=coursesByCode.get(norm(code));
  const common=/^(Introduction|Principles|Fundamentals|General|Survey)\b/i.test(name)?42:undefined;
  // Do not add one catalog's other titles to an explicitly dated historical prompt.
  const stableNames=local&&norm(local.note||'')===norm(name)?local.names:[];
  return {names:[code,name,code+' '+name,...stableNames],note:name,archive:archival,source:sources[0],points:local?.points??common}
 });
 put('courses',make(id,'From the catalog',q,'A course code always works. Use the listed title if it is unique in this catalog set.',sources,a))
}
const legacyLink=SAN_SPRINT_HISTORIC_CATALOG_SOURCE;
exactCatalog('catalog-2010','Name a class from SDSU’s 2010–11 General Catalog.',hist,[legacyLink]);
exactCatalog('catalog-both','Name an SDSU class whose course code appears in both the 2010–11 and 2020–21 catalogs.',allCurrent.filter(([code])=>histByCode.has(norm(code))),[archiveLink,legacyLink],true);
exactCatalog('catalog-title-stayed','Name a class whose code and title stayed the same in SDSU’s 2010–11 and 2020–21 catalogs.',allCurrent.filter(([code,title])=>norm(histByCode.get(norm(code))||'')===norm(title)),[archiveLink,legacyLink],true);
exactCatalog('catalog-name-ad','Name a class in the 2020–21 SDSU catalog whose title starts with A, B, C, or D.',allCurrent.filter(([,title])=>/^[ABCD]/i.test(title)),[archiveLink],true);
exactCatalog('catalog-2010-foundations','Name a course from SDSU’s 2010–11 catalog with “Principles,” “Introduction,” or “Fundamentals” in its title.',hist.filter(([,name])=>/\b(?:principles|introduction|fundamentals)\b/i.test(name)),[legacyLink]);
exactCatalog('catalog-undergrad','Name a 100-, 200-, or 300-level SDSU course from the 2020–21 General Catalog.',allCurrent.filter(([code])=>/\b[123]\d\d[A-Z]?$/.test(code)),[archiveLink],true);
exactCatalog('catalog-upper','Name a 300-, 400-, or 500-level SDSU course in the 2020–21 General Catalog.',allCurrent.filter(([code])=>/\b[345]\d\d[A-Z]?$/.test(code)),[archiveLink],true);

const streetPrompts=[
 ['coast','Name a paved street in Pacific Beach, Mission Beach, Ocean Beach, La Jolla, or Mission Bay Park.','Pick a road from a beach day. The city’s paving map decides which planning area counts.'],
 ['east','Name a street in the College Area, Navajo, East Elliott, Eastern Area, or Kensington-Talmadge.','Think east from campus. Use a street that appears in the city’s paving inventory.'],
 ['near','Name a street in the College Area, Linda Vista, Mission Valley, Serra Mesa, Normal Heights, or City Heights.','Your campus commute or a Mission Valley errand might give you one.'],
 ['avenue','Name a street in San Diego’s city paving inventory that officially ends in “Avenue.”','“Ave” and “Av” work. No need to name the neighborhood.'],
 ['street','Name a road in San Diego’s city paving inventory that officially ends in “Street.”','“St” works. A numbered street is fair game.'],
 ['drive','Name a road in San Diego’s city paving inventory that officially ends in “Drive.”','“Dr” works. Try the coast, a canyon, or your own neighborhood.']
];
const knownRoads=new Map(byId.get('college-streets').a.map(a=>[norm(a.names[0]),a]));
for(const [k,q,note] of streetPrompts){
 const rows=SAN_SPRINT_CITY_ROADS[k].map(([title,...rest])=>{
  const areas=rest.pop();
  const local=knownRoads.get(norm(title));
  const short=title.replace(/ Avenue$/,' Ave').replace(/ Street$/,' St').replace(/ Drive$/,' Dr').replace(/ Boulevard$/,' Blvd');
  const base=title.replace(/ (?:Avenue|Street|Drive|Road|Court|Circle|Place|Way|Terrace|Parkway|Cove|Lane|Boulevard|Trail|Walk)$/,'');
  return {names:[title,short,...rest,...(base!==title?[base]:[]),...(local?.names||[])],points:local?.points,note:areas,source:SAN_SPRINT_STREET_SOURCE}
 });
 put('places',make('city-roads-'+k,'San Diego streets',q,note,[SAN_SPRINT_STREET_SOURCE],rows))
}

for(const [slug,q,filter] of [
 ['major-studies','Name an undergraduate SDSU major with “Studies” in the name.',has(/\bStudies\b/i)],
 ['major-engineer','Name an SDSU undergraduate engineering or computer science major.',has(/\bEngineering\b|\bComputer Science\b/i)],
 ['major-a-h','Name an SDSU undergraduate major starting with A, B, C, or D.',starts('ABCD')],
 ['major-phrase','Name a multiword SDSU undergraduate major without “Studies” in its name.',a=>words(a).length>=2&&!/\bstudies\b/i.test(title(a))],
 ['minor-one', 'Name a one-word Arts and Letters minor at SDSU.',a=>words(a).length===1],
 ['minor-word','Name an Arts and Letters minor at SDSU ending in “Studies.”',ends('Studies')]
]){
 if(slug.startsWith('minor'))sourced('courses','minorsCAL',q,'Use the listed minor name.',filter,slug);
 else from('courses','allmajors',q,filter,slug)
}
const localPermit='https://data.sandiegocounty.gov/Health/Food-Facility-Permits/r2v4-ba3x';
const bidSource='https://www.sandiego.gov/citycouncil/cd9/communities/college';
for(const [k,q,note] of [
 ['dining','Name an off-campus place to get food near SDSU.','Think College Avenue, Montezuma, University Avenue, or El Cajon Boulevard. Chains and local spots both count.'],
 ['drinks','Name a spot near SDSU where you can grab coffee, boba, or a smoothie.','Off-campus spots count. Think about where you would go between classes.'],
 ['tacos','Name a place near SDSU to grab tacos, burritos, or Mexican food.','Use the name of the place, not your order. Chains and local spots both count.']
]){
 const rows=(SAN_SPRINT_LOCAL[k]||[]).map(([name,aliases,addresses])=>({names:[name,...aliases],note:addresses.join(' · '),source:localPermit,points:/McDonald|Chipotle|Trujillo|Starbucks|Taco Bell|Woodstock|Panda Express|Subway|Dirty Birds|Lightbulb|Living Room|Boba Spot/i.test(name)?22:65}));
 put('culture',make('nearby-'+k,'Lunch on the Mesa',q,note,[localPermit,bidSource],rows))
}
const roomsGuide='https://www.sandiego.gov/public-library/services/specialresources/meeting/meetavl';
const libraryDir='https://www.sandiego.gov/public-library/locations';
const libraryRows=[
 ['College-Rolando Library|College Rolando|College-Rolando Branch','https://www.sandiego.gov/public-library/locations/college-rolando-library'],
 ['Kensington-Normal Heights Library|Kensington Library|Normal Heights Library',libraryDir],
 ['City Heights/Weingart Library|City Heights Library|Weingart Library',libraryDir],
 ['Allied Gardens/Benjamin Library|Allied Gardens Library|Benjamin Library',libraryDir],
 ['San Carlos Library|San Carlos Branch',libraryDir],
 ['Mission Valley Library|Mission Valley Branch',libraryDir],
 ['Linda Vista Library|Linda Vista Branch',libraryDir],
 ['La Mesa Library|La Mesa Branch','https://www.sdcl.org/locations/LM/'],
 ['Lemon Grove Library|Lemon Grove Branch','https://www.sdcl.org/locations/LG/']
];
const studyRows=[
 ['Malcolm A. Love Library|Love Library|Love','https://library.sdsu.edu/spaces/floor-maps'],
 ['24/7 Study Area|After-Hours Study Area|24 Hour Library|24/7 Area','https://library.sdsu.edu/spaces/floor-maps'],
 ['Library Computing Hub|Student Computing Hub|Computing Hub','https://library.sdsu.edu/spaces/floor-maps'],
 ['Laptop Lounge','https://library.sdsu.edu/spaces/floor-maps'],
 ['Study Lounge|Love Library Study Lounge','https://library.sdsu.edu/spaces/floor-maps'],
 ['Fifth-Floor Quiet Study|Love Library Fifth Floor|Quiet Study','https://library.sdsu.edu/spaces/floor-maps'],
 ['Digital Humanities Center|DHC','https://library.sdsu.edu/spaces/floor-maps'],
 ['Commuter Resource Center|Commuter Lounge|CRC','https://commuter.sdsu.edu/resource-center'],
 ['Student Lounge|Aztec Student Union Lounge','https://as.sdsu.edu/union/pdfs/UnionFloorPlans.pdf#page=1'],
 ['Goldberg Courtyard|Lee and Frank Goldberg Courtyard|Goldberg','https://as.sdsu.edu/union/pdfs/UnionFloorPlans.pdf#page=1'],
 ...libraryRows
];
put('campus',make('nearby-study','Library stop','Name a spot to study on campus or at a public library near SDSU.','Think desks, designated study rooms, or lounges. Name the spot, not a whole neighborhood.',[sourceLink('libraryLL'),libraryDir,roomsGuide,'https://commuter.sdsu.edu/resource-center',sourceLink('union1'),'https://www.sdcl.org/locations/LM/','https://www.sdcl.org/locations/LG/'],studyRows.map(([value,source],i)=>({names:value.split('|'),source,points:i<3?18:63}))));
const rosterTitles={mbb:'men’s basketball',wbb:'women’s basketball',base:'baseball',volley:'women’s volleyball',msoc:'men’s soccer',wsoc:'women’s soccer',soft:'softball'};
for(const [id,seasons] of Object.entries(SAN_SPRINT_ROSTERS)){
 const label=rosterTitles[id];
 const all=[];
 for(const [year,[source,names]] of Object.entries(seasons)){
  const rows=names.map(name=>({names:[name],note:year+' '+label,source}));
  all.push(...rows);
  put('sport',make('roster-'+id+'-'+year,'Aztec teams','Name a player on SDSU’s '+year+' '+label+' roster.','The listed season matters. Use a full name.',[source],rows))
 }
 put('sport',make('roster-union-'+id,'Aztec teams','Name a player listed on an SDSU '+label+' roster from '+Object.keys(seasons)[0]+' through '+Object.keys(seasons).at(-1)+'.','Use any of those archived seasons.',Object.values(seasons).map(([url])=>url),all))
}
for(const [slug,label,re] of [
 ['current-diamond','the diamond (baseball or softball)',/^(Baseball|Softball)/],
 ['current-net','SDSU men’s or women’s tennis',/Tennis/],
 ['current-pool','swimming and diving or water polo',/Swimming|Water Polo/],
 ['current-track','cross country or track and field',/Cross Country|Track and Field/],
 ['current-court','basketball or volleyball',/Basketball|Volleyball/],
 ['current-fairway','men’s or women’s golf',/Golf/],
 ['current-pitch','men’s or women’s soccer',/Soccer/],
 ['current-sticks','women’s lacrosse or women’s soccer',/Lacrosse|Women.s Soccer/]
])cohort(slug,'sport','Name a 2026–27 SDSU varsity athlete from '+label+'.',x=>re.test(x));
for(const [slug,id,q,filter] of [
 ['street-number','college-streets','Name a numbered street or avenue around SDSU or in the College Area.',has(/^(\d+(st|nd|rd|th)\b|first\b|second\b|third\b)/i)],
 ['street-avenue','college-streets','Name a street around SDSU or in the College Area officially ending in “Avenue.”',ends('Avenue')],
 ['street-drive','college-streets','Name a street around SDSU or in the College Area officially ending in “Drive.”',ends('Drive')],
 ['street-road','college-streets','Name a street around SDSU or in the College Area officially ending in “Road” or “Boulevard.”',has(/ (Road|Boulevard)$/i)],
 ['street-two','college-streets','Name a College Area street with exactly two words before its street suffix.',has(/^\S+ \S+ (?:Street|Way|Drive|Place|Road|Avenue|Court|Lane|Boulevard|Terrace)$/i)],
 ['street-ac','college-streets','Name a College Area street starting with A, B, or C.',starts('ABC')],
 ['street-m','college-streets','Name a College Area street starting with M or N.',starts('MN')],
 ['street-st','college-streets','Name a College Area street starting with S or T.',starts('ST')],
 ['street-wh','college-streets','Name a College Area street whose official name ends with “Way” or “Court.”',has(/ (Way|Court)$/i)],
 ['park-rec','week-city-parks','Name a San Diego city park whose listing includes “Recreation Center.”',has(/\bRecreation Center\b/i)],
 ['park-small','week-city-parks','Name a City of San Diego park whose name contains “Mini-Park” or “Pocket Park.”',has(/\b(?:mini[- ]park|pocket park)\b/i)],
 ['park-community','week-city-parks','Name a park with “Community Park” in its name in the City of San Diego park directory.',has(/\bCommunity Park\b/i)],
 ['park-neighborhood','week-city-parks','Name a park with “Neighborhood Park” in its official City of San Diego name.',has(/\bNeighborhood Park\b/i)],
 ['park-valley','week-city-parks','Name a City of San Diego park whose official name includes “Valley,” “Canyon,” or “Mesa.”',has(/\b(?:Valley|Canyon|Mesa)\b/i)],
 ['park-garden','week-city-parks','Name a San Diego city park with “Garden,” “Beach,” or “Lake” in its official name.',has(/\b(?:Garden|Beach|Lake)\b/i)],
 ['park-three','week-city-parks','Name a City of San Diego park with a three-word name ending in “Park.”',a=>words(a).length===3&&ends('Park')(a)],
 ['community-valley','city-communities','Name a San Diego planning area with “Valley,” “Mesa,” or “Heights” in its name.',has(/\b(?:Valley|Mesa|Heights)\b/i)],
 ['community-city','city-communities','Name a City of San Diego planning area with “Park,” “Beach,” or “City” in its name.',has(/\b(?:Park|Beach|City)\b/i)],
 ['library-two','week-library-branches','Name a San Diego Public Library location whose name is two words including “Library.”',a=>words(a).length===2],
 ['library-letters','week-library-branches','Name a San Diego Public Library branch starting with C, L, or M.',starts('CLM')],
 ['airport-two','week-airports','Name a two-word city with a published nonstop flight from San Diego International Airport.',a=>words(a).length===2],
 ['airport-short','week-airports','Name a nonstop destination from SAN whose city name is at most six letters long.',a=>/^[A-Za-z]{3,6}$/.test(title(a))],
 ['park-a','week-city-parks','Name a City of San Diego park starting with A, B, or C.',starts('ABC')]
])from('places',id,q,filter,slug);
for(const [slug,id,q,filter] of [
 ['club-dance','week-student-clubs','Name an SDSU recognized student organization with “Dance” or “Dance Team” in its listed name.',has(/\bDance\b/i)],
 ['club-engineer','week-student-clubs','Name an SDSU recognized student organization with “Engineer” or “Engineering” in its listed name.',has(/\b(?:Engineer|Engineers|Engineering)\b/i)],
 ['club-association','week-student-clubs','Name an SDSU recognized student organization with “Association” in its name.',has(/\bAssociation\b/i)],
 ['club-society','week-student-clubs','Name an SDSU recognized student organization with “Society” in its name.',has(/\bSociety\b/i)],
 ['club-honor','week-student-clubs','Name an SDSU recognized student organization with “Honor,” “Honors,” or “Honour” in its listed name.',has(/\b(?:Honor|Honors|Honour)\b/i)],
 ['club-sports','week-student-clubs','Name an SDSU student organization whose listed name contains the name of a ball sport.',has(/\b(?:soccer|basketball|baseball|softball|volleyball|tennis|lacrosse|football|rugby|golf)\b/i)],
 ['club-multicultural','week-student-clubs','Name a recognized SDSU student group whose name includes “Asian,” “Pacific,” “African,” “Latino,” or “Latinx.”',has(/\b(?:Asian|Pacific|African|Latino|Latinx)\b/i)],
 ['club-union','week-student-clubs','Name a recognized SDSU student group using the word “Union,” “Council,” or “Coalition.”',has(/\b(?:Union|Council|Coalition)\b/i)],
 ['club-three','week-student-clubs','Name an SDSU recognized student organization whose official name starts with A, B, or C.',starts('ABC')],
 ['club-hobby','week-student-clubs','Name a recognized SDSU organization with “Art,” “Music,” “Film,” “Photo,” or “Gaming” in the name.',has(/\b(?:Art|Music|Film|Photo|Gaming)\b/i)],
 ['club-animal','week-student-clubs','Name a recognized SDSU student group with “Aztec” or “Aztecs” in its listed name.',has(/\bAztecs?\b/i)],
 ['greek-alpha','frats','Name a social fraternity SDSU has listed with “Alpha,” “Phi,” or “Pi” in its Greek-letter name.',has(/\b(?:Alpha|Phi|Pi)\b/i)],
 ['greek-sigma','sororities','Name a sorority SDSU lists with “Alpha,” “Sigma,” or “Delta” in its Greek-letter name.',has(/\b(?:Alpha|Sigma|Delta)\b/i)],
 ['greek-three','culturalgreek','Name an SDSU USFC fraternity or sorority with a three-part Greek-letter name.',a=>words(a).length===3],
 ['house-multi','halls','Name a housing community with a multiword name as listed by SDSU Housing.',a=>words(a).length>=2],
 ['house-one','halls','Name a one-word SDSU campus housing community other than Zura.',a=>words(a).length===1&&!/zura/i.test(title(a))]
])from('students',id,q,filter,slug);
for(const [slug,id,q,filter] of [
 ['union-feast','campusfood','Name an on-campus place for food or coffee with a two-word listed name.',a=>words(a).length===2],
 ['campus-good','campusfood','Name an SDSU campus food or coffee spot containing “The,” “Cafe,” “Café,” “Kitchen,” or “Grill” in its name.',has(/\b(?:The|Caf[eé]|Kitchen|Grill)\b/i)],
 ['blended','campusfood','Name a main-campus place to get food whose name starts with A through E.',starts('ABCDE')],
 ['zoo-single','week-zoo-wildlife','Name a featured San Diego Zoo animal with a one-word name.',a=>words(a).length===1],
 ['zoo-two','week-zoo-wildlife','Name a featured San Diego Zoo animal with a two-word name.',a=>words(a).length===2],
 ['balboa-museum','week-balboa','Name a place in Balboa Park with “Museum” in its official name.',has(/\bMuseum\b/i)],
 ['balboa-culture','week-balboa','Name a Balboa Park place whose name includes “Garden,” “Center,” or “Theatre.”',has(/\b(?:Garden|Center|Theatre)\b/i)],
 ['beach-names','week-beach-day','Name an entry in the City of San Diego’s shoreline park or beach lists with “Beach” in its name.',has(/\bBeach\b/i)],
 ['vehicle-park','week-beach-day','Name a shoreline spot in the San Diego beach/park listings that isn’t named “Beach.”',noWord(/\bBeach\b/i)],
 ['abroad-one','week-study-abroad','Name a one-word destination in SDSU’s GE study-abroad directory.',a=>words(a).length===1],
 ['abroad-e','week-study-abroad','Name a destination in SDSU’s GE study-abroad directory that starts with A through G.',starts('ABCDEFG')],
 ['nights-first','week-nights','Name an SDSU Aztec Nights event with a title starting A through M.',starts('ABCDEFGHIJKLM')],
 ['nights-last','week-nights','Name an SDSU Aztec Nights event with a title starting N through Z.',starts('NOPQRSTUVWXYZ')],
 ['ensemble-music','week-music','Name an SDSU performance group with “Band,” “Choir,” “Orchestra,” or “Symphony” in its listed name.',has(/\b(?:Band|Choir|Orchestra|Symphony)\b/i)],
 ['fitness-movement','week-fitness','Name an Aztec Recreation group fitness class whose title contains “Yoga” or “Barre.”',has(/\b(?:Yoga|Barre)\b/i)],
 ['announcements','reserve-sd-events','Name a San Diego Tourism Authority recurring event starting A through H.',starts('ABCDEFGH')],
 ['culture-show','reserve-sd-events','Name a recurring event in San Diego’s tourism guide that uses “Festival,” “Fair,” or “Parade” in its title.',has(/\b(?:Festival|Fair|Parade)\b/i)]
])from('culture',id,q,filter,slug);
for(const id of ['blue','orange','green-mission','west','trolley','blue-north'])from('rail',id);

/* Cross-checked alternate campus names. Exact same entity; never changes a tier. */
const sameCampusPlaces=[
 ['https://housing.sdsu.edu/communities/chappy','Chapultepec|Chapultepec Residence Hall|Chapultepec Hall|Chappy'],
 ['https://housing.sdsu.edu/communities/huaxyacac','Huaxyacac|Huaxyacac Residence Hall|Huaxyacac Hall|Huaxy'],
 ['https://housing.sdsu.edu/communities/maya-olmeca','Maya Hall|Maya Residence Hall|Maya'],
 ['https://housing.sdsu.edu/communities/maya-olmeca','Olmeca Hall|Olmeca Residence Hall|Olmeca'],
 ['https://housing.sdsu.edu/communities/tenochca','Tenochca Hall|Tenochca Residence Hall|Tenochca|Teno'],
 ['https://housing.sdsu.edu/communities/zura','Zura Hall|Zura Residence Hall|Zura'],
 ['https://housing.sdsu.edu/communities/university-towers','University Towers|University Towers Residence Hall|UT'],
 ['https://housing.sdsu.edu/communities/tepeyac-tacuba','Tepeyac|Tepeyac Hall|Tepeyac Suites'],
 ['https://housing.sdsu.edu/communities/tepeyac-tacuba','Tacuba|Tacuba Hall|Tacuba Suites'],
 ['https://housing.sdsu.edu/communities/texcoco','Texcoco|Texcoco Hall|Texcoco Residence Hall|Texcoco Suites'],
 ['https://housing.sdsu.edu/communities/villa-alvarado','Villa Alvarado|Villa Alvarado Apartments|VAA'],
 ['https://housing.sdsu.edu/communities/piedra-del-sol','Piedra del Sol|Piedra del Sol Apartments|PDS'],
 ['https://housing.sdsu.edu/communities/granada','Granada|Granada Apartments|GOH']
];
function verifyCampusAliases(q){
 const applicable=/^sprint-(?:halls|apart|living|house-one|house-multi|campus|class|named-location|two-part|long-code|beyond-arc|initial-c|western-words|center-word|letter-name|suffix-hall)$/;
 if(!applicable.test(q.id))return q;
 const owned=new Map();
 q.a.forEach((row,i)=>row.names.forEach(name=>owned.set(norm(name),i)));
 const aliases=new Map(),evidence=new Set(q.extraSources||[]);
 for(const [url,values] of sameCampusPlaces){
  const spellings=values.split('|');
  const ids=new Set(spellings.map(name=>owned.get(norm(name))).filter(i=>i!==undefined));
  if(ids.size!==1)continue;
  const [id]=ids;
  for(const name of spellings){
   const n=norm(name);
   if(owned.has(n))continue;
   const next=aliases.get(id)||[];next.push(name);aliases.set(id,next);
   evidence.add(url);owned.set(n,id);
  }
 }
 return aliases.size?{...q,extraSources:[...evidence],a:q.a.map((row,i)=>aliases.has(i)?{...row,names:[...row.names,...aliases.get(i)]}:row)}:q
}
/* Published aliases keep every existing input and point assignment intact. */
const libraryMaps='https://library.sdsu.edu/spaces/floor-maps/';
const libraryThird=libraryMaps+'love-library-3rd-floor';
const libraryFourth=libraryMaps+'love-library-4th-floor';
const libraryFirst=libraryMaps+'library-addition-1st-floor';
const libraryComputers='https://library.sdsu.edu/technology/computer-locations';
const sameLibraryPlaces=[
 [libraryComputers,'Library Computing Hub','Love Library Computing Hub'],
 [libraryThird,'Africana Studies Collection','Love Library Africana Studies Collection'],
 [libraryThird,'Math and Statistics Learning Center','LL 328|Love Library 328|Room LL328'],
 [libraryThird,'Mind Body and Spirit Room','LL 324|Love Library 324|Room LL324'],
 [libraryFourth,'Leon Williams Room','LL 430|Love Library 430|Room LL430'],
 [libraryFourth,'Supplemental Instruction','LL 462|Love Library 462|Room LL462'],
 [libraryFirst,'Writing Center','LA-1103|Library Addition 1103|Room LA1103'],
 [libraryFirst,'Circulation','Library Addition Circulation|Library Addition Circulation Desk'],
 [libraryFirst,'Research Services','Library Research Services|Library Addition Research Services']
];
function expandLibraryNames(q){
 if(!/^sprint-(?:libraryspaces|libraryLL|libraryLA|librarywork|nearby-study)$/.test(q.id))return q;
 const owned=new Set(q.a.flatMap(row=>row.names.map(norm)));
 const evidence=new Set(q.extraSources||[]);
 const a=q.a.map(row=>{
  const names=[...row.names];
  for(const [url,anchor,variants] of sameLibraryPlaces){
   if(!row.names.some(name=>norm(name)===norm(anchor)))continue;
   for(const name of variants.split('|')){
    if(owned.has(norm(name)))continue;
    names.push(name);owned.add(norm(name));evidence.add(url)
   }
  }
  return names.length===row.names.length?row:{...row,names};
 });
 // SDSU lists these rooms separately from walk-in group study rooms.
 if(q.id==='sprint-libraryspaces'){
  for(const room of [406,408,410,423,424,425,426]){
   const name='LL '+room;
   if(owned.has(norm(name))||owned.has(norm('LL'+room)))continue;
   a.push({names:[name,'LL'+room,'Love Library '+room,'Room LL'+room],points:85,rarity:pointNames[85],
    source:libraryFourth,note:room<420?'Love Library fourth-floor classroom.':'Love Library fourth-floor single-use room.'});
   evidence.add(libraryFourth);
  }
 }
 return {...q,a,extraSources:[...evidence]};
}
/* Alternate input spellings only, tied to the archived code in each prompt. */
const subjectKey='https://caa.sdsu.edu/_resources/files/curriculum/general-catalog-archive/2010s/2015-2016-general-catalog.pdf#page=121';
const longSubjects={
 AE:['Aerospace Engineering'],ACCTG:['Accountancy','Accounting'],CS:['Computer Science'],CONE:['Construction Engineering'],
 ENS:['Exercise and Nutritional Sciences'],RWS:['Rhetoric and Writing Studies'],SLHS:['Speech Language and Hearing Sciences'],
 MATH:['Mathematics'],BIOL:['Biology'],CHEM:['Chemistry'],ECON:['Economics'],PSY:['Psychology'],
 GEOG:['Geography'],GEOL:['Geological Sciences'],NURS:['Nursing'],NUTR:['Nutrition'],HTM:['Hospitality and Tourism Management'],
 MIS:['Management Information Systems'],TFM:['Television Film and New Media']
};
const majorInputs=[
 ['https://www.sdsu.edu/programs/lgbtq-studies',['LGBTQ+ Studies'],['LGBTQ Plus Studies','LGBTQ+ Studies BA','BA in LGBTQ+ Studies']],
 ['https://www.sdsu.edu/programs/dance',['Dance'],['BA in Dance','BFA in Dance','Bachelor of Arts in Dance','Bachelor of Fine Arts in Dance']],
 ['https://business.sdsu.edu/undergrad/information-systems',['Information Systems'],['Management Information Systems','MIS']],
 ['https://ttf.sdsu.edu/programs/television-film-media',['Television, Film and New Media'],['TFM','TV Film and New Media']],
 ['https://slhs.sdsu.edu/academics/ba',['Speech, Language and Hearing Sciences'],['Speech Language Hearing Sciences','BA in SLHS']],
 ['https://www.sdsu.edu/programs/womens-studies',["Women's and Gender Studies","Women's Studies"],["Women's, Gender, and Sexuality Studies",'Womens and Gender Studies']],
 ['https://rhetoric.sdsu.edu/undergraduate/major',['Writing and Rhetoric','Rhetoric and Writing Studies'],['Rhetoric and Writing Studies','RWS']]
];
function academicAnswerInputs(q){
 const course=/^sprint-(?:courses|math-100|catalog-.*)$/.test(q.id);
 const major=/^sprint-(?:allmajors|major-.*|artsmajor|psfamajors)$/.test(q.id);
 if(!course&&!major)return q;
 const owned=new Set(q.a.flatMap(row=>row.names.map(norm))),possibilities=new Map(),sources=new Set(q.extraSources||[]);
 function propose(i,alias,url){
  const key=norm(alias);if(!key||owned.has(key))return;
  if(!possibilities.has(key))possibilities.set(key,new Map());
  possibilities.get(key).set(i,[alias,url]);
 }
 q.a.forEach((row,i)=>{
  const canonical=row.names[0];
  if(course){
   const code=canonical.match(/^([A-Z][A-Z ]*)\s(\d{3}[A-Z]?)$/);
   if(code)for(const expanded of longSubjects[code[1].replace(/ /g,'')]||[]){
    propose(i,expanded+' '+code[2],subjectKey);
   }
   if(norm(canonical)==='math124')for(const v of ['Bio Calculus','Calculus for Biology','Calc for the Life Sciences']){
    propose(i,v,'https://math.sdsu.edu/courses/syllabi_math/math124');
   }
  }else for(const [url,anchors,variants] of majorInputs){
   if(anchors.some(a=>norm(a)===norm(canonical)))for(const v of variants)propose(i,v,url);
  }
 });
 const additions=new Map();
 for(const providers of possibilities.values()){
  if(providers.size!==1)continue;
  const [[i,[name,url]]]=providers;
  if(!additions.has(i))additions.set(i,[]);
  additions.get(i).push(name);sources.add(url)
 }
 return additions.size?{...q,extraSources:[...sources],a:q.a.map((row,i)=>additions.has(i)?{...row,names:[...row.names,...additions.get(i)]}:row)}:q
}
/* Append verified archive entries without reranking existing choices. */
function addAthleticArchive(q){
 if(q.id!=='sprint-aztec-athlete')return q;
 const owned=new Set(q.a.flatMap(row=>row.names.map(norm)));
 const comparable=name=>norm(name.replace(/\s+(?:Jr\.?|Sr\.?|II|III|IV)$/i,''));
 const baseNames=new Set(q.a.map(row=>comparable(row.names[0])));
 const extraSources=new Set(q.extraSources||[]);
 const a=[...q.a];
 for(const [sport,season,url,names] of SAN_SPRINT_MORE_ROSTERS)for(const name of names){
  if(owned.has(norm(name))||baseNames.has(comparable(name)))continue;
  const label=sport.replace(/^(mens|womens)-/i,(_,sex)=>sex.slice(0,-1)+"’s ").replace(/-/g,' ');
  a.push({names:[name],points:85,rarity:pointNames[85],source:url,note:'Listed on the SDSU '+season+' '+label+' roster.'});
  extraSources.add(url);owned.add(norm(name));baseNames.add(comparable(name));
 }
 return {...q,a,extraSources:[...extraSources]};
}
const studentOrgDirectory='https://stuapp.sdsu.edu/rso/search/list';
const greekCouncilDirectory='https://sacd.sdsu.edu/student-life-leadership/fraternity-and-sorority-life/chapter-council-leadership';
const engineeringDepartmentDirectory='https://ccee.sdsu.edu/explore/student-organizations';
const councilNames=[
 ['fraternity','Alpha Psi Rho|Gamma Zeta Alpha|Nu Alpha Kappa|Sigma Lambda Beta|Alpha Phi Alpha|Kappa Alpha Psi|Phi Beta Sigma|Omega Psi Phi|Alpha Epsilon Pi|Alpha Sigma Phi|Beta Theta Pi|Delta Chi|Delta Sigma Phi|Delta Upsilon|Kappa Alpha Order|Phi Delta Theta|Phi Kappa Tau|Sigma Chi|Sigma Nu|Tau Kappa Epsilon|Zeta Beta Tau'],
 ['sorority','Alpha Phi Gamma|Alpha Pi Sigma|Delta Sigma Psi|Lambda Sigma Gamma|Lambda Theta Alpha|Sigma Alpha Zeta|Sigma Lambda Gamma|Sigma Phi Omega|Sigma Theta Psi|Upsilon Kappa Delta|Alpha Kappa Alpha|Delta Sigma Theta|Zeta Phi Beta|Sigma Gamma Rho|Alpha Chi Omega|Alpha Gamma Delta|Alpha Phi|Chi Omega|Delta Gamma|Gamma Phi Beta|Kappa Alpha Theta|Kappa Delta|Pi Beta Phi']
].flatMap(([type,names])=>names.split('|').map(name=>[norm(name),type]));
function organizationAnswerInputs(q){
 const listed=/^sprint-(?:week-student-clubs|club-three|club-association|club-engineer|club-society|club-sports|club-dance)$/.test(q.id);
 const greek=/^sprint-(?:frats|ifcfrats|sororities|cpasororities|greek-three|greek-sigma|greek-alpha)$/.test(q.id);
 const engineers=q.id==='sprint-week-engineer-clubs';
 if(!listed&&!greek&&!engineers)return q;
 const taken=new Set(q.a.flatMap(x=>x.names.map(norm))), proposals=new Map(), sources=new Set(q.extraSources||[]);
 function addAlias(i,s,url){
  if(!s||taken.has(norm(s)))return;
  if(!proposals.has(norm(s)))proposals.set(norm(s),new Map());
  proposals.get(norm(s)).set(i,[s,url])
 }
 q.a.forEach((row,i)=>{
  const n=row.names[0];
  if(listed){
   const stripped=n.replace(/\s+(?:at|@)\s+(?:SDSU|San Diego State University)(?=\s*(?:\(|$))/i,'')
     .replace(/(?:\s*[-–:]\s*|\s+)(?:SDSU|San Diego State University)(?:\s+Student)?\s+Chapter$/i,'').trim();
   if(stripped!==n&&stripped.length>=5)addAlias(i,stripped,studentOrgDirectory);
  }
  if(greek){
   const entry=councilNames.find(([name])=>name===norm(n));
   if(entry){
    const type=entry[1];
    for(const suffix of [type,type+' Chapter',type+' Inc']) addAlias(i,n+' '+suffix,greekCouncilDirectory)
   }
  }
 });
 const aliases=new Map();
 for(const v of proposals.values()){
  if(v.size!==1)continue;
  const [[i,[s,url]]]=v;
  if(!aliases.has(i))aliases.set(i,[]);
  aliases.get(i).push(s);taken.add(norm(s));sources.add(url);
 }
 const a=q.a.map((row,i)=>aliases.has(i)?{...row,names:[...row.names,...aliases.get(i)]}:row);
 const rows=q.id==='sprint-week-student-clubs'?[
  ['ColorStack @ SDSU','ColorStack'],
  ['Graduate Association of Physicists @ SDSU','Graduate Association of Physicists'],
  ["Musicians' Club @ SDSU (MC@SDSU)","Musicians' Club",'MC@SDSU'],
  ['Stitches @ SDSU','Stitches']
 ]:engineers?[
  ['Institute of Transportation Engineers','ITE','SDSU Institute of Transportation Engineers'],
  ['National Electrical Contractors Association Student Chapter','NECA','NECA Student Chapter'],
  ['Associated General Contractors and Construction Management Association of America','AGC & CMAA','AGC and CMAA'],
  ['Associated Engineering Student Council','AESC']
 ]:[];
 const url=engineers?engineeringDepartmentDirectory:studentOrgDirectory;
 for(const [name,...alt] of rows){
  if(taken.has(norm(name)))continue;
  const names=[name];taken.add(norm(name));
  for(const s of alt)if(!taken.has(norm(s))){names.push(s);taken.add(norm(s))}
  sources.add(url);a.push({names,points:85,rarity:pointNames[85],source:url})
 }
 return {...q,a,extraSources:[...sources]};
}
/* Vendor names and location spellings, checked against public menus. */
const diningCampusMenu='https://www.eatatsdsu.com/Menu/Our-Menus';
const campusDiningMap='https://eatatsdsu.com/pdfs/Dining_Locations_Map_Web.pdf';
const campusVendorNames=[
 ['The Halal Shack','SDSU Halal Shack|Halal Shack Bell Pavilion'],
 ['Jamal’s Chicken','SDSU Jamal’s Chicken|Jamal’s Chicken Bell Pavilion'],
 ['Panda Express','SDSU Panda Express|Panda Express Bell Pavilion'],
 ['Starbucks','SDSU Starbucks|Starbucks Aztec Student Union'],
 ['BCB Café','BCB Café SDSU|BCB Love Library'],
 ['Olive Oil Cafe','SDSU Olive Oil Cafe|Olive Oil Cafe Ellen Ochoa Pavilion'],
 ['Aztec Market','M Market|SDSU Aztec Market'],
 ['Oggi’s Pizza Express','Oggi’s Aztec Student Union|Oggi’s SDSU'],
 ['The Habit Burger Grill','The Habit Aztec Student Union|Habit Burger Grill SDSU'],
 ['The Habit Burger','The Habit Aztec Student Union|Habit Burger Grill SDSU'],
 ['Los Primos','Primos Mexican Food and Cantina|Primos Aztec Student Union'],
 ['Primos Mexican Food and Cantina','Primos Aztec Student Union'],
 ['Sushi One N Half','Sushi One On Half|Sushi One and a Half'],
 ['Which Wich','Which Wich Superior Sandwiches'],
 ['Faculty Staff Club','SDSU Faculty Staff Club'],
 ['The Grill at Aztec Shops Terrace','Aztec Shops Terrace Grill'],
 ['University Towers Kitchen','University Towers Dining Hall|UT Kitchen']
];
const moreLocalDrinks=[
 ['https://barakahcoffeehouse.com/','Barakah Coffee House|Barakah Coffee',true],
 ['https://www.missionbrewcoffee.com/menu/','Mission Brew Coffee|Mission Brew',true],
 ['https://www.cuppacuppacoffee.com/s/order','Cuppa Cuppa Coffee Company|Cuppa Cuppa|Cuppa Cuppa Coffee Drive-Thru',true],
 ['https://betterbuzzcoffee.com/pages/mission-gorge-location','Better Buzz Coffee|Better Buzz|Better Buzz Mission Gorge',true],
 ['https://purepressjuicebar.com/','Pure Press|Pure Press Juice Bar',true],
 ['https://honeyhavencoffeebar.com/','Honey Haven|Honey Haven Coffee Bar',true],
 ['https://rbteausa.com/locations','R&B Tea San Carlos|R&B Tea',false]
];
function diningAnswerInputs(q){
 const campus=/^sprint-(?:campusfood|campuscoffee|unionfood|bellfood|blended|campus-good)$/.test(q.id);
 const drinks=q.id==='sprint-nearby-drinks',food=q.id==='sprint-nearby-dining';
 if(!campus&&!drinks&&!food)return q;
 const taken=new Set(q.a.flatMap(r=>r.names.map(norm))),evidence=new Set(q.extraSources||[]);
 function addNames(values){
  const newNames=values.filter(n=>{if(taken.has(norm(n)))return false;taken.add(norm(n));return true});
  return newNames;
 }
 const a=q.a.map(row=>{
  const item=campusVendorNames.find(([name])=>norm(name)===norm(row.names[0]));
  const alt=item&&campus?addNames(item[1].split('|')):[];
  if(alt.length){evidence.add(diningCampusMenu);evidence.add(campusDiningMap);return {...row,names:[...row.names,...alt]}}
  return row;
 });
 const rows=drinks||food?moreLocalDrinks.filter(([,,meals])=>drinks||meals):q.id==='sprint-campus-good'?[[diningCampusMenu,'BCB Café|Big City Bagels Cafe|Big City Bagels']]:[];
 for(const [url,label] of rows){
  const [name,...alts]=label.split('|');
  if(taken.has(norm(name)))continue;
  const names=addNames([name,...alts]);evidence.add(url);
  a.push({names,points:85,rarity:pointNames[85],source:url});
 }
 return {...q,a,extraSources:[...evidence]};
}
/* Public city map names plus straightforward ways to type those names. */
const localParksMap='https://www.sandiego.gov/sites/default/files/2025-12/college-area-cpu.pdf#page=39';
const sdPublicLibraries='https://www.sandiego.gov/public-library/locations';
function municipalAnswerInputs(q){
 const park=/^sprint-(?:localparks|week-city-parks|park-(?:a|community|valley|three|garden))$/.test(q.id);
 const road=q.id.startsWith('sprint-city-roads-');
 const library=/^sprint-(?:week-library-branches|library-letters|nearby-study)$/.test(q.id);
 if(!park&&!road&&!library)return q;
 const taken=new Set(q.a.flatMap(r=>r.names.map(norm))),sources=new Set(q.extraSources||[]),candidates=new Map();
 function offer(i,name,url){
  if(!name||taken.has(norm(name)))return;
  if(!candidates.has(norm(name)))candidates.set(norm(name),new Map());
  candidates.get(norm(name)).set(i,[name,url]);
 }
 q.a.forEach((row,i)=>{
  const name=row.names[0];
  if(library&&/ Library$/i.test(name)&&/^(?:sprint-week-library-branches|sprint-library-letters)$/.test(q.id)){
   const branch=name.replace(/ Library$/i,'');
   if(!/^Central/i.test(branch)){
    offer(i,branch+' Branch Library',sdPublicLibraries);
    offer(i,branch+' Public Library',sdPublicLibraries);
   }
  }
  if(park&&/ (?:Community|Neighborhood|Regional|Mini|Pocket)[ -]Park(?: & Recreation Center)?$/i.test(name)){
   offer(i,name.replace(/ (?:Community|Neighborhood|Regional|Mini|Pocket)[ -]Park(?: & Recreation Center)?$/i,' Park'),q.src);
  }
  if(road){
   // Municipal data uses leading zeroes on a subset of single-digit ordinals.
   for(const n of row.names){
    const plain=n.replace(/^0([1-9](?:st|nd|rd|th))\b/i,'$1');
    if(plain!==n)offer(i,plain,q.src);
   }
  }
 });
 const extras=new Map();
 for(const options of candidates.values()){
  if(options.size!==1)continue;
  const [[i,[name,url]]]=options;
  if(!extras.has(i))extras.set(i,[]);
  extras.get(i).push(name);sources.add(url);taken.add(norm(name));
 }
 const a=q.a.map((row,i)=>extras.has(i)?{...row,names:[...row.names,...extras.get(i)]}:row);
 if(q.id==='sprint-localparks')for(const value of [
  'Hardy Elementary Joint-Use Park|Hardy Joint Use Park',
  'Harriet Tubman Joint-Use Park|Tubman Joint Use Park',
  'Language Academy Joint-Use Park|Language Academy Park',
  'Cricket Park'
 ]){
  const names=value.split('|').filter(name=>!taken.has(norm(name)));
  if(!names.length)continue;
  names.forEach(n=>taken.add(norm(n)));
  a.push({names,points:85,rarity:pointNames[85],source:localParksMap});
  sources.add(localParksMap);
 }
 return {...q,a,extraSources:[...sources]};
}
function finalize(q){
 const ranked=q.a.map((a,i)=>{
  const candidate=norm(title(a)),obvious=a.names.some(n=>editorialGuess.has(norm(n)));
  const isTrap=a.names.some(n=>traps.has(norm(n)));
  const h=hash(q.id+':'+candidate);
  return {a,i,h,isTrap,obvious,ranking:(a.points??53)+h%23-(obvious?70:0)}
 }).sort((a,b)=>a.ranking-b.ranking||a.h-b.h);
 const top=ranked.at(-1);
 const slots=new Map();
 for(let i=0;i<ranked.length;i++){
  const x=ranked[i],t=i/(ranked.length-1);
  const points=x===top?100:x.isTrap?15:x.obvious||t<.16?10:t<.53?30:t<.82?60:85;
  slots.set(x.i,{names:x.a.names,points,rarity:pointNames[points],...(x.a.note?{note:x.a.note}:{}),...(x.a.archive?{archive:true}:{}),
   ...(points===15?{rarityBasis:'Editorial likely-trap candidate, not measured frequency'}:{}),
   ...((points>=85&&q.src)||x.a.source?{source:x.a.source||q.src}:{})});
 }
 return {...q,balanceOrder:ranked.filter(x=>slots.get(x.i).points===85).map(x=>canonical(x.a)),a:q.a.map((_,i)=>slots.get(i))}
}
const days={},bank=[],themes=['The Campus Shortcut','From the Stands to the Sand','The Local’s List','Friday Lights','Pacific Day Off','The Sunday Sampler','One Last Lap','Before the Break','Campus Time Capsule','A Holiday Detour','Between Bells','The Winter Walk','Roster Roll Call','Corners of Campus','Around the County','Under the Marquee','Old School State','Last Stop of the Year','New Year, New Route','Follow the Floor Plan','Aztecs After Hours','The Home Team','Across the Mesa','Walk It Off','Beneath the Lights','Back in the Books','One More Shortcut','Local Knowledge','The Last Transfer','End of the Line'];
const claimed=new Set(),samePool=new Set();
const fingerprints=new WeakMap();
const fingerprint=q=>{
 if(!fingerprints.has(q))fingerprints.set(q,q.a.map(canonical).sort().join('§'));
 return fingerprints.get(q);
};
function save(day,list,i){
 if(list.length!==7||list.some(x=>!x))throw Error(day+' incomplete');
 const current=[];
 for(const q of list){
  if(claimed.has(q.id))throw Error('Repeat '+q.id+' ('+day+')');
  claimed.add(q.id);samePool.add(fingerprint(q));current.push(municipalAnswerInputs(diningAnswerInputs(organizationAnswerInputs(addAthleticArchive(academicAnswerInputs(expandLibraryNames(verifyCampusAliases(finalize(q)))))))))
 }
 bank.push(...current);
 days[day]={theme:themes[i],ids:current.map(q=>q.id)};
}
for(let i=0;i<originalWeek.length;i++)save(Mesa.shift(WELCOME_START,i),originalWeek[i].map(enriched),i);
const family=['campus','courses','students','sport','places','culture'];
const spotlight={
 '2026-12-22':['sport','current-aztecs-26'],
 '2026-12-24':['students','current-ifc-board-26'],
 '2026-12-26':['students','current-cpa-board-26'],
 '2027-01-04':['students','public-sorority-members-26']
};
const railDays=new Set(['2026-12-23','2026-12-28','2027-01-02','2027-01-08','2027-01-12']);
const lastGroupUse=new Map(),groupUse=new Map();
const atoms=new Map();
function familyOf(q){
 const id=q.id.slice(7);
 if(id.startsWith('roster-'))return 'roster:'+id.replace(/^roster-(union-)?/,'').split('-')[0];
 if(q.src===sourceLink('rooms'))return 'classroom';
 if(q.src===archiveLink||q.src===SAN_SPRINT_HISTORIC_CATALOG_SOURCE)return 'catalog';
 if(q.src===SAN_SPRINT_STREET_SOURCE)return 'city-roads';
 if(id.startsWith('current-'))return 'current-roster';
 if(id.startsWith('club-'))return 'rso';
 if(id.startsWith('street-'))return 'street';
 if(id.startsWith('park-'))return 'city-park';
 if(id.startsWith('greek-')||/frats|sororities|culturalgreek/.test(id))return 'greek';
 return q.src||q.tag
}
function answerSet(q){
 if(!atoms.has(q))atoms.set(q,new Set(q.a.map(canonical)));
 return atoms.get(q)
}
function share(a,b){
 const x=answerSet(a),y=answerSet(b);
 const [small,big]=x.size<y.size?[x,y]:[y,x];
 let n=0;
 for(const name of small){if(big.has(name))n++}
 return n/small.size
}
function mark(q,i){
 const family=familyOf(q);
 lastGroupUse.set(family,i);
 groupUse.set(family,(groupUse.get(family)||0)+1)
}
function pick(group,route,i,allowRelated=false){
 const donors=group?[group]:family;
 let best=null,bestRank=-Infinity;
 for(const f of donors)for(const q of pools[f]||[]){
  if(claimed.has(q.id)||route.includes(q)||samePool.has(fingerprint(q)))continue;
  const sub=familyOf(q),used=groupUse.get(sub)||0,last=lastGroupUse.get(sub)??-14;
  if(route.filter(x=>pools.sport.includes(x)||x.id==='sprint-current-aztecs-26').length>=2&&pools.sport.includes(q))continue;
  if(!allowRelated&&route.some(p=>familyOf(p)===sub||share(p,q)>=.60))continue;
  const possible=(pools[f]||[]).filter(x=>!claimed.has(x.id)).length;
  const rank=Math.min(8,i-last)*3.3-used*4+Math.min(4,Math.log2(q.a.length/8))*1.5+
    (hash(q.id+'@'+i)%1000)/75+(group?0:Math.min(20,possible)*.22)-
    (route.some(x=>pools[f].includes(x))?5:0)-(q.a.length<12?2:0);
  if(rank>bestRank){best=q;bestRank=rank}
 }
 return best
}
const broadDay={
 '2026-12-22':['city-roads-near'],
 '2026-12-23':['catalog-both'],
 '2026-12-25':['city-roads-street'],
 '2026-12-27':['city-roads-coast'],
 '2026-12-29':['catalog-2010-foundations'],
 '2026-12-31':['city-roads-avenue'],
 '2027-01-01':['catalog-undergrad'],
 '2027-01-03':['city-roads-east'],
 '2027-01-05':['catalog-2010'],
 '2027-01-07':['catalog-name-ad'],
 '2027-01-09':['city-roads-drive'],
 '2027-01-11':['catalog-upper'],
 '2027-01-13':['catalog-title-stayed']
};
const poolIndex=new Map(Object.values(pools).flat().map(q=>[q.id,q]));
for(let i=7;i<30;i++){
 const day=Mesa.shift(WELCOME_START,i),focus=spotlight[day],route=[];
 const frozen=typeof SAN_SPRINT_FIXED!=='undefined'&&SAN_SPRINT_FIXED[day];
 if(frozen){
  const fixed=frozen.map(id=>focus&&id==='sprint-'+focus[1]?enriched(focus[1]):poolIndex.get(id));
  save(day,fixed,i);continue
 }
 // Place date-specific specials first so flexible slots can avoid their topics.
 if(focus)route.push(enriched(focus[1]));
 for(const id of broadDay[day]||[])route.push(poolIndex.get('sprint-'+id));
 if(railDays.has(day)){const rail=pick('rail',route,i);if(rail)route.push(rail)}
 for(const group of family){
  if(group===focus?.[0]||route.some(x=>pools[group].includes(x)))continue;
  const q=pick(group,route,i);
  if(q)route.push(q)
 }
 while(route.length<7){
  const q=pick(null,route,i)||pick(null,route,i,true);
  if(!q)throw Error('Out of distinct sourced questions on '+day);
  route.push(q)
 }
 for(const q of route)mark(q,i);
 const rotate=(i*3)%route.length;
 save(day,route.slice(rotate).concat(route.slice(0,rotate)),i);
}
// Later batches are append-only. Use the same frozen scoring method, but
// never re-run winter answer expansions when a spring round is added.
let lastDay=END;
const usedPrompts=new Set(bank.map(q=>norm(q.q)));
for(const r of (typeof SAN_SPRING==='undefined'?[]:SAN_SPRING)){
 if(r.date!==Mesa.shift(lastDay,1)||r.prompts.length!==7)throw Error('Noncontiguous expansion route '+r.date);
 const questions=r.prompts.map(x=>{
  if(!x.id.startsWith('spring-')||claimed.has(x.id)||usedPrompts.has(norm(x.question)))throw Error('Duplicate expansion prompt '+x.id);
  claimed.add(x.id);usedPrompts.add(norm(x.question));
  const q={id:x.id,tag:x.tag,q:x.question,note:x.note,src:x.sources[0],extraSources:x.sources.slice(1),a:merge(x.answers),sprint:true};
  if(q.a.length<6||!q.src?.startsWith('https://'))throw Error('Incomplete expansion prompt '+x.id);
  return finalize(q)
 });
 days[r.date]={theme:r.theme,ids:questions.map(q=>q.id)};
 bank.push(...questions);lastDay=r.date;
}
const topical={};
for(const x of [...(typeof SAN_SUBJECT_ROTATION==='undefined'?[]:SAN_SUBJECT_ROTATION),...(typeof SAN_CATEGORICAL_TOPICS==='undefined'?[]:SAN_CATEGORICAL_TOPICS),...(typeof SAN_HOUSING_STOP_TOPICS==='undefined'?[]:SAN_HOUSING_STOP_TOPICS),...(typeof SAN_GREEK_TOPIC_ROTATION==='undefined'?[]:SAN_GREEK_TOPIC_ROTATION),...(typeof SAN_DEC15_SCOPE==='undefined'?[]:SAN_DEC15_SCOPE),...(typeof SAN_PUBLIC_ROAD_TOPICS==='undefined'?[]:SAN_PUBLIC_ROAD_TOPICS),...(typeof SAN_PERMIT_FOOD_TOPICS==='undefined'?[]:SAN_PERMIT_FOOD_TOPICS)]){
 const day=days[x.date],slots=topical[x.date]??day?.ids;
 if(!slots?.includes(x.old)||claimed.has(x.id)||usedPrompts.has(norm(x.question)))throw Error('Invalid topical swap '+x.date);
 const q={id:x.id,tag:x.tag,q:x.question,note:x.note,src:x.sources[0],extraSources:x.sources.slice(1),a:merge(x.answers),sprint:true};
 if(q.a.length<6)throw Error('Incomplete topical prompt '+x.id);
 topical[x.date]=slots.map(id=>id===x.old?x.id:id);
 claimed.add(x.id);usedPrompts.add(norm(x.question));bank.push(finalize(q));
}
normalized.clear();
return {start:WELCOME_START,end:lastDay,days,bank,tiers,tier,topical};
})();
