/* SDSU answer expansion. Add aliases without replacing existing scores. */
(()=>{
 const norm = Mesa.norm;
 const prompt = id => BANK.find(q=>q.id===id);
 const append=(ids,rows)=>ids.forEach(id=>{
  const q=prompt(id),map=new Map(q.a.flatMap(a=>a.names.map(n=>[norm(n),a])));
  rows.split(';').map(row=>row.trim()).filter(Boolean).forEach(row=>{
   const [list,raw]=row.split('~'),names=list.split('|').map(n=>n.trim());
   const a=map.get(norm(names[0]))||names.map(n=>map.get(norm(n))).find(Boolean)||{names:[],points:Math.min(99,Number(raw)||72)};
   if(!a.names.length)q.a.push(a);
   for(const name of names){const k=norm(name);if(k&&!map.has(k)){map.set(k,a);a.names.push(name)}}
  });
 });
 const aliases=(ids,rows)=>append(ids,rows);
 
 // Current Housing & Residential Education community directory.
 const housing='Texcoco|Texcoco Hall|Texcoco Residence Hall|Texcoco Apartments~82;Mixquic|Mixquic Apartments~91;Toltec|Toltec Hall|Toltec Apartments~88;Viva|Viva Apartments~83;Zapotec|Zapotec Apartments~92;Sunset Plaza|Sunset Plaza Apartments~89';
 append(['halls','apart','campus'],housing);
 append(['living'],housing.split(';').filter(s=>!s.startsWith('Sunset')).join(';'));
 append(['halls-short'],'Toltec|Toltec Hall|Toltec Apartments~88;Viva|Viva Apartments~83');
 append(['halls-multi'],'Sunset Plaza|Sunset Plaza Apartments~89');
 append(['halls','apart','campus','halls-multi'],'South Campus Plaza|South Campus Plaza North|South Campus Plaza South|SCN|SCS;Cuicacalli|Cuicacalli Suites|Cuic Suites;M@College|M at College|M at College Apartments');
 // Aztec Student Union’s published floor plans and reservable room list.
 const meeting='Metztli|Metzli|Metztli Suite|Metzli Suite|Metztili|Metztili Suite;Templo Mayor|Templo Mayor Suite~83;Park Boulevard|Park Boulevard Suite|Park Blvd|Park Blvd Suite~86;Pride Suite|Pride Meeting Room~88;Student Union Theatre|Student Union Theater|Aztec Student Union Theatre|Union Theatre|Union Theater|Theatre|Theater~70;Aztlan|Aztlán Suite|Aztlan Room;Mata’yuum|Mata’yuum Suite|Mata Yuum Room;Council Chambers|Council Chamber';
 append(['unionrooms','unionmeet'],meeting);
 append(['unionrooms'],'Montezuma Lounge~67;Student Lounge|First Floor Student Lounge~57;Harvey J Goodfriend Lounge|Goodfriend Lounge~91;Commuter Resource Center|CRC~72;Entry Courtyard|Entrance Courtyard~64;North Grand Entry|Grand Entry~84;Roof Terrace|Rooftop Terrace~83;Third Floor Terrace|3rd Floor Terrace~90;Northwest Patio|Oggis Patio~87;Southwest Patio|Starbucks Patio~88;Southeast Patio~90;Theatre Green Room|Theater Green Room~92;Council Chambers Lounge~90;Center for Student Organizations and Activities|CSOA~85;Glazer Center for Leadership and Service|Glazer Center|Glazer Center for Leadership & Service~86;Center for Intercultural Relations|CIR~87;Center for Commuter Life~82;Center for Graduate Life and Diversity~96;APIDA Center|Asian Pacific Islander Desi American Resource Center~88;AS Food Pantry|A.S. Food Pantry|Associated Students Food Pantry~76');
 // Building directory and instructional classroom directory names and codes.
 const teaching='Adams Humanities|AH;Hepner Hall|HH;Hardy Tower|Hardy Memorial Tower|HT;Art North|ARTN;Art South|ARTS;Engineering|E;Physics|P;Music|MU;Communication|Communications|COM;Storm Hall|SH;Storm Hall West|SHW;Lamden Hall|LH;Life Sciences North|Life Science North|LSN;Life Sciences South|Life Science South|LSS;Exercise and Nutritional Sciences|Exercise and Nutritional Science|ENS;EIS|Engineering and Interdisciplinary Sciences Complex|Engineering & Interdisciplinary Sciences Complex;North Education|NE~84;Nasatir Hall|NH~82;Ellen Ochoa Pavilion|Ochoa Pavilion|OP~87;Speech Language and Hearing Sciences|Speech Language & Hearing Sciences|SLHS~88;Education Building|Education|ED~78;Physics Astronomy|Physics and Astronomy Building|PA~91;Donald P Shiley BioScience Center|Shiley BioScience Center|BioScience Center|BSCI~95;Charles B Bell Jr Pavilion|Charles B Bell Pavilion|Bell Pavilion|BP~93;Atkinson Hall|ATH~92';
 append(['campus','class'],teaching);
 append(['campus'],'Administration Building|Administration|AD~61;Parma Payne Goodall Alumni Center|Alumni Center|ALUM~78;SDSU Bookstore|Aztec Bookstore|BOOK~48;Love Library|LL;Love Library Addition|Library Addition|LLA~63;Conrad Prebys Aztec Student Union|ASU;Business Services|BS~85;Extended Studies Center|ESC~83;Facilities Services|FS~91;Gateway Center|GC~89;Little Theatre|Little Theater|LT~85;KPBS Radio TV|KPBS~86;College Square|COSQ~81;Calpulli Center|CLP;Manchester Hall|MH;SDSU Passport Office|Passport Office|ISCT~89;International Student Center|ISC;Aztec Aquaplex|POOL;Fowler Athletic Center|Fowler Athletics Center|FAC~69;South Campus Plaza|SCN|SCS;Cuicacalli|Cuicacalli Suites');
 const science='Physics Astronomy|Physics and Astronomy Building|PA~91;Donald P Shiley BioScience Center|Shiley BioScience Center|BioScience Center|BSCI~95;Life Sciences North|Life Science North;Life Sciences South|Life Science South;Physics|P;EIS|Engineering and Interdisciplinary Sciences Complex;Engineering|E';
 append(['academic','laboratory'],science.replace(/;EIS.*$/,''));
 append(['academic'],'EIS|Engineering and Interdisciplinary Sciences Complex;Engineering|E');
 append(['science-life'],'Donald P Shiley BioScience Center|Shiley BioScience Center|BSCI~89;Life Sciences North|Life Science North;Life Sciences South|Life Science South;Calpulli Center|CLP');
 append(['campus-hall'],'Nasatir Hall|NH~79;Atkinson Hall|ATH~88');
 append(['artsblocks'],'Art North|ARTN;Art South|ARTS;Communication|Communications|COM;Music|MU');
 append(['trolley','west','green-mission'],'Morena Linda Vista|Linda Vista|Linda Vista Station|Morena|Morena Station');
 append(['campus','class','artsblocks','arts','performindoor'],'Bernstein Theatre|Bernstein Theater|Burnstein Theatre|Burnstein Theater|BT~85');
 append(['unionfood'],'Starbucks|Starbucks Coffee|Starbucsk;Los Primos|Primos|Primos Mexican Food and Cantina');
 append(['arts'],'Student Union Theatre|Student Union Theater|Aztec Student Union Theatre~78;Little Theatre|Little Theater~86;Bernstein Theatre|Bernstein Theater|BT~91;Montezuma Hall~69');
 append(['libraryspaces','librarywork'],'Computing Hub|Library Computing Hub~86;Africana Collection|Africana Library Collection~93');
 append(['libraryspaces'],'Mind Body and Spirit Room|Mind Body & Spirit Room|MBS Room');
 
 // MATH courses, departmental titles, and common student phrasing.
 const calc='MATH 124|Calculus for the Life Sciences|Calculus of Life Sciences|Calculus of the Life Sciences|Calculus for Life Sciences|Life Sciences Calculus|Life Science Calculus|Calc for Life Sciences|Calc for Life Sci|Life Sciences Calc|Mathematics 124';
 aliases(['courses','mathclass','mathge','math-100'],calc);
 const lowerMath='MATH 110X|Mathematics for Life Support;MATH 140X|College Algebra Support;MATH 141A|Precalculus ALEKS Laboratory|Precalculus Lab;MATH 150A|Calculus I ALEKS Laboratory|Calc 1 Lab;MATH 210|Number Systems in Elementary Mathematics;MATH 210X|Number Systems in Elementary Mathematics Support~90;MATH 211|Geometry in Elementary Mathematics;MATH 296|Experimental Topics in Math~88;MATH 299|Special Study in Math~94';
 append(['courses','mathclass'],lowerMath);
 append(['math-100'],lowerMath.split(';').filter(s=>/^MATH 1/.test(s)).join(';'));
 append(['math-nocalc'],'MATH 140|College Algebra~53;MATH 140X|College Algebra Support~81;MATH 210X|Number Systems in Elementary Mathematics Support~90;MATH 296|Experimental Topics in Math~88;MATH 299|Special Study in Math~94');
 const upperMath='MATH 302|Transition to Higher Mathematics;MATH 303|History of Mathematics;MATH 312|Topics from Elementary Mathematics Statistics and Probability~85;MATH 313|Topics from Elementary Mathematics Algebra of Change~87;MATH 320|Abstract Algebra;MATH 330|Advanced Calculus I|Advanced Calculus 1;MATH 336|Introduction to Mathematical Modeling|Mathematical Modeling;MATH 340|Programming in Mathematics;MATH 341|Mathematics Software Workshop;MATH 342A|Methods of Applied Mathematics I;MATH 342B|Methods of Applied Mathematics II;MATH 413|Mathematics for the Middle Grades;MATH 414|Mathematics Curriculum and Instruction;MATH 496|Experimental Topics in Mathematics~91;MATH 499|Special Study in Mathematics~94';
 append(['courses','uppermath'],upperMath);
 // SDSU's Winter 2027 schedule and current degree/program course listings.
 append(['courses'],`
 ACCTG 201|Fundamentals of Financial Accounting|Financial Accounting~42;ACCTG 202|Managerial Accounting Fundamentals|Managerial Accounting~62;
 ACCTG 331|Intermediate Accounting I~69;ACCTG 332|Federal Income Taxation~74;ACCTG 333|Accounting Information Systems~75;ACCTG 334|Intermediate Accounting II~73;ACCTG 431|Auditing~78;ACCTG 503|Federal Taxation of Individuals~89;ACCTG 505|Fraud Examination~84;
 AFRAS 170B|Afro American History~60;AFRAS 380|African Americans in the US Justice System~75;AFRAS 421|Black Urban Experience~85;ANTH 439|Cultural Comparison Through Film~86;ART 133|Modern Making~65;ART 352|Methods and Materials for Sustainable Built Environments~87;ASTR 310|Astrobiology~74;
 BA 300|Ethical Decision Making in Business|Business Ethics~55;BA 310|Foundations of Business in a Global Environment~62;BA 323|Fundamentals of Finance~59;CFD 135|Principles of Family Development~70;CHEM 571|Sustainable Environmental Chemistry~90;CIV E 444|Applied Hydraulics~85;CIV E 465|Foundations and Earth Retaining Structures~87;CJ 497|Investigation and Report~88;
 COMM 245|Interpersonal Communication|Interpersonal Comm~52;COMM 321|Introduction to Health Communication|Intro to Health Comm~74;COMM 371|Intercultural Communication~67;DANCE 101|Dance Influencers~76;DANCE 281|Dance Identity Pop Culture~87;
 ECON 201|Statistical Methods|Economics Statistics~56;ECON 321|Intermediate Microeconomics~63;ECON 455|Environmental Economics~75;ED 451|Introduction to Multicultural Education~84;
 ENS 222|Medical Terminology|Med Term~51;ENS 331|Exercise and Nutrition for Health Fitness and Performance~76;ENS 437A|Adaptive Fitness Clinic~90;FIN 240|The Legal Environment of Business|Legal Environment of Business~69;NUTR 201|FN 201|Fundamentals of Nutrition|Intro Nutrition~53;
 HIST 100|Early World History~46;HIST 157|Comics and History~80;HUM 411|Understanding Evil~82;REL S 411~82;JMS 300|Principles of Journalism~66;MGT 358|Fundamentals of Entrepreneurship~71;PA 315|Management of the Federal Government~83;
 PHIL 120|Introduction to Logic|Intro to Logic~52;PHIL 329|Social Ethics~63;PHIL 332|Environmental Ethics~75;SUST 332~75;PHIL 339|Philosophy and Video Games~87;POL S 321|State Politics~70;POL S 496|International Diplomacy~86;
 PSY 340|Social Psychology|Social Psych~55;PSY 350|Psychopathology;PSY 407|Health Psychology~78;RTM 404|Cross Cultural Perspectives in Tourism~91;
 SOC 101|Introduction to Sociology;SOC 102|Introduction to Social Problems~59;SOC 201|Elementary Social Statistics~72;SOC 330|Cultural and Historical Origins of Surfing|Surfing History~87;SOC 443|Crime and Society~77;SOC 450|Social Change~76;
 CS 240|Computer Organization~65;CS 250|Introduction to Software Systems|Intro to Software Systems~71;CS 370|Computer Architecture~78;CS 480|Operating Systems|OS~76;
 CHEM 100|Introduction to General Chemistry with Laboratory|Intro to General Chemistry~31;CHEM 130|Elementary Organic Chemistry~70;CHEM 200|General Chemistry I|General Chemistry 1|Gen Chem 1~38;CHEM 201|General Chemistry II|General Chemistry 2|Gen Chem 2~48;
 PHYS 180A|Fundamentals of Physics I|Fundamentals of Physics 1~48;PHYS 180B|Fundamentals of Physics II|Fundamentals of Physics 2~58;PHYS 182A|Physical Measurements Laboratory I~72;PHYS 182B|Physical Measurements Laboratory II~76;PHYS 195|Principles of Physics I|Principles of Physics 1~45;PHYS 196|Principles of Physics II|Principles of Physics 2~54;PHYS 195L|Principles of Physics I Lab~67;PHYS 196L|Principles of Physics II Lab~72;
 COMPE 101|Introduction to Electrical and Computer Engineering|Intro to ECE~67;COMPE 160|Introduction to Computer Programming~62;COMPE 270|Digital Systems~74;COMPE 271~77;COMPE 361|Advanced Programming~81;COMPE 375|Embedded Systems Programming~85;COMPE 470|Digital Circuits~88;COMPE 470L|Digital Logic Laboratory~92;COMPE 475|Microprocessors~83;COMPE 560|Computer and Data Networks~91;COMPE 561|Windows Database and Web Programming~92;COMPE 571|Embedded Operating Systems~93;COMPE 510|Machine Learning for Engineers~85;COMPE 572|VLSI Circuit Design~91;COMPE 570|VLSI System Design~92;
 EE 200|Analytical Methods for Electrical Engineers~74;EE 210|Circuit Analysis I|Circuit Analysis 1~60;EE 300|Computational and Statistical Methods for Electrical Engineers~85;EE 310|Circuit Analysis II|Circuit Analysis 2~77;EE 330|Fundamentals of Engineering Electronics~79;EE 330L|Engineering Electronics Laboratory~88;EE 410|Signals and Systems~83;
 BIOL 100L|General Biology Lab~56;BIOL 211|Fundamentals of Microbiology~72;BIOL 211L|Fundamentals of Microbiology Laboratory~78;BIOL 212|Human Anatomy~72;BIOL 212L|Human Anatomy Lab~80
 `);
 append(['psyandsoc'],'PSY 350|Psychopathology;SOC 101|Introduction to Sociology');
 append(['stemlabs'],'MATH 141A|Precalculus Lab;MATH 150A|Calc 1 Lab;PHYS 195|PHYS 195L|Principles of Physics I|Physics 1 Lab~52;PHYS 196|PHYS 196L|Principles of Physics II|Physics 2 Lab~64;CHEM 100|Introduction to General Chemistry with Laboratory|Intro to General Chemistry~45;EE 330L|Engineering Electronics Laboratory~87;COMPE 470L|Digital Logic Laboratory~89;BIOL 211|Fundamentals of Microbiology|Fundamentals of Microbiology Laboratory;BIOL 212|Human Anatomy|Human Anatomy Lab');
 // A typed course code may be followed by its title. Add common full prefixes,
 // including for legacy banks, without stripping words from unrelated guesses.
 const dept={MATH:'Mathematics',PSY:'Psychology',SOC:'Sociology',CS:'Computer Science',PHYS:'Physics',CHEM:'Chemistry',BIOL:'Biology',COMM:'Communication',ACCTG:'Accounting',ECON:'Economics',EE:'Electrical Engineering',COMPE:'Computer Engineering',RWS:'Rhetoric and Writing Studies',PHIL:'Philosophy'};
 for(const id of ['courses','mathclass','mathge','math-nocalc','math-100','uppermath','stemlabs','psyandsoc']){
  const q=prompt(id),seen=new Set(q.a.flatMap(a=>a.names.map(norm)));
  for(const a of q.a){
   const code=a.names[0],m=code.match(/^([A-Z ]+) (\d{3}[A-Z]?)$/);
   if(!m)continue;
   const title=a.names.find(n=>!/^([A-Z ]+) (\d{3}[A-Z]?)$/.test(n));
   const extras=[dept[m[1]]&&dept[m[1]]+' '+m[2],title&&code+' '+title];
   for(const extra of extras){const k=extra&&norm(extra);if(k&&!seen.has(k)){seen.add(k);a.names.push(extra)}}
  }
 }
})();

