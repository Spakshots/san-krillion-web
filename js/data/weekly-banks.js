/* Question banks curated for the Dec. 15–21, 2026 daily routes. Existing banks stay unchanged. */
const SAN_WEEK_NEW=[];
function weekBank(id,tag,question,note,sources,rows){
 const [src,...extraSources]=sources;
 const q=p(id,tag,question,note,src,rows);
 q.extraSources=extraSources;
 SAN_WEEK_NEW.push(q);
 return q;
}
weekBank('week-traditions','Campus traditions','Name a recurring SDSU event or campus tradition.','Think welcome events, game-day traditions, or annual campus milestones.',
 ['https://orientation.sdsu.edu/ambassadors','https://homecoming.sdsu.edu/history','https://as.sdsu.edu/aztecnights/about','https://orientation.sdsu.edu/welcome-week'],
 'Homecoming:12;Aztec Nights:19;Welcome Week|Weeks of Welcome:26;Commencement|Graduation:29;Explore SDSU|Explore:35;Family Weekend|Parents Weekend:39;New Student and Family Convocation|Convocation|New Student Convocation:47;Campus Carnival|Homecoming Carnival:54;Templo del Sol:67;One SDSU Community|One SDSU:73;Homecoming T-Shirt Swap|Shirt Swap:86;Homecoming Pep Rally|Pep Rally:65;Homecoming Brunch:83;Homecoming Fun Run:88;Homecoming Chalking:100;Homecoming Pennant Making:93');
weekBank('week-fitness','After-class fitness','Name a group fitness format offered by Aztec Recreation.','An exercise style works. Think classes with an instructor, not exercise machines.',
 ['https://arc.sdsu.edu/groupfitness/classes','https://arc.sdsu.edu/groupfitness/programrequest'],
 'Yoga:13;Cycling|Spin|Indoor Cycling:25;Pilates Sculpt|Pilates:30;Barre Sculpt|Barre:55;Cardio Dance|Dance Cardio:60;Aztec Abs|Abs Class:57;Boxing Fitness|Boxing:38;Cycle Core:61;Deep Stretch Yoga|Stretch Yoga:67;Hatha Vinyasa Yoga:75;Heated Barless Barre|Hot Barre:84;Barless Barre:70;Heated Pilates Sculpt|Hot Pilates:74;Heated Power Yoga:83;Heated Restorative Yoga:87;Power Yoga:75;Restorative Yoga:75;Sunrise Yoga:80;Total Body:84;Intro to Strength Training|Strength Training:60;Yin Yoga:86;Yoga Sculpt:70;Heated Yoga Sculpt:86;Heated Vinyasa Yoga|Hot Vinyasa|Hot Yoga:82;Candlelit Hatha Yoga|Candlelit Yoga:100');
weekBank('week-music','Sounds of SDSU','Name a performance group from SDSU’s School of Music and Dance.','Marching, singing, dancing, jazz, and concert ensembles all count.',
 ['https://music.sdsu.edu/performing-groups','https://music.sdsu.edu/performing-groups/choral-ensembles','https://music.sdsu.edu/performing-groups/athletic-bands'],
 'Marching Aztecs|Marching Band|Aztec Marching Band|SDSU Marching Band:16;SDSU Dance Team|Aztec Dance Team|Dance Team:30;Pep Band|SDSU Pep Band:38;Varsity Band|Basketball Band:51;Symphony Orchestra|SDSU Symphony Orchestra:46;Wind Symphony:66;Symphonic Band:66;University Choir|Choir:53;Chamber Choir|Chamber Singers:70;Aztec Color Guard|Color Guard:62;Aztec Winter Guard|Winter Guard:81;University Dance Company|UDC:84;Chamber Orchestra:71;Treble Choir:86;Tenor Bass Choir:90;Aztec Diamonds|Diamonds:91;Aztec Twirlers|Twirlers:85;Bill Yeager Jazz Orchestra|BYJO:100;Jazz Combos|Jazz Combo:76;Opera Theater|Opera Theatre:87;Mariachi:71');
weekBank('week-study-help','Find help studying','Name a service SDSU students can use for tutoring, writing help, or academic advising.','Think peer tutoring, writing feedback, study support, or advising appointments.',
 ['https://library.sdsu.edu/services-and-support/who-we-support/undergrads','https://mslc.sdsu.edu/more-tutoring/','https://housing.sdsu.edu/services-amenities/star-center','https://mesa.sdsu.edu/tutoring'],
 'Writing Center|Writing Lab:10;Math & Stats Learning Center|Math & Science Learning Center|MSLC|Math Center:30;Supplemental Instruction|SI:30;Residential Tutoring Center|RTC:55;STAR Centers|STAR Center:64;PSFA Academic Resource Center|PARC:85;College of Engineering Tutoring Program|Engineering Tutoring|MESA Tutoring:67;Mathematics and Statistics Tutor Lab|Math Tutor Lab:100;Testing Services|Testing Office:83;SDSU Navigate|Navigate:47');
weekBank('week-portal','Find the right tile','Name a tile on the my.SDSU student homepage.','Think where you enroll, check your credits, or see your balance.',
 ['https://my.sdsu.edu/students/getting-started'],
 'Manage Classes|Classes|Class Registration|Enrollment:13;Financial Aid|Aid:21;Degree Evaluation|Degree Audit:35;Financial Account|Student Account|Account Balance:47;Academic Records|Records:60;Profile:62;Tasks|To Do|To-Do:72;SDSU Navigate|Navigate:81;my.SDSU Get Help|Get Help:100');
weekBank('week-languages','Beyond one language','Name a language taught through SDSU’s College of Arts and Letters.','Languages without a full major count, as do Indigenous and classical languages.',
 ['https://cal.sdsu.edu/academics/languages'],
 'Spanish:13;French:25;Japanese:27;Chinese|Mandarin|Mandarin Chinese:34;German:40;Korean:42;Italian:48;Arabic:55;Portuguese:64;Russian:66;Filipino|Tagalog:69;Latin:65;Greek|Ancient Greek:74;Hebrew:79;Persian|Farsi:85;Kumeyaay|Kumiai:88;Nahuatl|Náhuatl:91;Mixtec:92;Zapotec:100');
weekBank('week-certificates','Short program, big idea','Name an undergraduate certificate from SDSU’s College of Arts and Letters.','Think writing, law, language, culture, or mapping. Certificates are shorter than majors.',
 ['https://cal.sdsu.edu/academics/certificates'],
 'Creative Writing:12;Comics Studies|Comics:27;Arabic:36;Children’s Literature|Childrens Lit:41;Creative Editing and Publishing|Editing and Publishing:48;Geographic Information Science|GIS:59;Human Rights:63;Korean Studies:67;Brazilian Studies:69;Lesbian Gay Bisexual and Transgender Studies|LGBT Studies|LGBTQ Studies|Queer Studies:70;Public Law:72;Professional Writing:70;Spanish for Translation and the Professions|Spanish Translation:81;Teaching English as a Second or Foreign Language|TESL|TEFL|TESOL:82;Computational Linguistics:85;Interdisciplinary Study of Bilingualism|Bilingualism:86;Ethnic and Gender Studies in the Workplace:90;Transcultural Communication:92;Text Analytics:100');
weekBank('week-loan-gear','Borrow, don’t buy','Name a piece of tech you can borrow from the SDSU Library.','Think items you can check out for a class, shoot, or group project.',
 ['https://library.sdsu.edu/technology/loanable-technology','https://library.sdsu.edu/technology/loanable-technology/laptops-tablets'],
 'Laptop|Computer|PC Laptop|MacBook:12;Tablet|iPad:27;Camera|Video Camera|Camcorder|DSLR:28;Calculator|Graphing Calculator:29;Laptop Charger|Charger|Mac Charger|PC Charger:40;Headset|Headphones|USB Headset:43;Webcam:61;Projector:64;Projector Screen:73;Microphone|Mic:65;Wireless Mouse|Computer Mouse|Mouse:67;Flash Drive|USB Flash Drive|Thumb Drive:70;External Hard Drive|Hard Drive:83;Bluetooth Keyboard|iPad Keyboard|Keyboard:83;Cable|Adapter|Cables and Adapters:86;External Disc Drive|CD Drive|DVD Drive:88;Card Reader|Memory Card Reader:90;Circuit Kit|Circuit Kits:100');
