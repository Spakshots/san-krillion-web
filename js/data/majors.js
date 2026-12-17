/* Degree names and listed concentrations, based on SDSU Admissions' Fall 2027 transfer table. */
(()=>{
const index={
 "Advertising": [],
 "Aerospace Engineering": [],
 "Africana Studies": [],
 "American Indian Studies": [],
 "Anthropology": [],
 "Art": [
  "Art (Applied Design)",
  "Art (Interior Architecture)",
  "Art (Painting and Printmaking)",
  "Art (Sculpture)",
  "Art (Single Subject Teaching)"
 ],
 "Art History": [],
 "Artificial Intelligence and Human Responsibility": [],
 "Asian American Studies": [],
 "Asian Studies": [],
 "Astronomy": [],
 "Biology": [
  "Biology (Cellular and Molecular Biology)",
  "Biology (Ecology)",
  "Biology (Evolutionary Biology)",
  "Biology (Marine Biology)",
  "Biology (Zoology)"
 ],
 "Brazilian Studies": [],
 "Accounting": [
  "Business Administration - Accounting"
 ],
 "Entrepreneurship": [
  "Business Administration - Entrepreneurship"
 ],
 "Finance": [
  "Business Administration - Finance"
 ],
 "Financial Services": [
  "Business Administration - Financial Services"
 ],
 "Business Administration": [
  "Business Administration - General"
 ],
 "Human Resource Management": [
  "Business Administration - Human Resource Management"
 ],
 "Information Systems": [
  "Business Administration - Information Systems"
 ],
 "Management": [
  "Business Administration - Management"
 ],
 "Marketing": [
  "Business Administration - Marketing"
 ],
 "Real Estate": [
  "Business Administration - Real Estate"
 ],
 "Chemistry": [
  "Chemistry (ACS Certificate)",
  "Chemistry (Biochemistry)"
 ],
 "Chicana and Chicano Studies": [],
 "Child Development": [
  "Child Development (Early Childhood Special Education Integrated Teacher Education Program)"
 ],
 "Civil Engineering": [],
 "Communication": [],
 "Comparative International Studies": [],
 "Computer Engineering": [],
 "Computer Science": [],
 "Construction Engineering": [],
 "Construction Management": [],
 "Criminal Justice": [],
 "Dance": [
  "Dance",
  "Dance"
 ],
 "Discrete Mathematics and Computer Science": [],
 "Economics": [
  "Economics (International Economics)",
  "Economics (Quantitative Analysis)"
 ],
 "Electrical Engineering": [],
 "English and Comparative Literature": [
  "English and Comparative Literature (Single Subject Teaching)"
 ],
 "Environmental Engineering": [],
 "Environmental Sciences": [],
 "Foods and Nutrition": [],
 "Geography": [
  "Geography (Environment, Sustainability and Policy)",
  "Geography (General Geography)",
  "Geography (Geographic Information Science and Technology)",
  "Geography (Geographic Information Science and Technology)",
  "Geography (Human Geography and Global Studies)",
  "Geography (Water, Climate and Ecosystems)"
 ],
 "Environmental Geosciences": [],
 "Geological Sciences": [
  "Geological Sciences (Environmental Geosciences)",
  "Geological Sciences (General)",
  "Geological Sciences (Geophysics)"
 ],
 "Gerontology": [],
 "Health Communication": [],
 "History": [],
 "Hospitality and Tourism Management": [
  "Hospitality and Tourism Management (Hotel Operations and Management)",
  "Hospitality and Tourism Management (Meetings and Events Operations and Management)",
  "Hospitality and Tourism Management (Restaurant Operations and Management)",
  "Hospitality and Tourism Management (Tribal Gaming Operations and Management)"
 ],
 "Humanities": [
  "Humanities, Global Humanities Program"
 ],
 "Interactive Media and Graphic Design": [],
 "International Business": [
  "International Business (Arabic/Middle East and North Africa)",
  "International Business (Asian Languages/Singapore)",
  "International Business (Chinese/Asia)",
  "International Business (English/North America)",
  "International Business (European Languages/North Atlantic)",
  "International Business (French/North America)",
  "International Business (French/Western Europe)",
  "International Business (German/Western Europe)",
  "International Business (Italian/Western Europe)",
  "International Business (Japanese/Asia)",
  "International Business (Korean/Asia)",
  "International Business (Portuguese/Latin America)",
  "International Business (Portuguese/Western Europe)",
  "International Business (Russian/Central Europe)",
  "International Business (Spanish/Latin America)",
  "International Business (Spanish/Western Europe)"
 ],
 "International Security and Conflict Resolution": [
  "International Security and Conflict Resolution (Conflict in the Global System)",
  "International Security and Conflict Resolution (Environment in the Global System)",
  "International Security and Conflict Resolution (Justice in the Global System)"
 ],
 "Islamic and Arabic Studies": [],
 "Japanese": [],
 "Journalism": [],
 "Kinesiology": [
  "Kinesiology  Exercise Science",
  "Kinesiology  Fitness and Exercise Science",
  "Kinesiology (Prephysical Therapy)"
 ],
 "Language, Culture and Society": [],
 "Latin American Studies": [],
 "Leadership Studies": [],
 "LGBTQ+ Studies": [
  "Lesbian, Gay, Bisexual, Transgender, Queer and Plus Studies"
 ],
 "Liberal Studies": [
  "Liberal Studies (Education-Generalist) (only open to AA-T applicants)"
 ],
 "Linguistics": [],
 "Mathematical Data Science and Computer Science": [],
 "Mathematics": [
  "Mathematics (Applied)",
  "Mathematics (Computational Science)",
  "Mathematics (Mathematics Education Program)",
  "Mathematics (Science)",
  "Mathematics (Single Subject Teaching)"
 ],
 "Mathematics and Computer Science": [],
 "Mechanical Engineering": [
  "Mechanical Engineering (Bioengineering)"
 ],
 "Media Studies": [],
 "Microbiology": [
  "Microbiology (Clinical Laboratory Science)"
 ],
 "Modern Jewish Studies": [],
 "Music": [
  "Music",
  "Music (Global Composition)",
  "Music (Jazz Studies)",
  "Music  Music Education",
  "Music (Performance)",
  "Music (Entrepreneurship and Business Track)",
  "Music (General Track)",
  "Music (Music Recording Technology and Audio Design Track)"
 ],
 "Nursing": [],
 "Philosophy": [],
 "Physics": [
  "Physics (Modern Optics)"
 ],
 "Political Science": [],
 "Psychology": [
  "Psychology (Industrial and Organizational Psychology)",
  "Psychology (Neuroscience)"
 ],
 "Public Administration": [
  "Public Administration (City Planning)"
 ],
 "Public Health": [
  "Public Health (Environmental Health)"
 ],
 "Public Relations": [],
 "Recreation Administration": [
  "Recreation Administration (Outdoor Resource Management)",
  "Recreation Administration (Recreation Systems Management)",
  "Recreation Administration (Sustainable Tourism Management)"
 ],
 "Religious Studies": [],
 "Social Science": [
  "Social Science (Single Subject Teaching)"
 ],
 "Social Work": [],
 "Sociology": [],
 "Spanish": [],
 "Speech, Language and Hearing Sciences": [],
 "Statistics": [
  "Statistics (Actuarial Science)",
  "Statistics (Data Science)"
 ],
 "Studio Art": [],
 "Sustainability": [],
 "Television, Film and New Media": [
  "Television, Film and New Media (Cinema Studies)",
  "Television, Film and New Media (Production)"
 ],
 "Theatre Arts": [
  "Theatre Arts (General)",
  "Theatre Arts (Design and Technology)",
  "Theatre Arts (Musical Theatre)",
  "Theatre Arts (Performance)",
  "Theatre Arts (Youth Theatre)"
 ],
 "Urban Studies": [
  "Urban Studies (Urban Cultures and Societies)",
  "Urban Studies (Urban Planning, Design and Management)",
  "Urban Studies (Urban Political Economy and Public Policy)",
  "Urban Studies (Urban Sustainability)"
 ],
 "Women's and Gender Studies": [],
 "Writing and Rhetoric": []
};
const extras={
 'LGBTQ+ Studies':['LGBT Studies','LGBTQ Studies','LGBTQIA Studies','Queer Studies','Lesbian Gay Bisexual Transgender Queer and Plus Studies','Lesbian Gay Bisexual and Transgender Studies','LGBTQ'],
 'Dance':['BA Dance','BFA Dance','Dance BA','Dance BFA','Dance Education'],
 'Art':['Studio Arts','Interior Architecture','Applied Design','Painting and Printmaking','Sculpture'],
 'English and Comparative Literature':['English','Comparative Literature','English Literature'],
 'Women\'s and Gender Studies':['Women’s Studies','Gender Studies','Women Gender and Sexuality Studies','WGSS'],
 'Writing and Rhetoric':['Rhetoric and Writing Studies','RWS'],
 'Chicana and Chicano Studies':['Chicano Studies','Chicana Studies','Chicanx Studies','Chicana Chicano Studies'],
 'Artificial Intelligence and Human Responsibility':['AI and Human Responsibility'],
 'Business Administration':['Business Admin','Business','General Business'],
 'Computer Science':['CS','Comp Sci'],'Computer Engineering':['CompE','Computer Eng'],
 'Electrical Engineering':['EE','Electrical Eng'],'Mechanical Engineering':['MechE','Mechanical Eng'],
 'Aerospace Engineering':['Aero Engineering','Aerospace'],'Mathematics':['Math'],
 'Interactive Media and Graphic Design':['Graphic Design','Interactive Media'],
 'Geological Sciences':['Geology','Geosciences'],'Geography':['GIS','Geographic Information Science and Technology'],
 'International Security and Conflict Resolution':['ISCOR'],'Kinesiology':['Kines','Exercise Science','Fitness and Exercise Science','Pre Physical Therapy'],
 'Hospitality and Tourism Management':['HTM','Hospitality Management','Hotel Management'],
 'Latin American Studies':['LAS'],'Speech, Language and Hearing Sciences':['SLHS','Speech Language and Hearing Sciences'],
 'Television, Film and New Media':['TFM','Film','Film and New Media','Cinema Studies','Film Production'],
 'Theatre Arts':['Theater Arts','Theatre','Theater','Musical Theatre','Musical Theater','Youth Theatre'],
 'Communication':['Communications','Comm'],'Public Relations':['PR'],'Criminal Justice':['CJ'],
 'Foods and Nutrition':['Nutrition','Food and Nutrition'],'Health Communication':['Health Comm'],
 'Public Health':['PH','Environmental Health'],'Political Science':['Poli Sci','Political Sci'],
 'Psychology':['Psych','Neuroscience','Industrial Organizational Psychology'],'Statistics':['Stats','Actuarial Science','Data Science'],
 'Biology':['Bio','Marine Biology','Ecology','Zoology','Evolutionary Biology','Cellular and Molecular Biology'],
 'Music':['Jazz Studies','Music Education','Global Composition','Music Performance','Music Recording Technology and Audio Design'],
 'Chemistry':['Chem','Biochemistry'],'Recreation Administration':['Recreation Management','Sustainable Tourism Management'],
 'Public Administration':['Public Admin','City Planning'],'Social Work':['Social Welfare']
};
const approvedCAL=['Africana Studies','American Indian Studies','Anthropology','Asian American Studies','Asian Studies','Brazilian Studies','Chicana and Chicano Studies','Comparative International Studies','Economics','English and Comparative Literature','European Studies','French','Geography','German','History','Humanities','International Business','International Security and Conflict Resolution','Islamic and Arabic Studies','Japanese','Language, Culture and Society','Latin American Studies','LGBTQ+ Studies','Linguistics','Modern Jewish Studies','Philosophy','Political Science','Religious Studies','Russian','Social Science','Sociology','Spanish','Sustainability','Urban Studies',"Women's and Gender Studies",'Writing and Rhetoric'];
const fineArts=['Advertising','Art','Art History','Communication','Criminal Justice','Dance','Health Communication','Hospitality and Tourism Management','Interactive Media and Graphic Design','Journalism','Media Studies','Music','Public Administration','Public Relations','Recreation Administration','Studio Art','Television, Film and New Media','Theatre Arts'];
const majorsSource='https://admissions.sdsu.edu/transfers/gpa-requirements';
for(const name of [...approvedCAL,...fineArts])index[name]??=[];
const norm=Mesa.norm;
const base=label=>Object.keys(index).find(x=>norm(x)===norm(label))||label;
const terms=label=>[label,...(index[label]||[]),...(extras[label]||[])].map(x=>x.replace(/[:;]/g,' '));
const easy=new Set(['Computer Science','Psychology','Biology','Business Administration','Nursing','Mechanical Engineering','Political Science','Communication']);
const oneBank=(id,tag,q,note,labels,src,deep)=>{
 const used=new Set();
 const joined=labels.map((label,i)=>{
  const names=terms(label).filter(n=>!used.has(norm(n))&&used.add(norm(n)));
  return names.join('|')+':'+(label===deep?100:easy.has(label)?23:[42,55,66,72,78,84,88,91][i%8]);
 }).join(';');
 BANK.push(p(id,tag,q,note,src,joined));
};
oneBank('allmajors','Pick a major','Name an undergraduate major at SDSU.','Use the program name, its common shorthand, or a listed concentration.',Object.keys(index),majorsSource,'Artificial Intelligence and Human Responsibility');
oneBank('psfamajors','Arts, media and events','Name a major in SDSU’s College of Professional Studies and Fine Arts.','Think performance, design, media, hospitality, or public affairs.',fineArts,'https://commencement.sdsu.edu/ceremonies-by-college/majors-schools-department-by-college','Health Communication');
const cal=BANK.find(q=>q.id==='artsmajor');
const found=new Map(cal.a.flatMap(a=>a.names.map(n=>[norm(n),a])));
for(const label of approvedCAL){
 const names=terms(base(label));let a=names.map(n=>found.get(norm(n))).find(Boolean);
 if(!a){a={names:[],points:74};cal.a.push(a)}
 for(const n of names){const key=norm(n);if(!found.has(key)){found.set(key,a);a.names.push(n)}}
}
})();
PRACTICE_PACKS.push(
 ['allmajors','campusfood','unionrooms','green-mission','mbb2526','halls','science-life'],
 ['psfamajors','campuscoffee','frats','blue','wbb2526','campus2','artsblocks']
);