(()=>{
 const greekLife='https://sacd.sdsu.edu/student-life-leadership/fraternity-and-sorority-life/chapter-council-leadership';
 const menus='https://www.eatatsdsu.com/Menu/Our-Menus';
 const ifc='Sigma Chi|Sig Chi|ΣΧ:20;Sigma Nu|Sig Nu|ΣΝ:30;Delta Sigma Phi|Delta Sig|DSP|ΔΣΦ:46;Alpha Epsilon Pi|AEPi|ΑΕΠ:50;Alpha Sigma Phi|Alpha Sig|ΑΣΦ:72;Beta Theta Pi|Beta|ΒΘΠ:52;Delta Chi|D Chi|ΔΧ:43;Delta Upsilon|DU|ΔΥ:75;Kappa Alpha Order|KA|ΚΑ:64;Phi Delta Theta|Phi Delt|ΦΔΘ:58;Phi Kappa Tau|Phi Tau|ΦΚΤ:88;Tau Kappa Epsilon|TKE|Tekes|ΤΚΕ:49;Zeta Beta Tau|ZBT|ΖΒΤ:65';
 const culturalFrats='Alpha Psi Rho|APR|ΑΨΡ:84;Gamma Zeta Alpha|GZA|ΓΖΑ:89;Nu Alpha Kappa|NAK|ΝΑΚ:67;Sigma Lambda Beta|SLB|ΣΛΒ:91';
 const culturalSororities='Alpha Phi Gamma|APhiG|ΑΦΓ:74;Alpha Pi Sigma|APS|ΑΠΣ:78;Delta Sigma Psi|DSiPsi|ΔΣΨ:84;Lambda Sigma Gamma|LSG|ΛΣΓ:89;Lambda Theta Alpha|LTA|ΛΘΑ:79;Sigma Alpha Zeta|SAZ|ΣΑΖ:83;Sigma Lambda Gamma|SLG|ΣΛΓ:90;Sigma Phi Omega|SPO|ΣΦΩ:82;Sigma Theta Psi|STP|ΣΘΨ:92;Upsilon Kappa Delta|UKD|ΥΚΔ:96';
 const cpa='Alpha Chi Omega|AXO|ΑΧΩ:40;Alpha Gamma Delta|AGD|ΑΓΔ:57;Alpha Phi|APhi|ΑΦ:20;Chi Omega|Chi O|ΧΩ:41;Delta Gamma|DG|ΔΓ:35;Gamma Phi Beta|GPhi|GPhiB|ΓΦΒ:68;Kappa Alpha Theta|Theta|ΚΑΘ:55;Kappa Delta|KD|ΚΔ:61;Pi Beta Phi|Pi Phi|ΠΒΦ:76';
 const bell='The Halal Shack|Halal Shack|Halal:35;Panda Express|Panda:20;Jamal’s Chicken|Jamals|Jamal Chicken:55;Rubio’s|Rubios Coastal Grill:48;Subway:28;Shake Smart:49;Aztec Market|M Market|Metro Market:62;Dottie’s Chai Cafe|Dotties|Dotties Cafe|Dairio Chai Cafe:87';
 const coffee='Starbucks|Starbucks Coffee|Starbucsk:18;BCB Café|BCB|Big City Bagels|BCB Coffee:43;Olive Oil Cafe|Olive Oil:62;Dottie’s Chai Cafe|Dotties Chai|Dotties|Dairio Chai Cafe:90';
 BANK.push(
  p('frats','Greek life','Name a social fraternity on SDSU’s Greek Councils and Chapters list.','IFC, USFC, and NPHC organizations count; use the name or letters.',greekLife,ifc+';'+culturalFrats+';Alpha Phi Alpha|APA|ΑΦΑ:69;Kappa Alpha Psi|Kappas|ΚΑΨ:83;Phi Beta Sigma|PBS|ΦΒΣ:92;Omega Psi Phi|Ques|ΩΨΦ:98'),
  p('sororities','Greek life','Name a sorority on SDSU’s Greek Councils and Chapters list.','The list includes CPA, USFC, and NPHC chapters.',greekLife,cpa+';'+culturalSororities+';Alpha Kappa Alpha|AKA|ΑΚΑ:64;Delta Sigma Theta|DST|ΔΣΘ:80;Zeta Phi Beta|ZPhiB|ΖΦΒ:88;Sigma Gamma Rho|SGRho|ΣΓΡ:95'),
  p('ifcfrats','Interfraternity Council','Name an IFC fraternity on SDSU’s chapter list.','Latin abbreviations and Greek letters count.',greekLife,ifc),
  p('cpasororities','Panhellenic','Name an SDSU College Panhellenic Association sorority.','Use the name, letters, or a common nickname.',greekLife,cpa),
  p('culturalgreek','United Greek Council','Name a fraternity or sorority on SDSU’s USFC chapter list.','Use the chapter name or letters.',greekLife,culturalFrats+';'+culturalSororities),
  p('bellfood','Bell Pavilion','Name a dining spot in the Charles B. Bell Jr. Pavilion.','This is the former East Commons, not the Student Union.',menus,bell),
  p('campusfood','Lunch on the Mesa','Name a place to get food or coffee on SDSU’s main campus.','Named restaurants, cafés, dining halls and markets count.',menus,bell+';Starbucks|Starbucks Coffee|Starbucsk:20;BCB Café|BCB|Big City Bagels|BCB Coffee:46;Olive Oil Cafe|Olive Oil:67;The Garden Restaurant|The Garden|Cuic Dining Hall:63;University Towers Kitchen|UTK:64;SHO Kitchen|SHO:85;Everbowl:51;Eureka|Eureka Burger:58;Trader Joe’s|Trader Joes|TJs:32;Oggi’s Pizza Express|Oggis:42;The Habit Burger Grill|Habit Burger|The Habit:42;Primos Mexican Food and Cantina|Primos|Los Primos:61;Plant Power Fast Food|Plant Power:74;Epic Wings N Things|Epic Wings:56;Which Wich:80;Sushi One N Half|Sushi One and Half:81;Broken Yolk Cafe|Broken Yolk:63;The Grill at Aztec Shops Terrace|The Grill:73;Faculty Staff Club|Faculty Club:88'),
  p('campuscoffee','Coffee break','Name a café or coffee chain with an SDSU campus location.','Campus cafés and licensed chains count.','https://eatatsdsu.com/Semester-Hours',coffee),
  p('campussports','Aztec teams','Name an SDSU sport or team.','Varsity teams, listed sport clubs, and spirit teams count.','https://goaztecs.com/12-for-12-student-spirit',
   'Cheerleading|Cheer|SDSU Cheer|Aztec Cheerleaders|Cheer Team|Cheer Squad:38;Dance|Dance Team|SDSU Dance:51;Football:15;Basketball|Men’s Basketball|Women’s Basketball:18;Baseball:34;Softball:32;Soccer|Men’s Soccer|Women’s Soccer:37;Tennis:53;Golf:55;Volleyball:43;Beach Volleyball:79;Cross Country|XC:65;Track and Field|Track:66;Swimming and Diving|Swimming|Diving:67;Water Polo:79;Lacrosse|Men’s Lacrosse|Women’s Lacrosse:65;Rugby:73;Surfing|Surf|Surf Club:70;Rowing:85;Waterski and Wakesports|Waterski|Wakeboarding:94;SDSU Diamonds|Diamonds:90')
 );
})();