weekBank('week-dh-topics','A class about what?','Name a topic from SDSU’s Digital Humanities course list.','Think comics, hip-hop, creative tech, and how media shape everyday life. Course titles and codes count.',
 ['https://dh.sdsu.edu/courses'],
 'Comics and History|Comics|ECL 157|ENGL 157:15;History of Hip Hop|Hip Hop|AFRAS 476:29;AI & Human Creativity|AI Art|ECL 156:29;Data Visualization|Data Viz|GEOG 581:42;Apocalyptic Fiction|Apocalypse|ECL 525:45;Speculative Fiction|Sci Fi|Science Fiction|ECL 527:55;Literatures of AI|ECL 510:66;Digital History|HIST 455:64;The Future|HUM 409:67;Radio in the Digital Era|Digital Radio|JMS 415:70;Media & Sexuality|JMS 410:72;Compositing and Visual Effects|Visual Effects|VFX|TFM 465:73;Technology and Society|SOC 460:74;Digital Rhetorics|RWS 411:84;Language and Computers|LING 354:85;Digital Feminisms|WMNST 575:87;Latinx Foodways|CCS 325:89;Books as Medium Object Artform Archive|Books as Medium|ECL 596:94;RuPaul’s Drag Race|RuPaul’s Drag Race Media Markets and Power|JMS 547:100');
weekBank('week-water-classes','On Mission Bay','Name a water activity taught at SDSU’s Mission Bay Aquatic Center.','Name a sport or class you can take on the water.',
 ['https://mbaquaticcenter.com/','https://mbaquaticcenter.com/news/2022/01/5-watersport-classes-rentals/'],
 'Surfing|Surf:10;Sailing|Sail:29;Kayaking|Kayak|Sea Kayaking:32;Stand Up Paddleboarding|SUP|Paddleboarding:44;Wakeboarding|Wakeboard:57;Windsurfing|Windsurf:67;Rowing|Crew:82;Paddleboard Yoga|SUP Yoga:100');
weekBank('week-as-gov','Student government','Name a board, committee, or commission of SDSU’s Associated Students.','A.S. groups that handle events, student services, or operations count.',
 ['https://as.sdsu.edu/govt/committees/'],
 'Board of Directors|ASBOD:15;Aztec Student Union Board|ASUB:27;Sustainability Commission|Green Love:36;Student Diversity Commission:41;Recreation & Wellness Commission|Rec and Wellness:45;Campus Community Commission:55;Community Service Commission:57;Elections Committee:60;Financial Affairs Committee|FAC:65;Marketing & Communications Committee:66;External Relations Board|ERB:70;University Affairs Board|UAB:72;Appointment & Review Committee:81;Awards Committee:72;Lobby Corps:84;Campus Program Funding Committee|CPF:86;Children’s Center Board:90;Commuter Student Board:90;Academic Affairs Committee:90;Audit Committee:100');
weekBank('week-beach-day','Beach day','Name a beach or shoreline park in the City of San Diego.','Think the coast from Ocean Beach to La Jolla and Torrey Pines. Named shoreline parks count too.',
 ['https://www.sandiego.gov/lifeguards/beaches','https://www.sandiego.gov/park-and-recreation/parks/regional/shoreline'],
 'Ocean Beach|OB:16;Mission Beach:20;Pacific Beach|PB:22;La Jolla Cove|The Cove:25;La Jolla Shores:29;Black’s Beach|Blacks Beach:39;Windansea Beach|Windansea:44;Children’s Pool|Casa Beach:53;Sunset Cliffs Natural Park|Sunset Cliffs:49;Torrey Pines State Beach|Torrey Pines Beach|Torrey Pines:42;Dog Beach|Ocean Beach Dog Beach:59;Tourmaline Surfing Park|Tourmaline:70;South Mission Beach:69;North Pacific Beach|North PB:72;Mission Bay Park|Mission Bay:55;Fiesta Island:68;Ellen Browning Scripps Park|Scripps Park:74;Kellogg Park:84;Law Street Park|Palisades Park|Law Street Beach:79;Cuvier Park|Wedding Bowl:92;Calumet Park:100');
weekBank('week-balboa','A walk through Balboa','Name a place you can visit inside Balboa Park.','A museum, garden, theater, or landmark counts. The park itself is the starting point.',
 ['https://www.sandiego.gov/park-and-recreation/parks/regional/balboa/facilities/facilities','https://balboapark.org/arts-culture/'],
 'San Diego Zoo|Zoo|The Zoo:10;Botanical Building|Botanical Garden:26;Lily Pond|Reflecting Pool:40;Japanese Friendship Garden|Japanese Garden:32;Fleet Science Center|The Fleet|Reuben H Fleet:30;San Diego Natural History Museum|The Nat|Natural History Museum:38;San Diego Museum of Art|SDMA:43;San Diego Air & Space Museum|Air and Space Museum:46;San Diego Automotive Museum|Automotive Museum:57;Comic-Con Museum|Comic Con Museum:41;Museum of Us|Museum of Man:55;California Tower:59;Mingei International Museum|Mingei:68;Timken Museum of Art|Timken:70;San Diego Model Railroad Museum|Model Railroad Museum:68;Museum of Photographic Arts|MOPA:67;San Diego History Center|Museum of San Diego History:71;Old Globe Theatre|The Old Globe|Old Globe:55;Spreckels Organ Pavilion|Organ Pavilion:65;Starlight Bowl:74;Spanish Village Art Center|Spanish Village:69;Cabrillo Bridge:72;Marston House and Garden|Marston House:82;Balboa Park Carousel|Carousel:58;Miniature Railroad|Mini Train:55;Alcazar Garden:82;Desert Garden:75;Rose Garden|Inez Grant Parker Memorial Rose Garden:75;Zoro Garden:89;Palm Canyon:83;Moreton Bay Fig Tree|Fig Tree:90;WorldBeat Cultural Center|WorldBeat Center:82;Centro Cultural de la Raza:87;Marie Hitchcock Puppet Theatre|Puppet Theatre:87;International Cottages|House of Pacific Relations:81;Casa del Prado:81;Casa de Balboa:82;House of Hospitality:88;Plaza de Panama:70;El Cid Statue|El Cid:91;Balboa Park Club:93;Balboa Park Activity Center:100');
weekBank('week-padres-hof','Padres legends','Name someone in the Padres Hall of Fame.','Think team legends. Players, coaches, broadcasters, and front-office figures can count.',
 ['https://www.mlb.com/padres/history/padres-hall-of-fame'],
 'Tony Gwynn|Mr Padre:10;Trevor Hoffman|Hoffman:21;Dave Winfield|Winfield:37;Randy Jones|Jones:38;Benito Santiago:47;Garry Templeton:52;Ken Caminiti|Caminiti:47;Jake Peavy|Peavy:43;Ted Williams:56;Ray Kroc|Kroc:68;Buzzie Bavasi:89;Jerry Coleman:59;Dick Williams:76;Jack McKeon:76;Kevin Towers:83;Ted Leitner:85;Larry Lucchino:89;John Moores:92;Nate Colbert:100');
