/* Keep the original answer banks immutable for past tickets and their comparisons. */
const BANK_V3=BANK.map(q=>({...q,a:q.a.map(a=>({...a,names:a.names.slice()}))}));
(()=>{
const norm=Mesa.norm;
const find=id=>BANK_V3.find(q=>q.id===id);
const groups=new Map();
function aliases(q,entries,initial=69){
 const used=groups.get(q)||new Map(q.a.flatMap(a=>a.names.map(n=>[norm(n),a])));
 groups.set(q,used);
 entries.forEach((entry,i)=>{
  const values=Array.isArray(entry)?entry:entry.split('|');
  const keys=values.map(norm);
  const owners=[...new Set(keys.map(k=>used.get(k)).filter(Boolean))];
  const match=used.get(keys[0])||(owners.length===1?owners[0]:null);
  let row=match;
  if(!row){
   if(!keys[0]||used.has(keys[0]))return;
   row={names:[],points:Math.min(98,initial+(i%7)*4)};
   q.a.push(row)
  }
  for(let j=0;j<values.length;j++){
   if(keys[j]&&!used.has(keys[j])){
    used.set(keys[j],row);
    row.names.push(values[j])
   }
  }
 })
}
function expand(ids,entries,source,initial){for(const id of ids.split(' ')){const q=find(id);aliases(q,entries,initial);if(source)q.extraSources=[...new Set([...(q.extraSources||[]),source])]}}
const directory='https://its.sdsu.edu/room-directory?nav=2';
const landmarks='https://president.sdsu.edu/priorities/aztec-identity/landmarks';
const housing='https://housing.sdsu.edu/communities';
const union='https://as.sdsu.edu/union/pdfs/UnionFloorPlans.pdf';
const library='https://library.sdsu.edu/spaces';
const dhc='https://library.sdsu.edu/digital-humanities-center/spaces';
const dining='https://www.eatatsdsu.com/Menu/Our-Menus';
const diningMap='https://eatatsdsu.com/pdfs/Dining_Locations_Map_Web.pdf';
const clubs='https://arc.sdsu.edu/sportclubs/teams';
const city='https://www.sandiego.gov/planning/community-plans/college-area';
const cityMap='https://www.sandiego.gov/sites/default/files/2025-12/college-cpu-addendum_revised_final.pdf#page=172';
const fieldNames=['ENS 700 Field|ENS 700','Smith Field','Aztec Lacrosse Field','ARC Express','Aztec Recreation Center Climbing Wall|ARC Climbing Wall'];
expand('sports rec',fieldNames,'https://arc.sdsu.edu/',77);
expand('campus class',['Hardy Tower|HT','Speech Language and Hearing Sciences|SLHS','Ellen Ochoa Pavilion|OP','North Education|NE','Life Sciences North|LSN','Life Sciences South|LSS','Physics|Physics Building','Physical Sciences|PS','Engineering Laboratory|Engineering Lab','Lamden Hall|LH','Nasatir Hall|NH','Art North|ARTN','Art South|ARTS','Adams Humanities|AH','Education and Business Administration|EBA','Storm Hall West|SHW','Dramatic Arts|DA','Chemical Sciences Laboratory|CSL','Physics Astronomy|Physics and Astronomy'],directory,58);
expand('campus',['Student Services East|SSE','Student Services West|SSW','Fowler Athletic Center|FAC','Parma Payne Goodall Alumni Center|Alumni Center','Calpulli Center|Calpulli','Gateway Center|Research Foundation Gateway Center'],directory,79);
expand('campus2',['Centennial Walkway','Western Walkway','Plaza del Sol','Sunset Plaza','Native and Indigenous Healing Garden|Healing Garden','Donal Hord’s Aztec|Donol Hord’s Aztec|Aztec Statue','Stargazer','People of the Sun','Return of the Kumeyaay Creator','Koester Memorial Sundial|Sundial','SDSU War Memorial|War Memorial|Aztec War Memorial','Freedom Tree','Market Mural|Aztec Market Mural','Scripps Cottage Pond|Turtle Pond'],landmarks,59);
expand('campus2',['Cuicacalli Pool|Cuicacalli Residence Halls Pool|Cuicacalli Suites Pool|Cuicacalli Swimming Pool'],'https://bfa.sdsu.edu/campus/facilities/planning/docs/nsrhfeirsec413pubservutil.pdf#page=10',72);
expand('halls apart',['M@College|M at College','University Towers|UT','Zacatepec|Zacatapec','Piedra del Sol|PDS','Villa Alvarado|VA','South Campus Plaza|SCP','Tepeyac|Tepeyac Hall','Tacuba|Tacuba Hall','Cuicacalli|Cuic|Cuicacalli Suites','Tarastec|Tarastec Suite'],housing,81);
expand('living',['Zacatepec|Zacatapec','Cuicacalli|Cuic|Cuicacalli Suites','M@College|M at College'],housing,80);
expand('unionrooms',['Templo Mayor','Park Boulevard|Park Blvd','Montezuma Lounge','Council Chambers Lounge','Theatre Green Room|Theater Green Room','Pride Suite','Theatre|Union Theatre|Union Theater','Media Studio|Backdoor Media Studio','Editing Bay 1|Editing Bay One','Editing Bay 2|Editing Bay Two','Metztli|Metzli|Metztili Suite|Metztli Suite'],union,75);
expand('unionmeet',['Templo Mayor','Park Boulevard|Park Blvd','Metztli|Metzli|Metztili Suite|Metztli Suite'],union,79);
expand('libraryspaces',['Podcasting Studios|Podcast Studio','Electronic Literature Studio|E-lit Studio|LA 62','Learning Glass','Mind Body and Spirit Room|Meditation Room','Library Computing Hub|Student Computing Hub|Computing Hub','Single Use Rooms|Single-Use Rooms','Technology Rooms','Math and Stats Learning Center|Math and Science Learning Center|MSLC','Writing Center','Latinx Resource Center'],library,66);
expand('librarywork',['Podcasting Studios|Podcast Studio','Electronic Literature Studio|E-lit Studio|LA 62','Learning Glass','Technology Rooms'],dhc,77);
expand('campusfood',['Eat Crispy Burger|Crispy Burger','Damor Chai','Aztec Nutrition Center|ANC','Mesa Fresh','Premium Burger','L&L Hawaiian Barbecue|L&L Hawaiian BBQ|L and L','Premium Boba Spot','Sushi One N Half|Sushi One and Half','Epic Wings N Things|Epic Wings','The Grill at Aztec Shops Terrace|The Grill','Aztec Market|M Market'],dining,55);
expand('campuscoffee',['Damor Chai','Premium Boba Spot'],diningMap,75);
expand('unionfood',['Primo’s Mexican Food and Cantina|Primos|Primos Cantina|Los Primos','Habit Burger Grill|Habit|The Habit Burger','Oggi’s Pizza Express|Oggis|Oggis Pizza'],dining,70);
expand('bellfood',['Damor Chai','The Halal Shack|Halal','Jamal’s Chicken|Jamals Chicken','Panda Express|Panda'],dining,80);
const clubNames=['Baseball|Club Baseball','Cycling|Bike Club','Ice Hockey|Hockey','Men’s Basketball|Club Basketball','Soccer|Men’s Soccer|Women’s Soccer','Ultimate Frisbee|Ultimate|Men’s Ultimate Frisbee|Women’s Ultimate Frisbee','Volleyball|Indoor Volleyball|Men’s Volleyball|Women’s Volleyball','Ski and Snowboard|Skiing|Snowboarding','Tennis|Club Tennis','Triathlon|Tri','Lacrosse|Men’s Lacrosse|Women’s Lacrosse','Rugby|Men’s Rugby|Women’s Rugby','Water Polo|Men’s Water Polo|Women’s Water Polo'];
expand('clubsport campussports',clubNames,clubs,51);
expand('clubwater',['Triathlon|Tri'],clubs,80);
const majorSource='https://admissions.sdsu.edu/transfers/gpa-requirements';
const normalMajorBase={
 'Humanties, Global Humanties Program':'Humanities',
 'Kinesiology: Exercise Science - ADT Only':'Kinesiology',
};
const majorQuestions=['allmajors','psfamajors','artsmajor','engineeringdegree','languages'];
const majors=find('allmajors');
const newMajorNames=[
 ['Chemical Physics'],['Classics','Classical Humanities','Classical Language','Classical Language with Honors'],
 ['Physical Science','Physical Science (Single Subject Teaching)'],
 ['Russian and Central European Studies','Russian & Central European Studies']
];
aliases(majors,newMajorNames,77);
expand('artsmajor',['Classics|Classical Humanities|Classical Language|Classical Language with Honors','Russian and Central European Studies|Russian & Central European Studies'],majorSource,77);
expand('languages',['Russian and Central European Studies|Russian & Central European Studies'],majorSource,77);
for(const id of majorQuestions){
 const q=find(id),used=groups.get(q)||new Map(q.a.flatMap(x=>x.names.map(n=>[norm(n),x])));
 groups.set(q,used);
 for(const title of MAJOR_ADMISSIONS_LABELS){
  const key=norm(title),base=normalMajorBase[title]||title.split(' (')[0];
  const row=used.get(norm(base));if(!row)continue;
  if(!used.has(key)){row.names.push(title);used.set(key,row)}
  const emphasis=title.match(/\(([^()]+)\)$/)?.[1];
  if(emphasis&&emphasis.length>=7&&!/ADT|applicants|only open|general|with honors/i.test(emphasis)&&!used.has(norm(emphasis))){
   row.names.push(emphasis);used.set(norm(emphasis),row);
   const short=emphasis.split(': ').at(-1);if(short!==emphasis&&!used.has(norm(short))){row.names.push(short);used.set(norm(short),row)}
  }
 }
}
expand('allmajors artsmajor',['Humanities|Global Humanities|Global Humanities Program'],majorSource,75);
const imu='https://arc.sdsu.edu/intramurals/handbook';
const imd='https://arc.sdsu.edu/intramurals/descriptions';
expand('intramural',['3v3 Basketball|Basketball|3-on-3 Basketball','4v4 Flag Football|Flag Football|4-on-4 Flag Football'],imu,32);
expand('intramural',['Ultimate Frisbee|Ultimate','Beach Volleyball|Sand Volleyball'],imd,75);
expand('courtplay',['3v3 Basketball|Basketball|3-on-3 Basketball'],imu,32);
const greekLaunch='https://sacd.sdsu.edu/student-life-leadership/fraternity-and-sorority-life/prospective-members';
for(const id of ['frats','ifcfrats']){
 const q=find(id);
 q.q=id==='frats'?'Name a social fraternity SDSU has listed or announced.':'Name an IFC fraternity SDSU has listed or announced.';
 q.note='SDSU Greek Life’s chapter list and fall 2026 launch announcements count.';
}
expand('frats ifcfrats',['Pi Kappa Phi|Pi Kapp|PiKapp|ΠΚΦ','Tau Kappa Epsilon|TKE|ΤΚΕ|Teke','Delta Sigma Phi|Delta Sig|D Sig|ΔΣΦ'],greekLaunch,82);
const greekDir='https://sacd.sdsu.edu/student-life-leadership/fraternity-and-sorority-life/resources-for-chapter-members/chapter-directory';
expand('sororities',['Alpha Kappa Alpha|AKA|Mu Iota','Gamma Phi Beta|Gamma Phi|G Phi','Pi Beta Phi|Pi Phi|PiPhi','Upsilon Kappa Delta|UKD','Sigma Gamma Rho|SGRho|SGR'],greekDir,75);
expand('cpasororities',['Gamma Phi Beta|Gamma Phi|G Phi','Pi Beta Phi|Pi Phi|PiPhi','Alpha Gamma Delta|Alpha Gam|AGD','Alpha Chi Omega|Alpha Chi|AXO'],greekDir,75);
expand('libraryspaces',['International Student Center|ISC','Quiet Study|Love Library Fifth Floor|Love Library Floor 5','Independent Study','Collaborative Study','Library Circulation Desk|Circulation Desk','Learning Glass|Learning Glass Studio','Podcasting Studios|One and Done Podcasting Studio|DIY Podcasting Studio|Multitrack Collaborative Podcasting Studios'],library,67);
function slugAliases(names){
 const lastCount=new Map();
 const canonical=new Set(names.map(norm));
 for(const name of names){const last=norm(name.split(/\s+/).at(-1));lastCount.set(last,(lastCount.get(last)||0)+1)}
 return names.map(name=>{
  const last=name.split(/\s+/).at(-1),k=norm(last);
  return k.length>=4&&!canonical.has(k)&&lastCount.get(k)===1?[name,last]:[name]
 })
}
const titleRows=Object.entries(DEPT_COURSES).flatMap(([source,raw])=>raw.split(';').map(line=>{
 const [code,title]=line.trim().split('|');return {code,title,source}
})).filter(x=>/^[A-Z](?:[A-Z ]{0,6}[A-Z])? [0-9]{2,3}[A-Z]{0,2}$/.test(x.code)&&x.title);
const catalogArchive='https://caa.sdsu.edu/_resources/files/curriculum/general-catalog-archive/2020s/2020-2021-general-catalog.pdf';
const courses=find('courses');
courses.q='Name a current or past SDSU class.';
courses.note='Undergraduate course codes or titles count, including courses in the archived catalog.';
const genericCourse=/^(?:special (?:study|topics)|(?:advanced |selected |experimental )?topics(?: in .+)?|(?:independent|directed) study|internship|seminar|research|honors seminar)$/i;
const titleTargets=[['courses',()=>true],['psyandsoc',x=>/^(PSY|SOC) /.test(x.code)],['mathclass',x=>/^MATH [12]\d\d/.test(x.code)],['math-100',x=>/^MATH 1\d\d/.test(x.code)],['math-nocalc',x=>/^MATH [12]\d\d/.test(x.code)&&!/calc/i.test(x.title)],['uppermath',x=>/^MATH [3-5]\d\d/.test(x.code)]];
find('psyandsoc').q='Name an SDSU psychology or sociology class.';
find('psyandsoc').note='Course numbers and department-listed titles count.';
for(const [id,allow] of titleTargets){
 const q=find(id),matching=titleRows.filter(allow),used=new Map(q.a.flatMap(a=>a.names.map(n=>[norm(n),a])));
 q.extraSources=[...new Set([...(q.extraSources||[]),...matching.map(x=>x.source)])];
 for(const x of matching){
  let a=used.get(norm(x.code));
  if(!a){
   const number=Number(x.code.match(/\d+/)[0]);
   a={names:[x.code],points:number<200?49:number<300?58:number<400?72:84};
   q.a.push(a);used.set(norm(x.code),a)
  }
  a.note=x.title;
  const short=x.title.split(':')[0];
  if(short!==x.title&&short.length>=16&&!used.has(norm(short))){a.names.push(short);used.set(norm(short),a)}
  if(!used.has(norm(x.title))){a.names.push(x.title);used.set(norm(x.title),a)}
 }
}
courses.extraSources=[...(courses.extraSources||[]),catalogArchive];
const historicalCodes=new Map(courses.a.flatMap(a=>a.names.map(n=>[norm(n),a])));
for(const [code,title] of ARCHIVE_COURSES){
 const key=norm(code),titleKey=norm(title),existing=historicalCodes.get(key);
 if(!existing){
  const number=Number(code.match(/\d+/)[0]);
  const labels=[code];
  if(!historicalCodes.has(titleKey)&&!genericCourse.test(title))labels.push(title);
  const item={names:labels,note:title,archive:true,points:number<200?58:number<300?66:number<400?75:87};
  courses.a.push(item);for(const n of labels)historicalCodes.set(norm(n),item)
 }else if(!existing.note){
  if(!genericCourse.test(title)&&!historicalCodes.has(titleKey)){existing.names.push(title);historicalCodes.set(titleKey,existing)}
  existing.note=title;
 }
}
const stadiumNews='https://goaztecs.com/football-archives';
const nflNews='https://goaztecs.com/news/2023/08/31/sdsu-has-12-former-players-make-2023-nfl-rosters';
const career='https://goaztecs.com/sports/hall-of-fame/roster';
const historicFootball=[
 'Marshall Faulk','Donnel Pumphrey','Rashaad Penny','Brian Sipe','Fred Dryer','Kabeer Gbaja-Biamila',
 'Kirk Morrison','La’Roi Glover','Willie Buchanon','Isaac Curtis','Az-Zahir Hakim','Kyle Turley',
 'Dennis Shaw','Ryan Lindley','J.R. Tolver','Larry Ned','Darren Hall','Damontae Kazee','Daniel Brunskill',
 'Matt Araiza','Cameron Thomas','David Wells','Nick Bawden','Tyler Hall','Donny Hageman','Daniel Bellinger',
 'Jordan Byrd','Greg Bell','Ron Smith','Haven Moses','Tom Nettles','Nate Wright','Todd Santos'
];
const nicknames=new Map([
 ['Chazeray Schilens','Chaz Schilens'],['Kenneth Galea’i','Kenny Galea’i'],['Dontrell Onuahu','Dontrell Onuoha'],
 ['Rashad Penny','Rashaad Penny'],['Donald Pumphrey','Donnel Pumphrey']
]);
const footballPlayers=[...new Map([...historicFootball,...Object.values(FOOTBALL_ROSTERS).flat(),...FOOTBALL_DRAFT].map(n=>{
 const name=nicknames.get(n)||n;return [norm(name),name]
})).values()];
const footballAliases=slugAliases(footballPlayers);
for(const [long,short] of nicknames){
 const player=footballAliases.find(names=>norm(names[0])===norm(short));
 if(player)player.push(long)
}
const common=new Map([
 ['Marshall Faulk',18],['Donnel Pumphrey',29],['Rashaad Penny',30],['Brian Sipe',50],['Fred Dryer',48],['Trey White',35],
 ['Matt Araiza',34],['Kirk Morrison',59],['Ryan Lindley',60],['Daniel Bellinger',64],['Kyle Turley',66],['Kabeer Gbaja-Biamila',66]
]);
const recent=new Set(FOOTBALL_ROSTERS['2026'].map(norm)),drafted=new Set(FOOTBALL_DRAFT.map(norm)),historic=new Set(historicFootball.map(norm));
const footballPoints=n=>n==='Dennis Shaw'?100:common.get(n)??(historic.has(norm(n))||drafted.has(norm(n))?70:recent.has(norm(n))?73:88);
const footballSource='https://goaztecs.com/sports/football/roster';
const football=p('aztec-football','Aztec football','Name an SDSU football player, past or present.','Players on published SDSU rosters from 2005 and 2007–2026, plus historical Aztec standouts and NFL draft picks, count. A unique last name works.',stadiumNews,
 footballAliases.map(names=>names.join('|')+':'+footballPoints(names[0])).join(';'));
football.extraSources=[footballSource,nflNews,career,"https://goaztecs.com/news/2018/07/19/aztecs-drafted-in-the-nfl"];
const deep=football.a.find(a=>a.names[0]==='Dennis Shaw');
if(deep)deep.note='SDSU quarterback and the 1970 NFL Offensive Rookie of the Year.';
BANK_V3.push(football);
const athlete=find('aztec-athlete');
const athleteByName=new Map(athlete.a.map(x=>[norm(x.names[0]),x]));
function addAthlete(name,points,note=''){
 const key=norm(name);let item=athleteByName.get(key);
 if(!item){item={names:[name],points:Math.min(99,points)};athleteByName.set(key,item);athlete.a.push(item)}
 if(note&&!item.note)item.note=note;
 return item
}
for(const names of footballAliases){
 const item=addAthlete(names[0],Math.min(88,footballPoints(names[0])));
 for(const alias of names.slice(1))if(/\s/.test(alias)&&!item.names.some(n=>norm(n)===norm(alias)))item.names.push(alias);
}
for(const {url,names,title} of Object.values(VARSITY_ROSTERS))for(const name of names)addAthlete(name,74,title.replace(/ Roster(?: Roster)?$/,''));
const athleteLasts=new Map();
for(const {names} of athlete.a){
 const last=norm(names[0].split(/\s+/).at(-1));athleteLasts.set(last,(athleteLasts.get(last)||0)+1)
}
const athleteUsed=new Set(athlete.a.map(a=>norm(a.names[0])));
for(const item of athlete.a){
 const [name,...otherNames]=item.names,last=name.split(/\s+/).at(-1);
 item.names=[name,...[...otherNames,last].filter(n=>{
  const k=norm(n);
  if(k.length<3||athleteUsed.has(k)||k===norm(last)&&athleteLasts.get(k)>1)return false;
  athleteUsed.add(k);return true;
 })];
}
athlete.extraSources=[stadiumNews,footballSource,...Object.values(VARSITY_ROSTERS).map(x=>x.url)];
athlete.note='Try an Aztec Hall of Famer or a name from our official varsity rosters or the 2026 men’s club lacrosse roster.';
const bluePlus=[
 'Executive Drive|Executive Dr','VA Medical Center|VA Hospital|VA Medical','Washington Street|Washington St','Middletown',
 'County Center Little Italy|County Center|Little Italy','Civic Center','Fifth Avenue|5th Avenue|5th Ave',
 'City College','Park and Market|Park & Market','12th and Imperial Transit Center|12th & Imperial|12th and Imperial',
 'Barrio Logan','Harborside','Pacific Fleet','Bayfront E Street|Bayfront|E Street|E St','Palm Avenue|Palm Ave'
];
expand('blue',bluePlus,S.trolley,62);
expand('blue-north',bluePlus.slice(0,2),S.trolley,66);
expand('blue-south',bluePlus.slice(-2),S.trolley,68);
expand('orange',bluePlus.slice(5,10),S.trolley,61);
const trolleyAny=p('any-trolley','Trolley map','Name a San Diego Trolley station.','Blue, Green, Orange and Copper Line stops all count.',S.trolley,
 'SDSU Transit Center|SDSU|SDSU Station:15;Arnele Avenue|Arnele Ave|Arnele:95;Gillespie Field|Gillespie:87;Santee Town Center|Santee:77;Pacific Fleet:100');
for(const id of ['trolley','blue','orange']){
 const q=find(id);
 for(const a of q.a)aliases(trolleyAny,[a.names],Math.min(91,a.points));
}
BANK_V3.push(trolleyAny);
const cityAreas='https://www.sandiego.gov/planning/community-plans';
const communities=[
 'College Area|College Area San Diego','La Jolla','Pacific Beach|PB','Ocean Beach|OB','Downtown|Downtown San Diego',
 'North Park','Mission Beach','Mission Valley','Linda Vista','Old Town San Diego|Old Town','Barrio Logan','Normal Heights','Clairemont Mesa|Clairemont',
 'Carmel Valley','Kearny Mesa','Scripps Miramar Ranch|Scripps Ranch','Mira Mesa','San Ysidro','City Heights','Kensington-Talmadge|Kensington|Talmadge',
 'Greater Golden Hill|Golden Hill','Midway-Pacific Highway|Midway','Uptown|Hillcrest','Navajo','University|University City|UTC Area','Peninsula|Point Loma',
 'Del Mar Mesa','Sabre Springs','Black Mountain Ranch','Carmel Mountain Ranch','Chollas Valley|Encanto Neighborhoods|Encanto',
 'East Elliott|East Elliot','Eastern Area','Fairbanks Ranch Country Club','Miramar Ranch North','North City Future Urbanizing Area|NCFUA',
 'Otay Mesa','Otay Mesa-Nestor|Nestor','Pacific Highlands Ranch','Rancho Bernardo|RB','Rancho Encantada',
 'Rancho Peñasquitos|Rancho Penasquitos|PQ','San Pasqual Valley|San Pasqual','Serra Mesa','Skyline-Paradise Hills|Skyline|Paradise Hills',
 'Southeastern San Diego','Tierrasanta','Tijuana River Valley','Torrey Highlands','Torrey Hills','Torrey Pines','Via de la Valle'
];
BANK_V3.push(p('city-communities','San Diego communities','Name a San Diego community planning area.','Use a name on the City of San Diego’s community plan list. Familiar neighborhood names within a plan also count.',cityAreas,
 communities.map((x,i)=>x+':'+(x.startsWith('Via de la Valle')?100:i<6?18:i<13?40:i<23?62:i<39?77:90)).join(';')));
const roads=[
 ['College Avenue','College Ave','College'],['Montezuma Road','Montezuma Rd','Montezuma'],
 ['55th Street','55th St','55th','Fifty Fifth Street'],['El Cajon Boulevard','El Cajon Blvd','The Boulevard'],
 ['Hardy Avenue','Hardy Ave','Hardy'],['Lindo Paseo','Lindo Paseo Avenue','Lindo Paseo Ave'],
 ['Campanile Drive','Campanile Dr','Campanile'],['Canyon Crest Drive','Canyon Crest Dr','Canyon Crest'],
 ['Alvarado Road','Alvarado Rd'],['Zura Way','Zura'],['Aztec Circle Drive','Aztec Circle Dr','Aztec Circle'],
 ['Remington Road','Remington Rd','Remington'],['Rockford Drive','Rockford Dr','Rockford'],
 ['Reservoir Drive','Reservoir Dr','Reservoir'],['Catoctin Drive','Catoctin Dr','Catoctin'],
 ['Mary Lane Drive','Mary Lane Dr','Mary Lane'],['Cresita Drive','Cresita Dr','Cresita'],['Baya Drive','Baya Dr'],
 ['East Falls View Drive','East Falls View','E Falls View Dr'],['Ewing Street','Ewing St'],['Cleo Street','Cleo St'],['Dorothy Drive','Dorothy Dr'],['La Dorna Street','La Dorna St'],['Winona Avenue','Winona Ave'],['Collier Avenue','Collier Ave'],['Soria Drive','Soria Dr'],['Pay Drive','Pay Dr'],['Arosa Street','Arosa St'],['Art Street','Art St'],['Amherst Street','Amherst St'],['Solita Avenue','Solita Ave'],['Monroe Avenue','Monroe Ave'],['Trojan Avenue','Trojan Ave'],['University Avenue','University Ave'],['Massachusetts Street','Massachusetts St'],['Mount Avenue','Mount Ave'],['Mohawk Street','Mohawk St'],['Alvarado Canyon Road','Alvarado Canyon Rd'],
 ['Yerba Anita Drive','Yerba Anita Dr','Yerba Anita'],['Yerba Santa Drive','Yerba Santa Dr','Yerba Santa'],
 ['Hewlett Drive','Hewlett Dr','Hewlitt Drive','Hewitt Drive'],['Adams Avenue','Adams Ave'],['Stewart Street','Stewart St'],
 ...[54,56,57,58,59,60,63,67,68,70,73].map(n=>[n+(n===61?'st':n===62?'nd':[63,73].includes(n)?'rd':'th')+' Street'])
];
for(const names of roads){const m=names[0].match(/^(\d+(?:th|nd|rd|st)) Street$/);if(m&&names.length===1)names.push(m[1]+' St',m[1])}
const roadLookup=new Map(roads.map((row,i)=>[norm(row[0]),i]));
const extraStreetPoints=new Map();
for(const [name,abbr,segments] of CITY_STREETS){
 const key=norm(name);
 const variants=[...new Set([name,abbr,abbr.replace(/ AV$/i,' Ave').replace(/ BL$/i,' Blvd')])];
 if(!roadLookup.has(key)){
  roadLookup.set(key,roads.length);roads.push(variants);
  extraStreetPoints.set(key,segments>=6?72:segments>=3?81:91)
 }else{
  const row=roads[roadLookup.get(key)];
  for(const alias of variants)if(!row.some(n=>norm(n)===norm(alias)))row.push(alias)
 }
}
const roadQ=p('college-streets','College Area streets','Name a street around SDSU or in San Diego’s College Area.','Use the street name from a campus map or the College Area plan. Abbreviations count.',city,
 roads.map((n,i)=>n.join('|')+':'+(n[0]==='Baya Drive'?100:i===0||i===1?15:i<7?32:i<15?59:extraStreetPoints.get(norm(n[0]))??(68+(i%26)))).join(';'));
roadQ.extraSources=['https://data.sandiego.gov/datasets/gis-streets-repair-segs/',cityMap,'https://interwork.sdsu.edu/forms/m2c3/files/SDSU_Campus_Map.pdf'];
BANK_V3.push(roadQ);
BANK_V3.push(
 p('farmers-market','Thursday market','Name a vendor from SDSU Dining’s Thursday Farmers Market.','Think food trucks or market stands in the official vendor lineup.','https://www.eatatsdsu.com/Semester-Hours',
 'Belinda’s Familia|Belindas Familia:32;Green Bar:50;Bubba’s Hawaiian|Bubbas:41;Doggus:70;The Brazilian Guys|Brazilian Guys:51;Flavors of East Africa|Flavors of East Africa Catering:75;Tamale Cafe|Tamale Café:48;Turkish Grill:55;Dougie’s Best Cheesesteaks|Dougies:82;Maui Wowi:68;Caked Bakery|Caked:100'),
 p('campus-art','Campus art walk','Name a public artwork or monument on SDSU’s campus.','Sculptures, memorials and campus murals count.',landmarks,
 'Donal Hord’s Aztec|Aztec Statue|Donol Hords Aztec:20;SDSU War Memorial|War Memorial|Aztec War Memorial:32;Market Mural|Aztec Market Mural:78;Stargazer:65;People of the Sun:69;Return of the Kumeyaay Creator:100;Koester Memorial Sundial|Sundial:87;Freedom Tree:85')
);
})();
PRACTICE_PACKS.push(
 ['college-streets','aztec-football','courses','campusfood','halls','clubsport','campus-art'],
 ['college-streets','aztec-athlete','allmajors','farmers-market','campus2','unionrooms','campuscoffee'],
 ['city-communities','any-trolley','campus-art','frats','psyandsoc','campusfood','sports']
);