/* Complete published season rosters: names only, no personal details. */
(()=>{
 const rosters=[
 [
  "mbb2526",
  "Aztec men’s hoops",
  "Name a player on SDSU’s 2025–26 men’s basketball roster.",
  "https://goaztecs.com/sports/mens-basketball/roster/season/2025-26",
  [
   "Magoon Gwath",
   "Elzie Harrington",
   "Sean Newman Jr.",
   "Pharaoh Compton",
   "Latrell Davis",
   "Cam Lawin",
   "Tae Simmons",
   "Raymar Gonzales",
   "BJ Davis",
   "Miles Byrd",
   "Taj DeGourville",
   "Jeremiah Oden",
   "Thokbor Majak",
   "Reese Dixon-Waters",
   "Miles Heide"
  ],
  [
   "Magoon Gwath",
   "Miles Byrd",
   "Reese Dixon-Waters",
   "BJ Davis"
  ]
 ],
 [
  "wbb2526",
  "Aztec women’s hoops",
  "Name a player on SDSU’s 2025–26 women’s basketball roster.",
  "https://goaztecs.com/sports/womens-basketball/roster/season/2025-26",
  [
   "Kennedy Lee",
   "Kendall Mosley",
   "Ellie Chen",
   "Alyssa Jackson",
   "CJ Latta",
   "Sofia Kelemeni",
   "Aubrey Cook",
   "Natalia Martinez",
   "Kaelyn Hamilton",
   "Maria Konstantinidou",
   "Nala Williams",
   "Bailey Barnhard",
   "Naomi Panganiban"
  ],
  [
   "Naomi Panganiban",
   "Nala Williams",
   "Kennedy Lee"
  ]
 ],
 [
  "softball26",
  "Aztec softball",
  "Name a player on SDSU’s 2026 softball roster.",
  "https://goaztecs.com/sports/softball/roster/season/2026",
  [
   "Mia Rodriguez",
   "Emma French",
   "Ally Dueker",
   "Julie Holcomb",
   "Kiara Cisneros",
   "Jazmin Williams",
   "Montse Reyes-Cardenas",
   "Gabriella Terrones",
   "Matti Kwarta",
   "Ava Schaffel",
   "Quinn Waiki",
   "Shannon Cunningham",
   "Jayleen Hernandez",
   "Jade Ignacio",
   "Kaila Pollard",
   "Angie Yellen",
   "Andrea Tall",
   "Lala Macario",
   "Olivia Gigante",
   "Key-annah Pu'a",
   "Candace Tarle",
   "Faith Jordan"
  ],
  [
   "Jade Ignacio",
   "Julie Holcomb",
   "Quinn Waiki"
  ]
 ],
 [
  "lax26",
  "Club lacrosse",
  "Name a player on SDSU’s 2026 men’s club lacrosse roster.",
  "https://mcla.us/teams/san-diego-state/2026/roster?view_by=table",
  [
   "Andrew Andrade",
   "Nick Banning",
   "Dominic Barrera",
   "Benji Berger",
   "Tyler Brown",
   "Ben Bunkley",
   "Ryan Carpenter",
   "Brigg Carton",
   "Elijah Darnell",
   "Jack Denton",
   "Sean Dunn",
   "Finn Egan",
   "Sam Ewen",
   "Jack Fabry",
   "Drew Files",
   "Jackson Frazier",
   "Peter Giner",
   "Clayton Grace",
   "Eli Griffith",
   "Aaron Johnson",
   "Dixon Jones",
   "Peyton Kerr",
   "Cole Kurnava",
   "Landon Larkin",
   "Grayer Leenhouts",
   "Luke Livezey",
   "Nat Lozano",
   "Raul Mendoza",
   "Jude Moore",
   "Carson Mucho",
   "Leo Nilsen",
   "Jacob Owens",
   "Dylan Pignotti",
   "Matthieu Princen",
   "Davis Reardon",
   "Logan Reynaga",
   "Diego Rico",
   "Rex Rosser",
   "Michael Ruso",
   "Luc Schneider",
   "Louis Seftel",
   "Christian Shen",
   "Finn Shields",
   "Bogdan Simjanovich",
   "Julian Skaggs",
   "Chris Slywka",
   "Jayden Van",
   "Shea Vandergrift",
   "James Walsh",
   "Nate Warren",
   "Sam West"
  ],
  []
 ]
];
 for(const [id,tag,q,src,names,common] of rosters){
  const surname=n=>n.trim().replace(/\s+(?:Jr\.?|Sr\.?|II|III)$/i,'').split(' ').at(-1);
  const unique=new Map();
  names.forEach(n=>{const last=Mesa.norm(surname(n));unique.set(last,(unique.get(last)||0)+1)});
  const rows=names.map((n,i)=>{
   const last=surname(n),unsuffixed=n.replace(/\s+(?:Jr\.?|Sr\.?|II|III)$/i,'');
   const extra=n==='Montse Reyes-Cardenas'?['Montserrat Reyes-Cardenas']:n==='Reese Dixon-Waters'?['Dixon-Waters']:[];
   const aliases=[...new Set([n,unsuffixed,...extra,...(unique.get(Mesa.norm(last))===1?[last]:[])])];
   const points=common.includes(n)?25+common.indexOf(n)*9:[61,70,81,86,94][i%5];
   return aliases.join('|')+':'+points;
  }).join(';');
  BANK.push(p(id,tag,q,'Anyone on the published roster counts. Use a full name or an unambiguous last name.',src,rows));
 }
})();

/* Append numbered sets; leave rounds 1–56 fixed for existing comparisons. */
PRACTICE_PACKS.push(
 ['campusfood','frats','courses','green-mission','mbb2526','unionrooms','campus-hall'],
 ['bellfood','sororities','mathclass','trolley','wbb2526','halls','libraryspaces'],
 ['campuscoffee','ifcfrats','engineeringdegree','blue','softball26','campus2','artsblocks'],
 ['campussports','cpasororities','artsmajor','orange','lax26','unionmeet','studenthelp'],
 ['campusfood','culturalgreek','psyandsoc','east','softball26','centers','science-life'],
 ['campuscoffee','sororities','mathge','west','lax26','performindoor','librarywork'],
 ['bellfood','frats','stemlabs','green-downtown','wbb2526','academic','halls-multi'],
 ['campussports','culturalgreek','uppermath','blue-north','mbb2526','unionrooms','colleges']
);