weekBank('week-aztec-bowls','Football road trip','Name a bowl game SDSU football has played in or was selected for through 2026.','Bowl names count without sponsors. Think coast-to-coast, not regular-season games.',
 ['https://goaztecs.com/football-archives','https://goaztecs.com/news/2018/07/13/goaztecscom-247','https://goaztecs.com/news/2020/01/8/rocky-long-retires-as-sdsu-football-head-coach','https://goaztecs.com/news/2026/12/06/aztec-football-to-play-unlv-in-sheraton-hawaii-bowl'],
 'Holiday Bowl:14;Poinsettia Bowl:28;Las Vegas Bowl|Vegas Bowl:35;Hawaiʻi Bowl|Hawaii Bowl|Sheraton Hawaii Bowl|EasyPost Hawaii Bowl:29;New Orleans Bowl:48;Famous Idaho Potato Bowl|Idaho Bowl|Potato Bowl:58;Armed Forces Bowl:66;Frisco Bowl:71;New Mexico Bowl|Isleta New Mexico Bowl:69;Freedom Bowl:76;Pineapple Bowl:85;Camellia Bowl:86;Pasadena Bowl:90;Harbor Bowl:100');
weekBank('week-sd-cities','County lines','Name an incorporated city in San Diego County.','A city can be on the coast or inland. Neighborhoods aren’t separate cities.',
 ['https://www.sandiegocounty.gov/content/sdc/dpw/citylinks.html'],
 'San Diego:11;Chula Vista:25;Coronado:26;Oceanside:27;Carlsbad:29;La Mesa:35;El Cajon:37;Encinitas:41;Del Mar:42;Santee:47;Escondido:51;San Marcos:54;Poway:54;Imperial Beach|IB:56;National City:63;Vista:66;Solana Beach:77;Lemon Grove:100');

function weekBulk(id,tag,question,note,sources,entries,defaultPoints){
 const [src,...extraSources]=sources;
 // Assign an alias only when it points to exactly one answer within this question.
 const canonical=new Map(),aliases=new Map(),owned=new Map();
 for(const [name,ours=[],points=defaultPoints,description] of entries){
  const key=Mesa.norm(name);
  if(!key)continue;
  let record=canonical.get(key);
  if(!record){record={names:[name],points,...(description?{note:description}:{})};canonical.set(key,record)}
  for(const alias of ours){
   const norm=Mesa.norm(alias);if(!norm||norm===key)continue;
   if(!aliases.has(norm)){aliases.set(norm,alias);owned.set(norm,new Set())}
   owned.get(norm).add(record)
  }
 }
 for(const [norm,records] of owned)if(records.size===1&&!canonical.has(norm))records.values().next().value.names.push(aliases.get(norm));
 const a=[...canonical.values()];
 if(a.filter(x=>x.points===100).length!==1)throw Error('Expected exactly one top answer in '+id);
 const q={id,tag,q:question,note,src,extraSources,a};
 SAN_WEEK_NEW.push(q);
 return q;
}
{
const orgs='https://stuapp.sdsu.edu/rso/search/list',organizationMap='https://sacd.sdsu.edu/student-life-leadership/student-organizations/student-orgs-list';
const clubExamples={
 'Aztec Chess Club':['Chess Club','Chess'],
 'Aztec Game Lab (AGL)':['Game Lab','Aztec Game Lab','AGL'],
 'Aztec Gaming':['Gaming Club','SDSU Gaming'],
 'Anime and Manga Club':['Anime Club','Manga Club','Anime and Manga'],
 'Rocket Project':['SDSU Rocket Project','Rocket Club'],
 'App Development Club':['App Dev Club','App Dev'],
 'Hiking Club at SDSU':['Hiking Club','Aztec Hiking Club'],
 'Speech and Debate Team':['Debate','Debate Team','Speech and Debate'],
 'Model United Nations':['MUN','Model UN'],
 'AI for All Club':['AI for All','AI Club'],
 'Bolts Robotics':['Bolts','Robotics Club'],
 'Society of Automotive Engineers (SAE) - Aztec Baja Racing':['Aztec Baja Racing','Aztec Baja','Baja SAE'],
 'Andrés Bonifacio Samahan':['Samahan','ABS'],
 'Aerospace Navigation and Control Society':['ANCS','Aerospace Navigation and Control'],
 'Tabletop Gaming Club':['Tabletop Club','Tabletop Gaming','TTGC','D&D Club','DnD Club'],
 'American Sign Language (ASL) Club at SDSU':['ASL','ASL Club','American Sign Language Club'],
 'Aztec Trading Card Game (TCG) Club':['Trading Card Game Club','Trading Card Club','TCG Club','TCG'],
 'Aztec Barbell Club':['Barbell Club','Aztec Barbell'],
 'Club swim at SDSU':['Club Swim','Swim Club'],
 'Aztecs Boxing Club':['Boxing Club','Aztec Boxing'],
 'Girls Who Code College Loop at SDSU':['Girls Who Code','GWC','Girls Who Code College Loop'],
 'Running Club at SDSU':['Running Club','Aztec Running Club'],
 'Scuba Diving Interest Club':['Scuba Club','Scuba Diving Club'],
 'Quantum Computing Club at San Diego State University':['Quantum Computing Club','Quantum Club'],
 'Red Cross Club: SDSU':['Red Cross Club','Red Cross'],
 'College Democrats of SDSU':['College Democrats','SDSU Democrats'],
 'College Republicans at San Diego State University':['College Republicans','SDSU Republicans']
};
const easyOrgs=new Map(Object.keys(clubExamples).map((name,i)=>[name,[15,32,32,27,28,41,32,41,44,48,64,64,68,100,39,41,62,44,55,46,42,44,64,70,52,56,56][i]]));
const sportClubs=BANK_V3.find(q=>q.id==='clubsport').a;
const listed=WEEK_SOURCE_DATA.organizations.map(name=>{
 const base=name.replace(/\s*(?:(?:\b(?:at|of|x)\s+|[-–,:]\s*)?(?:SDSU|San Diego State University))(?:\s+(?:Student )?Chapter)?$/i,'').trim()||name;
 const initials=[...name.matchAll(/\(([A-Z][A-Z0-9-]{1,9})\)/g)].map(x=>x[1]);
 const expanded=base.replace(/\s*\([A-Z][A-Z0-9-]{1,9}\)\s*$/,'').trim();
 return [name,[base,expanded,...initials,...(clubExamples[name]||[])],easyOrgs.get(name)||84];
});
weekBulk('week-student-clubs','Find your people','Name an SDSU student organization or club sport.','The official recognition directory and Aztec Recreation club sports count. Club names or familiar abbreviations work.',
 [orgs,organizationMap,'https://arc.sdsu.edu/sportclubs/teams'],
 [...listed,...sportClubs.map(a=>[a.names[0],a.names.slice(1),Math.min(a.points,84)])],84);

const abroadAliases={'United Kingdom':['UK','Great Britain','Britain','England','Scotland','Wales','Northern Ireland'],'South Korea':['Korea','Republic of Korea'],'Netherlands':['The Netherlands','Holland'],'Czech Republic':['Czechia'],'Taiwan':['Republic of China'],'United Arab Emirates':['UAE'],'Turkey':['Türkiye'],'China':['Mainland China','PRC']};
const frequent={'Spain':12,'Mexico':20,'Japan':24,'Germany':28,'Italy':29,'France':31,'Australia':39,'United Kingdom':39,'South Korea':48,'Ireland':55,'Canada':55,'China':59,'New Zealand':59,'Costa Rica':67,'Portugal':69,'Greece':69,'Taiwan':71,'Puerto Rico':80,'Botswana':100};
weekBulk('week-study-abroad','Pack your passport','Name a destination in SDSU’s GE study abroad directory.','Give the country or territory, not the city. This uses documented study-abroad examples, not just exchanges offered this term.',
 ['https://www.sdsu.edu/ge-study-abroad','https://www.sdsu.edu/global-education/explore-programs/how-to-choose-a-program'],
 WEEK_SOURCE_DATA.countries.filter(x=>x!=='United States').map(n=>[n,abroadAliases[n],frequent[n]||82]),82);

const parkFavorites=new Map([
 ['Balboa Park',12],['Mission Bay Park',25],['Sunset Cliffs Natural Park',27],['Chicano Regional Park',37],['Mission Trails Regional Park',29],
 ['Presidio Community Park',43],['Kate Sessions Neighborhood Park',45],['Ski Beach',54],['Kellogg Park',57],['Chollas Lake Regional Park',64],['Civita Park',58],
 ['Ellen Browning Scripps Neighborhood Park',65],['Horton Plaza Park',65],['Waterfront Park',66],['Butterfly Mini-Park',100]
]);
const parkExtra={ 'Chicano Regional Park':['Chicano Park'],'Sunset Cliffs Natural Park':['Sunset Cliffs'],'Mission Bay Park':['Mission Bay'],'Mission Trails Regional Park':['Mission Trails','MTRP'],'Presidio Community Park':['Presidio Park'],'Ellen Browning Scripps Neighborhood Park':['Ellen Browning Scripps Park','Scripps Park'],'Chollas Lake Regional Park':['Chollas Lake'] };
const parks=WEEK_SOURCE_DATA.parks.map(([n,...aliases])=>[n,[...aliases,...(parkExtra[n]||[])],parkFavorites.get(n)||83]);
if(!parks.some(x=>x[0]==='Mission Trails Regional Park'))parks.push(['Mission Trails Regional Park',parkExtra['Mission Trails Regional Park'],29]);
weekBulk('week-city-parks','Outside San Diego','Name a park listed by San Diego’s Parks and Recreation Department.','Neighborhood parks and major regional parks count. Use the park’s actual name.',
 ['https://data.sandiego.gov/datasets/gis-park-locations/','https://www.sandiego.gov/park-and-recreation/parks/regional','https://www.sandiego.gov/park-and-recreation/parks/osp'],
 parks,83);
}
weekBank('week-zoo-wildlife','At the Zoo','Name an animal featured at the San Diego Zoo in Balboa Park.','The Zoo’s own wildlife list counts. Use the animal’s common name, not the name of a particular individual.',
 ['https://zoo.sandiegozoo.org/wildlife','https://zoo.sandiegozoo.org/giant-pandas'],
 'Giant Panda|Panda:10;Giraffe|Masai Giraffe:17;Elephant|African Elephant|Asian Elephant:20;Lion|African Lion:22;Zebra|Grevy Zebra:25;Koala:27;Polar Bear:28;Penguin|African Penguin:31;Hippo|Hippopotamus:32;Gorilla|Western Lowland Gorilla:34;Monkey:41;Two-toed Sloth|Sloth:40;Komodo Dragon:46;Cheetah:44;Red Panda:48;Rhinoceros|Rhino:45;Capybara:49;Galápagos Tortoise|Galapagos Tortoise|Tortoise:55;Grizzly Bear|Brown Bear:56;Amur Leopard|Leopard:58;Jaguar:58;Snow Leopard:63;Meerkat:64;Lemur:62;California Condor|Condor:64;Camel:64;Bonobo:67;Chinese Alligator|Alligator:66;Mountain Lion|Cougar|Puma:69;Rattlesnake:70;King Cobra|Cobra:67;Hamadryas Baboon|Baboon:72;Pygmy Hippopotamus|Pygmy Hippo:72;Turtle and Terrapin|Turtle|Terrapin:72;Dung Beetle:73;Laughing Kookaburra|Kookaburra:76;Vervet Monkey|Vervet:78;Clouded Leopard:82;Fossa:82;Gelada:84;Harpy Eagle:85;Serval:85;Sun Bear:85;Babirusa:87;Bee-eater|Bee Eater:88;Tapir:89;Black-headed Weaver:94;Mang Mountain Viper|Mangshan Pit Viper:93;Klipspringer:100');
weekBank('week-support-centers','Find community','Name a center or program on SDSU’s Community Centers list.','Think spaces that help students find community. The directory covers more than one campus.',
 ['https://sacd.sdsu.edu/cultural-centers'],
 'The Pride Center|Pride Center:15;Women’s Resource Center|WRC:29;Gus & Emma Thompson Black Resource Center|Black Resource Center|BRC:29;Latinx Resource Center|LRC:33;Native Resource Center|NRC:41;Asian Pacific Islander Desi American Resource Center|APIDA Center|APIDA:66;Center for Intercultural Relations|CIR:72;Monarch Unity Resource Center|Monarch Unity|Undocumented Resource Center:85;Project Rebound:89;SDSU Imperial Valley Cross-Cultural Center|Cross Cultural Center|CCC:100');
weekBank('week-engineer-clubs','Made by students','Name a student organization listed by the SDSU College of Engineering.','Teams that build things and professional student chapters both count.',
 ['https://www.engineering.sdsu.edu/academics/clubs-and-orgs','https://as.sdsu.edu/cesc/organizations/','https://mechanical.sdsu.edu/programs/undergraduate/clubs-organizations','https://aerospace.sdsu.edu/student-orgs'],
 'SDSU Rocket Project|Rocket Project|Rocket Club:20;Aztec Racing|Formula SAE|Formula Student:29;Aztec Baja Racing|Baja SAE|Aztec Baja:49;SDSU Mechatronics|Mechatronics|RoboSub:43;American Society of Civil Engineers|ASCE:29;Society of Women Engineers|SWE:32;Institute of Electrical and Electronics Engineers|IEEE:40;American Society of Mechanical Engineers|ASME:44;American Institute of Aeronautics and Astronautics|AIAA:51;Biomedical Engineering Society|BMES:59;Society of Hispanic Professional Engineers|SHPE:63;National Society of Black Engineers|NSBE:64;Engineers Without Borders|EWB:61;American Water Works Association|AWWA:80;Aztec Aerospace Design|AAD|Design Build Fly|DBF:72;College of Engineering Student Council|CESC:82;Women of Aeronautics and Astronautics|WoAA:84;Tau Beta Pi|TBP:88;Chi Epsilon:91;Pi Tau Sigma|PTS:100');
weekBank('week-green-campus','A greener Mesa','Name a sustainability or food-access initiative SDSU has highlighted.','Think gardens, waste reduction, student groups, or food recovery.',
 ['https://sustainable.sdsu.edu/initiatives/food','https://sustainable.sdsu.edu/initiatives/food/gardens','https://sustainable.sdsu.edu/partners/student-groups','https://as.sdsu.edu/greenlove/accomplishments.php'],
 'Campus Recycling|Recycling:11;Student Union Composting|Composting|Campus Compost:27;GreenFest:28;Green Love|GreenLove:28;Aztecs Rock Hunger|Rock Hunger:41;A.S. Food Pantry|Food Pantry:42;Campus Grown:60;BrightSide Produce|Bright Side Produce:66;Edible SDSU Map|Edible SDSU:76;Reusable Water Bottle Stations|Water Bottle Filling Stations|Hydration Stations:63;SDSU Campus Vegan Guide|Campus Vegan Guide:84;Hello Walkway Garden|Hello Garden:87;Enviro-Business Society|EBS:86;Epsilon Eta|Environmental Fraternity:92;Green Restaurant Certification|Green Restaurant Association Partnership:100');
weekBank('week-san-holidays','When classes pause','Name a holiday or recess on the SDSU 2026–27 academic calendar.','Fall and spring count. Use the name of the break or holiday, not a date.',
 ['https://registrar.sdsu.edu/calendars/academic/fall-2026','https://registrar.sdsu.edu/calendars/academic/spring-2027'],
 'Thanksgiving recess|Thanksgiving|Thanksgiving Break:10;Winter recess|Winter Break|Christmas Break:22;Spring recess|Spring Break:29;Martin Luther King Jr Day|MLK Day|Martin Luther King Day:34;Labor Day:40;New Year’s Day|New Years:53;Veterans Day:65;Farmworker’s Day|Farmworkers Day|Cesar Chavez Day:100');
weekBank('week-arc-gear','Borrow at the gym','Name a piece of equipment on Aztec Recreation’s free checkout list.','Think what you could ask for at the ARC front desk before a workout.',
 ['https://arc.sdsu.edu/membership/equipment'],
 'Basketball|Basketballs:13;Volleyball|Volleyballs:26;Weight Belt|Lifting Belt:47;Jump Rope|Leather Jump Rope|Plastic Jump Rope|Skipping Rope:32;Ab Roller|Ab Wheel:57;Shower Towel|Towel:59;TRX Bands|TRX|Suspension Straps:69;Foam Roller|Large Foam Roller|Small Foam Roller:58;Stroops Stretch Bands|Stroops:83;Therabands|Thera Band|Resistance Bands|Resistance Band:66;Yoga Mat|Exercise Mat:57;Airex Pad|Balance Pad:100');
weekBank('week-proteams','San Diego game day','Name a pro team that has called San Diego County home.','Current and former teams count. The Aztecs are a college team, not a pro team.',
 ['https://www.sandiego.org/things-to-do/sports/spectator-sports','https://www.sandiego.org/article/sporting-event-locations','https://sandiego.gleague.nba.com/about-2','https://www.chargers.com/team/history/','https://www.nba.com/rockets/2016-17-schedule-released','https://www.sandiego.edu/newscenter/75500','https://usdtoreros.com/news/2025/12/15/all-sports-torero-stadium-walter-j-zable-field.aspx','https://www.nisaofficial.com/news/2021/12/09/albion-san-diego-completes-professional-pyramid-by-combining-with-nisa-team','https://www.sandiego.org/members/san-diego-strike-force/6493','https://www.nba.com/news/history-nba-legend-kc-jones','https://cdn.nba.com/teams/uploads/sites/1610612743/2024/01/DN_2324_MediaGuide.pdf#page=331','https://www.sandiegogulls.com/assets/doc/2021-22-San-Diego-Gulls-Media-Guide-compressed-92470e4558.pdf#page=39'],
 'San Diego Padres|Padres:12;San Diego Chargers|Chargers|Bolts:24;San Diego FC|SDFC:29;San Diego Wave FC|San Diego Wave|Wave FC|Wave:34;San Diego Gulls|Gulls:41;San Diego Clippers|Clippers:44;San Diego Seals|Seals:54;San Diego Sockers|Sockers:58;San Diego Legion|California Legion|Legion:66;San Diego Mojo|Mojo:80;San Diego Loyal SC|San Diego Loyal|SD Loyal|Loyal:43;San Diego Spirit|Spirit:73;San Diego Strike Force|Strike Force|Strikeforce:65;ALBION San Diego|Albion|1904 FC|San Diego 1904:82;California Redwoods|Redwoods:85;San Diego Conquistadors|Conquistadors|San Diego Sails|Sails:86;San Diego Mariners|Mariners:87;San Diego Skyhawks|Skyhawks:92;San Diego Hawks|Hawks:94;San Diego Rockets|Rockets:100');
weekBank('week-nights','After dark at State','Name an event SDSU has hosted as part of Aztec Nights.','Past themed nights count. The series name alone doesn’t count.',
 ['https://as.sdsu.edu/aztecnights/past','https://as.sdsu.edu/aztecnights/about','https://as.sdsu.edu/newsletter/aug2026','https://as.sdsu.edu/newsletter/Sep2026','https://sacd.sdsu.edu/atstate/2023/august-september-2023','https://sacd.sdsu.edu/atstate/2024/january-february-2024','https://sacd.sdsu.edu/atstate/2024/sept-2024','https://sacd.sdsu.edu/atstate/2025/january-february-2025'],
 'Silent Disco:13;Campus Carnival|Carnival:22;First Night Fest:34;Templo del Sol:41;Ballads and Burgers|Ballads & Burgers:60;Frights and Bites|Frights & Bites:60;Concrete N Currents Surf and Skate Night|Concrete N Currents|Surf and Skate Night:82;Midnight Study Break|Study Break:69;Campus Cravings:67;SoCal Dreamin’|SoCal Dreaming:73;K-Pop After Dark|Kpop After Dark:72;ARC After Dark:61;Arcade Night|Retro Arcade Night:47;Block Party|Taste of San Diego:41;Country Line Dancing|Line Dancing:56;Dragstravaganza:72;Dungeons and Drag Queenz|Dungeons and Drag Queens:84;SDSU’s Got Talent|SDSU Got Talent|Got Talent:63;Pump Up the Gym:84;MORP:75;Wanderlust|Wanderlust Self Care:75;Harmony Haven:86;Lotería Night|Loteria:76;Please Donut Stop the Music|Donut Dance:84;ARC Par-Tee|ARC Par Tee:87;Bidi Bidi Fun Fun:89;A Mystical Evening of Magic & Mind Games|Mystical Evening|Magic and Mind Games:92;Once Upon A State:89;Campanile Kickback:100');
weekBank('week-local-colleges','College country','Name a college or university with a campus in San Diego County.','A four-year university or public community college counts.',
 ['https://www.sdcoe.net/schools/juvenile-court-community-schools/~board/resources-for-students-and-families/post/college-information-for-jccs-students','https://www.cccco.edu/students/find-a-college/college-alphabetical-listing/','https://www.ucsd.edu/','https://www.csusm.edu/','https://www.nu.edu/'],
 'San Diego State University|SDSU|San Diego State:10;University of California San Diego|UCSD|UC San Diego:20;University of San Diego|USD:29;San Diego Mesa College|Mesa College:33;San Diego City College|City College:32;San Diego Miramar College|Miramar College:38;California State University San Marcos|Cal State San Marcos|CSUSM:35;Point Loma Nazarene University|Point Loma|PLNU:43;Southwestern College|Southwestern:54;Grossmont College|Grossmont:46;Palomar College|Palomar:49;MiraCosta College|Mira Costa|MiraCosta:52;Cuyamaca College|Cuyamaca:67;National University|NU:72;San Diego College of Continuing Education|SDCCE|Continuing Education College:100');
weekBank('week-food-access','A meal on the Mesa','Name a food-access resource that SDSU lists for its students.','Think a pantry, a benefits program, or a campus food-security initiative.',
 ['https://basicneeds.sdsu.edu/food','https://as.sdsu.edu/foodinsecurity/resources','https://sustainable.sdsu.edu/initiatives/food'],
 'Associated Students Food Pantry|A.S. Food Pantry|AS Food Pantry|Food Pantry:10;CalFresh|SNAP|Food Stamps|Cal Fresh:28;Aztecs Rock Hunger|Rock Hunger:31;Basic Needs Center|Basic Needs:37;Economic Crisis Response Team|ECRT:43;Wesley House Student Food Pantry|Wesley House Food Pantry|Wesley House:61;Aztec Fresh|Aztec Fresh Grant|SGAP:50;Feeding San Diego:54;Jacobs & Cushman San Diego Food Bank|San Diego Food Bank|Jacobs and Cushman Food Bank:57;2-1-1 Food Assistance|211|211 San Diego:75;BrightSide Produce|Bright Side Produce:74;Edible SDSU Map|Edible SDSU:85;Campus Grown:100');
weekBank('week-transfer-stops','Change lines','Name a San Diego Trolley stop where you can switch lines.','Any station served by two or more trolley lines counts. Bus transfers alone don’t count.',
 ['https://www.sdmts.com/transit-services/trolley'],
 '12th & Imperial Transit Center|12th and Imperial|12th & Imperial:22;Old Town Transit Center|Old Town:15;Santa Fe Depot|Santa Fe:28;City College|City College Station:36;Civic Center|Civic Center Station:48;Fifth Avenue|5th Ave|5th Avenue:61;Park & Market|Park and Market:62;Washington Street|Washington St:63;Middletown:72;County Center Little Italy|Little Italy|County Center:55;El Cajon Transit Center|El Cajon:58;Grossmont Transit Center|Grossmont:70;Amaya Drive|Amaya Dr|Amaya:100');
{
 const canonAir={
  DCA:['Washington DC',['Washington','DC','DCA','Ronald Reagan Washington National','Reagan National']],
  IAD:['Washington DC',['IAD','Dulles','Washington Dulles']],
  JFK:['New York',['NYC','New York City','JFK','John F Kennedy Airport']],
  EWR:['New York',['Newark','EWR','Newark Liberty']],
  MDW:['Chicago',['MDW','Midway','Chicago Midway']],
  ORD:['Chicago',['ORD','O’Hare','Chicago O’Hare']],
  DFW:['Dallas–Fort Worth',['DFW','Dallas','Fort Worth']],
  DAL:['Dallas–Fort Worth',['DAL','Dallas Love Field']],
  IAH:['Houston',['IAH','Houston Intercontinental']],
  HOU:['Houston',['HOU','Houston Hobby']],
  LHR:['London',['Heathrow','London Heathrow']],
  NRT:['Tokyo',['Narita','Tokyo Narita']],
  SJD:['Los Cabos',['Cabo','Cabo San Lucas','San José del Cabo','San Jose del Cabo']],
  RDM:['Bend / Redmond',['Bend','Redmond']],
  RDU:['Raleigh / Durham',['Raleigh','Durham']],
  MSP:['Minneapolis / Saint Paul',['Minneapolis','Saint Paul','St Paul','Twin Cities']],
  CVG:['Cincinnati / Covington',['Cincinnati','Covington']],
  KOA:['Kailua-Kona',['Kona','Kailua Kona']],
  OGG:['Kahului / Maui',['Maui','Kahului']],
  LIH:['Lihue',['Kauai','Kauaʻi','Līhuʻe']],
  EGE:['Vail / Eagle County',['Vail','Eagle County','Eagle']],
  HDN:['Hayden / Steamboat Springs',['Hayden','Steamboat Springs']],
  FCA:['Kalispell / Glacier',['Kalispell','Glacier']],
  SUN:['Sun Valley / Hailey',['Sun Valley','Hailey']],
  JAC:['Jackson Hole',['Jackson','Jackson Wyoming']],
  STL:['Saint Louis',['St Louis','St. Louis']],
  SFO:['San Francisco',['SF']],
  LAX:['Los Angeles',['LA']],
  LAS:['Las Vegas',['Vegas']],
  HNL:['Honolulu',['Oahu']],
  PDX:['Portland',['Portland Oregon']]
 };
 const common={LAX:12,SFO:21,LAS:22,OAK:31,PHX:27,SEA:26,SJC:40,PDX:39,DEN:30,JFK:32,EWR:32,ORD:40,MDW:40,DFW:43,DAL:43,IAH:49,HOU:49,BOS:52,ATL:55,LHR:53,NRT:55,HNL:45,AMS:65,PTY:72,MUC:73,LTO:100,IAD:40,DCA:40};
 const labels=new Map();
 for(const [full,code,season] of WEEK_SOURCE_DATA.airports){
  const [name,alias]=canonAir[code]||[full.split(',')[0],[]];
  const prev=labels.get(name)||[name,[],common[code]||77,[]];
  prev[1].push(code,...alias);prev[2]=Math.min(prev[2],common[code]||77);
  prev[3].push(code==='LTO'?'LTO · announced for Dec. 19, 2026':season==='year'?code:code+' · '+season+' seasonal');
  labels.set(name,prev)
 }
 weekBulk('week-airports','Out of SAN','Name a city on San Diego International Airport’s published 2026 nonstop map.','A destination name or its airport code works. Seasonal and announced 2026 routes count.',
  ['https://www.san.org/nonstop-destinations/','https://www.san.org/media-resources/san-diego-international-airport-adds-seasonal-nonstop-service-to-loreto-mexico/'],
  [...labels.values()].map(([n,alias,pts,codes])=>[n,alias,pts,codes.join(' · ')]),77);
 const libraryPopular={'San Diego Central Library':13,'College-Rolando Library':23,'La Jolla/Riford Library':34,'North Park Library':36,'Ocean Beach Library':41,'Pacific Beach/Taylor Library':40,'Mission Valley Library':40,'Linda Vista Library':53,'Balboa Library':53,'Allied Gardens/Benjamin Library':69,'Mountain View/Beckwourth Library':100};
 weekBulk('week-library-branches','Your other library','Name a location in the City of San Diego Public Library system.','The Central Library or a neighborhood branch counts, not the SDSU Library.',
  ['https://www.sandiego.gov/public-library/locations','https://www.sandiego.gov/public-library/central-library','https://www.sandiego.gov/public-library/about-the-library/projects'],
  WEEK_SOURCE_DATA.libraries.map(n=>{const part=n.replace(/ Library$/,'');const alt=part.split('/').flatMap(x=>[x,x+' Library']);if(n==='San Diego Central Library')alt.push('Central Library','Downtown Library');return [n,[part,...alt],libraryPopular[n]||77]}),77);
 const popularCodes={GMCS:20,AH:29,HH:16,LL:18,AL:30,ENS:41,PSFA:51,BT:58,FAC:66,HT:59,SH:55,SHW:68,SLHS:78,OP:80,ARTN:70,LH:66,NE:85,SSW:88,SSE:83,PS:100};
 weekBulk('week-campus-codes','Read the room code','Name a building code from SDSU’s classroom directory.','Type the letters from the schedule, not the building’s full name.',
  ['https://its.sdsu.edu/room-directory?nav=2'],
  WEEK_SOURCE_DATA.buildingCodes.map(([code,name])=>[code,[],popularCodes[code]||78,name]),78);
}

// Rotation reserves: complete official lists rather than open-ended categories.
weekBank('reserve-sdsu-colleges','Find your college','Name one of SDSU’s colleges.','Think business, engineering, education, the sciences or the arts. Schools and departments do not count on their own.',
 ['https://directory.sdsu.edu/','https://www.sdsu.edu/'],
 'Fowler College of Business|Fowler|Business|College of Business:10;College of Engineering|Engineering|COE:27;College of Sciences|Sciences|Science|College of Science|COS:52;College of Education|Education:52;College of Arts and Letters|Arts and Letters|CAL:69;College of Health and Human Services|Health and Human Services|CHHS:69;College of Professional Studies and Fine Arts|Professional Studies and Fine Arts|PSFA:85;Weber Honors College|Weber|Honors College|WHC:85;College of Graduate Studies|Graduate Studies|Grad Studies|CGS:100');
weekBank('reserve-csu','Across the CSU','Name one of the other universities in the California State University system.','Use its name, city, or familiar abbreviation. SDSU does not count for this one.',
 ['https://www.calstate.edu/attend/campuses/find-your-csu','https://www.calstate.edu/csu-system/csu-branding-standards/editorial-style-guide/Pages/campus-names.aspx','https://www.calstate.edu/integration-of-cal-maritime-and-cal-poly/Pages/faq.aspx'],
 'Cal State Long Beach|Long Beach State|California State University Long Beach|CSULB|Long Beach:10;San José State|San Jose State University|SJSU|Cal State San Jose|San Jose:27;Cal State Fullerton|Fullerton State|California State University Fullerton|CSUF|Fullerton:27;Cal State San Marcos|California State University San Marcos|CSUSM|San Marcos:27;Cal Poly San Luis Obispo|Cal Poly|Cal Poly SLO|SLO|San Luis Obispo|California Polytechnic State University|Cal Poly Solano|Cal Maritime|Cal Poly Maritime Academy|California State University Maritime Academy:52;Cal Poly Pomona|CPP|Pomona|California State Polytechnic University Pomona:52;Cal State LA|CSULA|California State University Los Angeles|Cal State Los Angeles|Los Angeles:52;Fresno State|CSUFresno|California State University Fresno|Cal State Fresno|Fresno:52;Sacramento State|Sac State|California State University Sacramento|Cal State Sacramento|Sacramento:69;Chico State|CSU Chico|California State University Chico|Chico:69;Cal State Northridge|California State University Northridge|CSUN|Northridge:69;San Francisco State|SFSU|San Francisco State University|SF State|San Francisco:69;Cal State San Bernardino|California State University San Bernardino|CSUSB|San Bernardino:69;Cal Poly Humboldt|Humboldt State|Humboldt State University|Humboldt|CPH:69;Cal State East Bay|California State University East Bay|CSUEB|East Bay|Hayward|Cal State Hayward:85;Cal State Monterey Bay|California State University Monterey Bay|CSUMB|Monterey Bay:85;Cal State Channel Islands|California State University Channel Islands|CSUCI|Channel Islands|Camarillo:85;Cal State Dominguez Hills|California State University Dominguez Hills|CSUDH|Dominguez Hills:85;Sonoma State|Sonoma State University|Sonoma|SSU:85;Cal State Bakersfield|California State University Bakersfield|CSUB|Bakersfield:85;Stanislaus State|California State University Stanislaus|Cal State Stanislaus|Stanislaus|Turlock:100');
weekBank('reserve-pac12','New league, new rivals','Name another full member of SDSU’s Pac-12 conference for 2026–27.','Men’s and women’s basketball schools count. A school name or nickname works.',
 ['https://pac-12.com/sports/2024/6/15/about.aspx','https://pac-12.com/news/2026/6/30/general-the-new-pac-12-conference-officially-launches-with-the-addition-of-seven-full-time-members.aspx'],
 'Boise State|Boise State University|Boise|Broncos|BSU:10;Gonzaga|Gonzaga University|Zags|Gonzaga Bulldogs:27;Fresno State|Fresno|Fresno State Bulldogs|Cal State Fresno:27;Oregon State|Oregon State University|Beavers|OSU:52;Washington State|Washington State University|Cougars|Wazzu|WSU:52;Colorado State|Colorado State University|Rams|CSU:69;Utah State|Utah State University|Aggies|USU:85;Texas State|Texas State University|TXST|Texas State Bobcats|Bobcats:100');
weekBank('reserve-state-parks','The coast and beyond','Name a site in California State Parks’ San Diego Coast District.','State beaches, reserves and historic parks count. A short park name is fine.',
 ['https://www.parks.ca.gov/?page_id=21289','https://www.parks.ca.gov/?page_id=25991'],
 'Torrey Pines State Natural Reserve|Torrey Pines|Torrey Pines Reserve:10;Torrey Pines State Beach|Torrey Pines Beach:27;Old Town San Diego State Historic Park|Old Town|Old Town State Historic Park:27;Carlsbad State Beach|Carlsbad Beach|Carlsbad|Tamarack Beach|Tamarack:52;Silver Strand State Beach|Silver Strand|Coronado Silver Strand:52;Moonlight State Beach|Moonlight Beach|Moonlight:52;South Carlsbad State Beach|South Carlsbad:69;Cardiff State Beach|Cardiff Beach|Cardiff:69;San Elijo State Beach|San Elijo:69;Border Field State Park|Border Field:85;Leucadia State Beach|Leucadia|Beacon’s Beach|Beacons Beach:85;Tijuana Estuary Natural Preserve|Tijuana Estuary|Tijuana River National Estuarine Research Reserve:85;San Pasqual Battlefield State Historic Park|San Pasqual Battlefield|San Pasqual Valley Battlefield:100');
weekBank('reserve-national-parks','The California road trip','Name a U.S. National Park located at least partly in California.','National Parks only. A state park, monument or recreation area doesn’t count.',
 ['https://www.nps.gov/state/ca/list.htm?program=parks','https://www.nps.gov/aboutus/national-park-system.htm'],
 'Yosemite National Park|Yosemite:10;Joshua Tree National Park|Joshua Tree|JTree:27;Sequoia National Park|Sequoia|Sequoia and Kings Canyon|Sequoia & Kings Canyon:27;Death Valley National Park|Death Valley:52;Redwood National Park|Redwood|Redwoods|Redwood National and State Parks|Redwood National and State Park:52;Kings Canyon National Park|Kings Canyon:69;Channel Islands National Park|Channel Islands:69;Lassen Volcanic National Park|Lassen|Lassen Volcanic:85;Pinnacles National Park|Pinnacles:100');
{
 const src=['https://goaztecs.com/hall-of-fame','https://goaztecs.com/sports/hall-of-fame/roster','https://goaztecs.com/news/2021/10/30/sdsu-athletics-announces-newest-hall-of-fame-class','https://goaztecs.com/news/2024/10/29/milky-phelps-to-be-inducted-into-the-small-college-basketball-national-hall-of-fame','https://goaztecs.com/hall-of-fame/tom-ables'];
 const familiar={'Tony Gwynn':10,'Kawhi Leonard':13,'Marshall Faulk':21,'Stephen Strasburg':28,'Don Coryell':36,'Steve Fisher':40,'Mark Grace':46,'Fred Dryer':48,'Joe Gibbs':49,'Eric Wynalda':58,'Marcelo Balboa':60,'Brian Sipe':66,'Michael Cage':66,'Dennis Shaw':68,'Whitney Ashley':71,'Milton Phelps':72,'Ronnie Hillman':73,'Tom Ables':100};
 const nickname={'Tony Gwynn':['Tony Gwynn Sr','Mr Padre','Mr. Padre'],'Kawhi Leonard':['Kawhi','The Klaw'],'Marshall Faulk':['Faulk'],'Stephen Strasburg':['Strasburg'],'Milton Phelps':['Milky Phelps'],'John "Jake" Duich':['John Duich','Jake Duich'],'Charles \'Choc\' Sportsman':['Charles Sportsman','Choc Sportsman'],'Dr. O. Kenneth Karr JR':['Kenneth Karr','Ken Karr','Kenneth Karr Jr'],'Bill Shutte':['Bill Schutte']};
 const rows=SD_HALL_PUBLIC.map(n=>{
  const rest=n.match(/^(.+?)\s+(\S+)\s+\(([^)]+)\)$/);
  const alias=[...(nickname[n]||[])];
  if(rest)alias.push(rest[1]+' '+rest[2],rest[1]+' '+rest[3]);
  const note=n==='Tom Ables'?'Honorary inductee in 1993; later reached 600 consecutive Aztec football games attended.':undefined;
  return [n,alias,familiar[n]||83,note]
 });
 weekBulk('reserve-aztec-hall','Names in the rafters','Name an individual in the Aztec Athletics Hall of Fame.','Pick an honored person, not an entire team. Coaches and honorary inductees count too.',src,rows,83);
}
weekBank('reserve-birch','Below the kelp','Name an animal featured by Birch Aquarium in La Jolla.','Think sharks, sea stars, reef fish and even a small penguin. Common animal names work.',
 ['https://aquarium.ucsd.edu/animals','https://aquarium.ucsd.edu/exhibits','https://aquarium.ucsd.edu/exhibits/living-seas','https://aquarium.ucsd.edu/newsroom/how-two-spot-five-elusive-creatures','https://aquarium.ucsd.edu/newsroom/real-life-pokemon-you-can-meet-birch-aquarium','https://aquarium.ucsd.edu/newsroom/birch-aquarium-celebrates-world-octopus-day-red-octopus-hatchlings','https://aquarium.ucsd.edu/system/files/2026-02/BAS-ActivitySheets-K-2-2025%20%281%29.pdf#page=3'],
 'Giant Pacific Octopus|Octopus:10;Leopard Shark|Leopard Sharks|Shark:20;Little Blue Penguin|Penguin|Blue Penguin|Little Penguin:22;Moon Jelly|Moon Jellies|Jellyfish|Jellies:29;Loggerhead Sea Turtle|Loggerhead|Sea Turtle|Turtle:30;Seahorses|Seahorse|Potbelly Seahorse|Pot-bellied Seahorse:32;Orange Clownfish|Clownfish:35;Sunflower Sea Star|Sea Star|Starfish|Sunflower Starfish:42;Sea Anemones|Sea Anemone|Anemone:47;Giant Sea Bass|Sea Bass:48;Weedy Seadragon|Weedy Seadragons|Sea Dragon|Seadragon:55;Coral|Reef Coral:51;Garibaldi|Garibaldi Fish:57;California Two-spot Octopus|Two Spot Octopus|Bimac:69;Red Octopus:78;Pacific Angel Shark|Angel Shark:72;Dwarf Cuttlefish|Cuttlefish:75;Starry Flounder|Flounder:76;Mandarin Dragonet|Dragonet|Mandarinfish:88;Warty Sea Cucumber|Sea Cucumber:85;Mountain Yellow-legged Frog|Yellow Legged Frog:92;Grunt Sculpin|Sculpin:100');
weekBank('reserve-sd-events','Mark your calendar','Name a recurring event featured in the San Diego Tourism Authority’s seasonal guides.','Think big conventions, neighborhood festivals, regional fairs, and annual parades. A specific event name counts, not just a holiday.',
 ['https://www.sandiego.org/events-festivals/article/major-events-in-san-diego','https://www.sandiego.org/plan-your-trip/article/free-events-in-san-diego','https://www.sandiego.org/plan-your-trip/plan-by-season/spring-break/spring-festivals','https://www.sandiego.org/plan-your-trip/plan-by-season/fall/awesome-activities','https://www.sandiego.org/plan-your-trip/plan-by-season/holidays/holiday-lights-festivals-parades'],
 'Comic-Con International|Comic-Con|Comic Con|SDCC|San Diego Comic-Con:10;San Diego County Fair|County Fair|Del Mar Fair:17;San Diego Pride Parade and Festival|Pride|San Diego Pride|Pride Parade|Hillcrest Pride:25;Balboa Park December Nights|December Nights:26;Holiday Bowl|Holiday Bowl Game:28;MCAS Miramar Air Show|Miramar Air Show|San Diego Air Show:29;Big Bay Boom|San Diego Fourth of July Fireworks:31;San Diego Bay Parade of Lights|Parade of Lights|Boat Parade:34;Chicano Park Day|Chicano Park Day Celebration:45;CRSSD Festival|CRSSD:45;San Diego Restaurant Week|Restaurant Week:46;San Diego International Film Festival|SDIFF|San Diego Film Festival:48;San Diego Latino Film Festival|Latino Film Festival:58;Holiday Bowl Parade|Big Bay Balloon Parade:50;Adams Avenue Street Fair|Adams Ave Street Fair:52;Pacific Beachfest|PB Beachfest:57;Fleet Week San Diego|Fleet Week:53;San Diego Bayfair|Bayfair:55;Rock ‘n’ Roll San Diego|Rock n Roll Marathon|San Diego Rock n Roll Marathon:48;San Diego Food and Wine Festival|San Diego Bay Wine and Food Festival|Food and Wine Festival:55;Fallbrook Avocado Festival|Avocado Festival:58;Vista Strawberry Festival|Strawberry Festival:58;Chula Vista Lemon Festival|Lemon Festival:62;Encinitas Spring Street Fair|Encinitas Street Fair:65;Encinitas Holiday Street Fair:70;Mission Federal ArtWalk|Mission Fed Art Walk|Little Italy Art Walk|ArtWalk:70;Cardiff Greek Festival|Greek Festival:72;Pacific Islander Festival|PIFA Festival:71;Pacific Beach Holiday Parade|PB Holiday Parade:71;La Jolla Christmas Parade and Holiday Festival|La Jolla Christmas Parade:73;Bike the Bay:66;Navy Bay Bridge Run/Walk|Coronado Bridge Run|Bridge Run:73;Over the Line World Championships|Over The Line|OTL:76;Gator By The Bay|Gator Bay|Crawfish Festival:75;Port of San Diego’s Day at The Docks|Day at the Docks:77;Without Walls Festival|WOW Festival:77;Mission BayFest|BayFest:76;San Diego Italian Film Festival|Italian Film Festival:81;San Diego Tijuana International Jazz Festival|San Diego Tijuana Jazz Festival:84;Del Mar Wine and Food Festival|Del Mar Wine and Food:81;Adams Avenue Unplugged|Adams Ave Unplugged:85;Carlsbad Spring Village Faire|Carlsbad Village Faire:87;Latin American Festival at Bazaar del Mundo|Bazaar del Mundo Latin American Festival|Latin American Festival:89;La Jolla Concours d’Elegance|La Jolla Concours:89;MotorCars on MainStreet Car Show|MotorCars on MainStreet:92;Julian Autumn Jubilee|Autumn Jubilee:100');
weekBank('reserve-stages','See you at the show','Name a venue on SDSU’s main campus where you could see a concert, play, recital or film screening.','Think arenas, theatres, stages and recital rooms. Official names and common short names work.',
 ['https://specialevents.sdsu.edu/venues','https://music.sdsu.edu/about/facilities','https://ttf.sdsu.edu/about/theatre-facilities','https://psfa.sdsu.edu/about/performing-arts-district','https://psfa.sdsu.edu/news/2023/bernstein-theatre-will-be-the-new-headquarters-for-sdsu-speech-and-debate-team','https://sacd.sdsu.edu/student-life-leadership/student-organizations/info-for-rso/reserve-space'],
 'Viejas Arena|Viejas|Cox Arena:10;Cal Coast Credit Union Open Air Theatre|Open Air Theatre|Open Air Theater|OAT|Cal Coast|CalCoast:17;Montezuma Hall|Montezuma:25;Union Theatre|Union Theater|Aztec Student Union Theatre|Student Union Theater:30;SDSU Main Stage Theatre|Main Stage|Main Stage Theater|Mainstage Theatre|Don Powell Theatre|Don Powell Theater|Cable Stage:30;Bernstein Theatre|Bernstein Theater|Burnstein Theatre|Burnstein Theater|Little Theatre|Little Theater|BT161:46;Smith Recital Hall|Dayton Smith Recital Hall|Smith Music Recital Hall|Smith Hall:44;Prebys Stage|Conrad Prebys Stage:50;Experimental Theatre|Experimental Theater:64;Dance Studio Theatre|Dance Studio Theater|Studio Theatre|ENS 200:70;Rhapsody Hall|M113:74;Bill and Evelyn Lamden Stage|Lamden Stage:83;Ben and Nikki Clay Stage|Clay Stage:85;Dean Joyce M. Gattas Pavilion|Gattas Pavilion:100');
{
 const official='https://globalcampus.sdsu.edu/program/winter-session/2027/';
 const canonical=new Map();
 const shorthand={
  'PHIL 339':['Video Game Philosophy','Philosophy of Video Games','Video Games'],
  'SOC 330':['Surfing History','History of Surfing','Surfing'],
  'DANCE 101':['Dance Influencers'],
  'DANCE 281':['Dance Pop Culture','Dance and Pop Culture'],
  'HIST 157':['Comics','History of Comics','Comics History'],
  'HUM 411':['Study of Evil'],
  'SOC 101':['Intro to Sociology','Sociology'],
  'SOC 102':['Intro to Social Problems','Social Problems'],
  'ASTR 310':['Astro Biology'],
  'PHIL 120':['Intro to Logic','Logic'],
  'FIN 240':['Business Law'],
  'FN 201':['Intro Nutrition','Nutrition'],
  'ACCTG 201':['Financial Accounting','Intro Accounting']
 };
 const identified={
  'DANCE 101':14,'SOC 101':14,'PSY 340':18,'ACCTG 201':21,
  'PHIL 339':27,'PHIL 120':32,'HIST 100':33,'HIST 157':34,
  'ASTR 310':40,'SOC 330':43,'FN 201':48,'ENS 222':50,
  'DANCE 281':55,'HUM 411':61,'ENS 437A':66,'CHEM 571':100
 };
 for(const [code,raw] of SD_WINTER_2027){
  const title=raw.replace(/\s+In-person$/i,'');
  const key=Mesa.norm(title);
  const row=canonical.get(key)||[title,[],identified[code]||78,[]];
  row[1].push(code,...(shorthand[code]||[]),code+' '+title);row[2]=Math.min(row[2],identified[code]||78);row[3].push(code);
  canonical.set(key,row)
 }
 weekBulk('reserve-winter-courses','Winter session','Name a course listed by SDSU for its 2027 Winter Session.','Course names or codes count, including full classes. Think surfing, comics, philosophy and other winter offerings.',[official],[...canonical.values()].map(([n,alias,pts,codes])=>[n,alias,pts,codes.join(' · ')]),78);
}
